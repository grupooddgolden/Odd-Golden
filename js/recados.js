/* ==========================================================================
   CAIXINHA DE RECADOS
   O recado NÃO aparece no site: ele é enviado por e-mail para o grupo, usando
   o serviço gratuito FormSubmit (formsubmit.co). Veja o GUIA-RECADOS no
   GUIA-ADMINISTRADORES.md (ativação na primeira vez).
   ========================================================================== */
(function () {
  'use strict';
  var DESTINO = 'grupooddgolden@gmail.com';
  var form = document.getElementById('recadosForm');
  if (!form) return;
  var texto = document.getElementById('recadosTexto'), botao = document.getElementById('recadosEnviar');
  var msg = document.getElementById('recadosMsg'), contador = document.getElementById('recadosContador');
  var isca = document.getElementById('recadosIsca');
  var ESPERA = 30, resto = 0, relogio = 0, enviando = false;

  function dizer(t, erro) { msg.textContent = t || ''; msg.classList.toggle('erro', !!erro); }
  function rotular() { botao.disabled = enviando || resto > 0; botao.textContent = resto > 0 ? 'Aguarde ' + resto + 's' : 'Enviar recado'; }
  function esperar() {
    resto = ESPERA; rotular(); clearInterval(relogio);
    relogio = setInterval(function () { resto--; if (resto <= 0) { resto = 0; clearInterval(relogio); } rotular(); }, 1000);
  }
  function lerLocal(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function gravarLocal(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  texto.addEventListener('input', function () { contador.textContent = texto.value.length + '/500'; });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (enviando || resto > 0) return;
    var t = texto.value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u200B-\u200F\u2028-\u202E\u2060-\u2064\uFEFF]/g, '').trim();
    if (t.length < 5) { dizer('Escreva um pouco mais pra gente entender.', true); return; }
    if (isca.value) { dizer('Recado enviado. Obrigado!'); return; }          /* robô: finge que deu certo */
    var n = parseInt(lerLocal('odd-recados-n') || '0', 10);
    if (n >= 5) { dizer('Você já mandou vários recados agora. Tente de novo mais tarde.', true); return; }
    enviando = true; rotular(); dizer('Enviando…');
    var ctl = window.AbortController ? new AbortController() : null;
    var limite = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    fetch('https://formsubmit.co/ajax/' + encodeURIComponent(DESTINO), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ recado: t, _subject: 'Novo recado anônimo - Odd Golden', _template: 'table', _captcha: 'false' }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) { clearTimeout(limite); return r.json().then(function (j) { return { ok: r.ok && String(j.success) !== 'false', j: j }; }); })
      .then(function (r) {
        enviando = false;
        if (r.ok) { texto.value = ''; contador.textContent = '0/500'; gravarLocal('odd-recados-n', String(n + 1)); dizer('Recado enviado! Obrigado por falar com a gente.'); esperar(); }
        else { dizer('Não deu pra enviar agora. Tente de novo mais tarde ou escreva pro e-mail do grupo.', true); rotular(); }
      }).catch(function () { enviando = false; dizer('Sem conexão ou o envio falhou. Tente de novo ou escreva pro e-mail do grupo.', true); rotular(); });
  });
})();
