# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: motion-compact.spec.ts >> Vérifications Motion, Image Hero, Texte Condensé & Mobile Compact >> interactions clavier/tactiles (RevealCard, StoryText, KeywordStepper, TabPanel, InfoDrawer, FAQ), axe-core et captures fermé/ouvert 390px & 1440px
- Location: tests\motion-compact.spec.ts:230:3

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByRole('button', { name: /Référents académiques/i })
Expected: "true"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" getByRole('button', { name: /Référents académiques/i }) with timeout 10000ms
  - waiting for getByRole('button', { name: /Référents académiques/i })

```

```yaml
- banner:
  - link "Aller au contenu principal":
    - /url: "#contenu-principal"
  - link "Campus Innovation Group — Retour à l'accueil":
    - /url: /
    - text: CAMPUS INNOVATION GROUP
  - link "Postuler":
    - /url: /postuler
  - button "Ouvrir le menu"
- main:
  - img "Des étudiants et mentors de Campus Innovation Group travaillent ensemble autour d'un ordinateur portable."
  - text: Image d'illustration
  - heading "Vos idées méritent de devenir des projets." [level=1]
  - paragraph: 3 jours. Vrais problèmes. Mentors. 28–30 janvier 2027.
  - link "Postuler":
    - /url: /postuler
  - link "Découvrir le programme":
    - /url: /#programme
  - paragraph: Avec l'accord de la Direction de l'ENEAM · Gratuit · Candidatures jusqu'au 20 janvier
  - button "Masquer les référents" [expanded]
  - paragraph: "Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim"
  - paragraph: Le constat
  - heading "Des talents d'un côté. Des problèmes de l'autre." [level=2]
  - region "Trois constats clés":
    - article:
      - paragraph: Des étudiants brillants, rarement face à de vrais problèmes.
    - article:
      - paragraph: Des organisations cherchent des solutions, sans porte d'entrée.
    - article:
      - paragraph: Des projets qui s'arrêtent juste après la soutenance.
    - 'tablist "Étapes : Trois constats clés"':
      - tab "Afficher constat 1 sur 3" [selected]
      - tab "Afficher constat 2 sur 3"
      - tab "Afficher constat 3 sur 3"
    - button "Constat précédent" [disabled]
    - button "Constat suivant"
  - paragraph: Les idées ne manquent pas. Il manque le chemin pour les réaliser.
  - paragraph: Notre réponse
  - heading "Un chemin de l'idée au projet." [level=2]
  - paragraph: Un pilote d'un semestre à l'ENEAM, puis d'autres écoles.
  - text: 6 étapes
  - tablist "Les six étapes du parcours":
    - tab "Explorer" [selected]
    - tab "Construire"
    - tab "Tester"
    - tab "Valider"
    - tab "Déployer"
    - tab "Lancer"
  - tabpanel "Explorer":
    - paragraph: Comprendre le vrai problème.
  - paragraph: Un problème réel d'abord. Pas un concours d'idées.
  - paragraph: Le bootcamp
  - heading "3 jours pour passer à l'action." [level=2]
  - paragraph: Du 28 au 30 janvier 2027 à l'ENEAM · Gratuit.
  - button "En savoir plus"
  - tablist "Programme des trois jours du bootcamp":
    - tab "Jeudi" [selected]
    - tab "Vendredi"
    - tab "Samedi"
  - tabpanel "Jeudi":
    - heading "Comprendre" [level=3]
    - list:
      - listitem: Choisir un vrai problème
      - listitem: Former l'équipe
      - listitem: Écouter des entrepreneurs
  - heading "3 projets mis à l'honneur" [level=3]
  - button "Mentorat"
  - button "2e édition"
  - button "Partenaires"
  - button "À suivre"
  - paragraph: Domaines
  - 'heading "Tous les domaines. Un critère : un vrai problème." [level=2]'
  - paragraph: Pas besoin de coder.
  - list:
    - listitem: Gestion et finance
    - listitem: Santé
    - listitem: Agriculture
    - listitem: Administration
    - listitem: Éducation
    - listitem: Droit
    - listitem: Énergie et environnement
    - listitem: Autres
  - button "Gestion et finance"
  - button "Santé"
  - button "Agriculture"
  - button "Administration"
  - button "Voir tous les domaines"
  - paragraph: Mentors
  - heading "Des entrepreneurs qui ont vécu le terrain." [level=2]
  - paragraph: Témoignages sans filtre, conseils concrets et réseau.
  - paragraph: Mentors annoncés prochainement.
  - text: CIG Innovation Fellows
  - heading "Ne participez pas seulement. Construisez." [level=2]
  - paragraph: "Bootcamp et Fellow : deux engagements distincts."
  - link "Devenir Fellow":
    - /url: /postuler?profil=fellow
  - button "Mobiliser"
  - button "Organiser"
  - button "Connecter"
  - paragraph: Entreprises
  - 'heading "Entreprises : investissez dans la relève." [level=2]'
  - paragraph: Quatre façons concrètes de soutenir l'initiative.
  - link "Devenir partenaire":
    - /url: /partenaires
  - button "Soutenir"
  - button "Offrir"
  - button "Accompagner"
  - button "Proposer"
  - paragraph: FAQ
  - heading "Questions fréquentes." [level=2]
  - paragraph: Six réponses essentielles avant de postuler.
  - button "Toutes les réponses"
  - heading "Faut-il savoir coder ?" [level=3]:
    - button "Faut-il savoir coder ?"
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
  - heading "Prêt à lancer votre projet ?" [level=2]
  - link "Postuler":
    - /url: /postuler
