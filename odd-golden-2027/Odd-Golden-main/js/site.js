/* ==========================================================================
   SCRIPT DA ODD GOLDEN
   1) estrelinhas de fundo  2) estrela 3D  3) entrada, transição e navegação
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SECOES = ['inicio', 'grupo', 'diario', 'galeria', 'musica', 'artes', 'novidades', 'quiz', 'videos', 'zine'];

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

  /* ---------- 2) Estrela 3D (a própria logo da Odd Golden, extrudada: volume real a partir do contorno em js/logo-forma.json) ---------- */
  var logoEntrada = null, logoTopo = null;
  var PROFUNDIDADE = 0.3;                  // espessura da estrela (a logo ocupa 2 unidades de largura)

  function suavizarLaterais(geo) {         // deixa as paredes curvas lisas (sem aspecto de facetas)
    var pos = geo.attributes.position, nor = geo.attributes.normal, mapa = {}, i, k, m;
    for (i = 0; i < pos.count; i++) {
      if (Math.abs(nor.getZ(i)) > 0.5) continue;
      k = pos.getX(i).toFixed(4) + ',' + pos.getY(i).toFixed(4);
      m = mapa[k] || (mapa[k] = [0, 0]);
      m[0] += nor.getX(i); m[1] += nor.getY(i);
    }
    for (i = 0; i < pos.count; i++) {
      if (Math.abs(nor.getZ(i)) > 0.5) continue;
      m = mapa[pos.getX(i).toFixed(4) + ',' + pos.getY(i).toFixed(4)];
      k = Math.sqrt(m[0] * m[0] + m[1] * m[1]) || 1;
      nor.setXYZ(i, m[0] / k, m[1] / k, 0);
    }
    nor.needsUpdate = true;
  }

  function criarEstrela(dados) {
    var T = THREE, grupo = new T.Group();
    function cor(hex, k) { return new T.Color(hex).convertSRGBToLinear().multiplyScalar(k); }   // cores certas com a saída sRGB
    var frente = new T.MeshPhongMaterial({ color: cor(0xf0b82a, 0.76), specular: 0x100c04, shininess: 80 });                         // faces
    var lado = new T.MeshPhongMaterial({ color: cor(0xc88410, 0.55), emissive: 0x000000, specular: 0x2a1a04, shininess: 30 });       // paredes
    function pontos(plano) {
      var p = [], i;
      for (i = 0; i < plano.length; i += 2) p.push(new T.Vector2(plano[i], plano[i + 1]));
      return p;
    }
    dados.formas.forEach(function (f) {
      var forma = new T.Shape(pontos(f.o));
      f.h.forEach(function (h) { forma.holes.push(new T.Path(pontos(h))); });
      var geo = new T.ExtrudeGeometry(forma, { depth: PROFUNDIDADE, bevelEnabled: false, curveSegments: 1 });
      geo.translate(0, 0, -PROFUNDIDADE / 2);
      suavizarLaterais(geo);
      grupo.add(new T.Mesh(geo, [frente, lado]));
    });
    return grupo;
  }

  function criarLogo(canvas, dados, opc) {
    var T = THREE;
    var renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var cena = new T.Scene();
    var cam = new T.PerspectiveCamera(30, 1, 0.1, 30);
    cam.position.set(0, 0, 4.7);
    var grupo = new T.Group(); cena.add(grupo);
    grupo.add(criarEstrela(dados));

    cena.add(new T.AmbientLight(0x9a80e0, 0.75));
    var luz = new T.DirectionalLight(0xfff1c8, 1.15); luz.position.set(2, 3, 5); cena.add(luz);
    var contra = new T.DirectionalLight(0xa88cff, 0.7); contra.position.set(-4, -2, -3); cena.add(contra);

    var giroY = reduz ? -0.4 : 0, giroX = 0, vel = 0, arrastando = false, ux = 0, uy = 0;
    var quer = false, ativo = false, raf = 0, ultimo = 0, tempo = 0;
    var auto = opc.velocidade, rolagem = 0;

    function tamanho() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      cam.aspect = w / h; cam.updateProjectionMatrix();
      desenhar();
    }
    function desenhar() {
      grupo.rotation.y = giroY + rolagem; grupo.rotation.x = giroX;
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
    return { ligar: ligar, desligar: desligar, rolar: function (r) { rolagem = r; } };
  }

  function iniciar3D() {
    if (!window.THREE || !window.fetch) return;
    Promise.resolve(window.LOGO_FORMA).then(function (dados) {
      try {
        logoEntrada = criarLogo($('canvasEntrada'), dados, { velocidade: 1.1, vertical: true, aoArrastar: function () { $('dica').classList.add('some'); } });
        logoTopo = criarLogo($('canvasTopo'), dados, { velocidade: 0.35, vertical: false });
        document.documentElement.classList.add('tem3d');
        ativarLogoCerto();
      } catch (e) { logoEntrada = logoTopo = null; document.documentElement.classList.remove('tem3d'); }
    }).catch(function () { document.documentElement.classList.remove('tem3d'); });   // sem o contorno: continua a logo plana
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
    elEntrada.classList.remove('saindo'); $('palcoEntrada').removeAttribute('style'); if (logoEntrada) logoEntrada.rolar(0); cortina.classList.remove('ativa');
    window.scrollTo({ top: 0, behavior: 'instant' }); ativarLogoCerto();
  }
  function mostrarPrincipal() {
    elEntrada.hidden = true; elPrincipal.hidden = false; ativarLogoCerto();
  }
  function rotear() {
    var h = location.hash.replace('#', '');
    if (SECOES.indexOf(h) > -1) {
      var estava = !elPrincipal.hidden;
      mostrarPrincipal();
      if (entrando) { entrando = false; window.scrollTo({ top: 0, behavior: 'instant' }); return; }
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
    window.scrollTo({ top: 0, behavior: 'instant' });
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

  // Entrada pela rolagem (rodinha no computador, dedo para cima no celular)
  var armado = true;
  window.addEventListener('scroll', function () {
    if (elEntrada.hidden || trocando) return;
    var p = Math.min(1, window.scrollY / Math.max(1, elEntrada.offsetHeight - window.innerHeight));
    if (p < 0.1) armado = true;
    var palco = $('palcoEntrada');
    if (!reduz) {
      palco.style.transform = 'scale(' + (1 + p * p * 2.4) + ')';
      palco.style.opacity = 1 - Math.max(0, (p - 0.72) / 0.28);
      if (logoEntrada) logoEntrada.rolar(p * Math.PI * 2);
    }
    if (p > 0.97 && armado) {
      armado = false; trocando = true; cortina.classList.add('ativa'); if (window.OddSom) OddSom.tocar('entrar');
      setTimeout(concluirEntrada, reduz ? 0 : 450);
    }
  }, { passive: true });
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