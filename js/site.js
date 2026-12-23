/* GP Toys · amostra (rodada 3). Sem este arquivo a página funciona inteira: todo botão de WhatsApp é um link comum.
   Ele faz três coisas: a entrada das seções, o botão fixo que se guarda, e o montador da mensagem.
   Nada é guardado nem enviado: o montador só escreve o texto no link do WhatsApp, dentro do navegador. */
(function () {
  'use strict';

  var parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var temObservador = 'IntersectionObserver' in window;

  /* 1 · entrada: o estado inicial é posto aqui, nunca no CSS, e só para o que ainda está abaixo da tela */
  if (!parado && temObservador) {
    var alvos = document.querySelectorAll('.muda__lista li, .sequencia, .etapa, .prova__topo, .galeria__item, .chamada__corpo');
    var poste = document.querySelector('.trilho__poste');
    var altura = window.innerHeight || document.documentElement.clientHeight;

    var entrada = new IntersectionObserver(function (itens) {
      itens.forEach(function (item) {
        if (!item.isIntersecting) { return; }
        item.target.classList.remove('entra--antes');
        entrada.unobserve(item.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    Array.prototype.forEach.call(alvos, function (el) {
      if (el.getBoundingClientRect().top < altura) { return; }
      el.classList.add('entra', 'entra--antes');
      entrada.observe(el);
    });

    /* o poste das etapas cresce quando o título da seção aparece */
    var cabeca = document.querySelector('.como__cabeca');
    if (poste && cabeca && poste.getBoundingClientRect().top >= altura * 0.6) {
      poste.classList.add('cresce', 'cresce--antes');
      new IntersectionObserver(function (itens, obs) {
        if (itens[0].isIntersecting) { poste.classList.remove('cresce--antes'); obs.disconnect(); }
      }, { rootMargin: '0px 0px -8% 0px' }).observe(cabeca);
    }

    /* trava de segurança: se algo impedir o observador, o que está na tela volta ao lugar em 4 s */
    window.setTimeout(function () {
      if (document.visibilityState === 'hidden') { return; }
      Array.prototype.forEach.call(document.querySelectorAll('.entra--antes, .cresce--antes'), function (el) {
        if (el.getBoundingClientRect().top < (window.innerHeight || 0)) { el.classList.remove('entra--antes', 'cresce--antes'); }
      });
    }, 4000);
  }

  /* 2 · botão fixo: some enquanto o botão da abertura, o montador ou o link do rodapé estão na tela */
  var fixo = document.getElementById('whats-fixo');
  if (fixo && temObservador) {
    var visiveis = {};
    var vigia = new IntersectionObserver(function (itens) {
      itens.forEach(function (item) { visiveis[item.target.id] = item.isIntersecting; });
      var guardar = Object.keys(visiveis).some(function (k) { return visiveis[k]; });
      fixo.classList.toggle('whats-fixo--guardado', guardar);
      if (guardar) { fixo.setAttribute('inert', ''); fixo.setAttribute('aria-hidden', 'true'); }
      else { fixo.removeAttribute('inert'); fixo.removeAttribute('aria-hidden'); }
    });
    ['acao-principal', 'montador', 'acao-rodape'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { vigia.observe(el); }
    });
  }

  /* 3 · montador: as perguntas só aparecem com JavaScript; sem ele fica o link comum do WhatsApp */
  var perguntas = document.getElementById('montador-perguntas');
  var enviar = document.getElementById('acao-final');
  var previa = document.getElementById('montador-previa');
  if (perguntas && enviar && previa) {
    var BASE = 'https://wa.me/5521966827441?text=';
    var ORIGEM = ' #site-montador';
    var escolha = function (nome) {
      var el = perguntas.querySelector('input[name="' + nome + '"]:checked');
      return el ? el.value : '';
    };
    var montar = function () {
      var espaco = escolha('espaco');
      var pedido = escolha('pedido');
      var comeco = escolha('comeco');
      var partes = ['Olá! Vim pelo site da GP Toys.'];
      if (espaco) { partes.push('O espaço é ' + espaco + '.'); }
      if (pedido) { partes.push(pedido); }
      if (comeco) { partes.push(comeco); }
      var texto = (espaco || pedido || comeco) ? partes.join(' ') : 'Olá! Vim pelo site da GP Toys e quero um orçamento de brinquedão.';
      previa.textContent = texto;
      enviar.href = BASE + encodeURIComponent(texto + ORIGEM);
    };
    perguntas.addEventListener('change', montar);
    perguntas.hidden = false;
    montar();
  }
})();
