"use strict";
function destinations(org, slot) {
  if (!/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(org) ||
      org.includes("--") || !/^[a-z0-9]{6,12}$/.test(slot)) return [];
  const root = "https://github.com/" + org + "/alg-" + slot;
  return [["Open workspace",root],["Compare hw/01 with main",root+"/compare/main...hw/01?expand=1"],
    ["Review pull requests",root+"/pulls"],["Open private results",root+"-results"]];
}
if (typeof module !== "undefined") module.exports = destinations;
else {
  const byId = id => document.getElementById(id);
  const org = byId("org"), slot = byId("slot");
  org.value = organization;
  org.readOnly = Boolean(organization);
  byId("notice").textContent = organization ? "Use the code from your instructor." :
    "Preview mode. Enter an organization and code to build GitHub links. Repositories must already exist.";
  function update() {
    const links = destinations(org.value.trim(), slot.value.trim());
    byId("status").textContent = links.length ? "Opens on github.com ↗" :
      "Use an organization name and 6–12 lowercase letters or digits for the code.";
    byId("links").replaceChildren(...links.map(([label,url])=>{
      const a = document.createElement("a");
      a.href = url; a.textContent = label + " ↗"; a.target = "_blank"; a.rel = "noopener noreferrer";
      return a;
    }));
  }
  org.oninput = slot.oninput = update;
  update();
}
