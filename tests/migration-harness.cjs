// Keep profile migration and startup registration inside the temporary test home.
const os=require('node:os');
os.homedir=()=>process.env.JP_TEST_HOME;
require('../src/main.cjs');
