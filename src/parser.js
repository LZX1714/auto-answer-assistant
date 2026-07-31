/**
 * 解析 hidden input 中的标准答案
 * @param {string} raw - hidden input 的 value
 * @param {string} typeName - 题型
 * @returns {string[]} 答案字母数组
 */
function parseHiddenAnswer(raw, typeName = '') {
  if (!raw) return [];

  const value = String(raw).trim();

  // 判断题处理
  if (/判断/.test(typeName)) {
    if (/^(1|true|对|正确|是|yes|t)$/i.test(value)) {
      return ['正确'];
    }
    if (/^(0|false|错|错误|否|no|f)$/i.test(value)) {
      return ['错误'];
    }
  }

  // 多选题：可能是 AB、A,B、A|B、A/B 等格式
  if (/多选/.test(typeName)) {
    return value
      .split(/[,，|/\s]+/)
      .map((s) => s.trim().toUpperCase())
      .filter((s) => /^[A-Z]$/.test(s));
  }

  // 单选题：取第一个有效字母
  const match = value.match(/^[A-Z]/i);
  if (match) {
    return [match[0].toUpperCase()];
  }

  return [];
}

module.exports = { parseHiddenAnswer };
