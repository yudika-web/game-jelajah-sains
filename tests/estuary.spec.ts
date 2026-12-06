import {expect,test,type Page} from '@playwright/test';
const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
const click=(page:Page,name:string)=>button(page,name).click();
async function center(page:Page){
  await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
  await page.locator('#welcome-missions').click();
}
test('windowed expedition escorts the ship, maps an optional ROV stop and restores the checkpoint',async({page})=>{
  await page.setViewportSize({width:900,height:490});
  await page.goto('/');await center(page);await click(page,'Mainkan A04');
  await click(page,'Kemudikan ke Barat');await expect(page.locator('.estuary-feedback')).toContainText('berhenti');
  for(const lane of ['Timur','Barat','Tengah']) await click(page,'Kemudikan ke '+lane);
  await click(page,'Lanjut ke A05');await click(page,'Pindai Barat');await click(page,'Lewati Barat');
  await expect(page.locator('.estuary-feedback')).toContainText('menyentuh dasar');
  await click(page,'Pindai Tengah');await click(page,'Lewati Tengah');await click(page,'Petakan pelampung');
  await click(page,'Ukur kedalaman dermaga');await click(page,'Catat Dermaga Titik Ikan');
  await expect(page.locator('.estuary-feedback')).toContainText('25 XP');await page.reload();
  await center(page);await click(page,'Lanjutkan A05');await expect(page.locator('.estuary-feedback')).toContainText('Titik Ikan');
  await click(page,'Pindai Barat');await click(page,'Lewati Barat');await click(page,'Lanjut ke A06');
  await expect(page.locator('#panel-title')).toHaveText('Kepiting Derek');
});
test('fresh profile can fight the boss directly, restore ferry service and ride both ways',async({page})=>{
  test.setTimeout(150000);
  await page.goto('/');await center(page);await click(page,'Mulai di pos A06');
  for(const stage of [0,1]) {
    await click(page,'Hadapi Kepiting Derek');
    await click(page,'Kemudikan ke Timur');
    const pulse=button(page,'Kirim pulsa kalibrasi');
    for(let strike=0;strike<2;strike++){
      await expect(pulse).toBeEnabled({timeout:20000});await pulse.click();
    }
    if(stage===0){
      await expect(page.locator('.estuary-console h3')).toHaveText('Derek pengunci');
      await page.reload();await center(page);await click(page,'Lanjutkan A06');
    }
  }
  await click(page,'Biru–emas');await click(page,'Naik feri warga');
  await expect(button(page,'Berlayar ke Dermaga Titik Ikan')).toHaveCount(0);
  await click(page,'Berlayar ke Dermaga Pesisir');await click(page,'Sandar di Dermaga Pesisir');
  const world=page.locator('#world');
  await expect(world).toHaveAttribute('data-region','coast');await expect(world).toHaveAttribute('data-ferry-service','open');
  await page.reload();await center(page);await click(page,'Tinjau A06');await click(page,'Naik feri warga');
  await click(page,'Berlayar ke Dermaga Sungai');await click(page,'Sandar di Dermaga Sungai');
  await expect(world).toHaveAttribute('data-region','river');await expect(world).toHaveAttribute('data-ferry-service','open');
});
test('discovered landing is reachable by ferry and offers a return from the physical dock',async({page})=>{
  const {makeBackup,initialGame}=await import('../src/game/gameState');
  const saved=makeBackup(initialGame());
  saved.expedition={version:1,checkpoint:'new',estuary:{A05:2,buoy:true,A06:3}};
  saved.world={region:'river',activeMission:'S13'};
  await page.goto('/');await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
  await page.locator('#start').click();await page.locator('#settings').click();
  await page.locator('#import-file').setInputFiles({name:'teluk.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
  await expect(page.locator('#settings-feedback')).toContainText('Cadangan valid');
  await page.locator('#close-panel').click();
  await page.locator('#map').click();await page.locator('[data-destination="riverCoastDock"]').click();
  await click(page,'Naik feri warga');await click(page,'Berlayar ke Dermaga Titik Ikan');await click(page,'Sandar di Dermaga Titik Ikan');
  await expect(page.locator('#world')).toHaveAttribute('data-x','20.00');
  await page.locator('#map').click();await page.locator('[data-destination="coastBoatObservation"]').click();
  await click(page,'Naik feri warga');await click(page,'Berlayar ke Dermaga Sungai');await click(page,'Sandar di Dermaga Sungai');
  await expect(page.locator('#world')).toHaveAttribute('data-region','river');
});
