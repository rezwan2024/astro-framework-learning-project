# Playwright MCP: required for every clone

Playwright MCP is how the reference is studied and how the build is checked. A section that was not compared with it, after building and again after the last fix, is not finished.

## Which browser

- Use the server named `playwright` (tools `mcp__playwright__...`). If its tools are not loaded, load them with ToolSearch.
- Always work in an **isolated** context: no sign-ins, no saved cookies. This server is not isolated by itself, so ask for it each time, in one of the two ways below.
- Do not use `playwright-chrome` for this. It is the user's own Chrome with their accounts.
- Do not use `playwright-ticket-desk` or `playwright-ticket-agent`. They belong to support work.
- If Playwright MCP is missing or fails, tell the user and stop at that step. Do not continue from screenshots, memory or guesses.

## Two ways to work isolated

**A tab to click around in:** `browser_tabs` with action `new`, the address, and `isolatedContext: "clone"`. Then use hover, click, snapshot and screenshot. Close the tab afterwards.

**A script for measuring both sites the same way:** `browser_run_code_unsafe`. This is the main way, because one run gives numbers and pictures from both sites under equal conditions:

```js
async (page) => {
  const sites = { reference: ['https://example.com', '.pricing'], build: ['http://localhost:4321', '.pricing'] };
  const result = {};
  for (const [name, [url, selector]] of Object.entries(sites)) {
    // For the phone: viewport 375 x 812 with isMobile and hasTouch, always as a new context.
    const context = await page.context().browser().newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    try {
      const tab = await context.newPage();
      await tab.goto(url, { waitUntil: 'load' });
      const reject = tab.getByRole('button', { name: /reject|decline/i });
      if (await reject.count()) await reject.first().click().catch(() => {});
      const section = tab.locator(selector).first();
      await section.scrollIntoViewIfNeeded();
      await tab.waitForTimeout(2500);
      result[name] = await section.evaluate((e) => ({ height: e.getBoundingClientRect().height, notLoaded: [...e.querySelectorAll('img')].filter((i) => !i.naturalWidth).length }));
      await section.screenshot({ path: `clone-notes/checks/pricing/${name}.png` });
    } finally {
      await context.close();
    }
  }
  return result;
}
```

Keep one run under about a minute. Split longer work into several runs. Write pictures to `clone-notes/checks/` in the project, never into a folder that is published.

## Closing the browser

When the day's design work is fully done, close it yourself, without asking the user:

1. Close every tab you opened, then call `browser_close` on the server named `playwright`.
2. Close only this browser. Never close `playwright-chrome`, `playwright-ticket-desk` or `playwright-ticket-agent`, because the user or support work may be using them.
3. If another session is using the same `playwright` browser, close only your own tabs.
4. If closing fails, say so in the report.

Between sections of the same day it may stay open.

## When it is used

Three times for each section. The details of each round are in `SKILL.md`, steps 3 and 4.

1. **Before building:** study the section on the reference.
2. **After building:** compare both sites.
3. **After every fix:** compare again, including the parts next to the fix.

The skill's own tool (`tools/clone.mjs`) uses the same kind of clean browser for its numbers, overlays and diff list. It works beside Playwright MCP and does not replace it.
