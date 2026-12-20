"""Rooktest voor het Topo-spel: twee apparaten spelen samen, alles moet bij beide hetzelfde zijn,
ook na een tijdje zonder verbinding. Start eerst: node tests/topo/server.js (vanuit de repo)."""
import asyncio,json,os,sys,urllib.request
from playwright.async_api import async_playwright
B="http://localhost:8098/Gedichten/topo/"
fouten=[]
def check(ok,wat):
    print(("OK   " if ok else "FOUT ")+wat)
    if not ok: fouten.append(wat)
def haal(url,data,ct):
    req=urllib.request.Request(url,data=data,method="POST" if data else "GET")
    if data: req.add_header("Content-Type",ct)
    return urllib.request.urlopen(req).read()
async def apparaat(br,vp,naam,offline):
    ctx=await br.new_context(viewport=vp,has_touch=True)
    async def route(r):
        if offline["v"]: await r.abort("internetdisconnected");return
        u=r.request.url;nu="http://localhost:8098/exec"+(("?"+u.split("?",1)[1]) if "?" in u else "")
        out=await asyncio.get_event_loop().run_in_executor(None,haal,nu,r.request.post_data_buffer,r.request.headers.get("content-type",""))
        await r.fulfill(status=200,body=out,headers={"Content-Type":"application/javascript"})
    await ctx.route("https://script.google.com/**",route)
    await ctx.route("**/fonts.googleapis.com/**",lambda r:r.abort())
    pg=await ctx.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(naam+": "+str(e)))
    await pg.goto(B);await pg.evaluate("localStorage.clear();localStorage.setItem('gedichten_access_token','geheim');localStorage.setItem('gedichten_instellingen_v1',JSON.stringify({owner:'%s'}))"%naam)
    await pg.reload();await pg.wait_for_function("document.getElementById('syncStatus').textContent.indexOf('Bijgewerkt')===0",timeout=10000)
    return pg,errs
async def gok(pg,plaats):
    await pg.fill("#invoer",plaats);await pg.press("#invoer","Enter")
async def sync(pg):
    await pg.evaluate("window.dispatchEvent(new Event('online'))")
    await pg.wait_for_timeout(300)
    await pg.wait_for_function("document.getElementById('syncStatus').textContent.indexOf('Bijgewerkt')===0",timeout=10000)
