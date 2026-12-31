"""Operações de conferência com REST/RPC isolados; nenhum dado real é alterado."""
import asyncio, base64, json, re, time
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright, expect

BASE = 'http://localhost:8080'
OUT = Path('/tmp/browser/conferencia-operacoes'); OUT.mkdir(parents=True, exist_ok=True)
expect.set_options(timeout=15000)

def enc(value):
    return base64.urlsafe_b64encode(json.dumps(value).encode()).decode().rstrip('=')

USER = {'id': '00000000-0000-4000-8000-000000000001', 'aud': 'authenticated', 'role': 'authenticated', 'email': 'admin@example.invalid'}
SESSION = {'access_token': enc({'alg': 'none'}) + '.' + enc({'exp': int(time.time()) + 3600, 'sub': USER['id'], 'role': 'authenticated'}) + '.isolated', 'refresh_token': 'isolated', 'token_type': 'bearer', 'expires_at': int(time.time()) + 3600, 'expires_in': 3600, 'user': USER}
CONF = {'id': 50, 'mercadinho_id': 1, 'status': 'em_andamento', 'snapshot_completo': True, 'iniciado_em': '2026-12-31T10:00:00Z', 'ultima_atualizacao_em': '2026-12-31T10:00:00Z', 'finalizado_em': None}
ITEM = {'id': 70, 'conferencia_id': 50, 'produto_id': 1, 'conferido': False, 'quantidade_sistema': 5, 'quantidade_real': None, 'diferenca': None, 'observacao': None, 'registrado_em': None}
PRODUCT = {'id': 1, 'nome': 'Produto teste', 'codigo_barras': '001', 'preco_compra': 2, 'preco_venda': 5, 'quantidade_atual': 0, 'ativo': True}
SHELF = {'id': 90, 'mercadinho_id': 1, 'produto_id': 1, 'preco_venda_prateleira': 5, 'quantidade_prateleira': 5, 'ativo': True, 'produtos': {'nome': 'Produto teste', 'codigo_barras': '001', 'preco_compra': 2, 'preco_venda': 5, 'ativo': True}}

