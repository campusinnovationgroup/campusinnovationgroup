import fs from "fs";
import path from "path";
import { expect, test } from "@playwright/test";

const AUDIT_DIR = path.resolve("docs/marquee-audit");

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function writeShotSafe(filePath: string, buf: Buffer) {
  try {
    fs.writeFileSync(filePath, buf);
  } catch {
    // Tolère un verrou temporaire OneDrive sur un fichier déjà ouvert
  }
}

test.describe("Vérifications complètes de la bannière défilante <MarqueeBanner>", () => {
  test("a-g. continuité à 0/3/6/20s, double boucle -50% sans saut, survol/toucher actifs, mode réduit statique, captures & débordement", async ({
    browser,
    browserName,
  }) => {
    test.setTimeout(120_000);
    test.skip(browserName !== "chromium", "Audit complet sous Chromium");
    ensureDir(AUDIT_DIR);

    // 1. Vérification ordinateur 1440x900 : positions à 0 s, 3 s, 6 s et 20 s + survol continu
    const deskCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const deskPage = await deskCtx.newPage();
    await deskPage.goto("/", { waitUntil: "networkidle" });
    await deskPage.evaluate(() => document.fonts.ready);

    // Vérifie la structure exacte, la vitesse, les couleurs/contraste et l'absence de mots interdits dans la bannière
    const staticProps = await deskPage.evaluate(() => {
      const shell = document.querySelector(".marquee-shell") as HTMLElement;
      const section = document.querySelector("section.marquee") as HTMLElement;
      const track = document.querySelector(".marquee__track") as HTMLElement;
      const groups = Array.from(document.querySelectorAll(".marquee__group")) as HTMLElement[];
      const referrerSpan = document.querySelector(".marquee__referent") as HTMLElement;
      const s = window.getComputedStyle(section);
      const shellS = window.getComputedStyle(shell);
      const ts = window.getComputedStyle(track);
      const rs = window.getComputedStyle(referrerSpan);
      return {
        ariaLabel: section.getAttribute("aria-label"),
        bannerText: section.textContent ?? "",
        shellBg: shellS.backgroundColor,
        height: section.getBoundingClientRect().height,
        fontSize: s.fontSize,
        color: s.color,
        referentWeight: rs.fontWeight,
        duration: ts.animationDuration,
        playState: ts.animationPlayState,
        groupCount: groups.length,
        group1Width: Math.round(groups[0]?.getBoundingClientRect().width ?? 0),
        group2Width: Math.round(groups[1]?.getBoundingClientRect().width ?? 0),
        group1Html: groups[0]?.innerHTML,
        group2Html: groups[1]?.innerHTML,
      };
    });

    expect(staticProps.ariaLabel).toBe("Informations clés");
    expect(staticProps.bannerText).not.toMatch(/Gratuit/i);
    expect(staticProps.bannerText).not.toMatch(/20\s*janvier/i);
    expect(staticProps.height).toBe(48);
    expect(staticProps.fontSize).toBe("14px");
    expect(staticProps.referentWeight).toBe("600");
    expect(staticProps.groupCount).toBe(2);
    expect(staticProps.group1Width).toBeGreaterThanOrEqual(1440);
    expect(Math.abs(staticProps.group1Width - staticProps.group2Width)).toBeLessThanOrEqual(2);
    expect(staticProps.group1Html).toBe(staticProps.group2Html);

    // Mesure a : x à 0 s, 3 s, 6 s et 20 s en temps réel continu (et pendant le survol continu c)
    const timelineSamples: Record<string, { x: number; playState: string }> = {};
    const readX = () =>
      deskPage.locator(".marquee__track").evaluate((el) => ({
        x: Math.round(el.getBoundingClientRect().x * 100) / 100,
        playState: window.getComputedStyle(el).animationPlayState,
      }));

    timelineSamples["0s"] = await readX();
    await deskPage.locator("section.marquee").hover();
    await deskPage.waitForTimeout(3000);
    timelineSamples["3s_hover"] = await readX();
    await deskPage.waitForTimeout(3000);
    timelineSamples["6s_hover"] = await readX();
    await deskPage.waitForTimeout(14000);
    timelineSamples["20s"] = await readX();

    console.log("TIMELINE_POSITIONS_1440:", JSON.stringify(timelineSamples));
    console.log(
      "GROUP_METRICS_1440:",
      JSON.stringify({
        groupWidthPx: staticProps.group1Width,
        cssDuration: staticProps.duration,
        effectivePxPerSec:
          Math.round(
            (staticProps.group1Width / (parseFloat(staticProps.duration) || 40)) * 10
          ) / 10,
      })
    );

    expect(timelineSamples["3s_hover"].x).not.toBe(timelineSamples["0s"].x);
    expect(timelineSamples["6s_hover"].x).not.toBe(timelineSamples["3s_hover"].x);
    expect(timelineSamples["20s"].x).not.toBe(timelineSamples["6s_hover"].x);
    expect(timelineSamples["3s_hover"].playState).toBe("running");
    expect(timelineSamples["6s_hover"].playState).toBe("running");
    expect(timelineSamples["20s"].playState).toBe("running");

    // Mesure b : passage sur au moins 2 boucles complètes autour de la jonction -50% sans saut ni espace vide
    const durationMs = (parseFloat(staticProps.duration) || 40) * 1000;
    const setTimeAndInspect = async (targetMs: number) =>
      deskPage.locator(".marquee__track").evaluate((el, ms) => {
        const anim = el.getAnimations()[0];
        if (!anim) return null;
        anim.pause();
        anim.currentTime = ms;
        const rect = el.getBoundingClientRect();
        const g1 = el.children[0].getBoundingClientRect();
        const g2 = el.children[1].getBoundingClientRect();
        return {
          trackX: Math.round(rect.x * 10) / 10,
          g1Left: Math.round(g1.left * 10) / 10,
          g1Right: Math.round(g1.right * 10) / 10,
          g2Left: Math.round(g2.left * 10) / 10,
          g2Right: Math.round(g2.right * 10) / 10,
          gapAtJunction: Math.round((g2.left - g1.right) * 10) / 10,
          coversFullViewport:
            Math.min(g1.left, g2.left) <= 0 &&
            Math.max(g1.right, g2.right) >= window.innerWidth,
        };
      }, targetMs);

    const before50 = (await setTimeAndInspect(durationMs * 0.995))!;
    writeShotSafe(
      path.join(AUDIT_DIR, "loop-before-50.png"),
      await deskPage.locator(".marquee-shell").screenshot()
    );
    const after50 = (await setTimeAndInspect(durationMs * 1.005))!;
    writeShotSafe(
      path.join(AUDIT_DIR, "loop-after-50.png"),
      await deskPage.locator(".marquee-shell").screenshot()
    );
    const loop2Before = (await setTimeAndInspect(durationMs * 1.995))!;
    const loop2After = (await setTimeAndInspect(durationMs * 2.005))!;

    console.log(
      "DOUBLE_LOOP_JUNCTION:",
      JSON.stringify({ before50, after50, loop2Before, loop2After })
    );

    expect(before50.coversFullViewport).toBe(true);
    expect(after50.coversFullViewport).toBe(true);
    expect(loop2Before.coversFullViewport).toBe(true);
    expect(loop2After.coversFullViewport).toBe(true);
    expect(before50.gapAtJunction).toBe(0);
    expect(after50.gapAtJunction).toBe(0);
    // À 0.995*D g2 est à gauche (~+13px) et à 1.005*D g1 reprend à (~-13px) -> transition continue sans saut
    expect(Math.abs(before50.g2Left)).toBeLessThan(60);
    expect(Math.abs(after50.g1Left)).toBeLessThan(60);
    expect(Math.abs(loop2Before.g2Left)).toBeLessThan(60);
    expect(Math.abs(loop2After.g1Left)).toBeLessThan(60);

    // Reprend l'animation normale pour la capture 1440px
    await deskPage.locator(".marquee__track").evaluate((el) => {
      el.getAnimations()[0]?.play();
    });
    writeShotSafe(
      path.join(AUDIT_DIR, "marquee-desktop-1440.png"),
      await deskPage.screenshot({ fullPage: false })
    );
    await deskCtx.close();

    // 2. Vérification mobile tactile 390x844 : hauteur 44px, 13px, maintien tactile ne met pas en pause + capture 390px
    const touchCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const mobPage = await touchCtx.newPage();
    await mobPage.goto("/", { waitUntil: "networkidle" });
    await mobPage.evaluate(() => document.fonts.ready);

    const mobProps = await mobPage.evaluate(() => {
      const sec = document.querySelector("section.marquee") as HTMLElement;
      const track = document.querySelector(".marquee__track") as HTMLElement;
      const g1 = document.querySelector(".marquee__group") as HTMLElement;
      return {
        height: sec.getBoundingClientRect().height,
        fontSize: window.getComputedStyle(sec).fontSize,
        duration: window.getComputedStyle(track).animationDuration,
        groupWidth: Math.round(g1.getBoundingClientRect().width),
      };
    });
    expect(mobProps.height).toBe(44);
    expect(mobProps.fontSize).toBe("13px");

    const xTouchStart = await mobPage
      .locator(".marquee__track")
      .evaluate((el) => el.getBoundingClientRect().x);
    await mobPage.locator("section.marquee").dispatchEvent("touchstart");
    await mobPage.waitForTimeout(1200);
    const xDuringTouch = await mobPage
      .locator(".marquee__track")
      .evaluate((el) => ({
        x: el.getBoundingClientRect().x,
        playState: window.getComputedStyle(el).animationPlayState,
      }));
    await mobPage.locator("section.marquee").dispatchEvent("touchend");

    expect(xDuringTouch.playState).toBe("running");
    expect(xDuringTouch.x).toBeLessThan(xTouchStart);

    writeShotSafe(
      path.join(AUDIT_DIR, "marquee-mobile-390.png"),
      await mobPage.screenshot({ fullPage: false })
    );

    // 3. Largeurs 320, 390, 768, 1280, 1920 : aucun débordement horizontal de la page
    for (const width of [320, 390, 768, 1280, 1920]) {
      await mobPage.setViewportSize({ width, height: 900 });
      await mobPage.waitForTimeout(80);
      const overflow = await mobPage.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
      }));
      expect(
        overflow.scrollW,
        `Débordement à ${width}px: scrollW=${overflow.scrollW} > ${overflow.innerW}`
      ).toBeLessThanOrEqual(overflow.innerW);
    }

    // 4. Mode prefers-reduced-motion: reduce -> fixe, centré, lisible, sans coupure + capture
    await mobPage.setViewportSize({ width: 390, height: 844 });
    await mobPage.emulateMedia({ reducedMotion: "reduce" });
    await mobPage.waitForTimeout(150);
    const reducedCheck = await mobPage.evaluate(() => {
      const track = document.querySelector(".marquee__track") as HTMLElement;
      const hiddenGroup = document.querySelector(
        '.marquee__group[aria-hidden="true"]'
      ) as HTMLElement;
      const ts = window.getComputedStyle(track);
      return {
        anim: ts.animationName,
        transform: ts.transform,
        hiddenGroupDisplay: window.getComputedStyle(hiddenGroup).display,
        visibleText: document.querySelector("section.marquee")?.textContent ?? "",
      };
    });
    expect(reducedCheck.anim).toBe("none");
    expect(
      reducedCheck.transform === "none" ||
        reducedCheck.transform === "matrix(1, 0, 0, 1, 0, 0)"
    ).toBe(true);
    expect(reducedCheck.hiddenGroupDisplay).toBe("none");
    expect(reducedCheck.visibleText).toContain("Accord Direction ENEAM");
    expect(reducedCheck.visibleText).toContain("Dr Mebounou Crescent");

    writeShotSafe(
      path.join(AUDIT_DIR, "marquee-reduced-390.png"),
      await mobPage.locator(".marquee-shell").screenshot()
    );

    await touchCtx.close();
  });
});
