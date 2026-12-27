"""Chromium simulations only: no physical Android keyboard and no live data writes."""
import asyncio,re
from pathlib import Path
from playwright.async_api import async_playwright,expect
OUT=Path('/tmp/browser/modal-keyboard');OUT.mkdir(parents=True,exist_ok=True)
BASE='http://localhost:8080';expect.set_options(timeout=15000)
FAKE="""()=>{const v=new EventTarget();Object.assign(v,{height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1});Object.defineProperty(window,'visualViewport',{configurable:true,value:v});window.setViewport=(height,top=0)=>{v.height=height;v.offsetTop=top;v.dispatchEvent(new Event('resize'));v.dispatchEvent(new Event('scroll'))}}"""
async def bounds(page,height,top=0):
 await page.wait_for_function("""({height,top})=>{const b=document.querySelector('[data-modal-viewport]').getBoundingClientRect();return b.top>=top-1&&b.bottom<=top+height+1}""",arg={'height':height,'top':top})
async def field_visible(page):
 await page.wait_for_function("""()=>{const el=document.activeElement,p=el?.closest('.modal-viewport-body');if(!p)return false;const b=el.getBoundingClientRect(),c=p.getBoundingClientRect(),h=p.querySelector('[data-modal-header]');return b.top>=c.top+(h?.offsetHeight??0)-1&&b.bottom<=c.bottom+1}""")
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True);reader=await p.request.new_context()
  index=await(await reader.get(BASE)).text();source=await(await reader.get(BASE+'/src/components/ui/dialog.tsx')).text();entry=await(await reader.get(BASE+'/src/main.tsx')).text()
  react=re.search(r'import \* as React from "([^"]+)"',source).group(1);root=re.search(r'import \{ createRoot \} from "([^"]+)"',entry).group(1)
  html=re.sub(r'<script[^>]+src="/src/main.tsx"[^>]*></script>','',index)
  for width,height in [(1280,1800),(768,1024),(1024,768),(390,844)]:
   ctx=await browser.new_context(viewport={'width':width,'height':height},has_touch=True)
   await ctx.route('**/__keyboard_checks',lambda r:r.fulfill(status=200,content_type='text/html',body=html))
   page=await ctx.new_page();page.on('pageerror',lambda e:print('PAGEERROR:',e));page.on('console',lambda m:m.type=='error' and print('CONSOLE ERROR:',m.text))
   try:
    await page.goto(BASE+'/__keyboard_checks',wait_until='domcontentloaded');await page.evaluate(FAKE)
    await page.evaluate('''async ({react,root})=>{
     const R=await import(react),{createRoot}=await import(root),e=R.createElement;
     await import('/src/index.css');const mods=await Promise.all(['dialog','sheet','drawer','alert-dialog'].map(n=>import('/src/components/ui/'+n+'.tsx')));
     function App(){const [kind,setKind]=R.useState(null),[values,setValues]=R.useState({});
      const names=['Dialog','Sheet-top','Sheet-bottom','Sheet-left','Sheet-right','Drawer','AlertDialog'];let modal=null;
      if(kind){const name=kind.split('-')[0],m=mods[{Dialog:0,Sheet:1,Drawer:2,AlertDialog:3}[name]];
       const fields=Array.from({length:12},(_,i)=>e('label',{key:i,style:{display:'block',marginBottom:16}},'Campo '+i,e('input',{'aria-label':'Campo '+i,value:values[i]??'',onChange:ev=>setValues(v=>({...v,[i]:ev.target.value})),style:{display:'block',height:40,width:'100%'}})));
       modal=e(m[name],{open:true,onOpenChange:o=>{if(!o)setKind(null)}},e(m[name+'Content'],{side:kind.split('-')[1],className:'max-h-[90vh] overflow-y-auto'},e(m[name+'Header'],{style:{flexShrink:0}},e(m[name+'Title'],{},'Janela '+kind)),e('div',{style:{flexShrink:0}},...fields),e(m[name+'Footer'],{style:{flexShrink:0}},e(m[name==='AlertDialog'?'AlertDialogCancel':name+'Close'],{},'Concluir teste'))));}
      return e(R.Fragment,{},...names.map(n=>e('button',{key:n,onClick:()=>{setValues({});setKind(n)}},n)),modal)}
     createRoot(document.getElementById('root')).render(e(App));
    }''',{'react':react,'root':root})
    for name in ['Dialog','Sheet-top','Sheet-bottom','Sheet-left','Sheet-right','Drawer','AlertDialog']:
     await page.get_by_role('button',name=name,exact=True).click();modal=page.get_by_role('alertdialog' if name=='AlertDialog' else 'dialog');await expect(modal).to_be_visible()
     await page.wait_for_function("()=>document.getAnimations().every(a=>a.playState==='finished')")
     original=await modal.bounding_box();await modal.get_by_label('Campo 0',exact=True).fill('primeiro')
     for reduced,offset in [(min(420,height//2),20),(min(300,height//3),0)]:
      await page.evaluate('([h,t])=>setViewport(h,t)',[reduced,offset]);await expect(modal).to_have_attribute('data-viewport-adjusted','true');await bounds(page,reduced,offset)
      for i in range(12):
       field=modal.get_by_label('Campo '+str(i),exact=True);await field.fill('valor '+str(i));await field_visible(page)
      header=modal.get_by_role('heading',name='Janela '+name,exact=True);await expect(header).to_be_visible()
      hb=await header.bounding_box();mb=await modal.bounding_box();assert hb['y']>=mb['y']-1
      if name=='Dialog' or name.startswith('Sheet'):
       close=modal.get_by_role('button',name='Close',exact=True);assert await close.evaluate('(el)=>[el.offsetWidth,el.offsetHeight]')==[48,48];await close.click(trial=True)
       cb=await close.bounding_box();assert cb['y']>=offset and cb['y']+cb['height']<=offset+reduced
      await page.touchscreen.tap(2,2);await page.keyboard.press('Escape');await expect(modal).to_be_visible();await expect(modal.get_by_label('Campo 11',exact=True)).to_have_value('valor 11')
      action=modal.get_by_role('button',name='Concluir teste',exact=True);await action.scroll_into_view_if_needed();ab=await action.bounding_box();assert ab['y']>=offset-1 and ab['y']+ab['height']<=offset+reduced+1
     assert await page.evaluate('()=>document.scrollingElement.scrollTop')==0
     await modal.screenshot(path=str(OUT/f'{name}-{width}.png'))
     await page.evaluate('(h)=>setViewport(h)',height);await expect(modal).to_have_attribute('data-viewport-adjusted','false');await page.wait_for_function("()=>document.getAnimations().every(a=>a.playState==='finished')")
     restored=await modal.bounding_box();assert all(abs(restored[k]-original[k])<2 for k in ['x','y','width','height']),(name,original,restored)
     await modal.get_by_role('button',name='Concluir teste',exact=True).click();await expect(modal).to_have_count(0)
     print(f'PASS {name} {width}x{height}: campos, rolagem, ação, X, fechamento externo e retorno')
    if width==768:
     for fallback in [False,True]:
      if fallback:await page.evaluate("()=>Object.defineProperty(window,'visualViewport',{configurable:true,value:undefined})")
      await page.get_by_role('button',name='Dialog',exact=True).click();modal=page.get_by_role('dialog');await expect(modal).to_be_visible();await modal.get_by_label('Campo 0',exact=True).focus()
      await page.set_viewport_size({'width':768,'height':420})
      if not fallback:await page.evaluate('()=>setViewport(420)')
      await expect(modal).to_have_attribute('data-viewport-adjusted','true');await bounds(page,420)
      await modal.get_by_label('Campo 11',exact=True).fill('resize');await field_visible(page)
      await page.set_viewport_size({'width':768,'height':1024})
      if not fallback:await page.evaluate('()=>setViewport(1024)')
      await expect(modal).to_have_attribute('data-viewport-adjusted','false');await modal.get_by_role('button',name='Close',exact=True).click();await expect(modal).to_have_count(0)
      print('PASS redimensionamento do navegador, sem VisualViewport='+str(fallback))
      if not fallback:
       await page.get_by_role('button',name='Dialog',exact=True).click();modal=page.get_by_role('dialog');await expect(modal).to_be_visible();await modal.get_by_label('Campo 0',exact=True).focus()
       await page.set_viewport_size({'width':1024,'height':768});await page.evaluate("()=>{setViewport(360);dispatchEvent(new Event('orientationchange'))}")
       await expect(modal).to_have_attribute('data-viewport-adjusted','true');await bounds(page,360)
       await modal.get_by_label('Campo 11',exact=True).fill('orientação');await field_visible(page)
       await modal.get_by_role('button',name='Close',exact=True).click();await expect(modal).to_have_count(0)
       await page.set_viewport_size({'width':768,'height':1024});await page.evaluate('()=>setViewport(1024)')
       print('PASS orientação com janela aberta e fechamento pelo X com teclado simulado')
   except Exception:
    print('FAILED at',page.url);print(await page.locator('body').aria_snapshot());await page.screenshot(path=str(OUT/'failure.png'));raise
   finally:await ctx.close()
  await browser.close()
asyncio.run(main())
