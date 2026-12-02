import { expect, test, type Page } from '@playwright/test';

test.use({ hasTouch:true, viewport:{ width:1280,height:900 }, deviceScaleFactor:.8 });
const el = (page:Page,id:string) => page.locator('#'+id);
const tap = (page:Page,id:string) => el(page,id).tap();
const world = (page:Page) => el(page,'world');

async function newClass(page:Page, code:string, target:string, assistance:string, side:boolean, grade='VII') {
  await tap(page,'class-mode');
  await tap(page,'class-new');
  const form = el(page,'class-create');
  await form.locator('[name=grade]').selectOption(grade);
  await form.locator('[name=code]').fill(code);
  await form.locator('[name=target]').selectOption(target);
  await form.locator('[name=help]').selectOption(assistance);
  await form.locator('[name=minutes]').fill('15');
  if(side) await form.locator('[name=sideMissions]').tap();
  await form.getByRole('button',{name:'Mulai sesi kelas'}).tap();
  await expect(el(page,'class-status')).toContainText(code.toUpperCase());
  await expect(el(page,'panel')).not.toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-mode','ifp');
}
async function guide(page:Page, stop:string) {
  const next = page.locator(`#mission-steps li.active button[data-guide="${stop}"]`);
  if(!(await next.isVisible())) await tap(page,'mission-details');
  await next.tap();
}

test('IFP classroom completes a mission, switches group and control, reloads and restores the adventure', async ({page},info)=>{
  test.setTimeout(220_000);
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await expect(world(page)).toHaveAttribute('data-ready','true');
  await el(page,'input-mode').selectOption('ifp');
  await tap(page,'start');
  await tap(page,'settings');
  await el(page,'reduced-motion').check();
  await el(page,'low-quality').check();
  await tap(page,'close-panel');
  await guide(page,'nara');
  await expect(el(page,'accept-mission')).toBeVisible({timeout:40_000});
  await tap(page,'accept-mission');
  await expect(page.locator('body')).toHaveAttribute('data-save-state','committed');
  await expect(el(page,'progress-text')).toContainText('1 dari');
  const adventureWallet = await el(page,'coin-balance').textContent();

  await newClass(page,'a-01','S01','guided',true);
  await expect(page.locator('body')).toHaveAttribute('data-play-mode','classroom');
  await expect(el(page,'active-mission')).toHaveValue('S01');
  await expect(el(page,'active-mission').locator('option[value="S03"]')).toBeEnabled();
  await expect(el(page,'active-mission').locator('option[value="M01"]')).toHaveJSProperty('disabled',true);
  await expect.poll(async()=>Number(await world(page).getAttribute('data-x'))).toBeCloseTo(-4.6,1);
  await guide(page,'marketDensity');
  await expect(el(page,'side-accept')).toBeVisible({timeout:40_000});
  await tap(page,'side-accept');
  for (const choice of ['ruler','cm','scale','g','cylinder','mL']) {
    await el(page,'side-answer').selectOption(choice);
    await el(page,'side-choice').getByRole('button').tap();
  }
  await expect(page.locator('.success-banner')).toContainText('S01 selesai');
  await expect(el(page,'coin-balance')).toHaveText('30');
  await page.screenshot({path:info.outputPath('01-kelompok-a-tuntas.jpg'),type:'jpeg'});
  await tap(page,'close-panel');

  await tap(page,'class-mode');
  await tap(page,'class-turn');
  await expect(el(page,'class-status')).toContainText('Giliran 2');
  await expect(el(page,'panel-title')).toHaveText('Jeda diskusi');
  await el(page,'class-controller').selectOption('laptop');
  await expect(page.locator('body')).toHaveAttribute('data-mode','laptop');
  await expect(page.locator('body')).toHaveAttribute('data-class-paused','true');
  const pausedStatus = await el(page,'class-status').textContent();
  await page.screenshot({path:info.outputPath('02-jeda-giliran.jpg'),type:'jpeg'});
  await tap(page,'close-panel');
  await expect(page.locator('.hud')).toHaveAttribute('inert','');

  await newClass(page,'B-02','M09-E2','challenge',false,'VIII');
  await expect(el(page,'class-help-note')).toBeVisible();
  await expect(el(page,'active-mission')).toHaveValue('M09');
  await expect(el(page,'active-mission').locator('option[value="S01"]')).toHaveJSProperty('disabled',true);
  await expect(el(page,'coin-balance')).toHaveText('0');
  await guide(page,'healthBench');
  await expect(el(page,'panel-title')).toContainText('M09-E2',{timeout:40_000});
  await tap(page,'health-read');
  await el(page,'health-observe').locator('select').selectOption('rest');
  await el(page,'health-observe').getByRole('button').tap();
  await expect(el(page,'panel-content')).toContainText('1/3 pengamatan');
  await expect(page.locator('body')).toHaveAttribute('data-save-state','committed');

  await page.reload();
  await expect(el(page,'start')).toContainText('Lanjutkan sesi kelas');
  await tap(page,'welcome-class');
  await expect(page.getByRole('button',{name:/A-01/})).toBeVisible();
  await tap(page,'close-panel');
  await tap(page,'start');
  await expect(el(page,'class-status')).toContainText('B-02');
  await guide(page,'healthBench');
  await expect(el(page,'panel-content')).toContainText('1/3 pengamatan',{timeout:40_000});
  await tap(page,'close-panel');
  await tap(page,'class-mode');
  await page.getByRole('button',{name:/A-01/}).tap();
  await expect(el(page,'class-status')).toHaveText(pausedStatus!);
  await expect(el(page,'class-status')).toContainText('Giliran 2');
  await expect(el(page,'coin-balance')).toHaveText('30');
  await expect(page.locator('body')).toHaveAttribute('data-class-paused','true');
  await tap(page,'class-mode');
  await tap(page,'class-resume');
  await expect(page.locator('body')).toHaveAttribute('data-class-paused','false');
  await el(page,'active-mission').selectOption('S01');
  await tap(page,'journal');
  await expect(page.locator('.success-banner')).toContainText('S01 selesai');
  await tap(page,'close-panel');
  await tap(page,'class-mode');
  await tap(page,'class-reset');
  await tap(page,'class-reset-confirm');
  await expect(el(page,'coin-balance')).toHaveText('30');
  await expect(el(page,'progress-text')).toContainText('0 dari');
  await tap(page,'class-mode');
  await expect(el(page,'panel-content')).toContainText('Percobaan 2');
  await tap(page,'class-exit');
  await expect(page.locator('body')).toHaveAttribute('data-play-mode','adventure');
  await expect(el(page,'active-mission')).toHaveValue('M01');
  await expect(el(page,'progress-text')).toContainText('1 dari');
  await expect(el(page,'coin-balance')).toHaveText(adventureWallet!);
  expect(errors).toEqual([]);
});
