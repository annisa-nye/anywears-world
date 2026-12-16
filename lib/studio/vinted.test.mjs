import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderVinted, vintedTitle, validateVinted } from './vinted.ts';
const boots = { name: 'Black pointed toe lace-up kitten heel boots', style: '', brand: '', colour: 'black', material: 'leather', sizingGroup: 'women-shoes', size: 'EU 37.5', keywords: 'spam,raw SEO', intro: '', vintedIntro: 'Italian-made black leather boots with a pointed toe, lace-up front and kitten heel.', details: 'Made in Italy\nVero Cuoio leather soles\n4cm kitten heel\nTotal height 35cm\nLace-up front\nLight wear on soles\nFreshly polished', measurements: 'Heel: 4cm\nTotal height: 35cm', condition: 'Good, light wear in soles, freshly polished' };
test('unbranded vertical-bar title excludes raw keywords and reference', () => {
  assert.equal(vintedTitle(boots), 'Leather Pointed Toe Lace-Up Kitten Heel Boots | Black | Womens EU 37.5');
});
test('preserves official brand, clothing size and accessory omission', () => {
  assert.equal(vintedTitle({...boots, brand:'P.A.M.', name:'Graphic baby tee', material:'', sizingGroup:'women-clothing', size:'XS-S'}), 'P.A.M. | Graphic Baby Tee | Black | Womens XS-S');
  assert.equal(vintedTitle({...boots, brand:'Diesel', name:'Leather buckle shoulder bag', size:''}), 'Diesel | Leather Buckle Shoulder Bag | Black');
});
test('deduplicates measurements and condition, preserves plain-text section layout', () => {
  const {title, description} = renderVinted(boots);
  assert.equal(description.match(/4cm/g).length, 1);
  assert.equal(description.match(/35cm/g).length, 1);
  assert.equal(description.match(/polished/gi).length, 1);
  assert.equal(description.match(/wear/gi).length, 1);
  assert.match(description, /\n\nDetails:\n• /);
  assert.match(description, /\n\nSize & Measurements:\n• EU 37.5\n• Heel: 4cm/);
  assert.ok(!description.includes('spam'));
  assert.ok(!description.includes('\\n'));
  validateVinted(title, description);
  assert.equal(JSON.parse(JSON.stringify({title,description})).description, description);
});
test('keeps uncertain material qualifications and rejects separate length violations', () => {
  assert.match(renderVinted({...boots, material:'Leather appearance; material unconfirmed', vintedIntro:''}).description, /material unconfirmed/);
  assert.throws(() => validateVinted('x'.repeat(101), 'valid'));
  assert.throws(() => validateVinted('Valid title', 'x'.repeat(900)));
  assert.throws(() => validateVinted('Valid title', 'a\\nb'));
});
