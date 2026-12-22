# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: motion-compact.spec.ts >> Vérifications Motion, Image Hero, Texte Condensé & Mobile Compact >> vérifie le hero (image, CTA visible à 360x640..1920x1080), compte de mots <= 250 à l'ouverture et HTML SSR complet
- Location: tests\motion-compact.spec.ts:103:3

# Error details

```
Error: Budget <= 250 mots visibles (hors boutons) dépassé à 390x844: 513

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 250
Received:    513
```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - generic [ref=f1e2]:
    - banner [ref=f1e3]:
      - link "Aller au contenu principal" [ref=f1e4] [cursor=pointer]:
        - /url: "#contenu-principal"
      - generic [ref=f1e5]:
        - link "Campus Innovation Group — Retour à l'accueil" [ref=f1e6] [cursor=pointer]:
          - /url: ""
          - generic [ref=f1e12]:
            - text: CAMPUS INNOVATION
            - generic [ref=f1e13]: GROUP
        - generic [ref=f1e14]:
          - link "Postuler" [ref=f1e16] [cursor=pointer]:
            - /url: postuler
          - button "Ouvrir le menu" [ref=f1e17] [cursor=pointer]
    - main [ref=f1e19]:
      - generic [ref=f1e21]:
        - generic [ref=f1e22]:
          - img "Des étudiants et mentors de Campus Innovation Group travaillent ensemble autour d'un ordinateur portable." [ref=f1e24]
          - generic: Image d'illustration
        - generic [ref=f1e26]:
          - heading "Vos idées méritent de devenir des projets." [level=1] [ref=f1e27]:
            - generic [ref=f1e28]: Vos
            - generic [ref=f1e30]: idées
            - generic [ref=f1e32]: méritent
            - generic [ref=f1e34]: de
            - generic [ref=f1e36]: devenir
            - generic [ref=f1e38]: des
            - generic [ref=f1e40]: projets.
          - paragraph [ref=f1e42]: 3 jours. Vrais problèmes. Mentors. 28–30 janvier 2027.
          - generic [ref=f1e43]:
            - link "Postuler" [ref=f1e44] [cursor=pointer]:
              - /url: postuler
            - link "Découvrir le programme" [ref=f1e48] [cursor=pointer]:
              - /url: "#programme"
      - generic [ref=f1e51]:
        - paragraph [ref=f1e53]: Avec l'accord de la Direction de l'ENEAM · Gratuit · Candidatures jusqu'au 20 janvier
        - button "Référents académiques" [ref=f1e55] [cursor=pointer]
      - generic [ref=f1e68]:
        - generic [ref=f1e69]:
          - paragraph [ref=f1e70]: Le constat
          - heading "Des talents d'un côté. Des problèmes de l'autre." [level=2] [ref=f1e71]
        - region "Trois constats clés" [ref=f1e72]:
          - generic [ref=f1e73]:
            - article [ref=f1e74]:
              - paragraph [ref=f1e80]: Des étudiants brillants, rarement face à de vrais problèmes.
            - article [ref=f1e81]:
              - paragraph [ref=f1e88]: Des organisations cherchent des solutions, sans porte d'entrée.
            - article [ref=f1e89]:
              - paragraph [ref=f1e97]: Des projets qui s'arrêtent juste après la soutenance.
          - generic [ref=f1e98]:
            - 'tablist "Étapes : Trois constats clés" [ref=f1e99]':
              - tab "Afficher constat 1 sur 3" [selected] [ref=f1e100] [cursor=pointer]
              - tab "Afficher constat 2 sur 3" [ref=f1e102] [cursor=pointer]
              - tab "Afficher constat 3 sur 3" [ref=f1e104] [cursor=pointer]
            - generic [ref=f1e106]:
              - button "Constat précédent" [disabled] [ref=f1e107] [cursor=pointer]
              - button "Constat suivant" [ref=f1e110] [cursor=pointer]
        - paragraph [ref=f1e114]: Les idées ne manquent pas. Il manque le chemin pour les réaliser.
      - generic [ref=f1e116]:
        - generic [ref=f1e117]:
          - generic [ref=f1e118]:
            - paragraph [ref=f1e119]: Notre réponse
            - heading "Un chemin de l'idée au projet." [level=2] [ref=f1e120]
            - paragraph [ref=f1e121]: Un pilote d'un semestre à l'ENEAM, puis d'autres écoles.
          - generic [ref=f1e122]:
            - generic [ref=f1e123]: "6"
            - generic [ref=f1e124]: étapes
        - generic [ref=f1e125]:
          - tablist "Les six étapes du parcours" [ref=f1e126]:
            - tab "Explorer" [selected] [ref=f1e127] [cursor=pointer]
            - tab "Construire" [ref=f1e132] [cursor=pointer]
            - tab "Tester" [ref=f1e138] [cursor=pointer]
            - tab "Valider" [ref=f1e142] [cursor=pointer]
            - tab "Déployer" [ref=f1e147] [cursor=pointer]
            - tab "Lancer" [ref=f1e154] [cursor=pointer]
          - tabpanel "Explorer" [ref=f1e161]:
            - paragraph [ref=f1e166]: Comprendre le vrai problème.
        - paragraph [ref=f1e168]: Un problème réel d'abord. Pas un concours d'idées.
      - generic [ref=f1e170]:
        - generic [ref=f1e171]:
          - generic [ref=f1e172]:
            - paragraph [ref=f1e173]: Le bootcamp
            - heading "3 jours pour passer à l'action." [level=2] [ref=f1e174]:
              - generic [ref=f1e175]: "3"
              - text: jours pour passer à l'action.
            - paragraph [ref=f1e176]: Du 28 au 30 janvier 2027 à l'ENEAM · Gratuit.
          - button "En savoir plus" [ref=f1e177] [cursor=pointer]
        - generic [ref=f1e181]:
          - tablist "Programme des trois jours du bootcamp" [ref=f1e182]:
            - tab "Jeudi" [selected] [ref=f1e183] [cursor=pointer]
            - tab "Vendredi" [ref=f1e184] [cursor=pointer]
            - tab "Samedi" [ref=f1e185] [cursor=pointer]
          - tabpanel "Jeudi" [ref=f1e187]:
            - generic [ref=f1e188]:
              - heading "Comprendre" [level=3] [ref=f1e190]
              - list [ref=f1e194]:
                - listitem [ref=f1e195]:
                  - generic [ref=f1e197]: Choisir un vrai problème
                - listitem [ref=f1e198]:
                  - generic [ref=f1e200]: Former l'équipe
                - listitem [ref=f1e201]:
                  - generic [ref=f1e203]: Écouter des entrepreneurs
        - generic [ref=f1e204]:
          - heading "3 projets mis à l'honneur" [level=3] [ref=f1e206]:
            - generic [ref=f1e207]: "3"
            - text: projets mis à l'honneur
          - generic [ref=f1e208]:
            - button "Mentorat" [ref=f1e210] [cursor=pointer]
            - button "2e édition" [ref=f1e221] [cursor=pointer]
            - button "Partenaires" [ref=f1e233] [cursor=pointer]
            - button "À suivre" [ref=f1e244] [cursor=pointer]
      - generic [ref=f1e254]:
        - generic [ref=f1e255]:
          - paragraph [ref=f1e256]: Domaines
          - 'heading "Tous les domaines. Un critère : un vrai problème." [level=2] [ref=f1e257]'
          - paragraph [ref=f1e258]: Pas besoin de coder.
        - generic "Aperçu des domaines acceptés" [ref=f1e260]:
          - list [ref=f1e261]:
            - listitem [ref=f1e262]:
              - generic [ref=f1e264]: Gestion et finance
            - listitem [ref=f1e265]:
              - generic [ref=f1e267]: Santé
            - listitem [ref=f1e268]:
              - generic [ref=f1e270]: Agriculture
            - listitem [ref=f1e271]:
              - generic [ref=f1e273]: Administration
            - listitem [ref=f1e274]:
              - generic [ref=f1e276]: Éducation
            - listitem [ref=f1e277]:
              - generic [ref=f1e279]: Droit
            - listitem [ref=f1e280]:
              - generic [ref=f1e282]: Énergie et environnement
            - listitem [ref=f1e283]:
              - generic [ref=f1e285]: Autres
        - generic [ref=f1e286]:
          - generic [ref=f1e287]:
            - button "Gestion et finance" [ref=f1e290] [cursor=pointer]
            - button "Santé" [ref=f1e301] [cursor=pointer]
            - button "Agriculture" [ref=f1e312] [cursor=pointer]
            - button "Administration" [ref=f1e323] [cursor=pointer]
          - button "Voir tous les domaines" [ref=f1e332] [cursor=pointer]
      - generic [ref=f1e337]:
        - generic [ref=f1e338]:
          - paragraph [ref=f1e339]: Mentors
          - heading "Des entrepreneurs qui ont vécu le terrain." [level=2] [ref=f1e340]
          - paragraph [ref=f1e341]: Témoignages sans filtre, conseils concrets et réseau.
        - paragraph [ref=f1e345]: Mentors annoncés prochainement.
      - generic [ref=f1e348]:
        - generic [ref=f1e349]:
          - generic [ref=f1e350]:
            - generic [ref=f1e351]: CIG Innovation Fellows
            - heading "Ne participez pas seulement. Construisez." [level=2] [ref=f1e358]
            - paragraph [ref=f1e359]: "Bootcamp et Fellow : deux engagements distincts."
          - link "Devenir Fellow" [ref=f1e360] [cursor=pointer]:
            - /url: postuler?profil=fellow
        - generic [ref=f1e364]:
          - button "Mobiliser" [ref=f1e366] [cursor=pointer]
          - button "Organiser" [ref=f1e378] [cursor=pointer]
          - button "Connecter" [ref=f1e387] [cursor=pointer]
      - generic [ref=f1e397]:
        - generic [ref=f1e398]:
          - generic [ref=f1e399]:
            - paragraph [ref=f1e400]: Entreprises
            - 'heading "Entreprises : investissez dans la relève." [level=2] [ref=f1e401]'
            - paragraph [ref=f1e402]: Quatre façons concrètes de soutenir l'initiative.
          - link "Devenir partenaire" [ref=f1e403] [cursor=pointer]:
            - /url: partenaires
        - generic [ref=f1e407]:
          - button "Soutenir" [ref=f1e409] [cursor=pointer]
          - button "Offrir" [ref=f1e421] [cursor=pointer]
          - button "Accompagner" [ref=f1e432] [cursor=pointer]
          - button "Proposer" [ref=f1e443] [cursor=pointer]
      - generic [ref=f1e454]:
        - generic [ref=f1e455]:
          - generic [ref=f1e456]:
            - paragraph [ref=f1e457]: FAQ
            - heading "Questions fréquentes." [level=2] [ref=f1e458]
            - paragraph [ref=f1e459]: Six réponses essentielles avant de postuler.
          - button "Toutes les réponses" [ref=f1e460] [cursor=pointer]
        - generic [ref=f1e464]:
          - heading [level=3] [ref=f1e466]:
            - button "Faut-il savoir coder ?" [ref=f1e467] [cursor=pointer]
          - heading [level=3] [ref=f1e472]:
            - button "Faut-il avoir une startup ?" [ref=f1e473] [cursor=pointer]
          - heading [level=3] [ref=f1e478]:
            - button "Est-ce payant ?" [ref=f1e479] [cursor=pointer]
          - heading [level=3] [ref=f1e484]:
            - button "Qui peut candidater ?" [ref=f1e485] [cursor=pointer]
          - heading [level=3] [ref=f1e490]:
            - button "Que devient mon projet ?" [ref=f1e491] [cursor=pointer]
          - heading [level=3] [ref=f1e496]:
            - button "Quand sont les résultats ?" [ref=f1e497] [cursor=pointer]
      - generic [ref=f1e502]:
        - heading "Prêt à lancer votre projet ?" [level=2] [ref=f1e503]
        - link "Postuler" [ref=f1e504] [cursor=pointer]:
          - /url: postuler
    - contentinfo [ref=f1e508]:
      - generic [ref=f1e509]:
        - generic [ref=f1e510]:
          - generic [ref=f1e511]:
            - link "Campus Innovation Group — Accueil" [ref=f1e512] [cursor=pointer]:
              - /url: ""
              - generic [ref=f1e518]:
                - text: CAMPUS INNOVATION
                - generic [ref=f1e519]: GROUP
            - paragraph [ref=f1e520]: Initiative d'étudiants béninois pour l'innovation universitaire.
          - generic [ref=f1e521]:
            - button "Programme" [ref=f1e524] [cursor=pointer]
            - button "Participer" [ref=f1e532] [cursor=pointer]
            - button "Légal" [ref=f1e540] [cursor=pointer]
          - generic [ref=f1e546]:
            - heading "Contact" [level=2] [ref=f1e547]
            - list [ref=f1e548]:
              - listitem [ref=f1e549]:
                - link "campusinnovationgroup@gmail.com" [ref=f1e550] [cursor=pointer]:
                  - /url: mailto:campusinnovationgroup@gmail.com
              - listitem [ref=f1e555]:
                - link "WhatsApp étudiants (+229 01 56 72 22 57)" [ref=f1e556] [cursor=pointer]:
                  - /url: https://wa.me/2290156722257
              - listitem [ref=f1e560]:
                - link "WhatsApp entreprises et partenaires (+229 01 61 13 50 08)" [ref=f1e561] [cursor=pointer]:
                  - /url: https://wa.me/2290161135008
        - generic [ref=f1e566]:
          - paragraph [ref=f1e567]: © 2026 Campus Innovation Group (CIG) — Projet d'innovation universitaire en phase pilote (constitution juridique en cours).
          - button "Réduire les animations" [ref=f1e569] [cursor=pointer]
  - alert [ref=f1e574]
