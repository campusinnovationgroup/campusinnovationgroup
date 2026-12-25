# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: motion-compact.spec.ts >> Vérifications Mobile Compact, Vitrine Admin-only, Banderole Référents, FAQ hors accueil & Mode Réduit Compact >> budget <= 5 100 px à 390 x 844 px en mode normal ET réduit (360/414), zéro FAQ sur l'accueil, aucun CTA partenaire/mentor public, CLS < 0,1
- Location: ..\..\..\.gemini\antigravity\brain\bdda9fa9-8363-49aa-ac04-c7c446c444ef\scratch\pw-tests\motion-compact.spec.ts:16:3

# Error details

```
Error: UNKNOWN: unknown error, open 'C:\Users\SURFACE LAPTOP 3\OneDrive\Bureau\campusinnovationgroup\docs\mobile-compact\after-home-390-fold.png'
```

# Page snapshot

```yaml
- generic [ref=f1e1]:
  - generic [ref=f1e2]:
    - banner [ref=f1e3]:
      - link "Aller au contenu principal" [ref=f1e4] [cursor=pointer]:
        - /url: "#contenu-principal"
      - generic [ref=f1e5]:
        - link "Campus Innovation Group — Retour à l'accueil" [ref=f1e6] [cursor=pointer]:
          - /url: ""
          - generic [ref=f1e7]: Campus Innovation Group
        - generic [ref=f1e14]:
          - link "Postuler" [ref=f1e15] [cursor=pointer]:
            - /url: postuler
          - button "Ouvrir le menu" [ref=f1e16] [cursor=pointer]
    - main [ref=f1e18]:
      - generic [ref=f1e20]:
        - generic [ref=f1e21]:
          - img "Des étudiants et mentors de Campus Innovation Group travaillent ensemble autour d'un ordinateur portable." [ref=f1e22]
          - generic: Image d'illustration
        - generic [ref=f1e24]:
          - heading "Vos idées méritent de devenir des projets." [level=1] [ref=f1e25]
          - paragraph [ref=f1e26]: 3 jours. Vrais problèmes. Mentors. 28–30 janvier 2027.
          - generic [ref=f1e27]:
            - link "Postuler" [ref=f1e28] [cursor=pointer]:
              - /url: postuler
            - link "Découvrir le programme" [ref=f1e32] [cursor=pointer]:
              - /url: "#programme"
          - paragraph [ref=f1e33]:
            - generic [ref=f1e34]:
              - text: Bootcamp dans
              - strong [ref=f1e35]:
                - generic [ref=f1e36]: "34"
                - text: j
                - generic [ref=f1e38]: "4"
                - text: h
            - text: · Candidatures jusqu'au 20 janvier
      - 'generic "Accord Direction ENEAM · Gratuit · Jusqu''au 20 janvier · Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim · Phase pilote ENEAM (Université d''Abomey-Calavi)" [ref=f1e41]':
        - generic [ref=f1e42]:
          - paragraph [ref=f1e43]:
            - generic [ref=f1e47]: Accord Direction ENEAM · Gratuit · Jusqu'au 20 janvier
            - generic [aria-hidden] [ref=f1e48]: ·
            - generic [ref=f1e54]: "Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim · Phase pilote ENEAM (Université d'Abomey-Calavi)"
          - paragraph [aria-hidden] [ref=f1e55]:
            - generic [ref=f1e59]: Accord Direction ENEAM · Gratuit · Jusqu'au 20 janvier
            - generic [aria-hidden] [ref=f1e60]: ·
            - generic [ref=f1e66]: "Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim · Phase pilote ENEAM (Université d'Abomey-Calavi)"
          - paragraph [aria-hidden] [ref=f1e67]:
            - generic [ref=f1e71]: Accord Direction ENEAM · Gratuit · Jusqu'au 20 janvier
            - generic [aria-hidden] [ref=f1e72]: ·
            - generic [ref=f1e78]: "Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim · Phase pilote ENEAM (Université d'Abomey-Calavi)"
      - generic [ref=f1e80]:
        - generic [ref=f1e81]:
          - generic [ref=f1e82]:
            - paragraph [ref=f1e83]: Constats & programme
            - 'heading "Des talents d''un côté, des problèmes réels de l''autre : il manque le chemin pour les réaliser." [level=2] [ref=f1e84]'
            - paragraph [ref=f1e85]: "Pilote d'un semestre à l'ENEAM, puis ouvert aux autres écoles : du terrain jusqu'au lancement."
          - generic [ref=f1e86]:
            - generic [ref=f1e87]: "6"
            - generic [ref=f1e88]: étapes
        - generic [ref=f1e89]:
          - tablist "Parcours du programme en six étapes" [ref=f1e90]:
            - tab "Explorer" [selected] [ref=f1e91] [cursor=pointer]
            - tab "Construire" [ref=f1e96] [cursor=pointer]
            - tab "Tester" [ref=f1e102] [cursor=pointer]
            - tab "Valider" [ref=f1e106] [cursor=pointer]
            - tab "Déployer" [ref=f1e111] [cursor=pointer]
            - tab "Lancer" [ref=f1e118] [cursor=pointer]
          - tabpanel "Explorer" [ref=f1e125]:
            - paragraph [ref=f1e130]: Comprendre le vrai problème.
        - paragraph [ref=f1e131]: Un problème réel d'abord. Pas un concours d'idées.
      - generic [ref=f1e133]:
        - generic [ref=f1e134]:
          - generic [ref=f1e135]:
            - paragraph [ref=f1e136]: Le bootcamp
            - heading "3 jours pour passer à l'action." [level=2] [ref=f1e137]
            - paragraph [ref=f1e138]: 28–30 janvier 2027 · ENEAM · Gratuit.
          - button "En savoir plus" [ref=f1e139] [cursor=pointer]
        - generic [ref=f1e143]:
          - tablist "Programme des trois jours du bootcamp" [ref=f1e144]:
            - tab "Jeudi" [selected] [ref=f1e145] [cursor=pointer]
            - tab "Vendredi" [ref=f1e146] [cursor=pointer]
            - tab "Samedi" [ref=f1e147] [cursor=pointer]
          - tabpanel "Jeudi" [ref=f1e149]:
            - generic [ref=f1e150]:
              - generic [ref=f1e152]:
                - generic [ref=f1e153]: Jeudi
                - heading "Comprendre" [level=3] [ref=f1e154]
              - list [ref=f1e158]:
                - listitem [ref=f1e159]:
                  - generic [ref=f1e161]: Choisir un vrai problème
                - listitem [ref=f1e162]:
                  - generic [ref=f1e164]: Former l'équipe
                - listitem [ref=f1e165]:
                  - generic [ref=f1e167]: Écouter des entrepreneurs
        - generic [ref=f1e168]:
          - heading "3 projets mis à l'honneur" [level=3] [ref=f1e170]
          - region "Distinctions des projets lauréats" [ref=f1e171]:
            - generic [ref=f1e173]:
              - group "Choisir une distinction" [ref=f1e174]:
                - button "Mentorat" [pressed] [ref=f1e175] [cursor=pointer]
                - button "2e édition" [ref=f1e181] [cursor=pointer]
                - button "Partenaires" [ref=f1e188] [cursor=pointer]
                - button "Accompagnement" [ref=f1e194] [cursor=pointer]
              - generic [ref=f1e200]:
                - generic [ref=f1e201]: "Mentorat :"
                - generic [ref=f1e202]: Suivi concret par des entrepreneurs béninois.
            - generic [ref=f1e204]:
              - 'group "Navigation : Distinctions des projets lauréats" [ref=f1e205]':
                - 'button "Afficher : Mentorat" [ref=f1e206] [cursor=pointer]'
                - 'button "Afficher : 2e édition" [ref=f1e208] [cursor=pointer]'
                - 'button "Afficher : Partenaires" [ref=f1e210] [cursor=pointer]'
                - 'button "Afficher : Accompagnement" [ref=f1e212] [cursor=pointer]'
              - generic [ref=f1e214]:
                - button "Élément précédent (Distinctions des projets lauréats)" [ref=f1e215] [cursor=pointer]
                - generic [ref=f1e218]: 1 / 4
                - button "Élément suivant (Distinctions des projets lauréats)" [ref=f1e219] [cursor=pointer]
                - button "Mettre en pause la rotation (Distinctions des projets lauréats)" [ref=f1e222] [cursor=pointer]
          - paragraph [ref=f1e226]: Autres récompenses annoncées prochainement.
      - generic [ref=f1e228]:
        - generic [ref=f1e229]:
          - generic [ref=f1e230]:
            - paragraph [ref=f1e231]: Domaines
            - 'heading "Tous les domaines. Un critère : un vrai problème." [level=2] [ref=f1e232]'
          - paragraph [ref=f1e233]: Pas besoin de coder.
        - region "Domaines éligibles" [ref=f1e234]:
          - generic [ref=f1e236]:
            - article [ref=f1e237]:
              - generic [ref=f1e243]:
                - heading "Gestion et finance" [level=3] [ref=f1e244]
                - paragraph [ref=f1e245]: Gestion d'entreprise et risques financiers.
            - article [aria-hidden]:
              - generic:
                - generic:
                  - heading [level=3]: Santé
            - article [aria-hidden]:
              - generic:
                - generic:
                  - heading [level=3]: Agriculture
            - article [aria-hidden]:
              - generic:
                - generic:
                  - heading [level=3]: Administration
            - article [aria-hidden]:
              - generic:
                - generic:
                  - heading [level=3]: Éducation
            - article [aria-hidden]:
              - generic:
                - generic:
                  - heading [level=3]: Droit
            - article [aria-hidden]:
              - generic:
                - generic:
                  - heading [level=3]: Énergie et environnement
            - article [aria-hidden]:
              - generic:
                - generic:
                  - heading [level=3]: Autres
          - generic [ref=f1e249]:
            - 'group "Navigation : Domaines éligibles" [ref=f1e250]':
              - 'button "Afficher : Gestion et finance" [ref=f1e251] [cursor=pointer]'
              - 'button "Afficher : Santé" [ref=f1e253] [cursor=pointer]'
              - 'button "Afficher : Agriculture" [ref=f1e255] [cursor=pointer]'
              - 'button "Afficher : Administration" [ref=f1e257] [cursor=pointer]'
              - 'button "Afficher : Éducation" [ref=f1e259] [cursor=pointer]'
              - 'button "Afficher : Droit" [ref=f1e261] [cursor=pointer]'
              - 'button "Afficher : Énergie et environnement" [ref=f1e263] [cursor=pointer]'
              - 'button "Afficher : Autres" [ref=f1e265] [cursor=pointer]'
            - generic [ref=f1e267]:
              - button "Élément précédent (Domaines éligibles)" [ref=f1e268] [cursor=pointer]
              - generic [ref=f1e271]: 1 / 8
              - button "Élément suivant (Domaines éligibles)" [ref=f1e272] [cursor=pointer]
              - button "Mettre en pause la rotation (Domaines éligibles)" [ref=f1e275] [cursor=pointer]
      - generic [ref=f1e280]:
        - generic [ref=f1e281]:
          - generic [ref=f1e282]:
            - paragraph [ref=f1e283]: Mentors & Experts
            - heading "Des entrepreneurs et praticiens sur le terrain." [level=2] [ref=f1e284]
          - paragraph [ref=f1e286]: Mentors annoncés prochainement.
        - generic [ref=f1e287]:
          - generic [ref=f1e288]:
            - paragraph [ref=f1e289]: Entreprises & Institutions
            - heading "Organisations partenaires." [level=2] [ref=f1e290]
          - paragraph [ref=f1e292]: Entreprises partenaires annoncées prochainement.
      - generic [ref=f1e294]:
        - heading "Prêt à lancer votre projet ?" [level=2] [ref=f1e295]
        - link "Postuler" [ref=f1e296] [cursor=pointer]:
          - /url: postuler
    - contentinfo [ref=f1e300]:
      - generic [ref=f1e301]:
        - generic [ref=f1e302]:
          - generic [ref=f1e303]:
            - link "Campus Innovation Group — Accueil" [ref=f1e304] [cursor=pointer]:
              - /url: ""
              - generic [ref=f1e305]: Campus Innovation Group
            - paragraph [ref=f1e312]: Initiative d'étudiants béninois pour l'innovation universitaire.
          - generic [ref=f1e314]:
            - button "Programme" [ref=f1e315] [cursor=pointer]
            - button "Participer" [ref=f1e319] [cursor=pointer]
            - button "Légal" [ref=f1e323] [cursor=pointer]
          - generic [ref=f1e327]:
            - group "Contacts directs" [ref=f1e328]:
              - link "E-mail" [ref=f1e329] [cursor=pointer]:
                - /url: mailto:campusinnovationgroup@gmail.com
              - link "WhatsApp étudiants" [ref=f1e333] [cursor=pointer]:
                - /url: https://wa.me/2290156722257
              - link "WhatsApp entreprises" [ref=f1e336] [cursor=pointer]:
                - /url: https://wa.me/2290161135008
            - button "Réduire animations" [active] [ref=f1e339] [cursor=pointer]
        - paragraph [ref=f1e344]: © 2026 Campus Innovation Group · Phase pilote (constitution juridique en cours)
  - alert [ref=f1e345]
```

