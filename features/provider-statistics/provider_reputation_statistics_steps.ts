import { Given, When, Then } from "@cucumber/cucumber";
import assert from "node:assert/strict";
import type { Locator } from "playwright";
import { CustomWorld } from "../support/world";
import { ROUTES } from "../../lib/routes";
import {
  aReputationResponse,
  aReputationWithEmptyReview,
  aPaginatedReputationFirstPage,
  aPaginatedReputationSecondPage,
  aReputationWithoutNextCursor,
  anEmptyReputationResponse,
} from "../support/reputation-factory";
import { t } from "../../infrastructure/i18n/translations";

async function assertText(locator: Locator, text: string) {
  await locator.waitFor({ state: "visible" });
  assert.ok((await locator.innerText()).includes(text));
}

Given("que soy un prestador autenticado con trabajos pagados y reseñas", async function (this: CustomWorld) {
  await this.setSession("provider");
});

Given("la API informa mi promedio, distribución de cinco estrellas y cobertura global", async function (this: CustomWorld) {
  await this.stubGet("/providers/me/statistics/reputation", aReputationResponse());
});

When("accedo a Reputación desde Mi desempeño", async function (this: CustomWorld) {
  await this.page.goto(`${this.appUrl}${ROUTES.provider.reputation}`);
});

Then("visualizo el promedio, la cantidad de reseñas y la distribución informados", async function (this: CustomWorld) {
  const container = this.page.getByTestId("reputation-indicators");
  await container.waitFor({ state: "visible" });
  await assertText(container, "4,8");
  await assertText(container, "5");
  const distribution = this.page.getByTestId("rating-distribution");
  await distribution.waitFor({ state: "visible" });
  await assertText(distribution, "5");
  await assertText(distribution, "4");
  await assertText(distribution, "1");
});

Then("visualizo los trabajos pagados elegibles, los que tienen reseña y su cobertura", async function (this: CustomWorld) {
  const coverageSection = this.page.getByTestId("reputation-coverage");
  await coverageSection.waitFor({ state: "visible" });
  await assertText(coverageSection, "6");
  await assertText(coverageSection, "5");
  await assertText(this.page.getByTestId("reputation-coverage-percentage"), "83 %");
});

Then("se explica qué trabajos forman el denominador de la cobertura", async function (this: CustomWorld) {
  assert.equal(await this.page.locator('[role="tooltip"]').filter({ hasText: t.providerReputation.coverageHelp }).count(), 1);
});

Then("no dispongo de filtros temporales ni comparación entre períodos", async function (this: CustomWorld) {
  assert.equal(await this.page.getByLabel("Desde").count(), 0);
  assert.equal(await this.page.getByLabel("Hasta (incluido)").count(), 0);
  assert.equal(await this.page.getByLabel("Agrupación").count(), 0);
  assert.equal(await this.page.getByRole("checkbox", { name: /comparar/i }).count(), 0);
  assert.equal(await this.page.getByRole("table", { name: /comparación/i }).count(), 0);
});

Given("que estoy consultando mi reputación", async function (this: CustomWorld) {
  await this.setSession("provider");
});

Given("la API incluye una reseña con calificación y descripción vacía", async function (this: CustomWorld) {
  await this.stubGet("/providers/me/statistics/reputation", aReputationWithEmptyReview());
});

When("se muestra la página de reseñas", async function (this: CustomWorld) {
  await this.page.goto(`${this.appUrl}${ROUTES.provider.reputation}`);
});

Then("visualizo su calificación sin un comentario inventado", async function (this: CustomWorld) {
  const card = this.page.locator('[data-testid="review-card"][data-work-order-id="101"]');
  await card.waitFor({ state: "visible" });
  await assertText(card, "5");
  assert.equal(await card.getByTestId("review-description").count(), 0);
});

