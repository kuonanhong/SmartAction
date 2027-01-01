import test from 'node:test';
import assert from 'node:assert/strict';
import {curricula,defaultCurriculumId} from '../data/curricula.js';
import {deepLink, navLabels} from '../js/practice-nav.js';
import {supportedLanguages} from '../js/i18n.js';

test('Link to a numbered step starts within its own course, never outside it',()=>{
  const lookup=query=>deepLink('https://example.test/taichi/?'+query,curricula,defaultCurriculumId);
  assert.equal(lookup('course=guandao&move=10').index,9);
  assert.equal(lookup('course=guandao&move=2').course.id,'guandao');
  for(const n of ['-1','0','1.5','11','','x'])assert.equal(lookup('course=guandao&move='+n).index,0);
  assert.equal(lookup('course=missing&move=2').index,0);
  assert.equal(lookup('course=missing').course.id,defaultCurriculumId);
});
test('Every supported language has its own navigation and empty-hand reminder',()=>{
  const locales=supportedLanguages.map(l=>typeof l==='string'?l:l.code);
  assert.equal(locales.length,18);
  for(const code of locales){
    const fields=navLabels(code);
    for(const value of Object.values(fields))assert.ok(value.trim());
    if(code!=='en')assert.notEqual(fields.safe,navLabels('en').safe,code);
  }
});
