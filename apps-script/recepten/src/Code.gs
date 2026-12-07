// Recepten – Apps Script
// Versie 1.4: koelkast. Verse boodschappen gaan bij 'klaar' de koelkast in (plek + houdbaar tot),
//             en wat in de koelkast op is (0) verdwijnt vanzelf.
// Versie 1.3: wie kookt er los van het recept zetten (voor de niet-koken-bon uit de briefjes).
// Versie 1.2: recepten verwijderen en terughalen.
// Versie 1.1: erbij-recepten (jus, saus, bijgerecht koppelen aan een hoofdgerecht).
// Versie 1.0: recepten (met versies en geschiedenis), weekmenu, boodschappen (Lidl en AH),
// voorraad in de kast (met logboek en automatisch aanvullen), cijfers en "onderweg".
//
// Eenmalig: zet bij Projectinstellingen → Scripteigenschappen de eigenschap SECRET_TOKEN
// (dezelfde toegangscode als bij de gedichten) en voer daarna de functie installeer() uit.

const VERSIE = '1.14';

// Elk tabblad met zijn kolommen. De kolomnamen in rij 1 zijn precies deze woorden.
const TABELLEN = {
  Recepten: ['id', 'titel', 'personen', 'tijd', 'tags', 'bron', 'letop', 'toegevoegdDoor', 'toegevoegdOp', 'versie', 'gewijzigdOp', 'gewijzigdDoor', 'erbij'],
  Ingredienten: ['receptId', 'volgorde', 'groep', 'hoeveelheid', 'eenheid', 'naam', 'notitie', 'schalen', 'productId', 'afdeling', 'winkel'],
  Stappen: ['receptId', 'nr', 'tekst', 'timer', 'letop', 'timerNaam'],
  Weekmenu: ['id', 'datum', 'receptId', 'kok', 'personen', 'gekookt', 'opLijst', 'erbij', 'mealprep', 'bron'],
  Boodschappen: ['id', 'naam', 'hoeveelheid', 'eenheid', 'winkel', 'afdeling', 'receptId', 'productId', 'toegevoegdDoor', 'toegevoegdOp', 'status', 'gekochtDoor', 'gekochtOp'],
  Producten: ['id', 'naam', 'synoniemen', 'soort', 'verpakking', 'inhoud', 'eenheid', 'winkel', 'afdeling', 'minimum', 'aantal', 'niveau', 'laatstGeteld', 'plek', 'houdbaarTot'],
  Voorraadlog: ['datum', 'persoon', 'productId', 'product', 'wijziging', 'reden', 'nieuw'],
  Cijfers: ['receptId', 'persoon', 'cijfer', 'datum', 'samen'],
  Geschiedenis: ['receptId', 'versie', 'gewijzigdDoor', 'datum', 'oud'],
  Vast: ['id', 'naam', 'synoniemen', 'hoeveelheid', 'eenheid', 'winkel', 'afdeling', 'productId', 'schaal', 'elkeWeken', 'plek', 'dekt', 'laatstGekocht', 'check', 'gecheckt', 'actief'],
  Dagen: ['datum', 'status'],
  Parkeer: ['id', 'receptId', 'op'],
  Bonnen: ['bonId', 'datum', 'tijd', 'winkel', 'artikel', 'aantal', 'eenheid', 'stukprijs', 'bedrag', 'korting', 'productId', 'bonTotaal']
};
const PERSONEN = ['Sanne', 'Ramon'];
const NIVEAUS = ['vol', 'half', 'bijna op', 'op'];


// ---------- Lezen (GET, als JSONP) ----------

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (!p.action) return tekst(verbindingstest());
  const callback = String(p.callback || '');
  if (!/^[a-zA-Z_$][0-9a-zA-Z_$]*$/.test(callback)) return tekst('Ongeldige callback.');
  try {
    if (!geldigeCode(p.token)) return jsonp(callback, { success: false, error: 'Ongeldige toegangscode.' });
    if (p.action === 'alles') {
      const uit = jsonp(callback, alles());
      try { backupAlsNodig(); } catch (x) { console.error(x); }
      return uit;
    }
    if (p.action === 'geschiedenis') return jsonp(callback, geschiedenisVan(String(p.id || '')));
    return jsonp(callback, { success: false, error: 'Onbekende actie.' });
  } catch (err) {
    return jsonp(callback, { success: false, error: err.message });
  }
}

function alles() {
  const alleBood = lees('Boodschappen');
  const props = PropertiesService.getScriptProperties();
  let onderweg = null;
  try { onderweg = JSON.parse(props.getProperty('ONDERWEG') || 'null'); } catch (e) {}
  return {
    success: true,
    versie: VERSIE,
    nu: Date.now(),
    recepten: lees('Recepten'),
    ingredienten: lees('Ingredienten'),
    stappen: lees('Stappen'),
    weekmenu: lees('Weekmenu'),
    boodschappen: alleBood.filter(b => b.status !== 'weg'),
    laatsteLidl: laatsteWinkelRonde(alleBood, 'Lidl'),
    vaak: { Lidl: vaakGekocht(alleBood, 'Lidl'), AH: vaakGekocht(alleBood, 'AH') },
    producten: lees('Producten'),
    cijfers: lees('Cijfers'),
    vast: lees('Vast'),
    dagen: lees('Dagen'),
    parkeer: lees('Parkeer'),
    onderweg: onderweg,
    fouten: recenteFouten(),
    backupOp: props.getProperty('BACKUP_DATUM') || ''
  };
}

function geschiedenisVan(id) {
  const lijst = lees('Geschiedenis').filter(g => g.receptId === id)
    .map(g => ({ versie: Number(g.versie), gewijzigdDoor: g.gewijzigdDoor, datum: g.datum }))
    .sort((a, b) => b.versie - a.versie);
  return { success: true, geschiedenis: lijst };
}


// ---------- Opslaan (POST) ----------

function doPost(e) {
  try {
    const d = (e && e.parameter) || {};
    if (!geldigeCode(d.token)) throw new Error('Ongeldige toegangscode.');
    const actie = String(d.action || '');
    const persoon = PERSONEN.includes(d.persoon) ? d.persoon : '';
    const acties = {
      recept_opslaan: () => receptOpslaan(JSON.parse(d.recept || '{}'), persoon, d.basisVersie),
      recept_terugzetten: () => receptTerugzetten(String(d.id || ''), Number(d.versie), persoon),
      recept_weg: () => receptWeg(String(d.id || ''), persoon),
      recept_herstel: () => receptHerstel(String(d.id || ''), persoon),
      weekmenu_zet: () => weekmenuZet(d),
      weekmenu_kok: () => weekmenuKok(d),
      weekmenu_schuif: () => weekmenuSchuif(JSON.parse(d.moves || '[]')),
      weekmenu_weg: () => verwijderRijen('Weekmenu', r => r.id === d.id),
      weekmenu_status: () => werkBij('Weekmenu', r => r.id === d.id, pick(d, ['gekookt', 'opLijst'])),
      weekmenu_erbij: () => werkBij('Weekmenu', r => r.id === d.id, { erbij: erbijLijst(d.erbij, true) }),
      recept_erbij: () => werkBij('Recepten', r => r.id === d.id, { erbij: erbijLijst(d.erbij, false) }),
      lijst_toevoegen: () => lijstToevoegen(JSON.parse(d.items || '[]'), persoon),
      lijst_zet: () => lijstZet(d, persoon),
      lijst_klaar: () => lijstKlaar(String(d.winkel || ''), JSON.parse(d.inKast || '[]'), persoon, JSON.parse(d.koelkast || '[]'), JSON.parse(d.deltas || '{}')),
      voorraad: () => voorraadWijzig(JSON.parse(d.wijzigingen || '[]'), String(d.reden || 'aangepast'), persoon),
      product_opslaan: () => productOpslaan(JSON.parse(d.product || '{}'), persoon),
      cijfer: () => cijferGeven(d, persoon),
      recept_liever_niet: () => lieverNiet(String(d.id || ''), d.aan === 'ja'),
      onderweg: () => onderwegZet(String(d.winkel || ''), persoon),
      dag_zet: () => dagZet(d),
      vast_zet: () => vastZet(JSON.parse(d.item || '{}'), d.weg === 'ja'),
      vast_check: () => vastCheck(d),
      parkeer_zet: () => parkeerZet(d),
      vast_gekocht: () => {
        const ids = String(d.ids || '').split(',').filter(Boolean);
        const vast = lees('Vast');
        vast.forEach(v => { if (ids.indexOf(v.id) !== -1) { v.laatstGekocht = nuTekst(); v.check = ''; v.gecheckt = ''; } });
        schrijfAlles('Vast', vast);
      },
      parkeer_weg: () => verwijderRijen('Parkeer', r => r.id === d.id),
      restje_zet: () => restjeZet(d, persoon),
      naar_vriezer: () => naarVriezer(d, persoon)
    };
    if (!acties[actie]) throw new Error('Onbekende actie.');
    // Komt hetzelfde verzoek twee keer binnen (opnieuw verstuurd na wegvallende wifi)? Dan maar één keer uitvoeren.
    const rid = String(d.rid || '').slice(0, 40);
    const cache = rid ? CacheService.getScriptCache() : null;
    if (cache && cache.get('rid_' + rid)) return json({ success: true, dubbel: true });
    const uit = metSlot(acties[actie]);
    if (cache) cache.put('rid_' + rid, '1', 21600);
    return json(Object.assign({ success: true }, uit || {}));
  } catch (err) {
    console.error(err);
    try { foutBewaren(e, err); } catch (x) {}
    return json({ success: false, error: err.message });
  }
}


