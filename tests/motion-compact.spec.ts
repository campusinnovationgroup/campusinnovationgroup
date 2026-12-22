import fs from "fs";
import path from "path";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const COMPACT_DIR = path.resolve("docs/mobile-compact");
const MOTION_DEMO_DIR = path.resolve("docs/motion-demo");
const HERO_AUDIT_DIR = path.resolve("docs/hero-audit");
const CONDENSE_AUDIT_DIR = path.resolve("docs/condense-audit");

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

test.describe("Vérifications Motion, Image Hero, Texte Condensé & Mobile Compact", () => {
  test("budget de hauteur <= 7 écrans (<= 5900 px) à 360, 390 et 414 px + captures /docs/mobile-compact/", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Mesures principales et captures sous Chromium");
    ensureDir(COMPACT_DIR);

    const report: Record<string, unknown> = {};

    for (const vp of [
      { name: "360", width: 360, height: 844 },
      { name: "390", width: 390, height: 844 },
      { name: "414", width: 414, height: 896 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(200);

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
        if (footer) {
          sections.push({
            id: "footer",
            height: Math.round(footer.getBoundingClientRect().height),
          });
        }
        return {
          scrollHeight: document.documentElement.scrollHeight,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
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
        `Hauteur mobile à ${vp.width}px dépasse le budget de 5900 px`
      ).toBeLessThanOrEqual(5900);

      for (const sec of metrics.sections) {
        expect(
          sec.height,
          `Section ${sec.id} à ${vp.width}px (${sec.height}px) dépasse 1,5 écran`
        ).toBeLessThanOrEqual(1266);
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

    fs.writeFileSync(
      path.join(COMPACT_DIR, "after-heights.json"),
      JSON.stringify(report, null, 2)
    );
  });

  test("vérifie le hero (image, CTA visible à 360x640..1920x1080), compte de mots <= 250 à l'ouverture et HTML SSR complet", async ({
    page,
    request,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Audit Hero & mots sous Chromium");
    test.setTimeout(120_000);
    ensureDir(HERO_AUDIT_DIR);

    // 1. Vérifie que le HTML initial SSR contient bien tout le texte (y compris détails repliés)
    const ssrRes = await request.get("/");
    expect(ssrRes.status()).toBe(200);
    const ssrHtml = await ssrRes.text();
    for (const needle of [
      "Dr Mebounou Crescent",
      "Des organisations cherchent des solutions",
      "Confronter à de vrais utilisateurs",
      "Cadrage des problématiques réelles",
      "Autres récompenses : annoncées prochainement",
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

        const main = document.querySelector("main");
        const visibleMainAllWords = cw(main?.innerText || "");

        const clone = main?.cloneNode(true) as HTMLElement | undefined;
        clone
          ?.querySelectorAll("button, a, [role='tab']")
          .forEach((el) => el.remove());
        const visibleProseWords = cw(clone?.innerText || "");

        return {
          imgLoaded,
          imgSrc,
          imgKB: Math.round((imgBytes / 1024) * 100) / 100,
          visibleMainAllWords,
          visibleProseWords,
          totalWordsAfterExpansionTextContent: cw(main?.textContent || ""),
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

  test("interactions clavier/tactiles (RevealCard, StoryText, KeywordStepper, TabPanel, InfoDrawer, FAQ), axe-core et captures fermé/ouvert 390px & 1440px", async ({
    browser,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Audit interactif & axe-core sur Chromium");
    test.setTimeout(120_000);
    ensureDir(CONDENSE_AUDIT_DIR);

    // Contexte tactile 390px pour prouver l'accès sans survol
    const touchCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await touchCtx.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);

    // Capture 390px état fermé
    await page.screenshot({
      path: path.join(CONDENSE_AUDIT_DIR, "home-closed-390.png"),
      fullPage: true,
      animations: "disabled",
    });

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

    // 1. TrustBanner référents académiques au tap
    const referentsBtn = page.getByRole("button", {
      name: /Référents académiques/i,
    });
    await expect(referentsBtn).toHaveAttribute("aria-expanded", "false");
    await referentsBtn.tap();
    await expect(referentsBtn).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText(/Dr Mebounou Crescent/i)).toBeVisible();

    // 2. StoryText (Le constat) : passe au constat suivant
    await page.getByRole("button", { name: "Constat suivant" }).tap();
    await expect(
      page.getByText(/Des organisations cherchent des solutions/i)
    ).toBeVisible();

    // 3. KeywordStepper (Notre réponse) : navigation clavier
    const testerTab = page.getByRole("tab", { name: "Tester" });
    await page.getByRole("tab", { name: "Explorer" }).focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(testerTab).toHaveAttribute("aria-selected", "true");
    await expect(
      page.getByText(/Confronter à de vrais utilisateurs/i)
    ).toBeVisible();

    // 4. Bootcamp TabPanel + RevealCard (1 ouverte à la fois) + InfoDrawer
    await page.getByRole("tab", { name: "Vendredi" }).tap();
    await expect(page.getByText(/Concevoir la solution/i)).toBeVisible();

    const mentoratBtn = page
      .locator("#bootcamp")
      .getByRole("button", { name: /Mentorat/i });
    const partenairesRewardBtn = page
      .locator("#bootcamp")
      .getByRole("button", { name: /Partenaires/i });
    await mentoratBtn.tap();
    await expect(mentoratBtn).toHaveAttribute("aria-expanded", "true");
    await partenairesRewardBtn.tap();
    await expect(partenairesRewardBtn).toHaveAttribute("aria-expanded", "true");
    await expect(mentoratBtn).toHaveAttribute("aria-expanded", "false");

    const drawerBtn = page
      .locator("#bootcamp")
      .getByRole("button", { name: /En savoir plus/i });
    await drawerBtn.tap();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    // 5. Domaines ShowMore + RevealCard
    const moreDomainsBtn = page
      .locator("#domaines")
      .getByRole("button", { name: /Voir tous les domaines/i });
    await moreDomainsBtn.tap();
    const santeBtn = page
      .locator("#domaines")
      .getByRole("button", { name: /Santé/i });
    await santeBtn.tap();
    await expect(santeBtn).toHaveAttribute("aria-expanded", "true");

    // 6. Fellows & Entreprises RevealCards
    await page
      .locator("#fellows")
      .getByRole("button", { name: /Mobiliser/i })
      .tap();
    await expect(
      page.getByText(/Mobiliser les talents sur les campus/i)
    ).toBeVisible();

    await page
      .locator("#partenaires")
      .getByRole("button", { name: /Soutenir/i })
      .tap();
    await expect(
      page.getByText(/Soutenir le bootcamp et les équipes étudiantes/i)
    ).toBeVisible();

    // 7. FAQ 6 questions accordéon exclusif
    const faqButtons = page.locator("#faq button[aria-expanded]");
    await expect(faqButtons).toHaveCount(6);
    await faqButtons.nth(4).tap();
    await expect(faqButtons.nth(4)).toHaveAttribute("aria-expanded", "true");
    await expect(
      page.getByText(/CIG n'a aucune part automatique/i)
    ).toBeVisible();

    // Capture 390px état ouvert
    await page.screenshot({
      path: path.join(CONDENSE_AUDIT_DIR, "home-opened-390.png"),
      fullPage: true,
      animations: "disabled",
    });

    // 8. Bouton Réduire les animations + vérification CLS < 0.1
    const reducedToggle = page.locator("footer button[aria-pressed]");
    await reducedToggle.tap();
    await expect(reducedToggle).toHaveAttribute("aria-pressed", "true");
    await reducedToggle.tap();
    await expect(reducedToggle).toHaveAttribute("aria-pressed", "false");

    await page.waitForTimeout(300);
    const measuredCls = await page.evaluate(
      () => (window as unknown as { __cigCls?: number }).__cigCls ?? 0
    );
    expect(measuredCls).toBeLessThan(0.1);

    // 9. Audit axe-core mobile tactile (0 erreur critique/sérieuse)
    const mobileAxe = await new AxeBuilder({ page: page as never })
      .disableRules(["color-contrast"])
      .analyze();
    const mobileCritical = mobileAxe.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact ?? "")
    );
    expect(mobileCritical, JSON.stringify(mobileCritical, null, 2)).toEqual([]);

    // 10. Test ancres #domaines, #faq
    await page.goto("/#domaines", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(150);
    await expect(
      page.locator("#domaines").getByRole("button", { name: /Réduire les domaines/i })
    ).toHaveAttribute("aria-expanded", "true");

    await page.goto("/#faq", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(150);
    await expect(
      page.locator("#faq button[aria-expanded='true']").first()
    ).toBeVisible();

    await touchCtx.close();

    // 11. Captures 1440px fermé / ouvert + audit axe-core desktop
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const dPage = await desktopCtx.newPage();
    await dPage.goto("/", { waitUntil: "domcontentloaded" });
    await dPage.evaluate(() => document.fonts.ready);
    await dPage.waitForTimeout(200);

    await dPage.screenshot({
      path: path.join(CONDENSE_AUDIT_DIR, "home-closed-1440.png"),
      fullPage: true,
      animations: "disabled",
    });

    await dPage.locator("#faq button[aria-expanded]").first().click();
    await dPage.locator("#domaines button[aria-expanded]").first().click();
    await dPage.locator("#fellows button[aria-expanded]").first().click();
    await dPage.locator("#partenaires button[aria-expanded]").first().click();
    await dPage.screenshot({
      path: path.join(CONDENSE_AUDIT_DIR, "home-opened-1440.png"),
      fullPage: true,
      animations: "disabled",
    });

    const desktopAxe = await new AxeBuilder({ page: dPage as never })
      .disableRules(["color-contrast"])
      .analyze();
    const desktopCritical = desktopAxe.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact ?? "")
    );
    expect(desktopCritical, JSON.stringify(desktopCritical, null, 2)).toEqual([]);
    await desktopCtx.close();
  });

  test("mode sans JavaScript : tout le contenu replié est visible et lisible", async ({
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
      page.getByText(/Concevoir la solution/i),
      page.getByText(/Autres récompenses : annoncées prochainement/i),
      page.getByText(/Gestion des déchets et efficacité énergétique/i),
      page.getByText(/CIG n'a aucune part automatique/i),
      page.getByText(/Sélection au plus tard le 22 janvier/i),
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

  test("prefers-reduced-motion : image visible instantanément, contenu visible, capture et zéro violation CSP", async ({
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
    await page.waitForTimeout(150);

    const heroMotionDuration = await page
      .locator(".cig-hero-img-enter")
      .evaluate((el) => parseFloat(window.getComputedStyle(el).animationDuration) || 0)
      .catch(() => 0);
    expect(heroMotionDuration).toBeLessThanOrEqual(0.05);

    await page.screenshot({
      path: path.join(MOTION_DEMO_DIR, "reduced-motion-1280.png"),
      fullPage: false,
      animations: "disabled",
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);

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
    await dPage.waitForTimeout(800);
    for (let y = 0; y <= 3600; y += 600) {
      await dPage.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
      await dPage.waitForTimeout(280);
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
    for (let y = 0; y <= 3600; y += 600) {
      await mPage.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
      await mPage.waitForTimeout(260);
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
