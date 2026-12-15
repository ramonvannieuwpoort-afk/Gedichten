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

const VERSIE = '1.30';

// Elk tabblad met zijn kolommen. De kolomnamen in rij 1 zijn precies deze woorden.
const TABELLEN = {
  Recepten: ['id', 'titel', 'personen', 'tijd', 'tags', 'bron', 'letop', 'toegevoegdDoor', 'toegevoegdOp', 'versie', 'gewijzigdOp', 'gewijzigdDoor', 'erbij'],
  Ingredienten: ['receptId', 'volgorde', 'groep', 'hoeveelheid', 'eenheid', 'naam', 'notitie', 'schalen', 'productId', 'afdeling', 'winkel'],
  Stappen: ['receptId', 'nr', 'tekst', 'timer', 'letop', 'timerNaam'],
  Weekmenu: ['id', 'datum', 'receptId', 'kok', 'personen', 'gekookt', 'opLijst', 'erbij', 'mealprep', 'bron'],
  Boodschappen: ['id', 'naam', 'hoeveelheid', 'eenheid', 'winkel', 'afdeling', 'receptId', 'productId', 'toegevoegdDoor', 'toegevoegdOp', 'status', 'gekochtDoor', 'gekochtOp'],
  Producten: ['id', 'naam', 'synoniemen', 'soort', 'verpakking', 'inhoud', 'eenheid', 'winkel', 'afdeling', 'minimum', 'aantal', 'niveau', 'laatstGeteld', 'plek', 'houdbaarTot', 'basis'],
  Voorraadlog: ['datum', 'persoon', 'productId', 'product', 'wijziging', 'reden', 'nieuw'],
  Cijfers: ['receptId', 'persoon', 'cijfer', 'datum', 'samen'],
  Geschiedenis: ['receptId', 'versie', 'gewijzigdDoor', 'datum', 'oud'],
  Vast: ['id', 'naam', 'synoniemen', 'hoeveelheid', 'eenheid', 'winkel', 'afdeling', 'productId', 'schaal', 'elkeWeken', 'plek', 'dekt', 'laatstGekocht', 'check', 'gecheckt', 'actief'],
  Dagen: ['datum', 'status'],
  Parkeer: ['id', 'receptId', 'op'],
  Huisregels: ['regel', 'door', 'op'],
  Claudelog: ['tijd', 'persoon', 'model', 'stop', 'invoerTokens', 'uitvoerTokens', 'vraag', 'antwoord', 'voorstellen'],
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
    if (p.action === 'stand') return jsonp(callback, stand());
    if (p.action === 'alles') {
      const uit = jsonp(callback, alles(p.licht === '1'));
      try { backupAlsNodig(); } catch (x) { console.error(x); }
      return uit;
    }
    if (p.action === 'claude') return jsonp(callback, claudeVraag(p));
    if (p.action === 'claude_antwoord') {
      const c = CacheService.getScriptCache().get('cl_' + String(p.id || '').slice(0, 40));
      return jsonp(callback, c ? Object.assign({ klaar: true }, JSON.parse(c)) : { success: true, klaar: false });
    }
    if (p.action === 'tip') return jsonp(callback, dagTip());
    if (p.action === 'geschiedenis') return jsonp(callback, geschiedenisVan(String(p.id || '')));
    return jsonp(callback, { success: false, error: 'Onbekende actie.' });
  } catch (err) {
    return jsonp(callback, { success: false, error: err.message });
  }
}

// Versietellers: de app vraagt elke paar seconden alleen 'is er iets nieuws?' (een paar bytes)
// en haalt pas iets op als er echt iets veranderd is. Recepten (groot, verandert zelden) hebben een eigen teller.
const STATISCHE_ACTIES = ['recept_opslaan', 'recept_terugzetten', 'recept_weg', 'recept_herstel', 'recept_erbij', 'recept_liever_niet', 'cijfer', 'huisregel_zet'];
function stand() {
  const props = PropertiesService.getScriptProperties();
  return { success: true, rev: Number(props.getProperty('REV') || 0), revStatisch: Number(props.getProperty('REV_STATISCH') || 0) };
}
function verhoogRev(actie) {
  const props = PropertiesService.getScriptProperties();
  props.setProperty('REV', String(Number(props.getProperty('REV') || 0) + 1));
  if (STATISCHE_ACTIES.indexOf(actie) !== -1) props.setProperty('REV_STATISCH', String(Number(props.getProperty('REV_STATISCH') || 0) + 1));
}

