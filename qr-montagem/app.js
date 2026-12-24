"use strict";
// Romanzza Montagem (antes "QR de Montagem") — lê o pedido gerado a partir do XML do Builder (pedidos/<n>.json) e mostra a peça no móvel.
// Endereços: #<pedido> = folha do pedido; #<pedido>-p<idPeca> = modo montador (aberto pela etiqueta).
const BASE_URL = "https://agilesolution.com.br/qr-montagem/";
const PEDIDOS = ["120949", "120407", "120252", "121570", "121694", "121709"];   // exemplos fixos (pedidos/*.json)
// Todos os outros pedidos vêm do Agile Portal: o agente da Agile na Romanzza prepara cada pedido e cada etiqueta
// assim que são gerados no Focco, e o portal responde (funciona mesmo com a fábrica fora do ar).
const API = "https://portal.agilesolution.com.br/pub/montagem/romanzza/";
const doPortal = n => !PEDIDOS.includes(String(n));
const alvos = {};   // etiqueta → peça, das consultas ao portal
// resposta: objeto = achou · null = o portal respondeu que não tem (404) · undefined = não deu para perguntar (sem internet, erro)
async function consultar(codigo) {
  try {
    const r = await fetch(API + "etiqueta/" + encodeURIComponent(codigo));
    if (r.ok) return await r.json();
    return r.status === 404 ? null : undefined;
  } catch (e) { return undefined; }
}

const $ = s => document.querySelector(s);
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
// medida da peça com a espessura (a menor) sempre por último: "1827 × 18 × 400" vira "1827 × 400 × 18"
const medida = d => { const v = String(d || "").split("×").map(x => x.trim()); if (v.length !== 3 || v.some(x => isNaN(+x))) return String(d || "");
  const i = v.reduce((m, x, k) => +x < +v[m] ? k : m, 2); return [...v.filter((x, k) => k !== i), v[i]].join(" × "); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cache = {};
let ped = null, movel = null, sel = null, grupoSel = [], aviso = "", portasOcultas = false;

// ---------- 3D ----------
const cv = $("#cv");
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(35, 1, 10, 50000);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 0.85));
const sun = new THREE.DirectionalLight(0xffffff, 0.6); sun.position.set(600, 1200, 1400); scene.add(sun);
const grp = new THREE.Group(); scene.add(grp);
let meshes = [], fantasmas = [], centro = new THREE.Vector3(), raio = 1000;
const ehFrente = p => p && (p.tipo === "porta" || p.tipo === "frente");
const corBase = p => (p && (ehFrente(p) || p.solo)) ? css("--orion") : css("--mdf");
// Peça de CONTEXTO: do pedido irmão (mesmo projeto do Promob), só para mostrar o móvel onde a peça deste pedido entra.
// O agente marca "outroPedido" na peça ou no móvel inteiro. Não conta, não tem etiqueta, não tem clique.
const ctx = p => !!(p && p.ctx);
const proprias = m => m.pecas.filter(p => !ctx(p));

const CONTORNO = 0x1d2321;
function montarCena() {
  grp.clear(); meshes = []; fantasmas = [];
  const bb = new THREE.Box3();
  for (const p of movel.pecas.filter(q => q.box)) {
    const [x0, x1, y0, y1, z0, z1] = p.box;
    const g = new THREE.BoxGeometry(Math.max(x1 - x0, 1), Math.max(y1 - y0, 1), Math.max(z1 - z0, 1));
    const f = ctx(p);
    // fantasma: translúcido, cor neutra, sem escrever profundidade (não esconde as peças do pedido atrás dele)
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: new THREE.Color(css("--mdf")), transparent: true,
      opacity: f ? .16 : 1, depthWrite: !f }));
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    // contorno escuro em toda peça (pedido da Romanzza, 08/12): o montador enxerga a composição de cada frente/porta,
    // como as linhas do Promob, mesmo quando a peça fica translúcida
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: CONTORNO, transparent: true, opacity: f ? .22 : .9 }));
    m.add(e); m.userData = { p, e }; grp.add(m); p.mesh = m;
    if (f) fantasmas.push(m); else { m.material.color.set(corBase(p)); meshes.push(m); }
    bb.expandByPoint(new THREE.Vector3(x0, y0, z0)); bb.expandByPoint(new THREE.Vector3(x1, y1, z1));
  }
  if (bb.isEmpty()) bb.set(new THREE.Vector3(0, 0, 0), new THREE.Vector3(500, 500, 500));
  bb.getCenter(centro); raio = Math.max(bb.getSize(new THREE.Vector3()).length() / 2, 200);
  grp.position.copy(centro).multiplyScalar(-1);
}
function paint() {
  const mont = document.body.classList.contains("montador");
  const selEhFrente = ehFrente(sel);
  for (const m of meshes) {
    const p = m.userData.p, isSel = !!(sel && (p.id === sel.id || grupoSel.includes(p.id)));
    m.material.color.set(isSel ? css("--red") : corBase(p));
    let op = 1;
    if (sel && !isSel) op = mont ? .45 : .55;
    if (ehFrente(p) && !isSel && (portasOcultas || (sel && !selEhFrente))) op = .12;
    m.material.opacity = op; m.material.depthWrite = op > .5; m.userData.e.material.opacity = op < .5 ? (ehFrente(p) ? .7 : .3) : .9;
  }
  for (const m of fantasmas) m.material.color.set(css("--mdf"));   // tema claro/escuro
}