// ---------- Recepten ----------

function receptOpslaan(r, persoon, basisVersie) {
  const titel = String(r.titel || '').trim();
  if (!titel) throw new Error('Een recept heeft een titel nodig.');
  if (!Array.isArray(r.ingredienten) || !r.ingredienten.length) throw new Error('Minstens één ingrediënt.');
  if (!Array.isArray(r.stappen) || !r.stappen.length) throw new Error('Minstens één stap.');
  const id = /^r[a-z0-9]{6,24}$/.test(String(r.id || '')) ? String(r.id) : nieuwId('r');
  const recepten = lees('Recepten');
  const bestaand = recepten.find(x => x.id === id);
  const nu = nuTekst();
  let versie = 1;
  if (bestaand) {
    const huidig = Number(bestaand.versie) || 1;
    if (String(basisVersie) !== String(huidig)) {
      throw new Error('Conflict: dit recept is intussen aangepast (versie ' + huidig + ').');
    }
    bewaarInGeschiedenis(id, bestaand, persoon);
    versie = huidig + 1;
  }
  const rij = {
    id: id, titel: titel,
    personen: String(Math.max(1, Math.min(20, Number(r.personen) || 2))),
    tijd: String(Math.max(0, Number(r.tijd) || 0)),
    tags: String(r.tags || ''), bron: String(r.bron || ''), letop: String(r.letop || ''),
    toegevoegdDoor: bestaand ? bestaand.toegevoegdDoor : persoon,
    toegevoegdOp: bestaand ? bestaand.toegevoegdOp : nu,
    versie: String(versie), gewijzigdOp: nu, gewijzigdDoor: persoon,
    // Gekoppelde erbij-recepten blijven staan als de app ze niet meestuurt.
    erbij: r.erbij !== undefined ? erbijLijst(r.erbij, false) : (bestaand ? bestaand.erbij : '')
  };
  if (bestaand) werkBij('Recepten', x => x.id === id, rij);
  else voegToe('Recepten', [rij]);
  vervangDelen(id, r.ingredienten, r.stappen);
  return { id: id, versie: versie };
}

function vervangDelen(id, ingredienten, stappen) {
  const ingr = ingredienten.map((i, n) => ({
    receptId: id, volgorde: String(n + 1), groep: String(i.groep || ''),
    hoeveelheid: i.hoeveelheid === '' || i.hoeveelheid === null || i.hoeveelheid === undefined ? '' : String(Number(i.hoeveelheid) || 0),
    eenheid: String(i.eenheid || ''), naam: String(i.naam || '').trim(), notitie: String(i.notitie || ''),
    schalen: i.schalen === 'nee' ? 'nee' : 'ja', productId: String(i.productId || ''),
    afdeling: String(i.afdeling || ''), winkel: String(i.winkel || '')
  })).filter(i => i.naam);
  const st = stappen.map((s, n) => ({
    receptId: id, nr: String(n + 1), tekst: String(s.tekst || '').trim(),
    timer: s.timer ? String(Number(s.timer) || '') : '', letop: String(s.letop || ''),
    timerNaam: s.timer ? String(s.timerNaam || '').trim().slice(0, 40) : ''
  })).filter(s => s.tekst);
  schrijfAlles('Ingredienten', lees('Ingredienten').filter(i => i.receptId !== id).concat(ingr));
  schrijfAlles('Stappen', lees('Stappen').filter(s => s.receptId !== id).concat(st));
}

function bewaarInGeschiedenis(id, recept, persoon) {
  const oud = {
    recept: recept,
    ingredienten: lees('Ingredienten').filter(i => i.receptId === id),
    stappen: lees('Stappen').filter(s => s.receptId === id)
  };
  voegToe('Geschiedenis', [{ receptId: id, versie: String(recept.versie || 1), gewijzigdDoor: persoon, datum: nuTekst(), oud: JSON.stringify(oud) }]);
}

function receptTerugzetten(id, versie, persoon) {
  const g = lees('Geschiedenis').find(x => x.receptId === id && Number(x.versie) === versie);
  if (!g) throw new Error('Deze versie bestaat niet.');
  const oud = JSON.parse(g.oud);
  const huidig = lees('Recepten').find(x => x.id === id);
  const r = Object.assign({}, oud.recept, { id: id, ingredienten: oud.ingredienten, stappen: oud.stappen });
  return receptOpslaan(r, persoon, huidig ? huidig.versie : '');
}


// Verwijderen: het recept gaat (volledig) naar Geschiedenis, zodat het terug kan.
function receptWeg(id, persoon) {
  const r = lees('Recepten').find(x => x.id === id);
  if (!r) throw new Error('Dit recept bestaat niet.');
  const oud = { recept: r, ingredienten: lees('Ingredienten').filter(i => i.receptId === id), stappen: lees('Stappen').filter(s => s.receptId === id) };
  voegToe('Geschiedenis', [{ receptId: id, versie: 'verwijderd', gewijzigdDoor: persoon, datum: nuTekst(), oud: JSON.stringify(oud) }]);
  schrijfAlles('Recepten', lees('Recepten').filter(x => x.id !== id).map(x => {
    if (x.erbij) x.erbij = x.erbij.split(',').filter(y => y !== id).join(',');
    return x;
  }));
  schrijfAlles('Ingredienten', lees('Ingredienten').filter(i => i.receptId !== id));
  schrijfAlles('Stappen', lees('Stappen').filter(s => s.receptId !== id));
  // Nog niet gekookte planningen met dit recept vervallen; als 'erbij' verdwijnt het.
  schrijfAlles('Weekmenu', lees('Weekmenu').filter(w => !(w.receptId === id && !w.gekookt)).map(w => {
    if (w.erbij && w.erbij !== '-') w.erbij = w.erbij.split(',').filter(y => y !== id).join(',');
    return w;
  }));
  return {};
}

function receptHerstel(id, persoon) {
  if (lees('Recepten').some(x => x.id === id)) return {};
  const g = lees('Geschiedenis').filter(x => x.receptId === id && x.versie === 'verwijderd').pop();
  if (!g) throw new Error('Niets om terug te zetten.');
  const oud = JSON.parse(g.oud);
  voegToe('Recepten', [oud.recept]);
  voegToe('Ingredienten', oud.ingredienten);
  voegToe('Stappen', oud.stappen);
  return {};
}

// ---------- Weekmenu ----------