async def main():
    cfg = {}
    for line in Path('/dev-server/.env').read_text().splitlines():
        if '=' in line and not line.startswith('#'):
            key, value = line.split('=', 1); cfg[key] = value.strip().strip('"').strip("'")
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        for scenario in ['denied', 'operations', 'count-failure', 'links', 'removal']:
            calls = []
            finalized = False
            current_item = dict(ITEM)
            context = await browser.new_context(viewport={'width': 1280, 'height': 1800})
            async def mock(route):
                nonlocal finalized, current_item
                request = route.request
                parsed = urlparse(request.url)
                query = parse_qs(parsed.query)
                name = parsed.path.split('/')[-1]
                if request.method == 'OPTIONS':
                    await route.fulfill(status=200); return
                if '/auth/v1/' in parsed.path:
                    await route.fulfill(status=200, json=USER); return
                calls.append((name, request.method, request.post_data_json or {}))
                if name == 'conferencia_e_admin':
                    await route.fulfill(status=200, json=scenario != 'denied'); return
                if name.startswith('conferencia_'):
                    body = request.post_data_json or {}
                    if scenario == 'count-failure' and name == 'conferencia_contagem':
                        await route.fulfill(status=500, json={'message': 'Falha controlada'}); return
                    if name == 'conferencia_registrar_evento':
                        await route.fulfill(status=200, json=123); return
                    if name == 'conferencia_iniciar':
                        await route.fulfill(status=200, json=CONF); return
                    if name == 'conferencia_marcar':
                        current_item = {**current_item, 'conferido': body['p_conferido']}
                        await route.fulfill(status=200, json=current_item); return
                    if name == 'conferencia_contagem':
                        current_item = {**current_item, 'conferido': True, 'quantidade_real': body['p_quantidade_real'], 'diferenca': body['p_quantidade_real'] - 5, 'observacao': body['p_observacao'], 'registrado_em': '2026-12-31T10:05:00Z'}
                        await route.fulfill(status=200, json=current_item); return
                    if name == 'conferencia_finalizar':
                        finalized = True
                        await route.fulfill(status=200, json={'id': 50}); return
                    if name == 'conferencia_excluir':
                        finalized = True
                        await route.fulfill(status=200, json=None); return
                    await route.fulfill(status=500, json={'message': 'RPC inesperada'}); return
                if scenario == 'removal' and name == 'prateleiras_produtos' and request.method == 'PATCH':
                    await route.fulfill(status=200, json=[SHELF]); return
                if scenario == 'removal' and name == 'retiradas' and request.method == 'POST':
                    await route.fulfill(status=201, json={'id': 99}); return
                # This test permits no other direct writes to stock or conference tables.
                assert request.method == 'GET', f'Escrita direta inesperada: {name} {request.method}'
                if name == 'conferencias_estoque':
                    result = [] if finalized or scenario == 'links' else [CONF]
                elif name == 'conferencias_estoque_itens':
                    result = []
                elif name == 'prateleiras_produtos':
                    result = [SHELF]
                elif name == 'produtos':
                    result = [PRODUCT]
                else:
                    result = []
                await route.fulfill(status=200, json=result)
            await context.route('**/auth/v1/**', mock)
            await context.route('**/rest/v1/**', mock)
            page = await context.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            try:
                await page.goto(BASE, wait_until='domcontentloaded')
                key = 'sb-' + urlparse(cfg['VITE_SUPABASE_URL']).hostname.split('.')[0] + '-auth-token'
                await page.evaluate('(s) => localStorage.setItem(s.key, JSON.stringify(s.value))', {'key': key, 'value': SESSION})
                await page.goto(BASE + '/admin/prateleiras-estoque', wait_until='domcontentloaded')
                await page.get_by_role('button', name='Bom Retiro', exact=True).click()
                if scenario == 'denied':
                    await expect(page.get_by_role('alert')).to_contain_text('Sua conta não está autorizada')
                    assert not any(name == 'conferencias_estoque' for name, _, _ in calls)
                else:
                    if scenario == 'links':
                        # Start a new conference and verify that the next action carries its ID.
                        await page.get_by_role('button', name='Conferir Estoque', exact=True).click()
                        await expect(page.get_by_role('heading', name='Bom Retiro — Conferência em andamento', exact=True)).to_be_visible()
                        await page.get_by_role('button', name='Adicionar', exact=True).click()
                        await expect(page).to_have_url(re.compile(r'/admin/produtos\?entrada=1&conferencia=50&voltar='))
                    else:
                        await expect(page.get_by_role('heading', name='Bom Retiro — Conferência em andamento', exact=True)).to_be_visible()
                        await expect(page.get_by_text('Produtos pendentes (1)', exact=True)).to_be_visible()
                        if scenario == 'removal':
                            await page.locator('li').filter(has_text='Produto teste').get_by_role('button', name='Remover', exact=True).click()
                            removal = page.get_by_role('dialog', name='Remover do Estoque', exact=True)
                            await expect(removal).to_be_visible()
                            await removal.get_by_role('spinbutton').fill('2')
                            await removal.get_by_role('combobox').click()
                            await page.get_by_role('option', name='Vencido', exact=True).click()
                            await removal.get_by_role('textbox').fill('Lote vencido')
                            await removal.get_by_role('button', name='Confirmar Retirada', exact=True).click()
                            confirmation = page.get_by_role('dialog', name='Confirmar Remoção', exact=True)
                            await confirmation.get_by_role('button', name='Confirmar', exact=True).click()
                            await expect(page.get_by_text('2x retirado(s) do estoque', exact=True)).to_be_visible()
                            await expect(confirmation).not_to_be_visible()
                            await expect(removal).not_to_be_visible()
                            event = next(body for name, method, body in calls if name == 'conferencia_registrar_evento')
                            assert event['p_conferencia_id'] == 50 and event['p_operacao_id'] == 99 and event['p_acao'] == 'retirada'
                            update = next(body for name, method, body in calls if name == 'prateleiras_produtos' and method == 'PATCH')
                            assert update['quantidade_prateleira'] == 3
                        elif scenario == 'operations':
                            await page.get_by_role('button', name='Quantidade real', exact=True).click()
                            await page.get_by_label('Quantidade real encontrada', exact=True).fill('3')
                            await page.get_by_label('Observação (opcional)', exact=True).fill('Produto danificado')
                            await page.get_by_role('dialog').get_by_role('button', name='Salvar', exact=True).click()
                            await expect(page.get_by_text('Produtos conferidos (1)', exact=False)).to_be_visible()
                            await page.get_by_text('Produtos conferidos (1)', exact=False).click()
                            await expect(page.get_by_text('Divergência -2', exact=True)).to_be_visible()
                            # Desmarcar e marcar novamente exercita as duas direções da RPC.
                            await page.get_by_role('checkbox', name=re.compile('Produto teste')).click()
                            await expect(page.get_by_text('Produtos pendentes (1)', exact=True)).to_be_visible()
                            await expect(page.get_by_text('Obs: Produto danificado', exact=True)).to_be_visible()
                            await page.get_by_role('checkbox', name=re.compile('Produto teste')).click()
                            await expect(page.get_by_text('Produtos conferidos (1)', exact=False)).to_be_visible()
                            assert any(name == 'conferencia_marcar' and body['p_conferido'] is False for name, _, body in calls)
                            assert any(name == 'conferencia_marcar' and body['p_conferido'] is True for name, _, body in calls)
                            await page.get_by_role('button', name='Finalizar', exact=True).click()
                            await page.get_by_role('dialog').get_by_role('button', name='Finalizar', exact=True).click()
                            await expect(page.get_by_role('button', name='Conferir Estoque', exact=True)).to_be_visible()
                            assert any(name == 'conferencia_finalizar' for name, _, _ in calls)
                        else:
                            await page.get_by_role('button', name='Quantidade real', exact=True).click()
                            await page.get_by_label('Quantidade real encontrada', exact=True).fill('3')
                            await page.get_by_label('Observação (opcional)', exact=True).fill('Manter este texto')
                            await page.get_by_role('dialog').get_by_role('button', name='Salvar', exact=True).click()
                            await expect(page.get_by_role('dialog')).to_be_visible()
                            await expect(page.get_by_label('Quantidade real encontrada', exact=True)).to_have_value('3')
                            await expect(page.get_by_label('Observação (opcional)', exact=True)).to_have_value('Manter este texto')
                            assert not any(name == 'conferencias_estoque' and method != 'GET' for name, method, _ in calls)
                assert not errors, errors
                print('PASS', scenario)
            except Exception:
                print('FAILED', scenario)
                print(await page.locator('body').aria_snapshot())
                await page.screenshot(path=str(OUT / (scenario + '-failure.png')))
                raise
            finally:
                await context.close()
        await browser.close()

asyncio.run(main())
