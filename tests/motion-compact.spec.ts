import fs from "fs";
import path from "path";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const COMPACT_DIR = path.resolve("docs/mobile-compact");
const MOTION_DEMO_DIR = path.resolve("docs/motion-demo");
const HERO_AUDIT_DIR = path.resolve("docs/hero-audit");

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

test.describe("Vérifications Motion, Image Hero & Pages courtes sur mobile", () => {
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
        });
        await page.screenshot({
          path: path.join(COMPACT_DIR, "after-home-390-full.png"),
          fullPage: true,
        });
      }
    }

    fs.writeFileSync(
      path.join(COMPACT_DIR, "after-heights.json"),
      JSON.stringify(report, null, 2)
    );
  });

  test("vérifie le hero (image, CTA visible sans défilement à 360x640..1920x1080) et le compte de mots <= 400", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Audit Hero & captures multi-formats sous Chromium");
    ensureDir(HERO_AUDIT_DIR);

    for (const vp of [
      { name: "360x640", width: 360, height: 640 },
      { name: "390x844", width: 390, height: 844 },
      { name: "768x1024", width: 768, height: 1024 },
      { name: "1440x900", width: 1440, height: 900 },
      { name: "1920x1080", width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(250);

      const heroImgLoaded = await page.evaluate(() => {
        const img = document.querySelector("section img");
        return Boolean(
          img &&
            img instanceof HTMLImageElement &&
            img.complete &&
            img.naturalWidth > 0
        );
      });
      expect(heroImgLoaded, `Image hero non chargée à ${vp.name}`).toBe(true);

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
      });

      if (vp.name === "1440x900" || vp.name === "390x844") {
        const wordCheck = await page.evaluate(() => {
          const cw = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
          const mainText = document.querySelector("main")?.innerText || "";
          const bodyText = document.body.innerText || "";
          return {
            mainWords: cw(mainText),
            bodyWords: cw(bodyText),
          };
        });
        expect(
          wordCheck.mainWords,
          `Nombre de mots de <main> trop élevé (${wordCheck.mainWords})`
        ).toBeLessThanOrEqual(400);
      }
    }
  });

  test("interactions clavier/tactiles, aria-expanded, 6 FAQ, ancres (#bootcamp, #domaines, #faq), CLS et audit axe-core", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Audit ARIA axe-core & CLS sur Chromium");
    test.setTimeout(90_000);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);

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

    // 1. Teste les référents dans TrustBanner (aria-expanded)
    const referentsBtn = page.getByRole("button", { name: /référents/i });
    await expect(referentsBtn).toHaveAttribute("aria-expanded", "false");
    await referentsBtn.click();
    await expect(referentsBtn).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText(/Dr Mebounou Crescent/i)).toBeVisible();

    // 2. Teste les onglets Jeudi / Vendredi / Samedi du bootcamp au clavier
    const vendrediTab = page.getByRole("tab", { name: "Vendredi" });
    await page.getByRole("tab", { name: "Jeudi" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(vendrediTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText(/Concevoir la solution/i)).toBeVisible();

    // 3. Teste "Voir tous les domaines" + ouverture d'une puce de domaine
    const moreDomainsBtn = page
      .locator("#domaines")
      .locator("button[aria-controls]");
    await expect(moreDomainsBtn).toHaveAttribute("aria-expanded", "false");
    await moreDomainsBtn.click();
    await expect(moreDomainsBtn).toHaveAttribute("aria-expanded", "true");

    const santeBtn = page
      .locator("#domaines")
      .getByRole("button", { name: /Santé/i });
    await santeBtn.click();
    await expect(santeBtn).toHaveAttribute("aria-expanded", "true");

    // 4. Vérifie les 6 questions/réponses de la FAQ (toutes remplies et ouvrables)
    const faqButtons = page.locator("#faq button[aria-expanded]");
    await expect(faqButtons).toHaveCount(6);
    for (let i = 0; i < 6; i++) {
      const btn = faqButtons.nth(i);
      if ((await btn.getAttribute("aria-expanded")) !== "true") {
        await btn.click();
      }
      await expect(btn).toHaveAttribute("aria-expanded", "true");
      const controlsId = await btn.getAttribute("aria-controls");
      expect(controlsId).toBeTruthy();
      const answerText = (
        await page.locator(`#${controlsId}`).innerText()
      ).trim();
      expect(answerText.length).toBeGreaterThan(10);
    }

    // 5. Teste le bouton "Réduire les animations" dans le pied de page + persistance
    const reducedToggle = page.locator("footer button[aria-pressed]");
    await expect(reducedToggle).toHaveAttribute("aria-pressed", "false");
    await reducedToggle.click();
    await expect(reducedToggle).toHaveAttribute("aria-pressed", "true");
    const rootReducedAttr = await page.evaluate(
      () => document.documentElement.dataset.cigReduced
    );
    expect(rootReducedAttr).toBe("true");
    await reducedToggle.click();
    await expect(reducedToggle).toHaveAttribute("aria-pressed", "false");

    await page.waitForTimeout(350);
    const measuredCls = await page.evaluate(
      () => (window as unknown as { __cigCls?: number }).__cigCls ?? 0
    );
    expect(measuredCls).toBeLessThan(0.1);

    // 6. Audit accessibilité axe-core à 390px et 1280px (0 erreur critique/sérieuse)
    const mobileAxe = await new AxeBuilder({ page: page as never })
      .disableRules(["color-contrast"])
      .analyze();
    const mobileCritical = mobileAxe.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact ?? "")
    );
    expect(mobileCritical, JSON.stringify(mobileCritical, null, 2)).toEqual([]);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(200);
    const desktopAxe = await new AxeBuilder({ page: page as never })
      .disableRules(["color-contrast"])
      .analyze();
    const desktopCritical = desktopAxe.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact ?? "")
    );
    expect(desktopCritical, JSON.stringify(desktopCritical, null, 2)).toEqual([]);

    // 7. Liens d'ancre ouvrent la section ciblée (#domaines, #faq, #bootcamp)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#domaines", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(200);
    await expect(
      page.locator("#domaines").locator("button[aria-controls]")
    ).toHaveAttribute("aria-expanded", "true");

    await page.goto("/#faq", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(200);
    await expect(
      page.locator("#faq button[aria-expanded='true']").first()
    ).toBeVisible();

    await page.goto("/#bootcamp", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(200);
    await expect(
      page.locator("#bootcamp").locator("button[aria-expanded='true']").first()
    ).toBeVisible();
  });

  test("mode sans JavaScript : tout le contenu essentiel et replié est visible et lisible", async ({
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
      page.getByText(/Comprendre le vrai problème/i),
      page.getByText(/Créer l'entreprise si le potentiel est là/i),
      page.getByText(/Concevoir la solution/i),
      page.getByText(/Déchets et énergie propre/i),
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
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);

    await page.screenshot({
      path: path.join(MOTION_DEMO_DIR, "reduced-motion-390.png"),
      fullPage: false,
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
    await dPage.waitForTimeout(900);
    for (let y = 0; y <= 3800; y += 600) {
      await dPage.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
      await dPage.waitForTimeout(320);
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
