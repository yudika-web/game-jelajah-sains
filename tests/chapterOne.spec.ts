import {createServer} from 'node:http';
import {expect,test, type FrameLocator, type Page} from '@playwright/test';
test.setTimeout(210000);
const button=(view:Page|FrameLocator,name:string)=>view.getByRole('button',{name,exact:true});
async function fromCenter(view:Page|FrameLocator,name:string) {
  await expect(view.locator('#world')).toHaveAttribute('data-ready','true');
  await view.locator('#welcome-missions').click();
  await button(view,name).click();
}
async function choose(view:Page|FrameLocator,name:string) {
  await view.locator('#trail-track').click();
  await expect(view.locator('#trail')).toHaveAttribute('data-near','true',{timeout:45000});
  if(name.startsWith('Ke arah')){
    await button(view,'Atur antena').click();
    await button(view,'Ke arah Pos Rimba').click();
    await expect(view.locator('#trail-note')).toContainText('Pos sudah menjawab');
  }
  await button(view,name).click();
}
test('Bab I resumes inside an iframe and leads from the nursery to A03',async({page,baseURL})=>{
  const game=new URL(baseURL!+'/');
  const host=createServer((_,res)=>{
    res.setHeader('Content-Type','text/html');
    res.end(`<iframe title="Jelajah Sains" src="${game.href}" style="width:890px;height:470px;border:0"></iframe>`);
  });
  await new Promise<void>(resolve=>host.listen(0,'127.0.0.1',resolve));
  try {
  const address=host.address();
  if(!address || typeof address==='string') throw Error('Host iframe tidak tersedia.');
  await page.setViewportSize({width:930,height:530});
  await page.goto(`http://127.0.0.1:${address.port}/`);
  const view=page.frameLocator('iframe');
  await fromCenter(view,'Mainkan A01');
  const hud=view.locator('#duel');
  await expect(hud).toHaveAttribute('data-phase','dock',{timeout:30000});
  await expect(view.locator('#duel-dock')).toBeDisabled();
  await page.keyboard.down('w');
  await expect(view.locator('#duel-dock')).toBeEnabled({timeout:10000});
  await page.keyboard.up('w');
  await page.keyboard.press('f');
  await expect(hud).toHaveAttribute('data-phase',/chase|warn/);
  await expect(view.locator('body')).toHaveAttribute('data-save-state','committed');
  await page.reload();
  await fromCenter(view,'Lanjutkan A01');
  const phase=(value:string)=>expect(hud).toHaveAttribute('data-phase',value,{timeout:24000});
  await phase('warn');
  await page.keyboard.press('Escape');
  await view.locator('#duel-relaxed').check();
  await expect(hud).toHaveAttribute('data-phase','warn');
  await view.locator('#duel-resume').click();
  for(let i=0;i<3;i++){
    await phase('warn');
    if(i===1){
      await expect(hud).toHaveAttribute('data-cover','true');
      await expect(hud).toHaveAttribute('data-safe','false');
      await expect(view.locator('#duel-switch')).toBeVisible();
      await page.keyboard.press('t');
      await expect(hud).toHaveAttribute('data-target','B');
      await expect(view.locator('#duel-B')).toHaveAttribute('aria-pressed','true');
    }else await expect(view.locator('#duel-switch')).toBeHidden();
    await page.keyboard.press('Space');
    await phase('exposed');
    if(i===1){
      await expect(hud).toHaveAttribute('data-blocked','1');
      await expect(view.locator('#duel-hint')).toContainText('Panel turun');
    }
    await page.keyboard.press('f');
    await expect(view.locator('#duel-fire')).toBeDisabled();
    await expect(view.locator('#duel-fire')).toBeEnabled({timeout:10000});
    await page.keyboard.press('f');
    await expect(hud).toHaveAttribute('data-cores',String(2-i),{timeout:10000});
  }
  await phase('repair');
  await expect(hud).toHaveAttribute('data-hp','3');
  const towardDock=Number(await view.locator('#world').getAttribute('data-x'))>0?'a':'d';
  await page.keyboard.down(towardDock);
  await view.locator('#duel-dock:enabled').waitFor({timeout:10000});
  await page.keyboard.up(towardDock);
  await view.locator('#duel-dock').click();
  await expect(view.locator('#duel-reward')).toContainText('+100 XP');
  await expect(hud).toHaveCount(0);
  await button(view,'Lanjut ke A02').click();
  await choose(view,'Kirim ping di Pos Rimba');
  await choose(view,'Kirim ping di Titian');
  await choose(view,'Ke arah suar di seberang jembatan');
  await button(view,'Lanjut ke A03').click();
  await expect(view.locator('#panel-title')).toHaveText('Suar Padam di Rimba');
  await button(view,'Ke Pusat Misi').click();
  await expect(button(view,'Tinjau A01')).toBeVisible();
  await expect(button(view,'Tinjau A02')).toBeVisible();
  await expect(button(view,'Mainkan A03')).toBeInViewport();
  await button(view,'Tinjau A01').click();
  await phase('dock');
  await view.locator('#duel-pause').click();
  await view.locator('#duel-exit').click();
  await expect(button(view,'Tinjau A01')).toBeVisible();
  await expect(button(view,'Tinjau A02')).toBeVisible();
  } finally {host.closeAllConnections();host.close();}
});
test('teacher can filter directly to an IPA episode without expedition progress',async({page})=>{
  await page.goto('/');
  await page.locator('#class-mode').click();
  await page.locator('#class-new').click();
  const form=page.locator('#class-create');
  await form.locator('[name=grade]').selectOption('VIII');
  await form.locator('[name=code]').fill('VIII-B');
  await page.locator('#class-target-search').fill('m16-e1');
  await expect(form.locator('[name=target] option')).toHaveCount(1);
  await expect(form.locator('[name=target]')).toHaveValue('M16-E1');
  await button(page,'Mulai sesi kelas').click();
  await expect(page.locator('body')).toHaveAttribute('data-play-mode','classroom');
  await expect(page.locator('#active-mission')).toHaveValue('M16-E1');
  await expect(page.locator('#world')).toHaveAttribute('data-region','coast');
});
