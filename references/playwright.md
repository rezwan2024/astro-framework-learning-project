# Playwright MCP: required for every clone

Playwright MCP is used three times for each section: to study the reference before building, to check the build after it, and to check again after every fix. A section without all three is not finished.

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
      await section.screenshot({ path: `/tmp/clone/${name}.png` });
    } finally {
      await context.close();
    }
  }
  return result;
}
```

Keep one run under about a minute. Split longer work into several runs. Write pictures to a folder outside the website.

## The three rounds

**1. Before building: study the reference**
- Look at the section still, while scrolling in, and after it settles, on desktop and on a fresh phone load.
- Hover and click every element, one by one. Note the ones that do nothing too.
- Read boxes, styles, CSS rules, keyframes and colors. Record motion over time.

**2. After building: compare**
- Run the `diff` command of `tools/clone.mjs` for the list of differences in numbers.
- Run the same script on both sites. Compare numbers, then enlarged pairs of every element, then hovers, tabs, motion and phone.
- Open each pair picture and look at it.
- Write each difference in a list.

**3. After fixing: compare again**
- Repeat the pair of every item on the list, and look at its neighbours, because a fix can move them.
- Go on until the list is empty, or only holds items you will name in the report.

`tools/clone.mjs` is a helper for the same numbers and overlay pictures. It does not replace the rounds above.