```

# Test source

```ts
  114 |     expect(ssrRes.status()).toBe(200);
  115 |     const ssrHtml = await ssrRes.text();
  116 |     for (const needle of [
  117 |       "Dr Mebounou Crescent",
  118 |       "Des organisations cherchent des solutions",
  119 |       "Confronter à de vrais utilisateurs",
  120 |       "Cadrage des problématiques réelles",
  121 |       "Autres récompenses : annoncées prochainement",
  122 |       "Une charte est signée avant le bootcamp",
  123 |     ]) {
  124 |       expect(ssrHtml, `Texte absent du HTML SSR initial: ${needle}`).toContain(
  125 |         needle
  126 |       );
  127 |     }
  128 | 
  129 |     const heroReport: Record<string, unknown> = {};
  130 | 
  131 |     for (const vp of [
  132 |       { name: "360x640", width: 360, height: 640, isMobile: true },
  133 |       { name: "390x844", width: 390, height: 844, isMobile: true },
  134 |       { name: "768x1024", width: 768, height: 1024, isMobile: false },
  135 |       { name: "1440x900", width: 1440, height: 900, isMobile: false },
  136 |       { name: "1920x1080", width: 1920, height: 1080, isMobile: false },
  137 |     ]) {
  138 |       await page.setViewportSize({ width: vp.width, height: vp.height });
  139 |       await page.goto("/", { waitUntil: "networkidle" });
  140 |       await page.evaluate(() => document.fonts.ready);
  141 |       await page.waitForTimeout(200);
  142 | 
  143 |       const heroCheck = await page.evaluate(() => {
  144 |         const img = document.querySelector("section img");
  145 |         const imgLoaded = Boolean(
  146 |           img &&
  147 |             img instanceof HTMLImageElement &&
  148 |             img.complete &&
  149 |             img.naturalWidth > 0
  150 |         );
  151 |         const imgSrc = img instanceof HTMLImageElement ? img.currentSrc : "";
  152 |         const perfEntry = imgSrc
  153 |           ? (performance.getEntriesByName(imgSrc)[0] as PerformanceResourceTiming | undefined)
  154 |           : undefined;
  155 |         const imgBytes =
  156 |           perfEntry && perfEntry.transferSize > 0
  157 |             ? perfEntry.transferSize
  158 |             : perfEntry?.encodedBodySize ?? 0;
  159 | 
  160 |         const cw = (s: string) =>
  161 |           s
  162 |             .trim()
  163 |             .split(/\s+/)
  164 |             .filter((t) => /[A-Za-zÀ-ÖØ-öø-ÿ0-9]/.test(t)).length;
  165 | 
  166 |         const main = document.querySelector("main");
  167 |         const visibleMainAllWords = cw(main?.innerText || "");
  168 | 
  169 |         const clone = main?.cloneNode(true) as HTMLElement | undefined;
  170 |         clone
  171 |           ?.querySelectorAll("button, a, [role='tab']")
  172 |           .forEach((el) => el.remove());
  173 |         const visibleProseWords = cw(clone?.innerText || "");
  174 | 
  175 |         return {
  176 |           imgLoaded,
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
> 214 |         ).toBeLessThanOrEqual(250);
      |           ^ Error: Budget <= 250 mots visibles (hors boutons) dépassé à 390x844: 513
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
  277 |     await expect(referentsBtn).toHaveAttribute("aria-expanded", "true");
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
```