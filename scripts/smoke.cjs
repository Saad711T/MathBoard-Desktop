const { _electron: electron } = require('@playwright/test');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
  const app=await electron.launch({executablePath:path.resolve('release/win-unpacked/MathBoard Studio.exe'),args:['--user-data-dir='+path.resolve('test-results/desktop-profile')],env});
  try {
    const window=await app.firstWindow();await window.waitForSelector('#board');
    assert.equal(await window.title(),'MathBoard Studio');
    assert.equal(await window.evaluate(()=>typeof require),'undefined');
    const preferences=await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].webContents.getLastWebPreferences());
    assert.equal(preferences.sandbox,true);assert.equal(preferences.contextIsolation,true);assert.equal(preferences.nodeIntegration,false);
    await window.mouse.move(350,300);await window.mouse.down();await window.mouse.move(550,450,{steps:15});await window.mouse.up();
    assert.equal(await window.locator('#object-count').textContent(),'1 objects');
    await window.screenshot({path:'test-results/desktop-app.png'});
    console.log('Packaged Windows application launched; drawing and renderer security checks passed.');
  } finally { await app.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
