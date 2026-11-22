import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./e2e',fullyParallel:false,workers:1,timeout:30000,
 use:{baseURL:'http://localhost:4173',channel:'msedge',headless:true,reducedMotion:'reduce',viewport:{width:1440,height:1100},screenshot:'only-on-failure',trace:'retain-on-failure'},
 webServer:{command:'node server.mjs',url:'http://localhost:4173',reuseExistingServer:true,timeout:15000},
 reporter:'list'
});
