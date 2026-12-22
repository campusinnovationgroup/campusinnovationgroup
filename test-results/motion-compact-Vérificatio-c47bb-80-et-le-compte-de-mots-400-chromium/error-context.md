# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: motion-compact.spec.ts >> Vérifications Motion, Image Hero & Pages courtes sur mobile >> vérifie le hero (image, CTA visible sans défilement à 360x640..1920x1080) et le compte de mots <= 400
- Location: tests\motion-compact.spec.ts:100:3

# Error details

```
Error: Nombre de mots de <main> trop élevé (433)

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 400
Received:    433
```

# Page snapshot

```yaml
- generic [active] [ref=f3e1]:
  - generic [ref=f3e2]:
    - banner [ref=f3e3]:
      - link "Aller au contenu principal" [ref=f3e4] [cursor=pointer]:
        - /url: "#contenu-principal"
      - generic [ref=f3e5]:
        - link "Campus Innovation Group — Retour à l'accueil" [ref=f3e6] [cursor=pointer]:
          - /url: ""
          - generic [ref=f3e7]: CAMPUS INNOVATION GROUP
        - navigation "Navigation principale" [ref=f3e13]:
          - link "Le programme" [ref=f3e14] [cursor=pointer]:
            - /url: "#programme"
          - link "Le bootcamp" [ref=f3e15] [cursor=pointer]:
            - /url: "#bootcamp"
          - link "Domaines" [ref=f3e16] [cursor=pointer]:
            - /url: "#domaines"
          - link "Fellows" [ref=f3e17] [cursor=pointer]:
            - /url: "#fellows"
          - link "Partenaires" [ref=f3e18] [cursor=pointer]:
            - /url: "#partenaires"
          - link "FAQ" [ref=f3e19] [cursor=pointer]:
            - /url: "#faq"
        - link "Postuler" [ref=f3e22] [cursor=pointer]:
          - /url: postuler
    - main [ref=f3e23]:
      - generic [ref=f3e25]:
        - generic [ref=f3e26]:
          - img "Des étudiants et mentors de Campus Innovation Group travaillent ensemble autour d'un ordinateur portable." [ref=f3e28]
          - generic: Image d'illustration
        - generic [ref=f3e30]:
          - paragraph [ref=f3e31]: ENEAM · PHASE PILOTE
          - heading "Vos idées méritent de devenir des projets." [level=1] [ref=f3e32]:
            - generic [ref=f3e33]: Vos
            - generic [ref=f3e35]: idées
            - generic [ref=f3e37]: méritent
            - generic [ref=f3e39]: de
            - generic [ref=f3e41]: devenir
            - generic [ref=f3e43]: des
            - generic [ref=f3e45]: projets.
          - paragraph [ref=f3e47]: 3 jours. De vrais problèmes. Des mentors. Du 28 au 30 janvier 2027.
          - generic [ref=f3e48]:
            - link "Postuler" [ref=f3e49] [cursor=pointer]:
              - /url: postuler
            - link "Découvrir le programme" [ref=f3e53] [cursor=pointer]:
              - /url: "#programme"
          - generic [ref=f3e55]:
            - generic [ref=f3e56]:
              - text: Bootcamp dans
              - strong [ref=f3e57]:
                - generic [ref=f3e58]: "36"
                - text: j
                - generic [ref=f3e60]: "21"
                - text: h
            - generic [aria-hidden] [ref=f3e62]: ·
            - paragraph [ref=f3e63]: Candidatures jusqu'au 20 janvier
      - generic [ref=f3e66]:
        - paragraph [ref=f3e71]: Avec l'accord de la Direction de l'ENEAM
        - generic [aria-hidden] [ref=f3e72]: ·
        - paragraph [ref=f3e76]: "Référents académiques : Dr Mebounou Crescent · Dr Chabi Taba Wahabou Kassim"
      - generic [ref=f3e79]:
        - generic [ref=f3e80]:
          - paragraph [ref=f3e81]: Le constat
          - heading "Des talents d'un côté. Des problèmes de l'autre." [level=2] [ref=f3e82]
        - region "Les trois constats" [ref=f3e84]:
          - generic [ref=f3e85]:
            - group "Université et problèmes réels" [ref=f3e86]:
              - article [ref=f3e87]:
                - paragraph [ref=f3e94]: Des étudiants brillants, rarement face à de vrais problèmes.
            - group "Université et organisations" [ref=f3e95]:
              - article [ref=f3e96]:
                - paragraph [ref=f3e104]: Des organisations qui cherchent des solutions, sans porte d'entrée.
            - group "Projet et déploiement" [ref=f3e105]:
              - article [ref=f3e106]:
                - paragraph [ref=f3e113]: Des projets qui s'arrêtent à la soutenance.
        - paragraph [ref=f3e115]:
          - text: « Les idées ne manquent pas.
          - generic [ref=f3e116]: Il manque le chemin
          - text: pour les réaliser. »
      - generic [ref=f3e118]:
        - generic [ref=f3e119]:
          - paragraph [ref=f3e120]: Notre réponse
          - heading "Un chemin clair, de l'idée au projet." [level=2] [ref=f3e121]
          - paragraph [ref=f3e122]: Un pilote d'un semestre à l'ENEAM, puis d'autres écoles.
        - list [ref=f3e126]:
          - listitem [ref=f3e127]:
            - heading [level=3]
            - generic [ref=f3e128]:
              - generic [ref=f3e129]: "01"
              - generic [ref=f3e134]: Explorer
            - paragraph [ref=f3e137]: Comprendre le vrai problème.
          - listitem [ref=f3e138]:
            - heading [level=3]
            - generic [ref=f3e139]:
              - generic [ref=f3e140]: "02"
              - generic [ref=f3e146]: Construire
            - paragraph [ref=f3e149]: Former l'équipe, créer une première solution.
          - listitem [ref=f3e150]:
            - heading [level=3]
            - generic [ref=f3e151]:
              - generic [ref=f3e152]: "03"
              - generic [ref=f3e156]: Tester
            - paragraph [ref=f3e159]: Confronter la solution à de vrais utilisateurs.
          - listitem [ref=f3e160]:
            - heading [level=3]
            - generic [ref=f3e161]:
              - generic [ref=f3e162]: "04"
              - generic [ref=f3e167]: Valider
            - paragraph [ref=f3e170]: Décider sur des preuves.
          - listitem [ref=f3e171]:
            - heading [level=3]
            - generic [ref=f3e172]:
              - generic [ref=f3e173]: "05"
              - generic [ref=f3e180]: Déployer
            - paragraph [ref=f3e183]: Passer sur le terrain.
          - listitem [ref=f3e184]:
            - heading [level=3]
            - generic [ref=f3e185]:
              - generic [ref=f3e186]: "06"
              - generic [ref=f3e191]: Lancer
            - paragraph [ref=f3e194]: Créer l'entreprise si le potentiel est là.
        - generic [ref=f3e195]:
          - paragraph [ref=f3e196]: Un problème réel d'abord. Pas un concours d'idées.
          - link "Voir le détail" [ref=f3e197] [cursor=pointer]:
            - /url: programme
      - generic [ref=f3e202]:
        - generic [ref=f3e203]:
          - paragraph [ref=f3e204]: Le bootcamp
          - heading "3 jours pour passer à l'action." [level=2] [ref=f3e205]:
            - generic [ref=f3e206]: "3"
            - text: jours pour passer à l'action.
        - generic [ref=f3e209]:
          - generic [ref=f3e212]:
            - generic [ref=f3e213]: Jeudi
            - heading "Comprendre" [level=3] [ref=f3e218]
            - list [ref=f3e219]:
              - listitem [ref=f3e220]:
                - generic [ref=f3e222]: Choisir un vrai problème
              - listitem [ref=f3e223]:
                - generic [ref=f3e225]: Former l'équipe
              - listitem [ref=f3e226]:
                - generic [ref=f3e228]: Écouter des entrepreneurs
          - generic [ref=f3e231]:
            - generic [ref=f3e232]: Vendredi
            - heading "Construire" [level=3] [ref=f3e238]
            - list [ref=f3e239]:
              - listitem [ref=f3e240]:
                - generic [ref=f3e242]: Concevoir la solution
              - listitem [ref=f3e243]:
                - generic [ref=f3e245]: Tester auprès d'utilisateurs
              - listitem [ref=f3e246]:
                - generic [ref=f3e248]: Être coaché par des mentors
          - generic [ref=f3e251]:
            - generic [ref=f3e252]: Samedi
            - heading "Convaincre" [level=3] [ref=f3e257]
            - list [ref=f3e258]:
              - listitem [ref=f3e259]:
                - generic [ref=f3e261]: Préparer le pitch
              - listitem [ref=f3e262]:
                - generic [ref=f3e264]: Passer devant le jury
              - listitem [ref=f3e265]:
                - generic [ref=f3e267]: Découvrir les projets lauréats
        - generic [ref=f3e269]:
          - generic [ref=f3e270]:
            - heading "3 projets mis à l'honneur" [level=3] [ref=f3e276]
            - link "Postuler" [ref=f3e277] [cursor=pointer]:
              - /url: postuler
          - generic [ref=f3e278]:
            - generic [ref=f3e283]:
              - paragraph [ref=f3e284]: Mentorat personnalisé
              - paragraph [ref=f3e285]: Suivi concret par des entrepreneurs et praticiens.
            - generic [ref=f3e290]:
              - paragraph [ref=f3e291]: Accès à la 2e édition
              - paragraph [ref=f3e292]: Passage vers l'ouverture aux autres écoles.
            - generic [ref=f3e297]:
              - paragraph [ref=f3e298]: Visibilité auprès des partenaires
              - paragraph [ref=f3e299]: Mise en avant des lauréats devant les organisations.
            - generic [ref=f3e304]:
              - paragraph [ref=f3e305]: "Autres récompenses : annoncées prochainement"
              - paragraph [ref=f3e306]: Détails annoncés prochainement.
      - generic [ref=f3e308]:
        - generic [ref=f3e309]:
          - paragraph [ref=f3e310]: Domaines
          - 'heading "Tous les domaines. Un seul critère : un vrai problème." [level=2] [ref=f3e311]'
        - generic [ref=f3e314]:
          - heading "Gestion et finance" [level=3] [ref=f3e318]
          - heading "Santé" [level=3] [ref=f3e328]
          - heading "Agriculture" [level=3] [ref=f3e338]
          - heading "Administration" [level=3] [ref=f3e348]
          - heading "Éducation" [level=3] [ref=f3e357]
          - heading "Droit" [level=3] [ref=f3e367]
          - heading "Énergie et environnement" [level=3] [ref=f3e378]
          - heading "Autres" [level=3] [ref=f3e388]
        - paragraph [ref=f3e397]: Pas besoin de coder.
      - generic [ref=f3e399]:
        - generic [ref=f3e400]:
          - paragraph [ref=f3e401]: Mentors
          - heading "Des entrepreneurs qui ont vécu le terrain." [level=2] [ref=f3e402]
          - list [ref=f3e403]:
            - listitem [ref=f3e404]: Des témoignages sans filtre.
            - listitem [ref=f3e405]: Des conseils concrets.
            - listitem [ref=f3e406]: Un réseau pour avancer.
        - paragraph [ref=f3e410]: Mentors annoncés prochainement.
      - generic [ref=f3e414]:
        - generic [ref=f3e415]:
          - generic [ref=f3e416]: CIG Innovation Fellows
          - heading "Ne participez pas seulement. Construisez." [level=2] [ref=f3e423]
          - list [ref=f3e424]:
            - listitem [ref=f3e425]:
              - generic [ref=f3e427]: Mobiliser les talents.
            - listitem [ref=f3e428]:
              - generic [ref=f3e430]: Organiser des activités.
            - listitem [ref=f3e431]:
              - generic [ref=f3e433]: Chercher des partenaires.
          - paragraph [ref=f3e434]: "Bootcamp et Fellow : deux engagements distincts. Choisissez l'un, l'autre, ou les deux."
        - link "Devenir Fellow" [ref=f3e478] [cursor=pointer]:
          - /url: postuler?profil=fellow
      - generic [ref=f3e483]:
        - generic [ref=f3e484]:
          - generic [ref=f3e485]:
            - paragraph [ref=f3e486]: Entreprises
            - 'heading "Entreprises : investissez dans la relève." [level=2] [ref=f3e487]'
          - link "Devenir partenaire" [ref=f3e488] [cursor=pointer]:
            - /url: partenaires
        - generic [ref=f3e492]:
          - generic [ref=f3e493]: Soutenir le bootcamp.
          - generic [ref=f3e501]: Offrir des lots ou des services.
          - generic [ref=f3e508]: Devenir mentor.
          - generic [ref=f3e515]: Proposer un problème réel.
      - generic [ref=f3e523]:
        - generic [ref=f3e524]:
          - paragraph [ref=f3e525]: FAQ
          - heading "Questions fréquentes." [level=2] [ref=f3e526]
        - generic [ref=f3e527]:
          - generic [ref=f3e528]:
            - heading [level=3] [ref=f3e529]:
              - button "Faut-il savoir coder ?" [expanded] [ref=f3e530] [cursor=pointer]:
                - generic [aria-hidden] [ref=f3e532]: +
            - paragraph [ref=f3e535]: "Non. Gestion, finance, santé, droit, agriculture : chaque filière a sa place."
          - heading [level=3] [ref=f3e537]:
            - button "Faut-il avoir une startup ?" [ref=f3e538] [cursor=pointer]:
              - generic [aria-hidden] [ref=f3e540]: +
          - heading [level=3] [ref=f3e542]:
            - button "Est-ce payant ?" [ref=f3e543] [cursor=pointer]:
              - generic [aria-hidden] [ref=f3e545]: +
          - heading [level=3] [ref=f3e547]:
            - button "Qui peut candidater ?" [ref=f3e548] [cursor=pointer]:
              - generic [aria-hidden] [ref=f3e550]: +
          - heading [level=3] [ref=f3e552]:
            - button "Que devient mon projet ?" [ref=f3e553] [cursor=pointer]:
              - generic [aria-hidden] [ref=f3e555]: +
          - heading [level=3] [ref=f3e557]:
            - button "Quand sont les résultats ?" [ref=f3e558] [cursor=pointer]:
              - generic [aria-hidden] [ref=f3e560]: +
      - generic [ref=f3e562]:
        - heading "Prêt à lancer votre projet ?" [level=2] [ref=f3e563]
        - link "Postuler" [ref=f3e564] [cursor=pointer]:
          - /url: postuler
    - contentinfo [ref=f3e568]:
      - generic [ref=f3e569]:
        - generic [ref=f3e570]:
          - generic [ref=f3e571]:
            - link "Campus Innovation Group — Accueil" [ref=f3e572] [cursor=pointer]:
              - /url: ""
              - generic [ref=f3e573]: CAMPUS INNOVATION GROUP
            - paragraph [ref=f3e579]: Initiative d'étudiants béninois pour l'innovation universitaire.
          - generic [ref=f3e580]:
            - generic [ref=f3e585]:
              - heading "Programme" [level=2] [ref=f3e586]
              - list [ref=f3e587]:
                - listitem [ref=f3e588]:
                  - link "Programme" [ref=f3e589] [cursor=pointer]:
                    - /url: programme
                - listitem [ref=f3e590]:
                  - link "Bootcamp" [ref=f3e591] [cursor=pointer]:
                    - /url: "#bootcamp"
                - listitem [ref=f3e592]:
                  - link "Domaines" [ref=f3e593] [cursor=pointer]:
                    - /url: "#domaines"
                - listitem [ref=f3e594]:
                  - link "FAQ" [ref=f3e595] [cursor=pointer]:
                    - /url: "#faq"
            - generic [ref=f3e600]:
              - heading "Participer" [level=2] [ref=f3e601]
              - list [ref=f3e602]:
                - listitem [ref=f3e603]:
                  - link "Postuler" [ref=f3e604] [cursor=pointer]:
                    - /url: postuler
                - listitem [ref=f3e605]:
                  - link "Fellows" [ref=f3e606] [cursor=pointer]:
                    - /url: postuler?profil=fellow
                - listitem [ref=f3e607]:
                  - link "Partenaires" [ref=f3e608] [cursor=pointer]:
                    - /url: partenaires
            - generic [ref=f3e613]:
              - heading "Légal" [level=2] [ref=f3e614]
              - list [ref=f3e615]:
                - listitem [ref=f3e616]:
                  - link "Mentions légales" [ref=f3e617] [cursor=pointer]:
                    - /url: mentions-legales
                - listitem [ref=f3e618]:
                  - link "Confidentialité" [ref=f3e619] [cursor=pointer]:
                    - /url: confidentialite
          - generic [ref=f3e620]:
            - heading "Contact" [level=2] [ref=f3e621]
            - list [ref=f3e622]:
              - listitem [ref=f3e623]:
                - link "campusinnovationgroup@gmail.com" [ref=f3e624] [cursor=pointer]:
                  - /url: mailto:campusinnovationgroup@gmail.com
              - listitem [ref=f3e629]:
                - link "WhatsApp étudiants (+229 01 56 72 22 57)" [ref=f3e630] [cursor=pointer]:
                  - /url: https://wa.me/2290156722257
              - listitem [ref=f3e634]:
                - link "WhatsApp entreprises et partenaires (+229 01 61 13 50 08)" [ref=f3e635] [cursor=pointer]:
                  - /url: https://wa.me/2290161135008
        - generic [ref=f3e640]:
          - paragraph [ref=f3e641]: © 2026 Campus Innovation Group (CIG) — Projet d'innovation universitaire en phase pilote (constitution juridique en cours).
          - button "Réduire les animations" [ref=f3e643] [cursor=pointer]
  - alert [ref=f3e648]
```

