'use strict';
const win = document.getElementById('win-download');
const statusText = document.getElementById('win-info');
const label = win.textContent;
let ready;
win.disabled = false;
win.onclick = async () => {
 if (ready) {ready.click();return}
 win.disabled=true;
 statusText.textContent='Загружаем ZIP…';
 try {
   let count=0;
   const parts=await Promise.all([0,1,2,3,4].map(async i=>{
     for(let attempt=0;attempt<3;attempt++){
       try{
         const r=await fetch('downloads/RR-Download-Center-2.0-Windows-x64.zip.0'+i,{cache:attempt?'reload':'default',signal:AbortSignal.timeout?.(120000)});
         if(!r.ok)throw Error();
         const part=await r.arrayBuffer();
         if(part.byteLength!==(i===4?3559756:5000000))throw Error();
         count+=part.byteLength;win.textContent='Загрузка · '+Math.round(count/23559756*100)+'%';
         return part;
       }catch(e){if(attempt===2)throw e;await new Promise(r=>setTimeout(r,1300))}
     }
   }));
   const file=new Blob(parts,{type:'application/zip'});
   const hash=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
   if(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')!=='27ff7d66992c7e0e3efd6167e4997d0a5735896c1c9e997d56694c39542703d7')throw Error();
   ready=document.createElement('a');ready.href=URL.createObjectURL(file);
   ready.download='RR-Download-Center-2.0-Windows-x64.zip';
   ready.textContent='Сохранить ZIP ещё раз';ready.className='install-link';
   statusText.replaceChildren('ZIP проверен. ',ready);
   ready.click();
 }catch(e){statusText.textContent='Не удалось загрузить и проверить ZIP. Обнови страницу и повтори попытку в современном браузере.'}
 finally{win.disabled=false;win.textContent=label}
};

