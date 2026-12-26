const { defineConfig } = require('@playwright/test');
module.exports=defineConfig({testDir:'tests',timeout:30000,workers:1,use:{channel:'chrome',baseURL:'http://127.0.0.1:4173',viewport:{width:1440,height:960}},webServer:{command:'node scripts/serve.cjs',url:'http://127.0.0.1:4173',reuseExistingServer:true}});
