import {defineConfig} from '@playwright/test';
const port=Number(process.env.FATEBOUND_TEST_PORT||4174),baseURL=`http://localhost:${port}`;
export default defineConfig({
 testDir:'./e2e',fullyParallel:false,workers:1,timeout:30000,
 use:{baseURL,channel:'msedge',headless:true,reducedMotion:'reduce',viewport:{width:1440,height:1100},screenshot:'only-on-failure',trace:'retain-on-failure'},
 webServer:{command:'node server.mjs',env:{PORT:String(port)},url:baseURL,reuseExistingServer:false,timeout:15000},
 reporter:'list'
});
