"""Exercita o formulário real com REST interceptado; não grava no banco conectado."""
import asyncio, base64, copy, json, time
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright, expect
BASE='http://localhost:8080'
OUT=Path('/tmp/browser/reposicao-precos');OUT.mkdir(parents=True,exist_ok=True)
expect.set_options(timeout=15000)

def enc(v):return base64.urlsafe_b64encode(json.dumps(v).encode()).decode().rstrip('=')

async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  cfg={}
  for line in Path('/dev-server/.env').read_text().splitlines():
   if '=' in line and not line.lstrip().startswith('#'):
    k,v=line.split('=',1);cfg[k.strip()]=v.strip().strip('"').strip("'")
  user={'id':'00000000-0000-4000-8000-000000000001','aud':'authenticated','role':'authenticated','email':'test@example.invalid'}
  session={'access_token':enc({'alg':'none'})+'.'+enc({'exp':int(time.time())+3600,'sub':user['id'],'role':'authenticated'})+'.isolated','refresh_token':'isolated','token_type':'bearer','expires_at':int(time.time())+3600,'expires_in':3600,'user':user}
  cases=[('aumento',8,[1,2,1],[3,5]),('reducao',3,[1,2,1],[3,5]),('compra',4,[1,2,1],[3,5]),('rateio-zero',8,[2,2,0],[3,5]),('prateleira-zero',8,[1,2,1],[0,0]),('nova-prateleira',8,[1,2,1],[None,None])]
  cases += [(failure,8,[1,2,1],[3,5]) for failure in ['erro-historico','erro-central-leitura','erro-central-gravacao','erro-preco-global','erro-prateleira-leitura','erro-prateleira-gravacao','erro-lote']]
  cases += [('evento',8,[1,2,1],[3,5])]
  for name,price,allocation,initial in cases:
   product={'id':1,'nome':'Produto de teste','codigo_barras':'TEST-001','preco_compra':2,'preco_venda':4,'quantidade_atual':2,'ativo':True,'alerta_estoque_baixo_ativo':False,'alerta_estoque_baixo_min':2}
   shelves=[{'id':m,'mercadinho_id':m,'produto_id':1,'quantidade_prateleira':qty,'preco_venda_prateleira':4,'ativo':True} for m,qty in enumerate(initial,1) if qty is not None]
   history=[{'id':90,'produto_id':1,'preco_compra_entrada':1,'preco_venda_sugerido':2}];lots=[{'id':91,'produto_id':1,'preco_compra_lote':1}]
   old_history=copy.deepcopy(history);old_lots=copy.deepcopy(lots);calls=[]
   ctx=await browser.new_context(viewport={'width':1280,'height':1800})
   async def mock(route):
    req=route.request;u=urlparse(req.url);q=parse_qs(u.query);table=u.path.split('/')[-1];method=req.method
    if '/auth/v1/' in u.path:await route.fulfill(status=200,json=user);return
    if method=='OPTIONS':await route.fulfill(status=200);return
    body=req.post_data_json if method in ['POST','PATCH'] else None
    calls.append((table,method,q,body))
    if table=='conferencia_registrar_evento':
     await route.fulfill(status=200,json=123);return
    kind=None
    if table=='entradas_estoque' and method=='POST':kind='erro-historico'
    if table=='produtos' and method=='GET' and q.get('select')==['quantidade_atual']:kind='erro-central-leitura'
    if table=='produtos' and method=='PATCH':kind='erro-central-gravacao'
    if table=='prateleiras_produtos' and method=='PATCH':kind='erro-preco-global'
    if table=='prateleiras_produtos' and method=='GET' and 'mercadinho_id' in q:kind='erro-prateleira-leitura'
    if table=='prateleiras_produtos' and method=='POST':kind='erro-prateleira-gravacao'
    if table=='lotes_produtos' and method=='POST':kind='erro-lote'
    if name==kind:await route.fulfill(status=500,json={'message':'Falha controlada '+kind});return
    if table=='produtos':
     if method=='GET':
      result=product if 'codigo_barras' in q or q.get('select')==['quantidade_atual'] else [product]
      await route.fulfill(status=200,json=result);return
     if method=='PATCH':product.update(body)
     else:raise AssertionError('Reposição não deve criar produto')
    elif table=='prateleiras_produtos':
     if method=='GET':
      if 'mercadinho_id' in q:
       assert 'preco_venda_prateleira' not in q,'Não filtrar por preço'
       m=int(q['mercadinho_id'][0].split('.')[1]);found=next((s for s in shelves if s['mercadinho_id']==m),None)
       await route.fulfill(status=200,json=found);return
      await route.fulfill(status=200,json=shelves);return
     if method=='PATCH':
      assert set(body)=={'preco_venda_prateleira','atualizado_em'},'Preço global não altera quantidade'
      assert q.get('ativo')==['eq.true']
      for s in shelves:s.update(body)
     elif method=='POST':
      assert q.get('on_conflict')==['mercadinho_id,produto_id']
      existing=next((s for s in shelves if s['mercadinho_id']==body['mercadinho_id']),None)
      if existing:existing.update(body)
      else:shelves.append({'id':len(shelves)+10,**body})
    elif table=='entradas_estoque' and method=='POST':history.append(body)
    elif table=='lotes_produtos' and method=='POST':lots.append(body)
    else:await route.fulfill(status=200,json=[]);return
    await route.fulfill(status=201 if method=='POST' else 200,json={'id':90} if table=='entradas_estoque' and method=='POST' and name=='evento' else [])
   await ctx.route('**/auth/v1/**',mock);await ctx.route('**/rest/v1/**',mock)
   page=await ctx.new_page();page.on('pageerror',lambda e:print('PAGEERROR:',e))
   try:
    await page.goto(BASE,wait_until='domcontentloaded')
    key='sb-'+urlparse(cfg['VITE_SUPABASE_URL']).hostname.split('.')[0]+'-auth-token'
    await page.evaluate('(s)=>localStorage.setItem(s.key,JSON.stringify(s.value))',{'key':key,'value':session})
    await page.goto(BASE+('/admin/produtos?entrada=1&conferencia=77' if name=='evento' else '/admin/produtos'),wait_until='domcontentloaded')
    if name!='evento':await expect(page.get_by_role('heading',name='Produtos',exact=True)).to_be_visible()
    if name!='evento':
     scan=page.get_by_role('textbox',name='Escaneie ou digite o código...',exact=True);await scan.fill('TEST-001');await scan.press('Enter')
    modal=page.get_by_role('dialog',name='Entrada / Reposição',exact=True);await expect(modal).to_be_visible()
    def field(label,role):return modal.get_by_text(label,exact=True).locator('..').get_by_role(role)
    await field('Quantidade Total *','spinbutton').fill('4')
    for label,value in zip(['Central','Bom Retiro','São Francisco'],allocation):await field(label,'spinbutton').fill(str(value))
    await field('Preço Compra *','textbox').fill('350');await field('Preço Venda *','textbox').fill(str(int(price*100)))
    await modal.get_by_role('button',name='Validade (opcional)',exact=True).click()
    picker=page.get_by_role('dialog',name='Selecionar validade',exact=True)
    await picker.get_by_label('Data de validade',exact=True).fill('31122027')
    await picker.get_by_role('button',name='Confirmar',exact=True).click()
    await modal.get_by_role('button',name='Registrar Entrada',exact=True).click()
    if name.startswith('erro-'):
     await expect(page.get_by_text('Erro ao registrar entrada',exact=True)).to_be_visible();await expect(modal).to_be_visible()
     await expect(field('Quantidade Total *','spinbutton')).to_have_value('4');await expect(field('Preço Venda *','textbox')).to_have_value('8,00')
     if name=='erro-central-leitura':assert not any(t=='produtos' and m=='PATCH' for t,m,_,_ in calls)
     if name=='erro-prateleira-leitura':assert not any(t=='prateleiras_produtos' and m=='POST' for t,m,_,_ in calls)
     assert not await page.get_by_text('Entrada Registrada!',exact=True).count()
    else:
     await expect(page.get_by_role('heading',name='Entrada Registrada!',exact=True)).to_be_visible()
     assert product['quantidade_atual']==2+allocation[0]
     assert product['preco_compra']==3.5 and product['preco_venda']==price
     for m,start,added in zip([1,2],initial,allocation[1:]):
      s=next(s for s in shelves if s['mercadinho_id']==m)
      assert s['quantidade_prateleira']==(start or 0)+added,(name,s)
      assert s['preco_venda_prateleira']==price
     assert len({(s['mercadinho_id'],s['produto_id']) for s in shelves})==len(shelves)
     assert history[:-1]==old_history and lots[:-1]==old_lots
     assert history[-1]['preco_compra_entrada']==3.5 and history[-1]['preco_venda_sugerido']==price
     assert lots[-1]['preco_compra_lote']==3.5
     if name=='evento':
      event=next(body for table,method,q,body in calls if table=='conferencia_registrar_evento')
      assert event['p_conferencia_id']==77 and event['p_operacao_id']==90 and event['p_acao']=='entrada'
     if name=='aumento':
      assert [product['quantidade_atual']]+[s['quantidade_prateleira'] for s in shelves]==[3,5,6]
      await modal.screenshot(path=str(OUT/'exemplo-obrigatorio.png'))
    print('PASS:',name)
   except Exception:
    print('FAILED at',page.url);print(await page.locator('body').aria_snapshot());await page.screenshot(path=str(OUT/'failure.png'));raise
   finally:await ctx.close()
  await browser.close()
asyncio.run(main())
