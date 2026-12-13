'use strict';
/* ================================================================
   Gestion d'affectation — feuille unique, tout se passe sur la page.
   Données : localStorage du navigateur (aucun serveur).
   ================================================================ */
const CLE = 'gestion-affectation.demo.v1';
const VACATIONS = ['07h00 / 15h00', '15h00 / 23h00', '23h00 / 07h00'];
const ZONES = ['T1', 'T2', 'Arrivée', 'Transit'];
const MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const JOURS = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const isoDe = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const dateISO = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const dateCourt = iso => { const p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; };
const dateLongue = iso => { const d = dateISO(iso); return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear(); };
const uid = p => p + Math.random().toString(36).slice(2, 7) + Date.now().toString(36).slice(-4);
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashTexte(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const tri = (a, b) => String(a).localeCompare(String(b), 'fr');

/* ---------- données ---------- */
let state = null;
let dateCourante = isoDe(new Date());

function etatDemo() {
  return JSON.parse(JSON.stringify({
    demo: true,
    reglages: { chefGroupe: DEMO.equipes[0].nom, site: 'Site de démonstration', vacation: VACATIONS[0] },
    equipes: DEMO.equipes, postes: DEMO.postes, agents: DEMO.agents, jours: {}
  }));
}
function normaliser(d) {
  d.demo = d.demo !== false;
  d.reglages = Object.assign({ chefGroupe: '', site: 'Site de démonstration', vacation: VACATIONS[0] }, d.reglages || {});
  d.equipes = (d.equipes || []).map(e => ({ id: e.id || uid('e'), nom: e.nom || '', libelle: e.libelle || '', couleur: e.couleur || '#7b6bb5' }));
  d.postes = (d.postes || []).map(p => ({
    id: p.id || uid('p'), nom: p.nom || '', equipe: p.equipe || (d.equipes[0] || {}).id,
    zone: p.zone || ZONES[0], zoneAff: p.zoneAff || '', effectif: Math.max(0, parseInt(p.effectif, 10) || 0),
    penibilite: Math.min(5, Math.max(1, parseInt(p.penibilite, 10) || 3)), renfort: p.renfort || ''
  }));
  d.agents = (d.agents || []).map(a => ({
    id: a.id || uid('a'), nom: a.nom || '', qualifications: (a.qualifications || []).filter(q => d.postes.some(p => p.id === q)),
    actif: a.actif !== false
  }));
  d.jours = d.jours || {};
  Object.keys(d.jours).forEach(k => {
    const j = d.jours[k] || {};
    j.vacation = j.vacation || d.reglages.vacation;
    j.lignes = (j.lignes || []).filter(l => l && l.posteId && d.postes.some(p => p.id === l.posteId))
      .map(l => ({ agentId: l.agentId || null, posteId: l.posteId, renfort: l.renfort || '', verrou: !!l.verrou, renfortManuel: !!l.renfortManuel }));
    d.jours[k] = j;
  });
  return d;
}
function charger() {
  try {
    const brut = localStorage.getItem(CLE);
    if (brut) { state = normaliser(JSON.parse(brut)); return; }
  } catch (e) { /* données illisibles : on repart du jeu de démonstration */ }
  state = normaliser(etatDemo());
  sauver();
}
let minuteurSauvegarde = null;
function sauver() {
  clearTimeout(minuteurSauvegarde);
  minuteurSauvegarde = setTimeout(() => {
    try { localStorage.setItem(CLE, JSON.stringify(state)); } catch (e) { /* stockage plein ou bloqué */ }
  }, 120);
}

const agentParId = id => state.agents.find(a => a.id === id);
const posteParId = id => state.postes.find(p => p.id === id);
const equipeParId = id => state.equipes.find(e => e.id === id);
const nomEquipe = id => { const e = equipeParId(id); return e ? e.nom : '—'; };
const vacationDuJour = date => (state.jours[date] && state.jours[date].vacation) || state.reglages.vacation;
const postesOrdonnes = () => {
  const idx = new Map(state.equipes.map((e, i) => [e.id, i]));
  return state.postes.map((p, i) => ({ p, i })).sort((a, b) => {
    const ea = idx.has(a.p.equipe) ? idx.get(a.p.equipe) : 99;
    const eb = idx.has(b.p.equipe) ? idx.get(b.p.equipe) : 99;
    return ea - eb || a.i - b.i;
  }).map(x => x.p);
};
function teinte(p) {
  const z = (p.zoneAff || '').toLowerCase();
  if (z.includes('domestique')) return 'dom';
  if (z.includes('eco')) return 'eco';
  if (z.includes('business')) return 'biz';
  if (z.includes('paf')) return 'paf';
  if (z.includes('pif')) return 'pif';
  if (z.includes('hall')) return 'hall';
  if (z.includes('débarg') || z.includes('debarg')) return 'deb';
  if (z.includes('international')) return 'trans';
  if (z.includes('national')) return 'nat';
  if (z.includes('accès') || z.includes('acces')) return 'enc';
  return 'enc';
}
function qualificationDe(agentId, posteId) {
  const a = agentParId(agentId);
  return !!(a && a.qualifications.indexOf(posteId) !== -1);
}
/* ================================================================
   Moteur d'affectation : flot maximum à coût minimum.
   Contraintes dures : poste rempli à son effectif, un agent par poste,
   uniquement des agents qualifiés. Souples (coût) : rotation, équité.
   ================================================================ */
function contexte(date) {
  const dates = Object.keys(state.jours)
    .filter(d => d < date && state.jours[d] && Array.isArray(state.jours[d].lignes) && state.jours[d].lignes.length)
    .sort();
  const recentes = dates.slice(-6);
  const dernier = new Map(), recents = new Map(), compte = new Map(), charge = new Map();
  recentes.forEach((d, idx) => {
    const veille = idx === recentes.length - 1;
    state.jours[d].lignes.forEach(l => {
      if (!l.agentId) return;
      if (veille) dernier.set(l.agentId, l.posteId);
      if (idx >= recentes.length - 3) {
        if (!recents.has(l.agentId)) recents.set(l.agentId, new Set());
        recents.get(l.agentId).add(l.posteId);
      }
      const k = l.agentId + '|' + l.posteId;
      compte.set(k, (compte.get(k) || 0) + 1);
      const p = posteParId(l.posteId);
      charge.set(l.agentId, (charge.get(l.agentId) || 0) + (p ? (p.penibilite || 3) : 3));
    });
  });
  return { dernier, recents, compte, charge };
}
function coutAffectation(a, p, ctx, alea) {
  let c = 0;
  if (ctx.dernier.get(a.id) === p.id) c += 1600;                  // même poste qu'hier
  else if (ctx.recents.get(a.id) && ctx.recents.get(a.id).has(p.id)) c += 260;
  c += (ctx.compte.get(a.id + '|' + p.id) || 0) * 45;             // poste déjà fait récemment
  c += (ctx.charge.get(a.id) || 0) * 9;                           // équilibrage de la charge
  c += (p.penibilite || 3) * 6;
  c += Math.floor(alea() * 25);                                   // variété d'un jour à l'autre
  return c;
}
function resoudre(agents, postes, cout) {
  const A = agents.length, S = 0, T = A + postes.length + 1, N = T + 1;
  const vers = [], cap = [], poids = [], tete = Array.from({ length: N }, () => []);
  function arete(u, v, c, w) {
    tete[u].push(vers.length); vers.push(v); cap.push(c); poids.push(w);
    tete[v].push(vers.length); vers.push(u); cap.push(0); poids.push(-w);
  }
  agents.forEach((a, i) => arete(S, 1 + i, 1, 0));
  postes.forEach((p, j) => arete(1 + A + j, T, p.effectif, 0));
  const liens = [];
  agents.forEach((a, i) => postes.forEach((p, j) => {
    if (a.qualifications.indexOf(p.id) === -1) return;
    liens.push({ i, j, e: vers.length });
    arete(1 + i, 1 + A + j, 1, cout(a, p));
  }));
  let flux = 0;
  for (;;) {
    const dist = new Array(N).fill(Infinity), pv = new Array(N).fill(-1), pe = new Array(N).fill(-1);
    const dedans = new Array(N).fill(false);
    dist[S] = 0;
    const file = [S]; dedans[S] = true; let t = 0;
    while (t < file.length) {
      const u = file[t++]; dedans[u] = false;
      const aretes = tete[u];
      for (let k = 0; k < aretes.length; k++) {
        const e = aretes[k];
        if (cap[e] > 0 && dist[u] + poids[e] < dist[vers[e]]) {
          dist[vers[e]] = dist[u] + poids[e];
          pv[vers[e]] = u; pe[vers[e]] = e;
          if (!dedans[vers[e]]) { dedans[vers[e]] = true; file.push(vers[e]); }
        }
      }
    }
    if (dist[T] === Infinity) break;
    for (let v = T; v !== S; v = pv[v]) { cap[pe[v]] -= 1; cap[pe[v] ^ 1] += 1; }
    flux++;
  }
  const affectations = liens.filter(l => cap[l.e] === 0).map(l => ({ agentId: agents[l.i].id, posteId: postes[l.j].id }));
  return { affectations, flux };
}
function generer(date) {
  const ancien = state.jours[date] || { lignes: [], vacation: state.reglages.vacation };
  const verrous = (ancien.lignes || []).filter(l => l.verrou && l.agentId && agentParId(l.agentId) && posteParId(l.posteId));
  const pris = new Set(verrous.map(l => l.agentId));
  const reste = new Map(state.postes.map(p => [p.id, p.effectif]));
  verrous.forEach(l => reste.set(l.posteId, Math.max(0, (reste.get(l.posteId) || 0) - 1)));
  const agents = state.agents.filter(a => a.actif && !pris.has(a.id));
  const postes = postesOrdonnes().filter(p => (reste.get(p.id) || 0) > 0).map(p => ({ ...p, effectif: reste.get(p.id) }));
  const ctx = contexte(date);
  const alea = mulberry32(hashTexte(date + ':' + Date.now()));
  const res = resoudre(agents, postes, (a, p) => coutAffectation(a, p, ctx, alea));
  const lignes = verrous.map(l => ({ agentId: l.agentId, posteId: l.posteId, renfort: l.renfort, verrou: true, renfortManuel: l.renfortManuel }))
    .concat(res.affectations.map(x => ({ agentId: x.agentId, posteId: x.posteId, renfort: '', verrou: false, renfortManuel: false })));
  lignes.forEach(l => { if (!l.renfortManuel) { const p = posteParId(l.posteId); l.renfort = (p && p.renfort) || ''; } });
  state.jours[date] = { lignes, vacation: ancien.vacation || state.reglages.vacation, genereLe: new Date().toISOString() };
  sauver();
  return lignes.length;
}
/* ---------- lecture d'une journée ---------- */
function lignesDuJour(date) { const j = state.jours[date]; return (j && j.lignes) ? j.lignes : []; }
function ligneDe(date, agentId) { return lignesDuJour(date).find(l => l.agentId === agentId) || null; }
function occupants(date, posteId) { return lignesDuJour(date).filter(l => l.posteId === posteId && l.agentId); }
function slots(date) {
  const lignes = lignesDuJour(date);
  const parPoste = new Map();
  lignes.forEach(l => { if (!parPoste.has(l.posteId)) parPoste.set(l.posteId, []); parPoste.get(l.posteId).push(l); });
  const out = [];
  postesOrdonnes().forEach(p => {
    const occ = (parPoste.get(p.id) || []).slice().sort((a, b) => tri((agentParId(a.agentId) || {}).nom || '', (agentParId(b.agentId) || {}).nom || ''));
    const n = Math.max(p.effectif, occ.length);
    for (let i = 0; i < n; i++) out.push({ poste: p, ligne: occ[i] || null });
  });
  return out;
}
function analyser(date) {
  const lignes = lignesDuJour(date);
  const compte = new Map(), nonQualifies = [], parPoste = new Map();
  lignes.forEach(l => {
    if (!l.agentId) return;
    parPoste.set(l.posteId, (parPoste.get(l.posteId) || 0) + 1);
    compte.set(l.agentId, (compte.get(l.agentId) || 0) + 1);
    const a = agentParId(l.agentId), p = posteParId(l.posteId);
    if (a && p && a.qualifications.indexOf(p.id) === -1) nonQualifies.push({ ligne: l, agent: a, poste: p });
  });
  const doubles = Array.from(compte.entries()).filter(([, n]) => n > 1).map(([id]) => id);
  const postes = postesOrdonnes().map(p => {
    const affectes = parPoste.get(p.id) || 0;
    return { poste: p, affectes, effectif: p.effectif, complet: affectes === p.effectif, surplus: affectes > p.effectif };
  });
  const incomplets = postes.filter(x => !x.complet);
  const affectesIds = new Set(lignes.filter(l => l.agentId).map(l => l.agentId));
  const reserve = state.agents.filter(a => a.actif && !affectesIds.has(a.id)).sort((a, b) => tri(a.nom, b.nom));
  const veille = datePrecedente(date);
  const hier = new Map(veille ? lignesDuJour(veille).filter(l => l.agentId).map(l => [l.agentId, l.posteId]) : []);
  const memes = lignes.filter(l => l.agentId && hier.get(l.agentId) === l.posteId);
  return {
    lignes, postes, incomplets, doubles, nonQualifies, reserve, memes, veille,
    verrous: lignes.filter(l => l.verrou).length,
    agentsActifs: state.agents.filter(a => a.actif).length,
    affectes: affectesIds.size,
    postesComplets: postes.filter(x => x.complet).length,
    totalPostes: postes.length,
    places: postes.reduce((s, x) => s + x.effectif, 0),
    manquants: incomplets.reduce((s, x) => s + Math.max(0, x.effectif - x.affectes), 0)
  };
}
function datePrecedente(date) {
  const ds = Object.keys(state.jours).filter(d => d < date && lignesDuJour(d).length).sort();
  return ds.length ? ds[ds.length - 1] : null;
}
/* ================================================================
   Rendu de la feuille — une seule page, la feuille EST la page.
   ================================================================ */
const svgCrayon = '<svg viewBox="0 0 24 24"><path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14 6l4 4"/></svg>';
const svgCadenas = '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

function rendreBarre() {
  const d = $('#g-date'), v = $('#g-vacation');
  d.value = dateCourante;
  v.innerHTML = VACATIONS.map(x => `<option value="${esc(x)}"${x === vacationDuJour(dateCourante) ? ' selected' : ''}>${esc(x)}</option>`).join('');
  $('#g-site-titre').textContent = state.reglages.site || 'Feuille journalière';
  const pastilleDemo = $('#g-demo');
  if (pastilleDemo) pastilleDemo.hidden = !state.demo;
  const an = analyser(dateCourante);
  const puce = (txt, cls) => `<span class="g-puce ${cls || ''}"><i></i>${txt}</span>`;
  const manque = an.manquants > 0;
  $('#g-etat').innerHTML = [
    `<b>${dateLongue(dateCourante)}</b>`,
    `<span class="g-sep"></span>`,
    puce(`<b>${an.postesComplets}/${an.totalPostes}</b> postes remplis`, manque ? 'alerte' : ''),
    puce(`<b>${an.affectes}</b> agents affectés / ${an.agentsActifs} actifs`),
    puce(`<b>${an.memes.length}</b> même poste que la veille`, an.memes.length ? 'neutre' : ''),
    puce(`<b>${an.doubles.length}</b> doublon(s)`, an.doubles.length ? 'alerte' : ''),
    puce(`<b>${an.nonQualifies.length}</b> non qualifié(s)`, an.nonQualifies.length ? 'alerte' : ''),
    an.verrous ? puce(`<b>${an.verrous}</b> ligne(s) verrouillée(s)`, 'neutre') : ''
  ].filter(Boolean).join('<span class="g-sep"></span>');
  $('#g-pied-genere').textContent = state.jours[dateCourante] && state.jours[dateCourante].genereLe
    ? 'Feuille générée le ' + new Date(state.jours[dateCourante].genereLe).toLocaleString('fr-FR') : '';
}

function rendre() {
  rendreBarre();
  const rows = slots(dateCourante);
  if (!rows.length) {
    $('#feuille').innerHTML = `<div class="g-vide"><h3>Feuille vide pour le ${esc(dateCourt(dateCourante))}</h3>
      <p>Générez l'affectation du jour : chaque poste est rempli à son effectif, avec des agents qualifiés et un roulement par rapport à la veille.</p>
      <button class="g-btn g-btn-primaire" data-action="generer">Générer la feuille</button></div>`;
    $('#g-reserve').hidden = true;
    return;
  }
  const an = analyser(dateCourante);
  /* numérotation des zones d'affectation, comme sur la feuille papier */
  const numeros = new Map();
  rows.forEach(r => { if (!numeros.has(r.poste.zoneAff)) numeros.set(r.poste.zoneAff, numeros.size + 1); });

  /* longueur des fusions : équipe (chef), zone, zone d'affectation */
  const longueur = (i, cle) => {
    const v = cle(rows[i]), eq = rows[i].poste.equipe;
    let n = 1;
    while (i + n < rows.length && rows[i + n].poste.equipe === eq && cle(rows[i + n]) === v) n++;
    return n;
  };

  let corps = '';
  rows.forEach((r, i) => {
    const p = r.poste, a = r.ligne && r.ligne.agentId ? agentParId(r.ligne.agentId) : null;
    const verrou = !!(r.ligne && r.ligne.verrou);
    const nonQualifie = !!(a && a.qualifications.indexOf(p.id) === -1);
    const prec = i > 0 ? rows[i - 1].poste : null;
    const debutEquipe = !prec || prec.equipe !== p.equipe;
    const debutZone = !prec || prec.equipe !== p.equipe || prec.zone !== p.zone;
    const debutZona = !prec || prec.equipe !== p.equipe || prec.zoneAff !== p.zoneAff;
    let tds = '';
    if (i === 0) tds += `<td class="g-c-vac" rowspan="${rows.length}">${esc(vacationDuJour(dateCourante))}</td>`;
    if (debutZone) tds += `<td class="g-c-zone" rowspan="${longueur(i, x => x.poste.zone)}">${esc(p.zone)}</td>`;
    if (debutZona) tds += `<td class="g-c-zona" rowspan="${longueur(i, x => x.poste.zoneAff)}"><span class="g-zn">${numeros.get(p.zoneAff)}</span>${esc(p.zoneAff)}</td>`;
    tds += `<td class="g-c-num${verrou ? ' verrou' : ''}"><span class="g-num-in"><span>${i + 1}</span><button class="g-verrou-btn" data-action="verrou" data-i="${i}" title="${verrou ? 'Ligne verrouillée : cliquer pour déverrouiller' : 'Verrouiller la ligne (conservée à la prochaine génération)'}">${svgCadenas}</button></span></td>`;
    if (debutEquipe) {
      const e = equipeParId(p.equipe) || { nom: '—', libelle: '' };
      tds += `<td class="g-c-chef" rowspan="${longueur(i, x => x.poste.equipe)}"><span class="g-chef-nom">${esc(e.nom)}</span><span class="g-chef-lib">${esc(e.libelle || 'Chef de zone')}</span></td>`;
    }
    tds += `<td class="g-nom${a ? '' : ' vide'}${nonQualifie ? ' g-alerte' : ''}" data-action="nom" data-i="${i}" title="${a ? 'Cliquer pour corriger le nom' : 'Aucun agent affecté'}"${nonQualifie ? ' data-alerte="non qualifié pour ce poste"' : ''}><span class="g-val">${a ? esc(a.nom) : 'poste vacant'}</span></td>`;
    tds += `<td class="g-poste" data-action="poste" data-i="${i}" data-t="${teinte(p)}" title="Cliquer pour changer de poste ou permuter"><span class="g-val">${esc(p.nom)}</span></td>`;
    tds += `<td class="g-renf" data-action="renfort" data-i="${i}" title="Cliquer pour modifier"><span class="g-val">${esc((r.ligne && r.ligne.renfort) || p.renfort || '')}</span></td>`;
    corps += `<tr class="${verrou ? 'g-verrou' : ''}${a ? '' : ' g-ligne-vide'}" data-i="${i}" data-agent="${a ? esc(a.id) : ''}" data-poste="${esc(p.id)}">${tds}</tr>`;
  });

  const chef = state.reglages.chefGroupe || '—';
  const html = `<div class="g-print-titre">Gestion d'affectation — ${esc(dateCourt(dateCourante))} — ${esc(state.reglages.site || '')}</div>
  <table class="g-table">
    <colgroup><col style="width:6.2%"><col style="width:5%"><col style="width:11.4%"><col style="width:3.4%"><col style="width:9%"><col style="width:23%"><col style="width:23.4%"><col style="width:18.6%"></colgroup>
    <thead>
      <tr>
        <th class="g-haut" colspan="4" style="text-align:left">Nom du chef de groupe : <b>${esc(chef)}</b></th>
        <th class="g-haut" colspan="2">${esc(dateCourt(dateCourante))}</th>
        <th class="g-haut" colspan="2" style="text-align:right;font-weight:400;color:#555b63">${esc(state.reglages.site || '')}</th>
      </tr>
      <tr>
        <th class="g-c-vac">Vacation</th>
        <th class="g-c-zone">Zone</th>
        <th class="g-c-zona">Zones d'affectations</th>
        <th class="g-c-num">N°</th>
        <th class="g-c-chef">Chefs d'équipe / Chefs de zone</th>
        <th class="g-c-nom">Nom &amp; prénom du poste</th>
        <th class="g-c-poste">Poste d'affectation</th>
        <th class="g-c-renf">Renfort / Rotation</th>
      </tr>
    </thead>
    <tbody>${corps}</tbody>
  </table>`;
  $('#feuille').innerHTML = html;
  rendreReserve(an);
}

function rendreReserve(an) {
  const box = $('#g-reserve');
  if (!an.reserve.length) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = `<b>Agents actifs non affectés — ${an.reserve.length}</b>
    <span style="margin-left:6px">cliquez sur un nom pour lui donner un poste vacant.</span>
    <div class="g-liste">${an.reserve.map(a => `<button class="g-chip" data-action="placer" data-agent="${esc(a.id)}">${esc(a.nom)}</button>`).join('')}</div>`;
}
/* ================================================================
   Édition en place : nom, poste (avec permutation), renfort, verrou.
   Tout se fait dans la feuille, aucune autre page.
   ================================================================ */
function apresChangement() { sauver(); rendre(); }

function lignePour(i) {
  const rows = slots(dateCourante);
  return rows[i] || null;
}
function creerLigne(posteId, agentId, renfort) {
  const j = state.jours[dateCourante] || (state.jours[dateCourante] = { lignes: [], vacation: state.reglages.vacation, genereLe: new Date().toISOString() });
  j.lignes = j.lignes || [];
  const p = posteParId(posteId);
  const l = { agentId: agentId || null, posteId, renfort: renfort != null ? renfort : ((p && p.renfort) || ''), verrou: false, renfortManuel: false };
  j.lignes.push(l);
  return l;
}
function changerPoste(i, posteId) {
  const r = lignePour(i);
  if (!r) return;
  if (r.ligne) {
    r.ligne.posteId = posteId;
    if (!r.ligne.renfortManuel) { const p = posteParId(posteId); r.ligne.renfort = (p && p.renfort) || ''; }
  } else {
    creerLigne(posteId, null);
  }
  apresChangement();
}
function placerAgent(i, agentId) {
  const r = lignePour(i);
  if (!r) return;
  if (r.ligne) { r.ligne.agentId = agentId; if (!r.ligne.renfortManuel) r.ligne.renfort = r.poste.renfort || ''; }
  else creerLigne(r.poste.id, agentId);
  apresChangement();
}
function permuter(ligneA, ligneB) {
  if (!ligneA || !ligneB || ligneA === ligneB) return;
  const a = ligneA.agentId;
  ligneA.agentId = ligneB.agentId;
  ligneB.agentId = a;
  apresChangement();
}
function retirerLigne(ligne) {
  const j = state.jours[dateCourante];
  if (!j || !ligne) return;
  j.lignes = j.lignes.filter(l => l !== ligne);
  apresChangement();
}
function basculerVerrou(ligne) {
  if (!ligne) return;
  ligne.verrou = !ligne.verrou;
  apresChangement();
}
function renommerAgent(agentId, nom) {
  const a = agentParId(agentId);
  if (!a) return;
  const propre = String(nom || '').trim();
  if (!propre) return;
  a.nom = propre;
  apresChangement();
}

/* ---------- édition en place d'un texte ---------- */
function editerTexte(td, valeur, commit) {
  if (td.classList.contains('g-edite')) return;
  const ancien = td.innerHTML;
  td.classList.add('g-edite');
  td.innerHTML = `<input class="g-edit" type="text" value="${esc(valeur)}">`;
  const inp = td.querySelector('input');
  inp.focus(); inp.select();
  let fini = false;
  const terminer = (valider) => {
    if (fini) return; fini = true;
    const v = inp.value;
    if (valider) commit(v); else { td.classList.remove('g-edite'); td.innerHTML = ancien; }
  };
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); terminer(true); }
    else if (e.key === 'Escape') { e.preventDefault(); terminer(false); }
    e.stopPropagation();
  });
  inp.addEventListener('blur', () => terminer(true));
}

