import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("a consulta tem nome acessível e oferece a página da instituição", async ({ page }) => {
  await page.goto("/nota-de-corte");

  const consulta = page.getByRole("region", { name: "Consulta por instituição" });
  await expect(consulta).toBeVisible();
  const tipo = consulta.getByRole("combobox", { name: "Tipo de prova" });
  const instituicao = consulta.getByRole("combobox", { name: "Instituição ou processo" });
  await expect(instituicao).toBeDisabled();

  await tipo.focus();
  await tipo.press("End");
  await expect(tipo).toHaveValue("vestibular");
  await expect(instituicao).toBeEnabled();
  await instituicao.selectOption("unicamp");
  await expect(consulta.getByRole("link", { name: /Abrir página de nota de corte · Unicamp/ }))
    .toHaveAttribute("href", "/nota-de-corte/unicamp");

  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(resultado.violations.map(({ id, nodes }) => ({ id, alvos: nodes.map((node) => node.target) })))
    .toEqual([]);
});

test("o menu móvel mantém a relação ARIA e devolve o foco com Escape", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/nota-de-corte");

  const toggle = page.getByRole("button", { name: "Abrir menu" });
  const nav = page.getByRole("navigation", { name: "Navegação móvel" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAttribute("aria-controls", "gb-mobile-nav");
  await expect(nav).toHaveCount(0);
  await expect(page.locator("#gb-mobile-nav")).toHaveAttribute("hidden", "");

  await toggle.press("Enter");
  const close = page.getByRole("button", { name: "Fechar menu" });
  await expect(close).toHaveAttribute("aria-controls", "gb-mobile-nav");
  await expect(close).toHaveAttribute("aria-expanded", "true");
  await expect(nav).toHaveAttribute("id", "gb-mobile-nav");
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: "Vestibulinho ETEC" })).toBeFocused();
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(resultado.violations.map(({ id }) => id)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(nav).toHaveCount(0);

  await toggle.press("Enter");
  await nav.getByRole("link", { name: "ENEM", exact: true }).click();
  await expect(page).toHaveURL(/\/enem$/);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("a navegação rápida mantém fundo opaco e links acessíveis no celular", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/nota-de-corte");

  const nav = page.getByRole("navigation", { name: "Navegação rápida" });
  await expect(nav.getByRole("link")).toHaveCount(4);

  const style = await nav.evaluate((element) => {
    const computed = getComputedStyle(element);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d")!;
    context.fillStyle = computed.backgroundColor;
    context.fillRect(0, 0, 1, 1);
    return { alpha: context.getImageData(0, 0, 1, 1).data[3], blur: computed.backdropFilter };
  });

  expect(style).toEqual({ alpha: 255, blur: "none" });
  const scan = await new AxeBuilder({ page }).include('nav[aria-label="Navegação rápida"]').withRules(["color-contrast"]).analyze();
  expect(scan.violations).toHaveLength(0);
  expect(scan.incomplete).toHaveLength(0);
});

test("a consulta ETEC oferece treino gratuito e avaliação opcional no celular", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/nota-de-corte/etec");
  const treino = page.getByRole("region", { name: "Quantas você acertaria hoje?" });
  await expect(treino.getByRole("link", { name: /Fazer a prova grátis/ })).toHaveAttribute("href", "/provas/etec/2026-2");
  await expect(treino).not.toContainText("R$");
  await expect(page.locator("footer .gb-consent[data-nosnippet]")).toHaveCount(1);
  for (const path of ["/nota-de-corte/etec", "/pre-vestibulinho"]) {
    await page.goto(path);
    const summary = page.getByText("Avaliar esta página", { exact: true });
    await summary.focus();
    await page.keyboard.press("Enter");
    const links = page.locator("details[open] a[href^='https://wa.me/5511981803906?text=']");
    await expect(links).toHaveCount(3);
    await expect(links.first()).toBeVisible();
  }
});
