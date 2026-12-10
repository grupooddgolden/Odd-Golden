/* ==========================================================================
   ODD FLAPPY: jogo secreto da Odd Golden
   Abre com 5 toques seguidos na estrela (da entrada ou do topo do site).
   Toque, clique ou barra de espaço: a estrela pula. Esc ou "Sair" fecha.
   Tudo é desenhado num canvas, sem arquivos extras. A melhor pontuação fica
   só no aparelho (localStorage).
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var raiz = $('flappy'), tela = $('flappyTela');
  if (!raiz || !tela || !tela.getContext) return;
  var cx = tela.getContext('2d');
  var painel = $('flappyFim'), resumo = $('flappyResumo'), aviso = $('flappyAviso');
  var CHAVE = 'odd-flappy-melhor';

  /* ---------- números do jogo (multiplicados por "u", a escala da tela) ---------- */
  var GRAVIDADE = 1500, PULO = -440, VEL_INICIAL = 165, VEL_MAX = 250;
  var LARG_CANO = 80, GAP_INICIAL = 205, GAP_MIN = 150, ESPACO = 285, CHAO = 72, RAIO = 17, TAM_ESTRELA = 62;

  var aberto = false, estado = 'pronto', W = 0, H = 0, u = 1, dpr = 1, raf = 0, ultimo = 0, tempo = 0;
  var estrela = { y: 0, v: 0, rot: 0, x: 0 }, canos = [], pontos = 0, melhor = 0, chaoY = 0, deslChao = 0, vel = 0;
  var tremor = 0, podeReiniciar = false, voltarPara = null;
  var estrelas = [], predios = [], ciclo = 0;

  var logo = new Image(), logoPronta = false;
  logo.onload = function () { logoPronta = true; };
  logo.src = 'imagens/logo.png';

  function lerMelhor() { try { return parseInt(localStorage.getItem(CHAVE) || '0', 10) || 0; } catch (e) { return 0; } }
  function gravarMelhor(n) { try { localStorage.setItem(CHAVE, String(n)); } catch (e) {} }
  function som(n) { if (window.OddSom) window.OddSom.tocar(n); }

  /* ---------- fundo: estrelinhas e prédios de São Paulo (sempre iguais) ---------- */
  (function () {
    var s = 7; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (var i = 0; i < 70; i++) estrelas.push({ x: r(), y: r() * 0.85, t: 3 + r() * 7, f: r() * 6, p: 0.05 + r() * 0.2 });
    for (var j = 0; j < 40; j++) { predios.push({ l: 28 + r() * 46, a: 40 + r() * 130 }); ciclo += predios[j].l + 2; }
  })();

  function tamanho() {
    W = window.innerWidth; H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    u = Math.max(0.7, Math.min(H / 640, 1.5));
    chaoY = H - CHAO * u;
    estrela.x = Math.max(80, Math.min(W * 0.3, 240 * u));
  }

  /* ---------- partida ---------- */
  function novoCano(x, anterior) {
    var gap = Math.max(GAP_MIN, GAP_INICIAL - pontos * 2.5) * u;
    var min = 70 * u, max = chaoY - 70 * u - gap;
    var gy = min + Math.random() * Math.max(10, max - min);
    if (anterior) gy = Math.max(min, Math.min(max, Math.max(anterior.gy - 190 * u, Math.min(anterior.gy + 190 * u, gy))));
    canos.push({ x: x, gy: gy, gap: gap, passou: false });
  }
  function reiniciar() {
    pontos = 0; canos = []; vel = VEL_INICIAL * u; estrela.v = 0; estrela.rot = 0; estrela.y = chaoY * 0.45; tremor = 0;
    var x = W + 140 * u, anterior = null;
    while (x < W + ESPACO * u * 2) { novoCano(x, anterior); anterior = canos[canos.length - 1]; x += ESPACO * u; }
    estado = 'pronto'; podeReiniciar = false; painel.hidden = true;
  }
  function pular() {
    if (estado === 'pronto') estado = 'jogando';
    if (estado !== 'jogando') return;
    estrela.v = PULO * u; som('pulo');
  }
  function fim() {
    estado = 'fim'; tremor = 0.25; som('bateu');
    var novo = pontos > melhor;
    if (novo) { melhor = pontos; gravarMelhor(melhor); }
    var texto = pontos + (pontos === 1 ? ' ponto' : ' pontos') + ' · melhor: ' + melhor + (novo && pontos > 0 ? ' (novo recorde!)' : '');
    resumo.textContent = texto; aviso.textContent = 'Fim de jogo. ' + texto + '.';
    setTimeout(function () { if (aberto && estado === 'fim') { painel.hidden = false; podeReiniciar = true; $('flappyOutra').focus(); } }, 650);
  }

  function atualizar(dt) {
    tempo += dt;
    if (tremor > 0) tremor = Math.max(0, tremor - dt);
    if (estado === 'pronto') { estrela.y = chaoY * 0.45 + Math.sin(tempo * 3) * 9 * u; estrela.rot = Math.sin(tempo * 3) * 0.08; deslChao += 60 * u * dt; return; }
    var r = RAIO * u;
    estrela.v += GRAVIDADE * u * dt; estrela.y += estrela.v * dt;
    estrela.rot = Math.max(-0.5, Math.min(1.1, estrela.v / (620 * u)));
    if (estado === 'fim') {
      if (estrela.y + r > chaoY) { estrela.y = chaoY - r; estrela.v = 0; }
      return;
    }
    vel = Math.min(VEL_MAX, VEL_INICIAL + pontos * 4) * u;
    deslChao += vel * dt;
    var larg = LARG_CANO * u, i, c;
    for (i = 0; i < canos.length; i++) {
      c = canos[i]; c.x -= vel * dt;
      if (!c.passou && c.x + larg < estrela.x) { c.passou = true; pontos++; som('ponto'); aviso.textContent = String(pontos); }
    }
    while (canos.length && canos[0].x + larg + 20 * u < 0) canos.shift();
    var ult = canos[canos.length - 1];
    if (!ult || ult.x < W + 40 * u - ESPACO * u + 0) novoCano((ult ? ult.x : W) + ESPACO * u, ult);
    if (estrela.y - r < 0) { estrela.y = r; if (estrela.v < 0) estrela.v = 0; }
    if (estrela.y + r > chaoY) { estrela.y = chaoY - r; fim(); return; }
    var rr = r * 0.88;
    for (i = 0; i < canos.length; i++) {
      c = canos[i];
      if (estrela.x + rr > c.x && estrela.x - rr < c.x + larg && (estrela.y - rr < c.gy || estrela.y + rr > c.gy + c.gap)) { fim(); return; }
    }
  }

  /* ---------- desenho ---------- */
  function faisca(x, y, s) {
    cx.beginPath(); cx.moveTo(x, y - s);
    cx.quadraticCurveTo(x, y, x + s, y); cx.quadraticCurveTo(x, y, x, y + s);
    cx.quadraticCurveTo(x, y, x - s, y); cx.quadraticCurveTo(x, y, x, y - s); cx.fill();
  }
  function cano(x, y, w, h, tampaNaBase) {
    if (h <= 0) return;
    var b = 3 * u;
    cx.fillStyle = '#0d0620'; cx.fillRect(x - b, y - (tampaNaBase ? 0 : b), w + 2 * b, h + b);
    cx.fillStyle = '#f0b82a'; cx.fillRect(x, y, w, h);
    cx.fillStyle = '#ffd966'; cx.fillRect(x + 8 * u, y, 10 * u, h);
    cx.fillStyle = '#c98f0e'; cx.fillRect(x + w - 14 * u, y, 14 * u, h);
    var th = 30 * u, ex = 8 * u, ty = tampaNaBase ? y : y + h - th;
    cx.fillStyle = '#0d0620'; cx.fillRect(x - ex - b, ty - b, w + 2 * ex + 2 * b, th + 2 * b);
    cx.fillStyle = '#f0b82a'; cx.fillRect(x - ex, ty, w + 2 * ex, th);
    cx.fillStyle = '#ffd966'; cx.fillRect(x - ex + 8 * u, ty, 10 * u, th);
    cx.fillStyle = '#c98f0e'; cx.fillRect(x + w + ex - 14 * u, ty, 14 * u, th);
  }
  function texto(t, x, y, tam, cor, contorno) {
    cx.font = '900 ' + tam + 'px Archivo, "Arial Black", system-ui, sans-serif';
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.lineJoin = 'round'; cx.lineWidth = Math.max(4, tam * 0.16); cx.strokeStyle = contorno || '#0d0620';
    cx.strokeText(t, x, y); cx.fillStyle = cor; cx.fillText(t, x, y);
  }
  function desenhar() {
    var i, ox = 0, oy = 0;
    if (tremor > 0) { ox = (Math.random() - 0.5) * 12 * u * (tremor / 0.25); oy = (Math.random() - 0.5) * 12 * u * (tremor / 0.25); }
    cx.save(); cx.translate(ox, oy);
    var ceu = cx.createLinearGradient(0, 0, 0, H);
    ceu.addColorStop(0, '#12082a'); ceu.addColorStop(0.55, '#2a1257'); ceu.addColorStop(1, '#5a3fa8');
    cx.fillStyle = ceu; cx.fillRect(-20, -20, W + 40, H + 40);
    // estrelinhas que piscam e andam devagar
    var d = deslChao;
    cx.fillStyle = '#fbf2d4';
    for (i = 0; i < estrelas.length; i++) {
      var e = estrelas[i], ex = (((e.x * W - d * e.p) % W) + W) % W;
      cx.globalAlpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(tempo * 1.6 + e.f));
      faisca(ex, e.y * chaoY, e.t * u * 0.9);
    }
    cx.globalAlpha = 1;
    // prédios ao longe
    cx.fillStyle = '#1f0f45';
    var x = -((d * 0.25) % (ciclo * u)), n = predios.length;
    for (i = 0; x < W + 80 * u; i = (i + 1) % n) {
      var p = predios[i], lw = p.l * u; cx.fillRect(x, chaoY - p.a * u, lw, p.a * u + 2); x += lw + 2 * u;
    }
    // túneis amarelos
    var larg = LARG_CANO * u;
    for (i = 0; i < canos.length; i++) {
      var c = canos[i];
      cano(c.x, 0, larg, c.gy, false);
      cano(c.x, c.gy + c.gap, larg, chaoY - (c.gy + c.gap), true);
    }
    // chão
    cx.fillStyle = '#0d0620'; cx.fillRect(-20, chaoY, W + 40, H - chaoY + 20);
    cx.fillStyle = '#f0b82a'; cx.fillRect(-20, chaoY, W + 40, 5 * u);
    cx.fillStyle = '#2a1257';
    var passo = 36 * u, off = -(d % passo);
    for (x = off - passo; x < W + passo; x += passo) {
      cx.beginPath(); cx.moveTo(x, chaoY + 5 * u); cx.lineTo(x + passo * 0.5, chaoY + 5 * u); cx.lineTo(x + passo * 0.5 - 14 * u, H); cx.lineTo(x - 14 * u, H); cx.closePath(); cx.fill();
    }
    // estrela
    var s = TAM_ESTRELA * u;
    cx.save(); cx.translate(estrela.x, estrela.y); cx.rotate(estrela.rot);
    if (logoPronta) cx.drawImage(logo, -s / 2, -s / 2, s, s);
    else { cx.fillStyle = '#f0b82a'; faisca(0, 0, s * 0.5); }
    cx.restore();
    // textos
    if (estado === 'pronto') {
      texto('ODD FLAPPY', W / 2, H * 0.2, Math.min(64 * u, W / 7.5), '#f0b82a');
      texto('Toque, clique ou aperte espaço', W / 2, H * 0.2 + 52 * u, Math.min(22 * u, W / 17), '#fbf2d4');
      if (melhor > 0) texto('Melhor: ' + melhor, W / 2, H * 0.2 + 86 * u, Math.min(20 * u, W / 18), '#b79cff');
    } else {
      texto(String(pontos), W / 2, 76 * u, 64 * u, '#fbf2d4');
    }
    cx.restore();
  }

  /* ---------- laço principal ---------- */
  function quadro(t) {
    raf = requestAnimationFrame(quadro);
    var dt = Math.min((t - ultimo) / 1000, 0.033); ultimo = t;
    atualizar(dt); desenhar();
  }
  function ligar() { cancelAnimationFrame(raf); ultimo = performance.now(); raf = requestAnimationFrame(quadro); }

  /* ---------- abrir e fechar ---------- */
  function abrir() {
    if (aberto) return;
    aberto = true; voltarPara = document.activeElement;
    melhor = lerMelhor();
    raiz.hidden = false; document.documentElement.classList.add('flappy-aberto');
    tamanho(); reiniciar(); som('segredo');
    aviso.textContent = 'Odd Flappy aberto. Toque ou aperte espaço para a estrela pular.';
    tela.focus({ preventScroll: true });
    if (!document.hidden) ligar();
  }
  function fechar() {
    if (!aberto) return;
    aberto = false; cancelAnimationFrame(raf);
    raiz.hidden = true; document.documentElement.classList.remove('flappy-aberto');
    if (voltarPara && voltarPara.focus) { try { voltarPara.focus({ preventScroll: true }); } catch (e) {} }
  }

  tela.addEventListener('pointerdown', function (e) { e.preventDefault(); if (aberto) pular(); });
  document.addEventListener('keydown', function (e) {
    if (!aberto) return;
    if (e.key === 'Escape') { e.preventDefault(); fechar(); return; }
    var alvo = e.target && e.target.tagName;
    if (alvo === 'BUTTON') return;
    if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); pular(); }
  });
  $('flappyOutra').addEventListener('click', function () { if (!podeReiniciar) return; reiniciar(); tela.focus({ preventScroll: true }); });
  $('flappySair').addEventListener('click', fechar);
  $('flappySairFim').addEventListener('click', fechar);
  window.addEventListener('resize', function () { if (aberto) { var ant = chaoY; tamanho(); if (ant !== chaoY) reiniciar(); } });
  document.addEventListener('visibilitychange', function () { if (!aberto) return; if (document.hidden) cancelAnimationFrame(raf); else ligar(); });

  /* ---------- o segredo: 5 toques seguidos na estrela ---------- */
  var toques = 0, ultimoToque = 0;
  function observar(el) {
    if (!el) return;
    var x0 = null, y0 = 0, t0 = 0;
    el.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); });
    el.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var mov = Math.hypot(e.clientX - x0, e.clientY - y0), dur = performance.now() - t0, agora = performance.now();
      x0 = null;
      if (mov > 12 || dur > 600) { toques = 0; return; }
      toques = (agora - ultimoToque < 1500) ? toques + 1 : 1; ultimoToque = agora;
      if (toques >= 5) { toques = 0; abrir(); }
    });
    el.addEventListener('pointercancel', function () { x0 = null; });
  }
  var c1 = $('canvasEntrada'), c2 = $('canvasTopo');
  observar(c1 && c1.parentNode); observar(c2 && c2.parentNode);
})();