- contentinfo:
  - link "Campus Innovation Group — Accueil":
    - /url: /
    - text: CAMPUS INNOVATION GROUP
  - paragraph: Initiative d'étudiants béninois pour l'innovation universitaire.
  - button "Programme"
  - button "Participer"
  - button "Légal"
  - heading "Contact" [level=2]
  - list:
    - listitem:
      - link "campusinnovationgroup@gmail.com":
        - /url: mailto:campusinnovationgroup@gmail.com
    - listitem:
      - link "WhatsApp étudiants (+229 01 56 72 22 57)":
        - /url: https://wa.me/2290156722257
    - listitem:
      - link "WhatsApp entreprises et partenaires (+229 01 61 13 50 08)":
        - /url: https://wa.me/2290161135008
  - paragraph: © 2026 Campus Innovation Group (CIG) — Projet d'innovation universitaire en phase pilote (constitution juridique en cours).
  - button "Réduire les animations"
- alert
```

# Test source

```ts
  177 |           imgSrc,
  178 |           imgKB: Math.round((imgBytes / 1024) * 100) / 100,
  179 |           visibleMainAllWords,
  180 |           visibleProseWords,
  181 |           totalWordsAfterExpansionTextContent: cw(main?.textContent || ""),
  182 |         };
  183 |       });
  184 | 
  185 |       expect(heroCheck.imgLoaded, `Image hero non chargée à ${vp.name}`).toBe(true);
  186 |       if (heroCheck.imgKB > 0) {
  187 |         expect(
  188 |           heroCheck.imgKB,
  189 |           `Poids image hero trop élevé à ${vp.name}: ${heroCheck.imgKB} Ko`
  190 |         ).toBeLessThanOrEqual(vp.isMobile ? 120 : 220);
  191 |       }
  192 | 
  193 |       const ctaBottom = await page
  194 |         .locator("main section")
  195 |         .first()
  196 |         .getByRole("link", { name: "Postuler", exact: true })
  197 |         .evaluate((el) => Math.round(el.getBoundingClientRect().bottom));
  198 | 
  199 |       expect(
  200 |         ctaBottom,
  201 |         `Bouton Postuler coupé sous ${vp.height}px à ${vp.name} (bottom=${ctaBottom})`
  202 |       ).toBeLessThanOrEqual(vp.height);
  203 | 
  204 |       await page.screenshot({
  205 |         path: path.join(HERO_AUDIT_DIR, `hero-${vp.name}.png`),
  206 |         fullPage: false,
  207 |         animations: "disabled",
  208 |       });
  209 | 
  210 |       if (vp.name === "1440x900" || vp.name === "390x844") {
  211 |         expect(
  212 |           heroCheck.visibleProseWords,
  213 |           `Budget <= 250 mots visibles (hors boutons) dépassé à ${vp.name}: ${heroCheck.visibleProseWords}`
  214 |         ).toBeLessThanOrEqual(250);
  215 |       }
  216 | 
  217 |       heroReport[vp.name] = {
  218 |         ctaBottom,
  219 |         viewportHeight: vp.height,
  220 |         ...heroCheck,
  221 |       };
  222 |     }
  223 | 
  224 |     fs.writeFileSync(
  225 |       path.join(HERO_AUDIT_DIR, "hero-report.json"),
  226 |       JSON.stringify(heroReport, null, 2)
  227 |     );
  228 |   });
  229 | 
  230 |   test("interactions clavier/tactiles (RevealCard, StoryText, KeywordStepper, TabPanel, InfoDrawer, FAQ), axe-core et captures fermé/ouvert 390px & 1440px", async ({
  231 |     browser,
  232 |     browserName,
  233 |   }) => {
  234 |     test.skip(browserName !== "chromium", "Audit interactif & axe-core sur Chromium");
  235 |     test.setTimeout(120_000);
  236 |     ensureDir(CONDENSE_AUDIT_DIR);
  237 | 
  238 |     // Contexte tactile 390px pour prouver l'accès sans survol
  239 |     const touchCtx = await browser.newContext({
  240 |       viewport: { width: 390, height: 844 },
  241 |       hasTouch: true,
  242 |       isMobile: true,
  243 |     });
  244 |     const page = await touchCtx.newPage();
  245 |     await page.goto("/", { waitUntil: "domcontentloaded" });
  246 |     await page.evaluate(() => document.fonts.ready);
  247 |     await page.waitForTimeout(200);
  248 | 
  249 |     // Capture 390px état fermé
  250 |     await page.screenshot({
  251 |       path: path.join(CONDENSE_AUDIT_DIR, "home-closed-390.png"),
  252 |       fullPage: true,
  253 |       animations: "disabled",
  254 |     });
  255 | 
  256 |     await page.evaluate(() => {
  257 |       (window as unknown as { __cigCls?: number }).__cigCls = 0;
  258 |       new PerformanceObserver((list) => {
  259 |         for (const entry of list.getEntries()) {
  260 |           const shift = entry as PerformanceEntry & {
  261 |             value?: number;
  262 |             hadRecentInput?: boolean;
  263 |           };
  264 |           if (!shift.hadRecentInput && typeof shift.value === "number") {
  265 |             (window as unknown as { __cigCls: number }).__cigCls += shift.value;
  266 |           }
  267 |         }
  268 |       }).observe({ type: "layout-shift", buffered: true });
  269 |     });
  270 | 
  271 |     // 1. TrustBanner référents académiques au tap
  272 |     const referentsBtn = page.getByRole("button", {
  273 |       name: /Référents académiques/i,
  274 |     });
  275 |     await expect(referentsBtn).toHaveAttribute("aria-expanded", "false");
  276 |     await referentsBtn.tap();
> 277 |     await expect(referentsBtn).toHaveAttribute("aria-expanded", "true");
      |                                ^ Error: expect(locator).toHaveAttribute(expected) failed
  278 |     await expect(page.getByText(/Dr Mebounou Crescent/i)).toBeVisible();
  279 | 
  280 |     // 2. StoryText (Le constat) : passe au constat suivant
  281 |     await page.getByRole("button", { name: "Constat suivant" }).tap();
  282 |     await expect(
  283 |       page.getByText(/Des organisations cherchent des solutions/i)
  284 |     ).toBeVisible();
  285 | 
  286 |     // 3. KeywordStepper (Notre réponse) : navigation clavier
  287 |     const testerTab = page.getByRole("tab", { name: "Tester" });
  288 |     await page.getByRole("tab", { name: "Explorer" }).focus();
  289 |     await page.keyboard.press("ArrowRight");
  290 |     await page.keyboard.press("ArrowRight");
  291 |     await expect(testerTab).toHaveAttribute("aria-selected", "true");
  292 |     await expect(
  293 |       page.getByText(/Confronter à de vrais utilisateurs/i)
  294 |     ).toBeVisible();
  295 | 
  296 |     // 4. Bootcamp TabPanel + RevealCard (1 ouverte à la fois) + InfoDrawer
  297 |     await page.getByRole("tab", { name: "Vendredi" }).tap();
  298 |     await expect(page.getByText(/Concevoir la solution/i)).toBeVisible();
  299 | 
  300 |     const mentoratBtn = page
  301 |       .locator("#bootcamp")
  302 |       .getByRole("button", { name: /Mentorat/i });
  303 |     const partenairesRewardBtn = page
  304 |       .locator("#bootcamp")
  305 |       .getByRole("button", { name: /Partenaires/i });
  306 |     await mentoratBtn.tap();
  307 |     await expect(mentoratBtn).toHaveAttribute("aria-expanded", "true");
  308 |     await partenairesRewardBtn.tap();
  309 |     await expect(partenairesRewardBtn).toHaveAttribute("aria-expanded", "true");
  310 |     await expect(mentoratBtn).toHaveAttribute("aria-expanded", "false");
  311 | 
  312 |     const drawerBtn = page
  313 |       .locator("#bootcamp")
  314 |       .getByRole("button", { name: /En savoir plus/i });
  315 |     await drawerBtn.tap();
  316 |     await expect(page.getByRole("dialog")).toBeVisible();
  317 |     await page.keyboard.press("Escape");
  318 |     await expect(page.getByRole("dialog")).toBeHidden();
  319 | 
  320 |     // 5. Domaines ShowMore + RevealCard
  321 |     const moreDomainsBtn = page
  322 |       .locator("#domaines")
  323 |       .getByRole("button", { name: /Voir tous les domaines/i });
  324 |     await moreDomainsBtn.tap();
  325 |     const santeBtn = page
  326 |       .locator("#domaines")
  327 |       .getByRole("button", { name: /Santé/i });
  328 |     await santeBtn.tap();
  329 |     await expect(santeBtn).toHaveAttribute("aria-expanded", "true");
  330 | 
  331 |     // 6. Fellows & Entreprises RevealCards
  332 |     await page
  333 |       .locator("#fellows")
  334 |       .getByRole("button", { name: /Mobiliser/i })
  335 |       .tap();
  336 |     await expect(
  337 |       page.getByText(/Mobiliser les talents sur les campus/i)
  338 |     ).toBeVisible();
  339 | 
  340 |     await page
  341 |       .locator("#partenaires")
  342 |       .getByRole("button", { name: /Soutenir/i })
  343 |       .tap();
  344 |     await expect(
  345 |       page.getByText(/Soutenir le bootcamp et les équipes étudiantes/i)
  346 |     ).toBeVisible();
  347 | 
  348 |     // 7. FAQ 6 questions accordéon exclusif
  349 |     const faqButtons = page.locator("#faq button[aria-expanded]");
  350 |     await expect(faqButtons).toHaveCount(6);
  351 |     await faqButtons.nth(4).tap();
  352 |     await expect(faqButtons.nth(4)).toHaveAttribute("aria-expanded", "true");
  353 |     await expect(
  354 |       page.getByText(/CIG n'a aucune part automatique/i)
  355 |     ).toBeVisible();
  356 | 
  357 |     // Capture 390px état ouvert
  358 |     await page.screenshot({
  359 |       path: path.join(CONDENSE_AUDIT_DIR, "home-opened-390.png"),
  360 |       fullPage: true,
  361 |       animations: "disabled",
  362 |     });
  363 | 
  364 |     // 8. Bouton Réduire les animations + vérification CLS < 0.1
  365 |     const reducedToggle = page.locator("footer button[aria-pressed]");
  366 |     await reducedToggle.tap();
  367 |     await expect(reducedToggle).toHaveAttribute("aria-pressed", "true");
  368 |     await reducedToggle.tap();
  369 |     await expect(reducedToggle).toHaveAttribute("aria-pressed", "false");
  370 | 
  371 |     await page.waitForTimeout(300);
  372 |     const measuredCls = await page.evaluate(
  373 |       () => (window as unknown as { __cigCls?: number }).__cigCls ?? 0
  374 |     );
  375 |     expect(measuredCls).toBeLessThan(0.1);
  376 | 
  377 |     // 9. Audit axe-core mobile tactile (0 erreur critique/sérieuse)
```