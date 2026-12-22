import {defineConfig} from '@playwright/test';
const port=Number(process.env.FATEBOUND_TEST_PORT||4174),baseURL=`http://localhost:${port}`;
// The opening is off too, so specs measure the spin itself; tests/e2e/opening.spec.js turns it on.
// Most specs test creation, so the life journey starts switched off; tests/e2e/journey.spec.js turns it back on.
const journeyOff={cookies:[],origins:[{origin:baseURL,localStorage:[{name:'fatebound.journey.v1',value:'off'},{name:'fatebound.opening.v1',value:'off'}]}]};
export default defineConfig({
 testDir:'./tests/e2e',fullyParallel:false,workers:1,timeout:30000,
 use:{baseURL,storageState:journeyOff,channel:'msedge',headless:true,reducedMotion:'reduce',viewport:{width:1440,height:1100},screenshot:'only-on-failure',trace:'retain-on-failure'},
 webServer:process.env.FATEBOUND_EXTERNAL_SERVER?undefined:{command:'node server.mjs',env:{PORT:String(port)},url:baseURL,reuseExistingServer:false,timeout:15000},
 reporter:'list'
});