/* ---------- sélecteur de poste ---------- */
let pickerContext = null;
function fermerPicker() {
  const el = $('#g-picker');
  el.classList.remove('ouvert'); el.innerHTML = ''; pickerContext = null;
}
function positionnerPicker(ancre) {
  const el = $('#g-picker');
  const r = ancre.getBoundingClientRect();
  const largeur = 352, hauteur = el.offsetHeight || 360;
  let x = r.left + window.scrollX + Math.min(r.width - 40, 0);
  let y = r.bottom + window.scrollY + 4;
  x = Math.max(8, Math.min(x, window.scrollX + document.documentElement.clientWidth - largeur - 10));
  if (r.bottom + hauteur + 20 > document.documentElement.clientHeight) {
    y = r.top + window.scrollY - hauteur - 4;
    if (y < window.scrollY + 4) y = r.bottom + window.scrollY + 4;
  }
  el.style.left = x + 'px'; el.style.top = y + 'px';
}
function itemPoste(p, ligneActuelle, agentId) {
  const occ = occupants(dateCourante, p.id).length;
  const complet = occ >= p.effectif;
  const courant = ligneActuelle && ligneActuelle.posteId === p.id;
  const occTxt = `${occ}/${p.effectif}`;
  let droite = '';
  if (courant) droite = `<span class="g-p-occ">actuel</span>`;
  else if (!complet) droite = `<span class="g-p-occ">${occTxt} · libre</span><button class="g-p-swap" data-choisir="${esc(p.id)}">Choisir</button>`;
  else {
    const autres = occupants(dateCourante, p.id).filter(l => l.agentId !== agentId);
    const permutables = ligneActuelle ? autres.filter(l => qualificationDe(l.agentId, ligneActuelle.posteId)) : [];
    droite = `<span class="g-p-occ complet">${occTxt}</span>` + permutables.slice(0, 3).map(l => {
      const a = agentParId(l.agentId);
      return `<button class="g-p-swap" data-permuter="${esc(l.agentId)}" title="Permuter avec ${esc(a ? a.nom : '')}">⇄ ${esc((a ? a.nom : '').split(' ')[0])}</button>`;
    }).join('');
  }
  return `<div class="g-pick-item${courant ? ' actif' : ''}"><span class="g-p-nom" title="${esc(p.nom)}">${esc(p.nom)}</span>${droite}</div>`;
}
function ouvrirPickerLigne(i, ancre) {
  const r = lignePour(i);
  if (!r) return;
  const el = $('#g-picker');
  const p = r.poste;
  const ligne = r.ligne;
  const agent = ligne && ligne.agentId ? agentParId(ligne.agentId) : null;
  let corps = '';
  if (agent) {
    const postes = state.postes.filter(x => agent.qualifications.indexOf(x.id) !== -1)
      .sort((a, b) => tri(a.nom, b.nom));
    corps += `<div class="g-pick-titre">Postes autorisés pour ${esc(agent.nom)}</div>`;
    corps += postes.length ? postes.map(x => itemPoste(x, ligne, agent.id)).join('')
      : '<div class="g-pick-vide">Aucun poste autorisé : ajoutez-en dans « Agents ».</div>';
    corps += `<div class="g-pick-titre">Autres agents qualifiés pour « ${esc(p.nom)} »</div>`;
    const autres = state.agents.filter(a => a.id !== agent.id && a.qualifications.indexOf(p.id) !== -1 && a.actif
        && (!ligneDe(dateCourante, a.id) || agent.qualifications.indexOf(ligneDe(dateCourante, a.id).posteId) !== -1))
      .sort((a, b) => tri(a.nom, b.nom)).slice(0, 12);
    corps += autres.length ? autres.map(a => {
      const ou = ligneDe(dateCourante, a.id);
      const occupe = ou ? (posteParId(ou.posteId) || {}).nom : '';
      return `<div class="g-pick-item"><span class="g-p-nom">${esc(a.nom)}</span>
        <span class="g-p-occ">${occupe ? esc(occupe) : 'libre'}</span>
        <button class="g-p-swap" data-permuter="${esc(a.id)}">${ou ? 'Permuter' : 'Placer'}</button></div>`;
    }).join('') : '<div class="g-pick-vide">Aucun autre agent qualifié.</div>';
  } else {
    corps += `<div class="g-pick-titre">Agents disponibles qualifiés pour « ${esc(p.nom)} »</div>`;
    const dispo = state.agents.filter(a => a.actif && a.qualifications.indexOf(p.id) !== -1 && !ligneDe(dateCourante, a.id))
      .sort((a, b) => tri(a.nom, b.nom));
    corps += dispo.length ? dispo.map(a => `<div class="g-pick-item"><span class="g-p-nom">${esc(a.nom)}</span>
      <button class="g-p-swap" data-placer="${esc(a.id)}">Placer</button></div>`).join('')
      : '<div class="g-pick-vide">Aucun agent disponible pour ce poste. Utilisez « Permuter » avec un agent déjà affecté.</div>';
    const affectes = state.agents.filter(a => a.actif && a.qualifications.indexOf(p.id) !== -1 && ligneDe(dateCourante, a.id))
      .sort((a, b) => tri(a.nom, b.nom)).slice(0, 12);
    if (affectes.length) {
      corps += `<div class="g-pick-titre">Déjà affectés — permuter</div>`;
      corps += affectes.map(a => {
        const ou = ligneDe(dateCourante, a.id);
        return `<div class="g-pick-item"><span class="g-p-nom">${esc(a.nom)}</span>
          <span class="g-p-occ">${esc((posteParId(ou.posteId) || {}).nom || '')}</span>
          <button class="g-p-swap" data-permuter="${esc(a.id)}">Permuter</button></div>`;
      }).join('');
    }
  }
  const pied = ligne
    ? `<button class="g-btn" data-verrou-ligne="1">${ligne.verrou ? 'Déverrouiller' : 'Verrouiller'} la ligne</button>
       <button class="g-btn" data-retirer="1">Retirer l'agent</button>`
    : `<button class="g-btn" data-retirer="1" disabled>Retirer l'agent</button>`;
  el.innerHTML = `<div class="g-pick-tete"><div><div class="g-pick-nom">${esc(agent ? agent.nom : 'Poste vacant')}</div>
      <div class="g-pick-sous">${esc(p.nom)} · ${esc(p.zone)} · ${occupants(dateCourante, p.id).length}/${p.effectif}</div></div>
      <button class="g-pick-fermer" data-fermer-picker aria-label="Fermer">×</button></div>
    <div class="g-pick-liste">${corps}</div><div class="g-pick-pied">${pied}</div>`;
  el.classList.add('ouvert');
  positionnerPicker(ancre);
  pickerContext = { i, ancre };
}
function ouvrirPickerReserve(agentId, ancre) {
  const a = agentParId(agentId);
  if (!a) return;
  const el = $('#g-picker');
  const postes = state.postes.filter(x => a.qualifications.indexOf(x.id) !== -1).sort((x, y) => tri(x.nom, y.nom));
  const corps = `<div class="g-pick-titre">Donner un poste à ${esc(a.nom)}</div>` + (postes.length
    ? postes.map(x => itemPoste(x, null, a.id)).join('')
    : '<div class="g-pick-vide">Aucun poste autorisé pour cet agent.</div>');
  el.innerHTML = `<div class="g-pick-tete"><div><div class="g-pick-nom">${esc(a.nom)}</div>
      <div class="g-pick-sous">Non affecté aujourd'hui</div></div>
      <button class="g-pick-fermer" data-fermer-picker aria-label="Fermer">×</button></div>
    <div class="g-pick-liste">${corps}</div><div class="g-pick-pied"><button class="g-btn" data-fermer-picker>Fermer</button></div>`;
  el.classList.add('ouvert');
  positionnerPicker(ancre);
  pickerContext = { agentId, ancre, reserve: true };
}
/* ================================================================
   Modales (Bootstrap si présent, repli autonome sinon) + événements
   ================================================================ */
