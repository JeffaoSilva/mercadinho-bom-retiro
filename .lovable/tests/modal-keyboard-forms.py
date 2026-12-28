"""Viewport simulado e REST interceptado; sem teclado Android físico ou escritas reais."""
import asyncio,re,json,base64,time
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from playwright.async_api import async_playwright,expect
OUT=Path('/tmp/browser/modal-keyboard-forms');OUT.mkdir(parents=True,exist_ok=True);BASE='http://localhost:8080';expect.set_options(timeout=15000)

FAKE="""()=>{const v=new EventTarget();Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});Object.defineProperty(window,'visualViewport',{configurable:true,value:v});window.setViewport=(height,top=0)=>{v.height=height;v.offsetTop=top;v.dispatchEvent(new Event('resize'));v.dispatchEvent(new Event('scroll'))}}"""
async def check_keyboard(page,modal):
 await page.evaluate('()=>setViewport(420,20)')
 await expect(modal).to_have_attribute('data-viewport-adjusted','true')
 for role in ['textbox','spinbutton']:
  controls=modal.get_by_role(role)
  for i in range(await controls.count()):
   field=controls.nth(i);await field.focus()
   await page.wait_for_function("""()=>{const el=document.activeElement,p=el.closest('.modal-viewport-body');const b=el.getBoundingClientRect(),c=p.getBoundingClientRect(),h=p.querySelector('[data-modal-header]');return b.top>=c.top+(h?.offsetHeight??0)-1&&b.bottom<=c.bottom+1}""")
 await modal.get_by_role('button',name='Validade (opcional)',exact=True).click()
 picker=page.get_by_role('dialog',name='Selecionar validade',exact=True)
 date=picker.get_by_label('Data de validade',exact=True)
 await date.fill('10012027');await date.focus()
 await expect(picker).to_have_attribute('data-viewport-adjusted','true')
 await picker.get_by_role('button',name='Confirmar',exact=True).click()
 await expect(modal.get_by_role('button',name='Validade (opcional)',exact=True)).to_have_text('10/01/2027')
 await modal.screenshot(path=str(OUT/'form-teclado.png'))
 print('PASS formulário real: todos os campos e data acessíveis com área visível reduzida')

