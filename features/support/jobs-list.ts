import type { Locator } from "playwright";
import type { CustomWorld } from "./world";
import { t } from "../../infrastructure/i18n/translations";

const JOB_TABS = [
  t.serviceProposals.jobs.tabs.to_close,
  t.serviceProposals.jobs.tabs.agenda,
  t.serviceProposals.jobs.tabs.proposals,
  t.serviceProposals.jobs.tabs.history,
];

export async function openJobsTab(world: CustomWorld, tabLabel: string): Promise<void> {
  const tab = world.page.getByRole("tab", { name: new RegExp(`^${tabLabel}`) });
  await tab.waitFor({ state: "visible", timeout: 10_000 });
  // The default tab depends on the job progress loaded after hydration, so
  // choose the tab explicitly once the page settled instead of trusting the
  // server-rendered selection.
  await world.page.waitForLoadState("networkidle", { timeout: 2_000 }).catch(() => undefined);
  await tab.click();
  for (let attempt = 0; attempt < 5; attempt++) {
    if ((await tab.getAttribute("aria-selected")) === "true") return;
    await world.page.waitForTimeout(150);
    await tab.click();
  }
}

/**
 * Jobs live in the tab that matches their moment (proposal, agenda, to close,
 * history). Goes through the tabs until the wanted row shows up.
 */
export async function showJob(world: CustomWorld, matching?: string | RegExp): Promise<Locator> {
  await world.page.getByRole("tablist").waitFor({ state: "visible", timeout: 10_000 });
  for (const tabLabel of JOB_TABS) {
    await openJobsTab(world, tabLabel);
    const rows = world.page.getByTestId("proposal-card");
    const row = matching ? rows.filter({ hasText: matching }).first() : rows.first();
    if (await row.isVisible().catch(() => false)) return row;
    await row.waitFor({ state: "visible", timeout: 800 }).catch(() => undefined);
    if (await row.isVisible().catch(() => false)) return row;
  }
  throw new Error(`No se encontró el trabajo${matching ? ` "${matching}"` : ""} en ninguna pestaña`);
}