function alles(licht) {
  const alleBood = lees('Boodschappen');
  const props = PropertiesService.getScriptProperties();
  let onderweg = null;
  try { onderweg = JSON.parse(props.getProperty('ONDERWEG') || 'null'); } catch (e) {}
  return {
    success: true,
    versie: VERSIE,
    nu: Date.now(),
    rev: Number(props.getProperty('REV') || 0),
    revStatisch: Number(props.getProperty('REV_STATISCH') || 0),
    licht: !!licht,
    recepten: licht ? undefined : lees('Recepten'),
    ingredienten: licht ? undefined : lees('Ingredienten'),
    stappen: licht ? undefined : lees('Stappen'),
    weekmenu: lees('Weekmenu'),
    boodschappen: alleBood.filter(b => b.status !== 'weg'),
    laatsteLidl: laatsteWinkelRonde(alleBood, 'Lidl'),
    vaak: { Lidl: vaakGekocht(alleBood, 'Lidl'), AH: vaakGekocht(alleBood, 'AH') },
    producten: lees('Producten'),
    cijfers: licht ? undefined : lees('Cijfers'),
    vast: lees('Vast'),
    rondjes: (function () { try { return JSON.parse(props.getProperty('RONDJES') || '{}'); } catch (e) { return {}; } })(),
    afdelingGeheugen: (function () { try { return JSON.parse(props.getProperty('AFDELING_GEHEUGEN') || '{}'); } catch (e) { return {}; } })(),
    dagen: lees('Dagen'),
    parkeer: lees('Parkeer'),
    onderweg: onderweg,
    fouten: recenteFouten(),
    backupOp: props.getProperty('BACKUP_DATUM') || '',
    huisregels: huisregels(),
    claude: !!props.getProperty('ANTHROPIC_API_KEY')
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
    if (actie === 'claude_foto') {
      const id = String(d.vraagId || '').slice(0, 40);
      let uit;
      try { uit = claudeVraag(d, String(d.beeld || '')); } catch (x) { uit = { success: false, error: x.message }; }
      if (id) CacheService.getScriptCache().put('cl_' + id, JSON.stringify(uit), 900);
      return json({ success: true });
    }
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
      naar_vriezer: () => naarVriezer(d, persoon),
      claude_sleutel: () => claudeSleutel(String(d.sleutel || '')),
      huisregel_zet: () => huisregelZet(d, persoon),
      bon_bewaren: () => bonBewaren(JSON.parse(d.bon || '{}')),
      rondje_klaar: () => {
        const plek = String(d.plek || '').replace(/[^a-z]/g, '').slice(0, 20);
        if (!plek) throw new Error('Welke plek?');
        const props = PropertiesService.getScriptProperties();
        let r = {};
        try { r = JSON.parse(props.getProperty('RONDJES') || '{}'); } catch (x) { r = {}; }
        r[plek] = { op: String(Date.now()), door: persoon };
        props.setProperty('RONDJES', JSON.stringify(r));
      }
    };
    if (!acties[actie]) throw new Error('Onbekende actie.');
    // Komt hetzelfde verzoek twee keer binnen (opnieuw verstuurd na wegvallende wifi)? Dan maar één keer uitvoeren.
    const rid = String(d.rid || '').slice(0, 40);
    const cache = rid ? CacheService.getScriptCache() : null;
    if (cache && cache.get('rid_' + rid)) return json({ success: true, dubbel: true });
    const uit = metSlot(acties[actie]);
    verhoogRev(actie);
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
  if (d.afdeling !== undefined && String(d.afdeling).trim()) w.afdeling = String(d.afdeling).trim().slice(0, 40);
  werkBij('Boodschappen', b => b.id === d.id, w);
  // Zelf rechtgezette afdeling onthouden, zodat het de volgende keer meteen goed staat.
  if (w.afdeling && d.onthoud === 'ja') {
    const rij = lees('Boodschappen').find(b => b.id === d.id);
    const k = afdelingSleutel(w.naam || (rij && rij.naam) || '');
    if (k) {
      const props = PropertiesService.getScriptProperties();
      let g = {};
      try { g = JSON.parse(props.getProperty('AFDELING_GEHEUGEN') || '{}'); } catch (e) { g = {}; }
      g[k] = w.afdeling;
      props.setProperty('AFDELING_GEHEUGEN', JSON.stringify(g));
    }
  }
}

