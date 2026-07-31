/**
 * 雨课堂站点配置
 * 雨课堂页面结构可能随版本变化，以下选择器基于常见结构编写
 * 如果运行时无法匹配，请按 F12 把题目区域的 class 名发给我调整
 */
module.exports = {
  name: '雨课堂',
  key: 'yuketang',

  match(url) {
    return /yuketang\.cn|rainclassroom\.com/.test(url);
  },

  selectors: {
    // 每道题目的容器
    questionContainer: '.question, .problem, [class*="question"]',

    // 题干文本
    stem: '.question-title, .problem-title, [class*="title"]',

    // 题型
    questionType: '.question-type, .problem-type, [class*="type"]',

    // 选项列表
    options: '.option, .choice, [class*="option"]',

    // 选项字母（雨课堂有些不显示字母，用索引代替）
    optionLabel: '.option-label, .choice-label',

    // 选项文本
    optionText: '.option-text, .choice-text, .option, .choice',

    // 已作答标志
    answered: '.selected, .checked, .active, [class*="selected"]'
  },

  isSingleChoice(typeName = '') {
    return /单选/.test(typeName);
  },

  isMultipleChoice(typeName = '') {
    return /多选/.test(typeName);
  },

  isJudgment(typeName = '') {
    return /判断/.test(typeName);
  }
};
