import { expect, test } from "@playwright/test";

test("a home oferece escolha de prova e treino gratuito por teclado", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /pular para o conteúdo/i })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const escolher = page.getByRole("link", { name: "Escolher minha prova" });
  await escolher.press("Enter");
  await expect(page.getByRole("heading", { name: "Qual prova você vai fazer?" })).toBeFocused();

  const provas = page.getByRole("region", { name: "Qual prova você vai fazer?" });
  for (const nome of [/ETEC/, /Institutos Federais/, /ENEM/, /Vestibulares paulistas/]) {
    await expect(provas.getByRole("link", { name: nome })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: "Treinar para o ENEM" })).toHaveAttribute("href", "/treino");
});