# Test source

```ts
  25  |       beforeBaseline390: {
  26  |         scrollHeight: 5250,
  27  |       },
  28  |     };
  29  | 
  30  |     for (const vp of [
  31  |       { name: "360", width: 360, height: 844 },
  32  |       { name: "390", width: 390, height: 844 },
  33  |       { name: "414", width: 414, height: 896 },
  34  |     ]) {
  35  |       await page.setViewportSize({ width: vp.width, height: vp.height });
  36  |       await page.addInitScript(() => {
  37  |         (window as unknown as { __cigCls?: number }).__cigCls = 0;
  38  |         new PerformanceObserver((list) => {
  39  |           for (const entry of list.getEntries()) {
  40  |             const ls = entry as PerformanceEntry & {
  41  |               hadRecentInput?: boolean;
  42  |               value?: number;
  43  |             };
  44  |             if (!ls.hadRecentInput && typeof ls.value === "number") {
  45  |               (window as unknown as { __cigCls?: number }).__cigCls =
  46  |                 ((window as unknown as { __cigCls?: number }).__cigCls ?? 0) +
  47  |                 ls.value;
  48  |             }
  49  |           }
  50  |         }).observe({ type: "layout-shift", buffered: true });
  51  |       });
  52  | 
  53  |       await page.goto("/", { waitUntil: "domcontentloaded" });
  54  |       await page.evaluate(() => document.fonts.ready);
  55  |       await page.waitForTimeout(200);
  56  | 
  57  |       await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.5));
  58  |       await page.waitForTimeout(150);
  59  |       await page.evaluate(() => window.scrollTo(0, 0));
  60  |       await page.waitForTimeout(150);
  61  | 
  62  |       const normalMetrics = await page.evaluate(() => {
  63  |         const footer = document.querySelector("footer");
  64  |         const footerHeight = footer
  65  |           ? Math.round(footer.getBoundingClientRect().height)
  66  |           : 0;
  67  |         const mainText = document.querySelector("main")?.innerText ?? "";
  68  |         const faqOnHome =
  69  |           document.querySelector("#faq") !== null ||
  70  |           /Questions fréquentes/i.test(mainText);
  71  |         const unwantedPublicCtas =
  72  |           /Devenir partenaire|Proposer votre expertise|Devenir Fellow/i.test(mainText);
  73  | 
  74  |         return {
  75  |           scrollHeight: document.documentElement.scrollHeight,
  76  |           scrollWidth: document.documentElement.scrollWidth,
  77  |           innerWidth: window.innerWidth,
  78  |           footerHeight,
  79  |           faqOnHome,
  80  |           unwantedPublicCtas,
  81  |           cls: Number(
  82  |             (
  83  |               (window as unknown as { __cigCls?: number }).__cigCls ?? 0
  84  |             ).toFixed(4)
  85  |           ),
  86  |         };
  87  |       });
  88  | 
  89  |       expect(normalMetrics.faqOnHome).toBe(false);
  90  |       expect(normalMetrics.unwantedPublicCtas).toBe(false);
  91  |       expect(normalMetrics.scrollWidth).toBeLessThanOrEqual(normalMetrics.innerWidth);
  92  |       expect(normalMetrics.cls).toBeLessThan(0.1);
  93  |       expect(normalMetrics.footerHeight).toBeLessThanOrEqual(320);
  94  | 
  95  |       const reduceBtn = page
  96  |         .locator("footer")
  97  |         .getByRole("button", { name: /Réduire|Animations réduites/i });
  98  |       await reduceBtn.scrollIntoViewIfNeeded();
  99  |       await reduceBtn.click();
  100 |       await page.evaluate(() => window.scrollTo(0, 0));
  101 |       await page.waitForTimeout(150);
  102 | 
  103 |       const reducedMetrics = await page.evaluate(() => ({
  104 |         scrollHeight: document.documentElement.scrollHeight,
  105 |         scrollWidth: document.documentElement.scrollWidth,
  106 |         innerWidth: window.innerWidth,
  107 |         dataReduced: document.documentElement.getAttribute("data-cig-reduced"),
  108 |       }));
  109 | 
  110 |       expect(reducedMetrics.dataReduced).toBe("true");
  111 |       expect(reducedMetrics.scrollWidth).toBeLessThanOrEqual(reducedMetrics.innerWidth);
  112 | 
  113 |       report[vp.name] = {
  114 |         normal: normalMetrics,
  115 |         reduced: reducedMetrics,
  116 |       };
  117 | 
  118 |       await reduceBtn.click();
  119 |       await page.evaluate(() => window.scrollTo(0, 0));
  120 |       await page.waitForTimeout(100);
  121 | 
  122 |       if (vp.name === "390") {
  123 |         expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(5100);
  124 |         expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(5100);
> 125 |         await page.screenshot({
      |         ^ Error: UNKNOWN: unknown error, open 'C:\Users\SURFACE LAPTOP 3\OneDrive\Bureau\campusinnovationgroup\docs\mobile-compact\after-home-390-fold.png'
  126 |           path: path.join(COMPACT_DIR, "after-home-390-fold.png"),
  127 |           fullPage: false,
  128 |         });
  129 |         await page.screenshot({
  130 |           path: path.join(COMPACT_DIR, "after-home-390-full.png"),
  131 |           fullPage: true,
  132 |         });
  133 |       } else {
  134 |         expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(5400);
  135 |         expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(5400);
  136 |       }
  137 |     }
  138 | 
  139 |     await page.setViewportSize({ width: 1440, height: 900 });
  140 |     await page.goto("/", { waitUntil: "domcontentloaded" });
  141 |     await page.evaluate(() => document.fonts.ready);
  142 |     await page.waitForTimeout(150);
  143 | 
  144 |     const desktopMetrics = await page.evaluate(() => ({
  145 |       footerHeight: Math.round(
  146 |         document.querySelector("footer")?.getBoundingClientRect().height ?? 0
  147 |       ),
  148 |       scrollHeight: document.documentElement.scrollHeight,
  149 |       faqOnHome: document.querySelector("#faq") !== null,
  150 |     }));
  151 |     expect(desktopMetrics.faqOnHome).toBe(false);
  152 |     expect(desktopMetrics.footerHeight).toBeLessThanOrEqual(220);
  153 | 
  154 |     report.desktop1440 = desktopMetrics;
  155 |     await page.screenshot({
  156 |       path: path.join(COMPACT_DIR, "after-home-1440-top.png"),
  157 |       fullPage: false,
  158 |     });
  159 | 
  160 |     fs.writeFileSync(
  161 |       path.join(COMPACT_DIR, "after-heights.json"),
  162 |       JSON.stringify(report, null, 2)
  163 |     );
  164 |   });
  165 | 
  166 |   test("Hero, banderole référents défilante (>= 13 px), non-duplication Domaines/Récompenses, HTML SSR complet, /faq et /partenaires sans formulaire", async ({
  167 |     page,
  168 |     request,
  169 |     browserName,
  170 |   }) => {
  171 |     test.skip(browserName !== "chromium", "Audit Hero, SSR, /faq & /partenaires sous Chromium");
  172 |     ensureDir(HERO_AUDIT_DIR);
  173 | 
  174 |     const ssrRes = await request.get("/");
  175 |     expect(ssrRes.status()).toBe(200);
  176 |     const ssrHtml = await ssrRes.text();
  177 |     const ssrDecoded = ssrHtml
  178 |       .replaceAll("&#x27;", "'")
  179 |       .replaceAll("&#39;", "'")
  180 |       .replaceAll("&amp;", "&");
  181 | 
  182 |     for (const needle of [
  183 |       "Dr Mebounou Crescent",
  184 |       "Dr Chabi Taba Wahabou Kassim",
  185 |       "Comprendre le vrai problème",
  186 |       "Confronter à de vrais utilisateurs",
  187 |       "Suivi concret par des entrepreneurs béninois",
  188 |       "Conformité et accès à l'information juridique",
  189 |       "Mentors & Experts",
  190 |       "Organisations partenaires.",
  191 |     ]) {
  192 |       expect(ssrDecoded, `Texte absent du HTML SSR accueil: ${needle}`).toContain(needle);
  193 |     }
  194 | 
  195 |     expect(ssrHtml).not.toContain('id="faq"');
  196 |     expect(ssrHtml).not.toContain("Devenir partenaire");
  197 |     expect(ssrHtml).not.toContain("Proposer votre expertise");
  198 | 
  199 |     const rewardNoteMatches = ssrHtml.match(
  200 |       /Autres récompenses annoncées prochainement/gi
  201 |     );
  202 |     expect(rewardNoteMatches?.length ?? 0).toBe(1);
  203 | 
  204 |     // /faq autonome et sitemap
  205 |     const faqRes = await request.get("/faq");
  206 |     expect(faqRes.status()).toBe(200);
  207 |     const faqHtml = await faqRes.text();
  208 |     expect(faqHtml).toContain("CIG n&#x27;a aucune part automatique");
  209 |     expect(faqHtml).toContain("Sélection au plus tard le 22 janvier");
  210 | 
  211 |     // /partenaires n'expose aucun formulaire public
  212 |     const partRes = await request.get("/partenaires");
  213 |     expect(partRes.status()).toBe(200);
  214 |     const partHtml = await partRes.text();
  215 |     expect(partHtml).not.toContain("<form");
  216 | 
  217 |     // /mentors/[id] retourne proprement 404 sans planter si l'ID est inconnu ou invalide
  218 |     const mentorUnknown = await request.get("/mentors/00000000-0000-4000-8000-000000000001");
  219 |     expect(mentorUnknown.status()).toBe(404);
  220 |     const mentorBadId = await request.get("/mentors/invalid-id");
  221 |     expect(mentorBadId.status()).toBe(404);
  222 | 
  223 |     const sitemapRes = await request.get("/sitemap.xml");
  224 |     expect(sitemapRes.status()).toBe(200);
  225 |     expect(await sitemapRes.text()).toContain("/faq");
```