let yaw = -0.55, pitch = 0.32, zoom = 1;
function placeCam() {
  const fit = raio / Math.sin((cam.fov * Math.PI / 180) / 2) * Math.max(1, 0.9 / (cam.aspect || 1));
  const d = fit * zoom * 0.95;
  cam.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d);
  cam.lookAt(0, 0, 0);
}
function resize() { const r = cv.getBoundingClientRect(); if (!r.width) return; renderer.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(r.height, 1); cam.updateProjectionMatrix(); placeCam(); }
new ResizeObserver(resize).observe(cv);
const pts = new Map();
cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); });
cv.addEventListener("pointermove", e => {
  const p = pts.get(e.pointerId); if (!p) return;
  if (pts.size === 2) {
    const [a, b] = [...pts.values()]; const d0 = Math.hypot(a.x - b.x, a.y - b.y);
    p.x = e.clientX; p.y = e.clientY; const d1 = Math.hypot(a.x - b.x, a.y - b.y);
    if (d1 > 0) zoom = Math.min(3, Math.max(.35, zoom * d0 / d1));
  } else {
    yaw -= (e.clientX - p.x) * 0.008; pitch = Math.min(1.35, Math.max(-0.2, pitch + (e.clientY - p.y) * 0.006));
    p.x = e.clientX; p.y = e.clientY;
  }
  placeCam();
});
const ray = new THREE.Raycaster();
cv.addEventListener("pointerup", e => {
  const p = pts.get(e.pointerId); pts.delete(e.pointerId);
  if (p && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 6 && pts.size === 0) {
    const r = cv.getBoundingClientRect();
    ray.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, cam);
    const hits = ray.intersectObjects(meshes, false); const hit = hits.find(h => h.object.material.opacity > .3) || hits[0];
    if (hit) irPeca(hit.object.userData.p.id);
  }
});
cv.addEventListener("pointercancel", e => pts.delete(e.pointerId));
cv.addEventListener("wheel", e => { e.preventDefault(); zoom = Math.min(3, Math.max(.35, zoom * (1 + e.deltaY * 0.001))); placeCam(); }, { passive: false });
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
(function loop(t) {
  if (sel && !reduce) { const k = 1 + .18 * Math.sin(t / 260); meshes.forEach(m => { const p = m.userData.p; if (p.id === sel.id || grupoSel.includes(p.id)) m.material.color.set(css("--red")).multiplyScalar(k); }); }
  renderer.render(scene, cam); requestAnimationFrame(loop);
})(0);

// ---------- 2ª cena 3D: o AMBIENTE (tela dividida) ----------
// Ao ler a etiqueta o montador vê os DOIS: em cima o móvel (detalhe) e aqui embaixo o ambiente inteiro do pedido,
// todos os móveis na posição real do Promob, a peça lida em vermelho e o móvel dela sólido; os outros translúcidos.
const cvA = $("#cvAmb");
let rA = null, scA = null, camA = null, grpA = null, meshesA = [], selMeshA = null, centroA = new THREE.Vector3(), raioA = 1000;
let yawA = -0.75, pitchA = 0.52, zoomA = 1.12, temAmb = false;
function initA() {
  if (rA) return;
  rA = new THREE.WebGLRenderer({ canvas: cvA, antialias: true, alpha: true });
  rA.setPixelRatio(Math.min(devicePixelRatio, 2));
  scA = new THREE.Scene();
  scA.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 0.9));
  const s = new THREE.DirectionalLight(0xffffff, 0.55); s.position.set(600, 1400, 1200); scA.add(s);
  grpA = new THREE.Group(); scA.add(grpA);
  camA = new THREE.PerspectiveCamera(35, 1, 10, 200000);
  const ptsA = new Map();
  cvA.addEventListener("pointerdown", e => { cvA.setPointerCapture(e.pointerId); ptsA.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  cvA.addEventListener("pointermove", e => {
    const p = ptsA.get(e.pointerId); if (!p) return;
    if (ptsA.size === 2) { const [a, b] = [...ptsA.values()]; const d0 = Math.hypot(a.x - b.x, a.y - b.y); p.x = e.clientX; p.y = e.clientY; const d1 = Math.hypot(a.x - b.x, a.y - b.y); if (d1 > 0) zoomA = Math.min(3, Math.max(.4, zoomA * d0 / d1)); }
    else { yawA -= (e.clientX - p.x) * 0.008; pitchA = Math.min(1.35, Math.max(-0.2, pitchA + (e.clientY - p.y) * 0.006)); p.x = e.clientX; p.y = e.clientY; }
    placeA();
  });
  cvA.addEventListener("pointerup", e => ptsA.delete(e.pointerId));
  cvA.addEventListener("pointercancel", e => ptsA.delete(e.pointerId));
  cvA.addEventListener("wheel", e => { e.preventDefault(); zoomA = Math.min(3, Math.max(.4, zoomA * (1 + e.deltaY * 0.001))); placeA(); }, { passive: false });
  new ResizeObserver(resizeA).observe(cvA);
  (function loopA(t) {
    if (temAmb && rA) {
      if (selMeshA && !reduce) { const k = 1 + .2 * Math.sin(t / 240); selMeshA.material.color.set(css("--red")).multiplyScalar(k); }
      rA.render(scA, camA);
    }
    requestAnimationFrame(loopA);
  })(0);
}
// só entram peças com posição REAL do ambiente (móvel real ou peça solta real do projeto Promob); peça sem posição
// real está em coordenada local e empilharia na origem — por isso fica fora da vista do ambiente. O móvel real e a
// solta real vivem no MESMO espaço do projeto (as duas vêm da planta do Promob), por isso entram juntos na cena.
// Mostra o ambiente quando há mais de uma "coisa" posicionada no projeto: vários módulos reais, OU (pedido misto)
// um módulo real + soltas reais, OU várias soltas reais em grupos distintos. Um único módulo sozinho não tem o que
// contextualizar (o ambiente seria igual ao detalhe de cima), então fica sem a tela dividida.
function gruposSoltasReais() {
  const real = ped.real || {};
  return new Set(ped.moveis.filter(m => m.solo).flatMap(m => proprias(m)).filter(q => q.solo && real[q.id]).map(q => real[q.id].g));
}
function temAmbiente() {
  if (!sel) return false;
  const nMov = ped.moveis.filter(m => m.real && m.pecas.some(q => q.box)).length;
  return nMov + gruposSoltasReais().size > 1;
}
function montarAmbiente() {
  grpA.clear(); meshesA = []; selMeshA = null;
  const bb = new THREE.Box3();
  const real = ped.real || {};
  // a peça lida pode ser uma CÓPIA do conjunto: o vermelho segue a peça original (conjDe)
  const selId = sel ? (sel.conjDe ? sel.conjDe.id : sel.id) : null;
  const itens = [];   // {box, p, red, outro}
  // módulos reais: cada peça na posição do projeto; sólido quando é o móvel que o montador está vendo
  ped.moveis.filter(m => m.real).forEach(m => m.pecas.filter(q => q.box).forEach(q => {
    const red = !!(sel && q.id === selId);
    itens.push({ box: q.box, p: q, red, outro: !red && m !== movel });
  }));
  // soltas com posição real do projeto (d.real), agrupadas em conjunto ou sozinhas; sólidas quando são do conjunto lido
  ped.moveis.filter(m => m.solo).forEach(m => proprias(m).filter(q => q.solo && real[q.id]).forEach(q => {
    const red = !!(sel && q.id === selId), naConj = !!(q.conj && movel && q.conj === movel);
    itens.push({ box: real[q.id].box, p: q, red, outro: !red && !naConj });
  }));
  for (const it of itens) {
    const [x0, x1, y0, y1, z0, z1] = it.box;
    const g = new THREE.BoxGeometry(Math.max(x1 - x0, 1), Math.max(y1 - y0, 1), Math.max(z1 - z0, 1));
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: new THREE.Color(it.red ? css("--red") : it.outro ? css("--mdf") : corBase(it.p)), transparent: true,
      opacity: it.red ? 1 : (it.outro ? .1 : .95), depthWrite: it.red || !it.outro }));
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: CONTORNO, transparent: true, opacity: it.outro ? .1 : .85 }));
    m.add(e); grpA.add(m); meshesA.push(m); if (it.red) selMeshA = m;
    bb.expandByPoint(new THREE.Vector3(x0, y0, z0)); bb.expandByPoint(new THREE.Vector3(x1, y1, z1));
  }
  if (bb.isEmpty()) bb.set(new THREE.Vector3(0, 0, 0), new THREE.Vector3(500, 500, 500));
  bb.getCenter(centroA); raioA = Math.max(bb.getSize(new THREE.Vector3()).length() / 2, 200);
  grpA.position.copy(centroA).multiplyScalar(-1);
}
function placeA() { const fit = raioA / Math.sin((camA.fov * Math.PI / 180) / 2) * Math.max(1, 0.95 / (camA.aspect || 1)); const d = fit * zoomA * 1.06; camA.position.set(Math.sin(yawA) * Math.cos(pitchA) * d, Math.sin(pitchA) * d, Math.cos(yawA) * Math.cos(pitchA) * d); camA.lookAt(0, 0, 0); }
function resizeA() { if (!rA) return; const r = cvA.getBoundingClientRect(); if (!r.width) return; rA.setSize(r.width, r.height, false); camA.aspect = r.width / Math.max(r.height, 1); camA.updateProjectionMatrix(); placeA(); }
function mostrarAmbiente() {
  temAmb = temAmbiente();
  document.body.classList.toggle("tem-ambiente", temAmb);
  $("#paneAmb").hidden = !temAmb;
  if (temAmb) { initA(); yawA = -0.75; pitchA = 0.52; zoomA = 1.12; montarAmbiente(); resizeA(); }
}

