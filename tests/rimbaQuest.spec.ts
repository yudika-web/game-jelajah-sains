import {expect,test,type Page} from '@playwright/test';

test.use({viewport:{width:390,height:700},isMobile:true,hasTouch:true,deviceScaleFactor:.8});
test.setTimeout(165_000);
async function launch(page:Page,id:string){
  await page.goto('/');
  await page.locator('#welcome-missions').tap();
  await page.locator('#mission-search').fill(id);
  await page.locator('#mission-results button').tap();
}
async function layout(page:Page){
  const problems=await page.evaluate(()=>{
    const controls=Array.from(document.querySelectorAll('#joystick,#zoom-controls,#trail button,#trail-note'))
      .map(el=>({id:el.id||el.textContent,r:el.getBoundingClientRect()})).filter(({r})=>r.width);
    const errors=[];
    for(const [i,{id,r}] of controls.entries()){
      if(r.width<44||(id!=='trail-note'&&r.height<44)||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)errors.push(id);
      for(const other of controls.slice(i+1)){
        const s=other.r;
        if(r.left<s.right&&r.right>s.left&&r.top<s.bottom&&r.bottom>s.top)errors.push(id+' / '+other.id);
      }
    }
    return errors;
  });
  expect(problems).toEqual([]);
}
async function follow(page:Page,step:string){
  const hud=page.locator('#trail');
  await expect(hud).toHaveAttribute('data-step',step);
  await page.locator('#trail-track').tap();
  await expect(hud).toHaveAttribute('data-near','true',{timeout:60000});
  await page.locator('#trail-act').tap();
}
test('A02 requires proximity, pauses, survives rotation and reload, and preserves completed progress',async({page})=>{
  await launch(page,'A02');
  const hud=page.locator('#trail');
  await expect(hud).toHaveAttribute('data-step','relay0');
  await expect(page.locator('#trail-act')).toBeHidden();
  await page.keyboard.press('f');
  await expect(page.locator('#panel')).toBeHidden();
  await page.locator('#zoom-out').tap();
  await expect(page.locator('#zoom-value')).toHaveText('0,8×');
  await page.locator('#trail-info').tap();
  await expect(page.locator('#panel-content')).toContainText('Kirim ping uji');
  await page.locator('#trail-resume').tap();
  await layout(page);
  await follow(page,'relay0');
  await expect(hud).toHaveAttribute('data-step','relay1');
  await expect(page.locator('body')).toHaveAttribute('data-save-state','committed');
  await launch(page,'A02');
  await expect(hud).toHaveAttribute('data-step','relay1');
  await page.setViewportSize({width:844,height:390});
  await expect(page.locator('#joystick')).toBeVisible();
  await layout(page);
  await follow(page,'relay1');await follow(page,'relay2');
  await layout(page);
  await page.locator('#trail-choices button').last().tap();
  await page.locator('#relay-center').tap();
  const review=page.getByRole('button',{name:'Tinjau A02'});
  await review.tap();
  await follow(page,'relay0');
  await expect(hud).toHaveAttribute('data-step','relay1');
  await page.locator('#trail-info').tap();await page.locator('#trail-exit').tap();
  await expect(review).toBeVisible();
  await expect(hud).toHaveCount(0);
});

test('A03 ground route restores the drone in 3D and uses the opposite side of the fan',async({page})=>{
  await launch(page,'A03');
  const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap();
  await tap('Ikuti cerita');await tap('Jalur tanah');
  await follow(page,'trail');
  await expect(page.locator('#trail')).toHaveAttribute('data-step','drone');
  await launch(page,'A03');await tap('Lanjutkan · cerita');
  await page.locator('#trail-guard:visible:enabled').tap();
  await page.locator('#trail-act:visible:enabled').tap();
  await follow(page,'ranger');await follow(page,'wind');
  await page.setViewportSize({width:844,height:390});
  await layout(page);
  await expect.poll(()=>page.locator('#trail-note').evaluate(el=>el.getBoundingClientRect().top)).toBeGreaterThan(195);
  await tap('Prediksi ke timur');await tap('Putar kipas ke timur');
  await tap('Dampingi penjaga menyeberang');
  await expect(page.locator('.canopy-summary')).toContainText('Fase 1');
});
