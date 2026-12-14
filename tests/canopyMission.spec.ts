import {readFile} from 'node:fs/promises';
import {expect,test,type Page} from '@playwright/test';

async function enter(page:Page) {
  await page.goto('/');
  await page.locator('#welcome-missions').click();
  await page.getByRole('searchbox',{name:'Cari misi'}).fill('penjaga kanopi');
  await page.locator('#mission-results button').click();
  await expect(page.locator('#panel-title')).toHaveText('Suar Padam di Rimba');
}
const btn=(p:Page,n:string)=>p.getByRole('button',{name:n,exact:true});
async function reach(page:Page,step:string) {
  const trail=page.locator('#trail');
  await expect(trail).toHaveAttribute('data-step',step);
  await page.locator('#trail-track').click();
  await expect(trail).toHaveAttribute('data-near','true',{timeout:45000});
}
async function drone(page:Page) {
  await btn(page,'Mulai pertemuan').tap();
  const field=page.locator('.canopy-field');
  await expect(field).toHaveAttribute('data-phase','warning',{timeout:9_000});
  const safe=await field.locator('.canopy-lanes i').evaluateAll(items=>items.findIndex(i=>!i.classList.contains('danger')));
  await btn(page,['Barat','Tengah','Timur'][safe]).tap();
  await expect(field).toHaveAttribute('data-phase','opening',{timeout:10_000});
  await btn(page,'Pulsa · F').tap();
}
async function boss(page:Page,step:string){
  const hud=page.locator('#guardian');
  await expect(hud).toHaveAttribute('data-step',step);
  await expect(hud).toHaveAttribute('data-phase','ready');
  await page.locator('#boss-start').click();
  for(let i=0;i<2;i++){
    await expect(hud).toHaveAttribute('data-phase','warning',{timeout:20000});
    await expect(page.locator('#boss-act')).toBeDisabled();
    const pods=await hud.getAttribute('data-pattern')==='pods';
    expect(pods).toBe(step==='storm'&&i===1);
    const key=pods?'w':await hud.getAttribute('data-side')==='left'?'a':'d';
    await page.keyboard.down(key);
    await page.locator('#guardian[data-safe=true]').waitFor({timeout:10000});
    await page.keyboard.up(key);
    await expect(hud).toHaveAttribute('data-phase','opening',{timeout:20000});
    await expect(hud).toHaveAttribute('data-hp','3');
    await page.keyboard.press('f');
    await expect(hud).toHaveAttribute('data-hits',String(i+1));
  }
}
test('campaign restores the actual W03 crossing and resumes boss checkpoints',async({page},info)=>{
  test.setTimeout(265_000);
  await page.setViewportSize({width:940,height:510});
  await enter(page);
  await btn(page,'Ikuti cerita').click();await btn(page,'Jalur kanopi').click();
  await reach(page,'trail');await btn(page,'Periksa jejak roda').click();
  await page.locator('#trail-guard:visible:enabled').click();
  await page.locator('#trail-act:visible:enabled').click();
  await reach(page,'ranger');await btn(page,'Hampiri lentera radio').click();
  await reach(page,'wind');await btn(page,'Amati pita').click();
  await btn(page,'Prediksi ke timur').click();await btn(page,'Putar kipas ke timur').click();
  await expect(btn(page,'Dampingi penjaga menyeberang')).toHaveCount(0);
  await btn(page,'Putar kipas ke barat').click();await btn(page,'Dampingi penjaga menyeberang').click();
  await expect(page.locator('#boss-title')).toContainText('Fase 1');
  await enter(page);await btn(page,'Lanjutkan · cerita').click();
  await expect(page.locator('#boss-title')).toContainText('Fase 1');
  await page.screenshot({path:info.outputPath('penjaga-kanopi.png')});
  await boss(page,'sweep');
  await expect(page.locator('#guardian')).toHaveAttribute('data-step','fans');
  await enter(page);await btn(page,'Lanjutkan · cerita').click();
  await boss(page,'fans');await boss(page,'storm');
  await reach(page,'console');await btn(page,'Turunkan jembatan').click();
  await expect(page.locator('.canopy-side h3')).toHaveText('Penjaga kembali ke pos');
  await expect(page.locator('.canopy-summary')).toContainText('100 XP');
  await expect(page.locator('.canopy-message')).toContainText('Teknik Pusaran terbuka');
  await enter(page);await btn(page,'Lihat hasil · cerita').click();
  await page.locator('.canopy-mission summary').click();
  await expect(page.locator('.canopy-log')).toContainText('Kapsul teramati bergeser ke barat');
  await btn(page,'Seberangi jembatan di Rimba').click();
  const canvas=page.locator('#world');
  await expect(canvas).toHaveAttribute('data-region','rimba');
  await expect(canvas).toHaveAttribute('data-canopy-bridge','lowered');
  await expect.poll(async()=>Number(await canvas.getAttribute('data-x')),{timeout:30_000}).toBeGreaterThan(-75);
  await page.locator('#map').click();
  await expect(page.locator('#panel-content #town-map')).toContainText('Jembatan Kanopi');
  await page.locator('#close-panel').click();await page.locator('#settings').click();
  const downloading=page.waitForEvent('download');
  await page.locator('#export').click();
  const file=await downloading,buffer=await readFile((await file.path())!);
  expect(JSON.parse(buffer.toString()).expedition.canopy.campaign.step).toBe('complete');
  await page.locator('#import-file').setInputFiles({name:'A03.json',mimeType:'application/json',buffer});
  await expect(page.locator('#settings-feedback')).toContainText('Cadangan valid');
  await enter(page);await btn(page,'Lihat hasil · cerita').click();
  await expect(page.locator('.canopy-summary')).toContainText('100 XP');
  await btn(page,'Ulangi cerita 3D').click();await btn(page,'Jalur tanah').click();
  await expect(page.locator('#trail')).toHaveAttribute('data-step','trail');
  await page.locator('#trail-info').click();
  await expect(page.locator('#panel-content')).toContainText('tidak mengubah progres atau XP');
  await enter(page);await btn(page,'Lihat hasil · cerita').click();
  await expect(page.locator('.canopy-summary')).toContainText('Jalur kanopi');
});
test.describe('mode mandiri sentuh',()=>{
 test.use({viewport:{width:390,height:650},hasTouch:true,deviceScaleFactor:.8});
 test('ground route, defeat and retry preserve solo checkpoint without changing world',async({page})=>{
  test.setTimeout(90_000);await enter(page);
  await btn(page,'Mainkan mandiri').tap();await btn(page,'Jalur tanah').tap();
  await btn(page,'Dengarkan radio').tap();await btn(page,'Lewati ceruk akar').tap();
  await btn(page,'Mulai pertemuan').tap();
  await btn(page,'Jeda · P').tap();await expect(page.locator('.canopy-message')).toContainText('Waktu berhenti');
  await btn(page,'Lanjutkan pertarungan').tap();
  await expect(page.locator('.canopy-side h3')).toHaveText('Perisai habis',{timeout:35_000});
  await btn(page,'Ulangi checkpoint').tap();await drone(page);
  await btn(page,'Hampiri lentera radio').tap();
  await btn(page,'Prediksi ke timur').tap();await btn(page,'Putar kipas ke timur').tap();
  await btn(page,'Dampingi penjaga menyeberang').tap();
  await expect(page.locator('#boss-title')).toContainText('Fase 1');
  await enter(page);await expect(btn(page,'Ikuti cerita')).toBeVisible();
  await btn(page,'Lanjutkan · mandiri').tap();
  await expect(page.locator('#guardian')).toHaveAttribute('data-step','sweep');
  await expect(page.locator('#world')).toHaveAttribute('data-canopy-bridge','raised');
 });
});

