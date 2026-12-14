import {expect,test,type Page} from '@playwright/test';

test.use({viewport:{width:390,height:700},isMobile:true,hasTouch:true,deviceScaleFactor:.8});
test.setTimeout(120000);
async function practice(page:Page,name:string){
  await page.goto('/');
  await page.locator('#welcome-missions').tap();
  await page.locator('#mission-search').fill('A03');
  await page.locator('#mission-results button').tap();
  await page.getByRole('button',{name:'Latih Penjaga Kanopi'}).tap();
  await page.getByRole('button',{name}).tap();
  await expect(page.locator('#guardian')).toHaveAttribute('data-phase','ready');
  await expect(page.locator('#world')).toHaveAttribute('data-region','rimba');
  await expect(page.locator('#panel')).toBeHidden();
}
async function layout(page:Page){
  const issues=await page.evaluate(()=>{
    const rects=[...document.querySelectorAll('#joystick,#guardian header,.boss-buttons button')]
      .map(el=>el.getBoundingClientRect()).filter(r=>r.width);
    return rects.filter((r,i)=>r.width<44||r.height<44||r.top<0||r.left<0||r.right>innerWidth||r.bottom>innerHeight||
      rects.slice(i+1).some(s=>s.left<r.right&&r.left<s.right&&s.top<r.bottom&&r.top<s.bottom)).length;
  });
  expect(issues).toBe(0);
}
test('touch joystick, timed counters and a tap on the deck work across rotation',async({page,browserName})=>{
  test.skip(browserName!=='chromium','Native touch input via CDP');
  await practice(page,'Fase 1 · Lengan penyapu');
  const h=page.locator('#guardian');
  const tap=(id:string)=>page.locator('#boss-'+id).tap();
  await tap('start');await tap('pause');
  await page.locator('#boss-slow').check();
  await expect(h).toHaveAttribute('data-phase','warning');
  await tap('resume');await layout(page);
  const stick=(await page.locator('#joystick').boundingBox())!;
  const client=await page.context().newCDPSession(page);
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:stick.x+9,y:stick.y+stick.height/2,id:1}]});
  await page.waitForSelector('#guardian[data-safe=true]');
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect(h).toHaveAttribute('data-phase','opening',{timeout:22000});
  await tap('act');
  await page.setViewportSize({width:844,height:390});
  await expect(h).toHaveAttribute('data-phase','warning',{timeout:14000});
  await layout(page);
  await page.touchscreen.tap(509,290);
  await expect(h).toHaveAttribute('data-safe','true');
  await expect(h).toHaveAttribute('data-phase','opening',{timeout:22000});
  await tap('act');
  await expect(h).toHaveAttribute('data-phase','won');
  await expect(h).toHaveAttribute('data-hp','3');await layout(page);
  await tap('back');
  await expect(page.locator('#guardian')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Ikuti cerita'})).toBeVisible();
});
test('shield cannot activate a distant fan, defeat and retry restore the same phase',async({page})=>{
  await practice(page,'Fase 2 · Sulur dan kipas');
  const h=page.locator('#guardian');
  await page.locator('#boss-start').tap();await page.locator('#boss-guard').tap();
  await expect(h).toHaveAttribute('data-phase','opening',{timeout:20000});
  await expect(h).toHaveAttribute('data-hp','3');
  await expect(page.locator('#boss-act')).toBeDisabled();
  await expect(h).toHaveAttribute('data-phase','lost',{timeout:78000});
  await page.getByRole('button',{name:'Ulangi checkpoint'}).tap();
  await expect(h).toHaveAttribute('data-step','fans');
  await expect(h).toHaveAttribute('data-hp','3');
  await expect(h).toHaveAttribute('data-phase','ready');
  await page.locator('#boss-pause').tap();await page.locator('#boss-exit').tap();
  await expect(page.locator('#guardian')).toHaveCount(0);
  await expect(page.locator('#world')).toHaveAttribute('data-canopy-bridge','raised');
});
