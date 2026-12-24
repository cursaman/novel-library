import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'tests',testMatch:'*.spec.ts',fullyParallel:false,timeout:90000,workers:1,reporter:'list',use:{baseURL:process.env.BASE_URL||'http://127.0.0.1:3100',channel:'chrome',headless:true,reducedMotion:'reduce'}});