function weekmenuZet(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.datum || ''))) throw new Error('Ongeldige datum.');
  const rij = {
    id: /^w[a-z0-9]{6,24}$/.test(String(d.id || '')) ? d.id : nieuwId('w'),
    datum: d.datum, receptId: String(d.receptId || ''),
    kok: ['Sanne', 'Ramon', 'Samen'].includes(d.kok) ? d.kok : '',
    personen: String(Math.max(1, Math.min(24, Number(d.personen) || 2))),
    gekookt: '', opLijst: '',
    erbij: d.erbij !== undefined ? erbijLijst(d.erbij, true) : '',
    // Mealprep: zoveel porties extra (voor de vriezer) zitten al in 'personen'.
    mealprep: Number(d.mealprep) > 0 ? String(Math.min(18, Math.round(Number(d.mealprep)))) : '',
    // Uit de vriezer: het product (restje) waar dit van komt; dan hoeft er niets gekookt of gekocht te worden.
    bron: /^vriezer:p[a-z0-9]{3,30}$/.test(String(d.bron || '')) ? String(d.bron) : ''
  };
  // Eén gerecht per dag: een bestaande planning op die dag wordt vervangen.
  const rest = lees('Weekmenu').filter(w => w.datum !== rij.datum && w.id !== rij.id);
  schrijfAlles('Weekmenu', rest.concat([rij]));
  return { id: rij.id };
}

// Recepten verschuiven of ruilen (alle verplaatsingen tegelijk). Het recept verhuist met personen en
// erbij; de kok blijft bij de dag. Een dag die leeg achterblijft, houdt zijn kok.
function weekmenuSchuif(moves) {
  const alles = lees('Weekmenu');
  const kokOp = {};
  alles.forEach(w => { if (w.kok) kokOp[w.datum] = w.kok; });
  const zetten = [];
  moves.forEach(m => {
    const w = alles.find(x => x.id === m.id && x.receptId);
    if (w && /^\d{4}-\d{2}-\d{2}$/.test(String(m.naar || ''))) zetten.push({ w: w, van: w.datum, naar: String(m.naar) });
  });
  if (!zetten.length) return;
  const ids = zetten.map(z => z.w.id), doelen = zetten.map(z => z.naar);
  const rest = alles.filter(x => ids.indexOf(x.id) !== -1 || doelen.indexOf(x.datum) === -1);
  zetten.forEach(z => { z.w.datum = z.naar; z.w.kok = kokOp[z.naar] || ''; });
  zetten.forEach(z => {
    if (doelen.indexOf(z.van) === -1 && kokOp[z.van]) rest.push({ id: nieuwId('w'), datum: z.van, receptId: '', kok: kokOp[z.van], personen: '2', gekookt: '', opLijst: '', erbij: '' });
  });
  schrijfAlles('Weekmenu', rest);
}

// Alleen de kok van een dag zetten (bijv. via een ingewisselde bon). Het recept blijft staan;
// is er nog niets gepland, dan komt er een dag zonder recept met alleen de kok.
function weekmenuKok(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.datum || ''))) throw new Error('Ongeldige datum.');
  const kok = ['Sanne', 'Ramon', 'Samen'].includes(d.kok) ? d.kok : '';
  const alles = lees('Weekmenu');
  const dag = alles.find(w => w.datum === d.datum);
  if (dag) {
    dag.kok = kok;
    schrijfAlles('Weekmenu', alles);
    return { id: dag.id };
  }
  const rij = { id: nieuwId('w'), datum: d.datum, receptId: '', kok: kok, personen: '2', gekookt: '', opLijst: '', erbij: '' };
  schrijfAlles('Weekmenu', alles.concat([rij]));
  return { id: rij.id };
}


// ---------- Boodschappen ----------

function lijstToevoegen(items, persoon) {
  const lijst = lees('Boodschappen');
  const nieuw = [];
  let gewijzigd = false;
  items.forEach(it => {
    const naam = String(it.naam || '').trim();
    if (!naam) return;
    const winkel = it.winkel === 'AH' ? 'AH' : 'Lidl';
    const hoeveelheid = Number(it.hoeveelheid) || 0;
    const eenheid = String(it.eenheid || '');
    const zelfde = b => b.status === 'open' && b.winkel === winkel && b.eenheid === eenheid &&
      (it.productId ? b.productId === it.productId : b.naam.toLowerCase() === naam.toLowerCase());
    const bestaand = lijst.find(zelfde) || nieuw.find(zelfde);
    if (bestaand) {
      bestaand.hoeveelheid = String(rond((Number(bestaand.hoeveelheid) || 0) + hoeveelheid));
      if (it.receptId && bestaand.receptId.split(',').indexOf(it.receptId) === -1) {
        bestaand.receptId = bestaand.receptId ? bestaand.receptId + ',' + it.receptId : it.receptId;
      }
      gewijzigd = true;
      return;
    }
    nieuw.push({
      id: /^b[a-z0-9]{6,30}$/.test(String(it.id || '')) && !lijst.some(b => b.id === it.id) ? String(it.id) : nieuwId('b'), naam: naam, hoeveelheid: hoeveelheid ? String(rond(hoeveelheid)) : '', eenheid: eenheid,
      winkel: winkel, afdeling: String(it.afdeling || 'Overig'), receptId: String(it.receptId || ''),
      productId: String(it.productId || ''), toegevoegdDoor: persoon || String(it.door || ''),
      toegevoegdOp: String(Date.now()), status: 'open', gekochtDoor: '', gekochtOp: ''
    });
  });
  if (gewijzigd) schrijfAlles('Boodschappen', lijst.concat(nieuw));
  else if (nieuw.length) voegToe('Boodschappen', nieuw);
  return { toegevoegd: nieuw.length };
}

function lijstZet(d, persoon) {
  const w = {};
  if (d.status === 'open' || d.status === 'gekocht' || d.status === 'weg') {
    w.status = d.status;
    w.gekochtDoor = d.status === 'gekocht' ? persoon : '';
    w.gekochtOp = d.status === 'gekocht' ? String(Date.now()) : '';
  }
  if (d.winkel === 'Lidl' || d.winkel === 'AH') w.winkel = d.winkel;
  if (d.hoeveelheid !== undefined && d.hoeveelheid !== '') w.hoeveelheid = String(Number(d.hoeveelheid) || 0);
  if (d.naam !== undefined && String(d.naam).trim()) w.naam = String(d.naam).trim().slice(0, 80);
  werkBij('Boodschappen', b => b.id === d.id, w);
}

// Klaar met boodschappen: het gekochte gaat van de lijst, en wat aangevinkt is gaat de kast in.
function lijstKlaar(winkel, inKast, persoon, koelkast, deltas) {
  deltas = deltas || {};
  const lijst = lees('Boodschappen');
  const producten = lees('Producten');
  const wijzigingen = [];
  koelkast = koelkast || [];
  let nieuwVers = false;
  const gekocht = [];
  lijst.forEach(b => {
    if (b.winkel !== winkel || b.status !== 'gekocht') return;
    b.status = 'weg';
    gekocht.push(b);
    // Vers en zonder vast product: de koelkast in.
    if (!b.productId && koelkast.indexOf(b.id) !== -1) { if (inKoelkast(producten, b, persoon)) nieuwVers = true; return; }
    if (inKast.indexOf(b.id) !== -1 && b.productId) {
      const p = producten.find(x => x.id === b.productId);
      if (!p) return;
      if (p.soort === 'niveau') wijzigingen.push({ productId: p.id, niveau: 'vol' });
      else {
        // De app rekent zelf om (bijv. 2 zakken boerenkool = 1000 g); anders: hoeveelheid als de eenheid klopt.
        const n = Number(deltas[b.id]) > 0 ? Number(deltas[b.id]) : (b.eenheid === p.verpakking || !b.eenheid) ? (Number(b.hoeveelheid) || 1) : 1;
        wijzigingen.push({ productId: p.id, delta: n });
      }
    }
  });
  schrijfAlles('Boodschappen', lijst);
  if (nieuwVers) schrijfAlles('Producten', producten);
  vastGekocht(gekocht);
  if (wijzigingen.length) voorraadWijzig(wijzigingen, 'gekocht', persoon);
  const props = PropertiesService.getScriptProperties();
  try {
    const o = JSON.parse(props.getProperty('ONDERWEG') || 'null');
    if (o && o.winkel === winkel) props.deleteProperty('ONDERWEG');
  } catch (e) {}
  return { inKast: wijzigingen.length };
}

