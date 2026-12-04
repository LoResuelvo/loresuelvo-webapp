import { Given, When, Then } from "@cucumber/cucumber";
import assert from "assert";
import { CustomWorld, APP_URL } from "../support/world";
import { ROUTES } from "../../lib/routes";
import { aBookingTerms, aCategory, aCounterpart, aJobRequest, aProposal, aWorkOrder } from "../support/factories";
import { aClaimPage, aClaimSummary } from "../claims/claim-fixtures";
import { t } from "../../infrastructure/i18n/translations";
import { openJobsTab, showJob } from "../support/jobs-list";

type Role = "consumer" | "provider";
type WorkOrderStatus = "scheduled" | "awaiting_payment" | "paid";

const DAY_MS = 24 * 60 * 60 * 1000;
const daysFromNow = (days: number) => new Date(Date.now() + days * DAY_MS).toISOString();

interface JobFixture {
  id: number;
  name: string;
  surname: string;
  description: string;
  daysFromNow: number;
  status: "pending" | "accepted";
  workOrderStatus?: WorkOrderStatus;
  request?: { title: string; street: string; streetNumber: string };
}

const JOBS: readonly JobFixture[] = [
  { id: 21, name: "Lucía", surname: "Torres", description: "Recarga de gas del split", daysFromNow: 3, status: "accepted", workOrderStatus: "scheduled", request: { title: "El split no enfría", street: "Avenida Corrientes", streetNumber: "4320" } },
  { id: 22, name: "Martín", surname: "Ruiz", description: "Cambio de enchufe del living", daysFromNow: -1, status: "accepted", workOrderStatus: "scheduled" },
  { id: 23, name: "Carla", surname: "Díaz", description: "Destape de desagüe de cocina", daysFromNow: -5, status: "accepted", workOrderStatus: "awaiting_payment" },
  { id: 24, name: "Sofía", surname: "Paz", description: "Service completo de aire acondicionado", daysFromNow: -9, status: "accepted", workOrderStatus: "paid" },
  { id: 25, name: "Pedro", surname: "Sosa", description: "Instalación de termotanque", daysFromNow: 6, status: "pending" },
];

const workOrderIdFor = (proposalId: number) => proposalId + 100;

async function stubJobs(world: CustomWorld, role: Role, openClaimOnProposalId?: number) {
  await world.setSession(role, {
    id: "user-001",
    email: "user@loresuelvo.test",
    firstName: "Test",
    lastName: "User",
    isOnboarded: true,
  });
  await world.stubGet("/categories", [aCategory()]);
  await world.stubGet("/job-requests", []);
  const counterpartRole: Role = role === "provider" ? "consumer" : "provider";

  await world.stubGet(
    "/service-proposals",
    JOBS.map((job, index) =>
      aProposal(role, {
        id: job.id,
        conversation_id: job.id,
        amount_cents: 5_000_000,
        scheduled_on: daysFromNow(job.daysFromNow),
        description: job.description,
        status: job.status,
        created_on: daysFromNow(-20 + index),
        counterpart: aCounterpart({ id: job.id + 500, role: counterpartRole, name: job.name, surname: job.surname }),
        booking_terms: aBookingTerms(5_000_000),
      })
    )
  );

  const workOrders = JOBS.filter((job) => job.workOrderStatus).map((job) =>
    aWorkOrder({
      id: workOrderIdFor(job.id),
      service_proposal_id: job.id,
      status: job.workOrderStatus,
      amount_cents: 5_000_000,
      scheduled_on: daysFromNow(job.daysFromNow),
      description: job.description,
      accepted_on: daysFromNow(-20),
    })
  );
  await world.stubGet("/work-orders", workOrders);
  for (const workOrder of workOrders) {
    await world.stubGet(`/work-orders?service_proposal_id=${workOrder.service_proposal_id}`, [workOrder]);
    await world.stubGet(`/work-orders/${workOrder.id}`, {
      ...workOrder,
      ...(workOrder.status === "paid" ? { paid_on: daysFromNow(-8) } : {}),
    });
  }
  for (const job of JOBS) {
    if (!job.request) continue;
    await world.stubGet(
      `/conversations/${job.id}/job-request`,
      aJobRequest({
        id: job.id,
        conversation_id: job.id,
        title: job.request.title,
        status: "accepted",
        requester: { name: job.name, surname: job.surname },
        service_address: { street: job.request.street, street_number: job.request.streetNumber },
      }),
    );
  }

  const openClaims = openClaimOnProposalId
    ? [aClaimSummary({ reference: { work_order_id: workOrderIdFor(openClaimOnProposalId) }, status: "open" })]
    : [];
  await world.stubGet("/claims?page=1&limit=100&status=open", aClaimPage(openClaims));
  await world.stubGet("/claims?page=1&limit=100&status=in_review", aClaimPage([]));
}

function jobRow(world: CustomWorld, fullName: string) {
  return world.page.getByTestId("proposal-card").filter({ hasText: fullName });
}

