"""Run against npm run preview; CI installs Chromium via Playwright."""
from playwright.sync_api import sync_playwright, expect
import os
URL=os.environ.get('INTEL_URL','http://localhost:4173')
PIN='12345678'
with sync_playwright() as p:
    args={'args':['--no-sandbox']}
    if os.environ.get('CHROMIUM'): args['executable_path']=os.environ['CHROMIUM']
    browser=p.chromium.launch(**args)
    context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page=context.new_page(); errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
    def keypad(value):
        for n in value: page.locator(f'#keypad [data-key="{n}"]').click()
        page.locator('#keypad [data-key="enter"]').click()
    def admin():
        keypad(PIN); expect(page.locator('#modal')).not_to_be_visible()
    def category(name):
        d=page.locator('#cfg-'+name)
        if not d.evaluate('(d)=>d.open'): d.locator('summary').click()
    def settings():
        page.locator('#openSettings').click(); admin(); expect(page.locator('#settings')).to_be_visible()
    def save():
        page.locator('#settingsForm button[type=submit]').click(); expect(page.locator('#home')).to_be_visible()
    def exit_game():
        page.locator('#navBack').click(); admin(); expect(page.locator('#home')).to_be_visible()
    page.goto(URL); expect(page.locator('#keypad')).to_be_visible(); expect(page.locator('#modalPassword')).to_have_attribute('readonly',''); keypad('1234');expect(page.locator('#modalError')).to_contain_text('8 a 32');
    # Clear attempted short code, then set up admin.
    for _ in range(4):page.locator('#keypad [data-key="del"]').click()
    admin(); settings();category('extraction');page.locator('#mins').fill('0');page.locator('#secs').fill('10');category('activation');expect(page.locator('#activation')).to_have_value('hold');page.locator('#holdSeconds').fill('1');category('limits');expect(page.locator('#limitEnabled')).not_to_be_checked();category('security');page.locator('#generateCode').check();page.locator('#extractionCode').fill('AbC007');page.locator('#toggleCode').click();expect(page.locator('#extractionCode')).to_have_attribute('type','text');page.locator('#toggleCode').click();save()
    page.locator('#openGame').click();btn=page.locator('#transfer');btn.click();expect(btn).to_have_text('EXTRAIR INTEL');r=btn.bounding_box();page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);page.mouse.down();page.wait_for_timeout(250);page.mouse.up();expect(btn).to_have_text('EXTRAIR INTEL');page.mouse.down();page.wait_for_timeout(1200);page.mouse.up();expect(btn).to_have_text('INTERROMPER INTEL');page.reload();expect(btn).to_have_text('INTERROMPER INTEL');expect(page.locator('#complete')).to_be_visible(timeout=15000);expect(page.locator('#code')).to_have_text('AbC007');exit_game()
    settings();category('activation');page.locator('#activation').select_option('pin');page.locator('#activationPin').click();keypad('2468');expect(page.locator('#modal')).not_to_be_visible();page.locator('#activationAttempts').fill('2');page.locator('#activationLock').fill('3');category('interruption');page.locator('#interruption').select_option('pin');page.locator('#interruptPin').click();keypad('8642');expect(page.locator('#modal')).not_to_be_visible();page.locator('#lossPolicy').select_option('keep');category('recovery');page.locator('#recoveryEnabled').check();page.locator('#recoverySeconds').fill('1');category('limits');page.locator('#limitEnabled').check();page.locator('#maxAttempts').fill('2');category('extraction');page.locator('#mins').fill('0');page.locator('#secs').fill('20');save()
    page.locator('#openGame').click();btn.click();keypad('1111');expect(page.locator('#modalError')).to_have_text('Código incorreto.');keypad('2222');expect(page.locator('#pinStatus')).to_contain_text('Bloqueado');page.reload();btn.click();expect(page.locator('#pinStatus')).to_contain_text('Bloqueado');expect(page.locator('#keypad [data-key="1"]')).to_be_enabled(timeout=7000);keypad('2468');expect(btn).to_have_text('INTERROMPER INTEL');page.wait_for_timeout(1500);btn.click();keypad('8642');expect(page.locator('#missionState')).to_have_text('Recuperação');expect(btn).to_have_text('EXTRAIR INTEL',timeout=5000);assert page.locator('#percent').inner_text()!='0% transferidos';btn.click();keypad('2468');expect(btn).to_have_text('INTERROMPER INTEL');btn.click();keypad('8642');expect(btn).to_have_text('LIBERAR TERMINAL');btn.click();admin();expect(btn).to_have_text('EXTRAIR INTEL');exit_game()
    settings();category('extraction');page.locator('#staged').check();
    for i,t in enumerate([2,3,4,5]):page.locator('#stage'+str(i)).fill(str(t))
    expect(page.locator('#stageTotal')).to_have_text('Duração total: 00:14');category('activation');page.locator('#activation').select_option('instant');category('limits');page.locator('#limitEnabled').uncheck();category('events');page.locator('#random').check();page.locator('#intensity').select_option('custom');page.locator('#customCount').fill('0');save();page.locator('#openGame').click();btn.click();expect(page.locator('#stageLabel')).to_contain_text('Etapa 1/4');expect(page.locator('#stageLabel')).to_contain_text('Etapa 2/4',timeout=5000);expect(page.locator('#complete')).to_be_visible(timeout=18000);exit_game();settings();page.locator('#openHistory').click();expect(page.locator('#historyList summary').first).to_contain_text('CONCLUÍDA');assert not errors,errors
    # Legacy password migration, preserving history and settings.
    old=browser.new_context(viewport={'width':360,'height':720});legacy=old.new_page();legacy.goto(URL);legacy.evaluate('''async()=>{const salt='0123456789abcdef0123456789abcdef';const k=await crypto.subtle.importKey('raw',new TextEncoder().encode('old-password'),'PBKDF2',false,['deriveBits']);const bytes=Uint8Array.from(salt.match(/../g),x=>parseInt(x,16));const hash=Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes,iterations:210000},k,256)),b=>b.toString(16).padStart(2,'0')).join('');localStorage.setItem('intel-terminal-v1',JSON.stringify({version:1,settings:{seconds:150,auth:{salt,hash}},session:null,history:[{id:'preserved'}]}))}''');legacy.reload();legacy.locator('#openSettings').click();legacy.locator('#modalPassword').fill('old-password');legacy.locator('#modalConfirm').click();expect(legacy.locator('#keypad')).to_be_visible();
    for n in PIN:legacy.locator(f'#keypad [data-key="{n}"]').click()
    legacy.locator('#keypad [data-key="enter"]').click();expect(legacy.locator('#settings')).to_be_visible();assert legacy.evaluate("JSON.parse(localStorage.getItem('intel-terminal-v1')).history[0].id")=='preserved';assert legacy.evaluate("JSON.parse(localStorage.getItem('intel-terminal-v1')).settings.auth.format")=='pin-v1';browser.close()
    print('PASS: keypad, hold, cancellation, lockout persistence, recovery, limits, stages, history, legacy migration')
