import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contrastWithWhite, findProblems, render } from '../src/site.js';

const load = (name) => JSON.parse(readFileSync(new URL(`../examples/${name}.json`, import.meta.url), 'utf8'));
const schemaOf = (html) => JSON.parse(html.match(/ld\+json">(.*?)<\/script>/)[1]);

test('both examples build in their own language', () => {
  assert.match(render(load('bakery')), /<html lang="es">[\s\S]*Domingo<\/dt><dd>Cerrado/);
  assert.match(render(load('workshop')), /<html lang="en">[\s\S]*Sunday<\/dt><dd>Closed/);
});
test('the page has one h1, one main and a skip link that works', () => {
  const html = render(load('bakery'));
  assert.equal(html.match(/<h1/g).length, 1);
  assert.equal(html.match(/<main/g).length, 1);
  assert.match(html, /href="#main"[\s\S]*id="main"/);
});
test('search engines get the same facts as the visitor', () => {
  const data = load('bakery');
  const schema = schemaOf(render(data));
  assert.equal(schema['@type'], 'Bakery');
  assert.equal(schema.telephone, data.phone);
  assert.equal(schema.openingHoursSpecification.length, 6);
  assert.deepEqual(schema.openingHoursSpecification[0], { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Monday', opens: '06:00', closes: '19:00' });
});
test('text from the data can never become code', () => {
  const html = render({ ...load('bakery'), name: '</script><script>alert(1)</script>', headline: 'Tom & "Co"' });
  assert.ok(!html.includes('<script>alert'));
  assert.match(html, /Tom &amp; &quot;Co&quot;/);
  assert.equal(schemaOf(html).name, '</script><script>alert(1)</script>');
});
test('without hours there is no empty table', () => {
  const { hours, ...data } = load('bakery');
  const html = render(data);
  assert.ok(!html.includes('<dl>'));
  assert.equal(schemaOf(html).openingHoursSpecification, undefined);
});
test('all problems are listed at once', () => {
  assert.deepEqual(findProblems({ ...load('bakery'), city: '', phone: '300 000', color: '#ffee00', services: [{ name: 'Bread' }] }), [
    'city is missing',
    'phone needs the country code, for example +573001234567',
    'color is too light for white text',
    'service 1 needs a name and a text',
  ]);
});
test('contrast follows the WCAG formula', () => {
  assert.equal(contrastWithWhite('#000000'), 21);
  assert.equal(contrastWithWhite('#ffffff'), 1);
  assert.ok(Math.abs(contrastWithWhite('#767676') - 4.54) < 0.01);
});
