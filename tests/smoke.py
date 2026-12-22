from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
with sync_playwright() as p:
 b=p.chromium.launch()
 t=b.new_page(reduced_motion='reduce')
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(Path('index.html').resolve().as_uri())
 t.set_default_timeout(4000)
 t.evaluate('document.fonts.ready')
 for width in [305,320,375,430,768,970,1100,1366]:
  t.set_viewport_size(dict(width=width,height=820))
  print(width,t.evaluate("""[document.documentElement.scrollWidth,document.querySelector('.registry').scrollWidth, document.querySelector('.registry').clientWidth]"""))
  if width==305:t.screenshot(path='narrow.png')
 t.click('.theme')
 t.screenshot(path='night.png')
 im=Image.open('night.png');im.thumbnail((900,580));im.save('night-sm.png')
 t.click('.pin[data-id="204"]')
 assert t.locator('tbody tr').count()==5
 t.click('.switcher button:nth-child(2)')
 print('Actual 204',t.locator('tbody tr').count())
 assert t.locator('tbody tr').count()==3
 t.click('.expand');t.click('.maphead button:first-child')
 assert t.evaluate('angle')==18
 t.keyboard.press('Escape')
 assert not t.evaluate('expanded')
 t.click('.scan')
 assert t.locator('.location select').input_value()=='204'
 t.click('.demoLabels button:first-child')
 t.click('#confirm')
 t.click('#toast button')
 t.fill('#num','INV-0141');t.click('.manual button');t.click('#confirm')
 assert t.evaluate('counts(all())')==[16,2,1,1]
 t.evaluate("go(0);detail(141)")
 print(t.evaluate("""async()=>{let q=document.querySelector('dialog img:last-child:not(.product)');await q.decode();let canvas=document.createElement('canvas');canvas.width=canvas.height=290;let ctx=canvas.getContext('2d');ctx.drawImage(q,0,0,290,290);return jsQR(ctx.getImageData(0,0,290,290).data,290,290)?.data}"""))
 assert not errors,errors
 print('ok')
