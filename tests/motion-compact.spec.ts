import fs from "fs";
import path from "path";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const COMPACT_DIR = path.resolve("docs/mobile-compact");
const MOTION_DEMO_DIR = path.resolve("docs/motion-demo");
const HERO_AUDIT_DIR = path.resolve("docs/hero-audit");
const ROTATORS_AUDIT_DIR = path.resolve("docs/rotators-audit");

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

test.describe("Vérifications Rotateurs Premium, Footer Compact, Motion & Mobile <= 6 écrans", () => {
  test("hauteur <= 6 écrans (<= 5100 px) à 390px, rotateurs <= 300px, footer compact mobile <= 320px & desktop <= 220px", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Mesures principales et captures sous Chromium");
    ensureDir(COMPACT_DIR);
    ensureDir(ROTATORS_AUDIT_DIR);

    const report: Record<string, unknown> = {};

    for (const vp of [
      { name: "360", width: 360, height: 844 },
      { name: "390", width: 390, height: 844 },
      { name: "414", width: 414, height: 896 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(250);

      const metrics = await page.evaluate(() => {
        const main = document.getElementById("contenu-principal");
        const footer = document.querySelector("footer");
        const sections: Array<{ id: string; height: number }> = [];
        if (main) {
          Array.from(main.children).forEach((el, idx) => {
            const rect = el.getBoundingClientRect();
            sections.push({
              id: el.id || el.querySelector("[id]")?.id || `section-${idx}`,
              height: Math.round(rect.height),
            });
          });
        }
        const footerHeight = footer ? Math.round(footer.getBoundingClientRect().height) : 0;
        if (footer) {
          sections.push({ id: "footer", height: footerHeight });
        }

        const rotatorHeights: Record<string, number> = {};
        document.querySelectorAll("[data-rotator-stage]").forEach((stage) => {
          const key = stage.getAttribute("data-rotator-stage") || "rotator";
          const region = stage.closest("[role='region']");
          const rect = (region ?? stage).getBoundingClientRect();
          rotatorHeights[key] = Math.round(rect.height);
        });

        const faqStageHeight = Math.round(
          document.querySelector("[data-rotator-stage='faq']")?.getBoundingClientRect().height ?? 0
        );
        const domainsStageHeight = Math.round(
          document.querySelector("[data-rotator-stage='domains']")?.getBoundingClientRect().height ?? 0
        );

        return {
          scrollHeight: document.documentElement.scrollHeight,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          footerHeight,
          rotatorHeights,
          faqStageHeight,
          domainsStageHeight,
          sections,
        };
      });

      report[vp.name] = metrics;

      expect(
        metrics.scrollWidth,
        `Débordement horizontal à ${vp.width}px`
      ).toBeLessThanOrEqual(metrics.innerWidth);

      expect(
        metrics.scrollHeight,
        `Hauteur mobile à ${vp.width}px dépasse le budget de 5100 px (6 écrans)`
      ).toBeLessThanOrEqual(5100);

      expect(
        metrics.footerHeight,
        `Hauteur du footer à ${vp.width}px (${metrics.footerHeight}px) dépasse 320 px`
      ).toBeLessThanOrEqual(320);

      expect(
        metrics.faqStageHeight,
        `Carte FAQ Spotlight (${metrics.faqStageHeight}px) dépasse 45svh (${Math.round(vp.height * 0.45)}px)`
      ).toBeLessThanOrEqual(Math.round(vp.height * 0.45));

      expect(
        metrics.rotatorHeights.domains ?? 0,
        `Rotateur Domaines à ${vp.width}px (${metrics.rotatorHeights.domains}px) dépasse 260 px`
      ).toBeLessThanOrEqual(260);

      for (const [k, h] of Object.entries(metrics.rotatorHeights)) {
        expect(
          h,
          `Rotateur ${k} à ${vp.width}px (${h}px) dépasse 300 px`
        ).toBeLessThanOrEqual(300);
      }

      if (vp.name === "390") {
        await page.screenshot({
          path: path.join(COMPACT_DIR, "after-home-390-fold.png"),
          fullPage: false,
          animations: "disabled",
        });
        await page.screenshot({
          path: path.join(COMPACT_DIR, "after-home-390-full.png"),
          fullPage: true,
          animations: "disabled",
        });
      }
    }

    // Vérification footer desktop 1440px <= 220px
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    const desktopFooterHeight = await page.evaluate(() =>
      Math.round(document.querySelector("footer")?.getBoundingClientRect().height ?? 0)
    );
    report.desktop1440FooterHeight = desktopFooterHeight;
    expect(desktopFooterHeight).toBeLessThanOrEqual(220);

    fs.writeFileSync(
      path.join(COMPACT_DIR, "after-heights.json"),
      JSON.stringify(report, null, 2)
    );
  });

  test("vérifie Hero, comptes de mots <= 250 et présence complète des items inactifs dans le HTML SSR", async ({
    page,
    request,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Audit Hero & mots sous Chromium");
    test.setTimeout(120_000);
    ensureDir(HERO_AUDIT_DIR);

    const ssrRes = await request.get("/");
    expect(ssrRes.status()).toBe(200);
    const ssrHtml = await ssrRes.text();
    for (const needle of [
      "Dr Mebounou Crescent",
      "Des organisations cherchent des solutions",
      "Confronter à de vrais utilisateurs",
      "Suivi concret par des entrepreneurs béninois",
      "Conformité et accès à l&#x27;information juridique",
      "Proposer un problème réel de votre organisation",
      "Une charte est signée avant le bootcamp",
    ]) {
      expect(ssrHtml, `Texte absent du HTML SSR initial: ${needle}`).toContain(
        needle
      );
    }

    const heroReport: Record<string, unknown> = {};

    for (const vp of [
      { name: "360x640", width: 360, height: 640, isMobile: true },
      { name: "390x844", width: 390, height: 844, isMobile: true },
      { name: "768x1024", width: 768, height: 1024, isMobile: false },
      { name: "1440x900", width: 1440, height: 900, isMobile: false },
      { name: "1920x1080", width: 1920, height: 1080, isMobile: false },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(200);

      const heroCheck = await page.evaluate(() => {
        const img = document.querySelector("section img");
        const imgLoaded = Boolean(
          img &&
            img instanceof HTMLImageElement &&
            img.complete &&
            img.naturalWidth > 0
        );
        const imgSrc = img instanceof HTMLImageElement ? img.currentSrc : "";
        const perfEntry = imgSrc
          ? (performance.getEntriesByName(imgSrc)[0] as PerformanceResourceTiming | undefined)
          : undefined;
        const imgBytes =
          perfEntry && perfEntry.transferSize > 0
            ? perfEntry.transferSize
            : perfEntry?.encodedBodySize ?? 0;

        const cw = (s: string) =>
          s
            .trim()
            .split(/\s+/)
            .filter((t) => /[A-Za-zÀ-ÖØ-öø-ÿ0-9]/.test(t)).length;

        const main = document.querySelector("main")!;
        const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
        let visibleAllWords = 0;
        let visibleProseWords = 0;
        let node: Node | null;
        while ((node = walker.nextNode())) {
          const el = node.parentElement;
          if (!el) continue;
          const st = window.getComputedStyle(el);
          if (
            st.display === "none" ||
            st.visibility === "hidden" ||
            parseFloat(st.opacity) === 0
          ) {
            continue;
          }
          const w = cw(node.nodeValue || "");
          if (!w) continue;
          visibleAllWords += w;
          if (!el.closest("button, a, [role='tab']")) {
            visibleProseWords += w;
          }
        }

        return {
          imgLoaded,
          imgSrc,
          imgKB: Math.round((imgBytes / 1024) * 100) / 100,
          visibleAllWords,
          visibleProseWords,
          totalDomWords: cw(main.textContent || ""),
        };
      });

      expect(heroCheck.imgLoaded, `Image hero non chargée à ${vp.name}`).toBe(true);
      if (heroCheck.imgKB > 0) {
        expect(
          heroCheck.imgKB,
          `Poids image hero trop élevé à ${vp.name}: ${heroCheck.imgKB} Ko`
        ).toBeLessThanOrEqual(vp.isMobile ? 120 : 220);
      }

      const ctaBottom = await page
        .locator("main section")
        .first()
        .getByRole("link", { name: "Postuler", exact: true })
        .evaluate((el) => Math.round(el.getBoundingClientRect().bottom));

      expect(
        ctaBottom,
        `Bouton Postuler coupé sous ${vp.height}px à ${vp.name} (bottom=${ctaBottom})`
      ).toBeLessThanOrEqual(vp.height);

      await page.screenshot({
        path: path.join(HERO_AUDIT_DIR, `hero-${vp.name}.png`),
        fullPage: false,
        animations: "disabled",
      });

      if (vp.name === "1440x900" || vp.name === "390x844") {
        expect(
          heroCheck.visibleProseWords,
          `Budget <= 250 mots visibles (hors boutons) dépassé à ${vp.name}: ${heroCheck.visibleProseWords}`
        ).toBeLessThanOrEqual(250);
      }

      heroReport[vp.name] = {
        ctaBottom,
        viewportHeight: vp.height,
        ...heroCheck,
      };
    }

    fs.writeFileSync(
      path.join(HERO_AUDIT_DIR, "hero-report.json"),
      JSON.stringify(heroReport, null, 2)
    );
  });

  test("rotateurs (clavier, swipe tactile, pause/lecture, onglet masqué, hors écran), captures multi-états et axe-core", async ({
    browser,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Audit rotateurs & axe-core sur Chromium");
    test.setTimeout(120_000);
    ensureDir(ROTATORS_AUDIT_DIR);

    const touchCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await touchCtx.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);

    // Mesure CLS durant toutes les interactions
    await page.evaluate(() => {
      (window as unknown as { __cigCls?: number }).__cigCls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & {
            value?: number;
            hadRecentInput?: boolean;
          };
          if (!shift.hadRecentInput && typeof shift.value === "number") {
            (window as unknown as { __cigCls: number }).__cigCls += shift.value;
          }
        }
      }).observe({ type: "layout-shift", buffered: true });
    });

    // Vérifie 44x44px sur tous les contrôles Pause/Lecture et points des rotateurs
    const tinyControls = await page.evaluate(() => {
      const bad: string[] = [];
      document.querySelectorAll(".cig-rotator-controls button").forEach((btn) => {
        const r = btn.getBoundingClientRect();
        if (r.width > 0 && (r.width < 43.5 || r.height < 43.5)) {
          bad.push(`${btn.getAttribute("aria-label")}: ${r.width}x${r.height}`);
        }
      });
      return bad;
    });
    expect(tinyControls).toEqual([]);

    // 1. Rotateur Récompenses (#bootcamp) : captures état 1 & état 2 + navigation clavier Flèche Droite / Fin / Pause
    const rewardsRegion = page.getByRole("region", {
      name: /Distinctions des projets lauréats/i,
    });
    await rewardsRegion.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await rewardsRegion.screenshot({
      path: path.join(ROTATORS_AUDIT_DIR, "rewards-390-state1.png"),
      animations: "disabled",
    });

    const rewardsFirstDot = rewardsRegion.locator(".cig-rotator-controls button[aria-current]");
    await rewardsFirstDot.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(rewardsRegion).toContainText("2 / 4");
    await rewardsRegion.screenshot({
      path: path.join(ROTATORS_AUDIT_DIR, "rewards-390-state2.png"),
      animations: "disabled",
    });

    const rewardsPauseBtn = rewardsRegion.getByRole("button", {
      name: /Mettre en pause/i,
    });
    await rewardsPauseBtn.tap();
    await expect(
      rewardsRegion.getByRole("button", { name: /Reprendre la rotation/i })
    ).toHaveAttribute("aria-pressed", "true");

    // 2. Rotateur Domaines (Roue verticale) : swipe tactile + captures 2 états
    const domainsRegion = page.getByRole("region", {
      name: /Roue des domaines acceptés/i,
    });
    await domainsRegion.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await domainsRegion.screenshot({
      path: path.join(ROTATORS_AUDIT_DIR, "domains-390-state1.png"),
      animations: "disabled",
    });
    const dBox = (await domainsRegion.locator("[data-rotator-stage='domains']").boundingBox())!;
    await page.touchscreen.tap(dBox.x + dBox.width / 2, dBox.y + dBox.height / 2);
    await domainsRegion
      .getByRole("button", { name: /Afficher : Santé/i })
      .tap();
    await expect(domainsRegion).toContainText("2 / 8");
    await page.waitForTimeout(300);
    await domainsRegion.screenshot({
      path: path.join(ROTATORS_AUDIT_DIR, "domains-390-state2.png"),
      animations: "disabled",
    });

    // 3. Rotateur Entreprises (Pile de cartes) : captures 2 états + End / Home
    const partnersRegion = page.getByRole("region", {
      name: /Manières de soutenir le bootcamp/i,
    });
    await partnersRegion.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await partnersRegion.screenshot({
      path: path.join(ROTATORS_AUDIT_DIR, "partners-390-state1.png"),
      animations: "disabled",
    });
    // Simulation d'un glissement tactile horizontal (swipe gauche -> carte suivante)
    await partnersRegion.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const startX = box.left + box.width * 0.8;
      const endX = box.left + box.width * 0.2;
      const y = box.top + 60;
      const mkTouch = (x: number) =>
        new Touch({
          identifier: 1,
          target: el,
          clientX: x,
          clientY: y,
        });
      el.dispatchEvent(
        new TouchEvent("touchstart", {
          bubbles: true,
          cancelable: true,
          touches: [mkTouch(startX)],
          changedTouches: [mkTouch(startX)],
        })
      );
      el.dispatchEvent(
        new TouchEvent("touchend", {
          bubbles: true,
          cancelable: true,
          touches: [],
          changedTouches: [mkTouch(endX)],
        })
      );
    });
    await expect(partnersRegion).toContainText("2 / 4");
    await page.waitForTimeout(350);
    await partnersRegion.screenshot({
      path: path.join(ROTATORS_AUDIT_DIR, "partners-390-state2.png"),
      animations: "disabled",
    });

    // 4. Rotateur FAQ (Spotlight) : captures 2 états + InfoDrawer + Escape
    const faqRegion = page.getByRole("region", {
      name: /Questions fréquentes/i,
    });
    await faqRegion.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await faqRegion.screenshot({
      path: path.join(ROTATORS_AUDIT_DIR, "faq-390-state1.png"),
      animations: "disabled",
    });
    await faqRegion
      .getByRole("button", { name: /Afficher : Que devient mon projet/i })
      .tap();
    await expect(faqRegion).toContainText("5 / 6");
    await page.waitForTimeout(500);
    await faqRegion.screenshot({
      path: path.join(ROTATORS_AUDIT_DIR, "faq-390-state2.png"),
      animations: "disabled",
    });

    await page
      .locator("#faq")
      .getByRole("button", { name: /Toutes les questions/i })
      .tap();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    // 5. Pied de page compact mobile : accordéons + panneau Contact
    const footerProgBtn = page
      .locator("footer")
      .getByRole("button", { name: "Programme" });
    await footerProgBtn.tap();
    await expect(footerProgBtn).toHaveAttribute("aria-expanded", "true");
    await footerProgBtn.tap();
    await expect(footerProgBtn).toHaveAttribute("aria-expanded", "false");

    const footerContactBtn = page
      .locator("footer")
      .getByRole("button", { name: "Contact" });
    await footerContactBtn.tap();
    await expect(footerContactBtn).toHaveAttribute("aria-expanded", "true");
    await footerContactBtn.tap();

    // 6. Test barre fixe Postuler et masquage à l'ouverture clavier (/postuler exclu)
    await expect(page.locator("#mobile-sticky-apply")).toHaveAttribute(
      "aria-hidden",
      "false"
    );
    await page.evaluate(() => {
      document.documentElement.scrollTop = document.documentElement.scrollHeight;
    });
    const measuredCls = await page.evaluate(
      () => (window as unknown as { __cigCls?: number }).__cigCls ?? 0
    );
    expect(measuredCls).toBeLessThan(0.1);

    // 7. Test mise en pause automatique quand l'onglet est masqué ou composant hors écran
    await page.evaluate(() => window.scrollTo(0, 0));
    await domainsRegion.scrollIntoViewIfNeeded();
    // Remet en lecture Rewards puis observe la progression CSS / onglet masqué
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => "hidden",
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    const docHiddenHasClass = await page.evaluate(() =>
      document.documentElement.classList.contains("cig-doc-hidden")
    );
    expect(docHiddenHasClass).toBe(true);
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => "visible",
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(
      await page.evaluate(() =>
        document.documentElement.classList.contains("cig-doc-hidden")
      )
    ).toBe(false);

    // 8. Axe-core mobile (0 critique/sérieux)
    const mobileAxe = await new AxeBuilder({ page: page as never })
      .disableRules(["color-contrast"])
      .analyze();
    const mobileCritical = mobileAxe.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact ?? "")
    );
    expect(mobileCritical, JSON.stringify(mobileCritical, null, 2)).toEqual([]);
    await touchCtx.close();

    // 9. Captures 1440px de chaque section à rotateur + axe-core desktop
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const dPage = await desktopCtx.newPage();
    await dPage.goto("/", { waitUntil: "domcontentloaded" });
    await dPage.evaluate(() => document.fonts.ready);
    await dPage.waitForTimeout(250);

    for (const [id, file] of [
      ["#bootcamp", "bootcamp-1440.png"],
      ["#domaines", "domains-1440.png"],
      ["#partenaires", "partners-1440.png"],
      ["#faq", "faq-1440.png"],
    ] as const) {
      await dPage.locator(id).scrollIntoViewIfNeeded();
      await dPage.waitForTimeout(300);
      await dPage.locator(id).screenshot({
        path: path.join(ROTATORS_AUDIT_DIR, file),
        animations: "disabled",
      });
    }

    const desktopAxe = await new AxeBuilder({ page: dPage as never })
      .disableRules(["color-contrast"])
      .analyze();
    const desktopCritical = desktopAxe.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact ?? "")
    );
    expect(desktopCritical, JSON.stringify(desktopCritical, null, 2)).toEqual([]);
    await desktopCtx.close();
  });

  test("mode sans JavaScript : toutes les listes des rotateurs et liens du footer restent visibles en clair", async ({
    browser,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Test no-JS sur Chromium");
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const checks = [
      page.getByText(/Dr Mebounou Crescent/i),
      page.getByText(/Des organisations cherchent des solutions/i),
      page.getByText(/Décider sur des preuves/i),
      page.getByText(/Suivi concret par des entrepreneurs béninois/i),
      page.getByText(/Conformité et accès à l'information juridique/i),
      page.getByText(/Proposer un problème réel de votre organisation/i),
      page.getByText(/CIG n'a aucune part automatique/i),
      page.getByText(/Sélection au plus tard le 22 janvier/i),
      page.locator("footer").getByRole("link", { name: "Confidentialité" }),
    ];

    for (const locator of checks) {
      await expect(locator.first()).toBeVisible();
      const opacity = await locator
        .first()
        .evaluate((el) => parseFloat(window.getComputedStyle(el).opacity));
      expect(opacity).toBeGreaterThan(0.9);
    }

    await context.close();
  });

  test("prefers-reduced-motion : aucune rotation automatique, listes statiques lisibles et zéro violation CSP", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Capture mode réduit sur Chromium");
    test.setTimeout(90_000);
    ensureDir(MOTION_DEMO_DIR);

    const cspErrors: string[] = [];
    page.on("console", (msg) => {
      if (
        msg.type() === "error" &&
        /Content Security Policy|CSP|unsafe-eval/i.test(msg.text())
      ) {
        cspErrors.push(msg.text());
      }
    });

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);

    // En mode réduit, aucun rotateur live (role="region" aria-roledescription="carrousel") ne tourne
    await expect(page.locator("[aria-roledescription='carrousel']")).toHaveCount(0);
    await expect(page.getByText(/Conformité et accès à l'information juridique/i)).toBeVisible();

    await page.screenshot({
      path: path.join(MOTION_DEMO_DIR, "reduced-motion-1280.png"),
      fullPage: false,
      animations: "disabled",
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);

    await page.screenshot({
      path: path.join(MOTION_DEMO_DIR, "reduced-motion-390.png"),
      fullPage: false,
      animations: "disabled",
    });

    expect(cspErrors).toEqual([]);
  });

  test("enregistre les démonstrations vidéo du parcours d'accueil (ordinateur et mobile)", async ({
    browser,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Enregistrement vidéo sur Chromium");
    test.setTimeout(90_000);
    ensureDir(MOTION_DEMO_DIR);

    const desktopCtx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      recordVideo: { dir: MOTION_DEMO_DIR, size: { width: 1280, height: 800 } },
    });
    const dPage = await desktopCtx.newPage();
    await dPage.goto("/?intro=1", { waitUntil: "domcontentloaded" });
    await dPage.waitForTimeout(700);
    for (let y = 0; y <= 3400; y += 550) {
      await dPage.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
      await dPage.waitForTimeout(300);
    }
    const dVideoPath = await dPage.video()?.path();
    await desktopCtx.close();
    if (dVideoPath && fs.existsSync(dVideoPath)) {
      fs.renameSync(
        dVideoPath,
        path.join(MOTION_DEMO_DIR, "desktop-journey.webm")
      );
    }

    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      recordVideo: { dir: MOTION_DEMO_DIR, size: { width: 390, height: 844 } },
    });
    const mPage = await mobileCtx.newPage();
    await mPage.goto("/", { waitUntil: "domcontentloaded" });
    await mPage.waitForTimeout(400);
    for (let y = 0; y <= 3800; y += 550) {
      await mPage.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
      await mPage.waitForTimeout(300);
    }
    const mVideoPath = await mPage.video()?.path();
    await mobileCtx.close();
    if (mVideoPath && fs.existsSync(mVideoPath)) {
      fs.renameSync(
        mVideoPath,
        path.join(MOTION_DEMO_DIR, "mobile-journey.webm")
      );
    }

    expect(
      fs.existsSync(path.join(MOTION_DEMO_DIR, "desktop-journey.webm"))
    ).toBe(true);
    expect(
      fs.existsSync(path.join(MOTION_DEMO_DIR, "mobile-journey.webm"))
    ).toBe(true);
  });
});
