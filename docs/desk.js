"use strict";
function destinations(org, slot, course="alg") {
  if (!["alg","db"].includes(course)) return [];
  if (!/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(org) ||
      org.includes("--") || !/^[a-z0-9]{6,12}$/.test(slot)) return [];
  const root = "https://github.com/" + org + "/" + course + "-" + slot;
  if (course==="alg" && org==="veles-lms") return [
    ["1. Upload files to hw/01",root+"/upload/hw/01/"],
    ["2. Submit for review",root+"/compare/main...hw/01?expand=1"],
    ["Review submissions & feedback",root+"/pulls"],
    ["View workspace",root]
  ];
  return [["Open workspace",root],["Compare hw/01 with main",root+"/compare/main...hw/01?expand=1"],
    ["Review pull requests",root+"/pulls"],["Open private results",root+"-results"]];
}
if (typeof module !== "undefined") module.exports = destinations;
else {
  const ui=id=>document.getElementById(id);
  const picker=ui("course"), slot=ui("slot");
  const url=course=>"https://github.com/"+organization+"/course-"+course.slug;
  function link(label,href,kind="primary"){
    const a=document.createElement("a");
    a.className=kind;
    a.href=href;
    a.textContent=label;
    if(href.startsWith("https://")){
      a.target="_blank";
      a.rel="noopener noreferrer";
    }
    return a;
  }
  function materials(course){
    return link("Open on GitHub ↗",url(course));
  }
  for(const [key,course] of Object.entries(courses)){
    const path="#assignment/"+course.slug;
    const actions=ui(key+"Actions");
    if(hubsReady) actions.append(materials(course));
    actions.append(link("01   /   "+course.title+"   →",path,"assignment"));
    ui("taskList").append(link(course.name+"   /   01      "+course.title+"   →",path,"row"));
  }
  function update(){
    const links=destinations(organization,slot.value.trim(),picker.value);
    ui("status").textContent=links.length ? (picker.value==="alg" ? "GitHub opens in a new tab. Uploading alone does not submit your work." : "Opens on github.com ↗") :
      "Use 6–12 lowercase letters or digits.";
    ui("links").replaceChildren(...links.map(([label,href])=>link(label+" ↗",href)));
  }
  function render(focus){
    const hash=location.hash;
    const key=Object.keys(courses).find(k=>hash==="#assignment/"+courses[k].slug);
    const tasks=hash==="#assignments";
    const assignment=tasks || !!key;
    ui("coursesTab").setAttribute("aria-current",assignment?"false":"page");
    ui("tasksTab").setAttribute("aria-current",assignment?"page":"false");
    ui("dashboard").hidden=!!key;
    ui("lesson").hidden=!key;
    ui("catalog").hidden=tasks;
    ui("taskList").hidden=!tasks;
    slot.value="";
    ui("links").replaceChildren();
    if(key){
      picker.value=key;
      const course=courses[key];
      for(const field of ["title","intro","task","tests"]) ui(field).textContent=course[field];
      ui("algGuide").hidden=key!=="alg";
      ui("dbGuide").hidden=key==="alg";
      ui("notice").textContent=key==="alg" ? "Accept the separate workspace invitation, then enter the code after alg- in its repository name. Your teacher uses the same code to review." : "Use this only if invited to a separate homework repository.";
      ui("hub").replaceChildren(...(hubsReady?[materials(course)]:[]));
      update();
    }else{
      ui("heading").textContent=tasks?"Assignments":"Courses";
      ui("summary").textContent=tasks?"Select a task to see its instructions, assessment criteria and workspace links.":
        "Browse assignments here or open private course materials on GitHub.";
    }
    const heading=ui(key?"title":"heading");
    document.title=heading.textContent+" · Veles";
    if(focus){heading.focus({preventScroll:true});window.scrollTo(0,0)}
  }
  picker.onchange=()=>{location.hash="#assignment/"+courses[picker.value].slug};
  slot.oninput=update;
  window.addEventListener("hashchange",()=>render(true));
  window.addEventListener("pageshow",()=>render(false));
  render(false);
}
