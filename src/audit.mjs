export async function auditPage(page, widths = [375, 768, 1440]) {
  if (!Array.isArray(widths) || !widths.length || widths.some(w => !Number.isInteger(w) || w < 240 || w > 3840)) throw new Error('Widths must be integers between 240 and 3840');
  const findings = [];
  for (const width of [...new Set(widths)]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(async () => { await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
    const issues = await page.evaluate(() => {
      const results = [];
      const viewport = document.documentElement.clientWidth;
      const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility === 'visible' && el.getClientRects().length; };
      function identify(el) {
        if (el.id) return '#' + CSS.escape(el.id);
        const parts = [];
        while (el && el !== document.body) {
          const tag = el.localName;
          const siblings = el.parentElement ? [...el.parentElement.children].filter(x => x.localName === tag) : [el];
          parts.unshift(tag + ':nth-of-type(' + (siblings.indexOf(el)+1) + ')');
          el = el.parentElement;
        }
        return 'body > ' + parts.join(' > ');
      }
      function add(rule, el, detail) { results.push({ rule, element: el === document.documentElement ? 'html' : identify(el), detail }); }
      if (document.documentElement.scrollWidth > viewport + 1) add('page-overflow', document.documentElement, 'Document is wider than viewport');
      const controls = 'input:not([type="hidden"]), select, textarea, button, a[href], [role="button"]';
      for (const el of document.querySelectorAll(controls)) {
        if (!visible(el)) continue;
        const rect = el.getBoundingClientRect();
        if (rect.left < -1 || rect.right > viewport + 1) add('control-outside-viewport', el, 'Interactive control extends horizontally beyond viewport');
        if (viewport <= 768 && (rect.width < 24 || rect.height < 24)) add('small-target-candidate', el, 'Interactive target measures less than 24 CSS pixels on one axis');
        const form = el.closest('form');
        if (form && visible(form)) {
          const f = form.getBoundingClientRect();
          if (rect.left < f.left - 1 || rect.right > f.right + 1) add('control-outside-form', el, 'Control extends beyond form bounds');
        }
        if (el.matches('input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="image"]):not([type="hidden"]), select, textarea')) {
          if (!el.labels?.length && !el.getAttribute('aria-label')?.trim() && !el.getAttribute('aria-labelledby')?.trim() && !el.title?.trim()) add('missing-label-candidate', el, 'No associated label, ARIA label or title detected');
        }
      }
      for (const el of document.querySelectorAll('button, label, [data-audit-text]')) {
        if (!visible(el) || !el.textContent.trim()) continue;
        const style = getComputedStyle(el);
        if ((['hidden','clip'].includes(style.overflowX) && el.scrollWidth > el.clientWidth + 1) || (['hidden','clip'].includes(style.overflowY) && el.scrollHeight > el.clientHeight + 1)) add('clipped-text-candidate', el, 'Text container clips overflowing content');
      }
      return results;
    });
    findings.push(...issues.map(issue => ({ width, ...issue })));
  }
  return findings;
}
