import fs from "fs";
import path from "path";
import { expect, test } from "@playwright/test";

const SHOTS_DIR = path.resolve("docs/step-a-audit");

test.beforeAll(() => {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
});

for (const vp of [
  { name: "390", width: 390, height: 844 },
  { name: "1440", width: 1440, height: 900 },
]) {
  test(`captures et validation /postuler (bootcamp) + /postuler?profil=fellow @${vp.name}px`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // Interception réseau des envois API pour valider l'UI sans polluer la base live
    const capturedPayloads: Record<string, unknown>[] = [];
    await page.route("**/api/applications", async (route) => {
      const postData = route.request().postDataJSON() as Record<string, unknown>;
      capturedPayloads.push(postData);
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({ ok: true }),
      });
    });

    // --- 1. Parcours Bootcamp (/postuler) ---
    await page.goto("/postuler", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.localStorage.clear());
    await page.reload({ waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);

    await expect(page.getByText("Environ 4 minutes")).toBeVisible();
    await expect(page.locator("#academic_year")).toHaveCount(0);
    await expect(page.locator("#university")).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);

    await page.screenshot({
      path: path.join(SHOTS_DIR, `bootcamp-etape-1-${vp.name}.png`),
    });

    await page.fill("#full_name", "Kossi Jean-Marc Ahouansou");
    await page.fill("#email", "kossi.min@example.bj");
    await page.fill("#phone", "+229 01 56 72 22 57");
    await page.fill("#field_of_study", "Gestion financière");
    await page.selectOption("#study_level", "Licence 3");
    await page.getByRole("button", { name: "Suivant" }).click();

    await expect(
      page.getByRole("heading", { name: "Votre candidature", exact: true })
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);

    await page.screenshot({
      path: path.join(SHOTS_DIR, `bootcamp-etape-2-${vp.name}.png`),
    });

    await page.locator('label[for="available_all_three_days-Oui"]').click();
    await page.locator('label[for="participation_mode-sans_idee"]').click();
    await page.locator('label[for^="domains-Sant_"]').click();
    await page.locator('label[for^="skills_list-Gestion_"]').click();
    await page.locator('label[for="team_status-seul"]').click();
    await page.fill(
      "#motivation",
      "Je souhaite participer au bootcamp pour apprendre sur le terrain."
    );

    await page.getByRole("button", { name: "Suivant" }).click();
    await expect(
      page.getByRole("heading", { name: "Envoi", exact: true })
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);

    await page.screenshot({
      path: path.join(SHOTS_DIR, `bootcamp-etape-finale-${vp.name}.png`),
    });

    await page.locator("#wants_fellow").click();
    await page.locator("#consent_privacy").click();
    await page.getByRole("button", { name: "Envoyer ma candidature" }).click();
    await page.waitForURL("**/postuler/confirmation");

    await expect(
      page.getByText(/Si vous êtes retenu\(e\), vous recevrez un e-mail/)
    ).toBeVisible();
    if (vp.name === "390") {
      await page.screenshot({
        path: path.join(SHOTS_DIR, "confirmation-390.png"),
        fullPage: true,
      });
    }

    expect(capturedPayloads[0]).toMatchObject({
      wants_bootcamp: true,
      wants_fellow: true,
      participation_mode: "sans_idee",
    });

    // --- 2. Parcours Fellow (/postuler?profil=fellow) + option bootcamp ---
    await page.goto("/postuler?profil=fellow", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.localStorage.clear());
    await page.reload({ waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);

    await page.fill("#full_name", "Adjo Nadège Sègbè");
    await page.fill("#email", "nadege.fellow@example.bj");
    await page.fill("#phone", "+229 01 56 72 22 58");
    await page.fill("#field_of_study", "Statistiques");
    await page.selectOption("#study_level", "Master 1");
    await page.getByRole("button", { name: "Suivant" }).click();

    await expect(
      page.getByRole("heading", { name: "CIG Innovation Fellows", exact: true })
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);

    await page.screenshot({
      path: path.join(SHOTS_DIR, `fellow-etape-2-${vp.name}.png`),
    });

    await page.locator('label[for="q5_1-Oui__pleinement"]').click();
    await page
      .locator(
        'label[for="q5_2-Organisation_d_activit_s_et_de_bootcamps"]'
      )
      .click();
    await page.locator('label[for="q5_5-Entre_2_et_5_heures"]').click();
    await page
      .locator(
        'label[for="q5_6-Membre_de_l__quipe_d_organisation"]'
      )
      .click();
    await page.fill(
      "#fellow_q6_3",
      "Organiser des ateliers pour les filières de l'ENEAM."
    );

    // Vérifier qu'en cochant « Je souhaite aussi participer au bootcamp », l'étape 3 bootcamp s'affiche
    await page.locator('label[for="wants_bootcamp"]').click();
    await page.getByRole("button", { name: "Suivant" }).click();
    await expect(
      page.getByRole("heading", { name: "Votre candidature", exact: true })
    ).toBeVisible();
  });
}
