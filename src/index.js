require('dotenv').config();
const readline = require('readline');
const { launchBrowser } = require('./browser');
const { matchSite, sites } = require('../config/sites');
const { extractQuestions } = require('./extractor');
const { askAI } = require('./ai');
const { clickAnswer } = require('./answer');
const { parseHiddenAnswer } = require('./parser');

const PAGE_TIMEOUT = parseInt(process.env.PAGE_TIMEOUT || '120000', 10);
const WAIT_FOR_LOGIN = process.env.WAIT_FOR_LOGIN !== 'false'; // 默认开启

function waitForEnter(message) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  return new Promise((resolve) => {
    rl.question(message, () => {
      rl.close();
      resolve();
    });
  });
}

async function main() {
  const targetUrl = process.argv[2] || process.env.TARGET_URL;

  if (!targetUrl) {
    console.error('用法：npm start -- <答题页面URL>');
    console.error('或者在 .env 中设置 TARGET_URL');
    process.exit(1);
  }

  const site = matchSite(targetUrl);
  if (!site) {
    console.error('不支持的站点。当前支持：');
    sites.forEach((s) => console.error(`  - ${s.name}`));
    process.exit(1);
  }

  console.log(`识别站点：${site.name}`);
  console.log(`目标页面：${targetUrl}`);

  const { browser, page } = await launchBrowser();

  try {
    console.log('正在打开页面...');
    await page.goto(targetUrl, {
      waitUntil: 'networkidle',
      timeout: PAGE_TIMEOUT
    });

    if (WAIT_FOR_LOGIN) {
      console.log('\n=================================');
      console.log('如果页面要求登录，请在浏览器中完成登录。');
      console.log('登录完成并进入答题页面后，回到这里按回车继续。');
      console.log('=================================');
      await waitForEnter('按回车继续...');
    }

    // 等待题目加载
    console.log('正在等待题目加载...');
    await page.waitForSelector(site.selectors.questionContainer, {
      timeout: PAGE_TIMEOUT
    });

    // 给用户一点时间看到页面已经打开
    await page.waitForTimeout(1000);

    const questions = await extractQuestions(page, site.selectors);
    const total = questions.length;
    const answeredCount = questions.filter((q) => q.answered).length;
    const hasHiddenAnswerCount = questions.filter((q) => q.hiddenAnswer).length;

    console.log(`\n共找到 ${total} 道题`);
    console.log(`已作答：${answeredCount} 道`);
    console.log(`含页面标准答案：${hasHiddenAnswerCount} 道`);

    for (const q of questions) {
      if (q.answered) {
        console.log(`\n#${q.index} [${q.typeName}] 已跳过（已作答）`);
        continue;
      }

      // 打印题目和选项
      console.log(`\n#${q.index} [${q.typeName}] ${q.stem || '(题干提取失败)'}`);
      q.options.forEach((o) => {
        console.log(`  ${o.label}. ${o.text || '(选项文本提取失败)'}`);
      });

      try {
        let answers = [];
        let source = '';

        // 优先使用页面内嵌的标准答案
        if (q.hiddenAnswer) {
          answers = parseHiddenAnswer(q.hiddenAnswer, q.typeName);
          source = `页面答案(${q.hiddenAnswer})`;
        }

        // 没有标准答案或解析失败，则调用 AI
        if (answers.length === 0) {
          const result = await askAI(q.stem, q.options, q.typeName);
          console.log(`AI: ${JSON.stringify(result)}`);
          answers = result.answers || [];
          source = 'AI';
        }

        if (answers.length === 0) {
          console.log('未获取到答案，跳过');
          continue;
        }

        const clicked = await clickAnswer(page, site, q.index - 1, answers);
        if (clicked.length > 0) {
          console.log(`clicked ${clicked.join(', ')} [来源: ${source}]`);
        } else {
          console.log('未能点击任何选项');
        }
      } catch (err) {
        console.error(`#${q.index} 处理失败:`, err.message);
      }

      // 每题之间稍微停顿，避免请求过快
      await page.waitForTimeout(500);
    }

    console.log('\n=================================');
    console.log('答题完成，请手动检查并提交。');
    console.log('按 Ctrl+C 关闭浏览器并退出程序。');
    console.log('=================================');

    // 保持浏览器打开，等待用户手动提交
    await new Promise(() => {});
  } catch (err) {
    console.error('运行出错:', err.message);
    await browser.close();
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('程序异常:', err);
  process.exit(1);
});