let modalOuverte = null;
/* ---------- navigation du bandeau ---------- */
function marquerNav(cle) {
  const dispo = $$('.g-nav-lien').map(b => b.dataset.nav);
  const cible = dispo.indexOf(cle) >= 0 ? cle : 'feuille';
  $$('.g-nav-lien').forEach(b => b.classList.toggle('actif', b.dataset.nav === cible));
}

function ouvrirModale(id) {
  fermerPicker();
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.add('g-ouvert');
  m.setAttribute('aria-hidden', 'false');
  $('#g-backdrop').classList.add('ouvert');
  modalOuverte = id;
  marquerNav(id.replace(/^m-/, ''));
  const premier = m.querySelector('input, select, button');
  if (premier) setTimeout(() => premier.focus(), 30);
}
function fermerModale() {
  if (!modalOuverte) return;
  const m = document.getElementById(modalOuverte);
  if (m) { m.classList.remove('g-ouvert'); m.setAttribute('aria-hidden', 'true'); }
  $('#g-backdrop').classList.remove('ouvert');
  modalOuverte = null;
  marquerNav('feuille');
}
function ouvrirMessage(titre, html, type) {
  let m = document.getElementById('m-msg');
  if (!m) {
    m = document.createElement('div');
    m.className = 'modal'; m.id = 'm-msg'; m.tabIndex = -1;
    m.innerHTML = `<div class="modal-dialog"><div class="modal-content">
      <div class="modal-header"><h5 class="modal-title" id="m-msg-titre"></h5><button class="btn-close" data-fermer aria-label="Fermer"></button></div>
      <div class="modal-body" id="m-msg-corps"></div>
      <div class="modal-footer"><button class="btn btn-sm btn-primary" data-fermer>Fermer</button></div></div></div>`;
    document.body.appendChild(m);
  }
  $('#m-msg-titre').textContent = titre;
  $('#m-msg-corps').innerHTML = `<div class="${type === 'ok' ? 'g-msg ok' : 'g-msg'}">${html}</div>`;
  ouvrirModale('m-msg');
}
const AIDE = `<p>Cette page <b>est</b> la feuille d'affectation. Rien d'autre : la date, la vacation et les actions en haut, la feuille en dessous.</p>
<h4>Corriger avant d'envoyer</h4>
<ul>
  <li><b>Nom</b> : cliquez sur un nom pour le corriger (une lecture de la feuille papier, par exemple). La correction est enregistrée.</li>
  <li><b>Poste</b> : cliquez sur la cellule du poste. La liste des postes autorisés pour l'agent s'ouvre. Un poste libre se choisit d'un clic ; un poste complet propose <b>⇄</b> pour permuter avec la personne qui l'occupe.</li>
  <li><b>Renfort / Rotation</b> : cliquez pour modifier le texte de la ligne.</li>
  <li><b>Verrou</b> : passez sur le numéro de ligne, cliquez sur le crayon pour verrouiller la ligne. Une ligne verrouillée est conservée telle quelle à la prochaine génération.</li>
  <li><b>Poste vacant</b> : la ligne s'affiche en rouge. Cliquez dessus pour placer un agent disponible, ou utilisez la liste des agents non affectés sous la feuille.</li>
</ul>
<h4>Générer</h4>
<p><b>Générer</b> remplit chaque poste à son effectif avec des agents qualifiés, sans jamais affecter deux fois la même personne, en évitant de reprendre le poste de la veille. Les lignes verrouillées sont conservées.</p>
<h4>Envoyer</h4>
<ul>
  <li><b>Enregistrer en image</b> : produit un PNG de la feuille telle qu'elle est affichée, à envoyer sur WhatsApp ou à joindre à un message.</li>
  <li><b>Imprimer</b> : mise en page A4 paysage, sans la barre d'outils.</li>
  <li><b>Historique, exports et réglages</b> : CSV, Excel, et les journées déjà générées.</li>
</ul>
<h4>Agents et postes</h4>
<p>Les boutons <b>Agents</b> et <b>Postes</b> ouvrent des fenêtres de gestion : qualifications, effectifs, équipes. Aucune ne quitte la feuille.</p>
<h4>Vos données</h4>
<p>Cette page s'ouvre avec un jeu de <b>démonstration</b> : des noms et des postes inventés, pour montrer le fonctionnement. Vos vraies données ne sont pas dans le site.</p>
<ul>
  <li><b>Importer</b> (dans le bouton <b>⚙</b>) : chargez votre propre fichier. Une sauvegarde <b>JSON</b> reprend tout (équipes, postes, agents, journées) ; un <b>CSV</b> à deux colonnes <b>nom;postes</b> charge un roster, les postes étant séparés par <b>|</b>.</li>
  <li><b>Exporter une sauvegarde</b> : un fichier JSON à garder, à recharger ici ou sur un autre appareil.</li>
  <li><b>Exporter le roster</b> : vos agents et leurs postes en CSV, modifiable dans Excel.</li>
</ul>
<p>Le fichier est lu par le navigateur, sur votre appareil. Rien n'est envoyé à un serveur, et rien ne part sur GitHub.</p>`;

