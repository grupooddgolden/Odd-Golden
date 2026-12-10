/* ==========================================================================
   SONS DA ODD GOLDEN
   Todos os sons são gerados na hora pelo navegador (nenhum arquivo de áudio).
   Regras: começa DESLIGADO, nunca toca sozinho e só toca depois de um clique.
   Para mudar o volume, mexa no número "vol" de cada nota (valores de 0 a 1).
   ========================================================================== */
(function () {
  'use strict';
  var CHAVE = 'odd-golden-som';
  var ligado = false, ctx = null;
  var botao = document.getElementById('btnSom');
  var texto = document.getElementById('somTexto');
  if (!botao || !texto) return;

  try { ligado = localStorage.getItem(CHAVE) === '1'; } catch (e) {}

  function pintar() {
    botao.setAttribute('aria-pressed', ligado ? 'true' : 'false');
    texto.textContent = ligado ? 'Som ligado' : 'Som desligado';
  }
  function contexto() {
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    if (!ctx) ctx = new C();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  // Uma nota: frequência (Hz), início (s), duração (s), forma da onda, volume, frequência final
  function nota(freq, inicio, dur, tipo, vol, fim) {
    var t = ctx.currentTime + inicio;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(freq, t);
    if (fim) o.frequency.exponentialRampToValueAtTime(fim, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  var SONS = {
    entrar: function () { nota(329.6, 0, 0.2, 'triangle', 0.07); nota(493.9, 0.1, 0.24, 'triangle', 0.07); nota(659.3, 0.2, 0.5, 'sine', 0.06, 880); },
    clique: function () { nota(620, 0, 0.07, 'triangle', 0.035, 520); },
    menu: function () { nota(440, 0, 0.09, 'sine', 0.04, 560); },
    ligar: function () { nota(523, 0, 0.1, 'sine', 0.05); nota(784, 0.08, 0.16, 'sine', 0.05); },
    pulo: function () { nota(420, 0, 0.1, 'square', 0.022, 720); },
    ponto: function () { nota(880, 0, 0.07, 'triangle', 0.05); nota(1175, 0.07, 0.16, 'triangle', 0.05); },
    bateu: function () { nota(260, 0, 0.32, 'sawtooth', 0.04, 70); },
    segredo: function () { [392, 494, 587, 784, 988].forEach(function (f, i) { nota(f, i * 0.09, 0.2, 'triangle', 0.05); }); }
  };
  function tocar(nome) {
    if (!ligado || !contexto()) return;
    var f = SONS[nome];
    if (f) { try { f(); } catch (e) {} }
  }

  botao.addEventListener('click', function () {
    ligado = !ligado;
    try { localStorage.setItem(CHAVE, ligado ? '1' : '0'); } catch (e) {}
    pintar();
    if (ligado && contexto()) { try { SONS.ligar(); } catch (e) {} }
  });

  // Som suave em botões e links. data-som="nenhum" desliga o som de um elemento;
  // data-som="entrar" usa o som de entrada.
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('button, a');
    if (!el || el === botao) return;
    var tipo = el.getAttribute('data-som');
    if (tipo === 'nenhum') return;
    if (!tipo) tipo = el.closest('.menu') ? 'menu' : 'clique';
    tocar(tipo);
  });

  window.OddSom = { tocar: tocar };
  pintar();
})();
