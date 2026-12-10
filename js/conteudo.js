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

  /* ---------- Diário ---------- */
  function montarDiario(dados) {
    var raiz = $('listaDiario'); raiz.textContent = '';
    var lista = ordenar((dados && dados.entradas) || []);
    var temExemplo = false;
    if (!lista.length) {
      var breve = el('div', 'caixa entrada-diario');
      breve.appendChild(el('h3', null, 'Em breve'));
      breve.appendChild(el('p', null, 'O diário do coletivo ainda está sendo escrito. Volte aqui daqui a pouco.'));
      raiz.appendChild(breve);
    }
    lista.forEach(function (it) {
      var a = el('article', 'caixa entrada-diario');
      a.appendChild(el('time', null, curta(lerData(it.data))));
      a.appendChild(el('h3', null, it.titulo || 'Sem título'));
      if (it.autor) a.appendChild(el('p', 'autor', 'por ' + it.autor));
      a.appendChild(el('p', null, it.texto || ''));
      if (it.exemplo) temExemplo = true;
      raiz.appendChild(a);
    });
    $('notaDiario').hidden = !temExemplo;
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

  carregar('conteudo/diario.json').then(montarDiario).catch(function () { falha($('listaDiario')); });
  carregar('conteudo/galeria.json').then(montarGaleria).catch(function () { falha($('listaGaleria')); });
  carregar('conteudo/novidades.json').then(montarNovidades).catch(function () { falha($('listaNovidades')); });
})();
