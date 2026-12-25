# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: motion-compact.spec.ts >> Vérifications Mobile Compact, Vitrine Admin-only, Banderole Référents, FAQ hors accueil & Mode Réduit Compact >> menu FAQ (mobile tiroir bas & desktop latéral 480px), focus clavier, mode réduit manuel, accordéons footer & axe-core
- Location: ..\..\..\.gemini\antigravity\brain\bdda9fa9-8363-49aa-ac04-c7c446c444ef\scratch\pw-tests\motion-compact.spec.ts:277:3

# Error details

```
Error: [
  {
    "id": "scrollable-region-focusable",
    "impact": "serious",
    "tags": [
      "cat.keyboard",
      "wcag2a",
      "wcag211",
      "wcag213",
      "TTv5",
      "TT4.a",
      "EN-301-549",
      "EN-9.2.1.1",
      "EN-9.2.1.3",
      "RGAAv4",
      "RGAA-7.3.2"
    ],
    "description": "Ensure elements that have scrollable content are accessible by keyboard in Safari",
    "help": "Scrollable region must have keyboard access",
    "helpUrl": "https://dequeuniversity.com/rules/axe/4.14/scrollable-region-focusable?application=playwright",
    "nodes": [
      {
        "any": [
          {
            "id": "focusable-content",
            "data": null,
            "relatedNodes": [],
            "impact": "serious",
            "message": "Element should have focusable content"
          },
          {
            "id": "focusable-element",
            "data": null,
            "relatedNodes": [],
            "impact": "serious",
            "message": "Element should be focusable"
          }
        ],
        "all": [],
        "none": [],
        "impact": "serious",
        "html": "<div class=\"cig-rotator-stage no-scrollbar mt-2 flex overflow-x-auto snap-x snap-mandatory rounded-[10px] border border-white/15 bg-white/[0.05]\">",
        "target": [
          ".bg-white\\/\\[0\\.05\\]"
        ],
        "failureSummary": "Fix any of the following:\n  Element should have focusable content\n  Element should be focusable"
      },
      {
        "any": [
          {
            "id": "focusable-content",
            "data": null,
            "relatedNodes": [],
            "impact": "serious",
            "message": "Element should have focusable content"
          },
          {
            "id": "focusable-element",
            "data": null,
            "relatedNodes": [],
            "impact": "serious",
            "message": "Element should be focusable"
          }
        ],
        "all": [],
        "none": [],
        "impact": "serious",
        "html": "<div class=\"cig-rotator-stage no-scrollbar mx-auto flex h-[176px] sm:h-[188px] max-w-2xl items-center overflow-x-auto snap-x snap-mandatory rounded-[16px] border border-[#E5DFF0] bg-[#FBF9FE]\">",
        "target": [
          ".h-\\[176px\\]"
        ],
        "failureSummary": "Fix any of the following:\n  Element should have focusable content\n  Element should be focusable"
      }
    ]
  }
]

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 80

- Array []
+ Array [
+   Object {
+     "description": "Ensure elements that have scrollable content are accessible by keyboard in Safari",
+     "help": "Scrollable region must have keyboard access",
+     "helpUrl": "https://dequeuniversity.com/rules/axe/4.14/scrollable-region-focusable?application=playwright",
+     "id": "scrollable-region-focusable",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "all": Array [],
+         "any": Array [
+           Object {
+             "data": null,
+             "id": "focusable-content",
+             "impact": "serious",
+             "message": "Element should have focusable content",
+             "relatedNodes": Array [],
+           },
+           Object {
+             "data": null,
+             "id": "focusable-element",
+             "impact": "serious",
+             "message": "Element should be focusable",
+             "relatedNodes": Array [],
+           },
+         ],
+         "failureSummary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "html": "<div class=\"cig-rotator-stage no-scrollbar mt-2 flex overflow-x-auto snap-x snap-mandatory rounded-[10px] border border-white/15 bg-white/[0.05]\">",
+         "impact": "serious",
+         "none": Array [],
+         "target": Array [
+           ".bg-white\\/\\[0\\.05\\]",
+         ],
+       },
+       Object {
+         "all": Array [],
+         "any": Array [
+           Object {
+             "data": null,
+             "id": "focusable-content",
+             "impact": "serious",
+             "message": "Element should have focusable content",
+             "relatedNodes": Array [],
+           },
+           Object {
+             "data": null,
+             "id": "focusable-element",
+             "impact": "serious",
+             "message": "Element should be focusable",
+             "relatedNodes": Array [],
+           },
+         ],
+         "failureSummary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "html": "<div class=\"cig-rotator-stage no-scrollbar mx-auto flex h-[176px] sm:h-[188px] max-w-2xl items-center overflow-x-auto snap-x snap-mandatory rounded-[16px] border border-[#E5DFF0] bg-[#FBF9FE]\">",
+         "impact": "serious",
+         "none": Array [],
+         "target": Array [
+           ".h-\\[176px\\]",
+         ],
+       },
+     ],
+     "tags": Array [
+       "cat.keyboard",
+       "wcag2a",
+       "wcag211",
+       "wcag213",
+       "TTv5",
+       "TT4.a",
+       "EN-301-549",
+       "EN-9.2.1.1",
+       "EN-9.2.1.3",
+       "RGAAv4",
+       "RGAA-7.3.2",
+     ],
+   },
+ ]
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
          - button "Ouvrir le menu" [ref=e16] [cursor=pointer]
    - main [ref=e18]:
      - generic [ref=e20]:
        - generic [ref=e21]:
          - img "Des étudiants et mentors de Campus Innovation Group travaillent ensemble autour d'un ordinateur portable." [ref=e22]
          - generic: Image d'illustration
        - generic [ref=e24]:
          - heading "Vos idées méritent de devenir des projets." [level=1] [ref=e25]
          - paragraph [ref=e26]: 3 jours. Vrais problèmes. Mentors. 28–30 janvier 2027.
          - generic [ref=e27]:
            - link "Postuler" [ref=e28] [cursor=pointer]:
              - /url: postuler
            - link "Découvrir le programme" [ref=e32] [cursor=pointer]:
              - /url: "#programme"
          - paragraph [ref=e33]:
            - generic [ref=e34]:
              - text: Bootcamp dans
              - strong [ref=e35]: 34 j 7 h
            - text: · Candidatures jusqu'au 20 janvier
      - generic [ref=e37]:
        - paragraph [ref=e39]: Accord Direction ENEAM · Gratuit · Jusqu'au 20 janvier
        - 'generic "Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim" [ref=e40]':
          - paragraph [ref=e42]:
            - generic [ref=e48]: "Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim · Phase pilote ENEAM (Université d'Abomey-Calavi)"
      - generic [ref=e50]:
        - generic [ref=e51]:
          - generic [ref=e52]:
            - paragraph [ref=e53]: Constats & programme
            - 'heading "Des talents d''un côté, des problèmes réels de l''autre : il manque le chemin pour les réaliser." [level=2] [ref=e54]'
            - paragraph [ref=e55]: "Pilote d'un semestre à l'ENEAM, puis ouvert aux autres écoles : du terrain jusqu'au lancement."
          - generic [ref=e56]:
            - generic [ref=e57]: "6"
            - generic [ref=e58]: étapes
        - generic [ref=e59]:
          - tablist "Parcours du programme en six étapes" [ref=e60]:
            - tab "Explorer" [selected] [ref=e61] [cursor=pointer]
            - tab "Construire" [ref=e66] [cursor=pointer]
            - tab "Tester" [ref=e72] [cursor=pointer]
            - tab "Valider" [ref=e76] [cursor=pointer]
            - tab "Déployer" [ref=e81] [cursor=pointer]
            - tab "Lancer" [ref=e88] [cursor=pointer]
          - tabpanel "Explorer" [ref=e95]:
            - paragraph [ref=e100]: Comprendre le vrai problème.
        - paragraph [ref=e101]: Un problème réel d'abord. Pas un concours d'idées.
      - generic [ref=e103]:
        - generic [ref=e104]:
          - generic [ref=e105]:
            - paragraph [ref=e106]: Le bootcamp
            - heading "3 jours pour passer à l'action." [level=2] [ref=e107]
            - paragraph [ref=e108]: 28–30 janvier 2027 · ENEAM · Gratuit.
          - button "En savoir plus" [ref=e109] [cursor=pointer]
        - generic [ref=e113]:
          - tablist "Programme des trois jours du bootcamp" [ref=e114]:
            - tab "Jeudi" [selected] [ref=e115] [cursor=pointer]
            - tab "Vendredi" [ref=e116] [cursor=pointer]
            - tab "Samedi" [ref=e117] [cursor=pointer]
          - tabpanel "Jeudi" [ref=e119]:
            - generic [ref=e120]:
              - generic [ref=e122]:
                - generic [ref=e123]: Jeudi
                - heading "Comprendre" [level=3] [ref=e124]
              - list [ref=e128]:
                - listitem [ref=e129]:
                  - generic [ref=e131]: Choisir un vrai problème
                - listitem [ref=e132]:
                  - generic [ref=e134]: Former l'équipe
                - listitem [ref=e135]:
                  - generic [ref=e137]: Écouter des entrepreneurs
        - generic [ref=e138]:
          - heading "3 projets mis à l'honneur" [level=3] [ref=e140]
          - region "Distinctions des projets lauréats" [ref=e141]:
            - generic [ref=e143]:
              - group "Choisir une distinction" [ref=e144]:
                - button "Mentorat" [ref=e145] [cursor=pointer]
                - button "2e édition" [pressed] [ref=e151] [cursor=pointer]
                - button "Partenaires" [ref=e158] [cursor=pointer]
                - button "Accompagnement" [ref=e164] [cursor=pointer]
              - generic [ref=e169]:
                - generic [ref=e171]: "Mentorat :"
                - generic [ref=e172]:
                  - generic [ref=e173]: "2e édition :"
                  - generic [ref=e174]: Accès direct à l'ouverture inter-écoles.
                - generic [ref=e176]: "Partenaires :"
                - generic [ref=e178]: "Accompagnement :"
            - generic [ref=e180]:
              - 'group "Navigation : Distinctions des projets lauréats" [ref=e181]':
                - 'button "Afficher : Mentorat" [ref=e182] [cursor=pointer]'
                - 'button "Afficher : 2e édition" [ref=e184] [cursor=pointer]'
                - 'button "Afficher : Partenaires" [ref=e186] [cursor=pointer]'
                - 'button "Afficher : Accompagnement" [ref=e188] [cursor=pointer]'
              - generic [ref=e190]:
                - button "Élément précédent (Distinctions des projets lauréats)" [ref=e191] [cursor=pointer]
                - generic [ref=e194]: 2 / 4
                - button "Élément suivant (Distinctions des projets lauréats)" [active] [ref=e195] [cursor=pointer]
          - paragraph [ref=e198]: Autres récompenses annoncées prochainement.
      - generic [ref=e200]:
        - generic [ref=e201]:
          - generic [ref=e202]:
            - paragraph [ref=e203]: Domaines
            - 'heading "Tous les domaines. Un critère : un vrai problème." [level=2] [ref=e204]'
          - paragraph [ref=e205]: Pas besoin de coder.
        - region "Domaines éligibles" [ref=e206]:
          - generic [ref=e208]:
            - article [aria-hidden] [ref=e209]:
              - heading [level=3] [ref=e216]: Gestion et finance
            - article [ref=e217]:
              - generic [ref=e223]:
                - heading "Santé" [level=3] [ref=e224]
                - paragraph [ref=e225]: Accès aux soins et prévention.
            - article [aria-hidden] [ref=e226]:
              - heading [level=3] [ref=e233]: Agriculture
            - article [aria-hidden] [ref=e234]:
              - heading [level=3] [ref=e240]: Administration
            - article [aria-hidden] [ref=e241]:
              - heading [level=3] [ref=e248]: Éducation
            - article [aria-hidden] [ref=e249]:
              - heading [level=3] [ref=e257]: Droit
            - article [aria-hidden] [ref=e258]:
              - heading [level=3] [ref=e265]: Énergie et environnement
            - article [aria-hidden] [ref=e266]:
              - heading [level=3] [ref=e274]: Autres
          - generic [ref=e276]:
            - 'group "Navigation : Domaines éligibles" [ref=e277]':
              - 'button "Afficher : Gestion et finance" [ref=e278] [cursor=pointer]'
              - 'button "Afficher : Santé" [ref=e280] [cursor=pointer]'
              - 'button "Afficher : Agriculture" [ref=e282] [cursor=pointer]'
              - 'button "Afficher : Administration" [ref=e284] [cursor=pointer]'
              - 'button "Afficher : Éducation" [ref=e286] [cursor=pointer]'
              - 'button "Afficher : Droit" [ref=e288] [cursor=pointer]'
              - 'button "Afficher : Énergie et environnement" [ref=e290] [cursor=pointer]'
              - 'button "Afficher : Autres" [ref=e292] [cursor=pointer]'
            - generic [ref=e294]:
              - button "Élément précédent (Domaines éligibles)" [ref=e295] [cursor=pointer]
              - generic [ref=e298]: 2 / 8
              - button "Élément suivant (Domaines éligibles)" [ref=e299] [cursor=pointer]
      - generic [ref=e303]:
        - generic [ref=e304]:
          - generic [ref=e305]:
            - paragraph [ref=e306]: Mentors & Experts
            - heading "Des entrepreneurs et praticiens sur le terrain." [level=2] [ref=e307]
          - paragraph [ref=e309]: Mentors annoncés prochainement.
        - generic [ref=e310]:
          - generic [ref=e311]:
            - paragraph [ref=e312]: Entreprises & Institutions
            - heading "Organisations partenaires." [level=2] [ref=e313]
          - paragraph [ref=e315]: Entreprises partenaires annoncées prochainement.
      - generic [ref=e317]:
        - heading "Prêt à lancer votre projet ?" [level=2] [ref=e318]
        - link "Postuler" [ref=e319] [cursor=pointer]:
          - /url: postuler
    - contentinfo [ref=e323]:
      - generic [ref=e324]:
        - generic [ref=e325]:
          - generic [ref=e326]:
            - link "Campus Innovation Group — Accueil" [ref=e327] [cursor=pointer]:
              - /url: ""
              - generic [ref=e328]: Campus Innovation Group
            - paragraph [ref=e335]: Initiative d'étudiants béninois pour l'innovation universitaire.
          - generic [ref=e337]:
            - button "Programme" [ref=e338] [cursor=pointer]
            - button "Participer" [ref=e342] [cursor=pointer]
            - button "Légal" [ref=e346] [cursor=pointer]
          - generic [ref=e350]:
            - group "Contacts directs" [ref=e351]:
              - link "E-mail" [ref=e352] [cursor=pointer]:
                - /url: mailto:campusinnovationgroup@gmail.com
              - link "WhatsApp étudiants" [ref=e356] [cursor=pointer]:
                - /url: https://wa.me/2290156722257
              - link "WhatsApp entreprises" [ref=e359] [cursor=pointer]:
                - /url: https://wa.me/2290161135008
            - 'button "Animations réduites : activé" [pressed] [ref=e362] [cursor=pointer]'
        - paragraph [ref=e367]: © 2026 Campus Innovation Group · Phase pilote (constitution juridique en cours)
  - button "Retour en haut de la page" [ref=e368] [cursor=pointer]
  - link "Postuler" [ref=e372] [cursor=pointer]:
    - /url: postuler
  - alert [ref=e376]
```

