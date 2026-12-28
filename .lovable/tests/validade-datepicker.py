"""Seletor real, formulários reais e REST isolado; nenhum dado real gravado."""
import asyncio,re,json,base64,time
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from playwright.async_api import async_playwright,expect
BASE='http://localhost:8080'; OUT=Path('/tmp/browser/validade');expect.set_options(timeout=15000)
FAKE="""()=>{const v=new EventTarget();Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});Object.defineProperty(window,'visualViewport',{value:v,configurable:true});window.setViewport=h=>{v.height=h;v.dispatchEvent(new Event('resize'))}}"""
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True);reader=await p.request.new_context()
  index=await(await reader.get(BASE)).text();source=await(await reader.get(BASE+'/src/components/ui/calendar.tsx')).text();entry=await(await reader.get(BASE+'/src/main.tsx')).text()
  react=re.search(r'import \* as React from "([^"]+)"',source).group(1);root=re.search(r'import \{ createRoot \} from "([^"]+)"',entry).group(1)
  html=re.sub(r'<script[^>]+src="/src/main.tsx"[^>]*></script>','',index)
  for width,height in [(1280,1800),(768,1024),(360,800)]:
   ctx=await browser.new_context(viewport={'width':width,'height':height},has_touch=width<1000)
   await ctx.route('**/__validade_checks',lambda r:r.fulfill(status=200,content_type='text/html',body=html))
   page=await ctx.new_page();page.on('pageerror',lambda e:print('PAGEERROR:',e));page.on('console',lambda m:m.type=='error' and print('CONSOLE ERROR:',m.text))
   try:
    await page.goto(BASE+'/__validade_checks',wait_until='domcontentloaded');await page.evaluate(FAKE)
    await page.evaluate('''async ({react,root})=>{const R=await import(react),{createRoot}=await import(root),m=await import('/src/components/ui/validade-datepicker.tsx');await import('/src/index.css');const e=R.createElement;
     const cases=[['15082027','15/08/2027',true],['31022027','31/02/2027',false],['29022028','29/02/2028',true],['29022027','29/02/2027',false],['31042027','31/04/2027',false],['00012027','00/01/2027',false],['01132027','01/13/2027',false],['01010000','01/01/0000',false],['15','15',false]];
     for(const [raw,mask,valid] of cases){if(m.maskValidade(raw)!==mask||!!m.parseValidade(mask)!==valid)throw Error('Regra incorreta: '+raw)}
     function App(){const [v,s]=R.useState('');return e(R.Fragment,{},e(m.ValidadeDatePicker,{value:v,onChange:s}),e('output',{'aria-label':'Valor ISO'},v))}createRoot(document.getElementById('root')).render(e(App));}''',{'react':react,'root':root})
    print('PASS máscara e validação: datas reais, bissexto, dia/mês/ano inválidos e incompleto')
    trigger=page.get_by_role('button',name='Validade (opcional)',exact=True);await expect(trigger).to_have_text('DD/MM/AAAA');await trigger.click()
    modal=page.get_by_role('dialog',name='Selecionar validade',exact=True);inp=modal.get_by_label('Data de validade',exact=True)
    await expect(inp).to_have_value('');await inp.fill('15082027');await expect(inp).to_have_value('15/08/2027')
    await expect(modal.get_by_label('Ano exibido',exact=True)).to_have_value('2027');await expect(modal.get_by_text('Data selecionada: 15/08/2027',exact=True)).to_be_visible()
    await modal.get_by_role('grid',name='agosto 2027',exact=True).get_by_role('gridcell',name='16',exact=True).click();await expect(inp).to_have_value('16/08/2027')
    await modal.get_by_role('button',name='Confirmar',exact=True).click();await expect(trigger).to_have_text('16/08/2027');await expect(page.get_by_label('Valor ISO',exact=True)).to_have_text('2027-08-16')
    await trigger.click();await inp.fill('31022027');await expect(modal.get_by_role('button',name='Confirmar',exact=True)).to_be_disabled();await expect(modal.get_by_role('alert')).to_be_visible();await modal.get_by_role('button',name='Cancelar',exact=True).click();await expect(trigger).to_have_text('16/08/2027')
    await trigger.click();await inp.fill('31122027');await modal.get_by_role('button',name='Próximo mês',exact=True).click();await expect(modal.get_by_label('Ano exibido',exact=True)).to_have_value('2028');await expect(modal.get_by_role('combobox',name='Mês exibido',exact=True)).to_have_text('janeiro')
    await modal.get_by_role('button',name='Mês anterior',exact=True).click();await expect(modal.get_by_label('Ano exibido',exact=True)).to_have_value('2027')
    for _ in range(12):await modal.get_by_role('button',name='Próximo mês',exact=True).click()
    await expect(modal.get_by_role('combobox',name='Mês exibido',exact=True)).to_have_text('dezembro');await expect(modal.get_by_label('Ano exibido',exact=True)).to_have_value('2028')
    await modal.get_by_role('combobox',name='Mês exibido',exact=True).click();await page.get_by_role('option',name='fevereiro',exact=True).click();await expect(modal.get_by_role('combobox',name='Mês exibido',exact=True)).to_have_text('fevereiro')
    await modal.get_by_label('Ano exibido',exact=True).fill('2030');await expect(modal.get_by_role('grid',name='fevereiro 2030',exact=True).get_by_role('gridcell',name='1',exact=True)).to_be_visible()
    await modal.get_by_role('button',name='Escolher ano',exact=True).click();await page.get_by_role('button',name='2032',exact=True).click();await expect(modal.get_by_label('Ano exibido',exact=True)).to_have_value('2032')
    await page.keyboard.press('Escape');await expect(modal).to_be_visible();await page.mouse.click(1,1);await expect(modal).to_be_visible()
    await modal.get_by_role('button',name='Close',exact=True).click();await expect(trigger).to_have_text('16/08/2027')
    await trigger.click();await inp.fill('15082027');await inp.focus();await page.evaluate('()=>setViewport(350)');await expect(modal).to_have_attribute('data-viewport-adjusted','true')
    await modal.get_by_role('button',name='Confirmar',exact=True).scroll_into_view_if_needed();await expect(modal.get_by_role('button',name='Confirmar',exact=True)).to_be_in_viewport()
    await modal.screenshot(path=str(OUT/f'keyboard-{width}.png'));await modal.get_by_role('button',name='Confirmar',exact=True).click();await expect(trigger).to_have_text('15/08/2027')
    await page.evaluate('(h)=>setViewport(h)',height);await trigger.click();await modal.get_by_role('button',name='Limpar',exact=True).click();await expect(inp).to_have_value('');await modal.get_by_role('button',name='Cancelar',exact=True).click();await expect(trigger).to_have_text('15/08/2027')
    await trigger.click();await modal.screenshot(path=str(OUT/f'calendar-{width}.png'));await modal.get_by_role('button',name='Limpar',exact=True).click();await modal.get_by_role('button',name='Confirmar',exact=True).click();await expect(trigger).to_have_text('DD/MM/AAAA');await expect(page.get_by_label('Valor ISO',exact=True)).to_have_text('')
    print('PASS',width,'máscara/calendário sincronizados, setas rápidas, mês/ano, virada de ano, erro, cancelar/X, limpar, teclado simulado')
   except Exception:
    print('FAILED at',page.url);print(await page.locator('body').aria_snapshot());await page.screenshot(path=str(OUT/'failure.png'));raise
   finally:await ctx.close()
  await reader.dispose();await browser.close()
asyncio.run(main())