Then("esa reseña permanece incluida en los indicadores informados por la API", async function (this: CustomWorld) {
  const container = this.page.getByTestId("reputation-indicators");
  await container.waitFor({ state: "visible" });
  await assertText(container, "4,8");
  await assertText(container, "5");
});

Given("que estoy viendo una página de mis reseñas con una continuación disponible", async function (this: CustomWorld) {
  await this.setSession("provider");
  await this.stubGet("/providers/me/statistics/reputation", aPaginatedReputationFirstPage());
  await this.page.goto(`${this.appUrl}${ROUTES.provider.reputation}`);
});

Given("la API dispone de otra página con indicadores globales", async function (this: CustomWorld) {
  await this.stubGet("/providers/me/statistics/reputation?cursor=page-2", aPaginatedReputationSecondPage());
});

When("selecciono Siguiente página", async function (this: CustomWorld) {
  const nextButton = this.page.getByRole("button", { name: t.providerReputation.nextPage });
  await nextButton.waitFor({ state: "visible" });
  await nextButton.click();
});

Then("visualizo la nueva página en el orden informado por la API", async function (this: CustomWorld) {
  const card108 = this.page.locator('[data-testid="review-card"][data-work-order-id="108"]');
  const card107 = this.page.locator('[data-testid="review-card"][data-work-order-id="107"]');
  await card108.waitFor({ state: "visible" });
  await card107.waitFor({ state: "visible" });

  assert.equal(await this.page.locator('[data-testid="review-card"][data-work-order-id="110"]').count(), 0);
  assert.equal(await this.page.locator('[data-testid="review-card"][data-work-order-id="109"]').count(), 0);

  const cards = this.page.getByTestId("review-card");
  assert.equal(await cards.count(), 2);
  assert.equal(await cards.nth(0).getAttribute("data-work-order-id"), "108");
  assert.equal(await cards.nth(1).getAttribute("data-work-order-id"), "107");
});

Then("los indicadores corresponden a la respuesta global de esa página", async function (this: CustomWorld) {
  const container = this.page.getByTestId("reputation-indicators");
  await container.waitFor({ state: "visible" });
  await assertText(container, "4,8");
  await assertText(container, "5");
});

Then("no se calculan a partir de las reseñas visibles ni se presenta el orden como recencia", async function (this: CustomWorld) {
  const container = this.page.getByTestId("reputation-indicators");
  await assertText(container, "4,8");
  await assertText(container, "5");
  assert.equal(await this.page.getByText(/recientes/i).count(), 0);
});

Given("que la API informa una página de mis reseñas sin continuación", async function (this: CustomWorld) {
  await this.setSession("provider");
  await this.stubGet("/providers/me/statistics/reputation", aReputationWithoutNextCursor());
});

When("consulto esa página", async function (this: CustomWorld) {
  await this.page.goto(`${this.appUrl}${ROUTES.provider.reputation}`);
});

Then("visualizo sus reseñas", async function (this: CustomWorld) {
  const cards = this.page.getByTestId("review-card");
  await cards.first().waitFor({ state: "visible" });
  assert.ok((await cards.count()) > 0);
});

Then("no puedo solicitar una siguiente página", async function (this: CustomWorld) {
  assert.equal(await this.page.getByRole("button", { name: t.providerReputation.nextPage }).count(), 0);
});

Given(/^que soy un prestador autenticado con (trabajos pagados elegibles|ningún trabajo pagado elegible)$/, async function (this: CustomWorld, situacion: string) {
  await this.setSession("provider");
  (this as unknown as { reputationEligibleOrders: number }).reputationEligibleOrders =
    situacion === "trabajos pagados elegibles" ? 3 : 0;
});

Given("no tengo reseñas", async function (this: CustomWorld) {
  const eligible = (this as unknown as { reputationEligibleOrders?: number }).reputationEligibleOrders ?? 0;
  await this.stubGet("/providers/me/statistics/reputation", anEmptyReputationResponse(eligible));
});

