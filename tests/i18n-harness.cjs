const {app}=require('electron');
globalThis.testLanguages=JSON.parse(process.env.JP_TEST_LANGUAGES||'["fr-CA"]');
app.getPreferredSystemLanguages=()=>globalThis.testLanguages;
require('../src/main.cjs');
