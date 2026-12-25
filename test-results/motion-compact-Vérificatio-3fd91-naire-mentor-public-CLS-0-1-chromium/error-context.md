# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: motion-compact.spec.ts >> Vérifications Mobile Compact, Vitrine Admin-only, Banderole Référents, FAQ hors accueil & Mode Réduit Compact >> budget <= 5 100 px à 390 x 844 px en mode normal ET réduit (360/414), zéro FAQ sur l'accueil, aucun CTA partenaire/mentor public, CLS < 0,1
- Location: ..\..\..\.gemini\antigravity\brain\bdda9fa9-8363-49aa-ac04-c7c446c444ef\scratch\pw-tests\motion-compact.spec.ts:16:3

# Error details

```
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 320
Received:    338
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
              - strong [ref=e35]:
                - generic [ref=e36]: "34"
                - text: j
                - generic [ref=e38]: "7"
                - text: h
            - text: · Candidatures jusqu'au 20 janvier
      - generic [ref=e41]:
        - paragraph [ref=e43]: Accord Direction ENEAM · Gratuit · Jusqu'au 20 janvier
        - 'generic "Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim" [ref=e44]':
          - generic [ref=e45]:
            - paragraph [ref=e46]:
              - generic [ref=e52]: "Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim · Phase pilote ENEAM (Université d'Abomey-Calavi)"
            - paragraph [aria-hidden] [ref=e53]:
              - generic [ref=e59]: "Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim · Phase pilote ENEAM (Université d'Abomey-Calavi)"
      - generic [ref=e61]:
        - generic [ref=e62]:
          - generic [ref=e63]:
            - paragraph [ref=e64]: Constats & programme
            - 'heading "Des talents d''un côté, des problèmes réels de l''autre : il manque le chemin pour les réaliser." [level=2] [ref=e65]'
            - paragraph [ref=e66]: "Pilote d'un semestre à l'ENEAM, puis ouvert aux autres écoles : du terrain jusqu'au lancement."
          - generic [ref=e67]:
            - generic [ref=e68]: "6"
            - generic [ref=e69]: étapes
        - generic [ref=e70]:
          - tablist "Parcours du programme en six étapes" [ref=e71]:
            - tab "Explorer" [selected] [ref=e72] [cursor=pointer]
            - tab "Construire" [ref=e77] [cursor=pointer]
            - tab "Tester" [ref=e83] [cursor=pointer]
            - tab "Valider" [ref=e87] [cursor=pointer]
            - tab "Déployer" [ref=e92] [cursor=pointer]
            - tab "Lancer" [ref=e99] [cursor=pointer]
          - tabpanel "Explorer" [ref=e106]:
            - paragraph [ref=e111]: Comprendre le vrai problème.
        - paragraph [ref=e112]: Un problème réel d'abord. Pas un concours d'idées.
      - generic [ref=e114]:
        - generic [ref=e115]:
          - generic [ref=e116]:
            - paragraph [ref=e117]: Le bootcamp
            - heading "3 jours pour passer à l'action." [level=2] [ref=e118]
            - paragraph [ref=e119]: 28–30 janvier 2027 · ENEAM · Gratuit.
          - button "En savoir plus" [ref=e120] [cursor=pointer]
        - generic [ref=e124]:
          - tablist "Programme des trois jours du bootcamp" [ref=e125]:
            - tab "Jeudi" [selected] [ref=e126] [cursor=pointer]
            - tab "Vendredi" [ref=e127] [cursor=pointer]
            - tab "Samedi" [ref=e128] [cursor=pointer]
          - tabpanel "Jeudi" [ref=e130]:
            - generic [ref=e131]:
              - generic [ref=e133]:
                - generic [ref=e134]: Jeudi
                - heading "Comprendre" [level=3] [ref=e135]
              - list [ref=e139]:
                - listitem [ref=e140]:
                  - generic [ref=e142]: Choisir un vrai problème
                - listitem [ref=e143]:
                  - generic [ref=e145]: Former l'équipe
                - listitem [ref=e146]:
                  - generic [ref=e148]: Écouter des entrepreneurs
        - generic [ref=e149]:
          - heading "3 projets mis à l'honneur" [level=3] [ref=e151]
          - region "Distinctions des projets lauréats" [ref=e152]:
            - generic [ref=e154]:
              - group "Choisir une distinction" [ref=e155]:
                - button "Mentorat" [pressed] [ref=e156] [cursor=pointer]
                - button "2e édition" [ref=e162] [cursor=pointer]
                - button "Partenaires" [ref=e169] [cursor=pointer]
                - button "Accompagnement" [ref=e175] [cursor=pointer]
              - generic [ref=e181]:
                - generic [ref=e182]: "Mentorat :"
                - generic [ref=e183]: Suivi concret par des entrepreneurs béninois.
            - generic [ref=e185]:
              - 'group "Navigation : Distinctions des projets lauréats" [ref=e186]':
                - 'button "Afficher : Mentorat" [ref=e187] [cursor=pointer]'
                - 'button "Afficher : 2e édition" [ref=e189] [cursor=pointer]'
                - 'button "Afficher : Partenaires" [ref=e191] [cursor=pointer]'
                - 'button "Afficher : Accompagnement" [ref=e193] [cursor=pointer]'
              - generic [ref=e195]:
                - button "Élément précédent (Distinctions des projets lauréats)" [ref=e196] [cursor=pointer]
                - generic [ref=e199]: 1 / 4
                - button "Élément suivant (Distinctions des projets lauréats)" [ref=e200] [cursor=pointer]
                - button "Mettre en pause la rotation (Distinctions des projets lauréats)" [ref=e203] [cursor=pointer]
          - paragraph [ref=e207]: Autres récompenses annoncées prochainement.
      - generic [ref=e209]:
        - generic [ref=e210]:
          - generic [ref=e211]:
            - paragraph [ref=e212]: Domaines
            - 'heading "Tous les domaines. Un critère : un vrai problème." [level=2] [ref=e213]'
          - paragraph [ref=e214]: Pas besoin de coder.
        - region "Domaines éligibles" [ref=e215]:
          - generic [ref=e217]:
            - article [ref=e218]:
              - generic [ref=e224]:
                - heading "Gestion et finance" [level=3] [ref=e225]
                - paragraph [ref=e226]: Gestion d'entreprise et risques financiers.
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
          - generic [ref=e230]:
            - 'group "Navigation : Domaines éligibles" [ref=e231]':
              - 'button "Afficher : Gestion et finance" [ref=e232] [cursor=pointer]'
              - 'button "Afficher : Santé" [ref=e234] [cursor=pointer]'
              - 'button "Afficher : Agriculture" [ref=e236] [cursor=pointer]'
              - 'button "Afficher : Administration" [ref=e238] [cursor=pointer]'
              - 'button "Afficher : Éducation" [ref=e240] [cursor=pointer]'
              - 'button "Afficher : Droit" [ref=e242] [cursor=pointer]'
              - 'button "Afficher : Énergie et environnement" [ref=e244] [cursor=pointer]'
              - 'button "Afficher : Autres" [ref=e246] [cursor=pointer]'
            - generic [ref=e248]:
              - button "Élément précédent (Domaines éligibles)" [ref=e249] [cursor=pointer]
              - generic [ref=e252]: 1 / 8
              - button "Élément suivant (Domaines éligibles)" [ref=e253] [cursor=pointer]
              - button "Mettre en pause la rotation (Domaines éligibles)" [ref=e256] [cursor=pointer]
      - generic [ref=e261]:
        - generic [ref=e262]:
          - generic [ref=e263]:
            - paragraph [ref=e264]: Mentors & Experts
            - heading "Des entrepreneurs et praticiens sur le terrain." [level=2] [ref=e265]
          - paragraph [ref=e267]: Mentors annoncés prochainement.
        - generic [ref=e268]:
          - generic [ref=e269]:
            - paragraph [ref=e270]: Entreprises & Institutions
            - heading "Organisations partenaires." [level=2] [ref=e271]
          - paragraph [ref=e273]: Entreprises partenaires annoncées prochainement.
      - generic [ref=e275]:
        - heading "Prêt à lancer votre projet ?" [level=2] [ref=e276]
        - link "Postuler" [ref=e277] [cursor=pointer]:
          - /url: postuler
    - contentinfo [ref=e281]:
      - generic [ref=e282]:
        - generic [ref=e283]:
          - generic [ref=e284]:
            - link "Campus Innovation Group — Accueil" [ref=e285] [cursor=pointer]:
              - /url: ""
              - generic [ref=e286]: Campus Innovation Group
            - paragraph [ref=e293]: Initiative d'étudiants béninois pour l'innovation universitaire.
          - generic [ref=e295]:
            - button "Programme" [ref=e296] [cursor=pointer]
            - button "Participer" [ref=e300] [cursor=pointer]
            - button "Légal" [ref=e304] [cursor=pointer]
          - generic [ref=e308]:
            - group "Contacts directs" [ref=e309]:
              - link "E-mail" [ref=e310] [cursor=pointer]:
                - /url: mailto:campusinnovationgroup@gmail.com
              - link "WhatsApp étudiants" [ref=e314] [cursor=pointer]:
                - /url: https://wa.me/2290156722257
              - link "WhatsApp entreprises" [ref=e317] [cursor=pointer]:
                - /url: https://wa.me/2290161135008
            - button "Réduire les animations" [ref=e320] [cursor=pointer]
        - paragraph [ref=e325]: © 2026 Campus Innovation Group · Phase pilote (constitution juridique en cours)
  - alert [ref=e326]
```

