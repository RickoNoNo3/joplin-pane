const fs=require('node:fs'),path=require('node:path');
// The legacy profile is moved intact, preserving drafts, permissions and session data.
function migrateConfig(destination){
 const legacy=path.join(path.dirname(destination),'JoplinTasks');
 if(fs.existsSync(destination)||!fs.existsSync(legacy))return false;
 fs.renameSync(legacy,destination);
 return true;
}
module.exports={migrateConfig};
