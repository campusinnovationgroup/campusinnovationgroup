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

test.describe("Vérifications Accueil 4 sections, Vitrine Admin-only déportée, Banderole, Pied de page texte & Mode Réduit Compact", () => {
  test("budget <= 4 200 px à 390 x 844 px en mode normal ET réduit (360/414), <= 300 mots visibles, 4 sections max [hero, programme, bootcamp, rejoindre], CLS < 0,1", async ({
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
        const sections = Array.from(document.querySelectorAll("main section")).map(
          (s) => s.id || "(sans-id)"
        );
        const mainText = document.querySelector("main")?.innerText ?? "";
        const visibleWordsMain = mainText
          .replace(/\s+/g, " ")
          .trim()
          .split(" ")
          .filter(Boolean).length;
        const faqOnHome =
          document.querySelector("#faq") !== null ||
          /Questions fréquentes/i.test(mainText);
        const unwantedIds =
          document.querySelector("#mentors, #partenaires, #domaines, #faq") !== null;
        const unwantedWords =
          /Devenir partenaire|Proposer votre expertise|Mentors & Experts|Entreprises partenaires|annoncées prochainement|Mentors annoncés prochainement/i.test(
            mainText
          );

        return {
          sections,
          visibleWordsMain,
          scrollHeight: document.documentElement.scrollHeight,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          footerHeight,
          faqOnHome,
          unwantedIds,
          unwantedWords,
          cls: Number(
            (
              (window as unknown as { __cigCls?: number }).__cigCls ?? 0
            ).toFixed(4)
          ),
        };
      });

      expect(normalMetrics.sections).toEqual([
        "hero",
        "programme",
        "bootcamp",
        "rejoindre",
      ]);
      expect(normalMetrics.sections.length).toBeLessThanOrEqual(4);
      expect(normalMetrics.visibleWordsMain).toBeLessThanOrEqual(300);
      expect(normalMetrics.faqOnHome).toBe(false);
      expect(normalMetrics.unwantedIds).toBe(false);
      expect(normalMetrics.unwantedWords).toBe(false);
      expect(normalMetrics.scrollWidth).toBeLessThanOrEqual(normalMetrics.innerWidth);
      expect(normalMetrics.cls).toBeLessThan(0.1);
      expect(normalMetrics.footerHeight).toBeLessThanOrEqual(395);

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
        expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(4200);
        expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(4200);
        safeWriteScreenshot(
          path.join(COMPACT_DIR, "after-home-390-fold.png"),
          await page.screenshot({ fullPage: false })
        );
        safeWriteScreenshot(
          path.join(COMPACT_DIR, "after-home-390-full.png"),
          await page.screenshot({ fullPage: true })
        );
      } else {
        expect(normalMetrics.scrollHeight).toBeLessThanOrEqual(4400);
        expect(reducedMetrics.scrollHeight).toBeLessThanOrEqual(4400);
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);

    const desktopMetrics = await page.evaluate(() => ({
      sections: Array.from(document.querySelectorAll("main section")).map(
        (s) => s.id || "(sans-id)"
      ),
      footerHeight: Math.round(
        document.querySelector("footer")?.getBoundingClientRect().height ?? 0
      ),
      scrollHeight: document.documentElement.scrollHeight,
      faqOnHome: document.querySelector("#faq") !== null,
    }));
    expect(desktopMetrics.sections).toEqual([
      "hero",
      "programme",
      "bootcamp",
      "rejoindre",
    ]);
    expect(desktopMetrics.faqOnHome).toBe(false);
    expect(desktopMetrics.footerHeight).toBeLessThanOrEqual(260);

    report.desktop1440 = desktopMetrics;
    safeWriteScreenshot(
      path.join(COMPACT_DIR, "after-home-1440-top.png"),
      await page.screenshot({ fullPage: false })
    );
    safeWriteScreenshot(
      path.join(COMPACT_DIR, "after-home-1440-full.png"),
      await page.screenshot({ fullPage: true })
    );

    fs.writeFileSync(
      path.join(COMPACT_DIR, "after-heights.json"),
      JSON.stringify(report, null, 2)
    );
  });

  test("SSR 4 sections, zéro Mentors/Entreprises sur /, /mentors et /partenaires, /programme complet, /histoire et sitemap", async ({
    page,
    request,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Audit Hero, SSR, /mentors, /partenaires & /faq sous Chromium");
    ensureDir(HERO_AUDIT_DIR);

    const ssrRes = await request.get("/");
    expect(ssrRes.status()).toBe(200);
    const ssrHtml = await ssrRes.text();
    const ssrDecoded = ssrHtml
      .replaceAll("&#x27;", "'")
      .replaceAll("&#39;", "'")
      .replaceAll("&amp;", "&");

    const mainMatch = ssrDecoded.match(/<main[\s\S]*?<\/main>/i);
    const mainHtml = mainMatch?.[0] ?? "";

    for (const needle of [
      "Dr Mebounou Crescent",
      "Dr Chabi Taba Wahabou Kassim",
      "Comprendre le vrai problème.",
      "Confronter à de vrais utilisateurs.",
      "Conformité et accès à l'information juridique.",
      "Participer au bootcamp",
      "Devenir Fellow",
    ]) {
      expect(mainHtml, `Texte absent du <main> SSR accueil: ${needle}`).toContain(needle);
    }

    expect(mainHtml).not.toContain('id="faq"');
    expect(mainHtml).not.toContain('id="mentors"');
    expect(mainHtml).not.toContain('id="partenaires"');
    expect(mainHtml).not.toContain('id="domaines"');
    expect(mainHtml).not.toMatch(/mentors/i);
    expect(mainHtml).not.toMatch(/entreprises/i);
    expect(mainHtml).not.toMatch(/partenaires/i);
    expect(mainHtml).not.toMatch(/annoncées prochainement/i);
    expect(mainHtml).not.toContain("Devenir partenaire");
    expect(mainHtml).not.toContain("Proposer votre expertise");

    // Pages dédiées : /faq, /mentors, /partenaires, /programme, /histoire
    const faqRes = await request.get("/faq");
    expect(faqRes.status()).toBe(200);
    const faqHtml = await faqRes.text();
    expect(faqHtml).toContain("CIG n&#x27;a aucune part automatique");
    expect(faqHtml).toContain("Réponse au plus tard le 19 février");

    const mentorsRes = await request.get("/mentors");
    expect(mentorsRes.status()).toBe(200);
    const mentorsHtml = await mentorsRes.text();
    expect(mentorsHtml).toContain("Des entrepreneurs qui ont vécu le terrain");
    expect(mentorsHtml).not.toContain("<form");

    const partRes = await request.get("/partenaires");
    expect(partRes.status()).toBe(200);
    const partHtml = await partRes.text();
    expect(partHtml).toContain("Entreprises : investissez dans la relève");
    expect(partHtml).not.toContain("<form");

    const progRes = await request.get("/programme");
    expect(progRes.status()).toBe(200);
    const progHtml = await progRes.text();
    expect(progHtml).toContain("Des talents d&#x27;un côté");
    expect(progHtml).toContain("CIG Innovation Fellows");

    const histRes = await request.get("/histoire");
    expect(histRes.status()).toBe(200);
    const histHtml = await histRes.text();
    expect(histHtml).toContain("Notre histoire.");
    expect(histHtml).toContain("Dr Mebounou Crescent");
    expect(histHtml).toContain("Dr Chabi Taba Wahabou Kassim");
    expect(histHtml).toContain("ont cru au projet");

    // /mentors/[id] retourne proprement 404 sans planter si l'ID est inconnu ou invalide
    const mentorUnknown = await request.get("/mentors/00000000-0000-4000-8000-000000000001");
    expect(mentorUnknown.status()).toBe(404);
    const mentorBadId = await request.get("/mentors/invalid-id");
    expect(mentorBadId.status()).toBe(404);

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("/faq");
    expect(sitemapXml).toContain("/mentors");
    expect(sitemapXml).toContain("/histoire");
    expect(sitemapXml).toContain("/partenaires");
    expect(sitemapXml).toContain("/programme");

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

      safeWriteScreenshot(
        path.join(HERO_AUDIT_DIR, `hero-${vp.name}.png`),
        await page.screenshot({ fullPage: false })
      );
    }

    // Domaines intégré dans #bootcamp : sélection directe des 8 domaines, un seul détail affiché, sans rotateur automatique
    expect(await page.locator("#bootcamp [data-domains-block] [role='tablist'] [role='tab']").count()).toBe(8);
    expect(await page.locator("#bootcamp [data-domains-block] article").count()).toBe(8);
    expect(await page.locator("#bootcamp [aria-roledescription='carrousel']").count()).toBe(0);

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

    // Pied de page : liens texte uniquement, aucun numéro +229 en clair, aucun bouton accordéon ni pastille ronde
    const footerCheck = await page.locator("footer").evaluate((el) => ({
      text: (el as HTMLElement).innerText,
      linkCount: el.querySelectorAll("a").length,
      roundButtonsCount: el.querySelectorAll("a.rounded-full, button.rounded-full").length,
      accordionButtonsCount: el.querySelectorAll("button[aria-expanded]").length,
    }));
    expect(footerCheck.text).not.toContain("+229");
    expect(footerCheck.text).not.toContain("229 01");
    expect(footerCheck.linkCount).toBeGreaterThanOrEqual(11);
    expect(footerCheck.roundButtonsCount).toBe(0);
    expect(footerCheck.accordionButtonsCount).toBe(0);
  });

  test("menu FAQ (mobile tiroir bas & desktop latéral 480px), focus clavier, mode réduit manuel, pied de page liens texte & axe-core", async ({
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
    await expect(mobileMenu.getByRole("link", { name: "Programme" })).toBeVisible();
    await expect(mobileMenu.getByRole("link", { name: "Bootcamp" })).toBeVisible();
    await expect(mobileMenu.getByRole("link", { name: "Notre histoire" })).toBeVisible();
    await expect(mobileMenu.getByRole("link", { name: "Mentors" })).toBeVisible();
    await expect(mobileMenu.getByRole("link", { name: "Partenaires" })).toBeVisible();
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

    // 2. Aucune barre fixe "Postuler" en bas sur mobile au défilement
    await page.evaluate(() => window.scrollTo(0, 560));
    await page.waitForTimeout(150);
    await expect(page.locator("#mobile-sticky-apply")).toHaveCount(0);

    // 3. Pied de page : liens directement visibles sans accordéon
    const footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: "Notre histoire" })).toBeVisible();
    await expect(footer.getByRole("link", { name: "FAQ" })).toBeVisible();
    await expect(footer.getByRole("link", { name: "Partenaires", exact: true })).toBeVisible();
    await expect(footer.getByRole("link", { name: "Politique de confidentialité" })).toBeVisible();

    safeWriteScreenshot(
      path.join(COMPACT_DIR, "footer-mobile-390.png"),
      await footer.screenshot()
    );

    // 4. Mode utilisateur "Réduire les animations" : banderole arrêtée, Domaines/Récompenses restent en sélection manuelle nette
    const reduceBtn = footer.getByRole("button", { name: /Réduire|Animations réduites/i });
    await reduceBtn.scrollIntoViewIfNeeded();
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

    const secondDomainTab = page
      .locator("#bootcamp [data-domains-block]")
      .getByRole("tab", { name: /Santé/i });
    await secondDomainTab.scrollIntoViewIfNeeded();
    await secondDomainTab.tap();
    await expect(page.locator("#bootcamp [data-domains-block]")).toContainText("Accès aux soins");

    const fridayTab = page
      .locator("#bootcamp")
      .getByRole("tab", { name: /Vendredi/i });
    await fridayTab.scrollIntoViewIfNeeded();
    await fridayTab.tap();
    await expect(page.locator("#bootcamp")).toContainText("Tester sur le terrain");

    // axe-core 0 erreur critique/sérieuse
    const mobileAxe = await new AxeBuilder({ page: page as never })
      .disableRules(["color-contrast"])
      .analyze();
    const mobileCritical = mobileAxe.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact ?? "")
    );
    expect(mobileCritical).toEqual([]);
    await touchCtx.close();

    // 5. Desktop 1440px : FAQ en panneau latéral droit (480 px), capture footer 1440
    const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const deskPage = await deskCtx.newPage();
    await deskPage.goto("/", { waitUntil: "domcontentloaded" });
    await deskPage.evaluate(() => document.fonts.ready);

    safeWriteScreenshot(
      path.join(COMPACT_DIR, "footer-desktop-1440.png"),
      await deskPage.locator("footer").screenshot()
    );

    const deskFaqBtn = deskPage
      .locator("header nav")
      .getByRole("button", { name: "FAQ", exact: true });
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
      faqNoJs.getByText(/Réponse au plus tard le 19 février/i).first()
    ).toBeVisible();

    const homeNoJs = await noJsCtx.newPage();
    await homeNoJs.goto("/", { waitUntil: "domcontentloaded" });
    await expect(homeNoJs.getByText(/Dr Mebounou Crescent/i).first()).toBeVisible();
    await expect(
      homeNoJs.getByText(/Conformité et accès à l'information juridique/i).first()
    ).toBeVisible();
    await expect(
      homeNoJs.locator("footer").getByRole("link", { name: "Politique de confidentialité" })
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
    expect(osReducedHeight).toBeLessThanOrEqual(4200);
    expect(cspErrors).toEqual([]);
    await ctx.close();
  });
});