function onderwegZet(winkel, persoon) {
  const props = PropertiesService.getScriptProperties();
  if (!winkel) { props.deleteProperty('ONDERWEG'); return {}; }
  if (winkel !== 'Lidl' && winkel !== 'AH') throw new Error('Onbekende winkel.');
  props.setProperty('ONDERWEG', JSON.stringify({ persoon: persoon, winkel: winkel, sinds: Date.now() }));
  return {};
}


// ---------- Voorraad ----------

// wijzigingen: [{productId, delta}] of [{productId, aantal}] (tellen) of [{productId, niveau}]
// Bij tellen en checken telt ook een bevestiging ("klopt nog") als bekeken.
const GETELD_REDENEN = ['geteld', 'check', 'controlerondje'];
// Wanneer was de laatste ronde bij een winkel? (laatste keer dat er iets in de kar ging)
function laatsteWinkelRonde(lijst, winkel) {
  let m = 0;
  lijst.forEach(b => { if (b.winkel === winkel && b.gekochtOp) { const t = Number(b.gekochtOp) || 0; if (t > m) m = t; } });
  return m;
}
// Wat koop je vaak bij een winkel? Voor de snelknopjes onder de lijst.
function vaakGekocht(lijst, winkel) {
  const tel = {};
  lijst.forEach(b => {
    if (b.winkel !== winkel || !b.gekochtOp) return;
    const naam = String(b.naam || '').trim();
    const k = naam.toLowerCase().replace(/\s*\(.*\)\s*$/, '');
    if (!k) return;
    const x = tel[k] = tel[k] || { naam: naam.replace(/\s*\(.*\)\s*$/, ''), productId: '', afdeling: '', n: 0, laatst: 0 };
    x.n++; const t = Number(b.gekochtOp) || 0;
    if (t >= x.laatst) { x.laatst = t; x.productId = b.productId || x.productId; x.afdeling = b.afdeling || x.afdeling; }
  });
  return Object.keys(tel).map(k => tel[k]).sort((a, b) => b.n - a.n || b.laatst - a.laatst).slice(0, 16)
    .map(x => ({ naam: x.naam, productId: x.productId, afdeling: x.afdeling, n: x.n }));
}

function voorraadWijzig(wijzigingen, reden, persoon) {
  const producten = lees('Producten');
  const log = [];
  wijzigingen.forEach(w => {
    const p = producten.find(x => x.id === w.productId);
    if (!p) return;
    if (w.houdbaarTot !== undefined && /^(\d{4}-\d{2}-\d{2})?$/.test(String(w.houdbaarTot))) p.houdbaarTot = String(w.houdbaarTot);
    if (p.soort === 'niveau') {
      if (NIVEAUS.indexOf(w.niveau) === -1 || w.niveau === p.niveau) return;
      log.push({ datum: nuTekst(), persoon: persoon, productId: p.id, product: p.naam, wijziging: p.niveau + ' → ' + w.niveau, reden: reden, nieuw: w.niveau });
      p.niveau = w.niveau;
    } else {
      const oud = Number(p.aantal) || 0;
      let nieuw = w.aantal !== undefined ? Number(w.aantal) : oud + Number(w.delta || 0);
      if (!isFinite(nieuw)) return;
      nieuw = Math.max(0, Math.min(99999, Math.round(nieuw)));
      if (nieuw === oud) return;
      log.push({ datum: nuTekst(), persoon: persoon, productId: p.id, product: p.naam, wijziging: String(nieuw - oud), reden: reden, nieuw: String(nieuw) });
      p.aantal = String(nieuw);
    }
    if (GETELD_REDENEN.indexOf(reden) !== -1) p.laatstGeteld = nuTekst();
  });
  if (GETELD_REDENEN.indexOf(reden) !== -1) {
    // Ook ongewijzigde producten zijn nu geteld.
    wijzigingen.forEach(w => { const p = producten.find(x => x.id === w.productId); if (p) p.laatstGeteld = nuTekst(); });
  }
  // Wat in de koelkast op is, verdwijnt (verse dingen hebben geen minimum).
  const over = producten.filter(p => !((p.plek === 'koelkast' || p.plek === 'vriezer') && p.soort !== 'niveau' && !(Number(p.aantal) > 0) && !(Number(p.minimum) > 0)));
  schrijfAlles('Producten', over);
  if (log.length) voegToe('Voorraadlog', log);
  aanvullen(over);
  return { gewijzigd: log.length };
}

// Onder het minimum (of bijna op)? Dan komt het op de lijst van de vaste winkel, als het er nog niet op staat.
function aanvullen(producten) {
  producten = producten || lees('Producten');
  const lijst = lees('Boodschappen');
  const items = [];
  let opgeruimd = false;
  producten.forEach(p => {
    let tekort = 0;
    // Kruiden, sauzen, kaas en andere 'niveau'-dingen nooit vanzelf aanvullen: die komen alleen
    // op de lijst als een gepland gerecht ze nodig heeft en ze op zijn (dat regelt de app bij de weeklijst).
    if (p.soort === 'niveau') tekort = 0;
    else {
      const min = Number(p.minimum) || 0;
      const aantal = Number(p.aantal) || 0;
      tekort = min > 0 && aantal < min ? min - aantal : 0;
    }
    // Automatisch toegevoegd, maar intussen weer genoeg in de kast? Dan van de lijst.
    if (!tekort) {
      lijst.forEach(b => {
        if (b.productId === p.id && b.status === 'open' && b.toegevoegdDoor === 'Voorraad') { b.status = 'weg'; opgeruimd = true; }
      });
      return;
    }
    const staatErOp = lijst.some(b => b.productId === p.id && (b.status === 'open' || b.status === 'gekocht'));
    if (staatErOp) return;
    if (tekort > 0) items.push({ naam: p.naam, hoeveelheid: tekort, eenheid: p.verpakking, winkel: p.winkel, afdeling: p.afdeling, productId: p.id, door: 'Voorraad' });
  });
  if (opgeruimd) schrijfAlles('Boodschappen', lijst);
  if (items.length) lijstToevoegen(items, '');
}

function productOpslaan(p, persoon) {
  const naam = String(p.naam || '').trim();
  if (!naam) throw new Error('Een product heeft een naam nodig.');
  const producten = lees('Producten');
  if (!p.id && producten.some(x => x.naam.toLowerCase() === naam.toLowerCase())) throw new Error('Dit product bestaat al.');
  const rij = {
    id: /^p[a-z0-9]{6,24}$/.test(String(p.id || '')) ? p.id : nieuwId('p'),
    naam: naam, synoniemen: String(p.synoniemen || ''),
    soort: p.soort === 'niveau' ? 'niveau' : p.soort === 'restje' ? 'restje' : 'telbaar',
    verpakking: String(p.verpakking || 'stuk'), inhoud: p.inhoud ? String(Number(p.inhoud) || '') : '',
    eenheid: ['g', 'ml', 'st'].includes(p.eenheid) ? p.eenheid : '',
    winkel: p.winkel === 'AH' ? 'AH' : 'Lidl', afdeling: String(p.afdeling || 'Overig'),
    minimum: String(Math.max(0, Number(p.minimum) || 0)),
    aantal: String(Math.max(0, Math.round(Number(p.aantal) || 0))),
    niveau: NIVEAUS.indexOf(p.niveau) !== -1 ? p.niveau : (p.soort === 'niveau' ? 'vol' : ''),
    laatstGeteld: nuTekst(),
    plek: ['kast', 'koelkast', 'vriezer'].includes(p.plek) ? p.plek : '',
    houdbaarTot: /^\d{4}-\d{2}-\d{2}$/.test(String(p.houdbaarTot || '')) ? String(p.houdbaarTot) : ''
  };
  const bestaand = producten.find(x => x.id === rij.id);
  if (bestaand) {
    delete rij.aantal; delete rij.niveau; delete rij.laatstGeteld; // voorraad gaat via voorraadWijzig
    if (p.plek === undefined) delete rij.plek;
    if (p.houdbaarTot === undefined) delete rij.houdbaarTot;
    Object.assign(bestaand, rij);
  } else {
    producten.push(rij);
    voegToe('Voorraadlog', [{ datum: nuTekst(), persoon: persoon, productId: rij.id, product: rij.naam, wijziging: 'nieuw: ' + (rij.soort === 'niveau' ? rij.niveau : rij.aantal), reden: 'nieuw product', nieuw: rij.soort === 'niveau' ? rij.niveau : rij.aantal }]);
  }
  schrijfAlles('Producten', producten);
  aanvullen(producten);
  return { id: rij.id };
}


