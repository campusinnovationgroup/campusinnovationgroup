# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> Audit responsivité et accessibilité multi-largeurs >> vérifie l'absence de défilement horizontal, les cibles >= 44px et les champs >= 16px sur toutes les largeurs
- Location: tests\responsive.spec.ts:197:3

# Error details

```
Test timeout of 180000ms exceeded.
```

```
Error: page.goto: Test timeout of 180000ms exceeded.
Call log:
  - navigating to "http://127.0.0.1:3230/mentions-legales", waiting until "load"

```

# Test source

```ts
  128 | 
  129 |         if (rect.width < 43.5 || rect.height < 43.5) {
  130 |           smallTargets.push({
  131 |             label,
  132 |             width: Math.round(rect.width * 10) / 10,
  133 |             height: Math.round(rect.height * 10) / 10,
  134 |           });
  135 |         }
  136 | 
  137 |         targetBoxes.push({
  138 |           label,
  139 |           isPinned,
  140 |           top: rect.top,
  141 |           left: rect.left,
  142 |           right: rect.right,
  143 |           bottom: rect.bottom,
  144 |         });
  145 |       });
  146 | 
  147 |     // Vérifie qu'aucune paire de cibles autonomes dans la même couche de défilement ne se touche (< 8px)
  148 |     const tightSpacing: Array<{ a: string; b: string; gap: number }> = [];
  149 |     for (let i = 0; i < targetBoxes.length; i++) {
  150 |       for (let j = i + 1; j < targetBoxes.length; j++) {
  151 |         const a = targetBoxes[i];
  152 |         const b = targetBoxes[j];
  153 |         // Une barre collante/fixe (en-tête fixe ou boutons collants en bas) est dans une couche distincte du flux scrollable
  154 |         if (a.isPinned !== b.isPinned) {
  155 |           continue;
  156 |         }
  157 |         // Ignore si l'une contient l'autre ou correspond au même bloc parent/enfant
  158 |         if (
  159 |           a.left <= b.left &&
  160 |           a.right >= b.right &&
  161 |           a.top <= b.top &&
  162 |           a.bottom >= b.bottom
  163 |         ) {
  164 |           continue;
  165 |         }
  166 |         const dx = Math.max(0, b.left - a.right, a.left - b.right);
  167 |         const dy = Math.max(0, b.top - a.bottom, a.top - b.bottom);
  168 |         const gap = Math.hypot(dx, dy);
  169 |         if (gap < 7.5 && Math.abs(a.top - b.top) < 120) {
  170 |           tightSpacing.push({
  171 |             a: a.label,
  172 |             b: b.label,
  173 |             gap: Math.round(gap * 10) / 10,
  174 |           });
  175 |         }
  176 |       }
  177 |     }
  178 | 
  179 |     const viewportMeta =
  180 |       document
  181 |         .querySelector('meta[name="viewport"]')
  182 |         ?.getAttribute("content") ?? "";
  183 | 
  184 |     return {
  185 |       scrollW,
  186 |       innerW,
  187 |       hasOverflow: scrollW > innerW,
  188 |       smallInputs,
  189 |       smallTargets,
  190 |       tightSpacing,
  191 |       viewportMeta,
  192 |     };
  193 |   });
  194 | }
  195 | 
  196 | test.describe("Audit responsivité et accessibilité multi-largeurs", () => {
  197 |   test("vérifie l'absence de défilement horizontal, les cibles >= 44px et les champs >= 16px sur toutes les largeurs", async ({
  198 |     page,
  199 |     browserName,
  200 |   }) => {
  201 |     test.setTimeout(180_000);
  202 |     if (browserName === "chromium") {
  203 |       ensureDir(AFTER_SHOTS_DIR);
  204 |     }
  205 | 
  206 |     const cspViolations: string[] = [];
  207 |     await page.addInitScript(() => {
  208 |       (window as unknown as { __cspViolations?: string[] }).__cspViolations = [];
  209 |       document.addEventListener("securitypolicyviolation", (event) => {
  210 |         (
  211 |           window as unknown as { __cspViolations: string[] }
  212 |         ).__cspViolations.push(`${event.violatedDirective}:${event.blockedURI}`);
  213 |       });
  214 |     });
  215 | 
  216 |     for (const vp of WIDTH_MATRIX) {
  217 |       await page.setViewportSize({ width: vp.width, height: vp.height });
  218 | 
  219 |       for (const route of PUBLIC_ROUTES) {
  220 |         // Sur WebKit / Firefox on échantillonne toutes les pages aux largeurs représentatives pour rester rapide et exhaustif sur Chromium
  221 |         const shouldTestAllRoutes =
  222 |           browserName === "chromium" ||
  223 |           ["320", "375", "768", "1024", "1280", "1920", "568-landscape-320"].includes(
  224 |             vp.name
  225 |           );
  226 |         if (!shouldTestAllRoutes && route !== "/") continue;
  227 | 
> 228 |         await page.goto(route, { waitUntil: "load" });
      |                    ^ Error: page.goto: Test timeout of 180000ms exceeded.
  229 |         await page.evaluate(() => document.fonts.ready);
  230 | 
  231 |         const metrics = await auditCurrentPageLayout(page);
  232 |         expect(
  233 |           metrics.hasOverflow,
  234 |           `[${browserName} ${vp.name}] Débordement horizontal sur ${route}: scrollW=${metrics.scrollW} > innerW=${metrics.innerW}`
  235 |         ).toBe(false);
  236 | 
  237 |         expect(
  238 |           metrics.smallInputs,
  239 |           `[${browserName} ${vp.name}] Champ < 16px sur ${route}: ${JSON.stringify(metrics.smallInputs)}`
  240 |         ).toEqual([]);
  241 | 
  242 |         expect(
  243 |           metrics.smallTargets,
  244 |           `[${browserName} ${vp.name}] Cibles < 44x44 sur ${route}: ${JSON.stringify(metrics.smallTargets)}`
  245 |         ).toEqual([]);
  246 | 
  247 |         expect(
  248 |           metrics.tightSpacing,
  249 |           `[${browserName} ${vp.name}] Espacement < 8px entre cibles sur ${route}: ${JSON.stringify(metrics.tightSpacing)}`
  250 |         ).toEqual([]);
  251 | 
  252 |         expect(metrics.viewportMeta).not.toContain("user-scalable=no");
  253 |         expect(metrics.viewportMeta).not.toContain("maximum-scale=1");
  254 | 
  255 |         const pageCsp = await page.evaluate(
  256 |           () => (window as unknown as { __cspViolations?: string[] }).__cspViolations ?? []
  257 |         );
  258 |         if (pageCsp.length > 0) {
  259 |           cspViolations.push(`${route}@${vp.name}:${pageCsp.join(",")}`);
  260 |         }
  261 |       }
  262 | 
  263 |       if (browserName === "chromium") {
  264 |         if (["320", "375", "768", "1280", "1920", "844-landscape-390"].includes(vp.name)) {
  265 |           await page.goto("/", { waitUntil: "load" });
  266 |           await page.evaluate(() => document.fonts.ready);
  267 |           await page.screenshot({
  268 |             path: path.join(AFTER_SHOTS_DIR, `home-${vp.name}.png`),
  269 |             fullPage: false,
  270 |           });
  271 |         }
  272 |         if (["320", "375"].includes(vp.name)) {
  273 |           await page.goto("/partenaires", { waitUntil: "load" });
  274 |           await page.evaluate(() => document.fonts.ready);
  275 |           await page.screenshot({
  276 |             path: path.join(AFTER_SHOTS_DIR, `partenaires-${vp.name}.png`),
  277 |           });
  278 |           await page.goto("/confidentialite", { waitUntil: "load" });
  279 |           await page.evaluate(() => document.fonts.ready);
  280 |           await page.screenshot({
  281 |             path: path.join(AFTER_SHOTS_DIR, `confidentialite-${vp.name}.png`),
  282 |           });
  283 |           await page.goto("/admin/login", { waitUntil: "load" });
  284 |           await page.evaluate(() => document.fonts.ready);
  285 |           await page.screenshot({
  286 |             path: path.join(AFTER_SHOTS_DIR, `admin-login-${vp.name}.png`),
  287 |           });
  288 |         }
  289 |       }
  290 |     }
  291 | 
  292 |     expect(cspViolations, `Violations CSP détectées: ${cspViolations.join("; ")}`).toEqual([]);
  293 |   });
  294 | 
  295 |   test("vérifie les 7 étapes du formulaire /postuler à 320px, 375px et 1280px + focus sur la première erreur", async ({
  296 |     page,
  297 |     browserName,
  298 |   }) => {
  299 |     for (const vp of [
  300 |       { name: "320", width: 320, height: 720 },
  301 |       { name: "375", width: 375, height: 812 },
  302 |       { name: "1280", width: 1280, height: 800 },
  303 |     ]) {
  304 |       await page.setViewportSize({ width: vp.width, height: vp.height });
  305 |       await page.goto("/postuler", { waitUntil: "load" });
  306 |       await page.evaluate(() => {
  307 |         window.localStorage.clear();
  308 |         return document.fonts.ready;
  309 |       });
  310 |       await page.reload({ waitUntil: "load" });
  311 |       await page.evaluate(() => document.fonts.ready);
  312 | 
  313 |       // Teste que le clic sur Suivant sans remplir donne le focus au 1er champ en erreur
  314 |       await page.getByRole("button", { name: "Suivant" }).click();
  315 |       await expect(page.locator("#full_name")).toBeFocused();
  316 |       await expect(page.locator("#full_name-error")).toBeVisible();
  317 | 
  318 |       if (browserName === "chromium" && vp.name === "320") {
  319 |         await page.screenshot({
  320 |           path: path.join(AFTER_SHOTS_DIR, "postuler-step1-320.png"),
  321 |         });
  322 |       }
  323 | 
  324 |       // Vérifie qu'un champ focalisé reste dégagé de l'en-tête fixe et de la barre collante en bas (scroll-margin)
  325 |       await page.locator("#full_name").scrollIntoViewIfNeeded();
  326 |       await page.locator("#email").focus();
  327 |       await page.waitForTimeout(80);
  328 |       const emailVisibilityCheck = await page.evaluate(() => {
```