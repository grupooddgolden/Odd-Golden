// Barra de progresso e menu que acompanha a seção atual
(function () {
  var barra = document.createElement('div'); barra.className = 'barra'; document.body.appendChild(barra);
  addEventListener('scroll', function () {
    var max = document.documentElement.scrollHeight - innerHeight;
    var fora = document.getElementById('principal').hidden;
    barra.style.transform = 'scaleX(' + (fora || max <= 0 ? 0 : scrollY / max) + ')';
  }, { passive: true });
  var ul = document.querySelector('.menu ul');
  new MutationObserver(function () {
    var a = ul.querySelector('[aria-current="true"]');
    if (a) ul.scrollTo({ left: a.offsetLeft - ul.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
  }).observe(ul, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
})();