// ---------- Koelkast ----------

// Hoe lang blijft iets ongeveer goed? (dagen) Liever iets te kort dan te lang.
function houdbaarDagen(naam, afdeling) {
  const n = String(naam || '').toLowerCase();
  if (/gehakt|kip|vis|zalm|garnal|tonijn|kabeljauw/.test(n)) return 2;
  if (/koriander|peterselie|basilicum|dille|munt|bieslook|lente-?ui|bosui|sla|rucola|taug|spinazie|kruiden/.test(n)) return 4;
  if (/citroen|limoen|wortel|kool|ui\b|uien|knolselderij|biet|appel/.test(n)) return 14;
  if (afdeling === 'Vlees & vis') return 4;
  if (afdeling === 'Kaas') return 21;
  if (afdeling === 'Zuivel & eieren') return /ei\b|eieren/.test(n) ? 21 : 10;
  if (afdeling === 'Brood') return 4;
  return 7;
}
function datumPlus(dagen) {
  const d = new Date(); d.setDate(d.getDate() + dagen);
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}
// Eén gekocht ding de koelkast in: bij hetzelfde product optellen, anders een nieuw product.
function inKoelkast(producten, b, persoon) {
  const naam = String(b.naam || '').trim();
  if (!naam) return false;
  const laag = naam.toLowerCase();
  const eenheid = String(b.eenheid || 'st');
  const h = Number(b.hoeveelheid) || 1;
  const tot = datumPlus(houdbaarDagen(naam, b.afdeling));
  const p = producten.find(x => x.plek === 'koelkast' && (x.naam.toLowerCase() === laag ||
    String(x.synoniemen || '').toLowerCase().split(',').map(y => y.trim()).indexOf(laag) !== -1));
  if (p) {
    p.aantal = String(Math.round((p.verpakking === eenheid ? Number(p.aantal) || 0 : 0) + h));
    p.verpakking = eenheid; p.houdbaarTot = tot;
  } else {
    producten.push({
      id: nieuwId('p'), naam: naam.charAt(0).toUpperCase() + naam.slice(1), synoniemen: laag, soort: 'telbaar',
      verpakking: eenheid, inhoud: '', eenheid: '', winkel: b.winkel === 'AH' ? 'AH' : 'Lidl',
      afdeling: String(b.afdeling || 'Groente & fruit'), minimum: '0', aantal: String(Math.round(h)), niveau: '',
      laatstGeteld: nuTekst(), plek: 'koelkast', houdbaarTot: tot
    });
  }
  voegToe('Voorraadlog', [{ datum: nuTekst(), persoon: persoon, productId: p ? p.id : '', product: naam, wijziging: '+' + h + ' ' + eenheid, reden: 'gekocht (koelkast)', nieuw: '' }]);
  return true;
}


// ---------- Parkeerplaats, restjes en vriezer ----------

// Parkeerplaats: recepten die nog een dag moeten krijgen.
function parkeerZet(d) {
  const receptId = String(d.receptId || '');
  if (!receptId) throw new Error('Geen recept.');
  const rijen = lees('Parkeer').filter(r => r.receptId !== receptId);
  rijen.push({ id: /^k[a-z0-9]{6,24}$/.test(String(d.id || '')) ? d.id : nieuwId('k'), receptId: receptId, op: nuTekst() });
  schrijfAlles('Parkeer', rijen.slice(-30));
}

// Gekookt eten dat over is: als porties in de koelkast (3 dagen) of de vriezer (3 maanden).
function restjeZet(d, persoon) {
  const plek = d.plek === 'vriezer' ? 'vriezer' : 'koelkast';
  const n = Math.max(1, Math.min(40, Math.round(Number(d.aantal) || 1)));
  const naam = String(d.naam || '').trim().slice(0, 80);
  if (!naam) throw new Error('Geen naam.');
  const receptId = String(d.receptId || '');
  const producten = lees('Producten');
  const tot = datumPlus(plek === 'vriezer' ? 90 : 3);
  let p = producten.find(x => x.plek === plek && x.soort === 'restje' && x.synoniemen === receptId && receptId);
  if (p) { p.aantal = String((Number(p.aantal) || 0) + n); p.houdbaarTot = tot; }
  else {
    p = { id: nieuwId('p'), naam: naam, synoniemen: receptId, soort: 'restje', verpakking: 'portie', inhoud: '', eenheid: '',
      winkel: '', afdeling: '', minimum: '0', aantal: String(n), niveau: '', laatstGeteld: nuTekst(), plek: plek, houdbaarTot: tot };
    producten.push(p);
  }
  schrijfAlles('Producten', producten);
  voegToe('Voorraadlog', [{ datum: nuTekst(), persoon: persoon, productId: p.id, product: naam, wijziging: '+' + n + ' portie', reden: 'restje (' + plek + ')', nieuw: p.aantal }]);
  return { id: p.id };
}

// De rest van een vers product (bijv. 500 g van een kilo gehakt) gaat de vriezer in.
function naarVriezer(d, persoon) {
  const producten = lees('Producten');
  const bron = producten.find(x => x.id === d.productId);
  const naam = String(d.naam || (bron ? bron.naam + ' (rest)' : '')).trim().slice(0, 80);
  if (!naam) throw new Error('Niet gevonden.');
  if (bron && bron.soort !== 'niveau' && d.uit === 'ja') bron.aantal = String(Math.max(0, (Number(bron.aantal) || 0) - 1));
  const p = { id: nieuwId('p'), naam: naam, synoniemen: bron ? String(bron.synoniemen || bron.naam).toLowerCase() : naam.toLowerCase(), soort: 'telbaar',
    verpakking: String(d.verpakking || 'zakje'), inhoud: '', eenheid: '', winkel: bron ? bron.winkel : '', afdeling: bron ? bron.afdeling : '',
    minimum: '0', aantal: '1', niveau: '', laatstGeteld: nuTekst(), plek: 'vriezer', houdbaarTot: datumPlus(90) };
  producten.push(p);
  const over = producten.filter(x => !(x.plek === 'koelkast' && x.soort !== 'niveau' && !(Number(x.aantal) > 0) && !(Number(x.minimum) > 0)));
  schrijfAlles('Producten', over);
  voegToe('Voorraadlog', [{ datum: nuTekst(), persoon: persoon, productId: p.id, product: naam, wijziging: '+1', reden: 'naar de vriezer', nieuw: '1' }]);
  return { id: p.id };
}


// ---------- Cijfers ----------

function cijferGeven(d, persoon) {
  if (!persoon) throw new Error('Kies Sanne of Ramon.');
  const c = Math.round(Number(d.cijfer));
  if (!(c >= 1 && c <= 10)) throw new Error('Een cijfer is 1 t/m 10.');
  const id = String(d.receptId || '');
  const nu = nuTekst(), dag = nu.slice(0, 10);
  const rij = { receptId: id, persoon: persoon, cijfer: String(c), datum: nu, samen: d.samen === 'ja' ? 'ja' : '' };
  // Eén stem per persoon per recept per dag: opnieuw stemmen vervangt de stem van vandaag.
  const rijen = lees('Cijfers');
  const zelfde = r => r.receptId === id && r.persoon === persoon && String(r.datum).slice(0, 10) === dag;
  if (rijen.some(zelfde)) schrijfAlles('Cijfers', rijen.filter(r => !zelfde(r)).concat([rij]));
  else voegToe('Cijfers', [rij]);
}