# Test source

```ts
  59  |           sections,
  60  |         };
  61  |       });
  62  | 
  63  |       report[vp.name] = metrics;
  64  | 
  65  |       expect(
  66  |         metrics.scrollWidth,
  67  |         `Débordement horizontal à ${vp.width}px`
  68  |       ).toBeLessThanOrEqual(metrics.innerWidth);
  69  | 
  70  |       expect(
  71  |         metrics.scrollHeight,
  72  |         `Hauteur mobile à ${vp.width}px dépasse le budget de 5900 px`
  73  |       ).toBeLessThanOrEqual(5900);
  74  | 
  75  |       for (const sec of metrics.sections) {
  76  |         expect(
  77  |           sec.height,
  78  |           `Section ${sec.id} à ${vp.width}px (${sec.height}px) dépasse 1,5 écran`
  79  |         ).toBeLessThanOrEqual(1266);
  80  |       }
  81  | 
  82  |       if (vp.name === "390") {
  83  |         await page.screenshot({
  84  |           path: path.join(COMPACT_DIR, "after-home-390-fold.png"),
  85  |           fullPage: false,
  86  |         });
  87  |         await page.screenshot({
  88  |           path: path.join(COMPACT_DIR, "after-home-390-full.png"),
  89  |           fullPage: true,
  90  |         });
  91  |       }
  92  |     }
  93  | 
  94  |     fs.writeFileSync(
  95  |       path.join(COMPACT_DIR, "after-heights.json"),
  96  |       JSON.stringify(report, null, 2)
  97  |     );
  98  |   });
  99  | 
  100 |   test("vérifie le hero (image, CTA visible sans défilement à 360x640..1920x1080) et le compte de mots <= 400", async ({
  101 |     page,
  102 |     browserName,
  103 |   }) => {
  104 |     test.skip(browserName !== "chromium", "Audit Hero & captures multi-formats sous Chromium");
  105 |     ensureDir(HERO_AUDIT_DIR);
  106 | 
  107 |     for (const vp of [
  108 |       { name: "360x640", width: 360, height: 640 },
  109 |       { name: "390x844", width: 390, height: 844 },
  110 |       { name: "768x1024", width: 768, height: 1024 },
  111 |       { name: "1440x900", width: 1440, height: 900 },
  112 |       { name: "1920x1080", width: 1920, height: 1080 },
  113 |     ]) {
  114 |       await page.setViewportSize({ width: vp.width, height: vp.height });
  115 |       await page.goto("/", { waitUntil: "load" });
  116 |       await page.evaluate(() => document.fonts.ready);
  117 |       await page.waitForTimeout(250);
  118 | 
  119 |       const heroImgLoaded = await page.evaluate(() => {
  120 |         const img = document.querySelector("section img");
  121 |         return Boolean(
  122 |           img &&
  123 |             img instanceof HTMLImageElement &&
  124 |             img.complete &&
  125 |             img.naturalWidth > 0
  126 |         );
  127 |       });
  128 |       expect(heroImgLoaded, `Image hero non chargée à ${vp.name}`).toBe(true);
  129 | 
  130 |       const ctaBottom = await page
  131 |         .locator("main section")
  132 |         .first()
  133 |         .getByRole("link", { name: "Postuler", exact: true })
  134 |         .evaluate((el) => Math.round(el.getBoundingClientRect().bottom));
  135 | 
  136 |       expect(
  137 |         ctaBottom,
  138 |         `Bouton Postuler coupé sous ${vp.height}px à ${vp.name} (bottom=${ctaBottom})`
  139 |       ).toBeLessThanOrEqual(vp.height);
  140 | 
  141 |       await page.screenshot({
  142 |         path: path.join(HERO_AUDIT_DIR, `hero-${vp.name}.png`),
  143 |         fullPage: false,
  144 |       });
  145 | 
  146 |       if (vp.name === "1440x900" || vp.name === "390x844") {
  147 |         const wordCheck = await page.evaluate(() => {
  148 |           const cw = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
  149 |           const mainText = document.querySelector("main")?.innerText || "";
  150 |           const bodyText = document.body.innerText || "";
  151 |           return {
  152 |             mainWords: cw(mainText),
  153 |             bodyWords: cw(bodyText),
  154 |           };
  155 |         });
  156 |         expect(
  157 |           wordCheck.mainWords,
  158 |           `Nombre de mots de <main> trop élevé (${wordCheck.mainWords})`
> 159 |         ).toBeLessThanOrEqual(400);
      |           ^ Error: Nombre de mots de <main> trop élevé (433)
  160 |       }
  161 |     }
  162 |   });
  163 | 
  164 |   test("interactions clavier/tactiles, aria-expanded, 6 FAQ, ancres (#bootcamp, #domaines, #faq), CLS et audit axe-core", async ({
  165 |     page,
  166 |     browserName,
  167 |   }) => {
  168 |     test.skip(browserName !== "chromium", "Audit ARIA axe-core & CLS sur Chromium");
  169 |     test.setTimeout(90_000);
  170 | 
  171 |     await page.setViewportSize({ width: 390, height: 844 });
  172 |     await page.goto("/", { waitUntil: "domcontentloaded" });
  173 |     await page.evaluate(() => document.fonts.ready);
  174 |     await page.waitForTimeout(250);
  175 | 
  176 |     await page.evaluate(() => {
  177 |       (window as unknown as { __cigCls?: number }).__cigCls = 0;
  178 |       new PerformanceObserver((list) => {
  179 |         for (const entry of list.getEntries()) {
  180 |           const shift = entry as PerformanceEntry & {
  181 |             value?: number;
  182 |             hadRecentInput?: boolean;
  183 |           };
  184 |           if (!shift.hadRecentInput && typeof shift.value === "number") {
  185 |             (window as unknown as { __cigCls: number }).__cigCls += shift.value;
  186 |           }
  187 |         }
  188 |       }).observe({ type: "layout-shift", buffered: true });
  189 |     });
  190 | 
  191 |     // 1. Teste les référents dans TrustBanner (aria-expanded)
  192 |     const referentsBtn = page.getByRole("button", { name: /référents/i });
  193 |     await expect(referentsBtn).toHaveAttribute("aria-expanded", "false");
  194 |     await referentsBtn.click();
  195 |     await expect(referentsBtn).toHaveAttribute("aria-expanded", "true");
  196 |     await expect(page.getByText(/Dr Mebounou Crescent/i)).toBeVisible();
  197 | 
  198 |     // 2. Teste les onglets Jeudi / Vendredi / Samedi du bootcamp au clavier
  199 |     const vendrediTab = page.getByRole("tab", { name: "Vendredi" });
  200 |     await page.getByRole("tab", { name: "Jeudi" }).focus();
  201 |     await page.keyboard.press("ArrowRight");
  202 |     await expect(vendrediTab).toHaveAttribute("aria-selected", "true");
  203 |     await expect(page.getByText(/Concevoir la solution/i)).toBeVisible();
  204 | 
  205 |     // 3. Teste "Voir tous les domaines" + ouverture d'une puce de domaine
  206 |     const moreDomainsBtn = page
  207 |       .locator("#domaines")
  208 |       .locator("button[aria-controls]");
  209 |     await expect(moreDomainsBtn).toHaveAttribute("aria-expanded", "false");
  210 |     await moreDomainsBtn.click();
  211 |     await expect(moreDomainsBtn).toHaveAttribute("aria-expanded", "true");
  212 | 
  213 |     const santeBtn = page
  214 |       .locator("#domaines")
  215 |       .getByRole("button", { name: /Santé/i });
  216 |     await santeBtn.click();
  217 |     await expect(santeBtn).toHaveAttribute("aria-expanded", "true");
  218 | 
  219 |     // 4. Vérifie les 6 questions/réponses de la FAQ (toutes remplies et ouvrables)
  220 |     const faqButtons = page.locator("#faq button[aria-expanded]");
  221 |     await expect(faqButtons).toHaveCount(6);
  222 |     for (let i = 0; i < 6; i++) {
  223 |       const btn = faqButtons.nth(i);
  224 |       if ((await btn.getAttribute("aria-expanded")) !== "true") {
  225 |         await btn.click();
  226 |       }
  227 |       await expect(btn).toHaveAttribute("aria-expanded", "true");
  228 |       const controlsId = await btn.getAttribute("aria-controls");
  229 |       expect(controlsId).toBeTruthy();
  230 |       const answerText = (
  231 |         await page.locator(`#${controlsId}`).innerText()
  232 |       ).trim();
  233 |       expect(answerText.length).toBeGreaterThan(10);
  234 |     }
  235 | 
  236 |     // 5. Teste le bouton "Réduire les animations" dans le pied de page + persistance
  237 |     const reducedToggle = page.locator("footer button[aria-pressed]");
  238 |     await expect(reducedToggle).toHaveAttribute("aria-pressed", "false");
  239 |     await reducedToggle.click();
  240 |     await expect(reducedToggle).toHaveAttribute("aria-pressed", "true");
  241 |     const rootReducedAttr = await page.evaluate(
  242 |       () => document.documentElement.dataset.cigReduced
  243 |     );
  244 |     expect(rootReducedAttr).toBe("true");
  245 |     await reducedToggle.click();
  246 |     await expect(reducedToggle).toHaveAttribute("aria-pressed", "false");
  247 | 
  248 |     await page.waitForTimeout(350);
  249 |     const measuredCls = await page.evaluate(
  250 |       () => (window as unknown as { __cigCls?: number }).__cigCls ?? 0
  251 |     );
  252 |     expect(measuredCls).toBeLessThan(0.1);
  253 | 
  254 |     // 6. Audit accessibilité axe-core à 390px et 1280px (0 erreur critique/sérieuse)
  255 |     const mobileAxe = await new AxeBuilder({ page: page as never })
  256 |       .disableRules(["color-contrast"])
  257 |       .analyze();
  258 |     const mobileCritical = mobileAxe.violations.filter((v) =>
  259 |       ["critical", "serious"].includes(v.impact ?? "")
```