When("consulto Reputación", async function (this: CustomWorld) {
  await this.page.goto(`${this.appUrl}${ROUTES.provider.reputation}`);
});

Then("visualizo cantidad de reseñas y distribución en cero", async function (this: CustomWorld) {
  const container = this.page.getByTestId("reputation-indicators");
  await container.waitFor({ state: "visible" });
  await assertText(container, "0");

  const distribution = this.page.getByTestId("rating-distribution");
  await distribution.waitFor({ state: "visible" });
  const counts = await distribution.locator("li span:last-child").allInnerTexts();
  assert.deepEqual(counts, ["0", "0", "0", "0", "0"]);
});

Then("el promedio se muestra como No disponible", async function (this: CustomWorld) {
  const container = this.page.getByTestId("reputation-indicators");
  await container.waitFor({ state: "visible" });
  await assertText(container, t.providerReputation.unavailable);
});

Then(/^la cobertura se muestra como (.+)$/, async function (this: CustomWorld, cobertura: string) {
  const coverageSection = this.page.getByTestId("reputation-coverage");
  await coverageSection.waitFor({ state: "visible" });
  const percentageElement = this.page.getByTestId("reputation-coverage-percentage");
  if (cobertura === "cero") {
    await assertText(percentageElement, "0 %");
  } else {
    await assertText(percentageElement, t.providerReputation.unavailable);
  }
});

Then("visualizo un mensaje de ausencia de reseñas", async function (this: CustomWorld) {
  await this.page.getByText(t.providerReputation.noReviews, { exact: true }).waitFor({ state: "visible" });
});

Given("que la consulta de mi reputación permanece pendiente", async function (this: CustomWorld) {
  await this.setSession("provider");
  await this.addApiStub({
    method: "GET",
    endpoint: "/providers/me/statistics/reputation",
    status: 200,
    body: aReputationResponse(),
    delayMs: 15000,
  });
});

When("accedo a Reputación", async function (this: CustomWorld) {
  await this.page.goto(`${this.appUrl}${ROUTES.provider.reputation}`, { waitUntil: "commit" });
});

Then("visualizo un estado de carga accesible", async function (this: CustomWorld) {
  const status = this.page.getByRole("status");
  await status.waitFor({ state: "visible" });
  const expectedText = this.page.url().includes(ROUTES.provider.conversion)
    ? t.providerConversion.loading
    : t.providerReputation.loading;
  await assertText(status, expectedText);
});

Then("no visualizo métricas supuestas ni ausencia de reseñas", async function (this: CustomWorld) {
  assert.equal(await this.page.getByTestId("reputation-indicators").count(), 0);
  assert.equal(await this.page.getByTestId("reputation-coverage").count(), 0);
  assert.equal(await this.page.getByTestId("rating-distribution").count(), 0);
  assert.equal(await this.page.getByTestId("review-card").count(), 0);
  assert.equal(await this.page.getByText(t.providerReputation.noReviews).count(), 0);
});

Given("que la consulta inicial de mi reputación falló", async function (this: CustomWorld) {
  await this.setSession("provider");
  await this.stubGet("/providers/me/statistics/reputation", { error: "Falla de consulta inicial" }, 500);
  await this.page.goto(`${this.appUrl}${ROUTES.provider.reputation}`);
});

Given("visualizo un error seguro con opción de reintento", async function (this: CustomWorld) {
  const alert = this.page.locator("main").getByRole("alert");
  await alert.waitFor({ state: "visible" });
  await assertText(alert, t.providerReputation.error);
  const retryBtn = this.page.getByRole("button", { name: t.providerReputation.retry });
  await retryBtn.waitFor({ state: "visible" });
});

When("selecciono Reintentar", async function (this: CustomWorld) {
  const retryBtn = this.page.getByRole("button", { name: t.providerReputation.retry });
  await retryBtn.click();
});