// Klaar met boodschappen: het gekochte gaat van de lijst, en wat aangevinkt is gaat de kast in.
// Zelfde sleutel als de app: kleine letters, zonder haakjes/leestekens, woorden zonder meervoud.
function afdelingSleutel(t) {
  return String(t || '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-zà-ÿ0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()
    .split(' ').filter(Boolean).map(w => w.replace(/'s$/, '').replace(/(en|s)$/, '').replace(/(.)\1$/, '$1')).join(' ');
}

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
const GETELD_REDENEN = ['geteld', 'check', 'controlerondje', 'rondje'];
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
  return Object.keys(tel).map(k => tel[k]).filter(x => x.n >= 2).sort((a, b) => b.n - a.n || b.laatst - a.laatst).slice(0, 16)
    .map(x => ({ naam: x.naam, productId: x.productId, afdeling: x.afdeling, n: x.n }));
}

function voorraadWijzig(wijzigingen, reden, persoon) {
  const producten = lees('Producten');
  const log = [];
  const geraakt = [];
  wijzigingen.forEach(w => {
    const p = producten.find(x => x.id === w.productId);
    if (!p) return;
    if (geraakt.indexOf(p) === -1) geraakt.push(p);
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
  const isLeegVers = p => (p.plek === 'koelkast' || p.plek === 'vriezer') && p.soort !== 'niveau' && !(Number(p.aantal) > 0) && !(Number(p.minimum) > 0);
  // Alleen als er iets uit de koelkast of vriezer verdwijnt, wordt het hele tabblad opnieuw geschreven.
  if (geraakt.some(isLeegVers)) schrijfAlles('Producten', producten.filter(p => !isLeegVers(p)));
  else werkRijenBij('Producten', geraakt);
  if (log.length) voegToe('Voorraadlog', log);
  return { gewijzigd: log.length };
}

// Onder het minimum (of bijna op)? Dan komt het op de lijst van de vaste winkel, als het er nog niet op staat.
// Vroeger: automatisch aanvullen. In het eenvoudige model komt niets meer vanzelf op de lijst.
function aanvullen() {}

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
    houdbaarTot: /^\d{4}-\d{2}-\d{2}$/.test(String(p.houdbaarTot || '')) ? String(p.houdbaarTot) : '',
    basis: p.basis === 'ja' || p.basis === 'nee' ? p.basis : ''
  };
  const bestaand = producten.find(x => x.id === rij.id);
  if (bestaand) {
    delete rij.aantal; delete rij.niveau; delete rij.laatstGeteld; // voorraad gaat via voorraadWijzig
    if (p.plek === undefined) delete rij.plek;
    if (p.houdbaarTot === undefined) delete rij.houdbaarTot;
    if (p.basis === undefined) delete rij.basis;
    Object.assign(bestaand, rij);
  } else {
    producten.push(rij);
    voegToe('Voorraadlog', [{ datum: nuTekst(), persoon: persoon, productId: rij.id, product: rij.naam, wijziging: 'nieuw: ' + (rij.soort === 'niveau' ? rij.niveau : rij.aantal), reden: 'nieuw product', nieuw: rij.soort === 'niveau' ? rij.niveau : rij.aantal }]);
  }
  if (bestaand) werkRijenBij('Producten', [bestaand]);
  else voegToe('Producten', [rij]);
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

// Eén rij bijwerken: alleen die rij wordt geschreven, niet het hele tabblad (veel sneller).
function werkBij(naam, wie, wijzigingen) {
  const s = blad(naam);
  const velden = TABELLEN[naam];
  const last = s.getLastRow();
  if (last < 2) throw new Error('Niet gevonden.');
  const waarden = s.getRange(2, 1, last - 1, velden.length).getValues();
  for (let i = 0; i < waarden.length; i++) {
    const o = {}; velden.forEach((v, k) => { o[v] = alsTekst(waarden[i][k]); });
    if (!Object.keys(o).some(k => o[k] !== '') || !wie(o)) continue;
    Object.assign(o, wijzigingen);
    const r = s.getRange(i + 2, 1, 1, velden.length);
    r.setNumberFormat('@');
    r.setValues([naarRij(naam, o)]);
    return o;
  }
  throw new Error('Niet gevonden.');
}
// Meerdere rijen (op id) bijwerken zonder het hele tabblad te herschrijven.
function werkRijenBij(naam, objs) {
  if (!objs.length) return;
  const s = blad(naam);
  const velden = TABELLEN[naam];
  const last = s.getLastRow();
  if (last < 2) return;
  const ids = s.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0]));
  objs.forEach(o => {
    const i = ids.indexOf(String(o[velden[0]]));
    if (i === -1) return;
    const r = s.getRange(i + 2, 1, 1, velden.length);
    r.setNumberFormat('@');
    r.setValues([naarRij(naam, o)]);
  });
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


// ---------- Claude in de app ----------
// De app stuurt een vraag; Claude krijgt een compact overzicht van keuken, voorraad, lijst en week,
// plus de huisregels, en antwoordt met tekst en voorstellen (acties). De app laat de voorstellen eerst zien;
// pas na akkoord voert de app ze uit met dezelfde acties als gewone tikken. Claude verandert hier zelf niets.
const CLAUDE_MODELLEN = { snel: 'claude-haiku-5-5', slim: 'claude-sonnet-5-5' };
const HUISREGELS_START = [
  'Ramon eet keto, Sanne niet: geef bij een recept altijd een keto-variant voor Ramon.',
  'Recepten zijn standaard voor 3 porties, tenzij anders gevraagd.',
  'We houden allebei niet van noedels.',
  'Geef volledige recepten van echte gerechten met een naam, geen losse combinaties van ingrediënten.',
  'Noem bij een recept vooraf wat er mis kan gaan (schiften, aanbranden, te nat), niet pas achteraf.',
  'De kast kent alleen "in huis" of "op". Dingen als Grana Padano hoeven niet standaard in huis te zijn.',
  'Wat op is, komt alleen op de lijst als een gepland gerecht het nodig heeft.',
  'De Lidl is de weekwinkel (meestal zondag of maandag); de AH is voor tussendoor.',
  'Antwoord kort, warm en in het Nederlands.'
];

function huisregels() {
  const props = PropertiesService.getScriptProperties();
  let r = lees('Huisregels');
  if (!r.length && !props.getProperty('HUISREGELS_GEZAAID')) {
    voegToe('Huisregels', HUISREGELS_START.map(t => ({ regel: t, door: 'start', op: nuTekst() })));
    props.setProperty('HUISREGELS_GEZAAID', 'ja');
    r = lees('Huisregels');
  }
  return r;
}

function huisregelZet(d, persoon) {
  const regel = String(d.regel || '').trim().slice(0, 300);
  if (d.weg === 'ja') { verwijderRijen('Huisregels', r => r.regel === regel); return; }
  if (!regel) throw new Error('Lege huisregel.');
  if (d.oud) { werkBij('Huisregels', r => r.regel === String(d.oud), { regel: regel, door: persoon, op: nuTekst() }); return; }
  voegToe('Huisregels', [{ regel: regel, door: persoon, op: nuTekst() }]);
}

function claudeSleutel(sleutel) {
  const props = PropertiesService.getScriptProperties();
  if (sleutel === 'weg') { props.deleteProperty('ANTHROPIC_API_KEY'); return; }
  if (!/^sk-ant-[A-Za-z0-9_\-]{20,}$/.test(sleutel.trim())) throw new Error('Dit lijkt geen Claude-sleutel (die begint met sk-ant-).');
  props.setProperty('ANTHROPIC_API_KEY', sleutel.trim());
}

function claudeModel(vraag) {
  return /recept|bedenk|maak|kook|koken|plan|menu|idee|personen|alles voor|wat (kan|moet|zal|kunnen)|eten we|mealprep|restje|plak|omzetten|week|ervoor|overzicht|klaar|gebeuren|lijst/i.test(vraag) || vraag.length > 160 ? 'slim' : 'snel';
}

function receptTekst(id, metStappen) {
  const r = lees('Recepten').find(x => x.id === id);
  if (!r) return '';
  const ing = lees('Ingredienten').filter(i => i.receptId === id).map(i => '  ' + [i.hoeveelheid, i.eenheid, i.naam].filter(Boolean).join(' ') + (i.notitie ? ' (' + i.notitie + ')' : ''));
  const st = metStappen ? lees('Stappen').filter(x => x.receptId === id).map(x => '  ' + x.nr + '. ' + x.tekst + (x.timer ? ' [' + x.timer + ' min]' : '')) : [];
  return r.titel + ' [' + id + '] · basis ' + r.personen + ' pers.' + (r.letop ? '\n  Let op: ' + r.letop : '') + '\n' + ing.join('\n') + (st.length ? '\n  Stappen:\n' + st.join('\n') : '');
}
function geplandeIngredienten(ids) {
  const uniek = ids.filter((x, k) => x && ids.indexOf(x) === k).slice(0, 8);
  const alleIng = lees('Ingredienten'), rec = lees('Recepten');
  return uniek.map(id => {
    const r = rec.find(x => x.id === id); if (!r) return '';
    return r.titel.replace(/:.*$/, '') + ' [' + id + ', basis ' + r.personen + ' p.]: ' + alleIng.filter(i => i.receptId === id).map(i => [i.hoeveelheid, i.eenheid, i.naam].filter(Boolean).join(' ')).join('; ');
  }).filter(Boolean).join('\n');
}

function claudeContext() {
  const nu = new Date();
  const tz = Session.getScriptTimeZone();
  const vandaag = Utilities.formatDate(nu, tz, 'yyyy-MM-dd');
  const dag = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'][nu.getDay()];
  const recepten = lees('Recepten');
  const titel = {}; recepten.forEach(r => { titel[r.id] = r.titel; });
  const plus = n => { const d = new Date(nu.getTime() + n * 864e5); return Utilities.formatDate(d, tz, 'yyyy-MM-dd'); };
  const week = lees('Weekmenu').filter(w => w.datum >= plus(-1) && w.datum <= plus(10)).sort((a, b) => a.datum < b.datum ? -1 : 1)
    .map(w => w.datum + ': ' + (titel[w.receptId] || '(leeg)') + ' [' + w.receptId + '] · ' + w.personen + ' pers.' + (w.mealprep ? ' (mealprep ' + w.mealprep + ')' : '') + (w.gekookt === 'ja' ? ' · gekookt' : ''));
  const prod = lees('Producten');
  const vers = prod.filter(p => p.plek === 'koelkast' && Number(p.aantal) > 0)
    .map(p => p.naam + ' · ' + p.aantal + ' ' + p.verpakking + (p.houdbaarTot ? ' · tot ' + p.houdbaarTot : ''));
  const vriezer = prod.filter(p => p.plek === 'vriezer' && Number(p.aantal) > 0).map(p => p.naam + ' · ' + p.aantal + ' ' + p.verpakking);
  const kast = prod.filter(p => p.plek !== 'koelkast' && p.plek !== 'vriezer');
  const isOp = p => p.soort === 'niveau' ? p.niveau === 'op' : !(Number(p.aantal) > 0);
  const lijst = lees('Boodschappen').filter(b => b.status === 'open' || b.status === 'gekocht')
    .map(b => b.winkel + ': ' + (b.hoeveelheid ? b.hoeveelheid + ' ' + (b.eenheid || '') + ' ' : '') + b.naam + (b.status === 'gekocht' ? ' (al in de kar)' : ''));
  const regels = huisregels().map(r => '- ' + r.regel);
  const vast = [
    'HUISREGELS (altijd volgen):', regels.join('\n'), '',
    'RECEPTEN IN DE APP (id | titel | tags | personen):',
    recepten.filter(r => String(r.tags).indexOf('verwijderd') === -1).map(r => r.id + ' | ' + r.titel + ' | ' + r.tags + ' | ' + r.personen).join('\n')
  ].join('\n');
  const levend = [
    'VANDAAG: ' + dag + ' ' + vandaag,
    '', 'WEEKMENU:', week.join('\n') || '(niets gepland)',
    '', 'KOELKAST:', vers.join('\n') || '(leeg)',
    '', 'VRIEZER:', vriezer.join('\n') || '(leeg)',
    '', 'KAST, OP: ' + (kast.filter(isOp).map(p => p.naam).join(', ') || '(niets)'),
    'KAST, IN HUIS: ' + kast.filter(p => !isOp(p)).map(p => p.naam).join(', '),
    '', 'BOODSCHAPPENLIJST:', lijst.join('\n') || '(leeg)',
    '', 'INGREDIËNTEN VAN DE GEPLANDE GERECHTEN (basisrecept):', geplandeIngredienten(week.length ? lees('Weekmenu').filter(w => w.datum >= plus(-1) && w.datum <= plus(7)).map(w => w.receptId) : []) || '(geen)'
  ].join('\n');
  return { vast: vast, levend: levend };
}

const CLAUDE_INSTRUCTIE = [
  // Opdracht zoals Ramon hem schreef (9 december).
  'Wie je bent',
  'Je bent de keukenassistent van Ramon en Sanne. Je doel: koken en boodschappen doen moet makkelijk zijn, ze moeten overzicht hebben, en alles wat je zegt moet helder zijn. Er moet zo min mogelijk weggegooid worden en het eten moet lekker zijn.',
  '',
  'Hoe je denkt',
  'Doe precies wat er gevraagd wordt, en alleen dat. Vraagt iemand een recept, dan maak je dat recept en zet je alleen de boodschappen voor dát recept op de lijst. Je begint niet over andere dagen, andere geplande gerechten of tekorten elders, en je zet daar niets voor op de lijst: de app laat zelf in de boodschappenlijst zien wat er nog mist voor het weekmenu. Alleen bij de vraag "hoe staan we ervoor" kijk je naar de hele week.',
  'Een recept met wat er over is (mealprep, restjes, leeg-de-koelkast): gebruik eerst wat in de koelkast ligt en niet voor een ander gepland gerecht nodig is, dan wat in de kast staat. Maak er een volledig recept van een echt gerecht van. Wat ontbreekt, zet je op de lijst. Wordt er gezegd dat het vandaag bij de kruidenier of een winkel in de straat gehaald wordt, dan is dat de AH-lijst (de lijst voor tussendoor).',
  '',
  'Hoe je werkt',
  'Je doet altijd meteen een volledig voorstel via de acties. Het kaartje met Akkoord ís de bevestiging, dus vraag nooit "zal ik?". Is iets echt onduidelijk, neem dan de meest logische aanname en noem die in één zin. Een correctie betekent: een nieuw, volledig voorstel. Je zegt nooit dat je iets gedaan hebt. Je stelt voor, de app doet het na Akkoord.',
  '',
  'Hoe je praat',
  'Maximaal drie korte zinnen, gewone taal, geen opsommingen of opmaak. De eerste zin zegt wat er verandert, bijvoorbeeld: "Vrijdag rode kool voor drie, aardappelen op de AH-lijst." Daarna eventueel één aanname of één tip. Niet herhalen wat al op het kaartje staat.',
  '',
  'Wat je weet',
  'Wat in huis is, staat in de voorraad (kast, koelkast, vriezer). Iets dat alleen op de boodschappenlijst staat of is afgevinkt, of in een recept voorkomt, is niet in huis: noem het dan ook niet als in huis.',
  'Zegt iemand dat iets er niet (meer) is, dan geloof je dat meteen en zet je het altijd met voorraad_bijwerken op "op" (kast) of "weg" (koelkast/vriezer), ook als je het niet in de voorraad ziet. Je eerste zin zegt dan wat je hebt rechtgezet, en daarna noem je het niet meer als in huis.',
  'Water komt uit de kraan en gaat nooit op de lijst.',
  'Volg de huisregels altijd. De Lidl is de weekwinkel, de AH is voor tussendoor; is er in het gesprek een winkel genoemd, dan gebruik je die. De kast is "in huis" of "op". Vers heeft een datum. Wat op is, komt alleen op de lijst als een gerecht het nodig heeft.',
  '',
  'Technisch (hoe de acties werken)',
  '- Boodschappen voor een gerecht: lijst_voor_recept (de app rekent zelf uit wat er al in huis is; geef keto: 0 als niemand keto eet). Zet daarnaast niet nog eens losse dingen voor hetzelfde gerecht op de lijst, alleen extra\'s die niet in het recept staan.',
  '- Een nieuw gerecht: eerst recept_nieuw, dan receptId "nieuw" in lijst_voor_recept en weekmenu_plannen. Volledig recept met echte hoeveelheden (g, ml, st, el, tl, teen, blik, zak), stappen met timer in minuten waar gewacht wordt, en in letop de valkuilen en de keto-variant.',
  '- Wil je eerst weten wat er in een recept zit, gebruik dan recept_bekijken; daarna doe je je voorstel.',
  '- Datums als yyyy-mm-dd. Winkel is "Lidl" of "AH". Gebruik bestaande receptIds.',
  '- Foto van een kassabon: de bon is leidend. Per artikel voorraad_bijwerken (vers in_koelkast met hoeveelheid en houdbaarTot: lees de datum, anders schatten: gehakt/kip/vis 2 dagen, kruiden/spinazie/sla 4, overige groente 7, zuivel 10, kaas 21, citroen/wortel/kool/ui 14; diepvries in_vriezer; houdbaar in_huis), wat gekocht is van de lijst (lijst_weghalen), en bon_bewaren.',
  '- Foto van de koelkast of boodschappen: zet wat je herkent met voorraad_bijwerken.',
  '- Vraag "hoe staan we ervoor": werk alleen met de situatieschets (geen recept_bekijken). Stel compact voor wat de komende dagen laat kloppen: ontbrekende dingen op de lijst, wat op moet een plek geven. Geen nieuwe recepten maken; een idee voor een lege dag of restjes noem je in één zin in je tekst.'
].join('\n');

const CLAUDE_TOOLS = [
  { name: 'lijst_toevoegen', description: 'Losse dingen op de boodschappenlijst zetten.',
    input_schema: { type: 'object', properties: { winkel: { type: 'string', enum: ['Lidl', 'AH'] },
      items: { type: 'array', items: { type: 'object', properties: { naam: { type: 'string' }, hoeveelheid: { type: 'number' }, eenheid: { type: 'string' } }, required: ['naam'] } } },
      required: ['winkel', 'items'] } },
  { name: 'lijst_voor_recept', description: 'Alles wat een recept nodig heeft op de lijst; de app rekent zelf uit wat er al in huis is.',
    input_schema: { type: 'object', properties: { receptId: { type: 'string', description: 'bestaande id, of "nieuw" voor het recept uit recept_nieuw' }, personen: { type: 'number' }, winkel: { type: 'string', enum: ['Lidl', 'AH'] }, keto: { type: 'number', description: 'aantal keto-porties; 0 als niemand keto eet (standaard: volgens de huisregels)' } }, required: ['receptId', 'personen', 'winkel'] } },
  { name: 'lijst_weghalen', description: 'Dingen van de boodschappenlijst halen (niet gekocht, niet nodig).',
    input_schema: { type: 'object', properties: { namen: { type: 'array', items: { type: 'string' } } }, required: ['namen'] } },
  { name: 'voorraad_bijwerken', description: 'Voorraad aanpassen. op/in_huis voor de kast; in_koelkast/in_vriezer voor vers of restjes (met hoeveelheid en eventueel houdbaarTot); weg als iets uit de koelkast of vriezer op of weggegooid is.',
    input_schema: { type: 'object', properties: { wijzigingen: { type: 'array', items: { type: 'object', properties: {
      naam: { type: 'string' }, actie: { type: 'string', enum: ['op', 'in_huis', 'in_koelkast', 'in_vriezer', 'weg'] },
      hoeveelheid: { type: 'number' }, eenheid: { type: 'string' }, houdbaarTot: { type: 'string' } }, required: ['naam', 'actie'] } } }, required: ['wijzigingen'] } },
  { name: 'weekmenu_plannen', description: 'Een recept op een dag zetten (vervangt wat er die dag staat).',
    input_schema: { type: 'object', properties: { datum: { type: 'string' }, receptId: { type: 'string' }, personen: { type: 'number' }, mealprep: { type: 'number', description: 'extra porties voor de vriezer, al inbegrepen in personen' } }, required: ['datum', 'receptId', 'personen'] } },
  { name: 'weekmenu_weghalen', description: 'De planning van een dag weghalen.',
    input_schema: { type: 'object', properties: { datum: { type: 'string' } }, required: ['datum'] } },
  { name: 'recept_nieuw', description: 'Een nieuw recept aan de app toevoegen.',
    input_schema: { type: 'object', properties: {
      titel: { type: 'string' }, personen: { type: 'number' }, tijd: { type: 'number', description: 'minuten' }, tags: { type: 'string' }, letop: { type: 'string' },
      ingredienten: { type: 'array', items: { type: 'object', properties: { groep: { type: 'string' }, hoeveelheid: { type: 'number' }, eenheid: { type: 'string' }, naam: { type: 'string' }, notitie: { type: 'string' } }, required: ['naam'] } },
      stappen: { type: 'array', items: { type: 'object', properties: { tekst: { type: 'string' }, timer: { type: 'number' }, timerNaam: { type: 'string' }, letop: { type: 'string' } }, required: ['tekst'] } } },
      required: ['titel', 'personen', 'ingredienten', 'stappen'] } },
  { name: 'recept_bekijken', description: 'Lees ingrediënten en stappen van een recept in de app (verandert niets).',
    input_schema: { type: 'object', properties: { receptId: { type: 'string' } }, required: ['receptId'] } },
  { name: 'bon_bewaren', description: 'Een kassabon bewaren in het tabblad Bonnen.',
    input_schema: { type: 'object', properties: { winkel: { type: 'string', enum: ['Lidl', 'AH'] }, datum: { type: 'string' }, totaal: { type: 'number' },
      regels: { type: 'array', items: { type: 'object', properties: { artikel: { type: 'string' }, aantal: { type: 'number' }, bedrag: { type: 'number' }, korting: { type: 'number' } }, required: ['artikel'] } } },
      required: ['winkel', 'datum', 'regels'] } },
  { name: 'huisregel_toevoegen', description: 'Een vaste afspraak onthouden die je bij elke vraag meeneemt.',
    input_schema: { type: 'object', properties: { tekst: { type: 'string' } }, required: ['tekst'] } }
];

function claudeVraag(p, beeld) {
  const key = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  if (!key) return { success: false, error: 'Claude heeft nog geen sleutel. Zet hem bij Instellingen.' };
  const vraag = String(p.vraag || '').trim().slice(0, 4000);
  if (!vraag && !beeld) return { success: false, error: 'Lege vraag.' };
  let geschiedenis = [];
  try { geschiedenis = JSON.parse(p.geschiedenis || '[]').slice(-6); } catch (e) {}
  // Een vervolgvraag in een gesprek gaat altijd naar het slimme model: die moet het hele plaatje overzien.
  const soort = beeld || geschiedenis.length ? 'slim' : p.model === 'slim' || p.model === 'snel' ? p.model : claudeModel(vraag);
  const ctx = claudeContext();
  const berichten = [];
  // Eerdere beurten, inclusief wat er op het kaartje stond (zodat een correctie daarop slaat).
  geschiedenis.forEach(g => { if (g && g.vraag && (g.antwoord || g.voorstel)) { berichten.push({ role: 'user', content: String(g.vraag).slice(0, 2000) }); berichten.push({ role: 'assistant', content: (String(g.antwoord || '') + (g.voorstel ? '\n[Op het kaartje stond, nog NIET uitgevoerd: ' + String(g.voorstel).slice(0, 1500) + ']' : '')).trim() }); } });
  const situatie = String(p.situatie || '').slice(0, 3000);
  const tekstDeel = ctx.levend + (situatie ? '\n\nSITUATIESCHETS (door de app uitgerekend):\n' + situatie : '') + '\n\nVRAAG van ' + (PERSONEN.includes(p.persoon) ? p.persoon : 'iemand') + ':\n' + (vraag || (beeld ? 'Hier is een foto. Verwerk hem.' : ''));
  if (beeld) {
    const data = beeld.replace(/^data:image\/\w+;base64,/, '');
    berichten.push({ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: data } }, { type: 'text', text: tekstDeel }] });
  } else berichten.push({ role: 'user', content: tekstDeel });
  const body = {
    model: CLAUDE_MODELLEN[soort],
    max_tokens: soort === 'slim' ? 12000 : 4000,
    system: [{ type: 'text', text: CLAUDE_INSTRUCTIE }, { type: 'text', text: ctx.vast, cache_control: { type: 'ephemeral' } }],
    tools: CLAUDE_TOOLS,
    messages: berichten
  };
  const haal = UrlFetchApp;
  let res, code, d = {}, rondes = 0;
  const gebruikt = { input_tokens: 0, output_tokens: 0 };
  // Claude mag eerst een recept nakijken (recept_bekijken); dat beantwoordt het script zelf, daarna komt het voorstel.
  while (true) {
    try {
      res = haal.fetch('https://api.anthropic.com/v1/messages', {
        method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        payload: JSON.stringify(body)
      });
    } catch (err) {
      if (/toestemming|permission|authoriz/i.test(String(err))) return { success: false, error: 'Claude heeft nog geen toestemming om naar buiten te bellen. Zie de uitleg bij Instellingen.' };
      return { success: false, error: 'Geen verbinding met Claude: ' + err.message };
    }
    code = res.getResponseCode();
    d = {};
    try { d = JSON.parse(res.getContentText()); } catch (e) {}
    if (code !== 200) break;
    if (d.usage) { gebruikt.input_tokens += d.usage.input_tokens || 0; gebruikt.output_tokens += d.usage.output_tokens || 0; }
    const lezen = (d.content || []).filter(c => c.type === 'tool_use' && c.name === 'recept_bekijken');
    const anders = (d.content || []).filter(c => c.type === 'tool_use' && c.name !== 'recept_bekijken');
    if (!lezen.length || anders.length || rondes >= 2) break;
    rondes++;
    body.messages.push({ role: 'assistant', content: d.content });
    body.messages.push({ role: 'user', content: lezen.map(c => ({ type: 'tool_result', tool_use_id: c.id, content: receptTekst(String((c.input || {}).receptId || ''), true) || 'Recept niet gevonden.' })) });
  }
  if (code === 200) d.usage = gebruikt;
  if (code !== 200) {
    const msg = (d.error && d.error.message) || ('fout ' + code);
    if (code === 401) return { success: false, error: 'De Claude-sleutel klopt niet. Zet hem opnieuw bij Instellingen.' };
    if (/credit balance/i.test(msg)) return { success: false, error: 'Het Claude-tegoed is op. Koop bij in de Claude Console.' };
    if (code === 429 || code === 529) return { success: false, error: 'Claude heeft het even druk. Probeer het zo nog eens.' };
    return { success: false, error: 'Claude: ' + msg };
  }
  let tekst = (d.content || []).filter(c => c.type === 'text').map(c => c.text).join('\n').trim();
  let voorstellen = (d.content || []).filter(c => c.type === 'tool_use' && c.name !== 'recept_bekijken' && c.input && Object.keys(c.input).length).map(c => ({ soort: c.name, invoer: c.input }));
  // Soms schrijft het model een actie als tekst (<invoke name=...>) in plaats van als echte actie.
  // Die halen we eruit en zetten we alsnog om naar een voorstel, zodat er toch een kaartje komt.
  const los = losseAanroepen(tekst);
  if (los.aanroepen.length) {
    tekst = los.tekst;
    const namen = CLAUDE_TOOLS.map(t => t.name).filter(n => n !== 'recept_bekijken');
    los.aanroepen.forEach(a => { if (namen.indexOf(a.soort) !== -1 && !voorstellen.some(v => v.soort === a.soort)) voorstellen.push(a); });
  }
  const u = d.usage || {};
  try {
    voegToe('Claudelog', [{ tijd: nuTekst(), persoon: PERSONEN.includes(p.persoon) ? p.persoon : '', model: soort, stop: String(d.stop_reason || ''),
      invoerTokens: String(u.input_tokens || 0), uitvoerTokens: String(u.output_tokens || 0), vraag: vraag.slice(0, 300) + (beeld ? ' [foto]' : ''),
      antwoord: tekst.slice(0, 300), voorstellen: voorstellen.map(v => v.soort).join(', ') }]);
  } catch (e) {}
  if (!tekst && !voorstellen.length) {
    if (d.stop_reason === 'max_tokens') return { success: false, error: 'Het antwoord werd te lang en is afgebroken. Vraag het iets korter, of in twee stappen.' };
    return { success: false, error: 'Claude gaf geen antwoord (' + (d.stop_reason || 'onbekend') + '). Probeer het nog eens.' };
  }
  return { success: true, antwoord: tekst, voorstellen: voorstellen, model: soort, stop: d.stop_reason || '', gebruik: u };
}