test('Pak Damar offers A03 alongside logistics and the 3D trail leads into the drone encounter',async({page})=>{
 test.setTimeout(170_000);
 await page.setViewportSize({width:800,height:500});
 await page.goto('/');await page.locator('#welcome-missions').click();
 await btn(page,'Mulai di pos W03-LOG01').click();
 await page.locator('[data-guide="damar"]').first().click();
 await expect(page.locator('#rimba-accept')).toBeVisible();
 await btn(page,'A03 · Suar Padam di Rimba').click();
 await btn(page,'Ikuti cerita').click();await btn(page,'Jalur kanopi').click();
 await reach(page,'trail');
 await expect(page.locator('#world')).toHaveAttribute('data-region','rimba');
 await expect(page.locator('#panel')).not.toBeVisible();
 await page.keyboard.press('f');
 await expect(page.locator('#trail')).toHaveAttribute('data-step','drone');
 await expect(page.locator('#trail-guard')).toBeEnabled();
 await page.keyboard.press('q');
 await expect(page.locator('#trail-note')).toContainText('Perisai aktif');
});


test('latihan boss langsung tersedia pada profil kosong tanpa hadiah cerita',async({page})=>{
  await enter(page);await btn(page,'Latih Penjaga Kanopi').click();
  await btn(page,'Fase 3 · Inti kanopi').click();await boss(page,'storm');
  await expect(page.locator('#boss-hint')).toContainText('Pola berhasil dilatih');
  await btn(page,'Kembali ke pilihan mode').click();await expect(btn(page,'Ikuti cerita')).toBeVisible();
  await btn(page,'Ke Pusat Misi').click();
  await expect(btn(page,'Mulai di pos A03')).toBeVisible();
});
