import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

export function plan({org,owners,teachers,students}) {
  if (!/^[a-z0-9][a-z0-9-]{0,38}$/i.test(org) || !Array.isArray(owners) || !owners.length ||
      !Array.isArray(teachers) || !Array.isArray(students) || !students.length)
    throw Error('Expected organization, owners, teachers and students');
  const ids = [...owners,...teachers,...students.map(s=>s.id)];
  if (ids.some(id=>!Number.isSafeInteger(id)||id<1) || new Set(ids).size!==ids.length)
    throw Error('Use distinct positive numeric GitHub IDs. List an owner who teaches only under owners.');
  const staff = [...owners.map(id=>[id,'admin']), ...teachers.map(id=>[id,'write'])];
  const repos = new Map([['alg-staff',new Map(staff)]]);
  for(const {id,slot} of students){
    if(typeof slot!=='string'|| !/^[a-z0-9]{6,12}$/.test(slot)||repos.has('alg-'+slot))
      throw Error('Invalid or duplicate workspace code');
    repos.set('alg-'+slot,new Map([...staff,[id,'write']]));
    repos.set('alg-'+slot+'-results',new Map([...staff,[id,'read']]));
  }
  return repos;
}
export async function inspect(config,get){
  const issues=[];
  for(const [repo,expected] of plan(config)){
    const path='/repos/'+config.org+'/'+repo;
    const info=await get(path);
    if(info.full_name?.toLowerCase()!==path.slice(7).toLowerCase() ||
      info.visibility!=='private'|| info.fork!==false || info.has_pages!==false || info.archived!==false)
      issues.push(repo+' must be a standalone active private repo without Pages');
    const seen=new Set();
    for(let page=1;;page++){
      const rows=await get(path+'/collaborators?affiliation=all&per_page=100&page='+page);
      if(!Array.isArray(rows)) throw Error('Invalid collaborator response');
      for(const {id,role_name} of rows){
        if(!expected.has(id)||expected.get(id)!==role_name)
          issues.push(repo+' unexpected access for account '+id+' ('+role_name+')');
        seen.add(id);
      }
      if(rows.length<100) break;
    }
    for(const id of expected.keys()) if(!seen.has(id)) issues.push(repo+' missing account '+id);
  }
  return issues;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    if(!process.argv[2]||!process.env.GH_TOKEN) throw Error('Supply private roster path and GH_TOKEN');
    const config=JSON.parse(await readFile(process.argv[2],'utf8'));
    const issues=await inspect(config,async path=>{
      const response=await fetch('https://api.github.com'+path,{redirect:'error',
        signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json'}});
      if(!response.ok) throw Error('GitHub returned '+response.status+' for '+path);
      return response.json();
    });
    if(issues.length){console.error(issues.join('\n'));process.exitCode=1}
    else console.log('Expected repository visibility and collaborator roles match. Complete manual checks in README.');
  }catch(error){console.error('Audit incomplete:',error.message);process.exitCode=2}
}
