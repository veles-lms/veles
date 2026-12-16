"use strict";
function destinations(org, slot, course="alg") {
  if (!["alg","db"].includes(course)) return [];
  if (!/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(org) ||
      org.includes("--") || !/^[a-z0-9]{6,12}$/.test(slot)) return [];
  const root = "https://github.com/" + org + "/" + course + "-" + slot;
  return [["Open workspace",root],["Compare hw/01 with main",root+"/compare/main...hw/01?expand=1"],
    ["Review pull requests",root+"/pulls"],["Open private results",root+"-results"]];
}
if (typeof module !== "undefined") module.exports = destinations;
else {
  const byId = id => document.getElementById(id);
  const org = byId("org"), slot = byId("slot");
  org.value = organization;
  org.readOnly = Boolean(organization);
  const picker=byId("course");
  function link(label,url) {
    const a=document.createElement("a");
    a.href=url; a.textContent=label+" ↗"; a.target="_blank"; a.rel="noopener noreferrer";
    return a;
  }
  function update() {
    const links=destinations(org.value.trim(),slot.value.trim(),picker.value);
    byId("status").textContent=links.length ? "Opens on github.com ↗" :
      "Enter the 6–12 lowercase letters or digits from your invitation.";
    byId("links").replaceChildren(...links.map(pair=>link(...pair)));
  }
  function changeCourse(){
    const course=courses[picker.value];
    for(const key of ["title","intro","task","tests"]) byId(key).textContent=course[key];
    slot.value="";
    byId("notice").textContent=hubsReady ? "Open the course on GitHub or enter your individual workspace code." :
      "Pilot preview. Workspace links require a private repository and an accepted invitation.";
    byId("hub").replaceChildren();
    if(hubsReady) byId("hub").append(link("Open course on GitHub","https://github.com/"+organization+"/course-"+course.slug));
    update();
  }
  picker.onchange=changeCourse;
  slot.oninput=update;
  changeCourse();
}
