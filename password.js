// Geração de senhas com aleatoriedade criptográfica.
//
// Funciona no navegador/Electron (window.PasswordGenerate) e no Node
// (module.exports), para poder ser testado sem interface.

(function (global) {
  'use strict';

  var CLASSES = {
    minusculas: 'abcdefghijklmnopqrstuvwxyz',
    maiusculas: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    numeros: '0123456789',
    simbolos: '!@#$%^&*(),.?":{}|<>'
  };

  var TODOS = CLASSES.minusculas + CLASSES.maiusculas +
    CLASSES.numeros + CLASSES.simbolos;

  var COMPRIMENTO_MINIMO = 8;
  var COMPRIMENTO_MAXIMO = 128;

  function fonteAleatoria() {
    var cryptoObj = global.crypto ||
      (typeof require === 'function' ? require('node:crypto').webcrypto : null);
    if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
      throw new Error('crypto.getRandomValues indisponível neste ambiente');
    }
    return cryptoObj;
  }

  // Inteiro uniforme em [0, max) por rejection sampling: descarta valores
  // acima do maior múltiplo de max para não enviesar os primeiros índices
  // (o viés de módulo de um simples `valor % max`).
  function inteiroSeguro(max) {
    if (!Number.isInteger(max) || max <= 0 || max > 256) {
      throw new RangeError('max deve ser inteiro entre 1 e 256');
    }
    var limite = Math.floor(256 / max) * max;
    var byte = new Uint8Array(1);
    do {
      fonteAleatoria().getRandomValues(byte);
    } while (byte[0] >= limite);
    return byte[0] % max;
  }

  function caractereDe(conjunto) {
    return conjunto.charAt(inteiroSeguro(conjunto.length));
  }

  function embaralhar(caracteres) {
    for (var i = caracteres.length - 1; i > 0; i--) {
      var j = inteiroSeguro(i + 1);
      var tmp = caracteres[i];
      caracteres[i] = caracteres[j];
      caracteres[j] = tmp;
    }
    return caracteres;
  }

  // Gera senha com o comprimento pedido, garantindo ao menos um caractere
  // de cada classe (minúscula, maiúscula, número e símbolo).
  function gerarSenha(comprimento) {
    if (!Number.isInteger(comprimento) ||
        comprimento < COMPRIMENTO_MINIMO ||
        comprimento > COMPRIMENTO_MAXIMO) {
      throw new RangeError(
        'comprimento deve ser inteiro entre ' + COMPRIMENTO_MINIMO +
        ' e ' + COMPRIMENTO_MAXIMO);
    }

    var caracteres = [
      caractereDe(CLASSES.minusculas),
      caractereDe(CLASSES.maiusculas),
      caractereDe(CLASSES.numeros),
      caractereDe(CLASSES.simbolos)
    ];
    while (caracteres.length < comprimento) {
      caracteres.push(caractereDe(TODOS));
    }
    return embaralhar(caracteres).join('');
  }

  // Estimativa de entropia em bits para o conjunto completo. É um teto
  // aproximado: a garantia de uma classe por posição reduz levemente o
  // espaço real.
  function entropiaEstimadaBits(comprimento) {
    return Math.round(comprimento * Math.log2(TODOS.length));
  }

  var api = {
    gerarSenha: gerarSenha,
    entropiaEstimadaBits: entropiaEstimadaBits,
    inteiroSeguro: inteiroSeguro,
    COMPRIMENTO_MINIMO: COMPRIMENTO_MINIMO,
    COMPRIMENTO_MAXIMO: COMPRIMENTO_MAXIMO
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.PasswordGenerate = api;
})(typeof window !== 'undefined' ? window : globalThis);