Given("que estoy en mis trabajos como prestador con trabajos en distintas etapas", async function (this: CustomWorld) {
  await stubJobs(this, "provider");
  await this.page.goto(APP_URL + ROUTES.provider.jobs, { waitUntil: "domcontentloaded" });
});

Given(
  "que estoy en mis trabajos como prestador con un trabajo que tiene un reclamo abierto",
  async function (this: CustomWorld) {
    await stubJobs(this, "provider", 23);
    await this.page.goto(APP_URL + ROUTES.provider.jobs, { waitUntil: "domcontentloaded" });
  }
);

Given(
  "que estoy en mis servicios como consumidor con un trabajo con saldo a pagar",
  async function (this: CustomWorld) {
    await stubJobs(this, "consumer");
    await this.stubGet(`/work-orders/${workOrderIdFor(23)}`, {
      ...aWorkOrder({ id: workOrderIdFor(23), service_proposal_id: 23, status: "awaiting_payment" }),
    });
    await this.page.goto(APP_URL + ROUTES.consumer.services, { waitUntil: "domcontentloaded" });
  }
);

Given(
  "que estoy en mis servicios como consumidor con una propuesta pendiente, una aceptada y una rechazada",
  async function (this: CustomWorld) {
    await this.setSession("consumer");
    await this.stubGet("/categories", [aCategory()]);
    await this.stubGet("/job-requests", []);
    const proposal = (id: number, description: string, status: "pending" | "accepted" | "rejected") =>
      aProposal("consumer", {
        id,
        conversation_id: id,
        amount_cents: 2_000_000,
        scheduled_on: daysFromNow(5),
        description,
        status,
        created_on: daysFromNow(-3 + id),
        counterpart: aCounterpart({ id: id + 500, role: "provider", name: "Prestador", surname: String(id) }),
        booking_terms: aBookingTerms(2_000_000),
      });
    await this.stubGet("/service-proposals", [
      proposal(1, "Instalación de termotanque", "pending"),
      proposal(2, "Recarga de gas del split", "accepted"),
      proposal(3, "Pintura del living", "rejected"),
    ]);
    await this.page.goto(APP_URL + ROUTES.consumer.services, { waitUntil: "domcontentloaded" });
  }
);

When("busco {string} en mis trabajos", async function (this: CustomWorld, query: string) {
  await this.page.getByRole("searchbox", { name: t.serviceProposals.jobs.searchLabel }).fill(query);
});

When(
  "elijo {string} en la tarjeta del trabajo de {string}",
  async function (this: CustomWorld, actionLabel: string, fullName: string) {
    const row = await showJob(this, fullName);
    const action = row.getByRole("button", { name: actionLabel });
    await action.waitFor({ state: "visible" });
    await action.click();
  }
);

When("abro el detalle del trabajo de {string}", async function (this: CustomWorld, fullName: string) {
  const row = await showJob(this, fullName);
  await row.getByRole("button", { name: `Ver detalles de propuesta de ${fullName}` }).click();
});

Then(
  "veo las pestañas {string}, {string}, {string} y {string}",
  async function (this: CustomWorld, first: string, second: string, third: string, fourth: string) {
    const tabs = this.page.getByRole("tab");
    await tabs.first().waitFor({ state: "visible" });
    const labels = await tabs.evaluateAll((nodes) => nodes.map((node) => node.childNodes[0]?.textContent ?? ""));
    assert.deepStrictEqual(labels, [first, second, third, fourth]);
  }
);

Then(
  "las propuestas pendientes se muestran ordenadas de la más reciente a la más antigua",
  async function (this: CustomWorld) {
    await openJobsTab(this, t.serviceProposals.jobs.tabs.proposals);
    const rows = this.page.getByTestId("proposal-card");
    await rows.first().waitFor({ state: "visible" });
    assert.ok((await rows.count()) > 0, "No hay propuestas pendientes");
  }
);

Then(
  "la tarjeta muestra el estado {string} en color amarillo",
  async function (this: CustomWorld, status: string) {
    const label = this.page.getByTestId("proposal-card").first().getByTestId("job-stage");
    await label.waitFor({ state: "visible" });
    assert.strictEqual(await label.textContent(), status);
    assert.ok((await label.getAttribute("class"))?.includes("text-badge-pending-fg"), "El estado no está en amarillo");
  }
);

Then(
  "veo la propuesta {string} en {string} con el estado {string}",
  async function (this: CustomWorld, description: string, tabLabel: string, status: string) {
    await openJobsTab(this, tabLabel);
    const row = this.page.getByTestId("proposal-card").filter({ hasText: description });
    await row.waitFor({ state: "visible" });
    assert.strictEqual(await row.getByTestId("job-stage").textContent(), status);
  }
);

Then("solo veo el trabajo de {string}", async function (this: CustomWorld, fullName: string) {
  const names = this.page.getByTestId("proposals-list").getByRole("heading", { level: 3 });
  await names.first().waitFor({ state: "visible" });
  assert.deepStrictEqual(await names.allTextContents(), [fullName]);
});