# Test source

```ts
  267 |     });
  268 |     expect(marqueeCheck.fontPx).toBeGreaterThanOrEqual(13);
  269 |     expect(marqueeCheck.animationName).toContain("cigBannerMarquee");
  270 | 
  271 |     // Pied de page : aucun numéro +229 en clair
  272 |     const footerText = await page.locator("footer").innerText();
  273 |     expect(footerText).not.toContain("+229");
  274 |     expect(footerText).not.toContain("229 01");
  275 |   });
  276 | 
  277 |   test("menu FAQ (mobile tiroir bas & desktop latéral 480px), focus clavier, mode réduit manuel, accordéons footer & axe-core", async ({
  278 |     browser,
  279 |     browserName,
  280 |   }) => {
  281 |     test.skip(browserName !== "chromium", "Audit interactif & axe-core sur Chromium");
  282 | 
  283 |     const touchCtx = await browser.newContext({
  284 |       viewport: { width: 390, height: 844 },
  285 |       hasTouch: true,
  286 |       isMobile: true,
  287 |     });
  288 |     const page = await touchCtx.newPage();
  289 |     await page.goto("/", { waitUntil: "domcontentloaded" });
  290 |     await page.evaluate(() => document.fonts.ready);
  291 | 
  292 |     // 1. Menu mobile -> FAQ drawer (<= 85 svh), focus retourné à la fermeture
  293 |     const menuToggle = page.getByRole("button", { name: "Ouvrir le menu" });
  294 |     await menuToggle.tap();
  295 |     const mobileMenu = page.locator("#mobile-navigation-drawer");
  296 |     await expect(mobileMenu).toBeVisible();
  297 |     await mobileMenu.getByRole("button", { name: "FAQ" }).tap();
  298 | 
  299 |     const faqDialog = page.locator("#faq-drawer-dialog");
  300 |     await expect(faqDialog).toBeVisible();
  301 |     const box = (await faqDialog.boundingBox())!;
  302 |     expect(box.height).toBeLessThanOrEqual(844 * 0.86);
  303 | 
  304 |     const faqButtons = faqDialog.locator("button[aria-expanded]");
  305 |     await expect(faqButtons).toHaveCount(6);
  306 |     await faqButtons.nth(4).tap();
  307 |     await expect(faqButtons.nth(4)).toHaveAttribute("aria-expanded", "true");
  308 |     await expect(faqDialog).toContainText("CIG n'a aucune part automatique");
  309 | 
  310 |     await page.keyboard.press("Escape");
  311 |     await expect(faqDialog).toBeHidden();
  312 |     await expect(menuToggle).toBeFocused();
  313 | 
  314 |     // 2. Barre fixe "Postuler" visible après le hero
  315 |     await page.evaluate(() => window.scrollTo(0, 560));
  316 |     await page.waitForTimeout(150);
  317 |     await expect(page.locator("#mobile-sticky-apply")).toHaveAttribute("aria-hidden", "false");
  318 | 
  319 |     // 3. Footer mobile : les 3 accordéons s'ouvrent et leurs liens s'affichent
  320 |     const footer = page.locator("footer");
  321 |     const footerProgBtn = footer.getByRole("button", { name: "Programme" });
  322 |     await footerProgBtn.scrollIntoViewIfNeeded();
  323 |     await footerProgBtn.tap();
  324 |     await expect(footerProgBtn).toHaveAttribute("aria-expanded", "true");
  325 |     await expect(footer.getByRole("link", { name: "FAQ" })).toBeVisible();
  326 | 
  327 |     const footerPartBtn = footer.getByRole("button", { name: "Participer" });
  328 |     await footerPartBtn.tap();
  329 |     await expect(footer.getByRole("link", { name: "Partenaires" })).toBeVisible();
  330 | 
  331 |     const footerLegalBtn = footer.getByRole("button", { name: "Légal" });
  332 |     await footerLegalBtn.tap();
  333 |     await expect(footer.getByRole("link", { name: "Confidentialité" })).toBeVisible();
  334 |     await footerLegalBtn.tap();
  335 | 
  336 |     // 4. Mode utilisateur "Réduire les animations" : banderole arrêtée, Domaines/Récompenses restent en navigation MANUELLE compacte
  337 |     const reduceBtn = footer.getByRole("button", { name: /Réduire les animations/i });
  338 |     await reduceBtn.tap();
  339 |     await expect(page.locator("html")).toHaveAttribute("data-cig-reduced", "true");
  340 | 
  341 |     const reducedMarqueeAnim = await page
  342 |       .locator("#referents .cig-marquee-track")
  343 |       .evaluate((el) => window.getComputedStyle(el).animationName);
  344 |     expect(reducedMarqueeAnim).toBe("none");
  345 | 
  346 |     const domainNextBtn = page
  347 |       .locator("#domaines")
  348 |       .getByRole("button", { name: /Élément suivant \(Domaines/i });
  349 |     await domainNextBtn.scrollIntoViewIfNeeded();
  350 |     await domainNextBtn.tap();
  351 |     await expect(page.locator("#domaines")).toContainText("2 / 8");
  352 | 
  353 |     const rewardNextBtn = page
  354 |       .locator("#bootcamp")
  355 |       .getByRole("button", { name: /Élément suivant \(Distinctions/i });
  356 |     await rewardNextBtn.scrollIntoViewIfNeeded();
  357 |     await rewardNextBtn.tap();
  358 |     await expect(page.locator("#bootcamp")).toContainText("2 / 4");
  359 | 
  360 |     // axe-core 0 erreur critique/sérieuse
  361 |     const mobileAxe = await new AxeBuilder({ page: page as never })
  362 |       .disableRules(["color-contrast"])
  363 |       .analyze();
  364 |     const mobileCritical = mobileAxe.violations.filter((v) =>
  365 |       ["critical", "serious"].includes(v.impact ?? "")
  366 |     );
> 367 |     expect(mobileCritical, JSON.stringify(mobileCritical, null, 2)).toEqual([]);
      |                                                                     ^ Error: [
  368 |     await touchCtx.close();
  369 | 
  370 |     // 5. Desktop (1280x800) : bouton FAQ header -> panneau latéral ~480 px, Tab/Escape & focus return
  371 |     const deskCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  372 |     const deskPage = await deskCtx.newPage();
  373 |     await deskPage.goto("/", { waitUntil: "domcontentloaded" });
  374 |     const deskFaqBtn = deskPage.locator("header nav").getByRole("button", { name: "FAQ" });
  375 |     await deskFaqBtn.click();
  376 |     const deskDialog = deskPage.locator("#faq-drawer-dialog");
  377 |     await expect(deskDialog).toBeVisible();
  378 |     const deskBox = (await deskDialog.boundingBox())!;
  379 |     expect(deskBox.width).toBeCloseTo(480, 0);
  380 |     await deskPage.keyboard.press("Escape");
  381 |     await expect(deskDialog).toBeHidden();
  382 |     await expect(deskFaqBtn).toBeFocused();
  383 |     await deskCtx.close();
  384 |   });
  385 | 
  386 |   test("/faq sans JavaScript, mode prefers-reduced-motion compact et zéro violation CSP", async ({
  387 |     browser,
  388 |     browserName,
  389 |   }) => {
  390 |     test.skip(browserName !== "chromium", "Audit /faq no-JS & CSP sous Chromium");
  391 |     const noJsCtx = await browser.newContext({
  392 |       javaScriptEnabled: false,
  393 |       viewport: { width: 390, height: 844 },
  394 |     });
  395 | 
  396 |     const faqNoJs = await noJsCtx.newPage();
  397 |     await faqNoJs.goto("/faq", { waitUntil: "domcontentloaded" });
  398 |     await expect(
  399 |       faqNoJs.getByText(/CIG n'a aucune part automatique/i).first()
  400 |     ).toBeVisible();
  401 |     await expect(
  402 |       faqNoJs.getByText(/Sélection au plus tard le 22 janvier/i).first()
  403 |     ).toBeVisible();
  404 | 
  405 |     const homeNoJs = await noJsCtx.newPage();
  406 |     await homeNoJs.goto("/", { waitUntil: "domcontentloaded" });
  407 |     await expect(homeNoJs.getByText(/Dr Mebounou Crescent/i).first()).toBeVisible();
  408 |     await expect(
  409 |       homeNoJs.getByText(/Conformité et accès à l'information juridique/i).first()
  410 |     ).toBeVisible();
  411 |     await expect(
  412 |       homeNoJs.locator("footer").getByRole("link", { name: "Confidentialité" })
  413 |     ).toBeVisible();
  414 |     await noJsCtx.close();
  415 | 
  416 |     const cspErrors: string[] = [];
  417 |     const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  418 |     const page = await ctx.newPage();
  419 |     page.on("console", (msg) => {
  420 |       if (
  421 |         msg.type() === "error" &&
  422 |         /Content Security Policy|CSP|unsafe-eval/i.test(msg.text())
  423 |       ) {
  424 |         cspErrors.push(msg.text());
  425 |       }
  426 |     });
  427 |     await page.emulateMedia({ reducedMotion: "reduce" });
  428 |     await page.goto("/", { waitUntil: "domcontentloaded" });
  429 |     await expect(page.locator("h1")).toBeVisible();
  430 |     const osReducedHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  431 |     expect(osReducedHeight).toBeLessThanOrEqual(5100);
  432 |     expect(cspErrors).toEqual([]);
  433 |     await ctx.close();
  434 |   });
  435 | });
  436 | 
```