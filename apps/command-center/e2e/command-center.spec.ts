import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

async function send(page: Page, message: string) {
  await page.getByLabel('Mensagem para a RHAYA').fill(message);
  await page.getByRole('button', { name: /enviar/i }).click();
}

const approve = (page: Page) => page.getByRole('button', { name: 'Aprovar' });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('passes axe WCAG 2.2 AA checks and does not scroll sideways', async ({ page }) => {
  await expectAccessible(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('chats with the real local stack', async ({ page }) => {
  await page.getByLabel('Token local de desenvolvimento').fill('rhaya-local-dev');
  await send(page, 'Organizar prioridades');
  await expect(approve(page)).toBeVisible();
  await expectAccessible(page);
  await approve(page).click();
  await expect(page.getByText(/\[CARCHA mock\].*Organizar prioridades/)).toBeVisible();
  await expectAccessible(page);
});

test('runs nothing when the approval is refused', async ({ page }) => {
  await page.getByLabel('Token local de desenvolvimento').fill('rhaya-local-dev');
  await send(page, 'Não executar');
  await page.getByRole('button', { name: 'Recusar' }).click();
  await expect(page.locator('#status')).toContainText('nada foi executado');
  await expect(page.getByText(/\[CARCHA mock\]/)).toHaveCount(0);
});

test('explains a missing token', async ({ page }) => {
  await send(page, 'Oi');
  await expect(page.locator('#status')).toContainText('token local de desenvolvimento válido');
  await expectAccessible(page);
});

test('explains an unreachable API', async ({ page }) => {
  await page.route('**/v1/assist', (route) => route.abort());
  await send(page, 'Oi');
  await expect(page.locator('#status')).toContainText('Não foi possível conectar');
});

test('works with the keyboard only', async ({ page }) => {
  await page.getByLabel('Token local de desenvolvimento').focus();
  await page.keyboard.type('rhaya-local-dev');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('checkbox', { name: /consentimento de voz/i })).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.getByText(/consentimento=true/)).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Mensagem para a RHAYA')).toBeFocused();
  await page.keyboard.type('Pelo teclado');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(approve(page)).toBeVisible();
  await approve(page).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(/\[CARCHA mock\].*Pelo teclado/)).toBeVisible();
});
