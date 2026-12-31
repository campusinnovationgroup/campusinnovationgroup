import fs from "fs";
import path from "path";
import { expect, test, type Page } from "@playwright/test";

const WIDTH_MATRIX = [
  { name: "320", width: 320, height: 720, isMobile: true },
  { name: "360", width: 360, height: 780, isMobile: true },
  { name: "375", width: 375, height: 812, isMobile: true },
  { name: "390", width: 390, height: 844, isMobile: true },
  { name: "414", width: 414, height: 896, isMobile: true },
  { name: "568-landscape-320", width: 568, height: 320, isMobile: true },
  { name: "844-landscape-390", width: 844, height: 390, isMobile: true },
  { name: "600", width: 600, height: 900, isMobile: true },
  { name: "768", width: 768, height: 1024, isMobile: true },
  { name: "820", width: 820, height: 1180, isMobile: true },
  { name: "1024", width: 1024, height: 768, isMobile: false },
  { name: "1280", width: 1280, height: 800, isMobile: false },
  { name: "1440", width: 1440, height: 900, isMobile: false },
  { name: "1920", width: 1920, height: 1080, isMobile: false },
] as const;

const PUBLIC_ROUTES = [
  "/",
  "/programme",
  "/histoire",
  "/mentors",
  "/partenaires",
  "/faq",
  "/postuler",
  "/mentions-legales",
  "/confidentialite",
  "/admin/login",
] as const;

const AFTER_SHOTS_DIR = path.resolve("docs/responsive-audit/after");

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function auditCurrentPageLayout(page: Page) {
  return page.evaluate(() => {
    const docEl = document.documentElement;
    const scrollW = docEl.scrollWidth;
    const innerW = window.innerWidth;

    const smallInputs: Array<{ id: string; tag: string; fontSize: number }> = [];
    document.querySelectorAll("input, textarea, select").forEach((el) => {
      if (!(el instanceof HTMLElement)) return;
      if (el.getAttribute("tabindex") === "-1") return; // honeypot sr-only
      if (
        el instanceof HTMLInputElement &&
        (el.type === "radio" || el.type === "checkbox" || el.type === "hidden")
      ) {
        return;
      }
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return;
      const fsPx = parseFloat(style.fontSize);
      if (Number.isFinite(fsPx) && fsPx < 16) {
        smallInputs.push({
          id: el.id || el.getAttribute("name") || el.tagName,
          tag: el.tagName,
          fontSize: fsPx,
        });
      }
    });

    // Vérifie les cibles tactiles autonomes (boutons, contrôles de formulaire, liens non inline-prose)
    const smallTargets: Array<{ label: string; width: number; height: number }> = [];
    const targetBoxes: Array<{
      label: string;
      isPinned: boolean;
      top: number;
      left: number;
      right: number;
      bottom: number;
    }> = [];

    document
      .querySelectorAll(
        'a, button, select, summary, [role="checkbox"], input:not([type="hidden"]):not([tabindex="-1"])'
      )
      .forEach((el) => {
        if (!(el instanceof HTMLElement)) return;
        const style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") return;
        if (el.className && String(el.className).includes("sr-only")) return;

        // Pour un bouton radio natif enveloppé par <label>, le <label> porte la zone tactile >= 48px
        if (el instanceof HTMLInputElement && el.type === "radio") {
          const parentLabel = el.closest("label");
          if (parentLabel) {
            const labelRect = parentLabel.getBoundingClientRect();
            if (labelRect.width >= 44 && labelRect.height >= 44) {
              return;
            }
          }
        }

        // Liens purement inline dans un paragraphe (<p> ou <label>) : exemptés de 44x44px strict selon WCAG 2.5.8 Target Size
        if (
          el.tagName === "A" &&
          (el.closest("p") || el.closest("label")) &&
          !el.closest("nav") &&
          !el.closest("footer")
        ) {
          return;
        }

        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const label =
          el.getAttribute("aria-label") ||
          el.textContent?.trim().slice(0, 40) ||
          el.id ||
          el.tagName;

        let isPinned = false;
        let cur: HTMLElement | null = el;
        while (cur) {
          const pos = window.getComputedStyle(cur).position;
          if (pos === "fixed" || pos === "sticky") {
            isPinned = true;
            break;
          }
          cur = cur.parentElement;
        }

        if (rect.width < 43.5 || rect.height < 43.5) {
          smallTargets.push({
            label,
            width: Math.round(rect.width * 10) / 10,
            height: Math.round(rect.height * 10) / 10,
          });
        }

        targetBoxes.push({
          label,
          isPinned,
          top: rect.top,
          left: rect.left,
          right: rect.right,
          bottom: rect.bottom,
        });
      });

    // Vérifie qu'aucune paire de cibles autonomes dans la même couche de défilement ne se touche (< 8px)
    const tightSpacing: Array<{ a: string; b: string; gap: number }> = [];
    for (let i = 0; i < targetBoxes.length; i++) {
      for (let j = i + 1; j < targetBoxes.length; j++) {
        const a = targetBoxes[i];
        const b = targetBoxes[j];
        // Une barre collante/fixe (en-tête fixe ou boutons collants en bas) est dans une couche distincte du flux scrollable
        if (a.isPinned !== b.isPinned) {
          continue;
        }
        // Ignore si l'une contient l'autre ou correspond au même bloc parent/enfant
        if (
          a.left <= b.left &&
          a.right >= b.right &&
          a.top <= b.top &&
          a.bottom >= b.bottom
        ) {
          continue;
        }
        const dx = Math.max(0, b.left - a.right, a.left - b.right);
        const dy = Math.max(0, b.top - a.bottom, a.top - b.bottom);
        const gap = Math.hypot(dx, dy);
        if (gap < 7.5 && Math.abs(a.top - b.top) < 120) {
          tightSpacing.push({
            a: a.label,
            b: b.label,
            gap: Math.round(gap * 10) / 10,
          });
        }
      }
    }

    const viewportMeta =
      document
        .querySelector('meta[name="viewport"]')
        ?.getAttribute("content") ?? "";

    return {
      scrollW,
      innerW,
      hasOverflow: scrollW > innerW,
      smallInputs,
      smallTargets,
      tightSpacing,
      viewportMeta,
    };
  });
}

