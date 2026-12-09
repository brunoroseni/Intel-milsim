from pathlib import Path
import sys

root = Path(sys.argv[1])

def edit(name, changes):
    p = root / name
    text = p.read_text(encoding='utf-8')
    for old, new in changes:
        if text.count(old) != 1:
            raise RuntimeError(f'{name}: expected exactly one match: {old[:100]}')
        text = text.replace(old, new, 1)
    p.write_text(text, encoding='utf-8')

edit('web/engine.js', [
    ("code:false,sound:", "code:false,extractionCode:'',sound:"),
    ("const fresh=", "const validCode=v=>typeof v==='string'&&/^[A-Za-z0-9]{1,32}$/.test(v);\nconst fresh="),
    ("function tick(s,now,makeCode=()=>String(Math.floor(100000+Math.random()*900000)))", "function tick(s,now)"),
    ("q.code=q.settings.code?makeCode():null", "q.code=q.settings.code&&validCode(q.settings.extractionCode)?q.settings.extractionCode:null"),
    ("return {defaults,fresh,", "return {defaults,validCode,fresh,"),
])
edit('web/index.html', [
    ('Gerar código de extração<small>6 dígitos após conclusão</small>', 'Exibir código de extração<small>Código definido pelo administrador, exibido após conclusão</small>'),
    ('<input id="generateCode" type="checkbox" class="switch"></label>', '<input id="generateCode" type="checkbox" class="switch"></label><div id="extractionCodeRow" class="field" hidden><label for="extractionCode">Código de extração</label><small>1–32 letras ou números. Maiúsculas e minúsculas são preservadas.</small><div class="secret-input"><input id="extractionCode" type="password" maxlength="32" pattern="[A-Za-z0-9]{1,32}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="••••••••" disabled><button type="button" id="toggleCode" aria-label="Mostrar código de extração" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path id="codeEyeSlash" d="M3 3l18 18" hidden/></svg></button></div></div>'),
])
edit('web/style.css', [
    ('.code{font:bold 29px var(--mono);letter-spacing:6px;margin-top:6px}', '.code{font:bold clamp(18px,6vw,29px) var(--mono);letter-spacing:.12em;margin-top:6px;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}.secret-input{display:flex;gap:6px;align-items:center}.secret-input input{flex:1}.secret-input button{width:44px;height:41px;flex:none;background:#172016;color:var(--olive);border:1px solid #52604c;border-radius:2px;display:grid;place-items:center}.secret-input svg{width:21px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}'),
])
edit('web/app.js', [
    ("const now=()=>Date.now();const randCode=()=>{const n=new Uint32Array(1);do{crypto.getRandomValues(n)}while(n[0]>=4294800000);return String(100000+n[0]%900000)};", "const now=()=>Date.now();"),
    ("function switchPage(p){page=p;", "function switchPage(p){if(page==='settings'&&p!=='settings'){setCodeVisible(false);$('extractionCode').value=''}page=p;"),
    ("E.tick(state,now(),randCode)", "E.tick(state,now())"),
    ("function loadSettings(){", "function setCodeVisible(show){$('extractionCode').type=show?'text':'password';$('toggleCode').setAttribute('aria-pressed',String(show));$('toggleCode').setAttribute('aria-label',show?'Ocultar código de extração':'Mostrar código de extração');$('codeEyeSlash').hidden=!show}\nfunction syncCodeField(){const enabled=$('generateCode').checked;$('extractionCodeRow').hidden=!enabled;$('extractionCode').disabled=!enabled;$('extractionCode').required=enabled;setCodeVisible(false)}\n$('generateCode').onchange=syncCodeField;$('toggleCode').onclick=()=>setCodeVisible($('extractionCode').type==='password');\nfunction loadSettings(){"),
    ("$('generateCode').checked=s.code;", "$('generateCode').checked=s.code;$('extractionCode').value=s.extractionCode||'';syncCodeField();"),
    ("const p=$('newPassword').value;", "const extractionCode=$('extractionCode').value;if($('generateCode').checked&&!E.validCode(extractionCode)){$('settingsError').textContent='Informe um código alfanumérico de 1 a 32 caracteres.';return}const p=$('newPassword').value;"),
    ("code:$('generateCode').checked,sound:", "code:$('generateCode').checked,extractionCode:E.validCode(extractionCode)?extractionCode:'',sound:"),
    ("if(!save())throw Error('Armazenamento indisponível');if(state.session)", "state.settings={...E.defaults,...state.settings};if(state.settings.code&&!E.validCode(state.settings.extractionCode))state.settings.code=false;if(!save())throw Error('Armazenamento indisponível');if(state.session)"),
])
edit('tests/engine.test.cjs', [
    ("init({code:true})", "init({code:true,extractionCode:'Ab12X'})"),
    ("E.tick(s,300000,()=> '123456');assert.equal(s.session.code,'123456')", "E.tick(s,300000);assert.equal(s.session.code,'Ab12X')"),
])
with (root/'tests/engine.test.cjs').open('a',encoding='utf-8') as f:
    f.write("\ntest('custom code is case-sensitive, frozen per operation and never shown before completion',()=>{const s=init({seconds:10,code:true,extractionCode:'AbC007'});s.settings.extractionCode='OTHER';E.tick(s,5000);assert.equal(s.session.code,null);E.cancel(s,5000);E.start(s,6000);E.tick(s,16000);assert.equal(s.session.code,'AbC007');E.close(s,17000);assert.equal(s.history[0].code,'AbC007')});\ntest('invalid and missing codes never generate a random substitute',()=>{for(const v of ['',undefined,'A B','<script>','A'.repeat(33)]){const s=init({seconds:10,code:true,extractionCode:v});E.tick(s,10000);assert.equal(s.session.code,null);assert.equal(E.validCode(v),false)}});\ntest('disabled code is never displayed even if configured',()=>{const s=init({seconds:10,code:false,extractionCode:'SECRET'});E.tick(s,10000);assert.equal(s.session.code,null)});\ntest('custom code survives a restored session',()=>{let s=init({seconds:10,code:true,extractionCode:'a012'});E.tick(s,1000);s=JSON.parse(JSON.stringify(s));E.tick(s,10000);assert.equal(s.session.code,'a012')});\n")
edit('tests/browser_smoke.py', [
    ("page.locator('#generateCode').check();", "expect(page.locator('#extractionCode')).not_to_be_visible();page.locator('#generateCode').check();expect(page.locator('#extractionCode')).to_be_visible();page.locator('#extractionCode').fill('AbC007');expect(page.locator('#extractionCode')).to_have_attribute('type','password');page.locator('#toggleCode').click();expect(page.locator('#extractionCode')).to_have_attribute('type','text');page.locator('#toggleCode').click();expect(page.locator('#extractionCode')).to_have_attribute('type','password');"),
    ("to_have_text(re.compile(r'^\\d{6}$'))", "to_have_text('AbC007')"),
])
edit('README.md', [
    ('código opcional de seis dígitos', 'código alfanumérico opcional definido pelo administrador'),
    ('exibe código de seis dígitos', 'exibe o código alfanumérico configurado'),
    ('10 testes unitários', '14 testes unitários'),
])
print('Custom extraction code applied.')
