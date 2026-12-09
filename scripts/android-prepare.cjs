const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base=path.join(root,'src-tauri/gen/android/app/src/main'),manifest=path.join(base,'AndroidManifest.xml');
if(!fs.existsSync(manifest)){console.error('Execute npm run android:init primeiro.');process.exit(1)}
let m=fs.readFileSync(manifest,'utf8');const attr=(tag,name,value)=>new RegExp('android:'+name+'="[^"]*"').test(tag)?tag.replace(new RegExp('android:'+name+'="[^"]*"'),'android:'+name+'="'+value+'"'):tag.replace(/>$/,' android:'+name+'="'+value+'">');
let found=false;m=m.replace(/<activity\b[^>]*>/g,t=>{if(!/android:name="[^"]*MainActivity"/.test(t))return t;found=true;return attr(attr(t,'screenOrientation','portrait'),'enableOnBackInvokedCallback','false')});if(!found)throw Error('MainActivity não encontrado no manifesto.');m=m.replace(/<application\b[^>]*>/,t=>attr(t,'allowBackup','false'));fs.writeFileSync(manifest,m);
const dest=path.join(base,'java/com/rznsoft/intel/MainActivity.kt');fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,'android/MainActivity.kt'),dest);console.log('Android configurado.');
