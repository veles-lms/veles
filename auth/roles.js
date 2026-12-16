"use strict";
// Only use dedicated private organization repositories. Never infer a course
// role from the public website or the student's writable workspace.
const roleMap = new Map([
  ["admin","Admin"],["maintain","Teacher"],["write","Teacher"],
  ["triage","Non-editing teacher"],["read","Student"],["none","Visitor"]
]);
async function profile(get,courses){
  const me=await get("/user");
  if(!Number.isSafeInteger(me.id)||me.id<=0||!/^[-a-z0-9]+$/i.test(me.login||"")) throw Error("Invalid identity");
  const roles=[];
  for(const name of courses){
    if(!/^veles-lms\/course-[a-z0-9-]+$/.test(name)) throw Error("Invalid course");
    const path="/repos/"+name;
    try{
      const repo=await get(path);
      if(repo.full_name?.toLowerCase()!==name || repo.visibility!=="private" ||
        repo.owner?.type!=="Organization" || repo.archived!==false || repo.fork!==false) throw Error();
      const grant=await get(path+"/collaborators/"+me.login+"/permission");
      if(grant.user?.id!==me.id || !roleMap.has(grant.role_name)) throw Error();
      roles.push({name,role:roleMap.get(grant.role_name)});
    }catch(error){
      if(error.status===401) throw error;
      roles.push({name,role:"Visitor",reason:error.status===404?"No visible course access":"Access unverified"});
    }
  }
  return {login:me.login,id:me.id,roles};
}
if(typeof module!=="undefined") module.exports=profile;