function rendreAide() { $('#m-aide-corps').innerHTML = AIDE; }

/* ---------- événements ---------- */
function indexDe(cible) { return parseInt(cible.closest('tr').dataset.i, 10); }

function brancherEvenements() {
  document.addEventListener('click', e => {
    const fermer = e.target.closest('[data-fermer]');
    if (fermer) { e.preventDefault(); fermerModale(); return; }
    if (e.target.closest('#g-backdrop')) { fermerModale(); return; }

    /* barre d'outils */
    if (e.target.closest('#g-generer') || e.target.closest('[data-action="generer"]')) { actionGenerer(); return; }
    if (e.target.closest('#g-image')) { exporterImage(); return; }
    if (e.target.closest('#g-imprimer')) { window.print(); return; }
    if (e.target.closest('#g-agents')) { rendreAgentsModale(); ouvrirModale('m-agents'); return; }
    if (e.target.closest('#g-postes')) { rendrePostesModale(); ouvrirModale('m-postes'); return; }
    if (e.target.closest('#g-plus')) { rendrePlusModale(); ouvrirModale('m-plus'); return; }
    if (e.target.closest('#g-aide')) { rendreAide(); ouvrirModale('m-aide'); return; }
    if (e.target.closest('#g-nav-feuille')) { fermerModale(); marquerNav('feuille'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }

    /* sélecteur de poste */
    if (e.target.closest('[data-fermer-picker]')) { fermerPicker(); return; }
    const choisir = e.target.closest('[data-choisir]');
    if (choisir && pickerContext && !pickerContext.reserve) { changerPoste(pickerContext.i, choisir.dataset.choisir); fermerPicker(); return; }
    const placer = e.target.closest('[data-placer]');
    if (placer && pickerContext && !pickerContext.reserve) { placerAgent(pickerContext.i, placer.dataset.placer); fermerPicker(); return; }
    const permuterBtn = e.target.closest('[data-permuter]');
    if (permuterBtn && pickerContext && !pickerContext.reserve) {
      const cible = ligneDe(dateCourante, permuterBtn.dataset.permuter);
      const source = lignePour(pickerContext.i);
      if (source && source.ligne && cible) permuter(source.ligne, cible);
      else if (source && cible) placerAgent(pickerContext.i, permuterBtn.dataset.permuter);
      fermerPicker(); return;
    }
    const verrouLigne = e.target.closest('[data-verrou-ligne]');
    if (verrouLigne && pickerContext && !pickerContext.reserve) {
      const r = lignePour(pickerContext.i); if (r && r.ligne) basculerVerrou(r.ligne); fermerPicker(); return;
    }
    const retirer = e.target.closest('[data-retirer]');
    if (retirer && pickerContext && !pickerContext.reserve) {
      const r = lignePour(pickerContext.i); if (r && r.ligne) retirerLigne(r.ligne); fermerPicker(); return;
    }
    if (e.target.closest('#g-picker') === null && pickerContext) fermerPicker();

    /* feuille */
    const num = e.target.closest('[data-action="verrou"]');
    if (num) {
      const r = lignePour(parseInt(num.dataset.i, 10));
      if (r && r.ligne) basculerVerrou(r.ligne); else ouvrirMessage('Poste vacant', 'Affectez d\'abord un agent à cette ligne, puis verrouillez-la.');
      return;
    }
    const tdPoste = e.target.closest('td[data-action="poste"]');
    if (tdPoste) { ouvrirPickerLigne(indexDe(tdPoste), tdPoste); return; }
    const tdNom = e.target.closest('td[data-action="nom"]');
    if (tdNom) {
      const r = lignePour(indexDe(tdNom));
      if (!r || !r.ligne || !r.ligne.agentId) { if (r) ouvrirPickerLigne(indexDe(tdNom), tdNom); return; }
      const a = agentParId(r.ligne.agentId);
      if (a) editerTexte(tdNom, a.nom, v => renommerAgent(a.id, v));
      return;
    }
    const tdRenf = e.target.closest('td[data-action="renfort"]');
    if (tdRenf) {
      const r = lignePour(indexDe(tdRenf));
      if (!r || !r.ligne) { ouvrirMessage('Poste vacant', 'Affectez d\'abord un agent à cette ligne.'); return; }
      const courant = r.ligne.renfort || r.poste.renfort || '';
      editerTexte(tdRenf, courant, v => { r.ligne.renfort = v; r.ligne.renfortManuel = true; apresChangement(); });
      return;
    }
    const chipReserve = e.target.closest('[data-action="placer"]');
    if (chipReserve) { ouvrirPickerReserve(chipReserve.dataset.agent, chipReserve); return; }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (pickerContext) fermerPicker(); else if (modalOuverte) fermerModale(); }
  });

  const champFichier = $('#g-fichier');
  if (champFichier) champFichier.addEventListener('change', e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    importerFichier(f);
  });
  $('#g-date').addEventListener('change', e => {
    if (!e.target.value) return;
    dateCourante = e.target.value;
    fermerPicker();
    rendre();
  });
  $('#g-vacation').addEventListener('change', e => {
    const j = state.jours[dateCourante] || (state.jours[dateCourante] = { lignes: [], vacation: e.target.value, genereLe: new Date().toISOString() });
    j.vacation = e.target.value;
    sauver(); rendre();
  });
  window.addEventListener('resize', () => { if (pickerContext) fermerPicker(); });
  window.addEventListener('scroll', () => { if (pickerContext) fermerPicker(); }, true);
}

