require('dotenv').config();

const API_KEY = process.env.DEEPSEEK_API_KEY;
const API_URL = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/chat/completions';
const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';

function checkApiKey() {
  if (!API_KEY || API_KEY.includes('xxxxxxxx')) {
    console.error('错误：未设置有效的 DEEPSEEK_API_KEY，请在 .env 文件中配置');
    process.exit(1);
  }
}

/**
 * 调用 DeepSeek API 获取答案
 * @param {string} question - 题干
 * @param {Array<{label:string, text:string}>} options - 选项
 * @param {string} typeName - 题型
 * @returns {Promise<{answers: string[], confidence: number, reason: string}>}
 */
async function askAI(question, options, typeName = '') {
  checkApiKey();

  const optionsText = options.map((o) => `${o.label}. ${o.text}`).join('\n');

  let typeHint = '这是单选题，只能返回一个选项字母';
  if (/多选/.test(typeName)) {
    typeHint = '这是多选题，需要返回所有正确选项字母';
  } else if (/判断/.test(typeName)) {
    typeHint = '这是判断题，返回 正确/错误';
  }

  const prompt = `你是一位严谨的答题助手。请根据题目选出正确答案。

要求：
1. ${typeHint}
2. 必须以 JSON 格式返回，不要有任何其他内容
3. JSON 格式如下：
{
  "answers": ["B"],
  "confidence": 0.95,
  "reason": "简短解释"
}

题目：
${question}

选项：
${optionsText}`;

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: '你是一个答题助手，只返回JSON，不要输出任何额外文字。' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API 请求失败: ${response.status} ${response.statusText}\n${text}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('API 返回内容为空');
  }

  try {
    return JSON.parse(content);
  } catch (err) {
    throw new Error(`AI 返回不是有效 JSON: ${content}`);
  }
}

module.exports = { askAI };
