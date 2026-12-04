/* Protótipo navegável · Motor de Comissionamento (Fase 1)
   Fonte: Figma Backoffice, seção "1 · Motor de Comissionamento" (node 2763:26188).
   Cada fluxo do menu carrega um estado inicial (uma tela do Figma). Daí para frente
   as ações são reais: salvar faixa, validar, publicar, editar, versões. */
(function () {
  "use strict";

  var FIGMA = "https://www.figma.com/design/Y1VKK2or1gYR28EsyhCzMt/Backoffice?node-id=";
  var HOJE = "04/12/2026";
  var DEMO = "inst-sofisa";

  /* ---------- utilidades ---------- */
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function parseNum(v) {
    if (v == null || v === "") return null;
    if (typeof v === "number") return isFinite(v) ? v : null;
    var s = String(v).trim().replace(/\s/g, "").replace(/[R$%]/g, "");
    if (!s) return null;
    if (s.indexOf(",") !== -1) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    var n = Number(s);
    return isFinite(n) ? n : null;
  }
  function money(n) {
    return n == null ? "" : Number(n).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function brl(n) { return "R$ " + money(n); }
  function pct(n) { return money(n) + "%"; }
  function pctCurto(n) {
    var r = Math.round(n * 100) / 100;
    return (r % 1 === 0 ? String(r) : money(r)) + "%";
  }
  function plural(n, um, varios) { return n + " " + (n === 1 ? um : varios); }

  var PATHS = {
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevrons-ud": '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    "circle-check": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    external: '<path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"/><path d="m21 3-9 9"/><path d="M15 3h6v6"/>',
    box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    group: '<path d="M3 7V5c0-1.1.9-2 2-2h2"/><path d="M17 3h2c1.1 0 2 .9 2 2v2"/><path d="M21 17v2c0 1.1-.9 2-2 2h-2"/><path d="M7 21H5c-1.1 0-2-.9-2-2v-2"/><rect width="7" height="5" x="7" y="7" rx="1"/><rect width="7" height="5" x="10" y="12" rx="1"/>',
    handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
    landmark: '<path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="m12 2 8 5H4z"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    cloud: '<path d="M12 13v8"/><path d="m8 17 4 4 4-4"/><path d="M4.4 15.2A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/>',
    figma: '<path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z"/><path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z"/><path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z"/><path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z"/><path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'
  };
  function ico(name, size, cls) {
    return '<svg class="mc-ico' + (cls ? " " + cls : "") + '" width="' + size + '" height="' + size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      PATHS[name] + "</svg>";
  }

  /* ---------- dados ---------- */
  function P(fr, meses, din) { return { fr: fr, meses: meses, rec: null, din: !!din }; }
  var SEED = [
    { id: "f1", nome: "Base", ini: 0, fim: 499000, com: 2, din: false, parcelas: [P(100, 1)] },
    { id: "f2", nome: "Intermediária", ini: 500000, fim: 999999, com: 1.5, din: false, parcelas: [P(100, 1)] },
    { id: "f3", nome: "Alta", ini: 1000000, fim: 9999999, com: 1, din: false, parcelas: [P(100, 1)] },
    { id: "f4", nome: "Premium", ini: 10000000, fim: null, com: 0.5, din: false, parcelas: [P(100, 1)] }
  ];
  var V1_DETALHE = {
    f1: [P(50, 1), P(30, 3), P(20, 6)],
    f2: [P(40, 1), P(30, 2), P(20, 4), P(10, 12, true)],
    f3: [P(60, 1), P(25, 3), P(15, 6)],
    f4: [P(25, 1), P(25, 2), P(25, 3), P(25, 4)]
  };

  function N(id, kind, nome, ativo, kids, extra) {
    var n = { id: id, kind: kind, nome: nome, ativo: ativo !== false, kids: kids || [] };
    if (extra) for (var k in extra) n[k] = extra[k];
    return n;
  }
  function I(id, nome, cfg) { return N(id, "instituicao", nome, true, [], { cfg: !!cfg }); }
  var TREE = [
    N("m-cambio", "mesa", "Câmbio", false),
    N("m-consorcio", "mesa", "Consórcio", true, [
      N("p-cons-imovel", "produto", "Consórcio de Imóvel", true, [N("pa-embracon", "parceiro", "Embracon", true, [I("i-embracon", "Embracon", true)])])
    ]),
    N("m-credito", "mesa", "Crédito", true, [
      N("p-antecip", "produto", "Adiantamento de Recebíveis", false),
      N("p-auto", "produto", "Auto Equity", true, [
        N("pa-bari", "parceiro", "Bari", true, [I("i-bari1", "Bari Home", 1), I("i-bari2", "Bari Auto", 1), I("i-bari3", "Bari PJ", 1)]),
        N("pa-creditas", "parceiro", "Creditas", true, [I("i-cr1", "Creditas Auto", 1), I("i-cr2", "Creditas PJ", 1), I("i-cr3", "Creditas Frota", 1), I("i-cr4", "Creditas Premium", 1)]),
        N("pa-galleria", "parceiro", "Galleria", true, [I("i-ga1", "Galleria Auto", 1), I("i-ga2", "Galleria Moto", 1), I("i-ga3", "Galleria Pesados", 1), I("i-ga4", "Galleria Frota", 1), I("i-ga5", "Galleria PJ", 1), I("i-ga6", "Galleria Agro", 1)])
      ]),
      N("p-giro", "produto", "Capital de Giro", true, [
        N("pa-sofisa", "parceiro", "Instituição Sofisa", true, [I(DEMO, "Instituição Sofisa")]),
        N("pa-nexoos", "parceiro", "Nexoos", true, [I("i-nexoos", "Nexoos", true)]),
        N("pa-peak", "parceiro", "Peak Invest", true, [I("i-peak", "Peak Invest", false)])
      ]),
      N("p-condo", "produto", "Crédito para Condomínio", true, [N("pa-garantidora", "parceiro", "Garantidora", true, [I("i-garantidora", "Garantidora", true)])]),
      N("p-consig", "produto", "Empréstimo Consignado", false),
      N("p-veic", "produto", "Financiamento de Veículos", false)
    ]),
    N("m-energia", "mesa", "Energia", false),
    N("m-imob", "mesa", "Imobiliário", true, [
      N("p-home", "produto", "Home Equity", true, [N("pa-cgi", "parceiro", "CGI", true, [I("i-cgi", "CGI", true), I("i-cgi2", "CGI Rural", false)])])
    ]),
    N("m-invest", "mesa", "Investimentos", false),
    N("m-estrut", "mesa", "Operações Estruturadas", false),
    N("m-seg", "mesa", "Seguros", true, [
      N("p-vida", "produto", "Seguro de Vida", true, [N("pa-mag", "parceiro", "MAG Seguros", true, [I("i-mag", "MAG Seguros", false)])])
    ])
  ];
  var BY = {};
  (function index(list, parent) {
    list.forEach(function (n) { n.parent = parent; BY[n.id] = n; index(n.kids, n); });
  })(TREE, null);

  /* ---------- estado ---------- */
  var S;
  var ui = { menu: false, focus: null };

  function T0() { return { created: false, nome: "", nomeErr: false, versions: [], faixas: [], editing: false, forms: {}, order: [] }; }
  function versao(n, faixas, desde, ate) { return { n: n, faixas: clone(faixas), desde: desde, ate: ate || null, por: "Lucas Augusto" }; }
  function tPublicada() {
    var t = T0(); t.created = true; t.nome = "B Nacional";
    t.versions = [versao(1, SEED, "01/12/2026")];
    t.faixas = clone(SEED);
    return t;
  }
  function tRascunho(n) { var t = T0(); t.created = true; t.nome = "B Nacional"; t.faixas = clone(SEED.slice(0, n)); return t; }
  function tV2(detalheV1) {
    var t = tPublicada();
    if (detalheV1) t.versions[0].faixas.forEach(function (f) { f.parcelas = clone(V1_DETALHE[f.id]); });
    t.versions[0].ate = "02/12/2026";
    var v2 = clone(SEED); v2[3].com = 0.6;
    t.versions.push(versao(2, v2, "02/12/2026"));
    t.faixas = clone(v2);
    return t;
  }
  function fresh(tab, table) {
    var tables = {}; tables[DEMO] = table || T0();
    return {
      tab: tab || "dados",
      sel: DEMO,
      open: { "m-credito": 1, "p-giro": 1, "pa-sofisa": 1 },
      tables: tables,
      modal: null,
      toast: null,
      tip: null,
      pop: null,
      danger: null
    };
  }
  function tableOf(id) {
    if (!S.tables[id]) {
      var n = BY[id];
      S.tables[id] = n && n.cfg ? tPublicada() : T0();
    }
    return S.tables[id];
  }
  function cur() { return tableOf(S.sel); }

  /* formulários */
  var seq = 10;
  function fStr(n) { return n == null ? "" : money(n); }
  function formFrom(f, num, mode) {
    return {
      key: mode === "new" ? "new" : f.id,
      mode: mode,
      num: num,
      tried: false,
      d: {
        nome: f.nome || "",
        ini: fStr(f.ini),
        fim: fStr(f.fim),
        com: f.din ? "" : fStr(f.com),
        din: !!f.din,
        parcelas: (f.parcelas && f.parcelas.length ? f.parcelas : [P(100, 1)]).map(function (p) {
          return { fr: fStr(p.fr), meses: p.meses == null ? "" : String(p.meses), rec: p.rec == null ? "" : String(p.rec), din: !!p.din };
        })
      }
    };
  }
  function sugestao(t) {
    var base = SEED[t.faixas.length];
    if (base && !t.faixas.some(function (f) { return f.id === base.id; })) return clone(base);
    var ult = t.faixas.reduce(function (m, f) { return f.fim != null && f.fim > m ? f.fim : m; }, -1);
    return { nome: "", ini: ult >= 0 ? ult + 1 : 0, fim: null, com: null, din: false, parcelas: [P(100, 1)] };
  }
  function openNew(t) {
    var s = sugestao(t);
    t.forms.new = formFrom(s, t.faixas.length + 1, "new");
    pushOrder(t, "new");
  }
  function openEdit(t, id) {
    var i = t.faixas.findIndex(function (f) { return f.id === id; });
    if (i < 0) return;
    t.forms[id] = formFrom(t.faixas[i], i + 1, "edit");
    pushOrder(t, id);
  }
  function pushOrder(t, k) { t.order = t.order.filter(function (x) { return x !== k; }).concat(k); }
  function closeForm(t, k) { delete t.forms[k]; t.order = t.order.filter(function (x) { return x !== k; }); }
  function formKeys(t) { return Object.keys(t.forms); }
  function hasForms(t) { return formKeys(t).length > 0; }

  /* ---------- regras ---------- */
  function soma(parcelas) {
    return parcelas.reduce(function (s, p) { return s + (parseNum(p.fr) || 0); }, 0);
  }
  function faixaDoForm(form) {
    var d = form.d;
    return {
      nome: d.nome.trim(),
      ini: parseNum(d.ini),
      fim: parseNum(d.fim),
      com: d.din ? null : parseNum(d.com),
      din: d.din,
      parcelas: d.parcelas.map(function (p) {
        return { fr: parseNum(p.fr) || 0, meses: parseNum(p.meses), rec: parseNum(p.rec), din: p.din };
      })
    };
  }
  function cruza(a, b) {
    var ai = a.ini == null ? 0 : a.ini, af = a.fim == null ? Infinity : a.fim;
    var bi = b.ini == null ? 0 : b.ini, bf = b.fim == null ? Infinity : b.fim;
    return ai <= bf && bi <= af;
  }
  function rangeTxt(f) {
    return f.fim == null ? "a partir de " + brl(f.ini || 0) : "de " + brl(f.ini || 0) + " a " + brl(f.fim);
  }
  function validar(t, form) {
    var f = faixaDoForm(form);
    var v = { f: f, sum: soma(form.d.parcelas), cross: null, crossField: null, order: false, iniVazio: f.ini == null, comVazia: !f.din && f.com == null, mesesVazio: false };
    v.mesesVazio = form.d.parcelas.some(function (p) { return p.meses === ""; });
    if (f.ini != null && f.fim != null && f.fim <= f.ini) v.order = true;
    if (f.ini != null && !v.order) {
      var outra = t.faixas.filter(function (x) { return x.id !== form.key; }).find(function (x) { return cruza(f, x); });
      if (outra) {
        v.cross = outra;
        var dentro = f.ini >= (outra.ini || 0) && (outra.fim == null || f.ini <= outra.fim);
        v.crossField = dentro ? "ini" : "fim";
      }
    }
    v.bloqueia = !!v.cross || v.order || Math.abs(v.sum - 100) > 0.001;
    v.ok = !v.bloqueia && !v.iniVazio && !v.comVazia && !v.mesesVazio;
    return v;
  }

  function diff(t) {
    var base = t.versions.length ? t.versions[t.versions.length - 1].faixas : [];
    var out = [];
    function sub(f) { return rangeTxt(f).replace(/^de /, "") + (f.fim == null ? " · sem limite" : ""); }
    t.faixas.forEach(function (f) {
      var b = base.find(function (x) { return x.id === f.id; });
      if (!b) { out.push({ f: f, campo: "Faixa nova", antes: "—", depois: f.din ? "Dinâmica" : pct(f.com) }); return; }
      if (b.nome !== f.nome) out.push({ f: f, campo: "Nome", antes: b.nome, depois: f.nome });
      if (b.ini !== f.ini) out.push({ f: f, campo: "Faixa inicial", antes: brl(b.ini), depois: brl(f.ini) });
      if (b.fim !== f.fim) out.push({ f: f, campo: "Faixa final", antes: b.fim == null ? "Sem limite" : brl(b.fim), depois: f.fim == null ? "Sem limite" : brl(f.fim) });
      if (b.din !== f.din) out.push({ f: f, campo: "É dinâmica?", antes: b.din ? "Sim" : "Não", depois: f.din ? "Sim" : "Não" });
      else if (!f.din && b.com !== f.com) out.push({ f: f, campo: "Comissão", antes: pct(b.com), depois: pct(f.com) });
      if (JSON.stringify(b.parcelas) !== JSON.stringify(f.parcelas)) out.push({ f: f, campo: "Parcelas", antes: plural(b.parcelas.length, "parcela", "parcelas"), depois: plural(f.parcelas.length, "parcela", "parcelas") });
    });
    base.forEach(function (b) {
      if (!t.faixas.some(function (f) { return f.id === b.id; })) out.push({ f: b, campo: "Faixa removida", antes: b.din ? "Dinâmica" : pct(b.com), depois: "—" });
    });
    out.forEach(function (o) { o.sub = sub(o.f); });
    return out;
  }

  /* contagem da árvore */
  function configurada(inst) {
    var t = S.tables[inst.id];
    if (t) return t.versions.length > 0;
    return !!inst.cfg;
  }
  function insts(node) {
    if (node.kind === "instituicao") return [node];
    return node.kids.reduce(function (a, k) { return k.ativo ? a.concat(insts(k)) : a; }, []);
  }
  function contagem(node) {
    var l = insts(node);
    return { ok: l.filter(configurada).length, total: l.length };
  }
  function tipTexto(node) {
    if (node.kind === "instituicao") {
      var t = S.tables[node.id] || (node.cfg ? { versions: [{ n: 1, faixas: SEED }], faixas: SEED } : null);
      if (t && t.versions && t.versions.length) {
        var v = t.versions[t.versions.length - 1];
        return "Faixa cadastrada · " + plural(v.faixas.length, "faixa", "faixas") + " · v" + v.n + " publicada";
      }
      if (t && t.created) return "Rascunho · nada publicado ainda";
      return "Sem faixa cadastrada";
    }
    var c = contagem(node);
    return c.ok + " de " + c.total + (c.total === 1 ? " instituição" : " instituições") + " com faixa cadastrada";
  }

  /* ---------- fluxos ---------- */
  function formAberto(tab, n, ajuste) {
    var t = tRascunho(n);
    openNew(t);
    if (ajuste) ajuste(t.forms.new, t);
    return fresh(tab || "tabela", t);
  }
  var FLOWS = [
    {
      k: "criar", grupo: "fluxo", nome: "Criar tabela", node: "2747-459930",
      desc: "Cria a tabela, cadastra as faixas uma por vez e publica a v1.",
      telas: [
        { nome: "Dados da instituição", node: "2764-104219", s: function () { return fresh("dados"); } },
        { nome: "Tabela vazia", node: "2747-460552", s: function () { return fresh("tabela"); } },
        { nome: "Nova faixa", node: "2747-461193", s: function () { return formAberto("tabela", 0); } },
        { nome: "Faixa salva", node: "2747-462145", s: function () { return fresh("tabela", tRascunho(1)); } },
        { nome: "Quarta faixa", node: "2747-462974", s: function () { return formAberto("tabela", 3); } },
        { nome: "Quatro faixas salvas", node: "2747-464117", s: function () { return fresh("tabela", tRascunho(4)); } },
        { nome: "Tabela publicada", node: "2747-465006", s: function () { var x = fresh("tabela", tPublicada()); x.toast = "Tabela publicada. A v1 já está vigente para as novas operações."; return x; } }
      ],
      passo: function () {
        var t = cur();
        if (S.tab === "dados") return 0;
        if (!t.created) return 1;
        if (t.editing || t.versions.length > 1) return null;
        if (t.versions.length) return 6;
        if (hasForms(t)) return t.faixas.length ? 4 : 2;
        return t.faixas.length >= 4 ? 5 : 3;
      }
    },
    {
      k: "editar", grupo: "fluxo", nome: "Editar tabela", node: "2750-490288",
      desc: "Edita uma faixa e publica as alterações como uma nova versão (v2).",
      telas: [
        { nome: "Dados da instituição", node: "2764-105363", s: function () { return fresh("dados", tPublicada()); } },
        { nome: "Tabela vigente v1", node: "2750-490910", s: function () { return fresh("tabela", tPublicada()); } },
        { nome: "Editando uma faixa", node: "2750-491716", s: function () {
          var t = tPublicada(); t.editing = true; openEdit(t, "f4"); t.forms.f4.d.com = "0,60"; return fresh("tabela", t);
        } },
        { nome: "Alterações em rascunho", node: "2750-492871", s: function () {
          var t = tPublicada(); t.editing = true; t.faixas[3].com = 0.6; return fresh("tabela", t);
        } },
        { nome: "Versão v2 publicada", node: "2750-493769", s: function () { var x = fresh("tabela", tV2()); x.toast = "Versão v2 publicada. Operações fechadas antes continuam na v1."; return x; } }
      ],
      passo: function () {
        var t = cur();
        if (S.tab === "dados") return 0;
        if (t.editing) return hasForms(t) ? 2 : 3;
        if (t.versions.length >= 2) return 4;
        return 1;
      }
    },
    {
      k: "historico", grupo: "fluxo", nome: "Histórico de versões", node: "2763-21887",
      desc: "Lista as versões publicadas e abre uma versão encerrada só para consulta.",
      telas: [
        { nome: "Dados da instituição", node: "2764-106018", s: function () { return fresh("dados", tV2(true)); } },
        { nome: "Tabela vigente v2", node: "2763-22509", s: function () { return fresh("tabela", tV2(true)); } },
        { nome: "Modal de versões", node: "2764-100737", s: function () { var x = fresh("tabela", tV2(true)); x.modal = { t: "hist" }; return x; } },
        { nome: "Consulta da versão v1", node: "2764-101383", s: function () { var x = fresh("tabela", tV2(true)); x.modal = { t: "ver", n: 1 }; return x; } }
      ],
      passo: function () {
        if (S.tab === "dados") return 0;
        if (S.modal && S.modal.t === "hist") return 2;
        if (S.modal && S.modal.t === "ver") return 3;
        return 1;
      }
    },
    {
      k: "indicadores", grupo: "fluxo", nome: "Indicadores na árvore", node: "2763-25936",
      desc: "Contador x/y por produto e parceiro, ícone na instituição configurada.",
      telas: [
        { nome: "Árvore com indicadores", node: "2764-106673", s: function () { return fresh("dados", tPublicada()); } },
        { nome: "Hover no produto", node: "2764-107983", s: function () { var x = fresh("dados", tPublicada()); x.tip = "p-giro"; return x; } },
        { nome: "Hover no parceiro", node: "2764-108639", s: function () { var x = fresh("dados", tPublicada()); x.open["pa-peak"] = 0; x.tip = "pa-peak"; return x; } },
        { nome: "Hover na instituição", node: "2764-109295", s: function () { var x = fresh("dados", tPublicada()); x.tip = DEMO; return x; } }
      ],
      passo: function () { return { "p-giro": 1, "pa-peak": 2 }[S.tip] || (S.tip === DEMO ? 3 : 0); }
    },
    {
      k: "sobrepostas", grupo: "cenario", nome: "Faixas sobrepostas", node: "2800-36110",
      desc: "Faixa inicial ou final cruza outra faixa da tabela.",
      telas: [{ nome: "Nova faixa sobreposta", node: "2800-33119", s: function () { return formAberto("tabela", 3, function (f) { f.d.ini = "900.000,00"; }); } }]
    },
    {
      k: "fracoes", grupo: "cenario", nome: "Frações não fecham 100%", node: "2800-36183",
      desc: "Soma das parcelas de recebimento da faixa diferente de 100%.",
      telas: [
        { nome: "Soma abaixo de 100%", node: "2776-169105", s: function () { return formAberto("tabela", 0, function (f) { f.d.parcelas[0].fr = "60,00"; }); } },
        { nome: "Soma acima de 100%", node: "2776-169887", s: function () { return formAberto("tabela", 0, function (f) { f.d.parcelas.push({ fr: "20,00", meses: "2", rec: "", din: false }); }); } }
      ],
      passo: function () {
        var t = cur(), f = t.forms.new;
        if (!f) return 0;
        return soma(f.d.parcelas) > 100 ? 1 : 0;
      }
    },
    {
      k: "comissao-vazia", grupo: "cenario", nome: "Comissão vazia", node: "2800-36256",
      desc: "Comissão sem valor numa faixa que não é dinâmica.",
      telas: [{ nome: "Comissão obrigatória vazia", node: "2800-34018", s: function () { return formAberto("tabela", 0, function (f) { f.d.com = ""; f.tried = true; }); } }]
    },
    {
      k: "dinamica", grupo: "cenario", nome: "Comissão dinâmica", node: "2800-36329",
      desc: "Comissão fica vazia e é informada no fechamento da operação.",
      telas: [{ nome: "Nova faixa com comissão dinâmica", node: "2768-167557", s: function () { return formAberto("tabela", 0, function (f) { f.d.din = true; f.d.com = ""; }); } }]
    },
    {
      k: "sair", grupo: "cenario", nome: "Sair sem salvar", node: "2800-36402",
      desc: "Rascunho aberto ao trocar de aba, de instituição na árvore ou sair da página.",
      telas: [{ nome: "Modal de confirmação", node: "2800-32394", s: function () {
        var x = formAberto("tabela", 0);
        x.modal = { t: "leave", next: function () { S.tab = "dados"; } };
        return x;
      } }]
    },
    {
      k: "abertas", grupo: "cenario", nome: "Faixas abertas", node: "2800-36475",
      desc: "Mais de uma faixa aberta para edição ao mesmo tempo, mais a nova faixa.",
      telas: [{ nome: "Faixas 1 e 3 abertas", node: "2800-30802", s: function () {
        var t = tRascunho(3); openEdit(t, "f1"); openEdit(t, "f3"); openNew(t); return fresh("tabela", t);
      } }]
    },
    {
      k: "hover-parcelas", grupo: "cenario", nome: "Hover em Parcelas", node: "2800-36548",
      desc: "Passar o mouse em “1 parcela” mostra as parcelas de recebimento da faixa.",
      telas: [{ nome: "Card com as parcelas", node: "2776-168419", s: function () { var x = fresh("tabela", tPublicada()); x.pop = "f1"; return x; } }]
    }
  ];
  var FLOW_BY = {};
  FLOWS.forEach(function (f) { FLOW_BY[f.k] = f; });
  var flow = FLOWS[0];
  var passo = 0;

  /* ---------- render: menu fixo ---------- */
  function renderTop() {
    var fluxos = FLOWS.filter(function (f) { return f.grupo === "fluxo"; });
    var cenarios = FLOWS.filter(function (f) { return f.grupo === "cenario"; });
    var emCenario = flow.grupo === "cenario";
    var h =
      '<div class="mc-top__row">' +
        '<div class="mc-top__brand"><img src="../assets/logos/h-color-light.svg" alt="hubfi"><div><strong>Motor de Comissionamento</strong><br><span>Fase 1 · protótipo navegável</span></div></div>' +
        '<span class="mc-top__sep"></span>' +
        '<nav class="mc-flows" aria-label="Fluxos">' +
          fluxos.map(function (f) {
            return '<button class="mc-flow' + (f === flow ? " is-on" : "") + '" type="button" data-act="flow" data-k="' + f.k + '"' + (f === flow ? ' aria-current="true"' : "") + ">" + esc(f.nome) + "</button>";
          }).join("") +
        "</nav>" +
        '<div class="mc-drop' + (ui.menu ? " is-open" : "") + '">' +
          '<button class="mc-flow mc-drop__btn' + (emCenario ? " is-on" : "") + '" type="button" data-act="menu" aria-expanded="' + ui.menu + '">' +
            (emCenario ? "Cenário: " + esc(flow.nome) : "Cenários de exceção") + " " + ico("chevron-down", 16) +
          "</button>" +
          '<div class="mc-drop__menu" role="menu">' +
            '<p class="mc-drop__label">Nova faixa</p>' +
            cenarios.slice(0, 5).map(itemCenario).join("") +
            '<p class="mc-drop__label">Faixas</p>' +
            cenarios.slice(5).map(itemCenario).join("") +
          "</div>" +
        "</div>" +
        '<div class="mc-top__end">' +
          '<button class="mc-link" type="button" data-act="restart">' + ico("rotate", 14) + "Recomeçar fluxo</button>" +
          '<a class="mc-link" href="' + FIGMA + (flow.telas[passo] || flow.telas[0]).node + '" target="_blank" rel="noopener">' + ico("figma", 14) + "Ver no Figma</a>" +
        "</div>" +
      "</div>" +
      '<div class="mc-screens">' +
        '<span class="mc-screens__label">' + esc(flow.nome) + " · telas</span>" +
        flow.telas.map(function (t, i) {
          var cls = i === passo ? " is-on" : i < passo ? " is-done" : "";
          return (i ? '<span class="mc-screens__arrow">' + ico("chevron-right", 14) + "</span>" : "") +
            '<button class="mc-screen' + cls + '" type="button" data-act="screen" data-i="' + i + '"' + (i === passo ? ' aria-current="step"' : "") + ">" + esc(t.nome) + "</button>";
        }).join("") +
        '<span class="mc-screens__hint">' + esc(flow.desc) + "</span>" +
      "</div>";
    document.getElementById("top").innerHTML = h;

    function itemCenario(f) {
      return '<button class="mc-drop__item' + (f === flow ? " is-on" : "") + '" type="button" role="menuitem" data-act="flow" data-k="' + f.k + '"><strong>' + esc(f.nome) + "</strong><small>" + esc(f.desc) + "</small></button>";
    }
  }

  /* ---------- render: árvore ---------- */
  var ADD = { mesa: "Nova mesa", produto: "Novo produto", parceiro: "Novo parceiro", instituicao: "Nova instituição" };
  var GROUP = { produto: "Produtos", parceiro: "Parceiros", instituicao: "Instituições" };
  function noCaminho(node) {
    var s = BY[S.sel];
    while (s) { if (s === node) return true; s = s.parent; }
    return false;
  }
  function tipoIco(node) {
    if (node.kind === "mesa") return node.ativo ? "group" : "box";
    if (node.kind === "produto") return "box";
    if (node.kind === "parceiro") return "handshake";
    return "landmark";
  }
  function rowHtml(node) {
    var aberto = !!S.open[node.id];
    var path = noCaminho(node);
    var cls = "mc-row" + (path ? " is-path" : "") + (node.id === S.sel ? " is-sel" : "") + (!node.ativo ? " is-off" : "") + (S.tip === node.id ? " is-tip" : "");
    var badge = "", end = "", ok = "";
    if (node.ativo && (node.kind === "produto" || node.kind === "parceiro")) {
      var c = contagem(node);
      var tipo = c.total && c.ok === c.total ? "all" : c.ok ? "part" : "none";
      badge = '<span class="mc-count mc-count--' + tipo + '">' + c.ok + "/" + c.total + "</span>";
    }
    if (node.kind === "instituicao") {
      if (configurada(node)) ok = '<span class="mc-row__ok" title="Faixa cadastrada">' + ico("circle-check", 16) + "</span>";
      end = '<span class="mc-row__end">' + ico("external", 16) + "</span>";
    } else {
      end = '<span class="mc-row__end">' + ico(aberto ? "chevron-down" : "chevron-right", 18) + "</span>";
    }
    var tip = node.ativo && node.kind !== "mesa" ? '<span class="mc-tip" role="tooltip">' + esc(tipTexto(node)) + "</span>" : "";
    return '<button class="' + cls + '" type="button" data-act="node" data-id="' + node.id + '"' +
      (node.kind !== "instituicao" ? ' aria-expanded="' + aberto + '"' : "") + ">" +
      ico(tipoIco(node), 18, "mc-row__type") +
      '<span class="mc-row__name">' + esc(node.nome) + "</span>" + badge + ok + end + tip + "</button>";
  }
  function branch(node) {
    var h = rowHtml(node);
    if (node.kind !== "instituicao" && S.open[node.id]) {
      var kidKind = { mesa: "produto", produto: "parceiro", parceiro: "instituicao" }[node.kind];
      h += '<div class="mc-kids"><div class="mc-grouphead"><span>' + GROUP[kidKind] + '</span><button class="mc-add" type="button" data-act="soon">' + ico("plus", 14) + ADD[kidKind] + "</button></div>";
      h += node.kids.length ? node.kids.map(branch).join("") : '<p class="mc-empty-kids">Nenhum item cadastrado neste protótipo.</p>';
      h += "</div>";
    }
    return '<div class="mc-group">' + h + "</div>";
  }
  function renderTree() {
    document.getElementById("tree").innerHTML =
      '<div class="mc-grouphead"><span>Mesas de Operações</span><button class="mc-add" type="button" data-act="soon">' + ico("plus", 14) + "Nova mesa</button></div>" +
      TREE.map(branch).join("");
  }

  /* ---------- render: painel ---------- */
  function ppi() {
    var chain = [], n = BY[S.sel];
    while (n) { chain.unshift(n); n = n.parent; }
    var lbl = { mesa: "Mesa", produto: "Produto", parceiro: "Parceiro", instituicao: "Instituição" };
    return '<nav class="mc-ppi" aria-label="Produto, parceiro e instituição">' + chain.map(function (c, i) {
      return (i ? ico("chevron-right", 14, "mc-ppi__sep") : "") +
        '<span class="mc-ppi__item' + (i === chain.length - 1 ? " is-cur" : "") + '"><small>' + lbl[c.kind] + "</small><strong>" + esc(c.nome) + "</strong></span>";
    }).join("") + "</nav>";
  }
  function tabs() {
    return '<div class="mc-tabs" role="tablist">' +
      [["dados", "Dados da instituição"], ["tabela", "Tabela de negociação"]].map(function (t) {
        var on = S.tab === t[0];
        return '<button class="mc-tab' + (on ? " is-on" : "") + '" role="tab" aria-selected="' + on + '" type="button" data-act="tab" data-tab="' + t[0] + '">' + t[1] + "</button>";
      }).join("") + "</div>";
  }
  function btn(label, act, variant, attrs) {
    return '<button class="mc-btn mc-btn--' + variant + '" type="button" data-act="' + act + '"' + (attrs || "") + ">" + label + "</button>";
  }

  function renderDados() {
    var inst = BY[S.sel];
    return '<div class="mc-dados">' +
      "<div><h2>Editar Dados da Instituição</h2><p>Edite os dados da instituição para este parceiro e produto.</p>" +
        '<div class="mc-dados__row" style="margin-top:24px">' +
          '<div class="mc-field"><label for="d-nome">Nome da instituição<span class="mc-req">*</span></label><input class="mc-input" id="d-nome" value="' + esc(inst.nome) + '"></div>' +
          '<div class="mc-field mc-field--switch"><span class="mc-field__label">Instituição ativa?</span><label class="mc-switch"><input type="checkbox" checked aria-label="Instituição ativa"><span class="mc-switch__track"></span></label></div>' +
        "</div></div>" +
      "<div><h2>Imagem do Parceiro</h2><p>Insira a imagem do parceiro.</p>" +
        '<div class="mc-drop-zone">' + ico("cloud", 20) + '<span><strong>Clique para subir</strong> ou arraste e solte</span><small>PNG or JPG (max. 400px x 100px)</small></div></div>' +
      "<div><h2>Descrição da Instituição</h2><p>A descrição desta instituição está vinculado diretamente ao produto e parceiro selecionado. Portanto não se repetirá em outros contextos.</p>" +
        '<div class="mc-editor"><div class="mc-editor__bar"><span>Normal</span>' +
          '<img src="../assets/icons/rte-bold.svg" alt=""><img src="../assets/icons/rte-italic.svg" alt=""><img src="../assets/icons/rte-underline.svg" alt=""><img src="../assets/icons/rte-link.svg" alt=""><img src="../assets/icons/rte-list-ordered.svg" alt=""><img src="../assets/icons/rte-list.svg" alt=""><img src="../assets/icons/rte-clear.svg" alt="">' +
        '</div><div class="mc-editor__area" contenteditable="true">Capital de giro para empresas. A comissão varia pela faixa de valor da operação.</div></div></div>' +
      '<div class="mc-dados__foot">' +
        '<button class="mc-btn mc-btn--danger-link" type="button" data-act="soon">' + ico("trash", 16) + "Remover instituição do parceiro " + esc(BY[S.sel].parent.nome) + "</button>" +
        btn("Salvar alterações", "save-dados", "dark") +
      "</div></div>";
  }

  function input(path, value, opts) {
    opts = opts || {};
    return '<div class="mc-control"><input class="mc-input' + (opts.suffix ? " mc-input--suffix" : "") + (opts.err ? " is-err" : "") + '" id="' + path + '" data-f="' + path + '" value="' + esc(value) + '"' +
      (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : "") + (opts.disabled ? " disabled" : "") + (opts.label ? ' aria-label="' + esc(opts.label) + '"' : "") +
      ' inputmode="' + (opts.text ? "text" : "decimal") + '" autocomplete="off">' + (opts.suffix ? '<span class="mc-suffix">' + opts.suffix + "</span>" : "") + "</div>";
  }

  function formHtml(t, form) {
    var k = form.key, d = form.d, v = validar(t, form);
    var p = "f:" + k + ":";
    var head = form.mode === "new"
      ? "<strong>Nova faixa</strong><span>Faixa " + form.num + "</span>"
      : "<strong>Editar faixa " + form.num + "</strong><span>" + esc(rangeTxt(faixaDoForm(form)).replace(/^./, function (c) { return c.toUpperCase(); })) + "</span>";
    var crossMsg = v.cross ? '<p class="mc-err">Cruza a faixa ' + esc(rangeTxt(v.cross)) + ".</p>" : "";
    var sumState = Math.abs(v.sum - 100) < 0.001 ? "ok" : v.sum < 100 ? "short" : "over";
    var falta = Math.abs(100 - v.sum);
    var sumBadge = { ok: '<span class="mc-badge mc-badge--ok">Fechado</span>', short: '<span class="mc-badge mc-badge--warn">Faltam ' + pctCurto(falta) + "</span>", over: '<span class="mc-badge mc-badge--err">Passou ' + pctCurto(falta) + "</span>" }[sumState];
    var sumHint = { ok: "As frações das parcelas precisam fechar 100% da comissão.", short: "Faltam " + pctCurto(falta) + " para fechar 100% da comissão.", over: "A soma passou " + pctCurto(falta) + " de 100%. Ajuste as frações para salvar." }[sumState];

    var parcelas = d.parcelas.map(function (pa, i) {
      var pp = p + "p" + i + ":";
      return '<span class="mc-pgrid__n">' + (i + 1) + "</span>" +
        input(pp + "fr", pa.fr, { label: "Fração da parcela " + (i + 1) }) +
        input(pp + "op", "", { ph: "Auto", disabled: true, label: "% da operação" }) +
        input(pp + "meses", pa.meses, { label: "Após quantos meses", err: form.tried && pa.meses === "" }) +
        input(pp + "rec", pa.rec, { ph: "Sem", label: "Recorrência" }) +
        '<label class="mc-check"><input type="checkbox" data-f="' + pp + 'din"' + (pa.din ? " checked" : "") + ' aria-label="Parcela ' + (i + 1) + ' dinâmica"><span></span></label>' +
        (i ? '<button class="mc-x" type="button" data-act="del-parcela" data-k="' + k + '" data-i="' + i + '" aria-label="Remover parcela ' + (i + 1) + '">' + ico("x", 18) + "</button>" : "<span></span>");
    }).join("");

    return '<div class="mc-form" data-form="' + k + '">' +
      '<div class="mc-form__head">' + head + "</div>" +
      '<div class="mc-field"><label for="' + p + 'nome">Nome da faixa</label>' + input(p + "nome", d.nome, { text: true }) + "</div>" +
      '<div class="mc-fields mc-fields--3">' +
        '<div class="mc-field"><label for="' + p + 'ini">Faixa inicial (R$)<span class="mc-req">*</span></label>' +
          input(p + "ini", d.ini, { err: (v.cross && v.crossField === "ini") || (form.tried && v.iniVazio) }) +
          (v.crossField === "ini" ? crossMsg : "") + (form.tried && v.iniVazio ? '<p class="mc-err">Informe a faixa inicial.</p>' : "") + "</div>" +
        '<div class="mc-field"><label for="' + p + 'fim">Faixa final (R$)</label>' +
          input(p + "fim", d.fim, { ph: "Sem limite", err: v.order || (v.cross && v.crossField === "fim") }) +
          (v.crossField === "fim" ? crossMsg : "") + (v.order ? '<p class="mc-err">A faixa final precisa ser maior que a inicial.</p>' : "") + "</div>" +
        '<div class="mc-field"><label for="' + p + 'com">Comissão</label>' +
          input(p + "com", d.din ? "" : d.com, { suffix: "%", ph: d.din ? "No fechamento" : "", disabled: d.din, err: form.tried && v.comVazia }) +
          (form.tried && v.comVazia ? '<p class="mc-err">Informe a comissão ou marque “É dinâmica?”</p>' : "") + "</div>" +
      "</div>" +
      '<label class="mc-switch"><input type="checkbox" data-f="' + p + 'din"' + (d.din ? " checked" : "") + '><span class="mc-switch__track"></span><span class="mc-switch__text"><strong>É dinâmica?</strong><small>Informada no fechamento</small></span></label>' +
      '<hr class="mc-divider">' +
      '<div class="mc-parcelas">' +
        '<div class="mc-parcelas__head"><strong>Parcelas de recebimento</strong><span>Quando a Hubfi recebe esta faixa. Cada faixa tem as próprias parcelas.</span></div>' +
        '<div class="mc-pgrid">' +
          '<span class="mc-pgrid__h">Parcela</span><span class="mc-pgrid__h">Fração (%)</span><span class="mc-pgrid__h">% da operação</span><span class="mc-pgrid__h">Após (meses)<span class="mc-req">*</span></span><span class="mc-pgrid__h">Recorrência</span><span class="mc-pgrid__h">Dinâmica</span><span></span>' +
          parcelas +
        "</div>" +
        '<button class="mc-btn mc-btn--ghost mc-add-parcela" type="button" data-act="add-parcela" data-k="' + k + '">' + ico("plus", 14) + "Adicionar parcela</button>" +
        '<div class="mc-sum" data-sum="' + k + '">' +
          '<div class="mc-sum__top"><div><strong>Soma das frações</strong><span>' + sumHint + '</span></div><span class="mc-sum__val">' + pct(v.sum) + "</span>" + sumBadge + "</div>" +
          '<div class="mc-meter' + (sumState === "short" ? " is-short" : sumState === "over" ? " is-over" : "") + '"><i style="width:' + Math.min(100, Math.max(0, v.sum)) + '%"></i></div>' +
        "</div>" +
      "</div>" +
      '<div class="mc-form__acts">' +
        btn("Cancelar", "cancel-form", "ghost", ' data-k="' + k + '"') +
        btn("Salvar faixa", "save-form", "teal", ' data-k="' + k + '"' + (v.bloqueia ? " disabled" : "")) +
      "</div></div>";
  }

  function sortIco() { return '<span class="mc-sort">' + ico("chevrons-ud", 14) + "</span>"; }
  function th(label, cls) { return "<th" + (cls ? ' class="' + cls + '"' : "") + ">" + label + (cls === "is-acts" ? "" : sortIco()) + "</th>"; }
  function rangeCell(f) {
    return '<div class="mc-range"><strong>' + brl(f.ini || 0) + "</strong><small>" + (f.fim == null ? "sem limite" : "até " + brl(f.fim)) + "</small></div>";
  }
  function comCell(f) { return f.din ? "No fechamento" : pct(f.com); }
  function tipoCell(f) { return f.din ? "Dinâmica" : "Percentual"; }
  function parcelasTxt(f) { return plural(f.parcelas.length, "parcela", "parcelas"); }
  function quando(p) {
    var m = p.meses == null ? 1 : p.meses;
    return plural(m, "mês", "meses") + " (M+" + m + ")";
  }
  function popParcelas(f) {
    return '<div class="mc-pop" role="tooltip"><strong>Parcelas de recebimento</strong><span>' + parcelasTxt(f) + " · soma 100% da comissão</span><ul>" +
      f.parcelas.map(function (p, i) {
        return "<li><i>" + (i + 1) + "</i><div><strong>" + pctCurto(p.fr) + " da comissão</strong><small>Recebe " + quando(p).replace(" (", " após o fechamento (") +
          "</small><small>" + (p.rec ? "Recorre " + p.rec + "x" : "Sem recorrência") + " · " + (p.din ? "dinâmica" : "não dinâmica") + "</small></div></li>";
      }).join("") + "</ul></div>";
  }
  function acts(f, modo) {
    return '<span class="mc-acts">' +
      '<button class="mc-btn mc-btn--ghost mc-btn--sm" type="button" data-act="edit-faixa" data-id="' + f.id + '" data-modo="' + modo + '">Editar</button>' +
      '<button class="mc-btn mc-btn--ghost mc-btn--icon" type="button" data-act="del-faixa" data-id="' + f.id + '" data-modo="' + modo + '" aria-label="Remover faixa ' + esc(f.nome) + '">' + ico("trash", 16) + "</button></span>";
  }

  /* tabela editável (rascunho ou editando) */
  function tabelaEditavel(t) {
    var v = t.forms.new ? validar(t, t.forms.new) : null;
    var cruzaId = v && v.cross ? v.cross.id : null;
    formKeys(t).forEach(function (k) { if (k !== "new") { var vv = validar(t, t.forms[k]); if (vv.cross) cruzaId = vv.cross.id; } });
    if (!t.faixas.length) return "";
    var rows = t.faixas.map(function (f) {
      var aberto = !!t.forms[f.id];
      var cls = (cruzaId === f.id ? "is-danger" : "") + (aberto ? " is-open" : "");
      var r = '<tr class="' + cls + '">' +
        '<td class="is-chev"><button class="mc-chev" type="button" data-act="toggle-faixa" data-id="' + f.id + '" aria-expanded="' + aberto + '" aria-label="' + (aberto ? "Fechar" : "Abrir") + " faixa " + esc(f.nome) + '">' + ico(aberto ? "chevron-down" : "chevron-right", 18) + "</button></td>" +
        "<td>" + esc(f.nome || "Sem nome") + "</td><td>" + rangeCell(f) + "</td><td>" + comCell(f) + "</td><td>" + tipoCell(f) + "</td><td>" + parcelasTxt(f) + '</td><td class="is-acts">' + acts(f, "draft") + "</td></tr>";
      if (aberto) r += '<tr><td class="mc-td-form" colspan="7"><div class="mc-form-inline">' + formHtml(t, t.forms[f.id]) + "</div></td></tr>";
      return r;
    }).join("");
    return '<div class="mc-table"><table><thead><tr><th class="is-chev"><span class="sr-only">Abrir</span></th>' +
      th("Nome") + th("Faixa de valor") + th("Comissão") + th("Tipo") + th("Parcelas") + th("Ações", "is-acts") +
      "</tr></thead><tbody>" + rows + "</tbody></table></div>";
  }

  function blocoFaixas(t, titulo, sub) {
    var tabela = tabelaEditavel(t);
    var nova = t.forms.new ? formHtml(t, t.forms.new) : "";
    var corpo;
    if (tabela && nova) {
      corpo = '<div class="mc-table">' + tabela.replace(/^<div class="mc-table">/, "").replace(/<\/div>$/, "") +
        '<div class="mc-form-inline" style="border-bottom:0">' + nova + "</div></div>";
    } else if (nova) {
      corpo = '<div class="mc-form-card">' + nova + "</div>";
    } else corpo = tabela;
    return '<div class="mc-sec-head"><div>' + titulo + (sub ? "<p>" + sub + "</p>" : "") + "</div>" +
      btn("Nova faixa", "new-faixa", "ghost", hasForms(t) ? " disabled" : "") + "</div>" + corpo;
  }

  function renderRascunho(t) {
    var n = t.faixas.length;
    var aberto = hasForms(t);
    var foot = '<div class="mc-foot"><p>' + (n ? plural(n, "faixa salva", "faixas salvas") : "Nenhuma faixa salva") + "</p>" +
      btn("Cancelar", "cancel-draft", "ghost") +
      (n && !aberto ? btn("Salvar rascunho", "save-draft", "ghost") : "") +
      btn("Publicar tabela", "publish", "dark", !n || aberto ? " disabled" : "") + "</div>";
    return '<div class="mc-card"><div class="mc-card__head"><h3>Tabela de negociação</h3><p>Uma tabela por instituição. Ela agrupa todas as faixas e parcelas.</p></div>' +
      '<div class="mc-field"><label for="t-nome">Nome da tabela<span class="mc-req">*</span></label>' + input("t-nome", t.nome, { text: true, err: t.nomeErr }) +
      (t.nomeErr ? '<p class="mc-err">Dê um nome para a tabela antes de publicar.</p>' : "") + "</div></div>" +
      '<div style="display:flex;flex-direction:column;gap:16px">' + blocoFaixas(t, "<h2>Faixas</h2>", "Nova tabela de negociação · uma faixa por vez · nada vale até publicar.") + "</div>" +
      foot;
  }

  function renderEditando(t) {
    var vN = t.versions[t.versions.length - 1].n;
    var ds = diff(t);
    var aberto = hasForms(t);
    var diffHtml = ds.length
      ? '<div style="display:flex;flex-direction:column;gap:12px"><h3 class="mc-sub-title">Alterações não publicadas</h3><div class="mc-table mc-table--plain"><table><thead><tr>' +
        th("Faixa") + th("Campo alterado") + th("Antes") + th("Depois") + "</tr></thead><tbody>" +
        ds.map(function (o) {
          return '<tr><td><div class="mc-range"><strong>' + esc(o.f.nome) + "</strong><small>" + esc(o.sub) + "</small></div></td><td>" + esc(o.campo) + "</td><td>" + esc(o.antes) + "</td><td>" + esc(o.depois) + "</td></tr>";
        }).join("") + "</tbody></table></div></div>"
      : "";
    return '<div class="mc-alert mc-alert--warn">' + ico("alert", 18) + "<div><strong>Você está editando a tabela</strong><p>As alterações ficam como rascunho e só valem quando você publicar. Todas viram uma única versão nova (v" + (vN + 1) + "). Operações fechadas até lá continuam na v" + vN + ".</p></div></div>" +
      '<div style="display:flex;flex-direction:column;gap:16px">' + blocoFaixas(t, '<h2>Tabela de negociação · v' + vN + ' <span class="mc-badge mc-badge--warn">Editando</span></h2>') + "</div>" +
      diffHtml +
      '<div class="mc-foot"><p></p>' + btn("Descartar alterações", "discard", "ghost") + btn("Publicar alterações", "publish-changes", "dark", aberto || !ds.length ? " disabled" : "") + "</div>";
  }

  function renderPublicada(t) {
    var v = t.versions[t.versions.length - 1];
    var rows = t.faixas.map(function (f) {
      var pop = S.pop === f.id;
      return '<tr class="' + (pop ? "is-hover" : "") + '"><td>' + esc(f.nome) + "</td><td>" + rangeCell(f) + "</td><td>v" + v.n + "</td><td>" + comCell(f) + "</td><td>" + tipoCell(f) + "</td>" +
        '<td class="mc-pcell' + (pop ? " is-pop" : "") + '"><button class="mc-pbtn" type="button">' + parcelasTxt(f) + "</button>" + popParcelas(f) + "</td>" +
        '<td class="is-acts">' + acts(f, "pub") + "</td></tr>";
    }).join("");
    return '<div class="mc-sec-head"><div><h2>Tabela de negociação · v' + v.n + "</h2></div>" + btn("Histórico de versões", "hist", "ghost") + "</div>" +
      '<div class="mc-table" style="margin-top:-8px"><table><thead><tr>' + th("Nome") + th("Faixa de valor") + th("Versão") + th("Comissão") + th("Tipo") + th("Parcelas") + th("Ações", "is-acts") +
      "</tr></thead><tbody>" + rows + "</tbody></table></div>";
  }

  function renderTabela() {
    var t = cur();
    if (!t.created) {
      return '<div class="mc-empty"><h2>Nenhuma tabela de negociação</h2><p>Sem tabela, as operações deste PPI não geram previsão de recebimento.</p>' + btn("Criar tabela de negociação", "create", "teal") + "</div>";
    }
    if (t.editing) return renderEditando(t);
    if (t.versions.length) return renderPublicada(t);
    return renderRascunho(t);
  }

  function renderPanel() {
    document.getElementById("panel").innerHTML = ppi() + tabs() + (S.tab === "dados" ? renderDados() : renderTabela());
  }

  /* ---------- render: modais e toast ---------- */
  function renderModal() {
    var m = S.modal, el = document.getElementById("modal");
    if (!m) { el.innerHTML = ""; return; }
    var t = cur(), h = "";
    var x = '<button class="mc-modal__x" type="button" data-act="close-modal" aria-label="Fechar">' + ico("x", 18) + "</button>";
    if (m.t === "leave") {
      var k = t.order[t.order.length - 1];
      var f = t.forms[k];
      var quem = f ? (f.mode === "new" ? "A Faixa " + f.num + " ainda não foi salva." : "As alterações da Faixa " + f.num + " ainda não foram salvas.") : "A tabela " + (t.nome || "") + " ainda não foi publicada.";
      h = '<div class="mc-modal__card mc-modal__card--sm" role="dialog" aria-modal="true" aria-labelledby="m-t">' +
        '<div class="mc-modal__head"><div><h2 id="m-t">Sair sem salvar?</h2><p>' + esc(quem) + "<br>Se você sair agora, tudo o que preencheu será perdido.</p></div>" + x + "</div>" +
        '<div class="mc-modal__foot" style="border-top:0;padding-top:0">' + btn("Sair sem salvar", "leave-ok", "ghost") + btn("Continuar editando", "close-modal", "teal") + "</div></div>";
    } else if (m.t === "hist") {
      var vs = t.versions.slice().reverse();
      h = '<div class="mc-modal__card" role="dialog" aria-modal="true" aria-labelledby="m-t">' +
        '<div class="mc-modal__head"><div><h2 id="m-t">Histórico de versões</h2><p>Versões publicadas desta tabela.</p></div>' + x + "</div>" +
        '<div class="mc-table mc-table--plain"><table><thead><tr>' + th("Versão") + th("Vigência") + th("Publicada por") + th("Faixas") + th("Status") + th("Ações", "is-acts") + "</tr></thead><tbody>" +
        vs.map(function (v) {
          var vig = v.ate ? v.desde + " até " + v.ate : "Desde " + v.desde;
          return "<tr><td>v" + v.n + '</td><td style="width:40%">' + vig + "</td><td>" + esc(v.por) + "</td><td>" + v.faixas.length + "</td><td>" +
            (v.ate ? '<span class="mc-badge mc-badge--neutral">Encerrada</span>' : '<span class="mc-badge mc-badge--ok">Vigente</span>') + "</td>" +
            '<td class="is-acts">' + btn("Ver", "ver", "ghost", ' data-n="' + v.n + '" style="height:32px;padding:0 10px;font-size:12px"') + "</td></tr>";
        }).join("") + "</tbody></table></div>" +
        '<div class="mc-modal__foot">' + btn("Fechar", "close-modal", "ghost") + "</div></div>";
    } else if (m.t === "ver") {
      var v = t.versions.find(function (x) { return x.n === m.n; });
      var encerrada = !!v.ate;
      h = '<div class="mc-modal__card" role="dialog" aria-modal="true" aria-labelledby="m-t" style="margin-top:-72px">' +
        '<div class="mc-modal__head"><div><h2 id="m-t">Tabela de negociação · v' + v.n + "</h2><p>" + (encerrada ? "Encerrada em " + v.ate : "Vigente desde " + v.desde) + " · publicada por " + esc(v.por) + ".</p></div>" + x + "</div>" +
        (encerrada ? '<div class="mc-alert mc-alert--info">' + ico("info", 16) + "<div><strong>Versão encerrada · só consulta</strong><p>Vigente de " + v.desde + " a " + v.ate + ". As operações fechadas nesse período continuam nesta versão.</p></div></div>" : "") +
        '<div class="mc-table mc-vtable"><div class="mc-vrow mc-vrow--head"><span>Nome' + sortIco() + "</span><span>Faixa de valor" + sortIco() + "</span><span>Versão" + sortIco() + "</span><span>Comissão" + sortIco() + "</span><span>Tipo" + sortIco() + "</span><span>Parcelas" + sortIco() + "</span></div>" +
        v.faixas.map(function (f) {
          return '<div><div class="mc-vrow"><strong>' + esc(f.nome) + "</strong>" + rangeCell(f) + "<span>v" + v.n + "</span><span>" + comCell(f) + "</span><span>" + tipoCell(f) + "</span><span>" + parcelasTxt(f) + "</span></div>" +
            '<div class="mc-vpar-wrap"><table><thead><tr><th style="width:9%">Parcela</th><th style="width:18%">Fração</th><th style="width:18%">% da operação</th><th style="width:18%">Após</th><th style="width:18%">Recorrência</th><th>Dinâmica</th></tr></thead><tbody>' +
            f.parcelas.map(function (p, i) {
              return "<tr><td>" + (i + 1) + "</td><td>" + pctCurto(p.fr) + "</td><td>Auto</td><td>" + quando(p) + "</td><td>" + (p.rec ? p.rec + "x" : "Sem recorrência") + "</td><td>" + (p.din ? "Sim" : "Não") + "</td></tr>";
            }).join("") + "</tbody></table></div></div>";
        }).join("") + "</div>" +
        '<div class="mc-modal__foot">' + btn("Voltar para o histórico", "hist", "ghost") + "</div></div>";
    }
    el.innerHTML = '<div class="mc-modal" data-act="backdrop">' + h + "</div>";
  }

  var toastTimer = 0, toastShown = null;
  function renderToast() {
    var el = document.getElementById("toast");
    if (S.toast === toastShown) return;
    toastShown = S.toast;
    clearTimeout(toastTimer);
    if (!S.toast) { el.innerHTML = ""; return; }
    el.innerHTML = '<div class="mc-toast" role="status"><button class="mc-toast__x" type="button" data-act="close-toast" aria-label="Fechar aviso">' + ico("x", 12) + '</button><span class="mc-toast__ok">' + ico("check", 12) + "</span><p>" + esc(S.toast) + "</p></div>";
    toastTimer = setTimeout(function () { S.toast = null; renderToast(); }, 6000);
  }

  /* ---------- render geral ---------- */
  function render(opts) {
    var foco = document.activeElement && document.activeElement.getAttribute("data-f") || (document.activeElement && document.activeElement.id === "t-nome" ? "t-nome" : null);
    var sel = foco && document.activeElement.selectionStart;
    if (flow.passo) {
      var p = flow.passo();
      if (p != null) passo = p;
    }
    renderTop();
    renderTree();
    renderPanel();
    renderModal();
    if (!opts || opts.toast !== false) renderToast();
    var hash = "#/" + flow.k + "/" + (passo + 1);
    if (location.hash !== hash) history.replaceState(null, "", hash);
    if (foco) {
      var el = document.querySelector('[data-f="' + foco + '"]') || document.getElementById(foco);
      if (el) {
        el.focus();
        try { if (sel != null) el.setSelectionRange(sel, sel); } catch (e) { /* checkbox */ }
      }
    }
  }

  function load(k, i, scroll) {
    flow = FLOW_BY[k] || FLOWS[0];
    i = Math.max(0, Math.min(flow.telas.length - 1, i || 0));
    S = flow.telas[i].s();
    passo = i;
    ui.menu = false;
    toastShown = null;
    render();
    if (scroll !== false) window.scrollTo(0, 0);
    // Nos cenários, leva o olho direto ao ponto da tela que o cenário mostra.
    var alvo = S.pop ? document.querySelector(".mc-pcell.is-pop")
      : S.tip ? document.querySelector(".mc-row.is-tip")
      : flow.grupo === "cenario" && !S.modal ? document.querySelector(".mc-err, .mc-sum__top .mc-badge--warn, .mc-sum__top .mc-badge--err, [data-form]")
      : null;
    if (alvo) alvo.scrollIntoView({ block: "center" });
  }

  /* ---------- ações ---------- */
  function guard(next) {
    var t = cur();
    if (S.tab === "tabela" && hasForms(t)) { S.modal = { t: "leave", next: next }; render(); return; }
    next();
    render();
  }
  function salvarForm(t, k) {
    var form = t.forms[k];
    var v = validar(t, form);
    if (!v.ok) { form.tried = true; render(); return; }
    var f = v.f;
    if (k === "new") {
      f.id = "f" + (++seq);
      t.faixas.push(f);
    } else {
      f.id = k;
      var i = t.faixas.findIndex(function (x) { return x.id === k; });
      t.faixas[i] = f;
    }
    t.faixas.sort(function (a, b) { return (a.ini || 0) - (b.ini || 0); });
    closeForm(t, k);
    render();
  }

  var ACTIONS = {
    flow: function (el) { load(el.getAttribute("data-k"), 0); },
    screen: function (el) { load(flow.k, +el.getAttribute("data-i")); },
    restart: function () { load(flow.k, 0); },
    menu: function () { ui.menu = !ui.menu; renderTop(); },
    "nav-out": function () { S.toast = "Fora do escopo deste protótipo. Use o menu de fluxos no topo."; render(); },
    noop: function () {},
    soon: function () { S.toast = "Cadastro de mesa, produto, parceiro e instituição não faz parte deste protótipo."; render(); },
    node: function (el) {
      var n = BY[el.getAttribute("data-id")];
      S.tip = null; S.pop = null;
      if (n.kind !== "instituicao") { S.open[n.id] = !S.open[n.id]; render({ toast: false }); return; }
      if (n.id === S.sel) return;
      guard(function () { S.sel = n.id; });
    },
    tab: function (el) {
      var tab = el.getAttribute("data-tab");
      if (tab === S.tab) return;
      S.pop = null;
      if (tab === "dados") guard(function () { S.tab = "dados"; });
      else { S.tab = tab; render({ toast: false }); }
    },
    "save-dados": function () { S.toast = "Dados da instituição salvos."; render(); },
    create: function () {
      var t = cur(); t.created = true; t.nome = t.nome || "B Nacional";
      openNew(t);
      render();
    },
    "new-faixa": function () { openNew(cur()); render(); },
    "toggle-faixa": function (el) {
      var t = cur(), id = el.getAttribute("data-id");
      if (t.forms[id]) closeForm(t, id); else openEdit(t, id);
      render();
    },
    "edit-faixa": function (el) {
      var t = cur(), id = el.getAttribute("data-id");
      S.pop = null;
      if (!t.editing && t.versions.length) t.editing = true;
      if (!t.forms[id]) openEdit(t, id);
      render();
      var f = document.querySelector('[data-form="' + id + '"]');
      if (f) f.scrollIntoView({ block: "start", behavior: "smooth" });
    },
    "del-faixa": function (el) {
      var t = cur(), id = el.getAttribute("data-id");
      S.pop = null;
      if (!t.editing && t.versions.length) t.editing = true;
      closeForm(t, id);
      t.faixas = t.faixas.filter(function (f) { return f.id !== id; });
      render();
    },
    "cancel-form": function (el) { closeForm(cur(), el.getAttribute("data-k")); render(); },
    "save-form": function (el) { salvarForm(cur(), el.getAttribute("data-k")); },
    "add-parcela": function (el) {
      var t = cur(), f = t.forms[el.getAttribute("data-k")];
      var resto = 100 - soma(f.d.parcelas);
      var ult = f.d.parcelas[f.d.parcelas.length - 1];
      f.d.parcelas.push({ fr: resto > 0 ? money(resto) : "", meses: String((parseNum(ult && ult.meses) || 0) + 1), rec: "", din: false });
      render();
    },
    "del-parcela": function (el) {
      var t = cur(), f = t.forms[el.getAttribute("data-k")];
      f.d.parcelas.splice(+el.getAttribute("data-i"), 1);
      render();
    },
    "cancel-draft": function () {
      var t = cur();
      if (!t.faixas.length && !hasForms(t)) { S.tables[S.sel] = T0(); render(); return; }
      S.modal = { t: "leave", next: function () { S.tables[S.sel] = T0(); } };
      render();
    },
    "save-draft": function () { S.toast = "Rascunho salvo. Nada vale até você publicar a tabela."; render(); },
    publish: function () {
      var t = cur();
      if (!t.nome.trim()) { t.nomeErr = true; render(); return; }
      t.versions.push(versao(1, t.faixas, HOJE));
      S.toast = "Tabela publicada. A v1 já está vigente para as novas operações.";
      render();
    },
    discard: function () {
      var t = cur(), v = t.versions[t.versions.length - 1];
      t.faixas = clone(v.faixas); t.editing = false; t.forms = {}; t.order = [];
      S.toast = "Alterações descartadas. A v" + v.n + " continua vigente.";
      render();
    },
    "publish-changes": function () {
      var t = cur(), ant = t.versions[t.versions.length - 1];
      ant.ate = HOJE;
      t.versions.push(versao(ant.n + 1, t.faixas, HOJE));
      t.editing = false;
      S.toast = "Versão v" + (ant.n + 1) + " publicada. Operações fechadas antes continuam na v" + ant.n + ".";
      render();
    },
    hist: function () { S.modal = { t: "hist" }; render({ toast: false }); },
    ver: function (el) { S.modal = { t: "ver", n: +el.getAttribute("data-n") }; render({ toast: false }); },
    "close-modal": function () { S.modal = null; render({ toast: false }); },
    backdrop: function (el, ev) { if (ev.target === el) ACTIONS["close-modal"](); },
    "leave-ok": function () {
      var t = cur(), next = S.modal.next;
      t.forms = {}; t.order = [];
      S.modal = null;
      if (next) next();
      render();
    },
    "close-toast": function () { S.toast = null; renderToast(); }
  };

  document.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-act]");
    if (ui.menu && !ev.target.closest(".mc-drop")) { ui.menu = false; renderTop(); }
    if (!el) {
      if ((S.tip || S.pop) && !ev.target.closest(".mc-pcell")) { S.tip = null; S.pop = null; render({ toast: false }); }
      return;
    }
    var fn = ACTIONS[el.getAttribute("data-act")];
    if (!fn) return;
    if (el.tagName === "A") ev.preventDefault();
    fn(el, ev);
  });

  function setField(path, el) {
    if (path === "t-nome") { cur().nome = el.value; cur().nomeErr = false; return false; }
    var parts = path.split(":"); // f:key:campo  ou  f:key:pN:campo
    var t = cur(), form = t.forms[parts[1]];
    if (!form) return false;
    var val = el.type === "checkbox" ? el.checked : el.value;
    if (parts.length === 3) {
      form.d[parts[2]] = val;
      if (parts[2] === "din" && val) form.d.com = "";
    } else {
      form.d.parcelas[+parts[2].slice(1)][parts[3]] = val;
    }
    return true;
  }
  document.addEventListener("input", function (ev) {
    var el = ev.target;
    var path = el.getAttribute("data-f") || (el.id === "t-nome" ? "t-nome" : null);
    if (!path) return;
    if (setField(path, el)) render({ toast: false });
  });
  document.addEventListener("focusout", function (ev) {
    var el = ev.target, path = el.getAttribute && el.getAttribute("data-f");
    if (!path || el.type === "checkbox" || /:(nome|meses|rec)$/.test(path)) return;
    var n = parseNum(el.value);
    // Só reformata o valor no lugar: re-renderizar aqui trocaria o botão que está recebendo o clique.
    if (n != null && el.value !== money(n)) { el.value = money(n); setField(path, el); }
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      if (S.modal) ACTIONS["close-modal"]();
      else if (ui.menu) { ui.menu = false; renderTop(); }
    }
  });
  window.addEventListener("hashchange", fromHash);

  function fromHash() {
    var m = location.hash.match(/^#\/([\w-]+)(?:\/(\d+))?/);
    if (m && FLOW_BY[m[1]]) load(m[1], (+m[2] || 1) - 1);
    else load("criar", 0);
  }
  fromHash();
})();