// ---------- Weekboodschappen: vaste basis en dagen ----------

// Hoe ziet een dag eruit? Koken (standaard, geen rij), eten mee (mee), uit eten (uit) of niet thuis (weg).
function dagZet(d) {
  const datum = String(d.datum || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) throw new Error('Ongeldige datum.');
  const status = ['mee', 'uit', 'weg'].indexOf(d.status) !== -1 ? d.status : '';
  const grens = Utilities.formatDate(new Date(Date.now() - 14 * 864e5), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const rijen = lees('Dagen').filter(r => r.datum !== datum && r.datum >= grens);
  if (status) rijen.push({ datum: datum, status: status });
  schrijfAlles('Dagen', rijen);
}

// Vaste boodschappen: toevoegen, aanpassen of (weg = 'ja') verwijderen.
function vastZet(v, weg) {
  const rijen = lees('Vast');
  const id = /^v[a-z0-9]{6,24}$/.test(String(v.id || '')) ? String(v.id) : nieuwId('v');
  const i = rijen.findIndex(r => r.id === id);
  if (weg) { if (i !== -1) { rijen.splice(i, 1); schrijfAlles('Vast', rijen); } return { id: id }; }
  const naam = String(v.naam || '').trim();
  if (!naam) throw new Error('Geef het een naam.');
  const oud = i !== -1 ? rijen[i] : { laatstGekocht: '', check: '', gecheckt: '' };
  const rij = Object.assign({}, oud, {
    id: id, naam: naam, synoniemen: String(v.synoniemen || ''),
    hoeveelheid: String(Math.max(0, Number(v.hoeveelheid) || 1)), eenheid: String(v.eenheid || ''),
    winkel: v.winkel === 'AH' ? 'AH' : 'Lidl', afdeling: String(v.afdeling || 'Overig'), productId: String(v.productId || ''),
    schaal: v.schaal === 'dag' ? 'dag' : 'week', elkeWeken: String(Math.max(1, Math.round(Number(v.elkeWeken) || 1))),
    plek: String(v.plek || ''), dekt: v.dekt === 'ja' ? 'ja' : '', actief: v.actief === 'nee' ? 'nee' : 'ja'
  });
  if (i !== -1) rijen[i] = rij; else rijen.push(rij);
  schrijfAlles('Vast', rijen);
  return { id: id };
}

// Controlerondje: "nodig" of "genoeg" geldt een paar dagen, tot de volgende boodschappen.
function vastCheck(d) {
  const check = d.status === 'nodig' || d.status === 'genoeg' ? d.status : '';
  werkBij('Vast', r => r.id === d.id, { check: check, gecheckt: check ? nuTekst() : '' });
}

// Na "Klaar met de winkel": wat gekocht is, krijgt een nieuwe 'laatst gekocht' (zo leert de app het ritme).
function vastGekocht(gekocht) {
  if (!gekocht.length) return;
  const vast = lees('Vast');
  const norm = t => String(t || '').toLowerCase().trim();
  let gewijzigd = false;
  vast.forEach(v => {
    const namen = [v.naam].concat(String(v.synoniemen || '').split(',')).map(norm).filter(Boolean);
    if (gekocht.some(b => (v.productId && b.productId === v.productId) || namen.indexOf(norm(b.naam)) !== -1)) {
      v.laatstGekocht = nuTekst(); v.check = ''; v.gecheckt = ''; gewijzigd = true;
    }
  });
  if (gewijzigd) schrijfAlles('Vast', vast);
}

// "Liever niet meer": het recept krijgt de tag liever-niet (of verliest hem weer), zonder nieuwe versie.
function lieverNiet(id, aan) {
  const rijen = lees('Recepten');
  const r = rijen.find(x => x.id === id);
  if (!r) throw new Error('Recept niet gevonden.');
  const tags = String(r.tags || '').split(',').map(t => t.trim()).filter(t => t && t.toLowerCase() !== 'liever-niet');
  if (aan) tags.push('liever-niet');
  r.tags = tags.join(', ');
  schrijfAlles('Recepten', rijen);
}


// ---------- Installeren (één keer uitvoeren) ----------

function installeer() {
  Object.keys(TABELLEN).forEach(blad);
  if (lees('Producten').length || lees('Recepten').length) {
    Logger.log('Er staan al gegevens in: installeer() heeft niets toegevoegd.');
    return;
  }
  const P = (naam, soort, verpakking, inhoud, eenheid, winkel, afdeling, minimum, aantal, synoniemen) =>
    ({ id: 'p' + (naam.toLowerCase().replace(/[^a-z]/g, '').slice(0, 14) + '000000').slice(0, Math.max(6, Math.min(14, naam.replace(/[^a-z]/gi, '').length))), naam, synoniemen: synoniemen || '', soort, verpakking, inhoud: inhoud ? String(inhoud) : '', eenheid, winkel, afdeling, minimum: String(minimum), aantal: soort === 'niveau' ? '' : String(aantal), niveau: soort === 'niveau' ? aantal : '', laatstGeteld: nuTekst() });
  const producten = [
    P('Havermelk', 'telbaar', 'pak', 1000, 'ml', 'Lidl', 'Plantaardig', 2, 4, 'haverdrink'),
    P('Amandelmelk', 'telbaar', 'pak', 1000, 'ml', 'Lidl', 'Plantaardig', 1, 1, 'amandeldrink'),
    P('Amandelen (ongebrand)', 'telbaar', 'zak', 200, 'g', 'Lidl', 'Noten & zaden', 1, 1, 'amandelen'),
    P('Tomatenpuree', 'telbaar', 'blikje', 70, 'g', 'Lidl', 'Conserven', 1, 2),
    P('Balsamico glaze', 'telbaar', 'fles', 250, 'ml', 'AH', 'Sauzen & kruiden', 0, 1, 'balsamicoglaze'),
    P('Tomaten in blik', 'telbaar', 'blik', 400, 'g', 'Lidl', 'Conserven', 4, 10, 'bliktomaat,tomatenblokjes,gepelde tomaten'),
    P('Currypasta', 'telbaar', 'pot', 110, 'g', 'AH', 'Wereldkeuken', 1, 1, 'rode currypasta'),
    P('Pils', 'telbaar', 'flesje', 300, 'ml', 'Lidl', 'Dranken', 0, 4, 'bier'),
    P('Augurken', 'telbaar', 'pot', 0, '', 'Lidl', 'Conserven', 0, 1, 'augurk'),
    P('Kokosmelk', 'telbaar', 'blik', 400, 'ml', 'Lidl', 'Wereldkeuken', 1, 0, 'cocosmelk'),
    P('Koffie', 'telbaar', 'pak', 500, 'g', 'Lidl', 'Koffie & thee', 1, 1),
    P('Basmatirijst', 'telbaar', 'zak', 1000, 'g', 'Lidl', 'Pasta & rijst', 1, 0, 'basmati,rijst'),
    P('Olijfolie', 'niveau', 'fles', 0, '', 'Lidl', 'Sauzen & kruiden', 0, 'vol', 'olie'),
    P('Zout', 'niveau', 'pak', 0, '', 'Lidl', 'Sauzen & kruiden', 0, 'vol', 'zeezout'),
    P('Zwarte peper', 'niveau', 'molen', 0, '', 'Lidl', 'Sauzen & kruiden', 0, 'vol', 'peper')
  ];
  schrijfAlles('Producten', producten);
  const pid = naam => producten.find(p => p.naam === naam).id;
  voorbeeldRecepten(pid).forEach(r => receptOpslaan(r, '', ''));
  aanvullen();
  Logger.log('Klaar: tabbladen, ' + producten.length + ' producten en 4 proefrecepten aangemaakt.');
}

function voorbeeldRecepten(pid) {
  const I = (hoeveelheid, eenheid, naam, extra) => Object.assign({ hoeveelheid: hoeveelheid, eenheid: eenheid, naam: naam, schalen: 'ja' }, extra || {});
  const G = 'Groente & fruit';
  return [
    {
      titel: 'Rode curry met kikkererwten', personen: 2, tijd: 35, tags: 'vega, curry, wereldkeuken',
      letop: 'Laat de kokosmelk zachtjes pruttelen en niet hard koken: dan kan hij schiften (korrelig worden). Currypasta brandt snel aan: blijf roeren.',
      ingredienten: [
        I(1, 'el', 'olijfolie', { productId: pid('Olijfolie'), afdeling: 'Sauzen & kruiden' }),
        I(2, 'el', 'rode currypasta', { productId: pid('Currypasta'), afdeling: 'Wereldkeuken' }),
        I(1, 'st', 'ui', { afdeling: G, notitie: 'gesnipperd' }),
        I(2, 'teen', 'knoflook', { afdeling: G, notitie: 'fijngehakt' }),
        I(400, 'ml', 'kokosmelk', { productId: pid('Kokosmelk'), afdeling: 'Wereldkeuken' }),
        I(1, 'blik', 'kikkererwten', { afdeling: 'Conserven', notitie: 'uitgelekt' }),
        I(200, 'g', 'spinazie', { afdeling: G }),
        I(1, 'st', 'limoen', { afdeling: G }),
        I(150, 'g', 'basmatirijst', { productId: pid('Basmatirijst'), afdeling: 'Pasta & rijst' })
      ],
      stappen: [
        { tekst: 'Snipper de ui en hak de knoflook fijn. Laat de kikkererwten uitlekken.' },
        { tekst: 'Kook de basmatirijst volgens de verpakking.', timer: 12 },
        { tekst: 'Verhit de olie in een hapjespan en bak de ui zacht en glazig.', timer: 4 },
        { tekst: 'Voeg de currypasta en knoflook toe en bak al roerend tot het geurt.', timer: 2, letop: 'Blijf roeren: currypasta brandt snel aan en wordt dan bitter.' },
        { tekst: 'Schenk de kokosmelk erbij, voeg de kikkererwten toe en laat zachtjes pruttelen.', timer: 10, letop: 'Zacht laten pruttelen, niet hard koken: anders kan de kokosmelk schiften.' },
        { tekst: 'Roer de spinazie erdoor tot hij geslonken is. Breng op smaak met limoensap en zout. Serveer met de rijst.' }
      ]
    },
    {
      titel: 'Tomatensoep met basilicum', personen: 4, tijd: 40, tags: 'vega, soep',
      letop: 'Hete soep pureren: vul een blender hooguit half en laat het dopje los, anders spuit hij eruit. Een staafmixer is veiliger.',
      ingredienten: [
        I(1, 'el', 'olijfolie', { productId: pid('Olijfolie'), afdeling: 'Sauzen & kruiden' }),
        I(2, 'st', 'ui', { afdeling: G }),
        I(2, 'teen', 'knoflook', { afdeling: G }),
        I(1, 'el', 'tomatenpuree', { productId: pid('Tomatenpuree'), afdeling: 'Conserven' }),
        I(800, 'g', 'tomaten in blik', { productId: pid('Tomaten in blik'), afdeling: 'Conserven' }),
        I(750, 'ml', 'groentebouillon', { afdeling: 'Sauzen & kruiden', notitie: 'van 1½ blokje' }),
        I(1, 'tl', 'suiker', { afdeling: 'Ontbijt' }),
        I(1, 'bos', 'basilicum', { afdeling: G }),
        I('', 'naar smaak', 'zout en peper', { productId: pid('Zout'), schalen: 'nee', afdeling: 'Sauzen & kruiden' })
      ],
      stappen: [
        { tekst: 'Snipper de uien en hak de knoflook. Fruit ze zacht in de olie.', timer: 5 },
        { tekst: 'Bak de tomatenpuree een minuutje mee.', timer: 1 },
        { tekst: 'Voeg de tomaten, bouillon en suiker toe en laat zachtjes koken.', timer: 20 },
        { tekst: 'Voeg de basilicum toe en pureer de soep glad.', letop: 'Blender hooguit half vullen en dopje los, of gebruik een staafmixer.' },
        { tekst: 'Breng op smaak met zout en peper.' }
      ]
    },
    {
      titel: 'Pasta pomodoro', personen: 2, tijd: 25, tags: 'vega, pasta, snel',
      letop: 'Knoflook op laag vuur: wordt hij bruin, dan wordt de saus bitter.',
      ingredienten: [
        I(200, 'g', 'spaghetti', { afdeling: 'Pasta & rijst' }),
        I(3, 'el', 'olijfolie', { productId: pid('Olijfolie'), afdeling: 'Sauzen & kruiden' }),
        I(2, 'teen', 'knoflook', { afdeling: G, notitie: 'in plakjes' }),
        I(400, 'g', 'tomaten in blik', { productId: pid('Tomaten in blik'), afdeling: 'Conserven' }),
        I(1, 'snufje', 'chilivlokken', { schalen: 'nee', afdeling: 'Sauzen & kruiden' }),
        I(4, 'takje', 'basilicum', { afdeling: G }),
        I(30, 'g', 'Parmezaanse kaas', { afdeling: 'Kaas', notitie: 'of een vegan alternatief' }),
        I('', 'naar smaak', 'zout', { productId: pid('Zout'), schalen: 'nee', afdeling: 'Sauzen & kruiden' })
      ],
      stappen: [
        { tekst: 'Breng ruim water met flink zout aan de kook en kook de spaghetti volgens de verpakking.', timer: 10 },
        { tekst: 'Verwarm de olie zachtjes en bak de knoflook kort.', timer: 2, letop: 'Laag vuur: bruine knoflook maakt de saus bitter. Liever iets te vroeg de tomaten erbij.' },
        { tekst: 'Voeg de tomaten en chilivlokken toe, plet de tomaten en laat inkoken.', timer: 10 },
        { tekst: 'Bewaar een kopje pastawater. Giet de pasta af en meng met de saus en een scheutje pastawater. Basilicum en kaas erover.' }
      ]
    },
    {
      titel: 'Shakshuka', personen: 2, tijd: 30, tags: 'vega, eieren, ontbijt',
      letop: 'Te dunne saus? Dan lopen de eieren weg: eerst goed laten inkoken. Haal de pan van het vuur zodra het eiwit net gestold is, de dooiers garen nog door.',
      ingredienten: [
        I(1, 'el', 'olijfolie', { productId: pid('Olijfolie'), afdeling: 'Sauzen & kruiden' }),
        I(1, 'st', 'ui', { afdeling: G }),
        I(1, 'st', 'rode paprika', { afdeling: G }),
        I(2, 'teen', 'knoflook', { afdeling: G }),
        I(1, 'tl', 'komijn (gemalen)', { afdeling: 'Sauzen & kruiden' }),
        I(1, 'tl', 'paprikapoeder', { afdeling: 'Sauzen & kruiden' }),
        I(400, 'g', 'tomaten in blik', { productId: pid('Tomaten in blik'), afdeling: 'Conserven' }),
        I(4, 'st', 'eieren', { afdeling: 'Zuivel & eieren' }),
        I(2, 'takje', 'peterselie', { afdeling: G }),
        I(1, 'st', 'brood', { afdeling: 'Brood', notitie: 'om te dippen' })
      ],
      stappen: [
        { tekst: 'Snipper de ui, snijd de paprika in reepjes en bak ze zacht in de olie.', timer: 8 },
        { tekst: 'Voeg knoflook, komijn en paprikapoeder toe en bak kort mee.', timer: 1, letop: 'Specerijen kort bakken: ze branden snel.' },
        { tekst: 'Voeg de tomaten toe en laat inkoken tot een dikke saus.', timer: 10, letop: 'Echt laten inkoken: in een dunne saus lopen de eieren weg.' },
        { tekst: 'Maak kuiltjes, breek de eieren erin, deksel erop en laat op laag vuur garen.', timer: 7, letop: 'Van het vuur zodra het eiwit net gestold is: de dooier gaart nog door.' },
        { tekst: 'Strooi de peterselie erover en serveer met brood.' }
      ]
    }
  ];
}


// ---------- Hulpfuncties voor de tabbladen ----------

function ss() { return SpreadsheetApp.getActiveSpreadsheet(); }

const KOPPEN_GECONTROLEERD = {};
function blad(naam) {
  let s = ss().getSheetByName(naam);
  if (!s) {
    s = ss().insertSheet(naam);
    s.getRange(1, 1, 1, TABELLEN[naam].length).setValues([TABELLEN[naam]]).setFontWeight('bold');
    s.setFrozenRows(1);
  } else if (!KOPPEN_GECONTROLEERD[naam]) {
    // Nieuwe kolommen (zoals 'erbij') krijgen vanzelf hun kopje in rij 1.
    const breed = TABELLEN[naam].length;
    const kop = s.getRange(1, 1, 1, breed).getValues()[0];
    if (kop.some((k, i) => String(k) !== TABELLEN[naam][i])) s.getRange(1, 1, 1, breed).setValues([TABELLEN[naam]]).setFontWeight('bold');
  }
  KOPPEN_GECONTROLEERD[naam] = true;
  return s;
}

// Lijst met recept-ID's ("r1,r2"). Bij het weekmenu betekent "-" bewust: vandaag niets erbij.
function erbijLijst(waarde, magLeegTeken) {
  const w = String(waarde || '').trim();
  if (magLeegTeken && w === '-') return '-';
  return w.split(',').map(x => x.trim()).filter(x => /^r[a-z0-9]{6,24}$/.test(x)).slice(0, 6).join(',');
}

function lees(naam) {
  const s = blad(naam);
  const velden = TABELLEN[naam];
  const last = s.getLastRow();
  if (last < 2) return [];
  return s.getRange(2, 1, last - 1, velden.length).getValues()
    .map(rij => { const o = {}; velden.forEach((v, i) => { o[v] = alsTekst(rij[i]); }); return o; })
    .filter(o => Object.keys(o).some(k => o[k] !== ''));
}

function naarRij(naam, o) {
  return TABELLEN[naam].map(v => {
    const w = o[v] === undefined || o[v] === null ? '' : String(o[v]);
    return w.charAt(0) === '=' ? "'" + w : w;
  });
}

function voegToe(naam, objs) {
  if (!objs.length) return;
  const s = blad(naam);
  const r = s.getRange(s.getLastRow() + 1, 1, objs.length, TABELLEN[naam].length);
  r.setNumberFormat('@');
  r.setValues(objs.map(o => naarRij(naam, o)));
}

function schrijfAlles(naam, objs) {
  // Eerst de nieuwe inhoud schrijven en pas daarna de rijen die over zijn leegmaken.
  // Breekt het halverwege af, dan staat er nooit een leeg tabblad.
  const s = blad(naam);
  const breed = TABELLEN[naam].length;
  const last = s.getLastRow();
  if (objs.length) {
    const r = s.getRange(2, 1, objs.length, breed);
    r.setNumberFormat('@');
    r.setValues(objs.map(o => naarRij(naam, o)));
  }
  const over = last - 1 - objs.length;
  if (over > 0) s.getRange(objs.length + 2, 1, over, breed).clearContent();
}

function werkBij(naam, wie, wijzigingen) {
  const rijen = lees(naam);
  const r = rijen.find(wie);
  if (!r) throw new Error('Niet gevonden.');
  Object.assign(r, wijzigingen);
  schrijfAlles(naam, rijen);
}

function verwijderRijen(naam, wie) {
  schrijfAlles(naam, lees(naam).filter(r => !wie(r)));
}

function pick(o, sleutels) {
  const uit = {};
  sleutels.forEach(k => { if (o[k] !== undefined) uit[k] = String(o[k]); });
  return uit;
}

function alsTekst(v) {
  if (v instanceof Date) {
    const uren = v.getHours() + v.getMinutes();
    return Utilities.formatDate(v, Session.getScriptTimeZone(), uren ? 'dd-MM-yyyy HH:mm' : 'yyyy-MM-dd');
  }
  return v === null || v === undefined ? '' : String(v);
}

function nuTekst() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd-MM-yyyy HH:mm'); }
function nieuwId(prefix) { return prefix + Utilities.getUuid().replace(/-/g, '').slice(0, 11); }
function rond(n) { return Math.round(n * 100) / 100; }

// De laatste fouten bij het opslaan, zodat de app kan laten zien dat iets niet is gelukt.
function foutBewaren(e, err) {
  const d = (e && e.parameter) || {};
  const props = PropertiesService.getScriptProperties();
  let lijst = [];
  try { lijst = JSON.parse(props.getProperty('FOUTEN') || '[]'); } catch (x) {}
  lijst.push({ rid: String(d.rid || ''), actie: String(d.action || ''), fout: String(err && err.message || err).slice(0, 200), op: Date.now() });
  props.setProperty('FOUTEN', JSON.stringify(lijst.slice(-15)));
}
function recenteFouten() {
  try {
    const lijst = JSON.parse(PropertiesService.getScriptProperties().getProperty('FOUTEN') || '[]');
    return lijst.filter(f => Date.now() - f.op < 3 * 864e5);
  } catch (x) { return []; }
}

// Eens per week een kopie van alle tabbladen, verborgen in hetzelfde bestand (bak_Recepten enz.).
// Samen met de versiegeschiedenis van Google Sheets is er dan altijd een recente kopie.
function backupAlsNodig() {
  const props = PropertiesService.getScriptProperties();
  const laatst = Number(props.getProperty('BACKUP_OP') || 0);
  if (Date.now() - laatst < 7 * 864e5) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    const bestand = ss();
    Object.keys(TABELLEN).forEach(naam => {
      const bron = bestand.getSheetByName(naam);
      if (!bron) return;
      const oud = bestand.getSheetByName('bak_' + naam);
      if (oud) bestand.deleteSheet(oud);
      const kopie = bron.copyTo(bestand).setName('bak_' + naam);
      kopie.hideSheet();
    });
    props.setProperty('BACKUP_OP', String(Date.now()));
    props.setProperty('BACKUP_DATUM', nuTekst());
  } finally { lock.releaseLock(); }
}

