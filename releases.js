const sizeText=n=>(n/1048576).toFixed(2)+' МиБ';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
function fileLink(f,version){
 const link=el('a','Скачать · '+f.architecture,'button button-primary');link.href=f.url;link.download=f.filename;
 link.title=f.filename+' • '+sizeText(f.size)+(f.sha256?' • SHA-256 '+f.sha256:'');return link;
}
function showPlatform(card,entries){
 if(!entries.length)return;
 const actions=card.querySelector('.download-actions');
 const old=card.querySelector('[data-download]');old.remove();
 for(const {file,version} of entries){
   const block=el('div',null,'platform-file');
   block.append(fileLink(file,version),el('small','v'+version+' · '+sizeText(file.size)));
   actions.insertBefore(block,actions.querySelector('.install-link'));
 }
 card.querySelector('[data-status]').textContent='Доступно';card.querySelector('[data-status]').classList.add('available');
 card.querySelector('.format').textContent='VST3';
 card.querySelector('[data-meta]').textContent='Архивы опубликованы владельцем';
}
async function init(){
 try{
  const repo=document.querySelector('meta[name=repository]').content;
  const r=await fetch('https://api.github.com/repos/'+repo+'/releases?per_page=50');
  if(!r.ok)throw Error();
  const specs={'polaris-amp-windows-x64.zip':['win-x64','Windows x64'],'polaris-amp-mac-intel.zip':['mac-intel','Mac Intel'],'polaris-amp-mac-arm.zip':['mac-arm','Apple Silicon'],'polaris-amp-mac-universal.zip':['mac-universal','Mac Universal']};
  const releases=(await r.json()).filter(x=>!x.draft&&!x.prerelease).map(x=>({
    version:x.tag_name.replace(/^v/,''),notes:x.body,published_at:x.published_at,
    files:x.assets.flatMap(f=>{
      const key=f.name.toLowerCase();
      if(!Object.hasOwn(specs,key)||!f.browser_download_url.startsWith('https://github.com/'+repo+'/releases/download/'))return [];
      const [platform,architecture]=specs[key];
      return [{platform,architecture,filename:f.name,url:f.browser_download_url,size:f.size,sha256:(f.digest||'').replace(/^sha256:/,'')}];
    })
  })).filter(x=>x.files.length);
  const latest=releases[0];
  const history=document.querySelector('#history-list');
  document.querySelector('#history-message').textContent=latest?'Выбери последнюю или предыдущую опубликованную версию.':'Готовые VST3 пока не опубликованы.';
  if(latest){
    document.querySelectorAll('[data-latest-version]').forEach(x=>x.textContent=latest.version);
    document.querySelector('#release-summary').textContent='Последняя опубликованная версия: '+latest.version+'. Если для твоей системы нет файла, проверь предыдущие релизы.';
    const available=new Map();
    for(const release of releases)for(const file of release.files)if(!available.has(file.platform))available.set(file.platform,{file,version:release.version});
    for(const card of document.querySelectorAll('[data-platform]')){
      showPlatform(card,[...available.values()].filter(x=>card.dataset.platform==='mac'?x.file.platform.startsWith('mac-'):x.file.platform==='win-x64'));
    }
    for(const release of releases){
      const item=el('details',null,'history-item'), summary=el('summary','POLARIS AMP '+release.version+' · '+(release.published_at||'').slice(0,10));
      item.append(summary,el('p',release.notes||'Без описания изменений.','release-notes'));
      const links=el('div',null,'history-files');
      for(const f of release.files){
        const block=el('div',null,'history-file');block.append(fileLink(f,release.version),el('small',sizeText(f.size)+' · '+f.filename),el('code',f.sha256?'SHA-256: '+f.sha256:''));links.append(block);
      }
      item.append(links);history.append(item);
    }
  }
 }catch{document.querySelector('#history-message').textContent='Каталог временно недоступен. Обнови страницу и повтори попытку.';}
}
init();
let toastTimer;
document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = "Скопировано";
      const toast = document.querySelector("#copy-status");
      toast.textContent = "Путь скопирован";
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {toast.classList.remove("show");button.textContent = "Копировать";}, 2400);
    } catch {
      const field = button.parentElement.querySelector("code");
      const selection = window.getSelection();
      if (selection) {const range = document.createRange();range.selectNodeContents(field);selection.removeAllRanges();selection.addRange(range);}
      button.textContent = "Выделено";
      setTimeout(() => button.textContent = "Копировать", 2000);
    }
  });
});