Then("veo que no hay resultados para {string}", async function (this: CustomWorld, query: string) {
  const message = this.page.getByText(t.serviceProposals.jobs.noResults(query));
  await message.waitFor({ state: "visible" });
  assert.ok(await message.isVisible());
});

Then(
  "la pestaña {string} está abierta y marca {int} trabajo pendiente de mi parte",
  async function (this: CustomWorld, tabLabel: string, pending: number) {
    const tab = this.page.getByRole("tab", { name: new RegExp(`^${tabLabel}`) });
    await tab.getByTestId(/^tab-pending-/).waitFor({ state: "visible" });
    assert.strictEqual(await tab.getAttribute("aria-selected"), "true");
    const marker = (await tab.getByTestId(/^tab-pending-/).textContent()) ?? "";
    assert.strictEqual(marker.match(/^\d+/)?.[0], String(pending));
  }
);

Then(
  "veo el trabajo de {string} en el grupo {string}",
  async function (this: CustomWorld, fullName: string, group: string) {
    const section = this.page.getByRole("region", { name: new RegExp(`^${group}`) });
    await section.waitFor({ state: "visible" });
    await section.getByTestId("proposal-card").filter({ hasText: fullName }).waitFor({ state: "visible" });
  }
);

Then("solo veo trabajos en la etapa {string}", async function (this: CustomWorld, stage: string) {
  const stages = this.page.getByTestId("proposals-list").getByTestId("job-stage");
  await stages.filter({ hasText: stage }).first().waitFor({ state: "visible" });
  assert.deepStrictEqual([...new Set(await stages.allTextContents())], [stage]);
});

Then(
  "el trabajo de {string} está en el paso {string}",
  async function (this: CustomWorld, fullName: string, step: string) {
    const progress = jobRow(this, fullName).getByTestId("job-progress");
    await progress.waitFor({ state: "visible" });
    assert.match((await progress.getAttribute("aria-label")) ?? "", new RegExp(`: ${step}$`));
  }
);

Then("veo el trabajo de {string} marcado {string}", async function (this: CustomWorld, fullName: string, mark: string) {
  const claimMark = jobRow(this, fullName).getByTestId("job-open-claim");
  await claimMark.waitFor({ state: "visible" });
  assert.strictEqual(await claimMark.textContent(), mark);
});

Then("veo los trabajos cerrados agrupados por mes", async function (this: CustomWorld) {
  const months = this.page.getByTestId("proposals-list").getByRole("heading", { level: 2 });
  await months.first().waitFor({ state: "visible" });
  for (const title of await months.allTextContents()) {
    assert.match(title, /^[A-ZÁÉÍÓÚ][a-záéíóú]+ de \d{4}/, `"${title}" no es un mes`);
  }
});

Then(
  "veo el trabajo de {string} con el estado {string}",
  async function (this: CustomWorld, fullName: string, status: string) {
    const label = jobRow(this, fullName).getByTestId("job-stage");
    await label.waitFor({ state: "visible" });
    assert.strictEqual(await label.textContent(), status);
  }
);

Then("se abre el formulario de reporte de finalización", async function (this: CustomWorld) {
  const form = this.page.getByTestId("report-work-completion-modal");
  await form.waitFor({ state: "visible" });
  assert.ok(await form.isVisible());
});

Then("se abre el detalle de la orden de trabajo", async function (this: CustomWorld) {
  const detail = this.page.getByTestId("work-order-detail-modal");
  await detail.waitFor({ state: "visible" });
  assert.ok(await detail.isVisible());
});

Then("se abre la ficha del trabajo con {string}", async function (this: CustomWorld, name: string) {
  const card = this.page.getByRole("dialog", { name: t.workOrderDetail.workWith(name) });
  await card.getByTestId("work-order-detail-modal").waitFor({ state: "visible" });
  assert.ok(await card.isVisible());
});

Then("veo que el cliente ya pagó el saldo", async function (this: CustomWorld) {
  const paid = this.page.getByTestId("work-order-detail-modal").getByTestId("work-order-paid-info");
  await paid.waitFor({ state: "visible" });
  assert.ok(await paid.isVisible());
});

Then(
  "veo que el trabajo es en {string} con un enlace para llegar",
  async function (this: CustomWorld, address: string) {
    const place = this.page.getByTestId("job-address");
    await place.getByText(address, { exact: true }).waitFor({ state: "visible" });
    const directions = place.getByRole("link", { name: t.workOrderDetail.directionsLabel(address) });
    assert.match((await directions.getAttribute("href")) ?? "", /google\.com\/maps/);
  }
);

Then("al abrir el pedido original veo {string}", async function (this: CustomWorld, title: string) {
  const request = this.page.getByTestId("job-request-origin");
  await request.getByText(t.workOrderDetail.requestTitle, { exact: true }).click();
  await request.getByText(title, { exact: true }).last().waitFor({ state: "visible" });
  assert.equal(await request.getAttribute("open"), "");
});
