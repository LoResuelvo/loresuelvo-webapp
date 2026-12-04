import { t } from "@/infrastructure/i18n/translations";
import { Given, Then, When } from "@cucumber/cucumber";
import { CustomWorld, APP_URL, visibleTimeout, attachedTimeout, waitTimeout, attachedState } from "../support/world";
import { aCurrentUser, aConfirmedFile, aCategory } from "../support/factories";
import { stubProfilePhoto } from "../support/profile-photo";
import assert from "assert";
import { ROUTES } from "../../lib/routes";

const AUTH0_LOGIN_URL = ROUTES.auth.login;
const CONSUMER_URL = APP_URL + ROUTES.consumer.home;

Given("que no inicié sesión en Auth0", async function (this: CustomWorld) {
  await this.page.context().clearCookies();
});

Given(
  "previamente me registre exitosamente con el mail {string}, nombre {string} y apellido {string}",
  async function (this: CustomWorld, email: string, firstName: string, lastName: string) {
    this.registeredEmail = email;
    this.registeredFirstName = firstName;
    this.registeredLastName = lastName;
  }
);

Then("soy redirigido al portal de autenticación de Auth0 para iniciar sesión", async function (this: CustomWorld) {
  if (this.page.url().includes(AUTH0_LOGIN_URL) || this.page.url().includes("auth0.com")) {
    assert.ok(!this.page.url().includes("screen_hint=signup"));
    return;
  }
  const waitOptions = waitTimeout;
  await this.page.waitForURL(
    (url) =>
      (url.href.includes(AUTH0_LOGIN_URL) || url.hostname.includes("auth0.com")) &&
      !url.href.includes("screen_hint=signup"),
    waitOptions
  );
  assert.ok(this.page.url().includes(AUTH0_LOGIN_URL) || this.page.url().includes("auth0.com"));
});

Given("que me logueé exitosamente en Auth0 como cliente", async function (this: CustomWorld) {
  await this.setSession("consumer", {
    id: "mock-001",
    email: this.registeredEmail || "andy@pro.com",
    firstName: this.registeredFirstName || "Andres",
    lastName: this.registeredLastName || "Colina",
    isOnboarded: true,
  });
});

Given("que me logueé exitosamente en Auth0 como prestador", async function (this: CustomWorld) {
  await this.setSession("provider", {
    id: "mock-002",
    email: this.registeredEmail || "andy@pro.com",
    firstName: this.registeredFirstName || "Andres",
    lastName: this.registeredLastName || "Colina",
    isOnboarded: true,
  });
});

When("entro al home de clientes", async function (this: CustomWorld) {
  await this.page.goto(CONSUMER_URL);
});

Given("la API devuelve mi perfil completo de consumidor sin foto", async function (this: CustomWorld) {
  const profile = aCurrentUser("consumer", {
    name: this.registeredFirstName || "Ana",
    surname: this.registeredLastName || "Pérez",
    email: this.registeredEmail || "consumidor@loresuelvo.test",
    profile_photo: null,
  });

  await this.stubGet("/me", profile);
  await this.stubGet("/categories", []);
  await this.stubGet("/service-proposals", []);
});

Given("la API devuelve mi perfil completo de consumidor con foto", async function (this: CustomWorld) {
  const profilePhoto = aConfirmedFile();
  const profile = aCurrentUser("consumer", {
    name: this.registeredFirstName || "Ana",
    surname: this.registeredLastName || "Pérez",
    email: this.registeredEmail || "consumidor@loresuelvo.test",
    profile_photo: profilePhoto,
  });

  await this.stubGet("/me", profile);
  await this.stubGet("/categories", []);
  await this.stubGet("/service-proposals", []);
  await stubProfilePhoto(this.page, profilePhoto.url);
});

Given(
  "la API devuelve mi perfil completo de prestador con rubro {string}",
  async function (this: CustomWorld, categoryName: string) {
    const profile = aCurrentUser("provider", {
      name: this.registeredFirstName || "Juan",
      surname: this.registeredLastName || "Gómez",
      email: this.registeredEmail || "prestador@loresuelvo.test",
      profile_photo: aConfirmedFile(),
      category: aCategory({ name: categoryName }),
    });

    await this.stubGet("/me", profile);
    await this.stubGet("/job-requests", []);
    await this.stubGet("/service-proposals", []);
  }
);

Then("veo mi foto de perfil cargada en el encabezado", async function (this: CustomWorld) {
  const headerAvatar = this.page.locator('header img[data-testid="header-profile-photo"]').first();
  await headerAvatar.waitFor(attachedTimeout);
  assert.ok(await headerAvatar.isVisible(), "La foto de perfil no es visible en el encabezado.");
});

Then("el sistema cargó la información de mi rubro", async function (this: CustomWorld) {
  // The provider's category is shown in the account menu, under their name.
  const accountMenu = this.page.getByRole("button", { name: t.header.accountMenu });
  await accountMenu.first().waitFor(visibleTimeout);
  if ((await accountMenu.first().getAttribute("aria-expanded")) !== "true") {
    await accountMenu.first().click();
  }
  const categoryEl = this.page
    .locator("aside, header")
    .getByText("Plomería")
    .first()
    .or(this.page.locator('[data-testid="provider-category"]').first());
  await categoryEl.waitFor(visibleTimeout);
  assert.ok(await categoryEl.isVisible(), "El rubro del prestador no se visualiza en la UI.");
});
