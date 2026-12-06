"""Rooktest voor de recepten-app: alle schermen, kookwekker, slepen, Sannie-Bowl en de opslag-wachtrij.
Start eerst: node tests/recepten/server.js   (vanuit de repo). Faalt bij een JavaScript-fout of een mislukte controle."""
import asyncio,os,sys,urllib.request
from playwright.async_api import async_playwright
B="http://localhost:8099/Gedichten/recepten/"
UIT={"v":False}
fouten=[]
def check(ok,wat):
    print(("OK   " if ok else "FOUT ")+wat)
    if not ok: fouten.append(wat)
def haal(url,data):
    req=urllib.request.Request(url,data=data,method="POST" if data else "GET")
    if data: req.add_header("Content-Type","application/x-www-form-urlencoded")
    return urllib.request.urlopen(req).read()
async def route(r):
    if UIT["v"]: await r.abort("internetdisconnected");return
    u=r.request.url
    nu="http://localhost:8099/exec"+(("?"+u.split("?",1)[1]) if "?" in u else "")
    out=await asyncio.get_event_loop().run_in_executor(None,haal,nu,r.request.post_data_buffer)
    await r.fulfill(status=200,body=out,headers={"Content-Type":"application/javascript"})
async def pagina(br,vp):
    ctx=await br.new_context(viewport=vp)
    await ctx.route("https://script.google.com/**",route)
    await ctx.route("**/fonts.googleapis.com/**",lambda r:r.abort());await ctx.route("**/api.open-meteo.com/**",lambda r:r.abort())
    pg=await ctx.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto(B);await pg.evaluate("localStorage.clear();localStorage.setItem('gedichten_access_token','geheim');localStorage.setItem('gedichten_instellingen_v1',JSON.stringify({owner:'Ramon'}))")
    await pg.reload();await pg.wait_for_function("typeof D!=='undefined'&&D.recepten&&D.recepten.length>0",timeout=15000)
    return pg,errs
async def schermen(br,vp,tag):
    pg,errs=await pagina(br,vp)
    rid=await pg.evaluate("D.recepten[0].id")
    for r in ["vanavond","weekmenu","recepten","recept/"+rid,"koken/"+rid,"lijst","kast","weekboodschappen","rondje","ranglijst","instellingen","bewerk/"+rid,"bewerk/nieuw"]:
        await pg.goto(B+"#"+r);await pg.wait_for_timeout(500)
        w=await pg.evaluate("[document.documentElement.scrollWidth,innerWidth]")
        check(w[0]<=w[1],f"{tag} {r}: geen zijwaarts scrollen")
    check(not errs,f"{tag}: geen JavaScript-fouten {errs[:2]}")
async def functies(br):
    pg,errs=await pagina(br,{"width":768,"height":1024})
    # weekmenu vullen, vandaag niet koken
    await pg.evaluate("""async()=>{const rs=D.recepten.filter(r=>!isBowl(r));for(let k=1;k<7;k++)await post({action:'weekmenu_zet',id:'wt'+k+'abcdefg',datum:plusDagen(vandaag(),k),receptId:rs[k%rs.length].id,kok:'',personen:2});await post({action:'dag_zet',datum:vandaag(),status:'mee'});await laad()}""")
    await pg.goto(B+"#weekmenu");await pg.wait_for_timeout(600)
    check(await pg.locator(".dag.bowl-mag").count()>0,"Sannie-Bowl heeft dagen om op te landen")
    d=await pg.evaluate("[0,1,2,3,4,5,6].map(k=>plusDagen(vandaag(),k))")
    voor=await pg.evaluate(f"[weekmenuOp('{d[1]}').receptId,weekmenuOp('{d[4]}').receptId]")
    a=await pg.locator(f'.dag[data-datum="{d[1]}"] .wat').bounding_box();b=await pg.locator(f'.dag[data-datum="{d[4]}"] .wat').bounding_box()
    await pg.mouse.move(a["x"]+40,a["y"]+15);await pg.mouse.down();await pg.wait_for_timeout(600)
    await pg.mouse.move(b["x"]+40,b["y"]+15,steps=15);await pg.wait_for_timeout(250);await pg.mouse.up();await pg.wait_for_timeout(600)
    na=await pg.evaluate(f"[weekmenuOp('{d[1]}').receptId,weekmenuOp('{d[4]}').receptId]")
    check(na==voor[::-1],"slepen ruilt twee recepten")
    check(await pg.locator(".sleep-kaart").count()==0,"geen sleepkaart achtergebleven")
    # kookwekker
    await pg.goto(B+"#koken/"+voor[0]);await pg.wait_for_timeout(500)
    await pg.evaluate("startTimer('Test',5,'');startTimer('Test 2',3,'')");await pg.wait_for_timeout(1200)
    check(await pg.evaluate("document.getElementById('wekkerDock').className")=="wekker-dock n2","twee wekkers in beeld")
    await pg.evaluate("timers[0].eind=Date.now()-10;tekenTimers()");await pg.wait_for_timeout(1300)
    check(await pg.locator("#wekkerDock .klaar").count()==1,"aflopende wekker gaat af")
    await pg.evaluate("timers.slice().forEach(wekkerUit)")
    # wachtrij zonder wifi
    UIT["v"]=True
    await pg.evaluate("post({action:'lijst_toevoegen',persoon:'Ramon',items:[{naam:'Rooktestcitroen',hoeveelheid:'1',winkel:'Lidl'}]})");await pg.wait_for_timeout(1200)
    check(await pg.evaluate("wachtrij.length")==1,"wijziging zonder wifi blijft in de wachtrij")
    UIT["v"]=False
    await pg.evaluate("window.dispatchEvent(new Event('online'))");await pg.wait_for_timeout(2000);await pg.evaluate("laad()");await pg.wait_for_timeout(1000)
    check(await pg.evaluate("D.boodschappen.some(b=>b.naam==='Rooktestcitroen')"),"wachtrij wordt verstuurd zodra er weer wifi is")
    check(not errs,f"functies: geen JavaScript-fouten {errs[:2]}")
async def main():
    async with async_playwright() as p:
        exe=os.environ.get("CHROME")
        br=await p.chromium.launch(executable_path=exe,args=["--no-sandbox"]) if exe else await p.chromium.launch()
        await schermen(br,{"width":768,"height":1024},"iPad")
        await schermen(br,{"width":390,"height":844},"telefoon")
        await functies(br)
        await br.close()
    print(f"\n{len(fouten)} fout(en)")
    sys.exit(1 if fouten else 0)
asyncio.run(main())
