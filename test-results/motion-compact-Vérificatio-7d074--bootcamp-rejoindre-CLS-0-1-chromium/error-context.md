# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: motion-compact.spec.ts >> Vérifications Accueil 4 sections, Vitrine Admin-only déportée, Banderole, Pied de page texte & Mode Réduit Compact >> budget <= 4 200 px à 390 x 844 px en mode normal ET réduit (360/414), <= 300 mots visibles, 4 sections max [hero, programme, bootcamp, rejoindre], CLS < 0,1
- Location: tests\motion-compact.spec.ts:24:3

# Error details

```
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 340
Received:    470
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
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
  25  |     page,
  26  |     browserName,
  27  |   }) => {
  28  |     test.setTimeout(120_000);
  29  |     test.skip(browserName !== "chromium", "Mesures principales sous Chromium");
  30  |     ensureDir(COMPACT_DIR);
  31  | 
  32  |     const report: Record<string, unknown> = {
  33  |       beforeBaseline390: {
  34  |         scrollHeight: 5250,
  35  |       },
  36  |     };
  37  | 
  38  |     for (const vp of [
  39  |       { name: "360", width: 360, height: 844 },
  40  |       { name: "390", width: 390, height: 844 },
  41  |       { name: "414", width: 414, height: 896 },
  42  |     ]) {
  43  |       await page.setViewportSize({ width: vp.width, height: vp.height });
  44  |       await page.addInitScript(() => {
  45  |         (window as unknown as { __cigCls?: number }).__cigCls = 0;
  46  |         new PerformanceObserver((list) => {
  47  |           for (const entry of list.getEntries()) {
  48  |             const ls = entry as PerformanceEntry & {
  49  |               hadRecentInput?: boolean;
  50  |               value?: number;
  51  |             };
  52  |             if (!ls.hadRecentInput && typeof ls.value === "number") {
  53  |               (window as unknown as { __cigCls?: number }).__cigCls =
  54  |                 ((window as unknown as { __cigCls?: number }).__cigCls ?? 0) +
  55  |                 ls.value;
  56  |             }
  57  |           }
  58  |         }).observe({ type: "layout-shift", buffered: true });
  59  |       });
  60  | 
  61  |       await page.goto("/", { waitUntil: "domcontentloaded" });
  62  |       await page.evaluate(() => document.fonts.ready);
  63  |       await page.waitForTimeout(200);
  64  | 
  65  |       await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.5));
  66  |       await page.waitForTimeout(150);
  67  |       await page.evaluate(() => window.scrollTo(0, 0));
  68  |       await page.waitForTimeout(150);
  69  | 
  70  |       const normalMetrics = await page.evaluate(() => {
  71  |         const footer = document.querySelector("footer");
  72  |         const footerHeight = footer
  73  |           ? Math.round(footer.getBoundingClientRect().height)
  74  |           : 0;
  75  |         const sections = Array.from(document.querySelectorAll("main section")).map(
  76  |           (s) => s.id || "(sans-id)"
  77  |         );
  78  |         const mainText = document.querySelector("main")?.innerText ?? "";
  79  |         const visibleWordsMain = mainText
  80  |           .replace(/\s+/g, " ")
  81  |           .trim()
  82  |           .split(" ")
  83  |           .filter(Boolean).length;
  84  |         const faqOnHome =
  85  |           document.querySelector("#faq") !== null ||
  86  |           /Questions fréquentes/i.test(mainText);
  87  |         const unwantedIds =
  88  |           document.querySelector("#mentors, #partenaires, #domaines, #faq") !== null;
  89  |         const unwantedWords =
  90  |           /Devenir partenaire|Proposer votre expertise|Mentors & Experts|Entreprises partenaires|annoncées prochainement|Mentors annoncés prochainement/i.test(
  91  |             mainText
  92  |           );
  93  | 
  94  |         return {
  95  |           sections,
  96  |           visibleWordsMain,
  97  |           scrollHeight: document.documentElement.scrollHeight,
  98  |           scrollWidth: document.documentElement.scrollWidth,
  99  |           innerWidth: window.innerWidth,
  100 |           footerHeight,
  101 |           faqOnHome,
  102 |           unwantedIds,
  103 |           unwantedWords,
  104 |           cls: Number(
  105 |             (
  106 |               (window as unknown as { __cigCls?: number }).__cigCls ?? 0
  107 |             ).toFixed(4)
  108 |           ),
  109 |         };
  110 |       });
  111 | 
  112 |       expect(normalMetrics.sections).toEqual([
  113 |         "hero",
  114 |         "programme",
  115 |         "bootcamp",
  116 |         "rejoindre",
  117 |       ]);
  118 |       expect(normalMetrics.sections.length).toBeLessThanOrEqual(4);
  119 |       expect(normalMetrics.visibleWordsMain).toBeLessThanOrEqual(300);
  120 |       expect(normalMetrics.faqOnHome).toBe(false);
  121 |       expect(normalMetrics.unwantedIds).toBe(false);
  122 |       expect(normalMetrics.unwantedWords).toBe(false);
  123 |       expect(normalMetrics.scrollWidth).toBeLessThanOrEqual(normalMetrics.innerWidth);
  124 |       expect(normalMetrics.cls).toBeLessThan(0.1);
> 125 |       expect(normalMetrics.footerHeight).toBeLessThanOrEqual(340);
      |                                          ^ Error: expect(received).toBeLessThanOrEqual(expected)
  126 | 
  127 |       const reduceBtn = page
  128 |         .locator("footer")
  129 |         .getByRole("button", { name: /Réduire|Animations réduites/i });
  130 |       await reduceBtn.scrollIntoViewIfNeeded();
  131 |       await reduceBtn.click();
  132 |       await page.evaluate(() => window.scrollTo(0, 0));
  133 |       await page.waitForTimeout(150);
  134 | 
  135 |       const reducedMetrics = await page.evaluate(() => ({
  136 |         scrollHeight: document.documentElement.scrollHeight,
  137 |         scrollWidth: document.documentElement.scrollWidth,
  138 |         innerWidth: window.innerWidth,
  139 |         dataReduced: document.documentElement.getAttribute("data-cig-reduced"),
  140 |       }));
  141 | 
  142 |       expect(reducedMetrics.dataReduced).toBe("true");
  143 |       expect(reducedMetrics.scrollWidth).toBeLessThanOrEqual(reducedMetrics.innerWidth);
  144 | 
  145 |       report[vp.name] = {
  146 |         normal: normalMetrics,
  147 |         reduced: reducedMetrics,
  148 |       };
  149 | 
  150 |       await reduceBtn.click();
  151 |       await page.evaluate(() => window.scrollTo(0, 0));
  152 |       await page.waitForTimeout(100);
  153 | 
  154 |       if (vp.name === "390") {
  155 |         expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(4200);
  156 |         expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(4200);
  157 |         safeWriteScreenshot(
  158 |           path.join(COMPACT_DIR, "after-home-390-fold.png"),
  159 |           await page.screenshot({ fullPage: false })
  160 |         );
  161 |         safeWriteScreenshot(
  162 |           path.join(COMPACT_DIR, "after-home-390-full.png"),
  163 |           await page.screenshot({ fullPage: true })
  164 |         );
  165 |       } else {
  166 |         expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(4400);
  167 |         expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(4400);
  168 |       }
  169 |     }
  170 | 
  171 |     await page.setViewportSize({ width: 1440, height: 900 });
  172 |     await page.goto("/", { waitUntil: "domcontentloaded" });
  173 |     await page.evaluate(() => document.fonts.ready);
  174 |     await page.waitForTimeout(150);
  175 | 
  176 |     const desktopMetrics = await page.evaluate(() => ({
  177 |       sections: Array.from(document.querySelectorAll("main section")).map(
  178 |         (s) => s.id || "(sans-id)"
  179 |       ),
  180 |       footerHeight: Math.round(
  181 |         document.querySelector("footer")?.getBoundingClientRect().height ?? 0
  182 |       ),
  183 |       scrollHeight: document.documentElement.scrollHeight,
  184 |       faqOnHome: document.querySelector("#faq") !== null,
  185 |     }));
  186 |     expect(desktopMetrics.sections).toEqual([
  187 |       "hero",
  188 |       "programme",
  189 |       "bootcamp",
  190 |       "rejoindre",
  191 |     ]);
  192 |     expect(desktopMetrics.faqOnHome).toBe(false);
  193 |     expect(desktopMetrics.footerHeight).toBeLessThanOrEqual(260);
  194 | 
  195 |     report.desktop1440 = desktopMetrics;
  196 |     safeWriteScreenshot(
  197 |       path.join(COMPACT_DIR, "after-home-1440-top.png"),
  198 |       await page.screenshot({ fullPage: false })
  199 |     );
  200 |     safeWriteScreenshot(
  201 |       path.join(COMPACT_DIR, "after-home-1440-full.png"),
  202 |       await page.screenshot({ fullPage: true })
  203 |     );
  204 | 
  205 |     fs.writeFileSync(
  206 |       path.join(COMPACT_DIR, "after-heights.json"),
  207 |       JSON.stringify(report, null, 2)
  208 |     );
  209 |   });
  210 | 
  211 |   test("SSR 4 sections, zéro Mentors/Entreprises sur /, /mentors et /partenaires, /programme complet, /histoire et sitemap", async ({
  212 |     page,
  213 |     request,
  214 |     browserName,
  215 |   }) => {
  216 |     test.skip(browserName !== "chromium", "Audit Hero, SSR, /mentors, /partenaires & /faq sous Chromium");
  217 |     ensureDir(HERO_AUDIT_DIR);
  218 | 
  219 |     const ssrRes = await request.get("/");
  220 |     expect(ssrRes.status()).toBe(200);
  221 |     const ssrHtml = await ssrRes.text();
  222 |     const ssrDecoded = ssrHtml
  223 |       .replaceAll("&#x27;", "'")
  224 |       .replaceAll("&#39;", "'")
  225 |       .replaceAll("&amp;", "&");
```