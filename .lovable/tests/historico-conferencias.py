"""Histórico no navegador com autenticação e REST isolados; nenhuma gravação real."""
import asyncio, base64, json, time, re
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright, expect
BASE='http://localhost:8080'; OUT=Path('/tmp/browser/historico-conferencias'); OUT.mkdir(parents=True,exist_ok=True)
expect.set_options(timeout=15000)
def enc(v): return base64.urlsafe_b64encode(json.dumps(v).encode()).decode().rstrip('=')
def c(id, snapshot=False, market=1): return dict(id=id,mercadinho_id=market,status='finalizada',snapshot_completo=snapshot,iniciado_em='2026-11-30T10:00:00Z',ultima_atualizacao_em='2026-11-30T11:00:00Z',finalizado_em='2026-11-30T11:00:00Z')
def i(id,conf=1,**extra): return dict(id=id,conferencia_id=conf,produto_id=id,conferido=True,conferido_em='2026-11-30T10:30:00Z',quantidade_sistema=None,quantidade_real=None,diferenca=None,observacao=None,registrado_em=None,produtos={'nome':f'Produto {id}','codigo_barras':str(id)},**extra)
async def main():
 cfg={}
 for line in Path('/dev-server/.env').read_text().splitlines():
  if '=' in line and not line.startswith('#'):
   k,v=line.split('=',1);cfg[k]=v.strip().strip('"').strip("'")
 user={'id':'00000000-0000-4000-8000-000000000001','aud':'authenticated','role':'authenticated','email':'test@example.invalid'}
 session={'access_token':enc({'alg':'none'})+'.'+enc({'exp':int(time.time())+3600,'sub':user['id'],'role':'authenticated'})+'.isolated','refresh_token':'isolated','token_type':'bearer','expires_at':int(time.time())+3600,'expires_in':3600,'user':user}
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  for name,width,height in [('legacy',1280,1800),('new-tablet',768,1024),('new-mobile',390,844),('denied',1280,1800),('unconfigured',1280,1800),('pagination',1280,1800),('page-error',1280,1800)]:
   confs=[c(n,False,1 if n%2 else 2) for n in range(1,15)] if name=='legacy' else [c(1,True),c(2,True,2)]
   items=[i(n,1) for n in range(1,95)] if name=='legacy' else [i(1,nome_historico='Produto com falta',codigo_historico='001',quantidade_inicial=10,previsto=True),i(2,nome_historico='Produto com sobra',codigo_historico='002',quantidade_inicial=10,previsto=True)]
   events=[]
   if name!='legacy':
    items[0].update(quantidade_sistema=7,quantidade_real=5,diferenca=-2,observacao='Contagem de teste',registrado_em='2026-11-30T10:45:00Z')
    items[1].update(quantidade_sistema=10,quantidade_real=13,diferenca=3,registrado_em='2026-11-30T10:46:00Z')
    events=[dict(id=1,conferencia_id=1,produto_id=1,acao='retirada',antes={'quantidade':7},depois={'quantidade':5,'retirada_id':90},registrado_em='2026-11-30T10:50:00Z',responsavel_id=user['id'],responsavel_nome='Administrador de teste')]
   if name in ['pagination','page-error']:items=[i(n,1) for n in range(1,1002)]
   calls=[];errors=[]
   ctx=await browser.new_context(viewport={'width':width,'height':height},has_touch=width<1000)
   async def mock(route):
    req=route.request;u=urlparse(req.url);q=parse_qs(u.query);table=u.path.split('/')[-1]
    if '/auth/v1/' in u.path:await route.fulfill(status=200,json=user);return
    if req.method=='OPTIONS':await route.fulfill(status=200);return
    calls.append((table,req.method,q,dict(req.headers)))
    if table=='conferencia_e_admin':
     if name=='unconfigured':await route.fulfill(status=404,json={'code':'PGRST202','message':'function absent'});return
     await route.fulfill(status=200,json=name!='denied');return
    assert req.method=='GET', 'Nenhuma gravação autorizada no teste'
    if table=='conferencias_estoque':
     result=confs
     if 'mercadinho_id' in q:result=[r for r in result if r['mercadinho_id']==int(q['mercadinho_id'][0].split('.')[-1])]
    elif table=='conferencias_estoque_itens':result=items
    elif table=='conferencias_estoque_eventos':result=events
    else:result=[]
    offset=int(q.get('offset',['0'])[0]);limit=int(q.get('limit',['1000'])[0])
    if name=='page-error' and table=='conferencias_estoque_itens' and offset==1000:await route.fulfill(status=500,json={'message':'Falha controlada'});return
    await route.fulfill(status=200,json=result[offset:offset+limit])
   await ctx.route('**/auth/v1/**',mock);await ctx.route('**/rest/v1/**',mock);await ctx.route('**/functions/v1/**',lambda r:r.fulfill(status=200,json={}))
   page=await ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('response',lambda r:errors.append(f'HTTP {r.status} {r.url}') if r.status>=400 and r.url.startswith(BASE) else None)
   try:
    await page.goto(BASE,wait_until='domcontentloaded');key='sb-'+urlparse(cfg['VITE_SUPABASE_URL']).hostname.split('.')[0]+'-auth-token';await page.evaluate('(s)=>localStorage.setItem(s.key,JSON.stringify(s.value))',{'key':key,'value':session})
    await page.goto(BASE+'/admin/prateleiras-estoque',wait_until='domcontentloaded')
    link=page.get_by_role('link',name='Histórico de conferências',exact=True);await expect(link).to_be_visible()
    await expect(page.get_by_text('Selecione um estoque acima.',exact=True)).to_be_visible();await link.click()
    await expect(page.get_by_role('heading',name='Histórico de conferências',exact=True)).to_be_visible()
    if name=='denied':
     await expect(page.get_by_role('alert')).to_contain_text('Sua conta não está autorizada');assert not any(t=='conferencias_estoque' for t,_,_,_ in calls)
    elif name=='unconfigured':
     await expect(page.get_by_role('alert')).to_contain_text('Nenhum dado foi carregado');assert not any(t=='conferencias_estoque' for t,_,_,_ in calls)
    elif name=='page-error':
     await expect(page.get_by_role('alert')).to_contain_text('histórico completo');await expect(page.get_by_role('heading',name='Conferências finalizadas',exact=True)).not_to_be_visible()
    else:
     await expect(page.get_by_role('heading',name='Conferências finalizadas',exact=True)).to_be_visible()
     if name=='legacy':await expect(page.get_by_role('button',name=re.compile(r'^Ver conferência \d+$'))).to_have_count(14)
     await page.get_by_role('button',name='Ver conferência 1',exact=True).click();individual=page.get_by_role('region',name='Relatório individual',exact=True)
     await expect(individual).to_be_visible()
     if name=='legacy':
      await expect(individual.get_by_text('Produtos previstos',exact=True).locator('..')).to_contain_text('Não registrado')
      await expect(individual.get_by_text('Faltas (unidades)',exact=True).locator('..')).to_contain_text('Não registrado')
      await expect(individual.get_by_text('Conferidos registrados',exact=True).locator('..')).to_contain_text('94')
     elif name=='pagination':
      await expect(individual.get_by_text('Conferidos registrados',exact=True).locator('..')).to_contain_text('1001')
      assert any(t=='conferencias_estoque_itens' and q.get('offset')==['1000'] for t,_,q,_ in calls)
     else:
      await expect(individual.get_by_text('Faltas (unidades)',exact=True).locator('..')).to_contain_text('2');await expect(individual.get_by_text('Sobras (unidades)',exact=True).locator('..')).to_contain_text('3')
      await expect(individual.get_by_text('Retirada concluída',exact=False)).to_be_visible()
      await page.get_by_label('Produtos do relatório',exact=True).click();await page.get_by_role('option',name='Somente alterações',exact=True).click()
      await expect(individual.get_by_role('cell',name='Produto com falta',exact=True)).to_be_visible();await expect(individual.get_by_role('cell',name='Produto com sobra',exact=True)).not_to_be_visible()
     await page.get_by_label('Data inicial',exact=True).fill('2026-11-30');await page.get_by_label('Data final',exact=True).fill('2026-11-30')
     await expect(page.get_by_role('heading',name='Conferências finalizadas',exact=True)).to_be_visible()
     await page.get_by_label('Mercadinho',exact=True).click();await page.get_by_role('option',name='São Francisco',exact=True).click()
     await expect(page.get_by_role('heading',name='Conferências finalizadas',exact=True)).to_be_visible()
     await expect(page.get_by_role('button',name='Ver conferência 1',exact=True)).not_to_be_visible()
     await page.screenshot(path=str(OUT/(name+'.png')))
    assert not errors,errors
    print('PASS',name)
   except Exception:
    print('FAILED at',page.url);print(await page.locator('body').aria_snapshot());await page.screenshot(path=str(OUT/'failure.png'));raise
   finally:await ctx.close()
  await browser.close()
asyncio.run(main())
