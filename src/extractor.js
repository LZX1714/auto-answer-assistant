/**
 * 从页面中提取题目、选项、作答状态、标准答案
 * @param {import('playwright').Page} page
 * @param {object} selectors - 纯对象，不能包含函数（因为要传给 page.evaluate）
 */
async function extractQuestions(page, selectors) {
  return page.evaluate((sels) => {
    function getTextContent(el) {
      return el ? el.innerText.trim() : '';
    }

    function cleanStem(text) {
      return text
        .replace(/^\d+[\.、]\s*/, '') // 去掉题号 "1. " "2、"
        .replace(/\(.*?题.*?\)/, '') // 去掉 (单选题, 2分)
        .replace(/\s+/g, ' ') // 合并多余空白
        .trim();
    }

    function extractStem(container, sels) {
      // 1. 优先取指定选择器
      const stemEl = container.querySelector(sels.stem);
      const stemText = getTextContent(stemEl);
      if (stemText) return stemText;

      // 2. fallback：取 .mark_name 完整文本
      const markName = container.querySelector('.mark_name');
      if (markName) {
        const cleaned = cleanStem(markName.innerText);
        if (cleaned) return cleaned;
      }

      return '';
    }

    function extractOptionText(opt, sels) {
      // 1. 优先取 .answer_p 的完整文本
      const answerP = opt.querySelector('.answer_p');
      if (answerP && answerP.innerText.trim()) {
        return answerP.innerText.trim();
      }

      // 2. fallback：取指定选择器
      const textEl = opt.querySelector(sels.optionText);
      const textFromSel = getTextContent(textEl);
      if (textFromSel) return textFromSel;

      // 3. fallback：取 aria-label
      const ariaLabel = opt.getAttribute('aria-label');
      if (ariaLabel) {
        // aria-label 通常是 "A 补充内存物理空间的技术选择"
        return ariaLabel.replace(/^[A-Z]\s*/, '').replace(/选择$/, '').trim();
      }

      // 4. 最后取整个选项 div 的文本
      return opt.innerText.trim();
    }

    function cleanOptionText(text, label) {
      if (!text) return '';

      // 去掉开头 "A." 或 "A "
      if (text.startsWith(label + '.')) {
        text = text.slice(label.length + 1);
      } else if (text.startsWith(label + ' ')) {
        text = text.slice(label.length + 1);
      } else if (text.startsWith(label)) {
        text = text.slice(label.length);
      }

      return text.trim();
    }

    function extractHiddenAnswer(container) {
      // 1. 尝试在题目容器内找 id 以 answer 开头的 hidden input
      let input = container.querySelector('input[type="hidden"][id^="answer"]');

      // 2. 如果没找到，根据 data 属性拼接 id 到 document 上查找
      if (!input) {
        const qid = container.getAttribute('data') || container.id.replace(/^question/i, '');
        if (qid) {
          input = document.querySelector(`input[type="hidden"][id="answer${qid}"]`);
        }
      }

      return input ? input.value : null;
    }

    const containers = Array.from(document.querySelectorAll(sels.questionContainer));

    return containers.map((container, index) => {
      // 提取题型
      let typeName = '';
      if (sels.questionType) {
        if (sels.questionType === '[typename]') {
          typeName = container.getAttribute('typename') || '';
        } else {
          const el = container.querySelector(sels.questionType);
          typeName = el ? el.innerText.trim() : '';
        }
      }

      // 提取题干
      const stem = extractStem(container, sels);

      // 提取选项
      const optionEls = Array.from(container.querySelectorAll(sels.options));
      const options = optionEls.map((opt, i) => {
        const labelEl = opt.querySelector(sels.optionLabel);

        let label = '';
        if (labelEl) {
          label = (labelEl.getAttribute('data') || labelEl.innerText).trim();
        }
        if (!label) {
          label = String.fromCharCode(65 + i); // A, B, C, D...
        }
        label = label.toUpperCase();

        const rawText = extractOptionText(opt, sels);
        const text = cleanOptionText(rawText, label);

        return { label, text };
      });

      // 是否已作答
      const answered = container.querySelector(sels.answered) !== null;

      // 提取页面内嵌的标准答案
      const hiddenAnswer = extractHiddenAnswer(container);

      return {
        index: index + 1,
        typeName,
        stem,
        options,
        answered,
        hiddenAnswer
      };
    });
  }, selectors);
}

module.exports = { extractQuestions };
