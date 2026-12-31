/* ==========================================================================
   CONTEÚDO DA ODD GOLDEN
   Lê os arquivos da pasta "conteudo/" e monta Diário, Galeria e Novidades.
   Para publicar algo novo, edite os arquivos .json (veja GUIA-ADMINISTRADORES.md).
   Os textos são inseridos como texto puro, então nada digitado vira código.
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var ABREV = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

  function lerData(v) {            // aceita 2026-12-09 ou 09/12/2026
    if (typeof v !== 'string') return null;
    var m = v.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return { a: +m[1], m: +m[2], d: +m[3] };
    m = v.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (m) return { a: +m[3], m: +m[2], d: +m[1] };
    return null;
  }
  function chave(d) { return d ? d.a * 10000 + d.m * 100 + d.d : 0; }
  function curta(d) { return d ? (d.d < 10 ? '0' : '') + d.d + ' ' + ABREV[d.m - 1] + ' ' + d.a : ''; }
  function ordenar(lista) {
    return lista.slice().sort(function (a, b) { return chave(lerData(b.data)) - chave(lerData(a.data)); });
  }
  function caminho(p) {            // só aceita caminhos simples dentro do site
    if (typeof p !== 'string') return null;
    p = p.replace(/^\/+/, '');
    if (!/^[\w\-.\/ ()%]+$/.test(p) || p.indexOf('..') > -1) return null;
    return p;
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function carregar(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function falha(raiz) {
    raiz.textContent = '';
    raiz.appendChild(el('p', 'leve', 'Não deu pra carregar agora. Tente de novo em alguns minutos.'));
  }

  /* ---------- Diário (posts com etiquetas, arquivo por mês e filtro) ---------- */
  var diarioTodos = [], filtro = null;
  function etiquetasDe(it) {
    return (Array.isArray(it.etiquetas) ? it.etiquetas : []).filter(function (t) { return typeof t === 'string' && t.trim(); })
      .map(function (t) { return t.trim().toLowerCase().replace(/^#/, '').slice(0, 24); });
  }
  function mesDe(it) { var d = lerData(it.data); return d ? d.a + '-' + (d.m < 10 ? '0' : '') + d.m : ''; }
  function irParaDiario() { var s = $('diario'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'start' }); }
  function aplicarFiltro(f) { filtro = f; desenharDiario(); irParaDiario(); }
  function botaoFiltro(cls, txt, f) {
    var b = el('button', cls, txt); b.type = 'button'; b.setAttribute('data-som', 'clique');
    b.addEventListener('click', function () { aplicarFiltro(f); }); return b;
  }
  function desenharLateral() {
    var arq = $('arquivoLista'), et = $('etiquetasLista'); if (!arq || !et) return;
    var meses = {}, tags = {};
    diarioTodos.forEach(function (it) {
      var m = mesDe(it); if (m) meses[m] = (meses[m] || 0) + 1;
      etiquetasDe(it).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; });
    });
    arq.textContent = '';
    var ks = Object.keys(meses).sort().reverse();
    if (!ks.length) arq.appendChild(el('li', 'leve', 'Nenhum post ainda'));
    ks.forEach(function (k) {
      var p = k.split('-'), li = el('li');
      li.appendChild(botaoFiltro('link-botao', MESES[+p[1] - 1] + ' de ' + p[0] + ' (' + meses[k] + ')', { tipo: 'mes', v: k, rotulo: MESES[+p[1] - 1] + ' de ' + p[0] }));
      arq.appendChild(li);
    });
    et.textContent = '';
    var nomes = Object.keys(tags).sort();
    $('wEtiquetas').hidden = !nomes.length;
    nomes.forEach(function (t) { et.appendChild(botaoFiltro('etiqueta', '#' + t, { tipo: 'tag', v: t, rotulo: '#' + t })); });
  }
  function desenharDiario() {
    var raiz = $('listaDiario'); raiz.textContent = '';
    var barra = $('diarioFiltro');
    if (!barra) { barra = el('p', 'diario-filtro'); barra.id = 'diarioFiltro'; raiz.parentNode.insertBefore(barra, raiz); }
    barra.textContent = ''; barra.hidden = !filtro;
    if (filtro) {
      barra.appendChild(document.createTextNode('Mostrando: ' + filtro.rotulo + ' '));
      var ver = el('button', 'link-botao', 'ver todos os posts'); ver.type = 'button';
      ver.addEventListener('click', function () { filtro = null; desenharDiario(); });
      barra.appendChild(ver);
    }
    var lista = diarioTodos.filter(function (it) {
      if (!filtro) return true;
      return filtro.tipo === 'tag' ? etiquetasDe(it).indexOf(filtro.v) > -1 : mesDe(it) === filtro.v;
    });
    var temExemplo = false;
    if (!diarioTodos.length) {
      var breve = el('div', 'caixa entrada-diario');
      breve.appendChild(el('h3', null, 'Em breve'));
      breve.appendChild(el('p', null, 'O diário do coletivo ainda está sendo escrito. Volte aqui daqui a pouco.'));
      raiz.appendChild(breve);
    }
    lista.forEach(function (it) {
      var a = el('article', 'caixa entrada-diario post');
      a.appendChild(el('h3', null, it.titulo || 'Sem título'));
      var meta = el('p', 'post-meta');
      meta.appendChild(document.createTextNode((it.autor ? 'Postado por ' + it.autor + ' em ' : 'Postado em ') + curta(lerData(it.data))));
      a.appendChild(meta);
      var tx = String(it.texto || '');
      if (tx.length > 420) {
        var corte = tx.lastIndexOf(' ', 420); if (corte < 200) corte = 420;
        a.appendChild(el('p', null, tx.slice(0, corte) + '…'));
        var det = el('details', 'ler-mais'); det.appendChild(el('summary', null, 'Ler mais'));
        det.appendChild(el('p', null, tx.slice(corte).trim())); a.appendChild(det);
      } else a.appendChild(el('p', null, tx));
      var ts = etiquetasDe(it);
      if (ts.length) {
        var linha = el('p', 'post-etiquetas'); linha.appendChild(document.createTextNode('Etiquetas: '));
        ts.forEach(function (t) { linha.appendChild(botaoFiltro('etiqueta', '#' + t, { tipo: 'tag', v: t, rotulo: '#' + t })); });
        a.appendChild(linha);
      }
      if (it.exemplo) temExemplo = true;
      raiz.appendChild(a);
    });
    if (diarioTodos.length && !lista.length) raiz.appendChild(el('p', 'leve', 'Nenhum post com esse filtro.'));
    $('notaDiario').hidden = !temExemplo;
  }
  function montarDiario(dados) {
    diarioTodos = ordenar((dados && dados.entradas) || []); filtro = null;
    desenharDiario(); desenharLateral();
  }

  /* ---------- Galeria ---------- */
  function abrirFoto(f, src, alt) {
    var dlg = $('dlgFoto');
    $('fotoGrande').src = src; $('fotoGrande').alt = alt;
    $('fotoLegenda').textContent = f.legenda || '';
    $('fotoLegenda').hidden = !f.legenda;
    $('fotoData').textContent = curta(lerData(f.data));
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }
  function foto(f) {
    var src = caminho(f.arquivo);
    if (!src) return null;
    var alt = f.alt || f.legenda || 'Foto do coletivo publicada em ' + curta(lerData(f.data));
    var fig = el('figure', 'foto');
    var btn = el('button', 'foto-abrir');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Ampliar foto: ' + alt);
    var q = el('div', 'quadro com-foto');
    var img = new Image();
    img.alt = alt; img.loading = 'lazy'; img.decoding = 'async'; img.src = src;
    img.addEventListener('error', function () { fig.hidden = true; });   // arquivo ausente: não mostra quadro quebrado
    q.appendChild(img); btn.appendChild(q); fig.appendChild(btn);
    if (f.legenda) fig.appendChild(el('figcaption', null, f.legenda));
    btn.addEventListener('click', function () { abrirFoto(f, src, alt); });
    return fig;
  }
  function montarGaleria(dados) {
    var raiz = $('listaGaleria'); raiz.textContent = '';
    var fotos = ordenar((dados && dados.fotos) || []).filter(function (f) { return caminho(f.arquivo); });
    if (!fotos.length) {
      raiz.appendChild(el('p', 'leve', 'Ainda não há fotos publicadas. Elas entram aqui quando todo mundo autorizar.'));
      var vazio = el('div', 'galeria');
      for (var i = 0; i < 3; i++) {
        var fg = el('figure', 'foto');
        var q = el('div', 'quadro'); q.style.setProperty('--ar', '4/5');
        q.appendChild(el('span', null, 'Foto em breve'));
        fg.appendChild(q); vazio.appendChild(fg);
      }
      raiz.appendChild(vazio);
      return;
    }
    var grupo = null, grade = null, ultimo = '';
    fotos.forEach(function (f) {
      var d = lerData(f.data);
      var rotulo = d ? MESES[d.m - 1] + ' de ' + d.a : 'Sem data';
      if (rotulo !== ultimo) {
        ultimo = rotulo;
        grupo = el('h3', 'mes', rotulo);
        grade = el('div', 'galeria');
        raiz.appendChild(grupo); raiz.appendChild(grade);
      }
      var fig = foto(f);
      if (fig) grade.appendChild(fig);
    });
  }

  /* ---------- Novidades ---------- */
  function montarNovidades(dados) {
    var raiz = $('listaNovidades'); raiz.textContent = '';
    ordenar((dados && dados.novidades) || []).forEach(function (n) {
      var li = el('li');
      li.appendChild(el('time', null, curta(lerData(n.data))));
      li.appendChild(el('strong', null, n.titulo || ''));
      if (n.texto) li.appendChild(el('span', null, n.texto));
      raiz.appendChild(li);
    });
  }

  /* ---------- Música (mixtapes) ---------- */
  function linkSeguro(u) { return typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : null; }
  function montarMusica(dados) {
    var raiz = $('listaMixtape'); raiz.textContent = '';
    var fitas = ((dados && dados.mixtapes) || []).filter(function (f) { return f && Array.isArray(f.faixas) && f.faixas.length; });
    $('musicaVazia').hidden = fitas.length > 0;
    fitas.sort(function (a, b) { return String(b.mes || '').localeCompare(String(a.mes || '')); });
    fitas.forEach(function (f) {
      var c = el('article', 'caixa fita');
      var cass = el('div', 'cassete'); cass.setAttribute('aria-hidden', 'true');
      cass.appendChild(el('span', 'cassete-rotulo', 'Odd Golden · Mixtape'));
      var jan = el('span', 'cassete-janela'); jan.appendChild(el('i')); jan.appendChild(el('i')); cass.appendChild(jan);
      c.appendChild(cass);
      c.appendChild(el('h3', 'fita-titulo', f.titulo || 'Mixtape'));
      var d = lerData(String(f.mes || '') + (/^\d{4}-\d{2}$/.test(String(f.mes || '')) ? '-01' : ''));
      if (d) c.appendChild(el('p', 'leve', MESES[d.m - 1] + ' de ' + d.a));
      var ol = el('ol', 'faixas');
      f.faixas.forEach(function (t) {
        var li = el('li');
        var url = linkSeguro(t.link), nome = t.titulo || 'Faixa sem nome';
        var tit;
        if (url) { tit = el('a', 'faixa-titulo', nome); tit.href = url; tit.target = '_blank'; tit.rel = 'noopener noreferrer'; }
        else tit = el('strong', 'faixa-titulo', nome);
        li.appendChild(tit);
        var linha = [t.artista, t.escolhida_por ? 'escolha de ' + t.escolhida_por : ''].filter(Boolean).join(' · ');
        if (linha) li.appendChild(el('span', 'leve', linha));
        ol.appendChild(li);
      });
      c.appendChild(ol); raiz.appendChild(c);
    });
  }

  /* ---------- Vídeos (só links; nada é incorporado) ---------- */
  function montarVideos(dados) {
    var raiz = $('listaVideos'); raiz.textContent = '';
    var lista = ordenar(((dados && dados.videos) || []).filter(function (v) { return v && linkSeguro(v.link); }));
    if (!lista.length) {
      var b = el('div', 'caixa entrada-diario');
      b.appendChild(el('h3', null, 'Em breve'));
      b.appendChild(el('p', null, 'Os primeiros vídeos entram aqui assim que todo mundo que aparece autorizar.'));
      raiz.appendChild(b); return;
    }
    lista.forEach(function (v) {
      var url = linkSeguro(v.link), host = '';
      try { host = new URL(url).hostname.replace(/^www\./, ''); } catch (e) {}
      var c = el('article', 'caixa video');
      var capa = el('div', 'video-capa'); capa.setAttribute('aria-hidden', 'true'); capa.appendChild(el('i')); c.appendChild(capa);
      c.appendChild(el('time', null, curta(lerData(v.data))));
      c.appendChild(el('h3', null, v.titulo || 'Vídeo'));
      if (v.descricao) c.appendChild(el('p', null, v.descricao));
      var a = el('a', 'botao cheio', 'Assistir' + (host ? ' em ' + host : ''));
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      c.appendChild(a); raiz.appendChild(c);
    });
  }

  /* ---------- Zine / Dicionário Odd ---------- */
  function montarZine(dados) {
    var raiz = $('listaZine'); raiz.textContent = '';
    ((dados && dados.verbetes) || []).forEach(function (v) {
      if (!v || !v.palavra) return;
      var a = el('article', 'verbete');
      a.appendChild(el('h3', null, v.palavra));
      if (v.classe) a.appendChild(el('p', 'classe', v.classe));
      a.appendChild(el('p', null, v.significado || ''));
      raiz.appendChild(a);
    });
    if (!raiz.children.length) raiz.appendChild(el('p', 'leve', 'O zine ainda está sendo montado.'));
  }

  carregar('conteudo/musica.json').then(montarMusica).catch(function () { $('listaMixtape').textContent = ''; });
  carregar('conteudo/videos.json').then(montarVideos).catch(function () { falha($('listaVideos')); });
  carregar('conteudo/zine.json').then(montarZine).catch(function () { falha($('listaZine')); });
  carregar('conteudo/diario.json').then(montarDiario).catch(function () { falha($('listaDiario')); });
  carregar('conteudo/galeria.json').then(montarGaleria).catch(function () { falha($('listaGaleria')); });
  carregar('conteudo/novidades.json').then(montarNovidades).catch(function () { falha($('listaNovidades')); });
})();
