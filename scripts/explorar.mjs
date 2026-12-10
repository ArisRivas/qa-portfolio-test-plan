// Pruebas exploratorias con evidencia: cada hallazgo se verifica y se captura.
import { chromium } from '@playwright/test';
const B = 'https://www.saucedemo.com';
const b = await chromium.launch();
const R = {};

async function session(user) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  p.dialogs = []; p.on('dialog', async (d) => { p.dialogs.push(d.message()); await d.dismiss(); });
  await p.goto(B);
  await p.fill('[data-test=username]', user);
  await p.fill('[data-test=password]', 'secret_sauce');
  const t0 = Date.now();
  await p.click('[data-test=login-button]');
  await p.locator('[data-test=inventory-item]').first().waitFor({ timeout: 20000 });
  await p.waitForLoadState('load');
  return { p, ctx, loginMs: Date.now() - t0 };
}
const texts = (p, sel) => p.locator(sel).allTextContents();
const srcs = (p) => p.locator('[data-test=inventory-item] img').evaluateAll((e) => e.map((i) => i.getAttribute('src')));

for (const user of ['standard_user', 'problem_user', 'error_user', 'performance_glitch_user', 'visual_user']) {
  const r = (R[user] = {});
  const { p, ctx, loginMs } = await session(user);
  r.loginMs = loginMs;
  r.imgsDistintas = new Set(await srcs(p)).size;
  r.precios = await texts(p, '[data-test=inventory-item-price]');
  await p.screenshot({ path: `evidencias/${user}-inventario.png` });

  await p.selectOption('[data-test=product-sort-container]', 'za');
  await p.waitForTimeout(300);
  r.primeroZA = (await texts(p, '[data-test=inventory-item-name]'))[0];
  if (p.dialogs.length) { r.dialogoOrden = p.dialogs.at(-1); }
  await p.screenshot({ path: `evidencias/${user}-orden-za.png` });
  await p.selectOption('[data-test=product-sort-container]', 'az');

  // agregar 3 productos
  for (const id of ['sauce-labs-backpack', 'sauce-labs-bike-light', 'sauce-labs-bolt-t-shirt']) {
    await p.click(`[data-test=add-to-cart-${id}]`, { timeout: 3000 }).catch(() => {});
  }
  r.badgeTras3 = await p.locator('[data-test=shopping-cart-badge]').textContent({ timeout: 2000 }).catch(() => null);
  r.botonesRemove = await p.locator('button:has-text("Remove")').evaluateAll((e) => e.map((x) => x.getAttribute('data-test')));
  await p.screenshot({ path: `evidencias/${user}-agregar.png` });
  // quitar desde el catálogo
  const rem = p.locator('[data-test=remove-sauce-labs-backpack]');
  if (await rem.count()) { await rem.click(); await p.waitForTimeout(300); }
  r.badgeTrasQuitar = await p.locator('[data-test=shopping-cart-badge]').textContent({ timeout: 2000 }).catch(() => null);

  await p.click('[data-test=shopping-cart-link]');
  await p.waitForURL(/cart\.html/);
  await p.locator('[data-test=cart-list]').waitFor();
  await p.waitForTimeout(300);
  r.carrito = await texts(p, '[data-test=cart-list] [data-test=inventory-item-name]');
  await p.screenshot({ path: `evidencias/${user}-carrito.png` });
  await p.click('[data-test=checkout]');
  await p.waitForURL(/checkout-step-one/);
  await p.locator('[data-test=firstName]').pressSequentially('Ana');
  await p.locator('[data-test=lastName]').pressSequentially('Perez');
  await p.locator('[data-test=postalCode]').pressSequentially('41000');
  r.formulario = {
    nombre: await p.inputValue('[data-test=firstName]'),
    apellido: await p.inputValue('[data-test=lastName]'),
    cp: await p.inputValue('[data-test=postalCode]'),
  };
  await p.screenshot({ path: `evidencias/${user}-checkout-datos.png` });
  await p.click('[data-test=continue]');
  await p.waitForTimeout(500);
  r.trasContinuar = p.url().replace(B, '');
  r.errorContinuar = await p.locator('[data-test=error]').textContent({ timeout: 500 }).catch(() => null);
  if (r.trasContinuar.includes('step-two')) {
    r.total = await p.textContent('[data-test=total-label]');
    await p.click('[data-test=finish]');
    await p.waitForTimeout(1000);
    r.trasFinalizar = p.url().replace(B, '');
    await p.screenshot({ path: `evidencias/${user}-finalizar.png` });
  }
  await ctx.close();
}
await b.close();
console.log(JSON.stringify(R, null, 1));