// ---------- dados ----------
// O pedido guardado na memória vale 2 min: depois disso a próxima leitura busca de novo (o agente regenera o modelo
// quando a regra muda e o montador não precisa fechar o app). Sem sinal, segue o que já tinha.
const VALIDADE_PEDIDO = 2 * 60 * 1000;
async function carregar(n) {
  if (cache[n] && Date.now() - cache[n]._em > VALIDADE_PEDIDO && navigator.onLine) {
    try { await buscarPedido(n); } catch (e) { /* sem sinal ou erro: segue o guardado */ }
  }
  if (!cache[n]) await buscarPedido(n);
  return cache[n];
}
async function buscarPedido(n) {
  {
    const r = await fetch(doPortal(n) ? API + "pedido/" + encodeURIComponent(n) : "pedidos/" + n + ".json");
    if (!r.ok) throw new Error("pedido " + n + " não encontrado");
    const d = await r.json(); d.etiquetas = d.etiquetas || {};
    // contexto do pedido irmão ("outroPedido"): vale a marca da PEÇA (o agente marca cada peça do irmão; uma peça deste
    // pedido sem a marca nunca vira fantasma). A marca do móvel só vale sozinha se nenhuma peça dele vier marcada.
    // Modelo antigo não tem o campo: nada muda.
    d.moveis.forEach(m => {
      const algumaMarcada = m.pecas.some(p => p.outroPedido);
      m.pecas.forEach(p => { const o = p.outroPedido || (!algumaMarcada && m.outroPedido); if (o) p.ctx = String(o); });
    });
    const grupos = {}; // peças iguais (mesma descrição e medida) → "3 de 14 iguais" (só as do pedido)
    d.moveis.forEach(m => m.pecas.forEach(p => { if (ctx(p)) return; const k = p.desc + "|" + p.dim; (grupos[k] = grupos[k] || []).push(p); }));
    Object.values(grupos).forEach(l => l.forEach((p, i) => { p.iguais = l.length; p.iguaisN = i + 1; }));
    conjuntos(d);
    d._em = Date.now();
    cache[n] = d;
  }
}
// Conjunto de painéis soltos (Everson, 08/12/2026, pedido 121667): a loja desenha acabamentos, nichos e fechamentos
// com painéis soltos, cada um módulo próprio, e o XML não diz onde ficam. Sem inventar posição: peças soltas com a
// numeração do Promob seguida (até 12 de distância, como a regra do módulo construído) formam um conjunto, mostrado
// lado a lado no 3D com a peça lida em vermelho e a lista das outras. Ex.: 364108–364133 (5 painéis), 368233–368248 (7).
const CONJ_GAP = 12;
function conjuntos(d) {
  d.conjuntos = [];
  // POSIÇÃO REAL (08/12/2026): quando o agente achou o projeto do Promob salvo na fábrica, ele manda d.real =
  // {idPeça: {g: grupo, box}} — painéis soltos que se encostam no projeto formam um grupo, já na posição do projeto,
  // vistos de frente. Peça sem posição real segue as regras de baixo.
  const real = d.real || {};
  const grupos = {};
  d.moveis.filter(m => m.solo).flatMap(m => proprias(m).filter(p => p.solo && real[p.id]))
    .forEach(p => (grupos[real[p.id].g] = grupos[real[p.id].g] || []).push(p));
  for (const run of Object.values(grupos)) {
    if (run.length < 2) { run[0].box = real[run[0].id].box; run[0].real = true; continue; }
    const pecas = run.map(p => Object.assign({}, p, { box: real[p.id].box, conjDe: p, real: true }));
    const c = { id: "conj-" + run[0].id, nome: "Conjunto", conjunto: true, montado: true, real: true, solo: false, pecas };
    d.conjuntos.push(c);
    run.forEach(p => { p.conj = c; });
  }
  const soltas = d.moveis.filter(m => m.solo).flatMap(m => proprias(m).filter(p => p.solo && p.box && isFinite(+p.id) && !real[p.id]))
    .sort((a, b) => +a.id - +b.id);
  const runs = [];
  soltas.forEach((p, i) => { if (i && +p.id - +soltas[i - 1].id <= CONJ_GAP) runs[runs.length - 1].push(p); else runs.push([p]); });
  for (const run of runs) {
    if (run.length < 2) {   // painel alto sozinho (>= 1500 e > 150 de largura) = lateral: em pé, de lado (ex.: 367540, 2530×610)
      const p = run[0], [x0, x1, y0, y1, z0, z1] = p.box, a = x1 - x0, b = y1 - y0, t = z1 - z0 || 18;
      if (Math.max(a, b) >= 1500 && Math.min(a, b) > 150) { p.box = [0, t, 0, Math.max(a, b), 0, Math.min(a, b)]; p.lateralAlta = [Math.max(a, b), Math.min(a, b)]; }
      continue;
    }
    const arr = arranjar(run);
    const pecas = run.map((p, i) => Object.assign({}, p, { box: arr.boxes[i], conjDe: p }));
    const c = { id: "conj-" + run[0].id, nome: "Conjunto", conjunto: true, montado: arr.montado, solo: false, pecas };
    d.conjuntos.push(c);
    run.forEach(p => { p.conj = c; });
  }
}
// Montagem PROVÁVEL do conjunto pelas medidas (pedido da Romanzza, 08/12, fotos do Everson no pedido 121667). O XML
// não traz posição; as regras saem das obras reais:
//  - caixa/nicho: todos os painéis têm uma medida em comum de 200 mm ou mais (= profundidade). Os 2 maiores na outra medida ficam em pé
//    como laterais (1 se forem só 2 painéis), os demais deitados entre elas (base, depois tampo, depois prateleiras).
//    Ex.: 400·400·330 × 652 → nicho em U; 508·490·442 × 652.
//  - lateral alta: painel com 1.500 mm ou mais fica em pé de lado (profundidade = a medida menor). Peça que cabe na
//    profundidade dela vira prateleira deitada ao lado (altura aproximada); faixa baixa e comprida (≤ 150 mm e ao menos
//    3× mais comprida) vira testeira no alto, de frente. Ex.: 2530×600 + 650×420; 2530×528 + faixa 100×1523.
//  - o resto: em pé, lado a lado (como antes). montado = false quando nada se encaixou.
// Caixa: [x0,x1,y0,y1,z0,z1], y para cima, z = profundidade (0 = parede).
function arranjar(run) {
  const ps = run.map(p => { const [x0, x1, y0, y1, z0, z1] = p.box; return { a: x1 - x0, b: y1 - y0, t: z1 - z0 || 18 }; });
  const boxes = new Array(run.length), quase = (u, v) => Math.abs(u - v) <= 3;
  const ladoALado = (idx, x) => { for (const i of idx) { const q = ps[i]; boxes[i] = [x, x + q.a, 0, q.b, 0, q.t]; x += q.a + 80; } return x; };
  // 1) caixa / nicho
  const D = [ps[0].a, ps[0].b].find(v => ps.every(q => quase(q.a, v) || quase(q.b, v)));
  if (D != null && D >= 200 && ps.length >= 2) {   // medida comum < 200 mm = réguas/faixas, não profundidade
    const o = ps.map(q => quase(q.a, D) ? q.b : q.a), ord = ps.map((_, i) => i).sort((i, j) => o[j] - o[i]);
    const lat = ord.slice(0, ps.length >= 3 ? 2 : 1), hor = ord.slice(lat.length);
    const t = ps[lat[0]].t, W = Math.max(...hor.map(i => o[i])), H = Math.max(...lat.map(i => o[i]));
    lat.forEach((i, k) => { const x = k ? t + W : 0; boxes[i] = [x, x + ps[i].t, 0, o[i], 0, D]; });
    hor.forEach((i, k) => {
      const y = k === 0 ? 0 : k === 1 ? H - ps[i].t : Math.round(H * k / hor.length);
      boxes[i] = [t, t + o[i], y, y + ps[i].t, 0, D];
    });
    return { boxes, montado: true };
  }
  // 2) lateral alta + prateleira / testeira
  const altas = ps.map((q, i) => i).filter(i => Math.max(ps[i].a, ps[i].b) >= 1500 && Math.min(ps[i].a, ps[i].b) > 150);   // faixa comprida não é lateral
  if (altas.length) {
    const prof = i => Math.min(ps[i].a, ps[i].b), alto = i => Math.max(ps[i].a, ps[i].b);
    const Dm = Math.max(...altas.map(prof)), H = Math.max(...altas.map(alto));
    const faixa = i => !altas.includes(i) && Math.min(ps[i].a, ps[i].b) <= 150 && Math.max(ps[i].a, ps[i].b) >= 3 * Math.min(ps[i].a, ps[i].b);
    const prat = i => !altas.includes(i) && !faixa(i) && Math.min(ps[i].a, ps[i].b) <= Dm + 5;
    const fx = ps.map((_, i) => i).filter(faixa), pr = ps.map((_, i) => i).filter(prat);
    const vao = Math.max(600, ...pr.map(i => Math.max(ps[i].a, ps[i].b)), ...fx.map(i => Math.max(ps[i].a, ps[i].b)));
    let x = 0;
    altas.forEach((i, k) => { boxes[i] = [x, x + ps[i].t, 0, alto(i), 0, prof(i)]; x += ps[i].t + (k < altas.length - 1 ? vao : 0); });
    const x1 = ps[altas[0]].t;
    pr.forEach((i, k) => {   // prateleira: a medida que cabe na profundidade vai para dentro; a outra é a largura
      const d = Math.min(ps[i].a, ps[i].b), w = Math.max(ps[i].a, ps[i].b), y = Math.round(H * (0.6 - 0.2 * k));
      boxes[i] = [x1, x1 + w, y, y + ps[i].t, Dm - d, Dm];
    });
    fx.forEach((i, k) => {   // testeira: em pé, de frente, no alto
      const h = Math.min(ps[i].a, ps[i].b), w = Math.max(ps[i].a, ps[i].b), y = H - h - k * (h + 20);
      boxes[i] = [x1, x1 + w, y, y + h, Dm, Dm + ps[i].t];
    });
    const resto = ps.map((_, i) => i).filter(i => !boxes[i]);
    if (resto.length) ladoALado(resto, x + 200);
    return { boxes, montado: pr.length + fx.length > 0 };
  }
  ladoALado(ps.map((_, i) => i), 0);
  return { boxes, montado: false };
}
const pedidoAtual = () =>(location.hash.match(/^#(\d+)/) || [])[1] || PEDIDOS[0];
const pecaAtual = () => (location.hash.match(/^#\d+-p(\d+)$/) || [])[1] || null;
const etiquetaAtual = () => (location.hash.match(/^#\d+-e(\d+)$/) || [])[1] || null;
function irPeca(id) { const h = "#" + ped.pedido + "-p" + id; if (location.hash !== h) location.hash = h; else render(); }

// ---------- tela ----------
// móvel com posição real: some o aviso de "aproximada" das regras (a frase que fala disso sai inteira)
const semAprox = s => s.split(/(?<=\.)\s+/).filter(f => !/aproximad|approximate/i.test(f)).join(" ");
function frasePosicao(p, real) {
  if (p.real && p.solo) {
    const [x0, x1, y0, y1, z0, z1] = p.box, deitado = y1 - y0 < Math.min(x1 - x0, z1 - z0);
    return t(deitado ? "Painel solto do ambiente, DEITADO, na posição do projeto (Promob). O lugar dele no ambiente está na planta da loja." : "Painel solto do ambiente, EM PÉ, na posição do projeto (Promob). O lugar dele no ambiente está na planta da loja.")
      + (p.iguais > 1 ? t(" Esta é a {0}ª de {1} peças iguais neste pedido.", p.iguaisN, p.iguais) : "");
  }
  if (real && p.vizinho) return t("Esta peça é de OUTRO MÓDULO do ambiente, não deste: o desenho mostra o lugar dela no projeto (Promob).");
  if (real && p.onde) return semAprox(tOnde(p.onde)) + t(" Posição tirada do projeto (Promob).");
  if (p.lateralAlta) return t("Painel alto: fica em pé, como lateral. {0} mm é a altura e {1} mm a profundidade. O lugar dele está na planta da loja.", p.lateralAlta[0], p.lateralAlta[1])
    + (p.iguais > 1 ? t(" Esta é a {0}ª de {1} peças iguais neste pedido.", p.iguaisN, p.iguais) : "");
  if (!p.onde) return t("Peça sem regra de posição ainda: veja os detalhes.");
  return tOnde(p.onde) + (p.solo && p.iguais > 1 ? t(" Esta é a {0}ª de {1} peças iguais neste pedido.", p.iguaisN, p.iguais) : "");
}
function ficha(p) {
  return [[t("Descrição"), p.desc], [t("Medida"), medida(p.dim) + " mm"], [t("Desenho"), p.des], [t("Código"), p.cod], [t("Peça Promob"), p.id], [t("Pedido"), ped.pedido + (ped.ambiente ? " · " + ped.ambiente : "")]]
    .map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
}
async function render() {
  // sem endereço = tela de entrada do montador (marca Romanzza + um botão)
  const entrada = !/^#\d+/.test(location.hash);
  document.body.classList.toggle("entrada", entrada);
  if (entrada) { document.body.classList.remove("montador"); document.title = "Romanzza Montagem"; return; }
  const n = pedidoAtual();
  try { ped = await carregar(n); } catch (e) { $("#avisoOrigem").hidden = true; $("#avisoAssist").hidden = true; $("#avisoIrmao").hidden = true; $("#nome").textContent = t("Pedido não encontrado"); $("#onde").textContent = t("Confira o link ou leia a etiqueta de novo."); return; }
  // pedido de exportação abre na língua do país (o agente grava "idioma"); a escolha do montador vale mais
  const lg = idiomaEscolhido(ped); if (lg !== idioma) aplicarIdioma(lg);
  let id = pecaAtual(); const cb = etiquetaAtual();
  sel = null; movel = null; grupoSel = []; aviso = "";
  if (cb) {
    let alvo = (ped.etiquetas || {})[cb] || alvos[cb];
    if (!alvo && doPortal(n)) { const e = await consultar(cb); if (e && String(e.pedido) === String(n)) alvo = alvos[cb] = String(e.alvo); }
    const todas = ped.moveis.flatMap(m => proprias(m));   // peça do pedido irmão nunca é alvo de etiqueta
    if (alvo && todas.some(p => p.id === alvo)) id = alvo;
    else if (alvo && todas.some(p => (p.anc || []).includes(alvo))) {
      const f = todas.filter(p => (p.anc || []).includes(alvo)); id = f[0].id; grupoSel = f.map(p => p.id);
      aviso = t("Esta etiqueta é do conjunto “{0}”: as {1} peças dele estão marcadas.", (ped.indice || {})[alvo] || "conjunto", f.length);
    } else if (alvo && (ped.indice || {})[alvo]) {
      const nm = ped.indice[alvo];
      // peça de gaveta (lateral, fundo ou frente da gaveta) o montador monta; ferragem e acessório não têm lugar no móvel
      aviso = /gaveta/i.test(nm)
        ? t("Etiqueta de “{0}”. É peça de GAVETA (lateral, fundo ou frente da gaveta): monte a gaveta com as outras peças dela e depois encaixe no móvel. O lugar da gaveta no móvel ainda não aparece aqui.", nm)
        : t("Etiqueta de “{0}”. É ferragem ou acessório: não tem lugar no móvel.", nm);
    } else aviso = t("Etiqueta do pedido {0} sem peça com desenho.", ped.pedido);
  }
  if (id) for (const m of ped.moveis) { const p = m.pecas.find(q => q.id === id && !ctx(q)); if (p) { sel = p; movel = m; break; } }
  if (!movel) movel = ped.moveis.find(m => m.caixa && proprias(m).length) || ped.moveis.find(m => proprias(m).length) || ped.moveis[0];
  // peça solta de um conjunto: mostra o conjunto inteiro (a cópia da peça lida vira a selecionada)
  const conj = sel && sel.conj; if (conj) { movel = conj; sel = conj.pecas.find(q => q.conjDe === sel) || sel; }
  const lst = proprias(movel);
  const mont = !!sel || !!cb;
  document.body.classList.toggle("montador", mont);
  $("#dFicha").open = !mont; $("#dLista").open = !mont; $("#dFicha").hidden = !sel;
  montarCena(); zoom = 1;
  const tp = sel && sel.tipo;
  if (!sel || sel.solo) { yaw = -0.55; pitch = 0.32; }
  else if (ehFrente(sel)) { yaw = -0.35; pitch = 0.2; }
  else if (tp === "lateral_e") { yaw = -1.0; pitch = 0.35; }
  else if (tp === "lateral_d") { yaw = 0.9; pitch = 0.35; }
  else if (tp === "fundo") { yaw = -2.6; pitch = 0.35; }
  else if (tp === "base_inf" || tp === "rodape") { yaw = -0.45; pitch = 0.75; }
  else { yaw = -0.45; pitch = 0.5; }
  // tela dividida: embaixo o ambiente inteiro do pedido (todos os móveis reais, peça lida em vermelho) quando há posição
  mostrarAmbiente();
  resize();
  const idx = lst.indexOf(sel) + 1;
  $("#cnt").textContent = t("Pedido {0} · {1}", ped.pedido, conj ? t("Conjunto de {0} painéis soltos", lst.length) : tMovel(movel.nome)) + (sel && !movel.solo ? t(" · peça {0} de {1}", idx, lst.length) : "");
  $("#nome").textContent = sel ? tNome(sel) : t("Leia a etiqueta da peça");
  // medida da peça entre parênteses ao lado do nome (pedido do Rangel/PCP, 25/11)
  if (sel && sel.dim) { const m = document.createElement("small"); m.className = "dimNome"; m.textContent = " (" + medida(sel.dim) + " mm)"; $("#nome").appendChild(m); }
  $("#onde").textContent = aviso && !sel ? aviso : sel ? (conj ? (movel.real ? t("Painel solto do ambiente, que monta junto com outros {0} painéis. O desenho acima é a POSIÇÃO DO PROJETO (Promob): cada painel no lugar em que a loja desenhou.", lst.length - 1) : movel.montado ? t("Painel solto do ambiente, que monta junto com outros {0} painéis. O desenho acima é a montagem PROVÁVEL, feita pelas medidas (o projeto não traz a posição): confira na planta da loja.", lst.length - 1) : t("Painel solto do ambiente, desenhado no projeto junto com outros {0} painéis (lado a lado acima e na lista abaixo): eles montam juntos. A posição de cada um na parede ou no nicho está na planta da loja.", lst.length - 1)) : frasePosicao(sel, movel.real && !!sel.boxAprox)) + (aviso ? " " + aviso : "") : t("Ou toque numa etiqueta abaixo para simular a leitura.");
  if (cb && !sel) $("#nome").textContent = t("Etiqueta {0}", cb);
  $(".view").hidden = !!(cb && !sel);
  $("#ficha").innerHTML = sel ? ficha(sel) : "";
  // pedido sem XML do Builder: o agente montou o modelo só com o Focco (peças soltas, com as medidas reais)
  $("#avisoOrigem").hidden = !(sel && ped.origem === "focco");
  // etiqueta de ASSISTÊNCIA TÉCNICA aberta no 3D do pedido original (o agente marca em ped.assistencias[etiqueta])
  const assist = cb && ped.assistencias ? ped.assistencias[cb] : null;
  $("#avisoAssist").hidden = !(sel && assist);
  if (assist) $("#avisoAssist").textContent = t("Assistência técnica · pedido {0}. A peça aparece no móvel do pedido original {1}.", assist, ped.pedido);
  // móvel montado com o pedido irmão (mesmo projeto do Promob): as peças dele aparecem apagadas, só de referência
  const irmaos = [...new Set(movel.pecas.filter(ctx).map(p => p.ctx))];
  $("#avisoIrmao").hidden = !irmaos.length;
  if (irmaos.length) $("#avisoIrmao").textContent = (irmaos.length > 1 ? t("Móveis dos pedidos {0}", irmaos.join(", ")) : t("Móveis do pedido {0}", irmaos[0]))
    + t(", do mesmo projeto, para referência. As peças apagadas não são deste pedido.");
  // desenho técnico da peça (o mesmo .bmp da etiqueta de produção, convertido em PNG)
  const temDes = !!(sel && sel.des && /^[A-Z_]+\d+[A-Z]$/.test(sel.des));
  $("#desenho").hidden = !temDes; $("#desenho").classList.remove("grande");
  if (temDes) { $("#desenhoImg").src = (doPortal(ped.pedido) ? API + "desenho/" : "desenhos/") + sel.des + ".png"; $("#desenhoCap").textContent = t("Desenho {0} · toque para ampliar", sel.des); }
  $("#dLista").hidden = !!movel.solo; if (conj) $("#dLista").open = true;
  $("#dLista summary").textContent = conj ? t("Peças deste conjunto") : t("Peças deste móvel");
  $("#lista").innerHTML = lst.map((p, i) => `<div class="row${sel === p ? " on" : ""}" tabindex="0" role="button" data-id="${p.id}"><span class="n">${String(i + 1).padStart(2, "0")}</span><span class="sw" style="background:${sel === p ? "var(--red)" : ehFrente(p) || p.solo ? "var(--orion)" : "var(--mdf)"}"></span>${esc(tNome(p))}${p.dim ? ` <small>(${esc(medida(p.dim))})</small>` : ""}${p.box ? "" : ` <small>${t("(sem 3D)")}</small>`}</div>`).join("");
  document.title = sel ? `${tNome(sel)} | Romanzza Montagem` : "Romanzza Montagem";
  $("#bLerTxt").textContent = mont ? t("Ler outra etiqueta") : t("Ler etiqueta");
  paint();
  if (!mont) folha();
}
$("#lista").addEventListener("click", e => { const r = e.target.closest(".row"); if (r) { irPeca(r.dataset.id); scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); } });
$("#lista").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset.id) irPeca(e.target.dataset.id); });
$("#bReset").onclick = () => { zoom = 1; yaw = -0.55; pitch = 0.32; placeCam(); };
$("#bResetA").onclick = () => { zoomA = 1.12; yawA = -0.75; pitchA = 0.52; placeA(); };
$("#bPortas").onclick = () => { portasOcultas = !portasOcultas; $("#bPortas").textContent = portasOcultas ? t("Mostrar portas") : t("Esconder portas"); paint(); };
addEventListener("hashchange", render);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", paint);
new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

// ---------- folha de etiquetas do pedido ----------
let folhaDe = null;
function folha() {
  $("#pedidos").innerHTML = PEDIDOS.map(n => `<a href="#${n}" class="chip${n === ped.pedido ? " on" : ""}">Pedido ${n}</a>`).join("");
  const pc = v => Math.round(100 * v / Math.max(ped.total, 1));
  $("#resumo").textContent = `${ped.total} peças · ${ped.em3d} montadas no móvel (${pc(ped.em3d)}%) · ${ped.soltas} peças do ambiente (${pc(ped.soltas)}%) · ${ped.moveis.filter(m => m.caixa && proprias(m).length).length} móveis`;
  if (folhaDe === ped.pedido) return; folhaDe = ped.pedido;
  // folha de etiquetas: só as peças deste pedido (móvel só do pedido irmão não entra)
  const caixas = ped.moveis.filter(m => m.caixa && proprias(m).length), soltos = ped.moveis.filter(m => !m.caixa && proprias(m).length);
  // etiqueta laranja como a fábrica já imprime: código de barras com o número da etiqueta (sem QR)
  const codigos = {};
  for (const [cb, alvo] of Object.entries(ped.etiquetas || {})) (codigos[alvo] = codigos[alvo] || []).push(cb);
  const codigoDe = p => (codigos[p.id] || []).concat(...(p.anc || []).map(a => codigos[a] || []))[0] || null;
  const etiqueta = (p, m) => {
    const cb = codigoDe(p);
    return `
    <div class="lbl" tabindex="0" role="button" data-id="${p.id}"${cb ? ` data-cb="${cb}"` : ""} aria-label="Etiqueta ${esc(p.nome)}${cb ? " " + cb : ""}">
      <div class="lbl-top"><span>ROMANZZA</span><span>PED ${ped.pedido}</span></div>
      <div class="t">${esc(p.desc)}</div>
      <div class="lbl-info">${esc(m.nome)} · ${esc(medida(p.dim))} mm<br>DES ${esc(p.des)}</div>
      ${cb ? `<div class="lbl-bar">${barras(cb)}</div><div class="lbl-cb">${cb}</div>` : (doPortal(ped.pedido) ? "" : `<div class="lbl-sem">etiqueta real só nos pedidos 120949, 120407 e 120252</div>`)}
    </div>`;
  };
  $("#sheet").innerHTML =
    caixas.map(m => `<h3>${esc(m.nome)} <small>${Math.round(m.dims.W)} × ${Math.round(m.dims.H)} × ${Math.round(m.dims.D)} mm · ${proprias(m).length} peças</small></h3><div class="grade">${proprias(m).map(p => etiqueta(p, m)).join("")}</div>`).join("") +
    (soltos.length ? `<h3>Peças do ambiente <small>painéis, ripas e vistas · ${soltos.length} peças</small></h3><div class="grade">${soltos.map(m => etiqueta(proprias(m)[0], m)).join("")}</div>` : "");
}
// Code 128 (conjunto C, só dígitos): desenha o código de barras da etiqueta em SVG
const C128 = "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112".split(" ");
function barras(dig) {
  const d = dig.length % 2 ? "0" + dig : dig, v = [105];
  for (let k = 0; k < d.length; k += 2) v.push(+d.slice(k, k + 2));
  v.push(v.reduce((a, x, k) => a + x * (k || 1), 0) % 103, 106);
  let x = 10, r = "";
  for (const n of v) [...C128[n]].forEach((w, k) => { if (k % 2 === 0) r += `<rect x="${x}" width="${w}" height="40"/>`; x += +w; });
  return `<svg viewBox="0 0 ${x + 10} 40" preserveAspectRatio="none" aria-hidden="true">${r}</svg>`;
}
const abrirLbl = l => { if (l.dataset.cb) location.hash = ped.pedido + "-e" + l.dataset.cb; else irPeca(l.dataset.id); scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); };
$("#sheet").addEventListener("click", e => { const l = e.target.closest(".lbl"); if (l) abrirLbl(l); });
$("#sheet").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList.contains("lbl")) abrirLbl(e.target); });