Then("visualizo mi reputación consultada correctamente", async function (this: CustomWorld) {
  const container = this.page.getByTestId("reputation-indicators");
  await container.waitFor({ state: "visible" });
  await assertText(container, "4,8");
  await assertText(container, "5");
});

Then("el error previo no se presenta como métricas cero", async function (this: CustomWorld) {
  assert.equal(await this.page.locator("main").getByRole("alert").count(), 0);
  const container = this.page.getByTestId("reputation-indicators");
  await assertText(container, "4,8");
  assert.notEqual(await container.innerText(), "0");
});

Given("que visualizo una página válida de mi reputación", async function (this: CustomWorld) {
  await this.setSession("provider");
  await this.stubGet("/providers/me/statistics/reputation", aPaginatedReputationFirstPage());
  await this.page.goto(`${this.appUrl}${ROUTES.provider.reputation}`);
});

Given("la consulta de la siguiente página falla", async function (this: CustomWorld) {
  await this.stubGet("/providers/me/statistics/reputation?cursor=page-2", { error: "Falla de paginación" }, 500);
});

Then("conservo los indicadores y las reseñas de la última respuesta válida", async function (this: CustomWorld) {
  const container = this.page.getByTestId("reputation-indicators");
  await container.waitFor({ state: "visible" });
  await assertText(container, "4,8");
  await assertText(container, "5");

  const cards = this.page.getByTestId("review-card");
  assert.equal(await cards.count(), 2);
  assert.equal(await cards.nth(0).getAttribute("data-work-order-id"), "110");
  assert.equal(await cards.nth(1).getAttribute("data-work-order-id"), "109");
});

Then("visualizo un error seguro que permite reintentar la página solicitada", async function (this: CustomWorld) {
  const alert = this.page.locator("main").getByRole("alert");
  await alert.waitFor({ state: "visible" });
  await assertText(alert, t.providerReputation.error);
  const retryBtn = alert.getByRole("button", { name: t.providerReputation.retry });
  await retryBtn.waitFor({ state: "visible" });
  const nextPageBtn = this.page.getByRole("button", { name: t.providerReputation.nextPage });
  await nextPageBtn.waitFor({ state: "visible" });
});

Given(/^que mi sesión es (.+)$/, async function (this: CustomWorld, sesion: string) {
  if (sesion === "inexistente") {
    await this.page.context().clearCookies();
  } else if (sesion === "de un consumidor" || sesion === "consumidor") {
    await this.stubGet("/categories", []);
    await this.setSession("consumer");
  } else {
    await this.setSession("provider");
  }
});

When("intento acceder a Reputación", async function (this: CustomWorld) {
  await this.page.goto(`${this.appUrl}${ROUTES.provider.reputation}`);
});

Then("se aplica el control de acceso existente", async function (this: CustomWorld) {
  await this.page.waitForLoadState("domcontentloaded");
  const currentUrl = new URL(this.page.url());
  assert.notEqual(currentUrl.pathname, ROUTES.provider.reputation);
  assert.notEqual(currentUrl.pathname, ROUTES.provider.conversion);
});

Then("no visualizo estadísticas privadas de un prestador", async function (this: CustomWorld) {
  assert.equal(await this.page.getByTestId("reputation-indicators").count(), 0);
  assert.equal(await this.page.getByTestId("reputation-coverage").count(), 0);
  assert.equal(await this.page.getByTestId("rating-distribution").count(), 0);
  assert.equal(await this.page.getByTestId("reputation-reviews").count(), 0);
  assert.equal(await this.page.getByRole("heading", { name: t.providerReputation.reputation }).count(), 0);

  assert.equal(await this.page.getByTestId("funnel-stage-issued").count(), 0);
  assert.equal(await this.page.getByTestId("conversion-period").count(), 0);
  assert.equal(await this.page.getByTestId("requests-received").count(), 0);
  assert.equal(await this.page.getByRole("heading", { name: t.providerConversion.conversion }).count(), 0);
});


