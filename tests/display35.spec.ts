import {expect,test,type Page} from '@playwright/test';

test.setTimeout(145000);
async function start(page:Page){
  await page.goto('/');
  await page.locator('#start').click({timeout:40000});
}
async function layout(page:Page){
  const hits=await page.evaluate(()=>{
    const box=(el:Element)=>el.getBoundingClientRect();
    const nodes=[...document.querySelectorAll('#zoom-out,#zoom-normal,#zoom-in,#phone-missions,#field-atlas,#joystick,#run-toggle,#interact,.dock,#mini-map,#settings')].filter(el=>box(el).width);
    const errors:string[]=[];
    for(const a of nodes){
      const r=box(a);
      if(r.width<44||r.height<44||r.x<0||r.y<0||r.right>innerWidth||r.bottom>innerHeight)errors.push(a.id);
      if(!a.id.startsWith('zoom-'))continue;
      for(const b of nodes){
        if(a===b)continue;
        const s=box(b);
        if(r.left<s.right&&r.right>s.left&&r.top<s.bottom&&r.bottom>s.top)errors.push(a.id+' vs '+b.id);
      }
    }
    return errors;
  });
  expect(hits).toEqual([]);
}
test.describe('Layar ponsel',()=>{
  test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  test('real two-finger gestures do not turn into walking, orbiting or extra taps',async({page,browserName})=>{
    test.skip(browserName!=='chromium','Uses CDP for native multitouch');
    await start(page);
    const world=page.locator('#world'),zoom=page.locator('#zoom-value');
    await expect(world).toHaveAttribute('data-camera-yaw',/.+/,{timeout:15000});
    const yaw=await world.getAttribute('data-camera-yaw');
    const client=await page.context().newCDPSession(page);
    async function pinch(from:number,to:number){
      const points=(gap:number)=>[{x:195-gap,y:350,id:0},{x:195+gap,y:350,id:1}];
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points(from)});
      await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points(to)});
      await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }
    await pinch(90,65);await expect(zoom).toHaveText('0,8×');
    await pinch(65,90);await expect(zoom).toHaveText('1×');
    await expect(world).toHaveAttribute('data-camera-yaw',yaw!);
    await expect(world).toHaveAttribute('data-moving','false');
    await expect(page.locator('#panel')).toBeHidden();
  });

  test('land controls fit on short and tall screens, zoom persists and the mission popup stays accessible',async({page})=>{
    const errors:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    await start(page);
    await expect(page.locator('#zoom-controls')).toBeVisible();
    const out=page.locator('#zoom-out'),world=page.locator('#world');
    for(const view of ['far','wide','panorama']){
      await out.tap();await expect(world).toHaveAttribute('data-framing',view);
    }
    await expect(out).toBeDisabled();
    await expect(world).toHaveAttribute('data-view-distance','24.00',{timeout:16000});
    for(const [width,height] of [[390,844],[844,390],[390,664],[568,320],[320,568],[1024,768],[900,540],[360,640]]){
      await page.setViewportSize({width,height});
      await layout(page);
    }
    if(page.context().browser()?.browserType().name()==='chromium'){
      const cdp=await page.context().newCDPSession(page);
      for(const [width,height,insets] of [[390,844,{top:47,bottom:34}],[844,390,{left:47,right:47,bottom:21}]] as const){
        await page.setViewportSize({width,height});
        await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets});
        await layout(page);
      }
      await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{}});
      await page.setViewportSize({width:360,height:640});
    }
    await page.locator('#phone-missions').tap();
    await page.locator('#field-enter').tap();await page.locator('#close-panel').tap();
    await expect(page.locator('#field-atlas')).toBeVisible();await layout(page);
    await page.reload();await page.locator('#start').tap();
    await expect(page.locator('#zoom-value')).toHaveText('0,45×');
    await page.locator('#zoom-normal').tap();
    await expect(world).toHaveAttribute('data-framing','normal');
    await page.locator('#zoom-in').tap();await expect(page.locator('#zoom-in')).toBeDisabled();
    expect(errors).toEqual([]);
  });

});
test.describe('Layar Retina',()=>{
  test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3});
  test('HD draws the full iPhone 13 buffer, rotates and persists separately from lightweight effects',async({page})=>{
    await page.setViewportSize({width:390,height:844});
    await start(page);
    const world=page.locator('#world'),resolution=page.locator('#resolution-mode');
    const buffer=()=>world.evaluate((c:HTMLCanvasElement)=>[c.width,c.height]);
    await expect(world).toHaveAttribute('data-resolution','auto');
    expect((await buffer())[0]).toBeGreaterThanOrEqual(585);
    await page.locator('#settings').tap();
    await expect(page.locator('#low-quality')).toBeChecked();
    await resolution.selectOption('hd');
    await expect.poll(buffer).toEqual([1170,2532]);
    await page.setViewportSize({width:844,height:390});
    await expect.poll(buffer,{timeout:20000}).toEqual([2532,1170]);
    await expect(page.locator('#resolution-info')).toContainText('2532 × 1170',{timeout:10000});
    await page.reload();
    await expect(world).toHaveAttribute('data-resolution','hd',{timeout:25000});
    await expect.poll(buffer).toEqual([2532,1170]);
    await page.locator('#start').tap();await page.locator('#settings').tap();
    await resolution.selectOption('economy');
    await expect.poll(buffer).toEqual([844,390]);
  });
});
test('laptop wheel and settings share the same camera distance',async({page})=>{
  await page.setViewportSize({width:960,height:540});
  await start(page);
  await expect(page.locator('#zoom-controls')).toBeHidden();
  await page.mouse.move(540,280);await page.mouse.wheel(0,100);
  await expect(page.locator('#world')).toHaveAttribute('data-framing','far');
  await page.locator('#settings').click();
  await expect(page.locator('#camera-distance')).toHaveValue('far');
  await page.locator('#camera-distance').selectOption('panorama');
  await page.locator('#close-panel').click();
  await expect(page.locator('#world')).toHaveAttribute('data-framing','panorama');
});
