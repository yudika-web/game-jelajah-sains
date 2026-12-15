import {test,expect} from '@playwright/test';

test.setTimeout(180000);

test('all welcome controls fit windowed laptop, embedded and narrow viewports',async({page})=>{
  await page.goto('/');
  await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
  await page.locator('#input-mode').selectOption('laptop');
  for(const [width,height] of [[1918,878],[1366,650],[1280,585],[1024,512],[900,490],[854,480],[844,390],[640,360],[390,700],[360,640],[320,568]]){
    await page.setViewportSize({width,height});
    const clipped=await page.locator('.welcome').evaluate(el=>{
      const controls=el.querySelectorAll('select,button,.check-label');
      return [...controls].filter(btn=>{
        const box=btn.getBoundingClientRect();
        return !box.height||box.y<0||box.bottom>innerHeight||box.left<0||box.right>innerWidth||
          !btn.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
      }).map(btn=>btn.id||btn.className);
    });
    expect(clipped,width+'x'+height).toEqual([]);
    expect(await page.locator('.welcome').evaluate(el=>el.scrollHeight-el.clientHeight),width+'x'+height).toBe(0);
  }
  await page.setViewportSize({width:1280,height:585});
  await page.locator('#welcome-missions').click();
  await page.locator('#center-cave').click();
  await expect(page.locator('#cave')).toHaveAttribute('data-room','hall');
  await page.keyboard.press('1');
  await expect(page.locator('#cave')).toHaveAttribute('data-room','azur');
  await page.keyboard.press('1');
  await expect(page.locator('#cave-action')).toHaveText('Putar 1');
  await page.keyboard.press('f');
  await expect(page.locator('body')).not.toHaveAttribute('data-save-state','pending');
  await page.keyboard.press('p');
  await page.locator('#cave-leave').click();
  await expect(page.locator('#cave')).toHaveCount(0);
  await expect(page.locator('#center-cave')).toContainText('Lanjut');
});

test.describe('Gua Kristal on touch devices',()=>{
  test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:700}});
  test('opens Surya via Kecubung, resumes mid-puzzle, practices and combines branch rewards',async({page})=>{
    const errors:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    const tap=(s:string)=>page.locator(s).tap(),cave=page.locator('#cave');
    const room=(name:string)=>expect(cave).toHaveAttribute('data-room',name);
    const turn=async(i:number)=>{
      await tap('button[data-mirror="'+i+'"]');
      await expect(page.locator('#cave-action')).toHaveText('Putar '+(i+1));
      await tap('#cave-action');
      await expect(page.locator('#cave-tip')).not.toHaveText('Menyimpan…');
    };
    await page.goto('/');
    await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
    await tap('#welcome-cave');await room('hall');
    await expect(page.locator('[data-gate=sun]')).toBeDisabled();
    await tap('[data-gate=amethyst]');await room('amethyst');
    await turn(0);
    await page.reload();await expect(page.locator('#welcome-cave')).toContainText('Lanjut');
    await tap('#welcome-cave');await room('amethyst');
    await turn(1);await turn(2);
    await expect(page.locator('#cave-sheet')).toContainText('+50 XP');
    await tap('#cave-hall');await room('hall');
    await page.setViewportSize({width:844,height:390});
    await tap('[data-gate=sun]');await room('sun');
    for(const i of [0,1,3])await turn(i);
    await expect(page.locator('#cave-sheet')).toContainText('+100 XP');
    await tap('#cave-replay');
    await expect(cave).toHaveAttribute('data-mode','practice');
    await turn(0);await tap('#cave-back');await room('hall');
    await expect(page.locator('#cave-progress')).toContainText('150 XP');
    await page.setViewportSize({width:360,height:640});
    await tap('[data-gate=azur]');await room('azur');
    await turn(0);await turn(1);
    await expect(page.locator('#cave-sheet')).toContainText('200 XP');
    await tap('#cave-leave');await tap('#open-kit');
    await expect(page.locator('#kit-xp')).toHaveText('200 XP Ekspedisi');
    expect(errors).toEqual([]);
  });
});