# Test source

```ts
  1   | import fs from "fs";
  2   | import path from "path";
  3   | import { expect, test } from "@playwright/test";
  4   | import AxeBuilder from "@axe-core/playwright";
  5   | 
  6   | const COMPACT_DIR = path.resolve("docs/mobile-compact");
  7   | const HERO_AUDIT_DIR = path.resolve("docs/hero-audit");
  8   | 
  9   | function ensureDir(dir: string) {
  10  |   if (!fs.existsSync(dir)) {
  11  |     fs.mkdirSync(dir, { recursive: true });
  12  |   }
  13  | }
  14  | 
  15  | test.describe("Vérifications Mobile Compact, Vitrine Admin-only, Banderole Référents, FAQ hors accueil & Mode Réduit Compact", () => {
  16  |   test("budget <= 5 100 px à 390 x 844 px en mode normal ET réduit (360/414), zéro FAQ sur l'accueil, aucun CTA partenaire/mentor public, CLS < 0,1", async ({
  17  |     page,
  18  |     browserName,
  19  |   }) => {
  20  |     test.skip(browserName !== "chromium", "Mesures principales sous Chromium");
  21  |     ensureDir(COMPACT_DIR);
  22  | 
  23  |     const report: Record<string, unknown> = {
  24  |       beforeBaseline390: {
  25  |         scrollHeight: 5250,
  26  |       },
  27  |     };
  28  | 
  29  |     for (const vp of [
  30  |       { name: "360", width: 360, height: 844 },
  31  |       { name: "390", width: 390, height: 844 },
  32  |       { name: "414", width: 414, height: 896 },
  33  |     ]) {
  34  |       await page.setViewportSize({ width: vp.width, height: vp.height });
  35  |       await page.addInitScript(() => {
  36  |         (window as unknown as { __cigCls?: number }).__cigCls = 0;
  37  |         new PerformanceObserver((list) => {
  38  |           for (const entry of list.getEntries()) {
  39  |             const ls = entry as PerformanceEntry & {
  40  |               hadRecentInput?: boolean;
  41  |               value?: number;
  42  |             };
  43  |             if (!ls.hadRecentInput && typeof ls.value === "number") {
  44  |               (window as unknown as { __cigCls?: number }).__cigCls =
  45  |                 ((window as unknown as { __cigCls?: number }).__cigCls ?? 0) +
  46  |                 ls.value;
  47  |             }
  48  |           }
  49  |         }).observe({ type: "layout-shift", buffered: true });
  50  |       });
  51  | 
  52  |       await page.goto("/", { waitUntil: "domcontentloaded" });
  53  |       await page.evaluate(() => document.fonts.ready);
  54  |       await page.waitForTimeout(200);
  55  | 
  56  |       await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.5));
  57  |       await page.waitForTimeout(150);
  58  |       await page.evaluate(() => window.scrollTo(0, 0));
  59  |       await page.waitForTimeout(150);
  60  | 
  61  |       const normalMetrics = await page.evaluate(() => {
  62  |         const footer = document.querySelector("footer");
  63  |         const footerHeight = footer
  64  |           ? Math.round(footer.getBoundingClientRect().height)
  65  |           : 0;
  66  |         const mainText = document.querySelector("main")?.innerText ?? "";
  67  |         const faqOnHome =
  68  |           document.querySelector("#faq") !== null ||
  69  |           /Questions fréquentes/i.test(mainText);
  70  |         const unwantedPublicCtas =
  71  |           /Devenir partenaire|Proposer votre expertise|Devenir Fellow/i.test(mainText);
  72  | 
  73  |         return {
  74  |           scrollHeight: document.documentElement.scrollHeight,
  75  |           scrollWidth: document.documentElement.scrollWidth,
  76  |           innerWidth: window.innerWidth,
  77  |           footerHeight,
  78  |           faqOnHome,
  79  |           unwantedPublicCtas,
  80  |           cls: Number(
  81  |             (
  82  |               (window as unknown as { __cigCls?: number }).__cigCls ?? 0
  83  |             ).toFixed(4)
  84  |           ),
  85  |         };
  86  |       });
  87  | 
  88  |       expect(normalMetrics.faqOnHome).toBe(false);
  89  |       expect(normalMetrics.unwantedPublicCtas).toBe(false);
  90  |       expect(normalMetrics.scrollWidth).toBeLessThanOrEqual(normalMetrics.innerWidth);
  91  |       expect(normalMetrics.cls).toBeLessThan(0.1);
> 92  |       expect(normalMetrics.footerHeight).toBeLessThanOrEqual(320);
      |                                          ^ Error: expect(received).toBeLessThanOrEqual(expected)
  93  | 
  94  |       const reduceBtn = page
  95  |         .locator("footer")
  96  |         .getByRole("button", { name: /Réduire les animations/i });
  97  |       await reduceBtn.scrollIntoViewIfNeeded();
  98  |       await reduceBtn.click();
  99  |       await page.evaluate(() => window.scrollTo(0, 0));
  100 |       await page.waitForTimeout(150);
  101 | 
  102 |       const reducedMetrics = await page.evaluate(() => ({
  103 |         scrollHeight: document.documentElement.scrollHeight,
  104 |         scrollWidth: document.documentElement.scrollWidth,
  105 |         innerWidth: window.innerWidth,
  106 |         dataReduced: document.documentElement.getAttribute("data-cig-reduced"),
  107 |       }));
  108 | 
  109 |       expect(reducedMetrics.dataReduced).toBe("true");
  110 |       expect(reducedMetrics.scrollWidth).toBeLessThanOrEqual(reducedMetrics.innerWidth);
  111 | 
  112 |       report[vp.name] = {
  113 |         normal: normalMetrics,
  114 |         reduced: reducedMetrics,
  115 |       };
  116 | 
  117 |       await reduceBtn.click();
  118 |       await page.evaluate(() => window.scrollTo(0, 0));
  119 |       await page.waitForTimeout(100);
  120 | 
  121 |       if (vp.name === "390") {
  122 |         expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(5100);
  123 |         expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(5100);
  124 |         await page.screenshot({
  125 |           path: path.join(COMPACT_DIR, "after-home-390-fold.png"),
  126 |           fullPage: false,
  127 |         });
  128 |         await page.screenshot({
  129 |           path: path.join(COMPACT_DIR, "after-home-390-full.png"),
  130 |           fullPage: true,
  131 |         });
  132 |       } else {
  133 |         expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(5400);
  134 |         expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(5400);
  135 |       }
  136 |     }
  137 | 
  138 |     await page.setViewportSize({ width: 1440, height: 900 });
  139 |     await page.goto("/", { waitUntil: "domcontentloaded" });
  140 |     await page.evaluate(() => document.fonts.ready);
  141 |     await page.waitForTimeout(150);
  142 | 
  143 |     const desktopMetrics = await page.evaluate(() => ({
  144 |       footerHeight: Math.round(
  145 |         document.querySelector("footer")?.getBoundingClientRect().height ?? 0
  146 |       ),
  147 |       scrollHeight: document.documentElement.scrollHeight,
  148 |       faqOnHome: document.querySelector("#faq") !== null,
  149 |     }));
  150 |     expect(desktopMetrics.faqOnHome).toBe(false);
  151 |     expect(desktopMetrics.footerHeight).toBeLessThanOrEqual(220);
  152 | 
  153 |     report.desktop1440 = desktopMetrics;
  154 |     await page.screenshot({
  155 |       path: path.join(COMPACT_DIR, "after-home-1440-top.png"),
  156 |       fullPage: false,
  157 |     });
  158 | 
  159 |     fs.writeFileSync(
  160 |       path.join(COMPACT_DIR, "after-heights.json"),
  161 |       JSON.stringify(report, null, 2)
  162 |     );
  163 |   });
  164 | 
  165 |   test("Hero, banderole référents défilante (>= 13 px), non-duplication Domaines/Récompenses, HTML SSR complet, /faq et /partenaires sans formulaire", async ({
  166 |     page,
  167 |     request,
  168 |     browserName,
  169 |   }) => {
  170 |     test.skip(browserName !== "chromium", "Audit Hero, SSR, /faq & /partenaires sous Chromium");
  171 |     ensureDir(HERO_AUDIT_DIR);
  172 | 
  173 |     const ssrRes = await request.get("/");
  174 |     expect(ssrRes.status()).toBe(200);
  175 |     const ssrHtml = await ssrRes.text();
  176 |     const ssrDecoded = ssrHtml
  177 |       .replaceAll("&#x27;", "'")
  178 |       .replaceAll("&#39;", "'")
  179 |       .replaceAll("&amp;", "&");
  180 | 
  181 |     for (const needle of [
  182 |       "Dr Mebounou Crescent",
  183 |       "Dr Chabi Taba Wahabou Kassim",
  184 |       "Comprendre le vrai problème",
  185 |       "Confronter à de vrais utilisateurs",
  186 |       "Suivi concret par des entrepreneurs béninois",
  187 |       "Conformité et accès à l'information juridique",
  188 |       "Mentors & Experts",
  189 |       "Organisations partenaires.",
  190 |     ]) {
  191 |       expect(ssrDecoded, `Texte absent du HTML SSR accueil: ${needle}`).toContain(needle);
  192 |     }
```