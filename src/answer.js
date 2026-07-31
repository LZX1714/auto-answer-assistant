/**
 * 在页面上点击答案选项
 */
async function clickAnswer(page, siteConfig, questionIndex, answerLabels) {
  const containers = await page.locator(siteConfig.selectors.questionContainer).all();
  const container = containers[questionIndex];

  if (!container) {
    throw new Error(`找不到第 ${questionIndex + 1} 题`);
  }

  const clickedLabels = [];

  for (const label of answerLabels) {
    const normalizedLabel = String(label).trim().toUpperCase();
    const options = await container.locator(siteConfig.selectors.options).all();

    let found = false;
    for (const opt of options) {
      const labelEl = opt.locator(siteConfig.selectors.optionLabel);
      const labelText = (await labelEl.textContent())?.trim().toUpperCase();
      const labelData = (await labelEl.getAttribute('data'))?.trim().toUpperCase();

      if (labelText === normalizedLabel || labelData === normalizedLabel) {
        await opt.scrollIntoViewIfNeeded();
        await opt.click({ timeout: 5000 });
        clickedLabels.push(normalizedLabel);
        found = true;
        break;
      }
    }

    if (!found) {
      console.warn(`未找到选项: ${label}`);
    }
  }

  return clickedLabels;
}

module.exports = { clickAnswer };
