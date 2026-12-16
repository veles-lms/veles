import test from 'node:test';
import assert from 'node:assert/strict';
import profile from '../auth/roles.js';
const me={login:'alex',id:42};
const courses=['veles-lms/course-algorithms','veles-lms/course-databases'];
function mock(names,extra={},user=me){
  return async path=>{
    if(path==='/user')return me;
    const name=path.split('/').slice(2,4).join('/');
    if(path.endsWith('/collaborators/alex/permission')){
      const role_name=names[courses.indexOf(name)];
      if(typeof role_name==='number')throw Object.assign(Error(),{status:role_name});
      return {role_name,user,permission:'read'};
    }
    return {full_name:name,owner:{type:'Organization'},visibility:'private',archived:false,fork:false,...extra};
  };
}
test('same account has independent course roles',async()=>{
 const p=await profile(mock(['read','write']),courses);
 assert.deepEqual(p.roles.map(r=>r.role),['Student','Teacher']);
});
test('distinguish triage from read and scope administrator',async()=>{
 const p=await profile(mock(['triage','admin']),courses);
 assert.deepEqual(p.roles.map(r=>r.role),['Non-editing teacher','Admin']);
});
test('missing, unknown and denied grants never elevate',async()=>{
 for(const a of [404,403,500,'custom','none','constructor']){
  const p=await profile(mock([a,'maintain']),courses);
  assert.deepEqual(p.roles.map(r=>r.role),['Visitor','Teacher']);
 }
});
test('public, mismatched and stale records do not grant roles',async()=>{
 for(const extra of [{visibility:'public'},{archived:true},{full_name:'wrong'},{fork:true}]){
  assert.equal((await profile(mock(['admin'],extra),courses)).roles[0].role,'Visitor');
 }
 assert.equal((await profile(mock(['admin'],{},{id:1}),courses)).roles[0].role,'Visitor');
});
test('invalid sessions abort all roles',async()=>{
 await assert.rejects(profile(mock(['admin',401]),courses));
 await assert.rejects(profile(async()=>({}),courses));
});
import links from '../docs/desk.js';
import vm from 'node:vm';
import fs from 'node:fs';
test('course-specific workspace links and invalid course rejection',()=>{
 assert.equal(links('veles-lms','abc123','db')[0][1],'https://github.com/veles-lms/db-abc123');
 assert.deepEqual(links('veles-lms','abc123','../staff'),[]);
});
test('switching course clears workspace and replaces assignment',()=>{
 const read=file=>fs.readFileSync(new URL('../docs/'+file,import.meta.url),'utf8');
 const els={};
 for(const [,id] of read('index.html').matchAll(/id="([^"]+)"/g))
   els[id]={value:id==='course'?'alg':'',replaceChildren(...items){this.items=items}};
 const document={getElementById:key=>els[key],createElement:()=>({})};
 vm.runInNewContext(read('course.js')+'\n'+read('desk.js'),{document});
 els.slot.value='abc123';els.slot.oninput();
 assert.equal(els.links.items.length,4);
 els.course.value='db';els.course.onchange();
 assert.equal(els.slot.value,'');
 assert.equal(els.links.items.length,0);
 assert.equal(els.title.textContent,'Joining tables');
});
