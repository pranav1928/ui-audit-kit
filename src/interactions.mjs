import { auditPage } from './audit.mjs';

/**
 * Run explicitly configured UI interactions on a loaded page.
 * Each step operates on a unique visible locator. Only use disposable test data.
 * The caller is responsible for page state and authorization. Actions may submit data or change application state.
 */
export async function auditInteractions(page, steps, widths = [375, 768, 1440]) {
  if (!Array.isArray(steps) || !steps.length) throw new Error('At least one interaction is required');
  for (const step of steps) {
    if (!step || typeof step.selector !== 'string' || !step.selector.trim() ||
        !['click', 'fill', 'select', 'focus'].includes(step.action)) throw new Error('Invalid interaction step');
    if (['fill','select'].includes(step.action) && typeof step.value !== 'string') throw new Error('Interaction value must be a string');
  }
  const results = [];
  for (let index = 0; index < steps.length; index++) {
    const step = steps[index];
    const locator = page.locator(step.selector);
    if (await locator.count() !== 1) throw new Error('Step '+(index+1)+' must match exactly one element');
    await locator.waitFor({state:'visible', timeout:5000});
    if (step.action === 'click') await locator.click({timeout:5000});
    if (step.action === 'fill') await locator.fill(step.value,{timeout:5000});
    if (step.action === 'select') await locator.selectOption(step.value,{timeout:5000});
    if (step.action === 'focus') await locator.focus({timeout:5000});
    const findings = await auditPage(page,widths);
    results.push({step:index+1,action:step.action,findings});
  }
  return results;
}
