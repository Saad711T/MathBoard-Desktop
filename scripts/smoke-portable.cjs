const {chromium}=require('@playwright/test');
const {spawn}=require('node:child_process');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
  const child=spawn(path.resolve('release/MathBoard-Studio-1.1.0-x64.exe'),['--remote-debugging-port=9337','--user-data-dir='+path.resolve('test-results/portable-profile-'+Date.now())],{env,windowsHide:true,stdio:'ignore'});
  let browser;
  try{
    let ready=false;
    for(let i=0;i<60;i++){try{const r=await fetch('http://127.0.0.1:9337/json/version');if(r.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,500));}
    assert.ok(ready,'Portable application must expose the test debugging endpoint');
    browser=await chromium.connectOverCDP('http://127.0.0.1:9337');
    const context=browser.contexts()[0],page=context.pages()[0];await page.waitForSelector('#board');
    assert.equal(await page.title(),'MathBoard Studio');
    assert.equal(await page.evaluate(()=>typeof require),'undefined');
    await page.locator('#theme-toggle').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    assert.equal(await page.locator('#color').inputValue(),'#ffffff');
    assert.equal(await page.locator('.tools button svg').count(),13);
    await page.mouse.move(350,300);await page.mouse.down();await page.mouse.move(600,420,{steps:15});await page.mouse.up();
    assert.equal(await page.locator('#object-count').textContent(),'1 objects');
    await page.screenshot({path:'test-results/portable-app.png'});
    console.log('Standalone portable EXE launched successfully and drawing works.');
  }finally{
    if(browser){const session=await browser.newBrowserCDPSession();await session.send('Browser.close').catch(()=>{});await browser.close().catch(()=>{});}
    if(child.exitCode===null)await Promise.race([new Promise(r=>child.once('exit',r)),new Promise(r=>setTimeout(r,3000))]);
    if(child.exitCode===null)child.kill();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
