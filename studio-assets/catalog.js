/* Update apps.json to refresh the website and the reusable iOS app directory.
   The HTML has a static fallback for offline previews and failed requests. */
(() => {
  const root = new URL("./", location.href);
  const pagesHost = "https://cassianstudiosco.github.io/";
  const el = (tag, cls, text) => { const node = document.createElement(tag); if(cls) node.className=cls; if(text)node.textContent=text; return node; };
  function safeURL(s) {
    if (typeof s !== "string") return null;
    try { const u = new URL(s, pagesHost); return u.protocol === "https:" ? (u.href.startsWith(pagesHost) ? new URL(u.href.slice(pagesHost.length),root).href : u.href) : null; } catch { return null; }
  }
  const anchor = (label,url,cls) => { const u=safeURL(url); if(!u)return null; const a=el("a",cls,label); a.href=u; return a; };
  function card(app){
    const item=el("article","app-card"), top=el("div","card-top"), title=el("div","card-title");
    item.dataset.appId=app.id;
    const image=safeURL(app.iconURL||app.artworkURL);
    if(image){const img=el("img","card-image");img.src=image;img.alt="";img.loading="lazy";if(app.id==="wdchords")img.classList.add("wdchords");img.addEventListener("error",()=>img.replaceWith(el("div","monogram",app.initials||app.name.slice(0,2))));top.append(img);}
    else { const mon=el("div","monogram",app.initials||app.name.slice(0,2));const tone={Games:"games",Music:"music",Everyday:"everyday"}[app.category];if(tone)mon.classList.add("tone-"+tone);mon.setAttribute("aria-hidden","true");top.append(mon);}
    title.append(el("p","category",app.category),el("h3",null,app.name));if(app.status==="comingSoon")title.append(el("span","status","Coming soon"));top.append(title);item.append(top,el("p","summary",app.description));
    const actions=el("div","card-actions");
    const store=app.status==="available"?anchor("App Store ↗",app.appStoreURL,"button primary"):null;
    const page=anchor("Learn more",app.websiteURL,"button outline");
    if(store)actions.append(store);if(page)actions.append(page);
    if(app.additionalLink){const a=anchor(app.additionalLink.label+" ↗",app.additionalLink.url,"minor");if(a)actions.append(a);}
    item.append(actions);return item;
  }
  fetch(new URL("apps.json",root),{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Catalog unavailable");return r.json();}).then(apps=>{
    if(!Array.isArray(apps)||!apps.length||apps.some(a=>!a||typeof a.name!=="string"||typeof a.description!=="string"||typeof a.category!=="string")) return;
    const active=document.createDocumentFragment(), upcoming=document.createDocumentFragment();
    for(const app of apps)(app.status==="comingSoon"?upcoming:active).append(card(app));
    document.getElementById("catalog-apps").replaceChildren(active);
    document.getElementById("catalog-upcoming").replaceChildren(upcoming);
    const byId = new Map(apps.filter(a=>!a.iconURL && a.appStoreURL).map(a=>[a.appStoreURL.split('/id').pop(),a.id]));
    window.renderStudioIcons = data => {
      for (const row of data.results || []) {
        const id = byId.get(String(row.trackId));
        const target = [...document.querySelectorAll('.app-card')].find(el=>el.dataset.appId===id)?.querySelector('.monogram');
        if (!target || !row.artworkUrl512) continue;
        const img=el('img','card-image');
        img.alt='';
        img.onload=()=>target.replaceWith(img);
        img.src=row.artworkUrl512;
      }
    };
    if (!byId.size) return;
    const script=document.createElement('script');
    script.src='https://itunes.apple.com/lookup?country=us&id='+[...byId.keys()].join(',')+'&callback=renderStudioIcons';
    document.head.append(script);
  }).catch(()=>{ /* Static catalog remains visible. */ });
})();
