# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: motion-compact.spec.ts >> Vérifications Accueil 4 sections, Vitrine Admin-only déportée, Banderole, Pied de page texte & Mode Réduit Compact >> menu FAQ (mobile tiroir bas & desktop latéral 480px), focus clavier, mode réduit manuel, pied de page liens texte & axe-core
- Location: tests\motion-compact.spec.ts:376:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('footer').getByRole('link', { name: 'Partenaires' })
Expected: visible
Error: strict mode violation: locator('footer').getByRole('link', { name: 'Partenaires' }) resolved to 2 elements:
    1) <a href="/partenaires" class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center py-2 text-white underline-offset-4 transition-colors hover:text-[#FEF3C7] hover:underline focus-visible:text-[#FEF3C7] focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Partenaires</a> aka getByRole('link', { name: 'Partenaires', exact: true })
    2) <a target="_blank" rel="noopener noreferrer" href="https://wa.me/2290161135008" class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center py-2 text-white underline-offset-4 transition-colors hover:text-[#FEF3C7] hover:underline focus-visible:text-[#FEF3C7] focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">WhatsApp entreprises et partenaires</a> aka getByRole('link', { name: 'WhatsApp entreprises et' })

Call log:
  - Expect "toBeVisible" locator('footer').getByRole('link', { name: 'Partenaires' }) with timeout 10000ms
  - waiting for locator('footer').getByRole('link', { name: 'Partenaires' })

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - link "Aller au contenu principal" [ref=e4] [cursor=pointer]:
        - /url: "#contenu-principal"
      - generic [ref=e5]:
        - link "Campus Innovation Group — Retour à l'accueil" [ref=e6] [cursor=pointer]:
          - /url: ""
          - generic [ref=e7]: Campus Innovation Group
        - generic [ref=e14]:
          - link "Postuler" [ref=e15] [cursor=pointer]:
            - /url: postuler
          - button "Ouvrir le menu" [active] [ref=e16] [cursor=pointer]
    - main [ref=e18]:
      - generic [ref=e21]:
        - generic [ref=e22]:
          - heading "Vos idées méritent de devenir des projets." [level=1] [ref=e23]
          - paragraph [ref=e24]: 3 jours. De vrais problèmes. Du 25 au 27 février 2027.
          - generic [ref=e25]:
            - link "Postuler" [ref=e26] [cursor=pointer]:
              - /url: postuler
            - link "Découvrir le programme" [ref=e30] [cursor=pointer]:
              - /url: "#programme"
          - paragraph [ref=e31]:
            - generic [ref=e32]:
              - text: Dans
              - strong [ref=e33]: 56 j 5 h
              - text: ·
            - text: Candidatures jusqu'au 17 février
        - generic [ref=e34]:
          - img "Des étudiants de Campus Innovation Group travaillent ensemble autour d'un ordinateur portable." [ref=e35]
          - generic: Image d'illustration
      - region "Informations clés" [ref=e37]:
        - generic [ref=e38]:
          - generic [ref=e39]:
            - generic [ref=e40]: Accord Direction ENEAM
            - generic [ref=e45]:
              - text: "Référents académiques :"
              - strong [ref=e46]: Dr Mebounou Crescent
              - text: ·
              - strong [ref=e47]: Dr Chabi Taba Wahabou Kassim
            - generic [ref=e50]: Phase pilote ENEAM (Université d'Abomey-Calavi)
            - generic [ref=e55]: Accord Direction ENEAM
            - generic [ref=e59]:
              - text: "Référents académiques :"
              - strong [ref=e60]: Dr Mebounou Crescent
              - text: ·
              - strong [ref=e61]: Dr Chabi Taba Wahabou Kassim
            - generic [ref=e65]: Phase pilote ENEAM (Université d'Abomey-Calavi)
          - generic [aria-hidden] [ref=e68]:
            - generic [ref=e69]: Accord Direction ENEAM
            - generic [ref=e74]:
              - text: "Référents académiques :"
              - strong [ref=e75]: Dr Mebounou Crescent
              - text: ·
              - strong [ref=e76]: Dr Chabi Taba Wahabou Kassim
            - generic [ref=e79]: Phase pilote ENEAM (Université d'Abomey-Calavi)
            - generic [ref=e84]: Accord Direction ENEAM
            - generic [ref=e88]:
              - text: "Référents académiques :"
              - strong [ref=e89]: Dr Mebounou Crescent
              - text: ·
              - strong [ref=e90]: Dr Chabi Taba Wahabou Kassim
            - generic [ref=e94]: Phase pilote ENEAM (Université d'Abomey-Calavi)
      - generic [ref=e98]:
        - generic [ref=e99]:
          - generic [ref=e100]:
            - heading "De l'idée au projet, un chemin clair." [level=2] [ref=e101]
            - paragraph [ref=e102]: Un problème réel d'abord. Pas un concours d'idées.
          - link "Lire notre histoire" [ref=e103] [cursor=pointer]:
            - /url: histoire
        - generic [ref=e104]:
          - tablist "Parcours du programme en six étapes" [ref=e105]:
            - tab "01 Explorer" [selected] [ref=e106] [cursor=pointer]:
              - generic [ref=e107]: "01"
              - generic [ref=e108]: Explorer
            - tab "02 Construire" [ref=e109] [cursor=pointer]:
              - generic [ref=e110]: "02"
              - generic [ref=e111]: Construire
            - tab "03 Tester" [ref=e112] [cursor=pointer]:
              - generic [ref=e113]: "03"
              - generic [ref=e114]: Tester
            - tab "04 Valider" [ref=e115] [cursor=pointer]:
              - generic [ref=e116]: "04"
              - generic [ref=e117]: Valider
            - tab "05 Déployer" [ref=e118] [cursor=pointer]:
              - generic [ref=e119]: "05"
              - generic [ref=e120]: Déployer
            - tab "06 Lancer" [ref=e121] [cursor=pointer]:
              - generic [ref=e122]: "06"
              - generic [ref=e123]: Lancer
          - tabpanel "01 Explorer" [ref=e125]:
            - generic [ref=e126]: "Explorer :"
            - text: Comprendre le vrai problème.
      - generic [ref=e128]:
        - generic [ref=e129]:
          - generic [ref=e130]:
            - heading "3 jours pour passer à l'action." [level=2] [ref=e131]
            - paragraph [ref=e132]: Ouvert à toute l'ENEAM · Gratuit.
          - link "Voir le programme complet" [ref=e133] [cursor=pointer]:
            - /url: programme
        - generic [ref=e134]:
          - generic [ref=e135]:
            - tablist "Programme des trois jours du bootcamp" [ref=e136]:
              - tab "Jeudi" [selected] [ref=e137] [cursor=pointer]
              - tab "Vendredi" [ref=e138] [cursor=pointer]
              - tab "Samedi" [ref=e139] [cursor=pointer]
            - tabpanel "Jeudi" [ref=e141]:
              - generic [ref=e142]:
                - heading "Comprendre" [level=3] [ref=e143]
                - list [ref=e144]:
                  - listitem [ref=e145]:
                    - generic [ref=e147]: Choisir un problème
                  - listitem [ref=e148]:
                    - generic [ref=e150]: Former l'équipe
                  - listitem [ref=e151]:
                    - generic [ref=e153]: Écouter des praticiens
          - generic [ref=e154]:
            - heading "3 projets mis à l'honneur" [level=3] [ref=e155]
            - paragraph [ref=e156]: Mentorat · 2e édition · Visibilité
          - generic [ref=e158]:
            - generic [ref=e159]:
              - paragraph [ref=e160]: Tous les domaines.
              - paragraph [ref=e161]: Pas besoin de coder.
            - tablist "Domaines éligibles" [ref=e162]:
              - tab "Gestion et finance" [selected] [ref=e163] [cursor=pointer]
              - tab "Santé" [ref=e165] [cursor=pointer]
              - tab "Agriculture" [ref=e167] [cursor=pointer]
              - tab "Administration" [ref=e169] [cursor=pointer]
              - tab "Éducation" [ref=e171] [cursor=pointer]
              - tab "Droit" [ref=e173] [cursor=pointer]
              - tab "Énergie et environnement" [ref=e175] [cursor=pointer]
              - tab "Autres" [ref=e177] [cursor=pointer]
            - tabpanel "Gestion et finance" [ref=e180]:
              - generic [ref=e181]: "Gestion et finance :"
              - text: Gestion d'entreprise et risques financiers.
      - generic [ref=e183]:
        - heading "Prêt à lancer votre projet ?" [level=2] [ref=e185]
        - generic [ref=e186]:
          - article [ref=e187]:
            - generic [ref=e188]:
              - heading "Participer au bootcamp" [level=3] [ref=e189]
              - paragraph [ref=e190]: Résoudre un vrai problème en 3 jours.
            - link "Postuler" [ref=e192] [cursor=pointer]:
              - /url: postuler
          - article [ref=e196]:
            - generic [ref=e197]:
              - heading "Devenir Fellow" [level=3] [ref=e198]
              - paragraph [ref=e199]: Animer la communauté sur le campus.
            - link "Devenir Fellow" [ref=e201] [cursor=pointer]:
              - /url: postuler?profil=fellow
    - contentinfo [ref=e205]:
      - generic [ref=e206]:
        - generic [ref=e207]:
          - link "Campus Innovation Group — Accueil" [ref=e208] [cursor=pointer]:
            - /url: ""
            - generic [ref=e209]: Campus Innovation Group
          - paragraph [ref=e216]: Initiative d'étudiants béninois pour l'innovation universitaire.
        - navigation "Navigation pied de page" [ref=e217]:
          - link "Notre histoire" [ref=e218] [cursor=pointer]:
            - /url: histoire
          - generic [aria-hidden] [ref=e219]: ·
          - link "Programme" [ref=e220] [cursor=pointer]:
            - /url: programme
          - generic [aria-hidden] [ref=e221]: ·
          - link "Mentors" [ref=e222] [cursor=pointer]:
            - /url: mentors
          - generic [aria-hidden] [ref=e223]: ·
          - link "Partenaires" [ref=e224] [cursor=pointer]:
            - /url: partenaires
          - generic [aria-hidden] [ref=e225]: ·
          - link "FAQ" [ref=e226] [cursor=pointer]:
            - /url: faq
          - generic [aria-hidden] [ref=e227]: ·
          - link "Postuler" [ref=e228] [cursor=pointer]:
            - /url: postuler
        - navigation "Contacts directs" [ref=e229]:
          - link "campusinnovationgroup@gmail.com" [ref=e230] [cursor=pointer]:
            - /url: mailto:campusinnovationgroup@gmail.com
          - generic [aria-hidden] [ref=e231]: ·
          - link "WhatsApp étudiants" [ref=e232] [cursor=pointer]:
            - /url: https://wa.me/2290156722257
          - generic [aria-hidden] [ref=e233]: ·
          - link "WhatsApp entreprises et partenaires" [ref=e234] [cursor=pointer]:
            - /url: https://wa.me/2290161135008
        - generic [ref=e235]:
          - navigation "Informations légales" [ref=e236]:
            - link "Mentions légales" [ref=e237] [cursor=pointer]:
              - /url: mentions-legales
            - generic [aria-hidden] [ref=e238]: ·
            - link "Politique de confidentialité" [ref=e239] [cursor=pointer]:
              - /url: confidentialite
          - button "Réduire animations" [ref=e240] [cursor=pointer]
        - paragraph [ref=e241]: © 2026 Campus Innovation Group · Phase pilote (constitution juridique en cours)
  - alert [ref=e242]
```

# Test source

```ts
  327 |     }
  328 | 
  329 |     // Domaines intégré dans #bootcamp : sélection directe des 8 domaines, un seul détail affiché, sans rotateur automatique
  330 |     expect(await page.locator("#bootcamp [data-domains-block] [role='tablist'] [role='tab']").count()).toBe(8);
  331 |     expect(await page.locator("#bootcamp [data-domains-block] article").count()).toBe(8);
  332 |     expect(await page.locator("#bootcamp [aria-roledescription='carrousel']").count()).toBe(0);
  333 | 
  334 |     // Bannière défilante CSS pure (13px mobile / 14px desktop, continue au survol, sans coupure)
  335 |     await page.locator(".marquee").hover();
  336 |     const marqueeCheck = await page.locator(".marquee").evaluate(async (root) => {
  337 |       const track = root.querySelector(".marquee__track") as HTMLElement;
  338 |       const groups = Array.from(root.querySelectorAll(".marquee__group")) as HTMLElement[];
  339 |       const x0 = track.getBoundingClientRect().x;
  340 |       await new Promise((r) => setTimeout(r, 350));
  341 |       const x1 = track.getBoundingClientRect().x;
  342 |       const style = window.getComputedStyle(root);
  343 |       const trackStyle = window.getComputedStyle(track);
  344 |       return {
  345 |         fontPx: parseFloat(style.fontSize),
  346 |         animationName: trackStyle.animationName,
  347 |         playState: trackStyle.animationPlayState,
  348 |         x0,
  349 |         x1,
  350 |         movedContinuously: x1 < x0,
  351 |         group1Width: groups[0]?.getBoundingClientRect().width ?? 0,
  352 |         group2Width: groups[1]?.getBoundingClientRect().width ?? 0,
  353 |         viewportWidth: window.innerWidth,
  354 |       };
  355 |     });
  356 |     expect(marqueeCheck.fontPx).toBeGreaterThanOrEqual(13);
  357 |     expect(marqueeCheck.animationName).toBe("marquee-scroll");
  358 |     expect(marqueeCheck.playState).toBe("running");
  359 |     expect(marqueeCheck.movedContinuously).toBe(true);
  360 |     expect(marqueeCheck.group1Width).toBeGreaterThanOrEqual(marqueeCheck.viewportWidth);
  361 | 
  362 |     // Pied de page : liens texte uniquement, aucun numéro +229 en clair, aucun bouton accordéon ni pastille ronde
  363 |     const footerCheck = await page.locator("footer").evaluate((el) => ({
  364 |       text: (el as HTMLElement).innerText,
  365 |       linkCount: el.querySelectorAll("a").length,
  366 |       roundButtonsCount: el.querySelectorAll("a.rounded-full, button.rounded-full").length,
  367 |       accordionButtonsCount: el.querySelectorAll("button[aria-expanded]").length,
  368 |     }));
  369 |     expect(footerCheck.text).not.toContain("+229");
  370 |     expect(footerCheck.text).not.toContain("229 01");
  371 |     expect(footerCheck.linkCount).toBeGreaterThanOrEqual(11);
  372 |     expect(footerCheck.roundButtonsCount).toBe(0);
  373 |     expect(footerCheck.accordionButtonsCount).toBe(0);
  374 |   });
  375 | 
  376 |   test("menu FAQ (mobile tiroir bas & desktop latéral 480px), focus clavier, mode réduit manuel, pied de page liens texte & axe-core", async ({
  377 |     browser,
  378 |     browserName,
  379 |   }) => {
  380 |     test.skip(browserName !== "chromium", "Audit interactif & axe-core sur Chromium");
  381 | 
  382 |     const touchCtx = await browser.newContext({
  383 |       viewport: { width: 390, height: 844 },
  384 |       hasTouch: true,
  385 |       isMobile: true,
  386 |     });
  387 |     const page = await touchCtx.newPage();
  388 |     await page.goto("/", { waitUntil: "domcontentloaded" });
  389 |     await page.evaluate(() => document.fonts.ready);
  390 | 
  391 |     // 1. Menu mobile -> FAQ drawer (<= 85 svh), focus retourné à la fermeture
  392 |     const menuToggle = page.getByRole("button", { name: "Ouvrir le menu" });
  393 |     await menuToggle.tap();
  394 |     const mobileMenu = page.locator("#mobile-navigation-drawer");
  395 |     await expect(mobileMenu).toBeVisible();
  396 |     await expect(mobileMenu.getByRole("link", { name: "Programme" })).toBeVisible();
  397 |     await expect(mobileMenu.getByRole("link", { name: "Bootcamp" })).toBeVisible();
  398 |     await expect(mobileMenu.getByRole("link", { name: "Notre histoire" })).toBeVisible();
  399 |     await expect(mobileMenu.getByRole("link", { name: "Mentors" })).toBeVisible();
  400 |     await expect(mobileMenu.getByRole("link", { name: "Partenaires" })).toBeVisible();
  401 |     await mobileMenu.getByRole("button", { name: "FAQ" }).tap();
  402 | 
  403 |     const faqDialog = page.locator("#faq-drawer-dialog");
  404 |     await expect(faqDialog).toBeVisible();
  405 |     const box = (await faqDialog.boundingBox())!;
  406 |     expect(box.height).toBeLessThanOrEqual(844 * 0.86);
  407 | 
  408 |     const faqButtons = faqDialog.locator("button[aria-expanded]");
  409 |     await expect(faqButtons).toHaveCount(6);
  410 |     await faqButtons.nth(4).tap();
  411 |     await expect(faqButtons.nth(4)).toHaveAttribute("aria-expanded", "true");
  412 |     await expect(faqDialog).toContainText("CIG n'a aucune part automatique");
  413 | 
  414 |     await page.keyboard.press("Escape");
  415 |     await expect(faqDialog).toBeHidden();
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
> 427 |     await expect(footer.getByRole("link", { name: "Partenaires" })).toBeVisible();
      |                                                                     ^ Error: expect(locator).toBeVisible() failed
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
  516 |     ).toBeVisible();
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
```