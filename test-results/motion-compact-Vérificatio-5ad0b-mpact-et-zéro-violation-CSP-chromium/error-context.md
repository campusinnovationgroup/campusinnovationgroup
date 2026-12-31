# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: motion-compact.spec.ts >> Vérifications Accueil 4 sections, Vitrine Admin-only déportée, Banderole, Pied de page texte & Mode Réduit Compact >> /faq sans JavaScript, mode prefers-reduced-motion compact et zéro violation CSP
- Location: tests\motion-compact.spec.ts:502:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator:  getByText(/CIG n'a aucune part automatique/i).first()
Expected: visible
Received: hidden
Timeout:  10000ms

Call log:
  - Expect "toBeVisible" getByText(/CIG n'a aucune part automatique/i).first() with timeout 10000ms
  - waiting for getByText(/CIG n'a aucune part automatique/i).first()
    23 × locator resolved to <p class="max-w-[70ch] pb-3.5 text-sm leading-relaxed text-[#4F485F]">Il reste le vôtre. CIG n'a aucune part automatiqu…</p>
       - unexpected value "hidden"

```

```yaml
- banner:
  - link "Aller au contenu principal":
    - /url: "#contenu-principal"
  - link "Campus Innovation Group — Retour à l'accueil":
    - /url: /
    - text: Campus Innovation Group
  - link "Postuler":
    - /url: /postuler
  - button "Ouvrir le menu"
- main:
  - link "Retour à l'accueil":
    - /url: /
  - paragraph: Questions fréquentes
  - heading "Tout savoir sur le bootcamp CIG." [level=1]
  - paragraph: Retrouvez les réponses essentielles pour préparer votre candidature à l'ENEAM avant le 17 février.
  - heading "Faut-il savoir coder ?" [level=3]:
    - button "Faut-il savoir coder ?" [expanded]
  - paragraph: "Non. Gestion, finance, santé, droit, agriculture : chaque filière a sa place."
  - heading "Faut-il avoir une startup ?" [level=3]:
    - button "Faut-il avoir une startup ?"
  - heading "Est-ce payant ?" [level=3]:
    - button "Est-ce payant ?"
  - heading "Qui peut candidater ?" [level=3]:
    - button "Qui peut candidater ?"
  - heading "Que devient mon projet ?" [level=3]:
    - button "Que devient mon projet ?"
  - heading "Quand sont les résultats ?" [level=3]:
    - button "Quand sont les résultats ?"
  - link "Postuler":
    - /url: /postuler
  - link "Voir le programme détaillé":
    - /url: /programme
- contentinfo:
  - link "Campus Innovation Group — Accueil":
    - /url: /
    - text: Campus Innovation Group
  - paragraph: Initiative d'étudiants béninois pour l'innovation universitaire.
  - navigation "Navigation pied de page":
    - link "Notre histoire":
      - /url: /histoire
    - link "Programme":
      - /url: /programme
    - link "Mentors":
      - /url: /mentors
    - link "Partenaires":
      - /url: /partenaires
    - link "FAQ":
      - /url: /faq
    - link "Postuler":
      - /url: /postuler
  - navigation "Contacts directs":
    - link "campusinnovationgroup@gmail.com":
      - /url: mailto:campusinnovationgroup@gmail.com
    - link "WhatsApp étudiants":
      - /url: https://wa.me/2290156722257
    - link "WhatsApp entreprises et partenaires":
      - /url: https://wa.me/2290161135008
  - navigation "Informations légales":
    - link "Mentions légales":
      - /url: /mentions-legales
    - link "Politique de confidentialité":
      - /url: /confidentialite
  - button "Réduire animations"
  - paragraph: © 2026 Campus Innovation Group · Phase pilote (constitution juridique en cours)
```

# Test source

```ts
  416 |     await expect(menuToggle).toBeFocused();
  417 | 
  418 |     // 2. Aucune barre fixe "Postuler" en bas sur mobile au défilement
  419 |     await page.evaluate(() => window.scrollTo(0, 560));
  420 |     await page.waitForTimeout(150);
  421 |     await expect(page.locator("#mobile-sticky-apply")).toHaveCount(0);
  422 | 
  423 |     // 3. Pied de page : liens directement visibles sans accordéon
  424 |     const footer = page.locator("footer");
  425 |     await expect(footer.getByRole("link", { name: "Notre histoire" })).toBeVisible();
  426 |     await expect(footer.getByRole("link", { name: "FAQ" })).toBeVisible();
  427 |     await expect(footer.getByRole("link", { name: "Partenaires" })).toBeVisible();
  428 |     await expect(footer.getByRole("link", { name: "Politique de confidentialité" })).toBeVisible();
  429 | 
  430 |     safeWriteScreenshot(
  431 |       path.join(COMPACT_DIR, "footer-mobile-390.png"),
  432 |       await footer.screenshot()
  433 |     );
  434 | 
  435 |     // 4. Mode utilisateur "Réduire les animations" : banderole arrêtée, Domaines/Récompenses restent en sélection manuelle nette
  436 |     const reduceBtn = footer.getByRole("button", { name: /Réduire|Animations réduites/i });
  437 |     await reduceBtn.scrollIntoViewIfNeeded();
  438 |     await reduceBtn.tap();
  439 |     await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
  440 | 
  441 |     const reducedMarquee = await page
  442 |       .locator(".marquee__track")
  443 |       .evaluate((el) => {
  444 |         const st = window.getComputedStyle(el);
  445 |         return { anim: st.animationName, transform: st.transform };
  446 |       });
  447 |     expect(reducedMarquee.anim).toBe("none");
  448 |     expect(
  449 |       reducedMarquee.transform === "none" ||
  450 |         reducedMarquee.transform === "matrix(1, 0, 0, 1, 0, 0)"
  451 |     ).toBe(true);
  452 | 
  453 |     const secondDomainTab = page
  454 |       .locator("#bootcamp [data-domains-block]")
  455 |       .getByRole("tab", { name: /Santé/i });
  456 |     await secondDomainTab.scrollIntoViewIfNeeded();
  457 |     await secondDomainTab.tap();
  458 |     await expect(page.locator("#bootcamp [data-domains-block]")).toContainText("Accès aux soins");
  459 | 
  460 |     const fridayTab = page
  461 |       .locator("#bootcamp")
  462 |       .getByRole("tab", { name: /Vendredi/i });
  463 |     await fridayTab.scrollIntoViewIfNeeded();
  464 |     await fridayTab.tap();
  465 |     await expect(page.locator("#bootcamp")).toContainText("Tester sur le terrain");
  466 | 
  467 |     // axe-core 0 erreur critique/sérieuse
  468 |     const mobileAxe = await new AxeBuilder({ page: page as never })
  469 |       .disableRules(["color-contrast"])
  470 |       .analyze();
  471 |     const mobileCritical = mobileAxe.violations.filter((v) =>
  472 |       ["critical", "serious"].includes(v.impact ?? "")
  473 |     );
  474 |     expect(mobileCritical).toEqual([]);
  475 |     await touchCtx.close();
  476 | 
  477 |     // 5. Desktop 1440px : FAQ en panneau latéral droit (480 px), capture footer 1440
  478 |     const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  479 |     const deskPage = await deskCtx.newPage();
  480 |     await deskPage.goto("/", { waitUntil: "domcontentloaded" });
  481 |     await deskPage.evaluate(() => document.fonts.ready);
  482 | 
  483 |     safeWriteScreenshot(
  484 |       path.join(COMPACT_DIR, "footer-desktop-1440.png"),
  485 |       await deskPage.locator("footer").screenshot()
  486 |     );
  487 | 
  488 |     const deskFaqBtn = deskPage
  489 |       .locator("header nav")
  490 |       .getByRole("button", { name: "FAQ", exact: true });
  491 |     await deskFaqBtn.click();
  492 |     const deskDialog = deskPage.locator("#faq-drawer-dialog");
  493 |     await expect(deskDialog).toBeVisible();
  494 |     const deskBox = (await deskDialog.boundingBox())!;
  495 |     expect(deskBox.width).toBeCloseTo(480, 0);
  496 |     await deskPage.keyboard.press("Escape");
  497 |     await expect(deskDialog).toBeHidden();
  498 |     await expect(deskFaqBtn).toBeFocused();
  499 |     await deskCtx.close();
  500 |   });
  501 | 
  502 |   test("/faq sans JavaScript, mode prefers-reduced-motion compact et zéro violation CSP", async ({
  503 |     browser,
  504 |     browserName,
  505 |   }) => {
  506 |     test.skip(browserName !== "chromium", "Audit /faq no-JS & CSP sous Chromium");
  507 |     const noJsCtx = await browser.newContext({
  508 |       javaScriptEnabled: false,
  509 |       viewport: { width: 390, height: 844 },
  510 |     });
  511 | 
  512 |     const faqNoJs = await noJsCtx.newPage();
  513 |     await faqNoJs.goto("/faq", { waitUntil: "domcontentloaded" });
  514 |     await expect(
  515 |       faqNoJs.getByText(/CIG n'a aucune part automatique/i).first()
> 516 |     ).toBeVisible();
      |       ^ Error: expect(locator).toBeVisible() failed
  517 |     await expect(
  518 |       faqNoJs.getByText(/Réponse au plus tard le 19 février/i).first()
  519 |     ).toBeVisible();
  520 | 
  521 |     const homeNoJs = await noJsCtx.newPage();
  522 |     await homeNoJs.goto("/", { waitUntil: "domcontentloaded" });
  523 |     await expect(homeNoJs.getByText(/Dr Mebounou Crescent/i).first()).toBeVisible();
  524 |     await expect(
  525 |       homeNoJs.getByText(/Conformité et accès à l'information juridique/i).first()
  526 |     ).toBeVisible();
  527 |     await expect(
  528 |       homeNoJs.locator("footer").getByRole("link", { name: "Politique de confidentialité" })
  529 |     ).toBeVisible();
  530 |     await noJsCtx.close();
  531 | 
  532 |     const cspErrors: string[] = [];
  533 |     const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  534 |     const page = await ctx.newPage();
  535 |     page.on("console", (msg) => {
  536 |       if (
  537 |         msg.type() === "error" &&
  538 |         /Content Security Policy|CSP|unsafe-eval/i.test(msg.text())
  539 |       ) {
  540 |         cspErrors.push(msg.text());
  541 |       }
  542 |     });
  543 |     await page.emulateMedia({ reducedMotion: "reduce" });
  544 |     await page.goto("/", { waitUntil: "domcontentloaded" });
  545 |     await expect(page.locator("h1")).toBeVisible();
  546 |     const osReducedHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  547 |     expect(osReducedHeight).toBeLessThanOrEqual(4200);
  548 |     expect(cspErrors).toEqual([]);
  549 |     await ctx.close();
  550 |   });
  551 | });
  552 | 
```