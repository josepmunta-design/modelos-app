import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as core from '../public/atlas/juegos/core.js';
import { SALA } from './juegos/sala.mjs';
import { TABLEROS } from './juegos/tableros.mjs';
import { checkContent, level, renderGamesPage } from './build-juegos.mjs';

test('el contenido escrito a mano está completo y sin repetidos', () => {
  assert.deepEqual(checkContent(SALA, TABLEROS), []);
  assert.ok(SALA.length >= 16); assert.ok(TABLEROS.length >= 12);
});
test('checkContent avisa de una palabra repetida en un tablero', () => {
  const broken = structuredClone(TABLEROS); const [first, second] = broken[0].grupos; second[4][0] = [...first[4][0]];
  assert.ok(checkContent(SALA, broken).length > 0);
});
test('la misma semilla da siempre la misma partida', () => {
  const list = Array.from({ length: 40 }, (_, i) => i), deal = seed => core.pick(core.shuffle(list, core.random(seed)), 8, i => 1 + i, core.random(seed));
  assert.deepEqual(deal('2027-01-01:sala'), deal('2027-01-01:sala'));
  assert.notDeepEqual(deal('2027-01-01:sala'), deal('2027-01-02:sala'));
  assert.equal(new Set(deal('x')).size, 8);
});
test('la racha sigue viva hasta que pasa un día entero sin jugar', () => {
  const days = { '2026-12-30': { sala: 1 }, '2026-12-31': { hilo: 0 }, '2027-01-01': { sala: .5 } };
  assert.equal(core.streak(days, '2027-01-01'), 3);
  assert.equal(core.streak(days, '2027-01-02'), 3);
  assert.equal(core.streak(days, '2027-01-03'), 0);
  assert.equal(core.streak({}, '2027-01-01'), 0);
  // Cambio de hora incluido.
  assert.equal(core.dayNumber('2027-04-01') - core.dayNumber('2027-03-25'), 7);
  assert.equal(core.dayNumber(core.FIRST_DAY), 1);
});
test('acertar enciende, fallar no apaga y lo fallado vuelve antes', () => {
  const progress = core.readProgress(null);
  assert.equal(core.learn(progress, 'a', true), 1); core.learn(progress, 'a', true); core.learn(progress, 'a', true);
  assert.equal(core.learn(progress, 'a', true), 0); assert.equal(core.light(progress.m.a), 3);
  core.learn(progress, 'a', false); assert.equal(core.light(progress.m.a), 3);
  core.learn(progress, 'b', false);
  assert.ok(core.need(progress.m.b) > core.need(undefined)); assert.ok(core.need(undefined) > core.need([3, 0]));
});
test('un progreso guardado roto no rompe los juegos', () => {
  for (const saved of [null, '', '{', '[]', '{"v":9}', '{"v":1,"m":[],"d":null,"boards":3}']) {
    const progress = core.readProgress(saved);
    assert.deepEqual([progress.m, progress.d, progress.boards], [{}, {}, []]);
  }
  core.readProgress(null).m.x = [1, 0]; assert.deepEqual(core.EMPTY.m, {});
});
test('los rangos avanzan con los retratos encendidos', () => assert.deepEqual([0, 9, 10, 69, 70, 199, 200, 247].map(core.rankOf), [0, 0, 1, 2, 3, 4, 5, 5]));
test('el nivel de un proceso coincide con la Red', () => assert.deepEqual([undefined, 0, 1, 2, 3].map(level).at(-1), 4));

const models = [[1896, 0, 'AT'], [1920, 0, 'UK'], [1951, 1, 'US'], [1960, 1, 'US'], [1967, 2, 'US'], [1990, 2, 'UK']].map(([y, g, p], i) => ({ y, g, p, w: 3, v: Array.from({ length: 13 }, (_, k) => (i * 3 + k) % 5) }));
test('el secreto nunca se apaga con sus propias pistas', () => {
  for (const secret of models) { const log = models.filter(guess => guess !== secret).map(guess => ({ guess, clue: core.clues(guess, secret) }));
    assert.ok(core.fits(secret, log)); assert.ok(log.every(({ guess }) => !core.fits(guess, log))); }
  assert.equal(core.likeness(models[0].v, models[0].v), 1);
});
test('los caminos del hilo son los más cortos y siempre hay una buena salida', () => {
  const next = core.graph(models, [[0, 1], [0, 2], [0, 3], [1, 2], [2, 4], [4, 5], [3, 5], [1, 3], [1, 5]]);
  assert.deepEqual(core.shortest(next, 0, 4), [0, 2, 4]); assert.equal(core.shortest(next, 5, 0), null);
  const far = core.distances(next, 5); assert.equal(far[0], 2);
  for (let i = 0; i < 20; i++) assert.ok(core.exits(next, 0, 5, models, core.random(i), 2).some(id => far[id] < far[0]));
  for (const { from, to, steps } of core.threads(models, next, 2, core.random('hilo'))) assert.equal(core.shortest(next, from, to).length - 1, steps);
});
test('con años iguales valen los dos lados', () => {
  const row = [{ y: 1920 }, { y: 1951 }, { y: 1951 }, { y: 1990 }];
  assert.deepEqual([0, 1, 2, 3, 4].map(at => core.placeOk(row, at, 1951)), [false, true, true, true, false]);
  for (const year of [1900, 1920, 1951, 1970, 2020]) assert.ok(core.placeOk(row, core.placeOf(row, year), year));
});
test('cuatro del mismo grupo aciertan y tres avisan', () => {
  const board = { grupos: ['a', 'b', 'c', 'd'].map(letter => ({ w: [1, 2, 3, 4].map(n => ({ n: letter + n })) })) };
  assert.deepEqual(core.judge(board, ['c1', 'c2', 'c3', 'c4']), { group: 2, near: false });
  assert.deepEqual(core.judge(board, ['c1', 'c2', 'c3', 'a4']), { group: -1, near: true });
  assert.deepEqual(core.judge(board, ['c1', 'c2', 'a3', 'a4']), { group: -1, near: false });
});
test('cada ronda de la sala trae cuatro respuestas distintas y una es la buena', () => {
  const sala = SALA.map(item => ({ r: item.respuestas.map((answer, m) => ({ m, t: answer[2] })) }));
  const list = core.rounds(sala, 8, core.random('sala'));
  assert.equal(list.length, 8); assert.equal(list.filter(round => round.kind === 'line').length, 2);
  for (const round of list) { assert.equal(new Set(round.options).size, 4); assert.ok(round.options.includes(round.answer)); }
});
test('la página dice lo mismo sin JavaScript, en su idioma', () => {
  for (const locale of ['es', 'en']) {
    const html = renderGamesPage(locale, { data: '/x.json', wall: null });
    assert.equal(html.match(/<h1/g).length, 1); assert.equal(html.match(/<h2/g).length, 5);
    assert.match(html, new RegExp(`<html lang="${locale}"`)); assert.match(html, /rel="canonical" href="https:\/\/apps\.tumentorpsicologia\.com\/(juegos|en\/games)\/"/);
    assert.doesNotMatch(html, /undefined|precio|price/);
  }
});
test('la cabecera del Atlas lleva a los juegos', async () => {
  const [template, atlas] = await Promise.all(['../public/modelos/index.html', '../public/atlas/atlas.js'].map(file => readFile(new URL(file, import.meta.url), 'utf8')));
  assert.match(template, /<a href="\/juegos\/" id="atlasGamesLink">Juegos<\/a>/); assert.match(atlas, /\/en\/games\//);
});
