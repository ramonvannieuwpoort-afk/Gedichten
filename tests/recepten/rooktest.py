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
    # De test doet alsof het maandag is, zodat alle dagen van de week nog te plannen zijn.
    await pg.evaluate("(()=>{const ma=hubStandaardWeek();vandaag=()=>ma})()")
    # weekhub: plank en dagen
    await pg.evaluate("""async()=>{const rs=D.recepten.filter(r=>!isBowl(r));const ma=hubStandaardWeek();for(let k=0;k<4;k++)await post({action:'weekmenu_zet',id:'wt'+k+'abcdefg',datum:plusDagen(ma,k),receptId:rs[k%rs.length].id,kok:'',personen:2});await laad()}""")
    await pg.goto(B+"#weekmenu");await pg.wait_for_timeout(600)
    d=await pg.evaluate("[0,1,2,3,4,5,6].map(k=>plusDagen(hubMa,k))")
    dag=lambda i:pg.locator(f'.hub-dag[data-datum="{d[i]}"]')
    voor=await pg.evaluate(f"[weekmenuOp('{d[0]}').receptId,weekmenuOp('{d[3]}').receptId]")
    await dag(0).locator(".hub-actie.verplaats").click();await pg.wait_for_timeout(300)
    check(await pg.locator(".hub-dag.pak-doel").count()>=5 and await pg.locator("#pakBalk").count()==1,"verplaatsen: andere dagen lichten op")
    await dag(3).click();await pg.wait_for_timeout(600)
    na=await pg.evaluate(f"[weekmenuOp('{d[0]}').receptId,weekmenuOp('{d[3]}').receptId]")
    check(na==voor[::-1],"tik-tik ruilt twee recepten")
    await pg.evaluate("hubRijOpen.vertrouwd=true;render()");await pg.wait_for_timeout(200)
    await pg.locator(".hub-chip.recept").first.click();await pg.wait_for_timeout(300);await dag(5).click();await pg.wait_for_timeout(600)
    check(await pg.evaluate(f"!!weekmenuOp('{d[5]}')"),"kaartje van de plank landt op een lege dag")
    await dag(5).locator(".hub-actie.verplaats").click();await pg.wait_for_timeout(300);await pg.locator(".parkeer-rij").click();await pg.wait_for_timeout(600)
    check(await pg.evaluate(f"!weekmenuOp('{d[5]}')&&D.parkeer.length===1"),"gerecht naar de bank")
    await dag(5).locator(".hub-actie.plus").click();await pg.wait_for_timeout(300)
    await pg.locator("#modal .kies-tabs button",has_text="Alles").click();await pg.locator("#modal .mp-keus").first.click();await pg.wait_for_timeout(600)
    check(await pg.evaluate(f"!!weekmenuOp('{d[5]}')"),"+ kiest een recept voor een lege dag")
    await dag(5).locator(".hub-actie.min").click();await pg.wait_for_timeout(500)
    check(await pg.evaluate(f"!weekmenuOp('{d[5]}')"),"− haalt een gerecht weg")
    await pg.locator(".hub-chip.mealprep").first.click();await pg.wait_for_timeout(300);await dag(6).click();await pg.wait_for_timeout(500)
    if not await pg.locator("#modal .mp-keus.active").count():await pg.locator("#modal .mp-keus").first.click()
    await pg.locator("#modal button",has_text="Inplannen").click();await pg.wait_for_timeout(600)
    check(await pg.evaluate(f"(weekmenuOp('{d[6]}')||{{}}).mealprep==='6'"),"mealprep plant 6 extra porties")
    await pg.locator(".hub-chip.bowl").click();await pg.wait_for_timeout(300);await dag(4).click();await pg.wait_for_timeout(2200)
    check(await pg.locator("#modal h2",has_text="Sannie-Bowl").count()==1,"Sannie-Bowl landt op een dag")
    await pg.evaluate("modalOpen&&modalOpen.sluit()");await pg.wait_for_timeout(300)
    # boodschappen doen
    await pg.goto(B+"#vanavond");await pg.wait_for_timeout(600)
    check(await pg.locator(".lijst-overzicht").count()==1,"iPad: lijst-overzicht op het startscherm")
    await pg.evaluate("isTelefoon=()=>true;render()");await pg.wait_for_timeout(300)
    check(await pg.locator(".winkel-knop").count()==2,"telefoon: knoppen Lidl en AH")
    await pg.locator(".winkel-knop.ah").click();await pg.wait_for_timeout(500)
    check(await pg.evaluate("route().v==='lijst'&&lijstWinkel==='AH'"),"AH-knop opent meteen de AH-lijst")
    sk=pg.locator(".slim-knop")
    if await sk.count() and await pg.locator("button.slim-knop").count():
        ah0=await pg.evaluate("D.boodschappen.filter(b=>b.winkel==='AH'&&b.status==='open').length")
        await sk.click();await pg.wait_for_timeout(300)
        await pg.locator("#modal button",has_text="Zet erop").click();await pg.wait_for_timeout(400)
        na=await pg.evaluate("D.boodschappen.filter(b=>b.winkel==='AH'&&b.status==='open').length")
        check(na>ah0,"slimme knop zet wat het menu mist op de AH-lijst")
    else: check(await sk.count()<=1,"slimme knop: niets te doen of menu compleet")
    # Claude: sleutel zetten, vraag stellen, voorstel accepteren
    await pg.evaluate("isTelefoon=()=>false;lijstWinkel='Lidl'")
    await pg.evaluate("""async()=>{await post({action:'claude_sleutel',sleutel:'sk-ant-test0123456789abcdefghijk'});await laad(true)}""")
    check(await pg.evaluate("!!D.claude"),"claude: sleutel bewaard")
    check(await pg.evaluate("(D.huisregels||[]).length>3"),"claude: huisregels gezaaid")
    await pg.evaluate("claudeOpen('zet citroen op de AH-lijst')");await pg.wait_for_timeout(300)
    await pg.locator("#modal button",has_text="Vraag").click();await pg.wait_for_timeout(1500)
    check(await pg.locator(".cl-kaart").count()==1,"claude: voorstel-kaartje")
    await pg.locator(".cl-kaart button",has_text="Akkoord").click();await pg.wait_for_timeout(500)
    check(await pg.evaluate("D.boodschappen.some(b=>b.naam==='Claudetest citroen'&&b.status==='open'&&b.winkel==='AH')"),"claude: akkoord zet het op de lijst")
    check(await pg.evaluate("!modalOpen&&route().v==='vanavond'"),"claude: na akkoord terug naar het weekoverzicht")
    await pg.evaluate("if(modalOpen)modalOpen.sluit()")
    d=await pg.evaluate("""async()=>{const c=document.createElement('canvas');c.width=20;c.height=20;const r=await claudeFoto('bon',c.toDataURL('image/jpeg',.7),'[]');return r.voorstellen.length}""")
    check(d>0,"claude: foto gaat heen en het antwoord komt terug")
    await pg.goto(B+"#vanavond");await pg.wait_for_timeout(500)
    r0=await pg.evaluate("D.rev||0")
    await pg.evaluate("""async()=>{await post({action:'lijst_toevoegen',persoon:'Ramon',items:[{naam:'Revtest',winkel:'Lidl'}]});await laad()}""")
    check((await pg.evaluate("D.rev||0"))>r0 and await pg.evaluate("D.recepten.length>0"),"snelheid: versieteller en licht verversen")
    check(await pg.locator(".tabbalk .tab").count()==5,"onderbalk met vijf knoppen");await pg.goto(B+"#vanavond");await pg.wait_for_timeout(400)
    await pg.evaluate("startBoodschappen()");await pg.wait_for_timeout(600)
    check(await pg.evaluate("wbStap")==3 and await pg.locator(".wb-zet").count()==1,"boodschappen: meteen de weeklijst, geen check")
    # kast: in huis / op, en wat op is komt alleen op de lijst als een gerecht het nodig heeft
    await pg.goto(B+"#kast");await pg.wait_for_timeout(500)
    check(await pg.locator(".kast-seg").count()>0,"kast: knoppen 'In huis' en 'Op'")
    # boodschappenlijst (To Do-stijl, winkelacties, winkelstand)
    await pg.goto(B+"#lijst");await pg.wait_for_timeout(500)
    await pg.locator(".todo-toevoegen input").fill("2 citroenen");await pg.keyboard.press("Enter");await pg.wait_for_timeout(300)
    await pg.locator(".todo-toevoegen input").fill("Rooktest-kaas");await pg.keyboard.press("Enter");await pg.wait_for_timeout(300)
    check(await pg.locator(".todo-rij",has_text="Rooktest-kaas").count()==1,"lijst: toevoegen onderaan werkt meteen")
    await pg.locator(".todo-rij",has_text="citroen").locator(".todo-vink").click();await pg.wait_for_timeout(600)
    check(await pg.evaluate("D.boodschappen.some(b=>/citroen/i.test(b.naam)&&b.status==='gekocht')") and await pg.locator(".todo-blok-kop",has_text="In de kar").count()==1,"lijst: afvinken gaat naar 'In de kar'")
    await pg.locator(".todo-rij",has_text="Rooktest-kaas").locator(".todo-tekst").click();await pg.wait_for_timeout(300)
    await pg.locator("#modal button",has_text="uitverkocht").click();await pg.wait_for_timeout(400)
    check(await pg.evaluate("D.boodschappen.find(b=>b.naam==='Rooktest-kaas').winkel")=="AH" and await pg.locator(".todo-blok-kop",has_text="Straks bij de AH").count()==1,"lijst: 'hier uitverkocht' zet het bij de AH")
    await pg.wait_for_timeout(2500)
    check(await pg.evaluate("wachtrij.length")==0,"lijst: wijzigingen zijn naar Google gestuurd")
    await pg.evaluate("laad(true)");await pg.wait_for_timeout(1200)
    check(await pg.evaluate("D.boodschappen.find(b=>b.naam==='Rooktest-kaas').winkel")=="AH","lijst: server heeft de AH-wissel (vaste nummers)")
    # restjes
    await pg.evaluate("""async()=>{await post({action:'product_opslaan',persoon:'Ramon',product:{naam:'Broccoli',synoniemen:'broccoli',soort:'telbaar',verpakking:'st',aantal:2,plek:'koelkast',afdeling:'Groente & fruit',houdbaarTot:plusDagen(vandaag(),2)}});await post({action:'recept_opslaan',persoon:'Ramon',basisVersie:'',recept:{id:'rrsttest01',titel:'Restjestest broccoli',personen:3,tijd:20,tags:'restjes',ingredienten:[{hoeveelheid:'1',eenheid:'st',naam:'broccoli',schalen:'ja'}],stappen:[{tekst:'Rooster.',timer:''}]}});await laad(true)}""")
    await pg.goto(B+"#weekmenu");await pg.wait_for_timeout(600)
    check(await pg.locator(".over-strook",has_text="Broccoli").count()==1,"restjes: 'Blijft over' toont de broccoli")
    await pg.locator(".over-strook button").click();await pg.wait_for_timeout(300)
    check(await pg.locator("#modal .mp-keus",has_text="Restjestest broccoli").count()==1,"restjes: app stelt zelf een recept voor")
    await pg.evaluate("modalOpen&&modalOpen.sluit()");await pg.wait_for_timeout(200)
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
