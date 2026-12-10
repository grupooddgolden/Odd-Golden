/* ==========================================================================
   BARRA LATERAL (estilo blog 2010)
   Textos de Status, Humor do dia, Ouvindo agora e Blogs amigos vêm de
   conteudo/lateral.json. O contador de dias é calculado sozinho.
   Arquivo e Etiquetas são montados pelo js/conteudo.js a partir do Diário.
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('diasTexto')) return;

  // Contador: o dia 1 é 9 de dezembro de 2026 (nascimento da Odd Golden), pelo horário de São Paulo
  function dias() {
    var hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }).split('-');
    var a = Date.UTC(+hoje[0], +hoje[1] - 1, +hoje[2]), b = Date.UTC(2026, 11, 9);
    return Math.max(1, Math.round((a - b) / 86400000) + 1);
  }
  var n = dias();
  $('diasTexto').textContent = 'Hoje é o dia ' + n + ' da Odd Golden.';

  function texto(v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; }
  fetch('conteudo/lateral.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
    var st = texto(d.status, 80); if (st) $('statusFrase').textContent = st;
    var hu = texto(d.humor, 60); if (hu) $('humorTexto').textContent = hu; else $('wHumor').hidden = true;
    var ou = texto(d.ouvindo, 100); if (ou) { $('ouvindoTexto').textContent = '♫ ' + ou; $('wOuvindo').hidden = false; }
    var lista = $('amigosLista'), amigos = (Array.isArray(d.amigos) ? d.amigos : []).filter(function (x) { return x && typeof x.link === 'string' && /^https:\/\/[^\s"'<>]+$/.test(x.link) && texto(x.nome, 40); });
    amigos.forEach(function (x) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.textContent = texto(x.nome, 40); a.href = x.link; a.target = '_blank'; a.rel = 'noopener noreferrer';
      li.appendChild(a); lista.appendChild(li);
    });
    $('wAmigos').hidden = !amigos.length;
  }).catch(function () {});
})();
