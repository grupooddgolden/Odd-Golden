/* ==========================================================================
   SCRIPT DA ODD GOLDEN
   1) estrelinhas de fundo  2) estrela 3D  3) entrada, transição e navegação
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SECOES = ['inicio', 'grupo', 'diario', 'galeria', 'musica', 'artes', 'novidades', 'quiz', 'recados', 'videos', 'zine'];

  /* ---------- 1) Estrelinhas de fundo: [esquerda %, topo %, tamanho px, duração s, atraso s] ---------- */
  var brilhos = [[6, 10, 16, 9, 0], [14, 62, 10, 7, 2], [24, 28, 12, 11, 4], [33, 84, 18, 8, 1], [44, 14, 10, 10, 3],
    [55, 52, 14, 9, 5], [63, 90, 10, 7, 0], [72, 22, 18, 12, 2], [81, 66, 12, 8, 4], [90, 12, 14, 10, 1],
    [94, 48, 10, 9, 3], [48, 70, 8, 11, 6], [8, 90, 12, 8, 5], [86, 86, 16, 10, 2]];
  var htmlB = '';
  brilhos.forEach(function (b) {
    htmlB += '<svg class="brilho" style="left:' + b[0] + '%;top:' + b[1] + '%;width:' + b[2] + 'px;height:' + b[2] +
      'px;--d:' + b[3] + 's;--a:' + b[4] + 's"><use href="#faisca"/></svg>';
  });
  $('brilhos').innerHTML = htmlB;

  /* ---------- 2) Estrela 3D (usa o desenho original da logo como textura) ---------- */
  var logoEntrada = null, logoTopo = null;

  function criarTexturas(img) {
    var T = THREE, S = 512;
    var c = document.createElement('canvas'); c.width = c.height = S;
    c.getContext('2d').drawImage(img, 0, 0, S, S);
    var cor = new T.CanvasTexture(c);
    cor.encoding = T.sRGBEncoding; cor.anisotropy = 4;

    // Relevo "inflado": silhueta da logo borrada em dois níveis, vira mapa de altura
    var sil = document.createElement('canvas'); sil.width = sil.height = S;
    var sx = sil.getContext('2d');
    sx.drawImage(img, 0, 0, S, S);
    sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#fff'; sx.fillRect(0, 0, S, S);
    var m = document.createElement('canvas'); m.width = m.height = S;
    var mx = m.getContext('2d');
    mx.fillStyle = '#000'; mx.fillRect(0, 0, S, S);
    mx.imageSmoothingEnabled = true; mx.imageSmoothingQuality = 'high';
    [[96, .45], [40, .35], [18, .3]].forEach(function (p) {
      var pq = document.createElement('canvas'); pq.width = pq.height = p[0];
      var pc = pq.getContext('2d'); pc.imageSmoothingEnabled = true; pc.imageSmoothingQuality = 'high';
      pc.drawImage(sil, 0, 0, p[0], p[0]);
      mx.globalAlpha = p[1]; mx.drawImage(pq, 0, 0, S, S);
    });
    mx.globalAlpha = 1;
    return { cor: cor, relevo: new T.CanvasTexture(m) };
  }

  function criarLogo(canvas, tex, opc) {
    var T = THREE;
    var renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var cena = new T.Scene();
    var cam = new T.PerspectiveCamera(30, 1, 0.1, 30);
    cam.position.set(0, 0, 4.7);
    var grupo = new T.Group(); cena.add(grupo);
    var geo = new T.PlaneGeometry(2, 2);

    var FATIAS = 38, PROF = 0.42, i, m, k;
    for (i = 0; i < FATIAS; i++) {          // miolo: várias camadas empilhadas dão espessura
      k = 0.28 + 0.34 * (i / (FATIAS - 1));
      m = new T.Mesh(geo, new T.MeshPhongMaterial({ map: tex.cor, alphaTest: 0.5, side: T.DoubleSide, color: new T.Color(k, k, k), specular: 0x000000, shininess: 5 }));
      m.position.z = -PROF / 2 + PROF * (i / (FATIAS - 1));
      grupo.add(m);
    }
    var frente = new T.Mesh(geo, new T.MeshPhongMaterial({ map: tex.cor, bumpMap: tex.relevo, bumpScale: 1.4, alphaTest: 0.5, color: 0xffffff, specular: 0x7a6a38, shininess: 45 }));
    frente.position.z = PROF / 2 + 0.004;
    grupo.add(frente);
    var costas = new T.Mesh(geo, new T.MeshPhongMaterial({ map: tex.cor, alphaTest: 0.5, color: new T.Color(0.45, 0.45, 0.45), specular: 0x222222, shininess: 20 }));
    costas.position.z = -PROF / 2 - 0.004; costas.rotation.y = Math.PI;
    grupo.add(costas);

    cena.add(new T.AmbientLight(0x9a80e0, 0.75));
    var luz = new T.DirectionalLight(0xfff1c8, 1.15); luz.position.set(2, 3, 5); cena.add(luz);
    var contra = new T.DirectionalLight(0xa88cff, 0.7); contra.position.set(-4, -2, -3); cena.add(contra);

    var giroY = reduz ? -0.4 : 0, giroX = 0, vel = 0, arrastando = false, ux = 0, uy = 0;
    var quer = false, ativo = false, raf = 0, ultimo = 0, tempo = 0;
    var auto = opc.velocidade;

    function tamanho() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      cam.aspect = w / h; cam.updateProjectionMatrix();
      desenhar();
    }
    function desenhar() {
      grupo.rotation.y = giroY; grupo.rotation.x = giroX;
      grupo.position.y = reduz ? 0 : Math.sin(tempo * 1.1) * 0.04;
      luz.position.x = reduz ? 2 : 2 + Math.sin(tempo * 0.7) * 2.4;
      renderer.render(cena, cam);
    }
    function quadro(t) {
      raf = requestAnimationFrame(quadro);
      var dt = Math.min((t - ultimo) / 1000, 0.05); ultimo = t; tempo += dt;
      if (!arrastando) {
        giroY += (auto + vel) * dt;
        vel *= Math.pow(0.04, dt);
        giroX += (0 - giroX) * Math.min(1, dt * 2);
      }
      desenhar();
    }
    function ligar() {
      quer = true;
      if (reduz) { tamanho(); return; }
      if (ativo || document.hidden) return;
      ativo = true; ultimo = performance.now(); raf = requestAnimationFrame(quadro);
      tamanho();
    }
    function desligar() { quer = false; ativo = false; cancelAnimationFrame(raf); }
    document.addEventListener('visibilitychange', function () {
      if (reduz || !quer) return;
      if (document.hidden) { ativo = false; cancelAnimationFrame(raf); } else { ligar(); }
    });

    canvas.addEventListener('pointerdown', function (e) {
      arrastando = true; ux = e.clientX; uy = e.clientY; vel = 0;
      try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
      if (opc.aoArrastar) opc.aoArrastar();
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!arrastando) return;
      var dx = e.clientX - ux, dy = e.clientY - uy; ux = e.clientX; uy = e.clientY;
      giroY += dx * 0.012; vel = dx * 0.6;
      if (opc.vertical) giroX = Math.max(-0.9, Math.min(0.9, giroX + dy * 0.01));
      if (reduz) desenhar();
    });
    function soltar() { arrastando = false; }
    canvas.addEventListener('pointerup', soltar);
    canvas.addEventListener('pointercancel', soltar);
    canvas.addEventListener('keydown', function (e) {
      var passo = 0.3, mudou = true;
      if (e.key === 'ArrowLeft') giroY -= passo;
      else if (e.key === 'ArrowRight') giroY += passo;
      else if (e.key === 'ArrowUp' && opc.vertical) giroX = Math.max(-0.9, giroX - 0.2);
      else if (e.key === 'ArrowDown' && opc.vertical) giroX = Math.min(0.9, giroX + 0.2);
      else mudou = false;
      if (mudou) { e.preventDefault(); if (opc.aoArrastar) opc.aoArrastar(); if (reduz) desenhar(); }
    });
    if (window.ResizeObserver) new ResizeObserver(tamanho).observe(canvas); else window.addEventListener('resize', tamanho);
    return { ligar: ligar, desligar: desligar };
  }

  function iniciar3D() {
    if (!window.THREE) return;
    var img = new Image();
    img.onload = function () {
      try {
        var tex = criarTexturas(img);
        logoEntrada = criarLogo($('canvasEntrada'), tex, { velocidade: 0.5, vertical: true, aoArrastar: function () { $('dica').classList.add('some'); } });
        logoTopo = criarLogo($('canvasTopo'), tex, { velocidade: 0.35, vertical: false });
        document.documentElement.classList.add('tem3d');
        ativarLogoCerto();
      } catch (e) { logoEntrada = logoTopo = null; document.documentElement.classList.remove('tem3d'); }
    };
    img.src = 'imagens/logo.png';
  }
  function ativarLogoCerto() {
    if (!logoEntrada) return;
    if ($('principal').hidden) { logoTopo.desligar(); logoEntrada.ligar(); }
    else { logoEntrada.desligar(); logoTopo.ligar(); }
  }

  /* ---------- 3) Entrada, transição e navegação ---------- */
  var elEntrada = $('entrada'), elPrincipal = $('principal'), cortina = $('cortina');
  var entrando = false, trocando = false;

  function mostrarEntrada() {
    elPrincipal.hidden = true; elEntrada.hidden = false;
    elEntrada.classList.remove('saindo'); cortina.classList.remove('ativa');
    window.scrollTo(0, 0); ativarLogoCerto();
  }
  function mostrarPrincipal() {
    elEntrada.hidden = true; elPrincipal.hidden = false; ativarLogoCerto();
  }
  function rotear() {
    var h = location.hash.replace('#', '');
    if (SECOES.indexOf(h) > -1) {
      var estava = !elPrincipal.hidden;
      mostrarPrincipal();
      if (entrando) { entrando = false; window.scrollTo(0, 0); return; }
      if (!estava) {
        var alvo = $(h);
        if (alvo) setTimeout(function () { alvo.scrollIntoView({ behavior: 'auto', block: 'start' }); }, 30);
      }
    } else {
      mostrarEntrada();
    }
  }
  function concluirEntrada() {
    entrando = true;
    var igual = location.hash === '#inicio';
    mostrarPrincipal();
    window.scrollTo(0, 0);
    if (igual) entrando = false; else location.hash = 'inicio';
    cortina.classList.remove('ativa');
    trocando = false;
  }
  function entrar() {
    if (trocando) return;
    trocando = true;
    if (reduz) { concluirEntrada(); return; }
    elEntrada.classList.add('saindo');
    setTimeout(function () { cortina.classList.add('ativa'); }, 650);
    setTimeout(concluirEntrada, 1150);
  }

  $('btnEntrar').addEventListener('click', entrar);
  var dlg = $('dlgSobre');
  $('btnSobre').addEventListener('click', function () {
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  });
  window.addEventListener('hashchange', rotear);

  // Destaca no menu a seção que está na tela
  if ('IntersectionObserver' in window) {
    var links = {};
    document.querySelectorAll('.menu a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) {
        if (!it.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
        if (links[it.target.id]) links[it.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    SECOES.forEach(function (s) { obs.observe($(s)); });
  }

  rotear();
  iniciar3D();
})();
