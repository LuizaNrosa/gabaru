import { expect, test } from '@playwright/test';

test('Workers renderiza questões e aceita busca acentuada', async ({ page }) => {
  for (const path of ['/questoes', '/questoes?pagina=2', '/questoes?busca=fra%C3%A7%C3%A3o']) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('html#__next_error__')).toHaveCount(0);
  }
});

test('Workers entrega robots e sitemap no domínio canônico', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toMatch(/^Sitemap: https:\/\/gabaru\.com\.br\/sitemap\.xml$/m);

  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toMatch(/<loc>https:\/\/gabaru\.com\.br\//);
});

test('páginas públicas são indexáveis e filtros mantêm noindex', async ({ page }) => {
  for (const path of ['/', '/questoes', '/provas', '/nota-de-corte']) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /^index,\s*follow/);
  }

  await page.goto('/questoes?busca=geometria');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /\bnoindex\b/);
});

test('Workers serve o índice pré-gerado com a diretiva noindex', async ({ request }) => {
  const search = await request.get('/questoes/indice-busca');
  expect(search.ok()).toBe(true);
  expect(search.headers()['content-type']).toContain('application/json');
  expect(search.headers()['x-robots-tag']).toBe('noindex');
  expect((await search.json()).length).toBeGreaterThan(1000);
});
