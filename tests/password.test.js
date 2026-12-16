'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  gerarSenha,
  entropiaEstimadaBits,
  inteiroSeguro,
  COMPRIMENTO_MINIMO,
  COMPRIMENTO_MAXIMO
} = require('../password.js');

test('gera senha com o comprimento pedido', () => {
  for (const comprimento of [8, 12, 16, 32, 128]) {
    assert.equal(gerarSenha(comprimento).length, comprimento);
  }
});

test('garante as quatro classes de caracteres', () => {
  for (let i = 0; i < 200; i++) {
    const senha = gerarSenha(12);
    assert.match(senha, /[a-z]/);
    assert.match(senha, /[A-Z]/);
    assert.match(senha, /[0-9]/);
    assert.match(senha, /[!@#$%^&*(),.?":{}|<>]/);
  }
});

test('senhas repetidas não são iguais', () => {
  const senhas = new Set();
  for (let i = 0; i < 100; i++) senhas.add(gerarSenha(16));
  assert.equal(senhas.size, 100);
});

test('rejeita comprimentos fora do intervalo', () => {
  for (const invalido of [0, 7, 129, 12.5, NaN, '12']) {
    assert.throws(() => gerarSenha(invalido), RangeError);
  }
  assert.equal(COMPRIMENTO_MINIMO, 8);
  assert.equal(COMPRIMENTO_MAXIMO, 128);
});

test('inteiroSeguro fica dentro do intervalo', () => {
  for (let i = 0; i < 1000; i++) {
    const valor = inteiroSeguro(10);
    assert.ok(Number.isInteger(valor) && valor >= 0 && valor < 10);
  }
  assert.throws(() => inteiroSeguro(0), RangeError);
  assert.throws(() => inteiroSeguro(257), RangeError);
});

test('entropia estimada cresce com o comprimento', () => {
  assert.ok(entropiaEstimadaBits(16) > entropiaEstimadaBits(12));
  assert.ok(entropiaEstimadaBits(12) >= 70);
});