async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True);reader=await p.request.new_context()
  index=await(await reader.get(BASE)).text();source=await(await reader.get(BASE+'/src/components/ui/dialog.tsx')).text();entry=await(await reader.get(BASE+'/src/main.tsx')).text()
  react=re.search(r'import \* as React from "([^"]+)"',source).group(1);root=re.search(r'import \{ createRoot \} from "([^"]+)"',entry).group(1)
  html=re.sub(r'<script[^>]+src="/src/main.tsx"[^>]*></script>','',index)
  for width,height,touch in [(1280,1800,False),(768,1024,True)]:
   ctx=await browser.new_context(viewport={'width':width,'height':height},has_touch=touch)
   await ctx.route('**/__modal_checks',lambda r:r.fulfill(status=200,content_type='text/html',body=html))
   page=await ctx.new_page();page.on('pageerror',lambda e:print('PAGEERROR',e));page.on('console',lambda m:m.type=='error' and print('CONSOLE ERROR',m.text))
   try:
    await page.goto(BASE+'/__modal_checks',wait_until='domcontentloaded');await page.evaluate(FAKE)
    await page.evaluate('''async ({react,root})=>{
     const R=await import(react), {createRoot}=await import(root),e=R.createElement;
     await import('/src/index.css');const names=['Dialog','Sheet','Drawer','AlertDialog','CameraScanner','CameraOCR'];
     const mods=await Promise.all(['dialog','sheet','drawer','alert-dialog'].map(x=>import('/src/components/ui/'+x+'.tsx')));
     const cams=await Promise.all(names.slice(4).map(x=>import('/src/components/'+x+'.tsx')));
     Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{enumerateDevices:async()=>[],getUserMedia:async()=>{throw Error('Câmera indisponível no teste')}}});
     function App(){const [kind,setKind]=R.useState(null),[value,setValue]=R.useState('');let modal=null;
      if(kind){const i=names.indexOf(kind);if(i<4){const m=mods[i],Close=m[kind==='AlertDialog'?'AlertDialogCancel':kind+'Close'];
       modal=e(m[kind],{open:true,onOpenChange:o=>{if(!o)setKind(null)}},e(m[kind+'Content'],{},e(m[kind+'Title'],{},'Janela '+kind),e('label',{},'Dado de teste',e('input',{value,onChange:ev=>setValue(ev.target.value)})),e(Close,{},'Cancelar teste')));
      }else modal=e(cams[i-4].default,{onClose:()=>setKind(null),onDetected:()=>{},onResult:()=>{}})}
      return e(R.Fragment,{},...names.map(n=>e('button',{key:n,onClick:()=>{setKind(n);setValue('')}},n)),modal)}
     createRoot(document.getElementById('root')).render(e(App));
    }''',{'react':react,'root':root})
    for name in ['Dialog','Sheet','Drawer','AlertDialog']:
     await page.get_by_role('button',name=name,exact=True).click();modal=page.get_by_role('alertdialog' if name=='AlertDialog' else 'dialog');await expect(modal).to_be_visible()
     inp=modal.get_by_label('Dado de teste',exact=True);await inp.fill('Dados preservados')
     if touch:await page.touchscreen.tap(5,5)
     else:await page.mouse.click(5,5)
     await expect(modal).to_be_visible();await expect(inp).to_have_value('Dados preservados');await page.keyboard.press('Escape');await expect(modal).to_be_visible()
     if name in ['Dialog','Sheet']:
      close=modal.get_by_role('button',name='Close',exact=True)
      assert await close.evaluate('(el)=>[el.offsetWidth,el.offsetHeight]')==[48,48]
      assert await close.locator('svg').evaluate('(el)=>[getComputedStyle(el).width,getComputedStyle(el).height]')==['32px','32px']
      await modal.screenshot(path=str(OUT/f'{name}-{width}.png'));await close.click()
     else:await modal.get_by_role('button',name='Cancelar teste',exact=True).click()
     await expect(modal).to_have_count(0);print(f'{name} {width}: toque externo bloqueado, Escape bloqueado, dados mantidos, fechamento explícito OK')
    for name in ['CameraScanner','CameraOCR']:
     await page.get_by_role('button',name=name,exact=True).click();close=page.get_by_role('button',name='Fechar câmera',exact=True);await expect(close).to_be_visible()
     await page.evaluate('()=>setViewport(420,20)')
     camera=close.locator('xpath=ancestor::div[@data-modal-viewport]');await expect(camera).to_have_attribute('data-viewport-adjusted','true')
     await page.wait_for_function("()=>{const b=document.querySelector('[data-modal-viewport=\"camera\"]').getBoundingClientRect();return Math.abs(b.top-20)<1&&Math.abs(b.height-420)<1}")
     await camera.screenshot(path=str(OUT/f'camera-teclado-{name}-{width}.png'))
     await page.evaluate('(h)=>setViewport(h)',height);await expect(camera).to_have_attribute('data-viewport-adjusted','false')
     assert await close.evaluate('(el)=>[el.offsetWidth,el.offsetHeight]')==[80,80]
     assert await close.locator('svg').evaluate('(el)=>[getComputedStyle(el).width,getComputedStyle(el).height]')==['32px','32px']
     if touch:await page.touchscreen.tap(5,height//2)
     else:await page.mouse.click(5,height//2)
     await expect(close).to_be_visible();await close.click();await expect(close).to_have_count(0);print(f'{name} {width}: área 80×80, ícone 32×32, toque externo sem fechar OK')
   except Exception:
    print('FAILED at',page.url);print(await page.locator('body').aria_snapshot());await page.screenshot(path=str(OUT/'failure.png'));raise
   finally:await ctx.close()
  # Actual form, all backend requests intercepted with synthetic data.
  def enc(v):return base64.urlsafe_b64encode(json.dumps(v).encode()).decode().rstrip('=')
  user={'id':'00000000-0000-4000-8000-000000000001','aud':'authenticated','role':'authenticated','email':'test@example.invalid'}
  session={'access_token':enc({'alg':'none'})+'.'+enc({'exp':int(time.time())+3600,'sub':user['id'],'role':'authenticated'})+'.isolated','refresh_token':'isolated','token_type':'bearer','expires_at':int(time.time())+3600,'expires_in':3600,'user':user}
  cfg={}
  for line in Path('/dev-server/.env').read_text().splitlines():
   if '=' in line and not line.lstrip().startswith('#'):
    k,v=line.split('=',1);cfg[k.strip()]=v.strip().strip('"').strip("'")
  product={'id':1,'nome':'Produto de teste','codigo_barras':'TEST-001','preco_compra':2,'preco_venda':4,'quantidade_atual':0,'ativo':True};writes=[]
  ctx=await browser.new_context(viewport={'width':768,'height':1024},has_touch=True)
  async def mock(route):
   req=route.request;u=urlparse(req.url);q=parse_qs(u.query);table=u.path.split('/')[-1]
   if '/auth/v1/' in u.path:await route.fulfill(status=200,json=user);return
   if req.method not in ['GET','OPTIONS']:
    writes.append(table)
    if table=='produtos' and req.method=='POST':await route.fulfill(status=201,json={**product,'id':2});return
    await route.fulfill(status=500,json={'message':'Falha controlada de gravação'});return
   if table=='produtos':
    if 'codigo_barras' in q:await route.fulfill(status=200,json=product if q['codigo_barras']==['eq.TEST-001'] else None)
    else:await route.fulfill(status=200,json=[product])
   else:await route.fulfill(status=200,json=[])
  await ctx.route('**/auth/v1/**',mock);await ctx.route('**/rest/v1/**',mock)
  page=await ctx.new_page()
  try:
   await page.goto(BASE,wait_until='domcontentloaded');key='sb-'+urlparse(cfg['VITE_SUPABASE_URL']).hostname.split('.')[0]+'-auth-token'
   await page.evaluate('(s)=>localStorage.setItem(s.key,JSON.stringify(s.value))',{'key':key,'value':session})
   await page.goto(BASE+'/admin/produtos',wait_until='domcontentloaded');await page.evaluate(FAKE);await expect(page.get_by_role('heading',name='Produtos',exact=True)).to_be_visible()
   scan=page.get_by_role('textbox',name='Escaneie ou digite o código...',exact=True);await scan.fill('TEST-001');await scan.press('Enter')
   modal=page.get_by_role('dialog',name='Entrada / Reposição',exact=True);await expect(modal).to_be_visible()
   def field(label):return modal.get_by_text(label,exact=True).locator('..').get_by_role('spinbutton')
   await check_keyboard(page,modal)
   qty=field('Quantidade Total *');central=field('Central');await qty.fill('3');await central.fill('2');await page.mouse.click(5,5);await expect(modal).to_be_visible()
   await modal.get_by_role('button',name='Registrar Entrada',exact=True).click();await expect(page.get_by_text('Soma dos rateios (2) deve ser igual à quantidade total (3)',exact=True)).to_be_visible();await expect(qty).to_have_value('3');await expect(central).to_have_value('2');assert not writes
   await central.fill('3');await modal.get_by_role('button',name='Registrar Entrada',exact=True).click();await expect(page.get_by_text('Erro ao registrar entrada',exact=True)).to_be_visible();await expect(modal).to_be_visible();await expect(qty).to_have_value('3');await expect(central).to_have_value('3');assert writes==['entradas_estoque']
   await modal.screenshot(path=str(OUT/'entrada-erro.png'));print('Entrada/Reposição: toque externo, erro de validação e falha ao salvar preservam dados; sem gravação real')
   await page.evaluate('()=>setViewport(1024)');await expect(modal).to_have_attribute('data-viewport-adjusted','false')
   await modal.get_by_role('button',name='Close',exact=True).click();await expect(modal).to_have_count(0)
   await scan.fill('TEST-NOVO');await scan.press('Enter');modal=page.get_by_role('dialog',name='Novo Produto',exact=True);await expect(modal).to_be_visible()
   await modal.get_by_text('Nome *',exact=True).locator('..').get_by_role('textbox').fill('Novo produto preservado');await modal.get_by_text('Preço Compra',exact=True).locator('..').get_by_role('textbox').fill('200')
   await modal.get_by_text('Preço Venda *',exact=True).locator('..').get_by_role('textbox').fill('400')
   await check_keyboard(page,modal)
   qty=field('Quantidade Total');central=field('Central');await qty.fill('3');await central.fill('3')
   await modal.get_by_role('button',name='Salvar',exact=True).click()
   await expect(page.get_by_text('Erro na entrada: Falha controlada de gravação',exact=True)).to_be_visible()
   await expect(modal).to_be_visible();await expect(qty).to_have_value('3');await expect(central).to_have_value('3')
   await expect(modal.get_by_text('Nome *',exact=True).locator('..').get_by_role('textbox')).to_have_value('Novo produto preservado')
   assert writes==['entradas_estoque','produtos','entradas_estoque'],writes
   await modal.screenshot(path=str(OUT/'novo-erro.png'));print('Entrada Inicial: falha ao salvar mantém janela, nome e quantidades; nenhuma gravação real')
  except Exception:
   print('FAILED at',page.url);print(await page.locator('body').aria_snapshot());await page.screenshot(path=str(OUT/'failure.png'));raise
  finally:await ctx.close()
  await browser.close()
asyncio.run(main())
