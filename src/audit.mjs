export async function auditPage(page, widths = [375, 768, 1440]) {
  const findings = [];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const issues = await page.evaluate(() => {
      const results = [];
      const viewport = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth > viewport + 1)
        results.push({ rule: 'page-overflow', element: 'html' });
      for (const el of document.querySelectorAll('input:not([type="hidden"]), select, textarea, button, a, [role="button"]')) {
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        if (!rect.width || !rect.height || style.visibility !== 'visible' || !el.getClientRects().length) continue;
        const element = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '');
        if (rect.left < -1 || rect.right > viewport + 1)
          results.push({ rule: 'control-outside-viewport', element });
        if (widthIsMobile(viewport) && (rect.width < 24 || rect.height < 24))
          results.push({ rule: 'small-target-candidate', element });
      }
      function widthIsMobile(w) { return w <= 768; }
      return results;
    });
    findings.push(...issues.map(issue => ({ width, ...issue })));
  }
  return findings;
}