let slotVast = false;
function metSlot(fn) {
  if (slotVast) return fn();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  slotVast = true;
  try { const uit = fn(); SpreadsheetApp.flush(); return uit; }
  finally { slotVast = false; lock.releaseLock(); }
}

function geldigeCode(token) {
  const code = PropertiesService.getScriptProperties().getProperty('SECRET_TOKEN');
  return !!code && String(token || '').trim() === code;
}

function verbindingstest() {
  const code = PropertiesService.getScriptProperties().getProperty('SECRET_TOKEN');
  const namen = ss().getSheets().map(s => s.getName());
  const ontbreekt = Object.keys(TABELLEN).filter(n => namen.indexOf(n) === -1);
  return 'Recepten-script versie ' + VERSIE +
    '\nSpreadsheet: ' + ss().getName() +
    '\nToegangscode: ' + (code ? 'ingesteld' : 'ONTBREEKT (zet SECRET_TOKEN bij de scripteigenschappen)') +
    '\nTabbladen: ' + (ontbreekt.length ? 'ONTBREKEN: ' + ontbreekt.join(', ') + ' (voer installeer() uit)' : 'allemaal aanwezig') +
    (code && !ontbreekt.length ? '\nVERBINDING OK' : '');
}

function tekst(t) { return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.TEXT); }
function json(d) { return ContentService.createTextOutput(JSON.stringify(d)).setMimeType(ContentService.MimeType.JSON); }
function jsonp(cb, d) { return ContentService.createTextOutput(cb + '(' + JSON.stringify(d) + ');').setMimeType(ContentService.MimeType.JAVASCRIPT); }
