import {test,expect} from '@playwright/test';

test.setTimeout(240000);
test('windowed laptop can spend its free point and cancel a new build without affecting XP',async({page})=>{
  await page.setViewportSize({width:1280,height:585});
  await page.goto('/');
  await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
  const click=(s:string)=>page.locator(s).click();
  await click('#welcome-missions');await click('#center-tree');
  await expect(page.locator('#tree-points')).toHaveText('1 / 1 poin tersisa');
  await click('[data-node=pulse-3]');await expect(page.locator('#tree-edit')).toBeDisabled();
  await click('[data-node=guard-1]');await click('#tree-edit');
  await expect(page.locator('[data-node=guard-1]')).toHaveAttribute('aria-pressed','true');
  await click('#tree-save');
  await expect(page.locator('#center-tree')).toContainText('0 poin tersisa');
  await click('#open-kit');await click('#kit-tree');
  await click('#tree-reset');await click('[data-style=agile]');await click('#tree-back');
  await expect(page.locator('#kit-tree')).toContainText('Penjaga 1');
  await expect(page.locator('#kit-xp')).toHaveText('0 XP Ekspedisi');
  await page.reload();await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
  await click('#welcome-boss');await expect(page.locator('#rb-tree')).toContainText('Penjaga 1');
  await click('[data-boss=manta]');await expect(page.locator('#rb')).toHaveAttribute('data-hp','4');
  await click('#rb-pause');await click('#rb-exit');
  await click('#center-wild');await click('#wild-track');
  await expect(page.locator('#wild-hud')).toHaveAttribute('data-hp','4',{timeout:60000});
  await click('#wild-pause');await expect(page.locator('#wild-panel')).toContainText('Penjaga 1');
});

test.describe('touch builds',()=>{
  test.use({isMobile:true,hasTouch:true,viewport:{width:390,height:700}});
  test('adapts to small screens, keeps tempo and earns no XP for replay after a respec',async({page})=>{
    const errors:string[]=[];
    page.on('pageerror',err=>errors.push(err.message));
    const tap=(s:string)=>page.locator(s).tap();
    await page.goto('/');
    await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
    await page.locator('#input-mode').selectOption('hp');
    await tap('#start');await tap('#settings');
    const pending=page.waitForEvent('download');
    await tap('#export');
    const stream=await (await pending).createReadStream(),chunks:Buffer[]=[];
    for await(const chunk of stream)chunks.push(chunk);
    const game=JSON.parse(Buffer.concat(chunks).toString());
    game.fieldNotes.patrols=['town','garden','workshop'];
    game.expedition.checkpoint='complete';
    game.expedition.bosses={orchid:3,manta:0,falcon:0};
    await page.locator('#import-file').setInputFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(game))});
    await expect(page.locator('#settings-feedback')).toContainText('Cadangan valid');
    await tap('#close-panel');await tap('#phone-missions');await tap('#mission-center');await tap('#center-boss');
    await page.locator('#rb-tempo').selectOption('relaxed');await tap('#rb-tree');
    await tap('[data-style=pulse]');
    await expect(page.locator('#tree-points')).toHaveText('0 / 5 poin tersisa');
    for(const [width,height] of [[320,568],[360,640],[390,700],[390,844],[667,375],[844,390],[900,490],[1280,585]]){
      await page.setViewportSize({width,height});
      await expect(page.locator('#tree-save')).toBeInViewport({ratio:1});
      await expect(page.locator('#tree-back')).toBeInViewport({ratio:1});
      expect(await page.locator('#panel').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
    }
    await page.setViewportSize({width:390,height:700});
    await tap('[data-node=pulse-1]');await tap('#tree-edit');
    await expect(page.locator('#tree-points')).toHaveText('3 / 5 poin tersisa');
    await tap('[data-node=pulse-3]');await tap('#tree-edit');
    await tap('#tree-save');
    await expect(page.locator('#rb-tempo')).toHaveValue('relaxed');
    await tap('[data-boss=orchid]');await tap('#rb-dash:enabled');
    await expect(page.locator('#rb-tip')).toContainText('Kilatan');
    await tap('#rb-pulse:enabled');
    await expect(page.locator('#rb-sheet')).toContainText('sudah pernah');
    await tap('#rb-select');await tap('#rb-tree');await tap('[data-style=guard]');await tap('#tree-save');
    await tap('#rb-leave');await tap('#open-kit');
    await expect(page.locator('#kit-tree')).toContainText('Penjaga 3');
    await expect(page.locator('#kit-xp')).toHaveText('550 XP Ekspedisi');
    await expect(page.locator('.kit-stock')).toContainText('6 paduan');
    expect(errors).toEqual([]);
  });
});
