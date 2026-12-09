const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'web/audio'),manifest=require('../docs/audio-sha256.json');
const expected='ack admin_required authorized cancel connect decrypt denied done failed hold hold_cancel lockout loss pause ready recovery resume slow start unlocked verify'.split(' ').map(x=>x+'.mp3').sort();
assert.deepEqual(Object.keys(manifest).sort(),expected);assert.deepEqual(fs.readdirSync(dir).sort(),expected);
for(const name of expected){const f=path.join(dir,name);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'),manifest[name],name);const r=spawnSync('ffmpeg',['-v','error','-xerror','-i',f,'-f','null','-'],{encoding:'utf8'});assert.equal(r.status,0,`${name}: ${r.error||r.stderr}`)}
for(const name of ['branding/intel-icon.svg','src-tauri/icons/icon.png','src-tauri/icons/icon.ico','android/res/drawable/intel_mark.xml','android/res/drawable/intel_splash.xml','android/res/mipmap-anydpi/intel_launcher.xml','android/res/mipmap-anydpi-v26/intel_launcher.xml'])assert.ok(fs.statSync(path.join(root,name)).size>0,name);
console.log('21 áudios íntegros e recursos de identidade visual presentes.');
