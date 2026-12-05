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
