import {createServer} from 'node:http';
import {expect,test, type FrameLocator, type Page} from '@playwright/test';
const button=(view:Page|FrameLocator,name:string)=>view.getByRole('button',{name,exact:true});
async function fromCenter(view:Page|FrameLocator,name:string) {
  await expect(view.locator('#world')).toHaveAttribute('data-ready','true');
  await view.locator('#welcome-missions').click();
  await button(view,name).click();
}
async function choose(view:Page|FrameLocator,name:string) {
  await button(view,'Dekati penanda').click();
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
  await choose(view,'Buka panel dok');
  await expect(view.locator('.chapter-controls h3')).toHaveText('Pilih tempat berlindung');
  await page.reload();
  await fromCenter(view,'Lanjutkan A01');
  await choose(view,'Bertahan di jalur tengah');
  await expect(view.locator('.chapter-feedback')).toContainText('Periksa kembali');
  await button(view,'Berlindung di ceruk barat').click();
  await choose(view,'Saat inti terbuka');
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
