# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: motion-compact.spec.ts >> Vérifications Mobile Compact, FAQ hors accueil, Mode Réduit Compact, Clavier & Hero >> budget <= 5 100 px à 390 x 844 px en mode normal ET réduit (360/414), zéro FAQ sur l'accueil, CLS < 0,1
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
                - generic [ref=e38]: "8"
                - text: h
            - text: · Candidatures jusqu'au 20 janvier
      - generic [ref=e41]:
        - paragraph [ref=e43]: Accord Direction ENEAM · Gratuit · Jusqu'au 20 janvier
        - paragraph [ref=e45]: "Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim"
      - generic [ref=e47]:
        - generic [ref=e48]:
          - generic [ref=e49]:
            - paragraph [ref=e50]: Constats & programme
            - 'heading "Des talents d''un côté, des problèmes réels de l''autre : il manque le chemin pour les réaliser." [level=2] [ref=e51]'
            - paragraph [ref=e52]: "Pilote d'un semestre à l'ENEAM, puis ouvert aux autres écoles : du terrain jusqu'au lancement."
          - generic [ref=e53]:
            - generic [ref=e54]: "6"
            - generic [ref=e55]: étapes
        - generic [ref=e56]:
          - tablist "Parcours du programme en six étapes" [ref=e57]:
            - tab "Explorer" [selected] [ref=e58] [cursor=pointer]
            - tab "Construire" [ref=e63] [cursor=pointer]
            - tab "Tester" [ref=e69] [cursor=pointer]
            - tab "Valider" [ref=e73] [cursor=pointer]
            - tab "Déployer" [ref=e78] [cursor=pointer]
            - tab "Lancer" [ref=e85] [cursor=pointer]
          - tabpanel "Explorer" [ref=e92]:
            - paragraph [ref=e97]: Comprendre le vrai problème.
        - paragraph [ref=e98]: Un problème réel d'abord. Pas un concours d'idées.
      - generic [ref=e100]:
        - generic [ref=e101]:
          - generic [ref=e102]:
            - paragraph [ref=e103]: Le bootcamp
            - heading "3 jours pour passer à l'action." [level=2] [ref=e104]
            - paragraph [ref=e105]: 28–30 janvier 2027 · ENEAM · Gratuit.
          - button "En savoir plus" [ref=e106] [cursor=pointer]
        - generic [ref=e112]:
          - tablist "Programme des trois jours du bootcamp" [ref=e113]:
            - tab "Jeudi" [selected] [ref=e114] [cursor=pointer]
            - tab "Vendredi" [ref=e115] [cursor=pointer]
            - tab "Samedi" [ref=e116] [cursor=pointer]
          - tabpanel "Jeudi" [ref=e118]:
            - generic [ref=e119]:
              - generic [ref=e121]:
                - generic [ref=e122]: Jeudi
                - heading "Comprendre" [level=3] [ref=e123]
              - list [ref=e127]:
                - listitem [ref=e128]:
                  - generic [ref=e130]: Choisir un vrai problème
                - listitem [ref=e131]:
                  - generic [ref=e133]: Former l'équipe
                - listitem [ref=e134]:
                  - generic [ref=e136]: Écouter des entrepreneurs
        - generic [ref=e137]:
          - heading "3 projets mis à l'honneur" [level=3] [ref=e139]
          - region "Distinctions des projets lauréats" [ref=e140]:
            - generic [ref=e142]:
              - group "Choisir une distinction" [ref=e143]:
                - button "Mentorat" [pressed] [ref=e144] [cursor=pointer]
                - button "2e édition" [ref=e150] [cursor=pointer]
                - button "Partenaires" [ref=e157] [cursor=pointer]
                - button "Accompagnement" [ref=e163] [cursor=pointer]
              - generic [ref=e169]:
                - generic [ref=e170]: "Mentorat :"
                - generic [ref=e171]: Suivi concret par des entrepreneurs béninois.
            - generic [ref=e173]:
              - 'group "Navigation : Distinctions des projets lauréats" [ref=e174]':
                - 'button "Afficher : Mentorat" [ref=e175] [cursor=pointer]'
                - 'button "Afficher : 2e édition" [ref=e177] [cursor=pointer]'
                - 'button "Afficher : Partenaires" [ref=e179] [cursor=pointer]'
                - 'button "Afficher : Accompagnement" [ref=e181] [cursor=pointer]'
              - generic [ref=e183]:
                - button "Élément précédent (Distinctions des projets lauréats)" [ref=e184] [cursor=pointer]
                - generic [ref=e187]: 1 / 4
                - button "Élément suivant (Distinctions des projets lauréats)" [ref=e188] [cursor=pointer]
                - button "Mettre en pause la rotation (Distinctions des projets lauréats)" [ref=e191] [cursor=pointer]
          - paragraph [ref=e195]: Autres récompenses annoncées prochainement.
      - generic [ref=e197]:
        - generic [ref=e198]:
          - generic [ref=e199]:
            - paragraph [ref=e200]: Domaines
            - 'heading "Tous les domaines. Un critère : un vrai problème." [level=2] [ref=e201]'
          - paragraph [ref=e202]: Pas besoin de coder.
        - region "Domaines éligibles" [ref=e203]:
          - generic [ref=e205]:
            - article [ref=e206]:
              - generic [ref=e212]:
                - heading "Gestion et finance" [level=3] [ref=e213]
                - paragraph [ref=e214]: Gestion d'entreprise et risques financiers.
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
          - generic [ref=e218]:
            - 'group "Navigation : Domaines éligibles" [ref=e219]':
              - 'button "Afficher : Gestion et finance" [ref=e220] [cursor=pointer]'
              - 'button "Afficher : Santé" [ref=e222] [cursor=pointer]'
              - 'button "Afficher : Agriculture" [ref=e224] [cursor=pointer]'
              - 'button "Afficher : Administration" [ref=e226] [cursor=pointer]'
              - 'button "Afficher : Éducation" [ref=e228] [cursor=pointer]'
              - 'button "Afficher : Droit" [ref=e230] [cursor=pointer]'
              - 'button "Afficher : Énergie et environnement" [ref=e232] [cursor=pointer]'
              - 'button "Afficher : Autres" [ref=e234] [cursor=pointer]'
            - generic [ref=e236]:
              - button "Élément précédent (Domaines éligibles)" [ref=e237] [cursor=pointer]
              - generic [ref=e240]: 1 / 8
              - button "Élément suivant (Domaines éligibles)" [ref=e241] [cursor=pointer]
              - button "Mettre en pause la rotation (Domaines éligibles)" [ref=e244] [cursor=pointer]
      - generic [ref=e249]:
        - generic [ref=e250]:
          - paragraph [ref=e251]: Ensemble sur le terrain
          - heading "Rejoindre l'aventure." [level=2] [ref=e252]
          - paragraph [ref=e253]: Mentors, étudiants bâtisseurs et entreprises partenaires.
        - region "Rejoindre l'aventure." [ref=e254]:
          - generic [ref=e255]:
            - group "Mentors" [ref=e256]:
              - article [ref=e257]:
                - generic [ref=e258]:
                  - generic [ref=e259]: Mentors
                  - heading "Des entrepreneurs de terrain." [level=3] [ref=e265]
                  - list [ref=e266]:
                    - listitem [ref=e267]:
                      - generic [ref=e269]: Témoignages sans filtre
                    - listitem [ref=e270]:
                      - generic [ref=e272]: Conseils concrets & réseau
                  - paragraph [ref=e273]: Mentors annoncés prochainement.
                - link "Proposer votre expertise" [ref=e274] [cursor=pointer]:
                  - /url: partenaires
            - group "CIG Innovation Fellows" [ref=e278]:
              - article [ref=e279]:
                - generic [ref=e280]:
                  - generic [ref=e281]: CIG Innovation Fellows
                  - heading "Ne participez pas seulement. Construisez." [level=3] [ref=e288]
                  - list [ref=e289]:
                    - listitem [ref=e290]:
                      - generic [ref=e292]: Mobiliser les talents sur les campus
                    - listitem [ref=e293]:
                      - generic [ref=e295]: Organiser des activités & chercher des partenaires
                  - paragraph [ref=e296]: "Bootcamp et Fellow : deux engagements distincts."
                - link "Devenir Fellow" [ref=e297] [cursor=pointer]:
                  - /url: postuler?profil=fellow
            - group "Entreprises" [ref=e301]:
              - article [ref=e302]:
                - generic [ref=e303]:
                  - generic [ref=e304]: Entreprises
                  - heading "Investissez dans la relève." [level=3] [ref=e311]
                  - list [ref=e312]:
                    - listitem [ref=e313]:
                      - generic [ref=e315]: Soutenir le bootcamp ou offrir des lots/services
                    - listitem [ref=e316]:
                      - generic [ref=e318]: Devenir mentor ou proposer un problème réel
                  - paragraph [ref=e319]: Modalités adaptées à chaque organisation.
                - link "Devenir partenaire" [ref=e320] [cursor=pointer]:
                  - /url: partenaires
          - generic [ref=e324]:
            - 'group "Pagination : Rejoindre l''aventure." [ref=e325]':
              - 'button "Afficher : Mentors" [ref=e326] [cursor=pointer]'
              - 'button "Afficher : CIG Innovation Fellows" [ref=e328] [cursor=pointer]'
              - 'button "Afficher : Entreprises" [ref=e330] [cursor=pointer]'
            - generic [ref=e332]:
              - button "Carte précédente" [disabled] [ref=e333] [cursor=pointer]
              - button "Carte suivante" [ref=e336] [cursor=pointer]
              - button "Mettre en pause le carrousel (Rejoindre l'aventure.)" [ref=e339] [cursor=pointer]
      - generic [ref=e344]:
        - heading "Prêt à lancer votre projet ?" [level=2] [ref=e345]
        - link "Postuler" [ref=e346] [cursor=pointer]:
          - /url: postuler
    - contentinfo [ref=e350]:
      - generic [ref=e351]:
        - generic [ref=e352]:
          - generic [ref=e353]:
            - link "Campus Innovation Group — Accueil" [ref=e354] [cursor=pointer]:
              - /url: ""
              - generic [ref=e355]: Campus Innovation Group
            - paragraph [ref=e362]: Initiative d'étudiants béninois pour l'innovation universitaire.
          - generic [ref=e363]:
            - button "Programme" [ref=e365] [cursor=pointer]
            - button "Participer" [ref=e370] [cursor=pointer]
            - button "Légal" [ref=e375] [cursor=pointer]
          - generic [ref=e379]:
            - group "Contacts directs" [ref=e380]:
              - link "E-mail" [ref=e381] [cursor=pointer]:
                - /url: mailto:campusinnovationgroup@gmail.com
              - link "WhatsApp étudiants" [ref=e385] [cursor=pointer]:
                - /url: https://wa.me/2290156722257
              - link "WhatsApp entreprises" [ref=e388] [cursor=pointer]:
                - /url: https://wa.me/2290161135008
            - button "Réduire les animations" [ref=e391] [cursor=pointer]
        - paragraph [ref=e396]: © 2026 Campus Innovation Group · Phase pilote (constitution juridique en cours)
  - alert [ref=e397]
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
  15  | test.describe("Vérifications Mobile Compact, FAQ hors accueil, Mode Réduit Compact, Clavier & Hero", () => {
  16  |   test("budget <= 5 100 px à 390 x 844 px en mode normal ET réduit (360/414), zéro FAQ sur l'accueil, CLS < 0,1", async ({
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
  66  |         const faqOnHome =
  67  |           document.querySelector("#faq") !== null ||
  68  |           /Questions fréquentes/i.test(document.querySelector("main")?.innerText ?? "");
  69  | 
  70  |         return {
  71  |           scrollHeight: document.documentElement.scrollHeight,
  72  |           scrollWidth: document.documentElement.scrollWidth,
  73  |           innerWidth: window.innerWidth,
  74  |           footerHeight,
  75  |           faqOnHome,
  76  |           cls: Number(
  77  |             (
  78  |               (window as unknown as { __cigCls?: number }).__cigCls ?? 0
  79  |             ).toFixed(4)
  80  |           ),
  81  |         };
  82  |       });
  83  | 
  84  |       expect(normalMetrics.faqOnHome).toBe(false);
  85  |       expect(normalMetrics.scrollWidth).toBeLessThanOrEqual(normalMetrics.innerWidth);
  86  |       expect(normalMetrics.cls).toBeLessThan(0.1);
> 87  |       expect(normalMetrics.footerHeight).toBeLessThanOrEqual(320);
      |                                          ^ Error: expect(received).toBeLessThanOrEqual(expected)
  88  | 
  89  |       // Passe en mode "Réduire les animations" via le bouton footer et vérifie que la page reste compacte
  90  |       const reduceBtn = page
  91  |         .locator("footer")
  92  |         .getByRole("button", { name: /Réduire les animations/i });
  93  |       await reduceBtn.scrollIntoViewIfNeeded();
  94  |       await reduceBtn.click();
  95  |       await page.evaluate(() => window.scrollTo(0, 0));
  96  |       await page.waitForTimeout(150);
  97  | 
  98  |       const reducedMetrics = await page.evaluate(() => ({
  99  |         scrollHeight: document.documentElement.scrollHeight,
  100 |         scrollWidth: document.documentElement.scrollWidth,
  101 |         innerWidth: window.innerWidth,
  102 |         dataReduced: document.documentElement.getAttribute("data-cig-reduced"),
  103 |       }));
  104 | 
  105 |       expect(reducedMetrics.dataReduced).toBe("true");
  106 |       expect(reducedMetrics.scrollWidth).toBeLessThanOrEqual(reducedMetrics.innerWidth);
  107 | 
  108 |       report[vp.name] = {
  109 |         normal: normalMetrics,
  110 |         reduced: reducedMetrics,
  111 |       };
  112 | 
  113 |       // Remet en mode normal pour les captures standard
  114 |       await reduceBtn.click();
  115 |       await page.evaluate(() => window.scrollTo(0, 0));
  116 |       await page.waitForTimeout(100);
  117 | 
  118 |       if (vp.name === "390") {
  119 |         expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(5100);
  120 |         expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(5100);
  121 |         await page.screenshot({
  122 |           path: path.join(COMPACT_DIR, "after-home-390-fold.png"),
  123 |           fullPage: false,
  124 |         });
  125 |         await page.screenshot({
  126 |           path: path.join(COMPACT_DIR, "after-home-390-full.png"),
  127 |           fullPage: true,
  128 |         });
  129 |       } else {
  130 |         expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(5400);
  131 |         expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(5400);
  132 |       }
  133 |     }
  134 | 
  135 |     await page.setViewportSize({ width: 1440, height: 900 });
  136 |     await page.goto("/", { waitUntil: "domcontentloaded" });
  137 |     await page.evaluate(() => document.fonts.ready);
  138 |     await page.waitForTimeout(150);
  139 | 
  140 |     const desktopMetrics = await page.evaluate(() => ({
  141 |       footerHeight: Math.round(
  142 |         document.querySelector("footer")?.getBoundingClientRect().height ?? 0
  143 |       ),
  144 |       scrollHeight: document.documentElement.scrollHeight,
  145 |       faqOnHome: document.querySelector("#faq") !== null,
  146 |     }));
  147 |     expect(desktopMetrics.faqOnHome).toBe(false);
  148 |     expect(desktopMetrics.footerHeight).toBeLessThanOrEqual(220);
  149 | 
  150 |     report.desktop1440 = desktopMetrics;
  151 |     await page.screenshot({
  152 |       path: path.join(COMPACT_DIR, "after-home-1440-top.png"),
  153 |       fullPage: false,
  154 |     });
  155 | 
  156 |     fs.writeFileSync(
  157 |       path.join(COMPACT_DIR, "after-heights.json"),
  158 |       JSON.stringify(report, null, 2)
  159 |     );
  160 |   });
  161 | 
  162 |   test("Hero, référents visibles (>= 13 px), non-duplication Domaines/Récompenses, HTML SSR complet, /faq autonome et sitemap", async ({
  163 |     page,
  164 |     request,
  165 |     browserName,
  166 |   }) => {
  167 |     test.skip(browserName !== "chromium", "Audit Hero, SSR & /faq sous Chromium");
  168 |     ensureDir(HERO_AUDIT_DIR);
  169 | 
  170 |     const ssrRes = await request.get("/");
  171 |     expect(ssrRes.status()).toBe(200);
  172 |     const ssrHtml = await ssrRes.text();
  173 | 
  174 |     for (const needle of [
  175 |       "Dr Mebounou Crescent",
  176 |       "Dr Chabi Taba Wahabou Kassim",
  177 |       "Comprendre le vrai problème",
  178 |       "Confronter à de vrais utilisateurs",
  179 |       "Suivi concret par des entrepreneurs béninois",
  180 |       "Conformité et accès à l'information juridique",
  181 |       "Bootcamp et Fellow : deux engagements distincts.",
  182 |     ]) {
  183 |       expect(ssrHtml, `Texte absent du HTML SSR accueil: ${needle}`).toContain(needle);
  184 |     }
  185 | 
  186 |     expect(ssrHtml).not.toContain('id="faq"');
  187 | 
```