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

interface TrackSample {
  tSec: number;
  x: number;
  playState: string;
  currentTimeMs: number | null;
  sameNode: boolean;
  datasetMotion: string | null;
}

async function sampleTrack(
  page: import("@playwright/test").Page,
  tSec: number
): Promise<TrackSample> {
  return page.evaluate((t) => {
    const win = window as unknown as { __marqueeTrackRef?: Element | null };
    const track = document.querySelector(".marquee__track") as HTMLElement;
    const anim = track.getAnimations()[0];
    const rect = track.getBoundingClientRect();
    return {
      tSec: t,
      x: Math.round(rect.x * 100) / 100,
      playState: window.getComputedStyle(track).animationPlayState,
      currentTimeMs:
        anim && typeof anim.currentTime === "number"
          ? Math.round(anim.currentTime * 10) / 10
          : null,
      sameNode: win.__marqueeTrackRef === track,
      datasetMotion: document.documentElement.dataset.motion ?? null,
    };
  }, tSec);
}

test.describe("Vérifications complètes de la bannière défilante <MarqueeBanner>", () => {
  test("3.a & 3.g. continuité continue à 0, 2, 5, 10, 30 et 60 s sur ordinateur et mobile + getAnimations() à 60 s", async ({
    browser,
    browserName,
  }) => {
    test.setTimeout(150_000);
    test.skip(browserName !== "chromium", "Mesure longue 60 s exécutée sous Chromium");
    ensureDir(AUDIT_DIR);

    const deskCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const mobCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });

    const deskPage = await deskCtx.newPage();
    const mobPage = await mobCtx.newPage();

    await Promise.all([
      deskPage.goto("/", { waitUntil: "networkidle" }),
      mobPage.goto("/", { waitUntil: "networkidle" }),
    ]);
    await Promise.all([
      deskPage.evaluate(() => document.fonts.ready),
      mobPage.evaluate(() => document.fonts.ready),
    ]);

    // Enregistre la référence DOM exacte de .marquee__track pour prouver qu'aucun re-montage ne survient
    await Promise.all([
      deskPage.evaluate(() => {
        (window as unknown as { __marqueeTrackRef?: Element | null }).__marqueeTrackRef =
          document.querySelector(".marquee__track");
      }),
      mobPage.evaluate(() => {
        (window as unknown as { __marqueeTrackRef?: Element | null }).__marqueeTrackRef =
          document.querySelector(".marquee__track");
      }),
    ]);

    const targetsSec = [0, 2, 5, 10, 30, 60];
    const deskSamples: TrackSample[] = [];
    const mobSamples: TrackSample[] = [];

    const startMs = Date.now();
    for (const target of targetsSec) {
      const elapsed = Date.now() - startMs;
      const waitMs = target * 1000 - elapsed;
      if (waitMs > 0) {
        await deskPage.waitForTimeout(waitMs);
      }
      const [dSample, mSample] = await Promise.all([
        sampleTrack(deskPage, target),
        sampleTrack(mobPage, target),
      ]);
      deskSamples.push(dSample);
      mobSamples.push(mSample);
    }

    const getAnimsAt60 = (p: import("@playwright/test").Page) =>
      p.evaluate(() => {
        const track = document.querySelector(".marquee__track") as HTMLElement;
        return track.getAnimations().map((a) => {
          const effect = a.effect as KeyframeEffect | null;
          const timing = effect?.getTiming();
          return {
            animationName: (a as CSSAnimation).animationName ?? null,
            playState: a.playState,
            iterations: timing ? String(timing.iterations) : null,
            durationMs: timing ? timing.duration : null,
            currentTimeMs:
              typeof a.currentTime === "number"
                ? Math.round(a.currentTime * 10) / 10
                : null,
          };
        });
      });

    const [deskAnims60, mobAnims60] = await Promise.all([
      getAnimsAt60(deskPage),
      getAnimsAt60(mobPage),
    ]);

    console.log("TIMELINE_DESKTOP_1440:", JSON.stringify(deskSamples));
    console.log("TIMELINE_MOBILE_390:", JSON.stringify(mobSamples));
    console.log("GET_ANIMATIONS_60S_DESKTOP:", JSON.stringify(deskAnims60));
    console.log("GET_ANIMATIONS_60S_MOBILE:", JSON.stringify(mobAnims60));

    for (const list of [deskSamples, mobSamples]) {
      for (let i = 0; i < list.length; i++) {
        expect(list[i].playState).toBe("running");
        expect(list[i].sameNode).toBe(true);
        expect(list[i].datasetMotion).not.toBe("reduced");
        if (i > 0) {
          expect(list[i].x).not.toBe(list[i - 1].x);
          expect(list[i].currentTimeMs ?? 0).toBeGreaterThan(
            list[i - 1].currentTimeMs ?? 0
          );
        }
      }
    }

    expect(deskAnims60.length).toBeGreaterThanOrEqual(1);
    expect(deskAnims60[0].playState).toBe("running");
    expect(deskAnims60[0].iterations).toBe("Infinity");
    expect(mobAnims60.length).toBeGreaterThanOrEqual(1);
    expect(mobAnims60[0].playState).toBe("running");
    expect(mobAnims60[0].iterations).toBe("Infinity");

    writeShotSafe(
      path.join(AUDIT_DIR, "marquee-desktop-1440.png"),
      await deskPage.screenshot({ fullPage: false })
    );
    writeShotSafe(
      path.join(AUDIT_DIR, "marquee-mobile-390.png"),
      await mobPage.screenshot({ fullPage: false })
    );

    await deskCtx.close();
    await mobCtx.close();
  });

  test("3.b. CPU ralenti x6 + réseau lent + appareil contraint (lite, jamais reduced)", async ({
    browser,
    browserName,
  }) => {
    test.setTimeout(60_000);
    test.skip(browserName !== "chromium", "CDP throttling exécuté sous Chromium");

    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await ctx.newPage();

    // Simule un appareil contraint (deviceMemory = 1 Go, Save-Data actif)
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "deviceMemory", {
        get: () => 1,
        configurable: true,
      });
      Object.defineProperty(navigator, "connection", {
        get: () => ({ saveData: true }),
        configurable: true,
      });
    });

    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 400,
      downloadThroughput: (400 * 1024) / 8,
      uploadThroughput: (400 * 1024) / 8,
    });

    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".marquee__track");
    await page.evaluate(() => {
      (window as unknown as { __marqueeTrackRef?: Element | null }).__marqueeTrackRef =
        document.querySelector(".marquee__track");
    });
    await page.waitForTimeout(800);

    const readState = () =>
      page.evaluate(() => {
        const win = window as unknown as { __marqueeTrackRef?: Element | null };
        const track = document.querySelector(".marquee__track") as HTMLElement;
        const anim = track.getAnimations()[0];
        return {
          x: Math.round(track.getBoundingClientRect().x * 100) / 100,
          currentTimeMs:
            anim && typeof anim.currentTime === "number"
              ? Math.round(anim.currentTime * 10) / 10
              : null,
          sameNode: win.__marqueeTrackRef === track,
          playState: window.getComputedStyle(track).animationPlayState,
          motion: document.documentElement.dataset.motion ?? null,
          cigReduced: document.documentElement.dataset.cigReduced ?? null,
        };
      });

    const s0 = await readState();
    await page.waitForTimeout(3000);
    const s3 = await readState();
    await page.waitForTimeout(3000);
    const s6 = await readState();

    console.log("CPU_X6_CONSTRAINED:", JSON.stringify({ pageErrors, s0, s3, s6 }));

    expect(pageErrors).toEqual([]);
    expect(s3.motion).toBe("lite");
    expect(s6.motion).toBe("lite");
    expect(s6.cigReduced).toBeNull();
    expect(s0.sameNode).toBe(true);
    expect(s3.sameNode).toBe(true);
    expect(s6.sameNode).toBe(true);
    expect(s0.playState).toBe("running");
    expect(s3.playState).toBe("running");
    expect(s6.playState).toBe("running");
    expect(s3.currentTimeMs ?? 0).toBeGreaterThan(s0.currentTimeMs ?? 0);
    expect(s6.currentTimeMs ?? 0).toBeGreaterThan(s3.currentTimeMs ?? 0);
    expect(s3.x).toBeLessThan(s0.x);
    expect(s6.x).toBeLessThan(s3.x);

    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    await ctx.close();
  });

  test("3.c-f. double boucle sans saut, survol/toucher, reload/onglet/scroll, mode réduit et 0 débordement", async ({
    browser,
    browserName,
  }) => {
    test.setTimeout(90_000);
    test.skip(browserName !== "chromium", "Audit complet sous Chromium");
    ensureDir(AUDIT_DIR);

    // 1. Ordinateur 1440x900 : structure, vitesse ~60 px/s, double boucle -50%, survol continu
    const deskCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const deskPage = await deskCtx.newPage();
    await deskPage.goto("/", { waitUntil: "networkidle" });
    await deskPage.evaluate(() => document.fonts.ready);

    const staticProps = await deskPage.evaluate(() => {
      const section = document.querySelector("section.marquee") as HTMLElement;
      const track = document.querySelector(".marquee__track") as HTMLElement;
      const groups = Array.from(document.querySelectorAll(".marquee__group")) as HTMLElement[];
      const referrerSpan = document.querySelector(".marquee__referent") as HTMLElement;
      const s = window.getComputedStyle(section);
      const ts = window.getComputedStyle(track);
      const rs = window.getComputedStyle(referrerSpan);
      return {
        ariaLabel: section.getAttribute("aria-label"),
        bannerText: section.textContent ?? "",
        height: section.getBoundingClientRect().height,
        fontSize: s.fontSize,
        referentWeight: rs.fontWeight,
        duration: ts.animationDuration,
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

    console.log(
      "GROUP_METRICS_1440:",
      JSON.stringify({
        groupWidthPx: staticProps.group1Width,
        cssDuration: staticProps.duration,
        effectivePxPerSec:
          Math.round(
            (staticProps.group1Width / (parseFloat(staticProps.duration) || 46)) * 10
          ) / 10,
      })
    );

    // Survol continu
    const xHoverStart = await deskPage
      .locator(".marquee__track")
      .evaluate((el) => el.getBoundingClientRect().x);
    await deskPage.locator("section.marquee").hover();
    await deskPage.waitForTimeout(2000);
    const xHoverEnd = await deskPage
      .locator(".marquee__track")
      .evaluate((el) => ({
        x: el.getBoundingClientRect().x,
        playState: window.getComputedStyle(el).animationPlayState,
      }));
    expect(xHoverEnd.playState).toBe("running");
    expect(xHoverEnd.x).not.toBe(xHoverStart);

    // Double boucle -50% sans saut ni espace vide
    const durationMs = (parseFloat(staticProps.duration) || 46) * 1000;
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
    expect(Math.abs(before50.g2Left)).toBeLessThan(60);
    expect(Math.abs(after50.g1Left)).toBeLessThan(60);
    expect(Math.abs(loop2Before.g2Left)).toBeLessThan(60);
    expect(Math.abs(loop2After.g1Left)).toBeLessThan(60);

    await deskPage.locator(".marquee__track").evaluate((el) => {
      el.getAnimations()[0]?.play();
    });

    // 3.f. Actualisation, changement d'onglet aller-retour, et défilement bas puis haut
    await deskPage.reload({ waitUntil: "networkidle" });
    const otherTab = await deskCtx.newPage();
    await otherTab.goto("/faq", { waitUntil: "domcontentloaded" });
    await otherTab.bringToFront();
    await otherTab.waitForTimeout(800);
    await deskPage.bringToFront();
    await otherTab.close();

    await deskPage.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await deskPage.waitForTimeout(400);
    await deskPage.evaluate(() => window.scrollTo(0, 0));

    const afterLifecycle1 = await deskPage.locator(".marquee__track").evaluate((el) => ({
      x: el.getBoundingClientRect().x,
      playState: window.getComputedStyle(el).animationPlayState,
    }));
    await deskPage.waitForTimeout(1200);
    const afterLifecycle2 = await deskPage.locator(".marquee__track").evaluate((el) => ({
      x: el.getBoundingClientRect().x,
      playState: window.getComputedStyle(el).animationPlayState,
    }));

    expect(afterLifecycle1.playState).toBe("running");
    expect(afterLifecycle2.playState).toBe("running");
    expect(afterLifecycle2.x).not.toBe(afterLifecycle1.x);

    await deskCtx.close();

    // 2. Mobile 390x844 : toucher ne met pas en pause, débordements, prefers-reduced-motion et bouton utilisateur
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
    const xDuringTouch = await mobPage.locator(".marquee__track").evaluate((el) => ({
      x: el.getBoundingClientRect().x,
      playState: window.getComputedStyle(el).animationPlayState,
    }));
    await mobPage.locator("section.marquee").dispatchEvent("touchend");

    expect(xDuringTouch.playState).toBe("running");
    expect(xDuringTouch.x).toBeLessThan(xTouchStart);

    // 3.e (partie 1) : bouton « Réduire les animations » du pied de page -> statique et lisible
    const footer = mobPage.locator("footer");
    const reduceBtn = footer.getByRole("button", { name: /Réduire|Animations réduites/i });
    await reduceBtn.scrollIntoViewIfNeeded();
    await reduceBtn.tap();
    await expect(mobPage.locator("html")).toHaveAttribute("data-cig-user-reduced", "true");

    const btnReducedCheck = await mobPage.evaluate(() => {
      const track = document.querySelector(".marquee__track") as HTMLElement;
      const ts = window.getComputedStyle(track);
      return {
        anim: ts.animationName,
        transform: ts.transform,
        text: document.querySelector("section.marquee")?.textContent ?? "",
      };
    });
    expect(btnReducedCheck.anim).toBe("none");
    expect(
      btnReducedCheck.transform === "none" ||
        btnReducedCheck.transform === "matrix(1, 0, 0, 1, 0, 0)"
    ).toBe(true);
    expect(btnReducedCheck.text).toContain("Accord Direction ENEAM");

    // Désactive le bouton pour tester l'état normal puis prefers-reduced-motion
    await reduceBtn.tap();
    await mobPage.waitForTimeout(150);

    // Largeurs 320, 390, 768, 1280, 1920 : aucun débordement horizontal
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

    // 3.e (partie 2) : prefers-reduced-motion: reduce -> fixe, centré, lisible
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
