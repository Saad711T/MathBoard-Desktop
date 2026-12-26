const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
async function exported(page,format){await page.locator('#export').click();await page.locator('#format').selectOption(format);const pending=page.waitForEvent('download');await page.locator('#download').click();return fs.readFileSync(await (await pending).path());}
async function corner(page,buffer,mime){return page.evaluate(async({data,mime})=>{const img=new Image();img.src=`data:${mime};base64,${data}`;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);return [...c.getContext('2d').getImageData(0,0,1,1).data];},{data:buffer.toString('base64'),mime});}
test('smooth pen uses quadratic curves and icons replace tool glyphs',async({page})=>{
  await page.goto('/');await page.locator('[data-tool=smooth]').click();await expect(page.locator('#smooth-controls')).toBeVisible();
  expect(await page.locator('.tools button').count()).toBe(await page.locator('.tools button svg').count());
  await page.mouse.move(350,320);await page.mouse.down();for(let i=1;i<=20;i++)await page.mouse.move(350+i*10,320+Math.sin(i/4)*50);await page.mouse.up();
  const svg=(await exported(page,'svg')).toString();expect(svg).toContain(' Q');expect(svg).not.toContain('<polyline');
  await page.locator('#undo').click();await expect(page.locator('#object-count')).toHaveText('0 objects');await page.locator('#redo').click();await expect(page.locator('#object-count')).toHaveText('1 objects');
});
test('dark canvas persists and exports black, with independent transparency',async({page})=>{
  await page.goto('/');await page.locator('#theme-toggle').click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.locator('#color')).toHaveValue('#ffffff');
  await page.mouse.move(350,300);await page.mouse.down();await page.mouse.move(500,350,{steps:8});await page.mouse.up();
  await expect(page.locator('#save-status')).toHaveText('Saved on this device');await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.locator('#color')).toHaveValue('#ffffff');
  for(const format of ['png','jpg','jpeg'])expect(await corner(page,await exported(page,format),format==='png'?'image/png':'image/jpeg')).toEqual([0,0,0,255]);
  const svg=(await exported(page,'svg')).toString();expect(svg).toContain('fill="#000000"');
  const pdf=await exported(page,'pdf');const start=pdf.indexOf(Buffer.from([255,216])),end=pdf.indexOf(Buffer.from([255,217]),start)+2;expect(await corner(page,pdf.subarray(start,end),'image/jpeg')).toEqual([0,0,0,255]);
  await page.screenshot({path:'test-results/dark-desktop.png'});
  await page.locator('#background').uncheck();expect((await corner(page,await exported(page,'png'),'image/png'))[3]).toBe(0);expect((await exported(page,'svg')).toString()).not.toContain('fill="#000000"');
  await page.locator('#theme-toggle').click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});
test('legacy project defaults to light and invalid themes are normalized',async({page})=>{
  await page.goto('/');expect(await page.evaluate(()=>BoardCore.validate({version:1,background:true,objects:[]}).theme)).toBe('light');
  expect(await page.evaluate(()=>BoardCore.validate({version:1,background:true,theme:'url(evil)',objects:[]}).theme)).toBe('light');
});
