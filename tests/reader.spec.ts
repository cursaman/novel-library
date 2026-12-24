import { test,expect } from '@playwright/test';
import fs from 'node:fs';
test('Library search, all chapters, page turns, book settings and saved progress',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/');await expect(page.getByRole('heading',{name:'잠시, 이야기 속으로.'})).toBeVisible();
 await page.getByRole('textbox',{name:'작품 검색'}).fill('없는제목');await expect(page.getByText('찾는 이야기가 아직 없어요')).toBeVisible();
 await page.getByRole('button',{name:'모든 작품 보기'}).click();await page.getByRole('link',{name:'작품 소개·목차'}).click();
 await expect(page.locator('.chapter-list a')).toHaveCount(20);
 await page.getByRole('link',{name:'첫 화부터 읽기'}).click();await expect(page.locator('.page-position')).toContainText('1–2');
 await page.keyboard.press('ArrowRight');await expect(page.locator('.page-position')).toContainText('3–4');
 await page.reload();await expect(page.locator('.page-position')).toContainText('3–4');
 await page.getByRole('button',{name:'읽기 설정 열기'}).click();await page.getByRole('button',{name:'어둡게'}).click();await page.getByRole('button',{name:'글자 크게'}).click();await page.getByRole('button',{name:'닫기',exact:true}).click();
 await expect(page.locator('.reader')).toHaveClass(/theme-night/);
 await expect(page.locator('.reader')).toHaveCSS('--reading-size','19px');
 await page.reload();await expect(page.locator('.reader')).toHaveClass(/theme-night/);
 await page.getByRole('button',{name:'1부 · 1화'}).click();await page.getByRole('link',{name:/20.*무너지는 동맹/}).click();await expect(page).toHaveURL(/\/20/);await expect(page.locator('.paper-title')).toContainText('20화. 무너지는 동맹');
 await page.locator('#reading-position').press('End');await expect(page.getByText('공개된 마지막 화까지 읽었어요.')).toBeVisible();
 await page.goto('/');await expect(page.locator('.continue-card')).toContainText('20화');
});
for(const width of [1440,390])test(`Pagination conserves every character and fits the page at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:width===390?844:1000});
 const source=JSON.parse(fs.readFileSync('content/chapters/lotto-407/17.json','utf8'));
 await page.goto('/read/lotto-407/17?start=1');await expect(page.locator('.loading-page')).toHaveCount(0);await expect(page.locator('.paper-title')).toBeVisible();
 const all:string[]=[];
 const max=Number(await page.locator('#reading-position').getAttribute('max'));
 for(let i=0;i<=max;i++){
  if(i===0)await page.locator('#reading-position').press('Home');else await page.locator('#reading-position').press('ArrowRight');
  await expect(page.locator('#reading-position')).toHaveValue(String(i));
  const visible=page.locator('.paper-page:visible');
  all.push(...await visible.locator('.paper-paragraph, .scene-break').allTextContents());
  for(const body of await visible.locator('.paper-content').all())expect(await body.evaluate(el=>el.scrollHeight<=el.clientHeight+2)).toBeTruthy();
 }
 expect(all.join('').replace(/\s/g,'')).toBe(source.paragraphs.join('').replace(/\s/g,''));
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
test('Mobile swipe, chapter boundary and all public routes',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/read/lotto-407/1?start=1');await expect(page.locator('.page-position')).toContainText('1 /');
 await page.locator('.book-spread').evaluate(el=>{const start=new Touch({identifier:1,target:el,clientX:300,clientY:300});const end=new Touch({identifier:1,target:el,clientX:100,clientY:305});el.dispatchEvent(new TouchEvent('touchstart',{touches:[start],bubbles:true}));el.dispatchEvent(new TouchEvent('touchend',{changedTouches:[end],bubbles:true}));});await expect(page.locator('.page-position')).toContainText('2 /');
 await page.locator('#reading-position').press('End');await page.getByRole('button',{name:'다음 화',exact:true}).click();await expect(page).toHaveURL(/\/2/);await expect(page.locator('.paper-title')).toContainText('2화.');
 for(let number=1;number<=20;number++){const response=await page.request.get(`/read/lotto-407/${number}`);expect(response.status()).toBe(200);}
 expect((await page.request.get('/read/lotto-407/999')).status()).toBe(404);
});
