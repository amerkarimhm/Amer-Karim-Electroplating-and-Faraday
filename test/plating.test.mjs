import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import P from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('2 A for half an hour passes 3600 coulombs', () => {
  assert.equal(P.deposit('copper', 2, 30).chargeC, 3600);
});

test('that deposits 1.19 g of copper', () => {
  const d = P.deposit('copper', 2, 30);
  assert.ok(near(d.massG, 1.1855, 0.001));
  assert.ok(near(d.molesElectrons, 3600 / 96485, 1e-12));
  assert.ok(near(d.moles, 3600 / 96485 / 2, 1e-12));
});

test('silver deposits more per coulomb because it takes one electron', () => {
  const cu = P.deposit('copper', 2, 30).massG;
  const ag = P.deposit('silver', 2, 30).massG;
  assert.ok(ag > cu);
  assert.ok(near(ag / cu, (107.87 / 1) / (63.55 / 2), 1e-9));
});

test('chromium deposits least, taking three electrons per atom', () => {
  assert.ok(P.deposit('chromium', 2, 30).massG < P.deposit('nickel', 2, 30).massG);
});

test('1.19 g of copper on 100 cm squared is 13 micrometres', () => {
  const d = P.deposit('copper', 2, 30);
  const t = P.thickness(d.massG, 'copper', 100);
  assert.ok(near(t.thicknessUm, 13.23, 0.02));
});

test('the same mass on twice the area is half as thick', () => {
  const d = P.deposit('copper', 2, 30);
  assert.ok(near(P.thickness(d.massG, 'copper', 200).thicknessUm / P.thickness(d.massG, 'copper', 100).thicknessUm, 0.5, 1e-12));
});

test('a 20 micrometre coat on 100 cm squared of copper takes about 45 minutes at 2 A', () => {
  const t = P.timeForThickness('copper', 100, 20, 2);
  assert.ok(near(t.massG, 1.792, 0.005));
  assert.ok(near(t.minutes, 45.3, 0.5));
});

test('twice the current halves the time', () => {
  const a = P.timeForThickness('copper', 100, 20, 2).seconds;
  const b = P.timeForThickness('copper', 100, 20, 4).seconds;
  assert.ok(near(a / b, 2, 1e-12));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => P.metal('gold'), /المعدن لازم يكون من القائمة/);
  assert.throws(() => P.deposit('copper', 0, 30), /التيار لازم يكون أكبر من صفر/);
  assert.throws(() => P.deposit('copper', 2, 0), /الزمن لازم يكون أكبر من صفر/);
  assert.throws(() => P.thickness(0, 'copper', 100), /الكتلة لازم تكون أكبر من صفر/);
  assert.throws(() => P.thickness(1, 'copper', 0), /المساحة لازم تكون أكبر من صفر/);
  assert.throws(() => P.timeForThickness('copper', 0, 20, 2), /المساحة لازم تكون أكبر من صفر/);
  assert.throws(() => P.timeForThickness('copper', 100, 0, 2), /السماكة المطلوبة لازم تكون أكبر من صفر/);
  assert.throws(() => P.timeForThickness('copper', 100, 20, 0), /التيار لازم يكون أكبر من صفر/);
});

test('the five metals are listed with their Arabic names', () => {
  assert.deepEqual(P.metals().map((m) => m.nameAr), ['النحاس', 'النيكل', 'الفضة', 'الزنك', 'الكروم']);
  assert.equal(P.metal('silver').electrons, 1);
});

test('Faraday is the constant the course uses', () => {
  assert.equal(P.F, 96485);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Plating);
  assert.equal(sandbox.Plating.deposit('copper', 2, 30).chargeC, 3600);
});

test('the page loads the same library and carries no constants of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['Plating.deposit', 'Plating.thickness', 'Plating.timeForThickness'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/96485|63\.55|107\.87/.test(pageSource), 'the page must not carry the constants itself');
});
