import fs from "fs";
import path from "path";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const COMPACT_DIR = path.resolve("docs/mobile-compact");
const HERO_AUDIT_DIR = path.resolve("docs/hero-audit");

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

test.describe("Vérifications Mobile Compact, FAQ hors accueil, Mode Réduit Compact, Clavier & Hero", () => {
  test("budget <= 5 100 px à 390 x 844 px en mode normal ET réduit (360/414), zéro FAQ sur l'accueil, CLS < 0,1", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Mesures principales sous Chromium");
    ensureDir(COMPACT_DIR);

    const report: Record<string, unknown> = {
      beforeBaseline390: {
        scrollHeight: 5250,
      },
    };

    for (const vp of [
      { name: "360", width: 360, height: 844 },
      { name: "390", width: 390, height: 844 },
      { name: "414", width: 414, height: 896 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.addInitScript(() => {
        (window as unknown as { __cigCls?: number }).__cigCls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const ls = entry as PerformanceEntry & {
              hadRecentInput?: boolean;
              value?: number;
            };
            if (!ls.hadRecentInput && typeof ls.value === "number") {
              (window as unknown as { __cigCls?: number }).__cigCls =
                ((window as unknown as { __cigCls?: number }).__cigCls ?? 0) +
                ls.value;
            }
          }
        }).observe({ type: "layout-shift", buffered: true });
      });

      await page.goto("/", { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(200);

      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.5));
      await page.waitForTimeout(150);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(150);

      const normalMetrics = await page.evaluate(() => {
        const footer = document.querySelector("footer");
        const footerHeight = footer
          ? Math.round(footer.getBoundingClientRect().height)
          : 0;
        const faqOnHome =
          document.querySelector("#faq") !== null ||
          /Questions fréquentes/i.test(document.querySelector("main")?.innerText ?? "");

        return {
          scrollHeight: document.documentElement.scrollHeight,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          footerHeight,
          faqOnHome,
          cls: Number(
            (
              (window as unknown as { __cigCls?: number }).__cigCls ?? 0
            ).toFixed(4)
          ),
        };
      });

      expect(normalMetrics.faqOnHome).toBe(false);
      expect(normalMetrics.scrollWidth).toBeLessThanOrEqual(normalMetrics.innerWidth);
      expect(normalMetrics.cls).toBeLessThan(0.1);
      expect(normalMetrics.footerHeight).toBeLessThanOrEqual(320);

      // Passe en mode "Réduire les animations" via le bouton footer et vérifie que la page reste compacte
      const reduceBtn = page
        .locator("footer")
        .getByRole("button", { name: /Réduire les animations/i });
      await reduceBtn.scrollIntoViewIfNeeded();
      await reduceBtn.click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(150);

      const reducedMetrics = await page.evaluate(() => ({
        scrollHeight: document.documentElement.scrollHeight,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        dataReduced: document.documentElement.getAttribute("data-cig-reduced"),
      }));

      expect(reducedMetrics.dataReduced).toBe("true");
      expect(reducedMetrics.scrollWidth).toBeLessThanOrEqual(reducedMetrics.innerWidth);

      report[vp.name] = {
        normal: normalMetrics,
        reduced: reducedMetrics,
      };

      // Remet en mode normal pour les captures standard
      await reduceBtn.click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(100);

      if (vp.name === "390") {
        expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(5100);
        expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(5100);
        await page.screenshot({
          path: path.join(COMPACT_DIR, "after-home-390-fold.png"),
          fullPage: false,
        });
        await page.screenshot({
          path: path.join(COMPACT_DIR, "after-home-390-full.png"),
          fullPage: true,
        });
      } else {
        expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(5400);
        expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(5400);
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);

    const desktopMetrics = await page.evaluate(() => ({
      footerHeight: Math.round(
        document.querySelector("footer")?.getBoundingClientRect().height ?? 0
      ),
      scrollHeight: document.documentElement.scrollHeight,
      faqOnHome: document.querySelector("#faq") !== null,
    }));
    expect(desktopMetrics.faqOnHome).toBe(false);
    expect(desktopMetrics.footerHeight).toBeLessThanOrEqual(220);

    report.desktop1440 = desktopMetrics;
    await page.screenshot({
      path: path.join(COMPACT_DIR, "after-home-1440-top.png"),
      fullPage: false,
    });

    fs.writeFileSync(
      path.join(COMPACT_DIR, "after-heights.json"),
      JSON.stringify(report, null, 2)
    );
  });

  test("Hero, référents visibles (>= 13 px), non-duplication Domaines/Récompenses, HTML SSR complet, /faq autonome et sitemap", async ({
    page,
    request,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Audit Hero, SSR & /faq sous Chromium");
    ensureDir(HERO_AUDIT_DIR);

    const ssrRes = await request.get("/");
    expect(ssrRes.status()).toBe(200);
    const ssrHtml = await ssrRes.text();

    for (const needle of [
      "Dr Mebounou Crescent",
      "Dr Chabi Taba Wahabou Kassim",
      "Comprendre le vrai problème",
      "Confronter à de vrais utilisateurs",
      "Suivi concret par des entrepreneurs béninois",
      "Conformité et accès à l'information juridique",
      "Bootcamp et Fellow : deux engagements distincts.",
    ]) {
      expect(ssrHtml, `Texte absent du HTML SSR accueil: ${needle}`).toContain(needle);
    }

    expect(ssrHtml).not.toContain('id="faq"');

    const rewardNoteMatches = ssrHtml.match(
      /Autres récompenses annoncées prochainement/gi
    );
    expect(rewardNoteMatches?.length ?? 0).toBe(1);

    // /faq autonome et sitemap
    const faqRes = await request.get("/faq");
    expect(faqRes.status()).toBe(200);
    const faqHtml = await faqRes.text();
    expect(faqHtml).toContain("CIG n&#x27;a aucune part automatique");
    expect(faqHtml).toContain("Sélection au plus tard le 22 janvier");

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    expect(await sitemapRes.text()).toContain("/faq");

    for (const vp of [
      { name: "360x640", width: 360, height: 640 },
      { name: "390x844", width: 390, height: 844 },
      { name: "1440x900", width: 1440, height: 900 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);

      const imgLoaded = await page
        .locator("section img")
        .first()
        .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
      expect(imgLoaded).toBe(true);

      const ctaBottom = await page
        .locator("main section")
        .first()
        .getByRole("link", { name: "Postuler", exact: true })
        .evaluate((el) => Math.round(el.getBoundingClientRect().bottom));
      expect(ctaBottom).toBeLessThanOrEqual(vp.height);

      await page.screenshot({
        path: path.join(HERO_AUDIT_DIR, `hero-${vp.name}.png`),
        fullPage: false,
      });
    }

    // Domaines : un seul rotateur, zéro duplicat
    expect(await page.locator("#domaines [aria-roledescription='carrousel']").count()).toBe(1);
    expect(await page.locator("#domaines article").count()).toBe(8);

    // Taille de police référents >= 13px
    const referentFontPx = await page
      .locator("#referents p")
      .nth(1)
      .evaluate((el) => parseFloat(window.getComputedStyle(el).fontSize));
    expect(referentFontPx).toBeGreaterThanOrEqual(13);

    // Pied de page : aucun numéro +229 en clair
    const footerText = await page.locator("footer").innerText();
    expect(footerText).not.toContain("+229");
    expect(footerText).not.toContain("229 01");
  });

  test("menu FAQ (mobile tiroir bas & desktop latéral 480px), focus clavier, mode réduit manuel, accordéons footer & axe-core", async ({
    browser,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Audit interactif & axe-core sur Chromium");

    // 1. Mobile (390x844) : Menu mobile -> FAQ drawer (<= 85 svh), focus retourné à la fermeture
    const touchCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await touchCtx.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);

    const menuToggle = page.getByRole("button", { name: "Ouvrir le menu" });
    await menuToggle.tap();
    const mobileMenu = page.locator("#mobile-navigation-drawer");
    await expect(mobileMenu).toBeVisible();
    await mobileMenu.getByRole("button", { name: "FAQ" }).tap();

    const faqDialog = page.locator("#faq-drawer-dialog");
    await expect(faqDialog).toBeVisible();
    const box = (await faqDialog.boundingBox())!;
    expect(box.height).toBeLessThanOrEqual(844 * 0.86);

    // Accordéon exclusif FAQ à l'intérieur du panneau
    const faqButtons = faqDialog.locator("button[aria-expanded]");
    await expect(faqButtons).toHaveCount(6);
    await faqButtons.nth(4).tap();
    await expect(faqButtons.nth(4)).toHaveAttribute("aria-expanded", "true");
    await expect(faqDialog).toContainText("CIG n'a aucune part automatique");

    await page.keyboard.press("Escape");
    await expect(faqDialog).toBeHidden();
    await expect(menuToggle).toBeFocused();

    // 2. Barre fixe "Postuler" visible après le hero
    await page.evaluate(() => window.scrollTo(0, 560));
    await page.waitForTimeout(150);
    await expect(page.locator("#mobile-sticky-apply")).toHaveAttribute("aria-hidden", "false");

    // 3. Footer mobile : les 3 accordéons s'ouvrent et leurs liens s'affichent (dont FAQ -> /faq)
    const footer = page.locator("footer");
    const footerProgBtn = footer.getByRole("button", { name: "Programme" });
    await footerProgBtn.scrollIntoViewIfNeeded();
    await footerProgBtn.tap();
    await expect(footerProgBtn).toHaveAttribute("aria-expanded", "true");
    await expect(footer.getByRole("link", { name: "FAQ" })).toBeVisible();

    const footerPartBtn = footer.getByRole("button", { name: "Participer" });
    await footerPartBtn.tap();
    await expect(footer.getByRole("link", { name: "Partenaires" })).toBeVisible();

    const footerLegalBtn = footer.getByRole("button", { name: "Légal" });
    await footerLegalBtn.tap();
    await expect(footer.getByRole("link", { name: "Confidentialité" })).toBeVisible();
    await footerLegalBtn.tap();

    // 4. Mode utilisateur "Réduire les animations" : Domaines, Récompenses & Rejoindre restent en navigation MANUELLE compacte (1 élément visible)
    const reduceBtn = footer.getByRole("button", { name: /Réduire les animations/i });
    await reduceBtn.tap();
    await expect(page.locator("html")).toHaveAttribute("data-cig-reduced", "true");

    const domainNextBtn = page
      .locator("#domaines")
      .getByRole("button", { name: /Élément suivant \(Domaines/i });
    await domainNextBtn.scrollIntoViewIfNeeded();
    await domainNextBtn.tap();
    await expect(page.locator("#domaines")).toContainText("2 / 8");

    const rewardNextBtn = page
      .locator("#bootcamp")
      .getByRole("button", { name: /Élément suivant \(Distinctions/i });
    await rewardNextBtn.scrollIntoViewIfNeeded();
    await rewardNextBtn.tap();
    await expect(page.locator("#bootcamp")).toContainText("2 / 4");

    // axe-core 0 erreur critique/sérieuse
    const mobileAxe = await new AxeBuilder({ page: page as never })
      .disableRules(["color-contrast"])
      .analyze();
    const mobileCritical = mobileAxe.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact ?? "")
    );
    expect(mobileCritical, JSON.stringify(mobileCritical, null, 2)).toEqual([]);
    await touchCtx.close();

    // 5. Desktop (1280x800) : bouton FAQ header -> panneau latéral ~480 px, Tab/Escape & focus return
    const deskCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const deskPage = await deskCtx.newPage();
    await deskPage.goto("/", { waitUntil: "domcontentloaded" });
    const deskFaqBtn = deskPage.locator("header nav").getByRole("button", { name: "FAQ" });
    await deskFaqBtn.click();
    const deskDialog = deskPage.locator("#faq-drawer-dialog");
    await expect(deskDialog).toBeVisible();
    const deskBox = (await deskDialog.boundingBox())!;
    expect(deskBox.width).toBeCloseTo(480, 0);
    await deskPage.keyboard.press("Escape");
    await expect(deskDialog).toBeHidden();
    await expect(deskFaqBtn).toBeFocused();
    await deskCtx.close();
  });

  test("/faq sans JavaScript, mode prefers-reduced-motion compact et zéro violation CSP", async ({
    browser,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Audit /faq no-JS & CSP sous Chromium");
    const noJsCtx = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });

    // /faq lisible en entier sans JavaScript
    const faqNoJs = await noJsCtx.newPage();
    await faqNoJs.goto("/faq", { waitUntil: "domcontentloaded" });
    await expect(
      faqNoJs.getByText(/CIG n'a aucune part automatique/i).first()
    ).toBeVisible();
    await expect(
      faqNoJs.getByText(/Sélection au plus tard le 22 janvier/i).first()
    ).toBeVisible();

    // Accueil lisible sans JavaScript
    const homeNoJs = await noJsCtx.newPage();
    await homeNoJs.goto("/", { waitUntil: "domcontentloaded" });
    await expect(homeNoJs.getByText(/Dr Mebounou Crescent/i).first()).toBeVisible();
    await expect(
      homeNoJs.getByText(/Conformité et accès à l'information juridique/i).first()
    ).toBeVisible();
    await expect(
      homeNoJs.locator("footer").getByRole("link", { name: "Confidentialité" })
    ).toBeVisible();
    await noJsCtx.close();

    const cspErrors: string[] = [];
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    page.on("console", (msg) => {
      if (
        msg.type() === "error" &&
        /Content Security Policy|CSP|unsafe-eval/i.test(msg.text())
      ) {
        cspErrors.push(msg.text());
      }
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toBeVisible();
    const osReducedHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(osReducedHeight).toBeLessThanOrEqual(5100);
    expect(cspErrors).toEqual([]);
    await ctx.close();
  });
});