async def gokken(pg): return await pg.eval_on_selector_all("#gokken li .naam","e=>e.map(x=>x.firstChild.textContent).sort()")
async def main():
  async with async_playwright() as p:
    exe="/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None
    br=await (p.chromium.launch(executable_path=exe,args=["--no-sandbox"]) if exe else p.chromium.launch())
    offA={"v":False};offB={"v":False}
    a,ea=await apparaat(br,{"width":768,"height":1024},"Ramon",offA)
    b,eb=await apparaat(br,{"width":390,"height":800},"Sanne",offB)
    doel=await a.evaluate("TOPO.plaatsen[JSON.parse(localStorage.getItem('topo-spel-v1')).dag.doel][0]")
    # opwarmer: de iPad wijst drie plaatsen aan, de telefoon ziet daarna meteen de stad van de dag
    check(await a.is_visible(".vraag .plaatsnaam"),"de dag begint met de opwarmer")
    box=await a.eval_on_selector("#kaart","e=>{var r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
    for k in range(3):
        await a.touchscreen.tap(box[0]+box[2]*(0.4+0.1*k),box[1]+box[3]*0.5);await a.wait_for_timeout(900)
        check(await a.is_visible(".oordeel"),"opwarmer %d: oordeel na tik (%s)"%(k+1,(await a.text_content(".uitslag p:nth-child(2)"))))
        await a.click(".uitslag .knop.hoofd");await a.wait_for_timeout(300)
    check(await a.is_visible("#invoer"),"na de opwarmer: invoer voor de stad van de dag")
    await a.wait_for_timeout(1500);await sync(b)
    check(await b.is_visible("#invoer"),"telefoon slaat de al gedane opwarmer over")
    andere=[n for n in ["Amsterdam","Groningen","Maastricht","Middelburg","Enschede","Den Helder"] if n!=doel]
    await gok(a,andere[0]);await gok(a,andere[1]);await a.click("#hintKnop");await a.wait_for_timeout(1500)
    await sync(b)
    check(await gokken(b)==sorted(andere[:2]),"telefoon ziet de gokken van de iPad")
    check("1" in (await b.text_content("#hints")),"telefoon ziet de hint van de iPad")
    # gelijktijdig gokken
    await gok(a,andere[2]);await gok(b,andere[3]);await a.wait_for_timeout(1500)
    await sync(a);await sync(b)
    check(await gokken(a)==await gokken(b)==sorted(andere[:4]),"gelijktijdige gokken gaan bij geen van beide verloren")
    # iPad offline
    offA["v"]=True;await gok(a,andere[4]);await a.wait_for_timeout(1200)
    st=await a.text_content("#syncStatus");check("niet bereikbaar" in st,"offline melding: "+st)
    check(andere[4] in await gokken(a),"offline gok staat wel meteen in het spel")
    offA["v"]=False;await sync(a);await sync(b)
    check(andere[4] in await gokken(b),"offline gok komt later toch bij de telefoon")
    # winnen op de telefoon
    await gok(b,doel);await b.wait_for_timeout(1500);await sync(a)
    check("gevonden" in (await a.text_content("#kop")).lower(),"iPad ziet dat de stad gevonden is")
    sa=(await a.inner_text("#scores"));sb=(await b.inner_text("#scores"))
    check(sa==sb,"scores op beide apparaten gelijk")
    check("1 / 1" in sa,"dagstad telt één keer")
    srv=json.loads(urllib.request.urlopen("http://localhost:8098/stand").read())
    rijen=srv["rijen"][1:]
    dagrij=[r for r in rijen if r[2]=="dag"];opw=[r for r in rijen if r[2]=="opwarmer"]
    check(len(dagrij)==1 and dagrij[0][3]==doel and dagrij[0][6]=="gewonnen" and dagrij[0][7]=="Sanne","dagrij in de sheet: "+json.dumps(dagrij[0][:8] if dagrij else None))
    check(len(opw)==1 and opw[0][6]=="klaar" and " km" in opw[0][8],"opwarmer in de sheet: "+json.dumps(opw[0][:9] if opw else None))
    # vrij spel op de iPad, telefoon volgt
    await a.screenshot(path="/tmp/topo-gevonden.png")
    await a.click("#onder .uitslag .knop.hoofd");await a.wait_for_timeout(1200);await gok(a,"Utrecht");await a.wait_for_timeout(1200)
    await b.click("#modusVrij");await sync(b)
    check("Utrecht" in await gokken(b),"vrij spel loopt ook gelijk op")
    # aanwijzen: rondje van vijf op de telefoon, uitslag en rij in de sheet
    await b.click("#modusWijs");await b.wait_for_timeout(300)
    bb=await b.eval_on_selector("#kaart","e=>{var r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
    for k in range(5):
        await b.touchscreen.tap(bb[0]+bb[2]*0.5,bb[1]+bb[3]*(0.3+0.1*k));await b.wait_for_timeout(900)
        await b.click(".uitslag .knop.hoofd");await b.wait_for_timeout(300)
    t=await b.inner_text("#onder");check("van de 500 punten" in t,"rondje aanwijzen klaar: "+t.split(chr(10))[0])
    await b.wait_for_timeout(1500);await sync(b);await sync(a)
    srv=json.loads(urllib.request.urlopen("http://localhost:8098/stand").read())
    check(any(r[2]=="aanwijzen" for r in srv["rijen"][1:]),"aanwijsrondje in de sheet")
    check(("beste rondje" in await a.inner_text("#scores")) and (await a.inner_text("#scores"))==(await b.inner_text("#scores")),"scores met aanwijzen op beide gelijk")
    await b.click("#modusVrij");await b.wait_for_timeout(300)
    # herladen: meteen spelbaar uit eigen geheugen, zonder op Google te wachten
    offB["v"]=True;await b.reload();await b.wait_for_timeout(600)
    check("Utrecht" in await gokken(b),"na herladen zonder internet staat alles er nog")
    check(not ea and not eb,"geen JavaScript-fouten "+str(ea+eb))
    await br.close()
asyncio.run(main())
print("\n"+("ALLES GOED" if not fouten else str(len(fouten))+" FOUT(EN)"))
sys.exit(1 if fouten else 0)
