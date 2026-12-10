/* ==========================================================================
   QUIZ "QUAL TIPO DE ODD VOCÊ É?"
   Roda só no navegador: nada é guardado nem enviado.
   Para mudar perguntas ou resultados, edite as listas PERGUNTAS e TIPOS abaixo.
   Cada resposta soma 1 ponto pro tipo indicado (a, b, c ou d).
   ========================================================================== */
(function () {
  'use strict';
  var caixa = document.getElementById('quizPergunta');
  var resultado = document.getElementById('quizResultado');
  var comecar = document.getElementById('quizComecar');
  if (!caixa || !resultado || !comecar) return;

  var TIPOS = {
    a: { nome: 'Estrela Roxa', texto: 'Você é sonhador e vive meio no mundo da lua, no melhor sentido. Curte noite, música no fone e ideia estranha que ninguém mais teve. Se for pra ser diferente, que seja de verdade.' },
    b: { nome: 'Gota Dourada', texto: 'Você é o caos que anima a turma. Se tem zoeira, piada interna ou plano maluco, você já está no meio. A vida é mais leve quando você aparece.' },
    c: { nome: 'Olho Aberto', texto: 'Você percebe tudo: detalhe, vibe, o que ninguém notou. Gosta de entender as coisas e de guardar o momento certo pra falar. Quando você fala, todo mundo escuta.' },
    d: { nome: 'Mão na Massa', texto: 'Você transforma ideia em coisa: desenho, adesivo, caderno rabiscado, projeto. Quem tem você por perto sempre acaba com algo novo pra mostrar.' }
  };
  var PERGUNTAS = [
    { p: 'Sábado, sem plano nenhum. O que você faz?', r: [['Fico ouvindo música e viajando nos pensamentos', 'a'], ['Chamo a galera e a gente inventa alguma coisa', 'b'], ['Saio pra ver o que está rolando por aí', 'c'], ['Pego caderno e canetas e começo a criar', 'd']] },
    { p: 'Que tipo de música combina mais com você?', r: [['Algo calmo e meio sonhador', 'a'], ['Qualquer uma que dê pra cantar errado em grupo', 'b'], ['Aquela que quase ninguém conhece', 'c'], ['A que me dá vontade de desenhar ou fazer algo', 'd']] },
    { p: 'No grupo, você costuma ser quem...', r: [['Chega com a ideia mais diferente', 'a'], ['Faz todo mundo rir', 'b'], ['Percebe o que os outros não viram', 'c'], ['Faz acontecer o que foi combinado', 'd']] },
    { p: 'Qual horário é o seu?', r: [['Madrugada, quando tudo fica quieto', 'a'], ['Intervalo da escola, claro', 'b'], ['Fim de tarde, com a luz bonita', 'c'], ['Qualquer um em que dê pra criar', 'd']] },
    { p: 'Você ganhou um adesivo do logo da Odd Golden. Onde cola?', r: [['No fone de ouvido ou no celular', 'a'], ['No lugar mais inesperado possível', 'b'], ['Onde só quem presta atenção vai ver', 'c'], ['No caderno, no meio dos desenhos', 'd']] },
    { p: 'Pra fechar: o que significa ser odd, ou seja, diferente?', r: [['Ser eu mesmo, sem me preocupar com o resto', 'a'], ['Não levar nada tão a sério', 'b'], ['Ver o mundo de um jeito que poucos veem', 'c'], ['Criar o que ainda não existe', 'd']] }
  ];

  var indice = 0, pontos;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function mostrar() {
    caixa.textContent = '';
    var q = PERGUNTAS[indice];
    caixa.appendChild(el('p', 'quiz-progresso', 'Pergunta ' + (indice + 1) + ' de ' + PERGUNTAS.length));
    var fs = el('fieldset'); var lg = el('legend', null, q.p); fs.appendChild(lg);
    q.r.forEach(function (op) {
      var b = el('button', 'quiz-opcao', op[0]); b.type = 'button';
      b.addEventListener('click', function () { pontos[op[1]]++; indice++; indice < PERGUNTAS.length ? mostrar() : fim(); });
      fs.appendChild(b);
    });
    caixa.appendChild(fs);
    lg.tabIndex = -1; lg.focus({ preventScroll: true });
  }
  function fim() {
    var melhor = 'a';
    ['a', 'b', 'c', 'd'].forEach(function (k) { if (pontos[k] > pontos[melhor]) melhor = k; });
    var t = TIPOS[melhor];
    caixa.hidden = true; resultado.hidden = false; resultado.textContent = '';
    resultado.appendChild(el('p', 'quiz-progresso', 'Você é'));
    var h = el('h3', null, t.nome); h.tabIndex = -1; resultado.appendChild(h);
    resultado.appendChild(el('p', null, t.texto));
    var acoes = el('div', 'acoes');
    var refazer = el('button', 'botao vazado', 'Fazer de novo'); refazer.type = 'button';
    refazer.addEventListener('click', iniciar);
    acoes.appendChild(refazer); resultado.appendChild(acoes);
    h.focus({ preventScroll: true });
  }
  function iniciar() { pontos = { a: 0, b: 0, c: 0, d: 0 }; indice = 0; resultado.hidden = true; caixa.hidden = false; mostrar(); }
  comecar.addEventListener('click', iniciar);
})();
