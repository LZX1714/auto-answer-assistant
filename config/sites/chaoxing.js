/**
 * 学习通（超星）站点配置
 * 适配常见的章节测试、作业、考试页面
 */
module.exports = {
  name: '学习通',
  key: 'chaoxing',

  match(url) {
    return /chaoxing\.com|chaoxing\.cn|edu\.cn/.test(url);
  },

  selectors: {
    // 每道题目的容器
    questionContainer: '.questionLi',

    // 题干文本（在 .mark_name 下的 p 标签里）
    stem: '.mark_name p',

    // 题型：单选题 / 多选题 / 判断题（从 questionLi 元素的 typename 属性读取）
    questionType: '[typename]',

    // 选项列表
    options: '.stem_answer .answerBg',

    // 选项字母（A/B/C/D），优先读 data 属性，否则读文本
    optionLabel: '.num_option',

    // 选项文本
    optionText: '.answer_p p',

    // 已作答标志：学习通选中后通常会在 .num_option 上增加选中类名
    answered: '.answerBg .check_answer, .answerBg.active, .answerBg .num_option.checkbox_click, .answerBg .num_option.radio_click'
  },

  // 题型判断
  isSingleChoice(typeName) {
    return typeName === '单选题';
  },

  isMultipleChoice(typeName) {
    return typeName === '多选题';
  },

  isJudgment(typeName) {
    return typeName === '判断题';
  }
};
