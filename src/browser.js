const { chromium } = require('playwright');
require('dotenv').config();

/**
 * 启动浏览器并返回 page 实例
 */
async function launchBrowser() {
  const headless = process.env.HEADLESS === 'true';
  const browserType = (process.env.BROWSER || 'msedge').toLowerCase();

  const channelMap = {
    msedge: 'msedge',
    chrome: 'chrome',
    chromium: undefined // 使用 Playwright 自带的 Chromium
  };

  let browser;
  try {
    browser = await chromium.launch({
      channel: channelMap[browserType],
      headless
    });
    console.log(`已启动浏览器: ${browserType}`);
  } catch (err) {
    console.warn(`启动 ${browserType} 失败: ${err.message}`);
    console.log('尝试使用 Playwright 自带的 Chromium...');
    browser = await chromium.launch({ headless });
  }

  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 }
  });

  const page = await context.newPage();
  return { browser, page };
}

module.exports = { launchBrowser };