// ---------- ler a etiqueta que a fábrica já imprime (código de barras do Focco) ----------
async function abrirEtiqueta(txt, sessao) {
  txt = String(txt || "").trim();
  const vale = () => sessao === undefined || sessao === sessaoLeitor;   // leitura de uma sessão antiga do leitor não muda a tela
  // etiqueta branca de produção: o QR/DataMatrix traz o programa da CNC = código do desenho da peça (ex. STA00095708A.bpp)
  const des = (txt.match(/([A-Z_]{2,}\d{4,}[A-Z])(?:\.\w+)?/i) || [])[1];
  // ordem: 1) o pedido já aberto (instantâneo) · 2) o Agile Portal (conhece todos os pedidos) ·
  // 3) os pedidos de exemplo fixos (só se o portal não achou ou não respondeu: assim funcionam sem internet)
  const aberto = (location.hash.match(/^#(\d+)/) || [])[1];
  const naoAberto = () => [...new Set([...Object.keys(cache), ...PEDIDOS])].filter(pd => pd !== aberto);
  if (des && !/^\d+$/.test(txt)) {
    const D = des.toUpperCase();
    // o mesmo desenho (ex. prateleira padrão) existe em vários pedidos: primeiro o pedido que já está aberto
    const peca = d => d && d.moveis.flatMap(m => m.pecas).find(x => (x.des || "").toUpperCase() === D);
    if (aberto) { const p = peca(await carregar(aberto).catch(() => null)); if (p) { if (!vale()) return false; location.hash = aberto + "-p" + p.id; return true; } }
    $("#scanMsg").textContent = t("Consultando o desenho {0}…", D);
    const e = await consultar(D);
    if (e && e.pedido) { if (!vale()) return false; location.hash = e.pedido + "-p" + e.alvo; return true; }
    for (const pd of naoAberto()) {
      const p = peca(await carregar(pd).catch(() => null));
      if (p) { if (!vale()) return false; location.hash = pd + "-p" + p.id; return true; }
    }
    $("#scanMsg").textContent = e === undefined && !navigator.onLine ? t("Sem internet para consultar o desenho {0}.", D)
      : t("Não achei a peça do desenho {0}. Leia o código de barras ou digite o número da etiqueta.", D);
    return false;
  }
  const cb = (txt.match(/\d{8,}/) || [txt.replace(/\D/g, "")])[0];
  if (!cb) return false;
  const n = cb.padStart(10, "0");
  if (aberto && cache[aberto] && cache[aberto].etiquetas[n]) { if (!vale()) return false; location.hash = aberto + "-e" + n; return true; }
  $("#scanMsg").textContent = t("Consultando a etiqueta {0}…", n);
  const e = await consultar(n);
  if (e && e.pedido) { if (!vale()) return false; alvos[n] = String(e.alvo); location.hash = e.pedido + (e.tipo === "D" ? "-p" + e.alvo : "-e" + n); return true; }
  for (const pd of PEDIDOS) { const d = await carregar(pd).catch(() => null); if (d && d.etiquetas && d.etiquetas[n]) { if (!vale()) return false; location.hash = pd + "-e" + n; return true; } }
  $("#scanMsg").textContent = e === undefined && !navigator.onLine ? t("Sem internet para consultar a etiqueta {0}.", n)
    : e === null ? t("Etiqueta {0} ainda não está no sistema. Se o pedido é novo, tente de novo em alguns minutos.", n)
    : t("Não consegui consultar a etiqueta {0} agora. Confira a internet e leia de novo.", n);
  return false;
}
let leitor = null;
// Bug do "vai e volta" (produção, 25/11): a câmera chama o retorno a cada quadro. Com rede lenta, várias
// consultas da MESMA etiqueta ficavam pendentes; quando o montador abria o leitor de novo, uma consulta
// antiga terminava, voltava para a peça anterior e FECHAVA o leitor novo. Agora: cada abertura é uma
// sessão; uma leitura por vez; retorno de sessão antiga é ignorado; a etiqueta já aberta não fecha o leitor.
let sessaoLeitor = 0, lendo = false, ultimaLida = "", hashDaUltima = "";
async function fecharLeitor() { sessaoLeitor++; lendo = false; try { if (leitor) leitor.reset(); } catch (e) { /* já fechado */ } leitor = null; $("#scan").hidden = true; setTimeout(() => window.tentarAtualizar && window.tentarAtualizar(), 0); }
const abrirLeitor = async () => {
  await fecharLeitor();
  const sessao = sessaoLeitor;
  $("#scan").hidden = false; $("#iCodigo").value = ""; $("#scanMsg").textContent = t("Aponte a câmera para o código da etiqueta (barras, QR ou DataMatrix).");
  try {
    const hints = new Map();
    hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.CODE_128, ZXing.BarcodeFormat.CODE_39, ZXing.BarcodeFormat.ITF, ZXing.BarcodeFormat.EAN_13, ZXing.BarcodeFormat.QR_CODE, ZXing.BarcodeFormat.DATA_MATRIX]);
    leitor = new ZXing.BrowserMultiFormatReader(hints);
    await leitor.decodeFromConstraints({ video: { facingMode: "environment" } }, $("#scanVideo"), async r => {
      if (!r || lendo || sessao !== sessaoLeitor) return;
      const txt = r.getText();
      // a etiqueta que acabou de ser lida continua na frente da câmera: não volta para ela
      if (txt === ultimaLida && location.hash === hashDaUltima) { $("#scanMsg").textContent = t("Essa etiqueta já está aberta. Aponte para a próxima."); return; }
      lendo = true; $("#scanMsg").textContent = t("Lido: {0}", txt);
      try {
        if (/agilesolution\.com\.br\/qr-montagem/.test(txt)) { await fecharLeitor(); location.href = txt; return; }
        const ok = await abrirEtiqueta(txt, sessao);
        if (sessao !== sessaoLeitor) return;            // o leitor foi fechado ou reaberto enquanto consultava
        if (ok) { ultimaLida = txt; hashDaUltima = location.hash; await fecharLeitor(); scrollTo({ top: 0 }); }
      } finally { if (sessao === sessaoLeitor) lendo = false; }
    });
  } catch (e) { if (sessao === sessaoLeitor) $("#scanMsg").textContent = t("Não consegui abrir a câmera ({0}). Digite o número da etiqueta abaixo.", (e && e.name) || "erro"); }
};
$("#bFechar").onclick = fecharLeitor;
$("#desenhoImg").addEventListener("error", () => { $("#desenho").hidden = true; });
$("#desenhoImg").addEventListener("click", () => $("#desenho").classList.toggle("grande"));
$("#fDigitar").addEventListener("submit", async e => { e.preventDefault(); if (await abrirEtiqueta($("#iCodigo").value)) { await fecharLeitor(); scrollTo({ top: 0 }); } });
$("#bLer").onclick = abrirLeitor;
$("#bLerInicio").onclick = abrirLeitor;