test.describe("Audit responsivité et accessibilité multi-largeurs", () => {
  test("vérifie l'absence de défilement horizontal, les cibles >= 44px et les champs >= 16px sur toutes les largeurs", async ({
    page,
    browserName,
  }) => {
    test.setTimeout(360_000);
    if (browserName === "chromium") {
      ensureDir(AFTER_SHOTS_DIR);
    }

    const cspViolations: string[] = [];
    await page.addInitScript(() => {
      (window as unknown as { __cspViolations?: string[] }).__cspViolations = [];
      document.addEventListener("securitypolicyviolation", (event) => {
        (
          window as unknown as { __cspViolations: string[] }
        ).__cspViolations.push(`${event.violatedDirective}:${event.blockedURI}`);
      });
    });

    for (const vp of WIDTH_MATRIX) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of PUBLIC_ROUTES) {
        // Sur WebKit / Firefox on échantillonne toutes les pages aux largeurs représentatives pour rester rapide et exhaustif sur Chromium
        const shouldTestAllRoutes =
          browserName === "chromium" ||
          ["320", "375", "768", "1024", "1280", "1920", "568-landscape-320"].includes(
            vp.name
          );
        if (!shouldTestAllRoutes && route !== "/") continue;

        await page.goto(route, { waitUntil: "domcontentloaded" });
        await page.waitForFunction(
          () =>
            document.readyState === "interactive" ||
            document.readyState === "complete"
        );
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(80);

        const metrics = await auditCurrentPageLayout(page);
        expect(
          metrics.hasOverflow,
          `[${browserName} ${vp.name}] Débordement horizontal sur ${route}: scrollW=${metrics.scrollW} > innerW=${metrics.innerW}`
        ).toBe(false);

        expect(
          metrics.smallInputs,
          `[${browserName} ${vp.name}] Champ < 16px sur ${route}: ${JSON.stringify(metrics.smallInputs)}`
        ).toEqual([]);

        expect(
          metrics.smallTargets,
          `[${browserName} ${vp.name}] Cibles < 44x44 sur ${route}: ${JSON.stringify(metrics.smallTargets)}`
        ).toEqual([]);

        expect(
          metrics.tightSpacing,
          `[${browserName} ${vp.name}] Espacement < 8px entre cibles sur ${route}: ${JSON.stringify(metrics.tightSpacing)}`
        ).toEqual([]);

        expect(metrics.viewportMeta).not.toContain("user-scalable=no");
        expect(metrics.viewportMeta).not.toContain("maximum-scale=1");

        const pageCsp = await page.evaluate(
          () => (window as unknown as { __cspViolations?: string[] }).__cspViolations ?? []
        );
        if (pageCsp.length > 0) {
          cspViolations.push(`${route}@${vp.name}:${pageCsp.join(",")}`);
        }
      }

      if (browserName === "chromium") {
        if (["320", "375", "768", "1280", "1920", "844-landscape-390"].includes(vp.name)) {
          await page.goto("/", { waitUntil: "load" });
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({
            path: path.join(AFTER_SHOTS_DIR, `home-${vp.name}.png`),
            fullPage: false,
          });
        }
        if (["320", "375"].includes(vp.name)) {
          await page.goto("/partenaires", { waitUntil: "load" });
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({
            path: path.join(AFTER_SHOTS_DIR, `partenaires-${vp.name}.png`),
          });
          await page.goto("/confidentialite", { waitUntil: "load" });
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({
            path: path.join(AFTER_SHOTS_DIR, `confidentialite-${vp.name}.png`),
          });
          await page.goto("/admin/login", { waitUntil: "load" });
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({
            path: path.join(AFTER_SHOTS_DIR, `admin-login-${vp.name}.png`),
          });
        }
      }
    }

    expect(cspViolations, `Violations CSP détectées: ${cspViolations.join("; ")}`).toEqual([]);
  });

  test("vérifie les 7 étapes du formulaire /postuler à 320px, 375px et 1280px + focus sur la première erreur", async ({
    page,
    browserName,
  }) => {
    test.setTimeout(90_000);
    for (const vp of [
      { name: "320", width: 320, height: 720 },
      { name: "375", width: 375, height: 812 },
      { name: "1280", width: 1280, height: 800 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/postuler", { waitUntil: "domcontentloaded" });
      await page.evaluate(() => {
        window.localStorage.clear();
        return document.fonts.ready;
      });
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      await page.locator("#full_name").waitFor({ state: "visible" });

      // Teste que le clic sur Suivant sans remplir donne le focus au 1er champ en erreur
      await page.getByRole("button", { name: "Suivant" }).click();
      await expect(page.locator("#full_name")).toBeFocused();
      await expect(page.locator("#full_name-error")).toBeVisible();

      if (browserName === "chromium" && vp.name === "320") {
        await page.screenshot({
          path: path.join(AFTER_SHOTS_DIR, "postuler-step1-320.png"),
        });
      }

      // Vérifie qu'un champ focalisé reste dégagé de l'en-tête fixe et de la barre collante en bas (scroll-margin)
      await page.locator("#full_name").scrollIntoViewIfNeeded();
      await page.locator("#email").focus();
      await page.waitForTimeout(80);
      const emailVisibilityCheck = await page.evaluate(() => {
        const headerEl = document.querySelector("header");
        const headerBottom = headerEl
          ? Math.max(0, headerEl.getBoundingClientRect().bottom)
          : 0;
        const stickyEl = document.getElementById("wizard-sticky-actions");
        const bottomLimit = stickyEl
          ? stickyEl.getBoundingClientRect().top
          : window.innerHeight;
        const elRect = document.querySelector("#email")?.getBoundingClientRect();
        if (!elRect) return false;
        return elRect.top >= headerBottom && elRect.bottom <= bottomLimit;
      });
      expect(emailVisibilityCheck).toBe(true);

      // Remplit l'étape 1
      await page.fill("#full_name", "Kossi Jean-Marc Ahouansou");
      await page.locator('label[for="gender-Homme"]').click();
      await page.fill("#email", "kossi.ahouansou@example.bj");
      await page.fill("#phone", "+229 01 56 72 22 57");
      await page.fill("#field_of_study", "Gestion financière");
      await page.selectOption("#study_level", "Licence 3");
      await page.fill("#academic_year", "2026-2027");

      const step1Audit = await auditCurrentPageLayout(page);
      expect(step1Audit.hasOverflow).toBe(false);

      await page.getByRole("button", { name: "Suivant" }).click();
      await expect(
        page.getByRole("heading", { name: "Bootcamp", exact: true })
      ).toBeVisible();

      if (browserName === "chromium" && vp.name === "375") {
        await page.screenshot({
          path: path.join(AFTER_SHOTS_DIR, "postuler-step2-375.png"),
        });
      }

      const step2Audit = await auditCurrentPageLayout(page);
      expect(step2Audit.hasOverflow).toBe(false);

      // Remplit l'étape 2
      await page.locator('label[for="available_all_three_days-Oui"]').click();
      await page.locator('label[for="participation_mode-avec_idee"]').click();
      await page.locator('label[for^="domains-Sant_"]').click();
      await page.fill(
        "#problem_statement",
        "Les petites cliniques peinent à retrouver rapidement les dossiers patients."
      );
      await page.fill(
        "#problem_evidence",
        "Enquête directe auprès de 10 agents de santé à Abomey-Calavi."
      );
      await page.fill("#skills", "Analyse de données et gestion de projet.");
      await page.fill(
        "#motivation",
        "Je veux tester cette solution concrète durant les trois jours du bootcamp."
      );
      await page.locator('label[for="team_status-seul"]').click();

      // Passe aux étapes 3, 4, 5, 6, 7 et vérifie scrollWidth <= innerWidth à chaque étape
      for (const expectedStep of [
        "Parcours",
        "Diagnostic",
        "Vision CIG",
        "Fellows & ambition",
        "Envoi",
      ]) {
        await page.getByRole("button", { name: "Suivant" }).click();
        await expect(
          page.getByRole("heading", { name: expectedStep })
        ).toBeVisible();
        const audit = await auditCurrentPageLayout(page);
        expect(
          audit.hasOverflow,
          `Débordement sur /postuler étape ${expectedStep} @${vp.name}`
        ).toBe(false);
        expect(audit.smallTargets).toEqual([]);
      }

      if (browserName === "chromium" && vp.name === "320") {
        await page.screenshot({
          path: path.join(AFTER_SHOTS_DIR, "postuler-step7-320.png"),
        });
      }
    }
  });

  test("vérifie le menu mobile (plein écran, piège focus, Échap, clic extérieur, blocage scroll, bouton Postuler)", async ({
    page,
    browserName,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);

    // Le bouton Postuler est visible directement dans l'en-tête
    const headerPostuler = page
      .locator("header")
      .getByRole("link", { name: "Postuler", exact: true });
    await expect(headerPostuler).toBeVisible();

    const toggleBtn = page.getByRole("button", { name: /Ouvrir le menu/i });
    await toggleBtn.click();

    const drawer = page.locator("#mobile-navigation-drawer");
    await expect(drawer).toBeVisible();

    if (browserName === "chromium") {
      await page.screenshot({
        path: path.join(AFTER_SHOTS_DIR, "menu-open-375.png"),
      });
    }

    // Défilement du fond bloqué
    const bodyOverflow = await page.evaluate(() => document.body.style.overflow);
    expect(bodyOverflow).toBe("hidden");

    // Le bouton Postuler reste visible dans l'en-tête et dans le menu
    await expect(headerPostuler).toBeVisible();
    await expect(
      drawer.getByRole("link", { name: "Postuler", exact: true })
    ).toBeVisible();

    // Piège du focus : Tab cycle uniquement dans #mobile-navigation-drawer
    const focusInsideDrawer = new Set<string>();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      const activeText = await page.evaluate(() => {
        const el = document.activeElement;
        const inDrawer = Boolean(el?.closest("#mobile-navigation-drawer"));
        return `${inDrawer}:${el?.textContent?.trim() ?? ""}`;
      });
      expect(activeText.startsWith("true:")).toBe(true);
      focusInsideDrawer.add(activeText);
    }
    expect(focusInsideDrawer.size).toBeGreaterThanOrEqual(3);

    // Fermeture par touche Échap
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    const restoredOverflow = await page.evaluate(() => document.body.style.overflow);
    expect(restoredOverflow).toBe("");

    // Fermeture par clic extérieur (clic sur une zone neutre de l'en-tête fixe hors liens/boutons)
    await toggleBtn.click();
    await expect(drawer).toBeVisible();
    const gapPoint = await page.evaluate(() => {
      const header = document.querySelector("header");
      const logo = header?.querySelector('a[href="/"]')?.getBoundingClientRect();
      const postuler = header
        ?.querySelector('a[href="/postuler"]')
        ?.getBoundingClientRect();
      if (logo && postuler && postuler.left > logo.right + 4) {
        return {
          x: Math.round((logo.right + postuler.left) / 2),
          y: Math.round(logo.top + logo.height / 2),
        };
      }
      return { x: 220, y: 12 };
    });
    await page.mouse.click(gapPoint.x, gapPoint.y);
    await expect(drawer).toBeHidden();

    // Fermeture par le bouton Fermer
    await toggleBtn.click();
    await expect(drawer).toBeVisible();
    await page.getByRole("button", { name: "Fermer le menu mobile" }).click();
    await expect(drawer).toBeHidden();
  });

  test("vérifie lien d'évitement clavier, zoom texte 200% et prefers-reduced-motion", async ({
    page,
    browserName,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);

    // Premier Tab (Option+Tab sous Safari/WebKit) -> lien d'évitement "Aller au contenu principal"
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    const skipFocused = await page.evaluate(() =>
      document.activeElement?.textContent?.trim()
    );
    expect(skipFocused).toBe("Aller au contenu principal");

    // prefers-reduced-motion désactive les animations CSS
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const animDuration = await page.evaluate(() => {
      const els = Array.from(
        document.querySelectorAll(".cig-hero-word, .cig-hero-eyebrow, .cig-cta-pulse")
      );
      let maxD = 0;
      for (const el of els) {
        const d = parseFloat(window.getComputedStyle(el).animationDuration) || 0;
        if (d > maxD) maxD = d;
      }
      return maxD;
    });
    expect(animDuration).toBeLessThanOrEqual(0.05);

    // Simulation taille texte 200% sur 375px sans défilement horizontal
    await page.setViewportSize({ width: 375, height: 812 });
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    const zoomedOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(zoomedOverflow).toBe(false);
  });
});
