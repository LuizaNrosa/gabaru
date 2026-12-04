import { expect, test } from "@playwright/test";

// WCAG 2.4.1, técnica G1. A navegação por fragmento funciona sem hidratação.
test.use({ javaScriptEnabled: false });

for (const route of ["/vestibulinho", "/vestibulares", "/enem", "/questoes", "/questoes/etec-2026-2-q027", "/livros", "/privacidade"]) {
  test(`o atalho de teclado transfere o foco para o conteúdo em ${route}`, async ({ page }) => {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    const skip = page.getByRole("link", { name: "Pular para o conteúdo" });
    await page.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#conteudo-principal")).toBeFocused();
    await expect(page).toHaveURL(/#conteudo-principal$/);
  });
}