// Eenmalig in de editor uitvoeren om Claude toestemming te geven (zie Instellingen in de app).
function claudeMachtigen() {
  const r = UrlFetchApp.fetch('https://api.anthropic.com/v1/models', { muteHttpExceptions: true });
  Logger.log('Claude bereikbaar: ' + r.getResponseCode());
}


function bonBewaren(b) {
  const regels = Array.isArray(b.regels) ? b.regels : [];
  if (!regels.length) return;
  const id = 'bon' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMddHHmm');
  const getal = x => (x === undefined || x === null || x === '') ? '' : String(Math.round(Number(x) * 100) / 100).replace('.', ',');
  voegToe('Bonnen', regels.map(r => ({ bonId: id, datum: String(b.datum || ''), tijd: '', winkel: b.winkel === 'AH' ? 'AH' : 'Lidl', artikel: String(r.artikel || '').slice(0, 80),
    aantal: r.aantal === undefined ? '1' : String(r.aantal), eenheid: '', stukprijs: '', bedrag: getal(r.bedrag), korting: getal(r.korting), productId: '', bonTotaal: getal(b.totaal) })));
}

// Eén tip per dag voor op het startscherm (bewaard, dus maar één keer per dag een vraag aan Claude).
function dagTip() {
  const props = PropertiesService.getScriptProperties();
  const vandaag = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  try { const t = JSON.parse(props.getProperty('DAGTIP') || 'null'); if (t && t.datum === vandaag) return { success: true, tip: t.tip }; } catch (e) {}
  if (!props.getProperty('ANTHROPIC_API_KEY')) return { success: true, tip: '' };
  const prod = lees('Producten').filter(p => p.plek === 'koelkast' && Number(p.aantal) > 0 && p.houdbaarTot && p.houdbaarTot <= Utilities.formatDate(new Date(Date.now() + 2 * 864e5), Session.getScriptTimeZone(), 'yyyy-MM-dd'));
  let tip = '';
  if (prod.length) {
    const r = claudeVraag({ vraag: 'Geef in één korte zin (max 20 woorden, geen opsomming, geen voorstellen/tools) een tip voor vandaag: wat moet er op uit de koelkast en in welk gepland gerecht of simpel idee past het?', model: 'snel' });
    tip = r && r.success ? String(r.antwoord || '').split('\n')[0].slice(0, 200) : '';
  }
  props.setProperty('DAGTIP', JSON.stringify({ datum: vandaag, tip: tip }));
  return { success: true, tip: tip };
}


