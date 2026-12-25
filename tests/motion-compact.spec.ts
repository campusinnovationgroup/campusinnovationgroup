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

function safeWriteScreenshot(filePath: string, buf: Buffer) {
  try {
    fs.writeFileSync(filePath, buf);
  } catch {
    // Tolère un verrou temporaire de synchronisation OneDrive lors de l'écriture
  }
}

test.describe("Vérifications Mobile Compact, Vitrine Admin-only, Banderole Référents, FAQ hors accueil & Mode Réduit Compact", () => {
  test("budget <= 5 100 px à 390 x 844 px en mode normal ET réduit (360/414), zéro FAQ sur l'accueil, aucun CTA partenaire/mentor public, CLS < 0,1", async ({
    page,
    browserName,
  }) => {
    test.setTimeout(120_000);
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
        const mainText = document.querySelector("main")?.innerText ?? "";
        const faqOnHome =
          document.querySelector("#faq") !== null ||
          /Questions fréquentes/i.test(mainText);
        const unwantedPublicCtas =
          /Devenir partenaire|Proposer votre expertise|Devenir Fellow/i.test(mainText);

        return {
          scrollHeight: document.documentElement.scrollHeight,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          footerHeight,
          faqOnHome,
          unwantedPublicCtas,
          cls: Number(
            (
              (window as unknown as { __cigCls?: number }).__cigCls ?? 0
            ).toFixed(4)
          ),
        };
      });

      expect(normalMetrics.faqOnHome).toBe(false);
      expect(normalMetrics.unwantedPublicCtas).toBe(false);
      expect(normalMetrics.scrollWidth).toBeLessThanOrEqual(normalMetrics.innerWidth);
      expect(normalMetrics.cls).toBeLessThan(0.1);
      expect(normalMetrics.footerHeight).toBeLessThanOrEqual(320);

      const reduceBtn = page
        .locator("footer")
        .getByRole("button", { name: /Réduire|Animations réduites/i });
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

      await reduceBtn.click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(100);

      if (vp.name === "390") {
        expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(5100);
        expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(5100);
        safeWriteScreenshot(
          path.join(COMPACT_DIR, "after-home-390-fold.png"),
          await page.screenshot({ fullPage: false })
        );
        safeWriteScreenshot(
          path.join(COMPACT_DIR, "after-home-390-full.png"),
          await page.screenshot({ fullPage: true })
        );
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
    safeWriteScreenshot(
      path.join(COMPACT_DIR, "after-home-1440-top.png"),
      await page.screenshot({ fullPage: false })
    );

    fs.writeFileSync(
      path.join(COMPACT_DIR, "after-heights.json"),
      JSON.stringify(report, null, 2)
    );
  });

  test("Hero, banderole référents défilante (>= 13 px), non-duplication Domaines/Récompenses, HTML SSR complet, /faq et /partenaires sans formulaire", async ({
    page,
    request,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Audit Hero, SSR, /faq & /partenaires sous Chromium");
    ensureDir(HERO_AUDIT_DIR);

    const ssrRes = await request.get("/");
    expect(ssrRes.status()).toBe(200);
    const ssrHtml = await ssrRes.text();
    const ssrDecoded = ssrHtml
      .replaceAll("&#x27;", "'")
      .replaceAll("&#39;", "'")
      .replaceAll("&amp;", "&");

    for (const needle of [
      "Dr Mebounou Crescent",
      "Dr Chabi Taba Wahabou Kassim",
      "Comprendre le vrai problème",
      "Confronter à de vrais utilisateurs",
      "Suivi concret par des entrepreneurs béninois",
      "Conformité et accès à l'information juridique",
      "Mentors & Experts",
      "Organisations partenaires.",
    ]) {
      expect(ssrDecoded, `Texte absent du HTML SSR accueil: ${needle}`).toContain(needle);
    }

    expect(ssrHtml).not.toContain('id="faq"');
    expect(ssrHtml).not.toContain("Devenir partenaire");
    expect(ssrHtml).not.toContain("Proposer votre expertise");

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

    // /partenaires n'expose aucun formulaire public
    const partRes = await request.get("/partenaires");
    expect(partRes.status()).toBe(200);
    const partHtml = await partRes.text();
    expect(partHtml).not.toContain("<form");

    // /mentors/[id] retourne proprement 404 sans planter si l'ID est inconnu ou invalide
    const mentorUnknown = await request.get("/mentors/00000000-0000-4000-8000-000000000001");
    expect(mentorUnknown.status()).toBe(404);
    const mentorBadId = await request.get("/mentors/invalid-id");
    expect(mentorBadId.status()).toBe(404);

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

    // Bannière défilante CSS pure (13px mobile / 14px desktop, continue au survol, sans coupure)
    await page.locator(".marquee").hover();
    const marqueeCheck = await page.locator(".marquee").evaluate(async (root) => {
      const track = root.querySelector(".marquee__track") as HTMLElement;
      const groups = Array.from(root.querySelectorAll(".marquee__group")) as HTMLElement[];
      const x0 = track.getBoundingClientRect().x;
      await new Promise((r) => setTimeout(r, 350));
      const x1 = track.getBoundingClientRect().x;
      const style = window.getComputedStyle(root);
      const trackStyle = window.getComputedStyle(track);
      return {
        fontPx: parseFloat(style.fontSize),
        animationName: trackStyle.animationName,
        playState: trackStyle.animationPlayState,
        x0,
        x1,
        movedContinuously: x1 < x0,
        group1Width: groups[0]?.getBoundingClientRect().width ?? 0,
        group2Width: groups[1]?.getBoundingClientRect().width ?? 0,
        viewportWidth: window.innerWidth,
      };
    });
    expect(marqueeCheck.fontPx).toBeGreaterThanOrEqual(13);
    expect(marqueeCheck.animationName).toBe("marquee-scroll");
    expect(marqueeCheck.playState).toBe("running");
    expect(marqueeCheck.movedContinuously).toBe(true);
    expect(marqueeCheck.group1Width).toBeGreaterThanOrEqual(marqueeCheck.viewportWidth);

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

    const touchCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await touchCtx.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);

    // 1. Menu mobile -> FAQ drawer (<= 85 svh), focus retourné à la fermeture
    const menuToggle = page.getByRole("button", { name: "Ouvrir le menu" });
    await menuToggle.tap();
    const mobileMenu = page.locator("#mobile-navigation-drawer");
    await expect(mobileMenu).toBeVisible();
    await mobileMenu.getByRole("button", { name: "FAQ" }).tap();

    const faqDialog = page.locator("#faq-drawer-dialog");
    await expect(faqDialog).toBeVisible();
    const box = (await faqDialog.boundingBox())!;
    expect(box.height).toBeLessThanOrEqual(844 * 0.86);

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

    // 3. Footer mobile : les 3 accordéons s'ouvrent et leurs liens s'affichent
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

    // 4. Mode utilisateur "Réduire les animations" : banderole arrêtée, Domaines/Récompenses restent en navigation MANUELLE compacte
    const reduceBtn = footer.getByRole("button", { name: /Réduire|Animations réduites/i });
    await reduceBtn.tap();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");

    const reducedMarquee = await page
      .locator(".marquee__track")
      .evaluate((el) => {
        const st = window.getComputedStyle(el);
        return { anim: st.animationName, transform: st.transform };
      });
    expect(reducedMarquee.anim).toBe("none");
    expect(
      reducedMarquee.transform === "none" ||
        reducedMarquee.transform === "matrix(1, 0, 0, 1, 0, 0)"
    ).toBe(true);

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

    const faqNoJs = await noJsCtx.newPage();
    await faqNoJs.goto("/faq", { waitUntil: "domcontentloaded" });
    await expect(
      faqNoJs.getByText(/CIG n'a aucune part automatique/i).first()
    ).toBeVisible();
    await expect(
      faqNoJs.getByText(/Sélection au plus tard le 22 janvier/i).first()
    ).toBeVisible();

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
