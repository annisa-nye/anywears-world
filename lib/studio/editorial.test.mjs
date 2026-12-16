import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { emptyProduct, render, publicTitle, facebookTitle, qualityErrors } from './model.ts';
import { retainSellerFacts } from './editorial.ts';
import { renderVinted, validateVinted } from './vinted.ts';
const fixture = JSON.parse(readFileSync(new URL('./aw366.fixture.json', import.meta.url)));
export const product = { ...emptyProduct, ...fixture.product, brandMode:'confirmed',
  details:fixture.product.details + '\nCushioned footbed',
  intro:'Playful Lacoste sandals with chunky perforated straps and signature crocodile detailing. A sporty Y2K-inspired silhouette to pair with capris or relaxed summer denim.',
  vintedIntro:'Chunky perforated straps and crocodile detailing give this slip-on pair a sporty Y2K-inspired feel.',
  facebookIntro:'Lacoste slip-on sandals with chunky perforated straps and crocodile detailing. A bright summer pair to wear with relaxed denim.',
  keywords:'lacoste,leathersandals,y2k,sportyminimalism,sliponsandals',
  searchTerms:'Lacoste sandals,leather sandals,yellow sandals,slip-on sandals,perforated sandals,toe loop,crocodile logo,Y2K,sporty minimalism,summer sandals', aesthetics:'Y2K-inspired,sporty minimalism' };
test('AW-366 branded titles, canonical sections, relevant hashtags and limits', () => {
  const copy=render(product,'AW-366');
  assert.match(copy.depop,/^✿ AW-366 • Lacoste Yellow/);
  assert.match(facebookTitle(product),/^Lacoste Yellow.* – EU 37$/);
  assert.equal(copy.vinted.split('\n')[0],renderVinted(product).title);
  assert.equal((copy.depop.match(/#[a-z0-9]+/g)||[]).length,5);
  assert.ok([...copy.depop].length>=650 && [...copy.depop].length<=800, `${[...copy.depop].length}`);
  for(const value of Object.values(copy)) {
    assert.ok(!value.includes('ASOS'));
    assert.ok(!value.includes(product.notes));
    assert.equal((value.match(/Good pre-loved condition/g)||[]).length,1);
    assert.ok([...value].length<900);
    assert.equal(JSON.parse(JSON.stringify(value)),value);
  }
  assert.equal((copy.facebook.match(/EU 37/g)||[]).length,1);
  assert.match(copy.facebook,/\n\n• .*\n• /);
  assert.match(copy.facebook,/\n\nPrice: \$100$/);
  assert.deepEqual(qualityErrors(product,copy),[]);
  validateVinted(renderVinted(product).title,copy.vinted);
});
test('seller brand wins over contradictory photograph suggestion and unknown stays unknown',()=>{
  const result=retainSellerFacts(product,{...product,brand:'Nike'});
  assert.equal(result.product.brand,'Lacoste'); assert.equal(result.warnings.length,1);
  assert.equal(retainSellerFacts({...product,brand:'',brandMode:'unknown'},product).product.brand,'');
  assert.ok(!publicTitle({...product,brand:'Unbranded'}).includes('Unbranded'));
});
test('measurement labels are retained separately and duplicate material/size removed',()=>{
  const p={...product,measurements:'Waist: 35cm\nLength: 35cm',details:'leather\nLeather upper\nEU size 37\nWaist: 35cm'};
  const copy=render(p,'AW-366');
  for(const value of Object.values(copy)) {
    assert.equal((value.match(/Waist: 35cm/g)||[]).length,1);
    assert.equal((value.match(/Length: 35cm/g)||[]).length,1);
    assert.ok(!value.includes('• leather\n• Leather upper'));
  }
});