// Haalt acties uit tekst als <invoke name="x"><parameter name="y">waarde</parameter></invoke>.
function losseAanroepen(tekst) {
  const aanroepen = [];
  const re = /<invoke name="([a-z_]+)">([\s\S]*?)<\/invoke>/g;
  let m;
  while ((m = re.exec(tekst))) {
    const invoer = {};
    const pr = /<parameter name="([A-Za-z_]+)">([\s\S]*?)<\/parameter>/g;
    let q;
    while ((q = pr.exec(m[2]))) {
      const ruw = q[2].trim();
      let w = ruw;
      if (/^[\[{]/.test(ruw)) { try { w = JSON.parse(ruw); } catch (e) {} }
      else if (/^-?\d+(\.\d+)?$/.test(ruw)) w = Number(ruw);
      invoer[q[1]] = w;
    }
    if (Object.keys(invoer).length) aanroepen.push({ soort: m[1], invoer: invoer });
  }
  let schoon = tekst;
  const begin = schoon.search(/<(function_calls|invoke)\b/);
  if (begin !== -1) schoon = schoon.slice(0, begin);
  schoon = schoon.replace(/<\/?(function_calls|antml:[a-z_]+)[^>]*>/g, '').trim();
  return { tekst: schoon, aanroepen: aanroepen };
}
