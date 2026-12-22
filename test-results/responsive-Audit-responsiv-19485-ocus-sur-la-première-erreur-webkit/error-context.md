# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> Audit responsivité et accessibilité multi-largeurs >> vérifie les 7 étapes du formulaire /postuler à 320px, 375px et 1280px + focus sur la première erreur
- Location: tests\responsive.spec.ts:295:3

# Error details

```
Test timeout of 45000ms exceeded.
```

```
Error: page.reload: Test timeout of 45000ms exceeded.
Call log:
  - waiting for navigation until "load"

```

# Test source

```ts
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
  228 |         await page.goto(route, { waitUntil: "load" });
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
> 310 |       await page.reload({ waitUntil: "load" });
      |                  ^ Error: page.reload: Test timeout of 45000ms exceeded.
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
  329 |         const headerEl = document.querySelector("header");
  330 |         const headerBottom = headerEl
  331 |           ? Math.max(0, headerEl.getBoundingClientRect().bottom)
  332 |           : 0;
  333 |         const stickyEl = document.getElementById("wizard-sticky-actions");
  334 |         const bottomLimit = stickyEl
  335 |           ? stickyEl.getBoundingClientRect().top
  336 |           : window.innerHeight;
  337 |         const elRect = document.querySelector("#email")?.getBoundingClientRect();
  338 |         if (!elRect) return false;
  339 |         return elRect.top >= headerBottom && elRect.bottom <= bottomLimit;
  340 |       });
  341 |       expect(emailVisibilityCheck).toBe(true);
  342 | 
  343 |       // Remplit l'étape 1
  344 |       await page.fill("#full_name", "Kossi Jean-Marc Ahouansou");
  345 |       await page.locator('label[for="gender-Homme"]').click();
  346 |       await page.fill("#email", "kossi.ahouansou@example.bj");
  347 |       await page.fill("#phone", "+229 01 56 72 22 57");
  348 |       await page.fill("#field_of_study", "Gestion financière");
  349 |       await page.selectOption("#study_level", "Licence 3");
  350 |       await page.fill("#academic_year", "2026-2027");
  351 | 
  352 |       const step1Audit = await auditCurrentPageLayout(page);
  353 |       expect(step1Audit.hasOverflow).toBe(false);
  354 | 
  355 |       await page.getByRole("button", { name: "Suivant" }).click();
  356 |       await expect(
  357 |         page.getByRole("heading", { name: "Bootcamp" })
  358 |       ).toBeVisible();
  359 | 
  360 |       if (browserName === "chromium" && vp.name === "375") {
  361 |         await page.screenshot({
  362 |           path: path.join(AFTER_SHOTS_DIR, "postuler-step2-375.png"),
  363 |         });
  364 |       }
  365 | 
  366 |       const step2Audit = await auditCurrentPageLayout(page);
  367 |       expect(step2Audit.hasOverflow).toBe(false);
  368 | 
  369 |       // Remplit l'étape 2
  370 |       await page.locator('label[for="available_all_three_days-Oui"]').click();
  371 |       await page.locator('label[for="participation_mode-avec_idee"]').click();
  372 |       await page.locator('label[for^="domains-Sant_"]').click();
  373 |       await page.fill(
  374 |         "#problem_statement",
  375 |         "Les petites cliniques peinent à retrouver rapidement les dossiers patients."
  376 |       );
  377 |       await page.fill(
  378 |         "#problem_evidence",
  379 |         "Enquête directe auprès de 10 agents de santé à Abomey-Calavi."
  380 |       );
  381 |       await page.fill("#skills", "Analyse de données et gestion de projet.");
  382 |       await page.fill(
  383 |         "#motivation",
  384 |         "Je veux tester cette solution concrète durant les trois jours du bootcamp."
  385 |       );
  386 |       await page.locator('label[for="team_status-seul"]').click();
  387 | 
  388 |       // Passe aux étapes 3, 4, 5, 6, 7 et vérifie scrollWidth <= innerWidth à chaque étape
  389 |       for (const expectedStep of [
  390 |         "Parcours",
  391 |         "Écosystème",
  392 |         "Vision CIG",
  393 |         "Fellows & ambition",
  394 |         "Envoi",
  395 |       ]) {
  396 |         await page.getByRole("button", { name: "Suivant" }).click();
  397 |         await expect(
  398 |           page.getByRole("heading", { name: expectedStep })
  399 |         ).toBeVisible();
  400 |         const audit = await auditCurrentPageLayout(page);
  401 |         expect(
  402 |           audit.hasOverflow,
  403 |           `Débordement sur /postuler étape ${expectedStep} @${vp.name}`
  404 |         ).toBe(false);
  405 |         expect(audit.smallTargets).toEqual([]);
  406 |       }
  407 | 
  408 |       if (browserName === "chromium" && vp.name === "320") {
  409 |         await page.screenshot({
  410 |           path: path.join(AFTER_SHOTS_DIR, "postuler-step7-320.png"),
```