// ---------- vira "app" no celular: ícone na tela inicial e funciona com sinal fraco ----------
const instalado = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
let pedidoInstalar = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); pedidoInstalar = e; $("#bInstalar").hidden = false; $("#dicaInstalar").textContent = ""; });
$("#bInstalar").onclick = async () => { if (!pedidoInstalar) return; pedidoInstalar.prompt(); await pedidoInstalar.userChoice.catch(() => null); pedidoInstalar = null; $("#bInstalar").hidden = true; };
if (!instalado && /iPhone|iPad|iPod/.test(navigator.userAgent)) $("#dicaInstalar").textContent = t("Para deixar o ícone no iPhone: toque em Compartilhar e depois em “Adicionar à Tela de Início”.");
// Versão nova do app sem fechar: o sw.js novo se instala sozinho (skipWaiting + claim) e a página recarrega na mesma
// peça. Procura versão nova ao voltar para o app e a cada 5 min. Com a câmera aberta, espera fechar.
if ("serviceWorker" in navigator) {
  const tinha = !!navigator.serviceWorker.controller;
  let recarregar = false;
  const tentar = window.tentarAtualizar = () => { if (recarregar && $("#scan").hidden) location.reload(); };
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (tinha) { recarregar = true; tentar(); } });
  navigator.serviceWorker.register("sw.js").then(reg => {
    const ver = () => reg.update().catch(() => { /* sem sinal */ });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) return;
      ver(); tentar();
      const n = pedidoAtual();   // voltou ao app com o pedido velho na tela: busca de novo e redesenha
      if (cache[n] && Date.now() - cache[n]._em > VALIDADE_PEDIDO && navigator.onLine) render();
    });
    setInterval(() => { ver(); tentar(); }, 5 * 60 * 1000);
  }).catch(() => { /* sem cache offline */ });
}

render();
// aberto pelo ícone instalado ou pelo QR do cartão (?ler): já abre a câmera
if (new URLSearchParams(location.search).has("ler") && !location.hash) abrirLeitor();
