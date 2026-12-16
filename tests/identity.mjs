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
function dashboard(hash=''){
 const read=file=>fs.readFileSync(new URL('../docs/'+file,import.meta.url),'utf8');
 const els={}, events={};
 for(const [,id] of read('index.html').matchAll(/id="([^"]+)"/g))
   els[id]={value:'',items:[],focus(){},setAttribute(k,v){this[k]=v},append(...a){this.items.push(...a)},replaceChildren(...a){this.items=a}};
 const document={getElementById:key=>els[key],createElement:()=>({})};
 const location={hash};
 const window={addEventListener(k,f){events[k]=f},scrollTo(){}};
 vm.runInNewContext(read('course.js')+'\n'+read('desk.js'),{document,window,location});
 return {els,location,go(hash){location.hash=hash;events.hashchange()}};
}
test('dashboard routes each private hub to the correct organization',()=>{
 const {els,go}=dashboard();
 assert.equal(els.lesson.hidden,true);
 for(const [id,slug] of [['algActions','algorithms'],['dbActions','databases']]){
  const [repo,task]=els[id].items;
  assert.equal(repo.href,'https://github.com/veles-lms/course-'+slug);
  assert.equal(repo.rel,'noopener noreferrer');
  go(task.href);
  assert.equal(els.hub.items[0].href,repo.href);
 }
});
test('switching course clears workspace and replaces assignment',()=>{
 const {els,location,go}=dashboard('#assignment/algorithms');
 els.slot.value='abc123';els.slot.oninput();
 assert.equal(els.links.items.length,4);
 els.course.value='db';els.course.onchange();go(location.hash);
 assert.equal(els.slot.value,'');
 assert.equal(els.links.items.length,0);
 assert.equal(els.title.textContent,'Joining tables');
});
test('assignment list, deep links and invalid routes',()=>{
 const {els,go}=dashboard('#assignments');
 assert.equal(els.taskList.hidden,false);
 assert.equal(els.taskList.items.length,2);
 go(els.taskList.items[0].href);
 assert.equal(els.title.textContent,'Binary search');
 go('#assignment/unknown');
 assert.equal(els.catalog.hidden,false);
 assert.equal(els.dashboard.hidden,false);
});
test('Algorithms submission and review target the student branch',()=>{
 const {els}=dashboard('#assignment/algorithms');
 assert.equal(els.algGuide.hidden,false);
 for(const value of ['','../bad','https://bad','ABC123','s t u']){
  els.slot.value=value;els.slot.oninput();assert.equal(els.links.items.length,0);
 }
 els.slot.value='xyz321';els.slot.oninput();
 const root='https://github.com/veles-lms/alg-xyz321';
 assert.deepEqual(els.links.items.map(a=>a.href),[root+'/upload/hw/01/',root+'/compare/main...hw/01?expand=1',root+'/pulls',root]);
});
