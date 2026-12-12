import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
 testDir:'./tests',fullyParallel:false,workers:2,timeout:45000,
 expect:{timeout:10000},
 reporter:[['list'],['json',{outputFile:'../work/qa-results.json'}]],
 use:{baseURL:process.env.TEST_BASE_URL??'http://localhost:3100',headless:true,trace:'retain-on-failure',screenshot:'only-on-failure'},
 projects:[{name:'chromium',use:{...devices['Desktop Chrome'],channel:'chrome'}}]
});
