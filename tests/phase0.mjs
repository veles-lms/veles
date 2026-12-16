import test from 'node:test';
import assert from 'node:assert/strict';
import links from '../docs/desk.js';
import {plan,inspect} from '../audit/check.mjs';
import config from '../audit/example.json' with {type:'json'};
const repos=plan(config);
const fixture=async path=>{
  const repo=path.split('/')[3];
  if(path.includes('/collaborators'))return [...repos.get(repo)].map(([id,role_name])=>({id,role_name}));
  return {full_name:'ExampleSchool/'+repo,visibility:'private',has_pages:false,archived:false,fork:false};
};
test('workspace links stay on GitHub',()=>{
  const urls=links('ExampleSchool','k7p4b2');
  assert.equal(urls.length,4);
  for(const [,url] of urls) assert.equal(new URL(url).origin,'https://github.com');
  assert.equal(urls[3][1],'https://github.com/ExampleSchool/alg-k7p4b2-results');
  for(const bad of ['../foo','a?b','//evil.com','a#','x@y'])assert.equal(links(bad,'k7p4b2').length,0);
  assert.deepEqual(links('org','../etc'),[]);
});
test('isolated workspaces and read-only results',async()=>{
  assert.equal(repos.size,5);
  assert.equal(repos.get('alg-k7p4b2').get(103),'write');
  assert.equal(repos.get('alg-k7p4b2-results').get(103),'read');
  assert.equal(repos.get('alg-k7p4b2').has(104),false);
  assert.equal(repos.get('alg-staff').has(103),false);
  assert.deepEqual(await inspect(config,fixture),[]);
});
test('reject ambiguous enrollment',()=>{
  assert.throws(()=>plan({...config,owners:[103]}));
  assert.throws(()=>plan({...config,students:config.students.map(s=>({...s,slot:'aaaaaa'}))}));
});
test('detect cross-student exposure, grade edits and missing teacher',async()=>{
  const issues=await inspect(config,async path=>path.includes('k7p4b2-results/collaborators')?
    [{id:101,role_name:'admin'},{id:103,role_name:'write'},{id:104,role_name:'read'}]:fixture(path));
  assert.equal(issues.length,3);
});
test('detect published records',async()=>{
  const issues=await inspect(config,async path=>path.endsWith('alg-staff')?{...await fixture(path),has_pages:true}:fixture(path));
  assert.equal(issues.length,1);
});
test('check page two',async()=>{
  const issues=await inspect(config,async path=>path.includes('alg-staff/collaborators')?
    (path.endsWith('page=1')?Array(50).fill(await fixture(path)).flat():[{id:999,role_name:'read'}]):fixture(path));
  assert.match(issues[0],/999/);
});
test('unavailable API cannot pass',async()=>assert.rejects(inspect(config,async()=>{throw Error('403')})));
