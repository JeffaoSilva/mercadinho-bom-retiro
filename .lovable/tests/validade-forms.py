"""Formulários reais, REST isolado: nenhuma gravação no banco conectado."""
import asyncio,base64,json,time
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from playwright.async_api import async_playwright,expect
BASE='http://localhost:8080';OUT=Path('/tmp/browser/validade');OUT.mkdir(parents=True,exist_ok=True);expect.set_options(timeout=15000)
def enc(v):return base64.urlsafe_b64encode(json.dumps(v).encode()).decode().rstrip('=')
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  cfg={}
  for line in Path('/dev-server/.env').read_text().splitlines():
   if '=' in line and not line.startswith('#'):
    k,v=line.split('=',1);cfg[k]=v.strip().strip('"').strip("'")
  user={'id':'00000000-0000-4000-8000-000000000001','aud':'authenticated','role':'authenticated','email':'test@example.invalid'}
  session={'access_token':enc({'alg':'none'})+'.'+enc({'exp':int(time.time())+3600,'sub':user['id'],'role':'authenticated'})+'.isolated','refresh_token':'isolated','token_type':'bearer','expires_at':int(time.time())+3600,'expires_in':3600,'user':user}
  for kind in ['inicial','reposicao','estoque']:
   for validity in ['15082027','']:
    product={'id':1,'nome':'Produto de teste','codigo_barras':'TEST-001','preco_compra':2,'preco_venda':4,'quantidade_atual':2,'ativo':True,'alerta_estoque_baixo_ativo':False,'alerta_estoque_baixo_min':2}
    oldlot={'id':90,'produto_id':1,'quantidade':2,'validade':'2027-02-20','preco_compra_lote':1,'ativo':True,'criado_em':'2026-01-01T12:00:00Z'};writes=[]
    ctx=await browser.new_context(viewport={'width':768,'height':1024},has_touch=True)
    async def mock(route):
     req=route.request;u=urlparse(req.url);q=parse_qs(u.query);table=u.path.split('/')[-1]
     if '/auth/v1/' in u.path:await route.fulfill(status=200,json=user);return
     if req.method=='OPTIONS':await route.fulfill(status=200);return
     if req.method!='GET':
      body=req.post_data_json;writes.append((table,req.method,body))
      if table=='produtos' and req.method=='POST':await route.fulfill(status=201,json={**body,'id':2});return
      await route.fulfill(status=201 if req.method=='POST' else 200,json=[]);return
     if table=='produtos':
      if 'codigo_barras' in q:result=product if q['codigo_barras']==['eq.TEST-001'] else None
      elif q.get('select')==['quantidade_atual']:result=product
      else:result=[product]
     elif table=='lotes_produtos':result=[oldlot]
     else:result=[]
     await route.fulfill(status=200,json=result)
    await ctx.route('**/auth/v1/**',mock);await ctx.route('**/rest/v1/**',mock)
    page=await ctx.new_page();page.on('pageerror',lambda e:print('PAGEERROR:',e))
    try:
     await page.goto(BASE,wait_until='domcontentloaded');key='sb-'+urlparse(cfg['VITE_SUPABASE_URL']).hostname.split('.')[0]+'-auth-token';await page.evaluate('(s)=>localStorage.setItem(s.key,JSON.stringify(s.value))',{'key':key,'value':session})
     await page.goto(BASE+'/admin/'+('estoque' if kind=='estoque' else 'produtos'),wait_until='domcontentloaded')
     if kind=='estoque':
      await expect(page.get_by_role('heading',name='Lotes',exact=True)).to_be_visible()
      await page.get_by_role('row').filter(has_text='Produto de teste').get_by_role('button',name='Lotes',exact=True).click()
      history=page.get_by_role('dialog',name='Lotes - Produto de teste',exact=True)
      await expect(history.get_by_text('20/02/2027',exact=True)).to_be_visible()
      await history.get_by_role('button',name='Close',exact=True).click()
      await page.get_by_role('row').filter(has_text='Produto de teste').get_by_role('button',name='Entrada',exact=True).click()
      modal=page.get_by_role('dialog',name='Entrada de Estoque - Produto de teste',exact=True)
     else:
      await expect(page.get_by_role('heading',name='Produtos',exact=True)).to_be_visible();scan=page.get_by_role('textbox',name='Escaneie ou digite o código...',exact=True);await scan.fill('TEST-NOVO' if kind=='inicial' else 'TEST-001');await scan.press('Enter')
      modal=page.get_by_role('dialog',name='Novo Produto' if kind=='inicial' else 'Entrada / Reposição',exact=True)
     await expect(modal).to_be_visible()
     def field(label,role):return modal.get_by_text(label,exact=True).locator('..').get_by_role(role)
     trigger=modal.get_by_role('button',name='Validade (opcional)',exact=True);await expect(trigger).to_have_text('DD/MM/AAAA')
     await trigger.click();picker=page.get_by_role('dialog',name='Selecionar validade',exact=True);await expect(picker.get_by_label('Data de validade',exact=True)).to_have_value('')
     if validity:await picker.get_by_label('Data de validade',exact=True).fill(validity)
     await picker.get_by_role('button',name='Confirmar',exact=True).click();await expect(trigger).to_have_text('15/08/2027' if validity else 'DD/MM/AAAA')
     await trigger.click();await picker.get_by_label('Data de validade',exact=True).fill('20122028');await picker.get_by_role('button',name='Cancelar',exact=True).click();await expect(trigger).to_have_text('15/08/2027' if validity else 'DD/MM/AAAA')
     if kind=='estoque':await field('Quantidade *','spinbutton').fill('3');save='Confirmar Entrada'
     else:
      await field('Quantidade Total' if kind=='inicial' else 'Quantidade Total *','spinbutton').fill('3');await field('Central','spinbutton').fill('3')
      if kind=='inicial':
       await field('Nome *','textbox').fill('Novo produto');await field('Preço Compra','textbox').fill('200');await field('Preço Venda *','textbox').fill('400');save='Salvar'
      else:save='Registrar Entrada'
     await modal.get_by_role('button',name=save,exact=True).click()
     if kind=='reposicao':await expect(page.get_by_role('heading',name='Entrada Registrada!',exact=True)).to_be_visible()
     else:await expect(modal).not_to_be_visible()
     lots=[body for t,m,body in writes if t=='lotes_produtos' and m=='POST']
     if validity:assert len(lots)==1 and lots[0]['validade']=='2027-08-15',writes
     elif kind=='estoque':assert len(lots)==1 and lots[0]['validade'] is None,writes
     else:assert not lots,writes
     assert not any(t=='lotes_produtos' and m!='POST' for t,m,b in writes),writes
     print('PASS formulário',kind,'com validade' if validity else 'sem validade','ISO correto, cancelar preserva, histórico sem alterações')
    except Exception:
     print('FAILED at',page.url);print(await page.locator('body').aria_snapshot());await page.screenshot(path=str(OUT/'forms-failure.png'));raise
    finally:await ctx.close()
  await browser.close()
asyncio.run(main())