function actionGenerer() {
  const n = generer(dateCourante);
  rendre();
  if (!n) ouvrirMessage('Rien à générer', 'Aucun agent actif ou aucun poste ouvert pour cette date. Vérifiez les agents et les effectifs des postes.', '');
}
/* ================================================================
   Gestion des agents et des postes — en fenêtres, jamais en page.
   ================================================================ */
function rendreAgentsModale() {
  const agents = state.agents.slice().sort((a, b) => tri(a.nom, b.nom));
  const lignes = agents.map(a => {
    const q = a.qualifications.length;
    return `<tr data-ligne-agent="${esc(a.id)}">
      <td><input class="form-control form-control-sm" data-agent-nom="${esc(a.id)}" value="${esc(a.nom)}"></td>
      <td><button class="btn btn-sm btn-outline-secondary" data-agent-qual="${esc(a.id)}">${q} poste${q > 1 ? 's' : ''}</button></td>
      <td style="text-align:center"><input type="checkbox" data-agent-actif="${esc(a.id)}"${a.actif ? ' checked' : ''}></td>
      <td style="text-align:right"><button class="g-suppr" data-agent-suppr="${esc(a.id)}" title="Supprimer cet agent">×</button></td>
    </tr>
    <tr data-qual-row="${esc(a.id)}" hidden><td colspan="4"><div class="g-qual">${state.postes.map(p =>
      `<label><input type="checkbox" data-agent-qual-poste="${esc(a.id)}" value="${esc(p.id)}"${a.qualifications.indexOf(p.id) !== -1 ? ' checked' : ''}> ${esc(p.nom)}</label>`).join('')}</div></td></tr>`;
  }).join('');
  $('#m-agents-corps').innerHTML = `
    <div class="d-flex align-items-center justify-content-between mb-2" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
      <span class="small text-muted">Cochez les postes autorisés de chaque agent. Les noms peuvent être corrigés directement.</span>
      <button class="btn btn-sm btn-primary" data-agent-ajout>Ajouter un agent</button>
    </div>
    <table class="table g-tab-agents">
      <thead><tr><th style="width:46%">Nom &amp; prénom</th><th style="width:18%">Postes autorisés</th><th style="width:10%;text-align:center">Actif</th><th></th></tr></thead>
      <tbody>${lignes}</tbody>
    </table>`;
  const actifs = state.agents.filter(a => a.actif).length;
  $('#m-agents-info').textContent = `${state.agents.length} agents · ${actifs} actifs · ${state.postes.length} postes`;
}
function rendrePostesModale() {
  const postes = postesOrdonnes();
  const lignes = postes.map(p => `<tr data-ligne-poste="${esc(p.id)}">
      <td><input class="form-control form-control-sm" data-poste-nom="${esc(p.id)}" value="${esc(p.nom)}"></td>
      <td><select class="form-select form-select-sm" data-poste-equipe="${esc(p.id)}">${state.equipes.map(e => `<option value="${esc(e.id)}"${e.id === p.equipe ? ' selected' : ''}>${esc(e.nom)}</option>`).join('')}</select></td>
      <td><select class="form-select form-select-sm" data-poste-zone="${esc(p.id)}">${ZONES.map(z => `<option value="${esc(z)}"${z === p.zone ? ' selected' : ''}>${esc(z)}</option>`).join('')}</select></td>
      <td><input class="form-control form-control-sm" data-poste-zona="${esc(p.id)}" value="${esc(p.zoneAff)}"></td>
      <td><input class="form-control form-control-sm" type="number" min="0" max="40" data-poste-effectif="${esc(p.id)}" value="${p.effectif}" style="width:74px"></td>
      <td><input class="form-control form-control-sm" type="number" min="1" max="5" data-poste-pen="${esc(p.id)}" value="${p.penibilite}" style="width:64px"></td>
      <td><input class="form-control form-control-sm" data-poste-renfort="${esc(p.id)}" value="${esc(p.renfort || '')}"></td>
      <td style="text-align:right"><button class="g-suppr" data-poste-suppr="${esc(p.id)}" title="Supprimer ce poste">×</button></td>
    </tr>`).join('');
  const equipes = state.equipes.map(e => `<tr data-ligne-equipe="${esc(e.id)}">
      <td><input class="form-control form-control-sm" data-equipe-nom="${esc(e.id)}" value="${esc(e.nom)}"></td>
      <td><input class="form-control form-control-sm" data-equipe-lib="${esc(e.id)}" value="${esc(e.libelle)}"></td>
      <td></td>
    </tr>`).join('');
  const places = state.postes.reduce((s, p) => s + p.effectif, 0);
  $('#m-postes-corps').innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:10px">
      <span class="small text-muted">Effectif = nombre de personnes attendues sur le poste. L'ordre des postes suit celui de la feuille.</span>
      <button class="btn btn-sm btn-primary" data-poste-ajout>Ajouter un poste</button>
    </div>
    <table class="table g-tab-agents">
      <thead><tr><th style="width:19%">Poste</th><th style="width:16%">Équipe</th><th style="width:7%">Zone</th><th style="width:16%">Zone d'affectation</th><th style="width:6%">Eff.</th><th style="width:6%">Pén.</th><th style="width:25%">Renfort / Rotation</th><th style="width:5%"></th></tr></thead>
      <tbody>${lignes}</tbody>
    </table>
    <h4 style="font-family:var(--serif);font-size:14px;margin:18px 0 6px">Chefs de zone (en-têtes de la feuille)</h4>
    <table class="table g-tab-agents">
      <thead><tr><th style="width:46%">Nom du chef</th><th>Libellé affiché</th><th></th></tr></thead>
      <tbody>${equipes}</tbody>
    </table>`;
  $('#m-postes-info').textContent = `${state.postes.length} postes · ${places} places · ${state.agents.length} agents`;
}
function rendrePlusModale() {
  const jours = Object.keys(state.jours).filter(d => lignesDuJour(d).length).sort().reverse();
  const hist = jours.map(d => {
    const a = analyser(d);
    return `<tr><td>${esc(dateCourt(d))}</td><td>${esc(vacationDuJour(d))}</td>
      <td>${a.postesComplets}/${a.totalPostes}</td><td>${a.affectes}</td>
      <td style="text-align:right"><button class="btn btn-sm btn-outline-secondary" data-ouvrir-jour="${esc(d)}">Ouvrir</button></td></tr>`;
  }).join('') || '<tr><td colspan="5" class="text-muted">Aucune journée générée pour le moment.</td></tr>';
  $('#m-plus-corps').innerHTML = `
    <h4 style="font-family:var(--serif);font-size:14px;margin:0 0 6px">Historique des journées</h4>
    <table class="g-hist"><thead><tr><th>Date</th><th>Vacation</th><th>Postes remplis</th><th>Agents</th><th></th></tr></thead><tbody>${hist}</tbody></table>
    <h4 style="font-family:var(--serif);font-size:14px;margin:18px 0 6px">Mes données</h4>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-sm btn-outline-secondary" data-import>Importer (JSON ou CSV)</button>
      <button class="btn btn-sm btn-outline-secondary" data-export-json>Exporter une sauvegarde (JSON)</button>
      <button class="btn btn-sm btn-outline-secondary" data-export-roster>Exporter le roster (CSV)</button>
    </div>
    <p class="small text-muted" style="margin:8px 0 0">Le fichier est lu dans votre navigateur. Vos noms, postes et journées ne sont jamais envoyés au site ni à GitHub.</p>
    <h4 style="font-family:var(--serif);font-size:14px;margin:18px 0 6px">Exports de la feuille</h4>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-sm btn-outline-secondary" data-export="csv">Exporter en CSV</button>
      <button class="btn btn-sm btn-outline-secondary" data-export="excel">Exporter en Excel</button>
      <button class="btn btn-sm btn-outline-secondary" data-export="image">Enregistrer en image (PNG)</button>
      <button class="btn btn-sm btn-outline-secondary" data-aide>Comment ça marche</button>
    </div>
    <h4 style="font-family:var(--serif);font-size:14px;margin:18px 0 6px">Réglages de la feuille</h4>
    <div class="row">
      <div class="col-6"><label class="form-label">Chef de groupe</label><input class="form-control form-control-sm" id="reg-chef" value="${esc(state.reglages.chefGroupe)}"></div>
      <div class="col-6"><label class="form-label">Site</label><input class="form-control form-control-sm" id="reg-site" value="${esc(state.reglages.site)}"></div>
    </div>
    <div class="row" style="margin-top:10px">
      <div class="col-6"><label class="form-label">Vacation par défaut</label><select class="form-select form-select-sm" id="reg-vacation">${VACATIONS.map(v => `<option value="${esc(v)}"${v === state.reglages.vacation ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></div>
    </div>
    <p class="small text-muted" style="margin-top:12px">Les données restent sur cet appareil (navigateur). Aucun serveur, aucun compte.</p>`;
}
function brancherModales() {
  const mAgents = $('#m-agents'), mPostes = $('#m-postes'), mPlus = $('#m-plus');
  mAgents.addEventListener('change', e => {
    const nom = e.target.dataset.agentNom, actif = e.target.dataset.agentActif, q = e.target.dataset.agentQualPoste;
    if (nom) { const a = agentParId(nom); if (a) { a.nom = e.target.value.trim() || a.nom; sauver(); rendre(); } }
    if (actif) { const a = agentParId(actif); if (a) { a.actif = e.target.checked; sauver(); rendre(); } }
    if (q) {
      const a = agentParId(q); const p = e.target.value;
      if (a) { if (e.target.checked) { if (a.qualifications.indexOf(p) === -1) a.qualifications.push(p); } else a.qualifications = a.qualifications.filter(x => x !== p); sauver(); }
      const btn = mAgents.querySelector(`[data-agent-qual="${q}"]`);
      if (btn && a) btn.textContent = a.qualifications.length + ' poste' + (a.qualifications.length > 1 ? 's' : '');
    }
  });
  mAgents.addEventListener('click', e => {
    const qual = e.target.closest('[data-agent-qual]');
    if (qual) { const row = mAgents.querySelector(`[data-qual-row="${qual.dataset.agentQual}"]`); if (row) row.hidden = !row.hidden; return; }
    const suppr = e.target.closest('[data-agent-suppr]');
    if (suppr) {
      const a = agentParId(suppr.dataset.agentSuppr);
      if (a && confirm('Supprimer ' + a.nom + ' ? Ses affectations passées restent en historique, mais il ne sera plus proposé.')) {
        state.agents = state.agents.filter(x => x.id !== a.id);
        Object.keys(state.jours).forEach(d => { state.jours[d].lignes.forEach(l => { if (l.agentId === a.id) l.agentId = null; }); });
        sauver(); rendre(); rendreAgentsModale();
      }
      return;
    }
    if (e.target.closest('[data-agent-ajout]')) {
      const a = { id: uid('a'), nom: 'Nouvel agent', qualifications: [], actif: true };
      state.agents.push(a); sauver(); rendre(); rendreAgentsModale();
      const inp = mAgents.querySelector(`[data-agent-nom="${a.id}"]`); if (inp) { inp.focus(); inp.select(); }
      return;
    }
  });
  mPostes.addEventListener('change', e => {
    const d = e.target.dataset, p = posteParId(d.posteNom || d.posteEquipe || d.posteZone || d.posteZona || d.posteEffectif || d.postePen || d.posteRenfort
      || d.equipeNom || d.equipeLib);
    if (!p) return;
    if (d.posteNom) p.nom = e.target.value;
    if (d.posteEquipe) p.equipe = e.target.value;
    if (d.posteZone) p.zone = e.target.value;
    if (d.posteZona) p.zoneAff = e.target.value;
    if (d.posteEffectif) p.effectif = Math.max(0, parseInt(e.target.value, 10) || 0);
    if (d.postePen) p.penibilite = Math.min(5, Math.max(1, parseInt(e.target.value, 10) || 3));
    if (d.posteRenfort) p.renfort = e.target.value;
    sauver(); rendre();
    $('#m-postes-info').textContent = `${state.postes.length} postes · ${state.postes.reduce((s, x) => s + x.effectif, 0)} places · ${state.agents.length} agents`;
  });
  mPostes.addEventListener('change', e => {
    const d = e.target.dataset, eq = equipeParId(d.equipeNom || d.equipeLib);
    if (!eq) return;
    if (d.equipeNom) eq.nom = e.target.value;
    if (d.equipeLib) eq.libelle = e.target.value;
    if (d.equipeNom && state.reglages.chefGroupe === '') state.reglages.chefGroupe = e.target.value;
    sauver(); rendre();
  });
  mPostes.addEventListener('click', e => {
    const suppr = e.target.closest('[data-poste-suppr]');
    if (suppr) {
      const p = posteParId(suppr.dataset.posteSuppr);
      if (p && confirm(`Supprimer le poste « ${p.nom} » ?`)) {
        state.postes = state.postes.filter(x => x.id !== p.id);
        state.agents.forEach(a => { a.qualifications = a.qualifications.filter(q => q !== p.id); });
        Object.keys(state.jours).forEach(d => { state.jours[d].lignes = state.jours[d].lignes.filter(l => l.posteId !== p.id); });
        sauver(); rendre(); rendrePostesModale();
      }
      return;
    }
    if (e.target.closest('[data-poste-ajout]')) {
      const p = { id: uid('p'), nom: 'Nouveau poste', equipe: (state.equipes[0] || {}).id, zone: ZONES[0], zoneAff: '', effectif: 1, penibilite: 3, renfort: '' };
      state.postes.push(p); sauver(); rendre(); rendrePostesModale();
      return;
    }
  });
  mPlus.addEventListener('click', e => {
    const jour = e.target.closest('[data-ouvrir-jour]');
    if (jour) { dateCourante = jour.dataset.ouvrirJour; fermerModale(); rendre(); return; }
    const exp = e.target.closest('[data-export]');
    if (exp) {
      if (exp.dataset.export === 'csv') exporterCSV();
      if (exp.dataset.export === 'excel') exporterExcel();
      if (exp.dataset.export === 'image') { fermerModale(); exporterImage(); }
      return;
    }
    if (e.target.closest('[data-aide]')) { fermerModale(); rendreAide(); ouvrirModale('m-aide'); return; }
    if (e.target.closest('[data-import]')) { fermerModale(); const f = $('#g-fichier'); if (f) f.click(); return; }
    if (e.target.closest('[data-export-json]')) { exporterSauvegarde(); return; }
    if (e.target.closest('[data-export-roster]')) { exporterRosterCSV(); return; }
  });
  mPlus.addEventListener('change', e => {
    if (e.target.id === 'reg-chef') { state.reglages.chefGroupe = e.target.value; sauver(); rendre(); }
    if (e.target.id === 'reg-site') { state.reglages.site = e.target.value; sauver(); rendre(); }
    if (e.target.id === 'reg-vacation') { state.reglages.vacation = e.target.value; sauver(); }
  });
}
/* ================================================================
   Mes données : import depuis un fichier, export d'une sauvegarde.
   Le fichier est lu dans le navigateur ; rien n'est envoyé nulle part.
   ================================================================ */
function exporterSauvegarde() {
  const copie = JSON.parse(JSON.stringify(state));
  copie.application = 'gestion-affectation';
  copie.exporteLe = new Date().toISOString();
  telecharger(new Blob([JSON.stringify(copie, null, 2)], { type: 'application/json' }),
    `sauvegarde-affectation-${isoDe(new Date())}.json`);
  ouvrirMessage('Sauvegarde enregistrée',
    'Le fichier JSON contient vos équipes, vos postes, vos agents et les journées générées. Gardez-le : il permet de tout retrouver, ici ou sur un autre appareil, avec <b>Importer</b>.', 'ok');
}
function exporterRosterCSV() {
  const lignes = ['nom;postes'];
  state.agents.slice().sort((a, b) => tri(a.nom, b.nom)).forEach(a => {
    const noms = a.qualifications.map(id => (posteParId(id) || {}).nom).filter(Boolean).join('|');
    lignes.push('"' + String(a.nom).replace(/"/g, '""') + '";"' + noms.replace(/"/g, '""') + '"');
  });
  telecharger(new Blob(['\uFEFF' + lignes.join('\r\n')], { type: 'text/csv;charset=utf-8' }),
    `roster-agents-${isoDe(new Date())}.csv`);
  ouvrirMessage('Roster exporté',
    'Deux colonnes : <b>nom</b> et <b>postes</b> (les postes autorisés, séparés par <b>|</b>). Modifiable dans Excel, puis réimportable avec <b>Importer</b>.', 'ok');
}
function decouperCSV(ligne, sep) {
  const champs = []; let cour = ''; let guillemet = false;
  for (let i = 0; i < ligne.length; i++) {
    const c = ligne[i];
    if (guillemet) {
      if (c === '"' && ligne[i + 1] === '"') { cour += '"'; i++; }
      else if (c === '"') guillemet = false;
      else cour += c;
    } else if (c === '"') guillemet = true;
    else if (c === sep) { champs.push(cour); cour = ''; }
    else cour += c;
  }
  champs.push(cour);
  return champs.map(v => v.trim());
}
function importerFichier(fichier) {
  if (!fichier) return;
  const lecteur = new FileReader();
  lecteur.onload = () => {
    const texte = String(lecteur.result || '');
    const nom = (fichier.name || '').toLowerCase();
    try {
      if (nom.endsWith('.json') || texte.trim().charAt(0) === '{') importerJSON(texte);
      else importerCSV(texte);
    } catch (err) {
      ouvrirMessage('Import impossible',
        "Le fichier n'a pas pu être lu : " + esc(err && err.message ? err.message : 'format non reconnu') +
        '. Utilisez une sauvegarde JSON exportée depuis cette page, ou un CSV à deux colonnes : <b>nom;postes</b>.', '');
    }
  };
  lecteur.readAsText(fichier, 'utf-8');
}
function importerJSON(texte) {
  const d = JSON.parse(texte);
  if (!d || !Array.isArray(d.agents) || !Array.isArray(d.postes)) throw new Error('il manque les listes agents et postes');
  if (!confirm('Remplacer les données affichées par celles du fichier ? Les données actuelles de ce navigateur seront perdues.')) return;
  d.demo = false;
  state = normaliser(d);
  sauver(); rendre(); rendrePlusModale();
  ouvrirMessage('Import terminé',
    `<b>${state.agents.length}</b> agents et <b>${state.postes.length}</b> postes chargés. Vos données restent dans ce navigateur : ni le site ni GitHub ne les reçoivent.`, 'ok');
}
function importerCSV(texte) {
  const lignes = texte.split(/\r?\n/).filter(l => l.trim());
  if (!lignes.length) throw new Error('fichier vide');
  const sep = (lignes[0].indexOf(';') >= 0) ? ';' : (lignes[0].indexOf(',') >= 0 ? ',' : '\t');
  let debut = 0;
  const tete = decouperCSV(lignes[0], sep);
  if (/^nom$/i.test(tete[0])) debut = 1;
  const nomsPostes = [];
  const brutes = [];
  for (let i = debut; i < lignes.length; i++) {
    const c = decouperCSV(lignes[i], sep);
    const nom = (c[0] || '').trim();
    if (!nom) continue;
    const postes = (c[1] || '').split('|').map(v => v.trim()).filter(Boolean);
    postes.forEach(x => { if (nomsPostes.indexOf(x) === -1) nomsPostes.push(x); });
    brutes.push({ nom, postes });
  }
  if (!brutes.length) throw new Error('aucun agent dans le fichier');
  if (!confirm(`Remplacer les données affichées par ce roster de ${brutes.length} agents ? Les données actuelles de ce navigateur seront perdues.`)) return;
  const equipe = { id: 'e1', nom: 'Mon équipe', libelle: 'Roster importé', couleur: '#7b6bb5' };
  const postes = nomsPostes.map((nom, i) => ({
    id: 'p' + pad(i + 1), nom, equipe: 'e1', zone: ZONES[0], zoneAff: '', effectif: 1, penibilite: 3, renfort: ''
  }));
  const parNom = new Map(postes.map(p => [p.nom, p.id]));
  const agents = brutes.map((b, i) => ({
    id: 'a' + pad(i + 1), nom: b.nom, actif: true,
    qualifications: b.postes.map(n => parNom.get(n)).filter(Boolean)
  }));
  agents.forEach(a => a.qualifications.forEach(id => { const p = postes.find(x => x.id === id); if (p) p.effectif = Math.max(p.effectif, 1); }));
  postes.forEach(p => { p.effectif = Math.max(1, agents.filter(a => a.qualifications.indexOf(p.id) >= 0).length); });
  state = normaliser({ demo: false, reglages: { chefGroupe: '', site: 'Mon site', vacation: VACATIONS[0] },
    equipes: [equipe], postes, agents, jours: {} });
  sauver(); rendre(); rendrePlusModale();
  ouvrirMessage('Roster importé',
    `<b>${agents.length}</b> agents et <b>${postes.length}</b> postes chargés depuis le CSV. Vérifiez les effectifs dans <b>Postes</b> : ils ont été réglés sur le nombre d'agents qualifiés. Rien n'est envoyé sur le réseau.`, 'ok');
}

/* ================================================================
   Exports : image PNG, CSV, Excel, impression
   ================================================================ */
function lignesExport() {
  const rows = slots(dateCourante);
  const vac = vacationDuJour(dateCourante);
  return rows.map((r, i) => {
    const a = r.ligne && r.ligne.agentId ? agentParId(r.ligne.agentId) : null;
    return {
      vacation: vac, zone: r.poste.zone, zoneAff: r.poste.zoneAff, num: i + 1,
      chef: nomEquipe(r.poste.equipe), nom: a ? a.nom : '', poste: r.poste.nom,
      renfort: (r.ligne && r.ligne.renfort) || r.poste.renfort || ''
    };
  });
}
function telecharger(blob, nom) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nom;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function exporterCSV() {
  const entete = ['Vacation', "Zone", "Zones d'affectations", 'N°', "Chef d'équipe / Chef de zone", 'Nom & prénom du poste', "Poste d'affectation", 'Renfort / Rotation'];
  const echappe = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const lignes = [entete.map(echappe).join(';')];
  lignesExport().forEach(l => lignes.push([l.vacation, l.zone, l.zoneAff, l.num, l.chef, l.nom, l.poste, l.renfort].map(echappe).join(';')));
  telecharger(new Blob(['\uFEFF' + lignes.join('\r\n')], { type: 'text/csv;charset=utf-8' }), `affectation-${dateCourante}.csv`);
}
function exporterExcel() {
  const entete = ['Vacation', "Zone", "Zones d'affectations", 'N°', "Chef d'équipe / Chef de zone", 'Nom & prénom du poste', "Poste d'affectation", 'Renfort / Rotation'];
  const t = '<table border="1"><thead><tr>' + entete.map(h => `<th>${esc(h)}</th>`).join('') + '</tr></thead><tbody>' +
    lignesExport().map(l => `<tr>${[l.vacation, l.zone, l.zoneAff, l.num, l.chef, l.nom, l.poste, l.renfort].map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('') +
    '</tbody></table>';
  const doc = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8">
    <style>td,th{border:1px solid #999;font-family:Calibri,sans-serif;font-size:11pt;padding:2px 4px}</style></head>
    <body><h3>Feuille d'affectation — ${esc(dateCourt(dateCourante))} — ${esc(state.reglages.site || '')}</h3>${t}</body></html>`;
  telecharger(new Blob(['\uFEFF' + doc], { type: 'application/vnd.ms-excel;charset=utf-8' }), `affectation-${dateCourante}.xls`);
}
async function exporterImage() {
  const el = document.getElementById('feuille');
  const cadre = document.getElementById('g-cadre');
  if (!el || !el.querySelector('table')) { ouvrirMessage('Feuille vide', "Générez d'abord la feuille du jour, puis enregistrez-la en image."); return; }
  if (typeof html2canvas !== 'function') {
    ouvrirMessage('Export image indisponible',
      "La bibliothèque d'export d'image n'a pas pu être chargée (connexion absente). La feuille reste imprimable : utilisez <b>Imprimer</b> puis « Enregistrer au format PDF », ou rechargez la page une fois connecté.");
    return;
  }
  const btn = document.getElementById('g-image');
  const texte = btn.innerHTML;
  btn.disabled = true; btn.innerHTML = 'Préparation…';
  document.body.classList.add('g-capture');
  const ov = cadre ? cadre.style.overflow : '';
  if (cadre) cadre.style.overflow = 'visible';
  try {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const canvas = await html2canvas(el, {
      scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false,
      width: el.scrollWidth, height: el.scrollHeight, windowWidth: document.documentElement.clientWidth,
      scrollX: 0, scrollY: 0
    });
    const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
    if (!blob) throw new Error('canvas vide');
    telecharger(blob, `affectation-${dateCourante}.png`);
    ouvrirMessage('Image enregistrée', `La feuille du ${esc(dateCourt(dateCourante))} a été enregistrée en image PNG (${canvas.width} × ${canvas.height} px). Elle est prête à être envoyée sur WhatsApp ou imprimée.`, 'ok');
  } catch (err) {
    ouvrirMessage("L'export a échoué", "L'image n'a pas pu être produite : " + esc(err && err.message ? err.message : 'erreur inconnue') + ". Utilisez <b>Imprimer</b> pour obtenir un PDF.");
  } finally {
    document.body.classList.remove('g-capture');
    if (cadre) cadre.style.overflow = ov;
    btn.disabled = false; btn.innerHTML = texte;
  }
}

/* ================================================================
   Démarrage
   ================================================================ */
function verifierBootstrap() {
  const d = document.createElement('div');
  d.className = 'd-none';
  document.body.appendChild(d);
  const ok = getComputedStyle(d).display === 'none';
  d.remove();
  document.documentElement.classList.toggle('sans-bs', !ok);
}
function init() {
  charger();
  rendreAide();
  brancherEvenements();
  brancherModales();
  verifierBootstrap();
  if (!lignesDuJour(dateCourante).length) generer(dateCourante);
  rendre();
  const lien = document.getElementById('lien-bootstrap');
  if (lien) { lien.addEventListener('load', verifierBootstrap); lien.addEventListener('error', () => document.documentElement.classList.add('sans-bs')); }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
