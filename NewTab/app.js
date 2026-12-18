'use strict';
const $=s=>document.querySelector(s);
const defaults=[['GitHub','https://github.com/'],['ChatGPT','https://chatgpt.com/'],['YouTube','https://www.youtube.com/'],['Dịch','https://translate.google.com/'],['Facebook','https://www.facebook.com/']];
const engines={Brave:'https://search.brave.com/search?q=',Google:'https://www.google.com/search?q=',DuckDuckGo:'https://duckduckgo.com/?q='};
function address(input){
 let s=input.trim();
 if(!s||/\s/.test(s))return null;
 if(!/^https?:\/\//i.test(s)){
  if(!/^(localhost|127\.0\.0\.1)([:/?#]|$)/i.test(s)&&!/^([^./:@]+\.)+[^./:@]+(:\d+)?([/?#]|$)/.test(s))return null;
  s=(/^(localhost|127\.0\.0\.1)([:/?#]|$)/i.test(s)?'http://':'https://')+s;
 }
 try{let u=new URL(s);return u.username||u.password?null:u.href}catch{return null}
}
const engine=$('#engine'),dlg=$('dialog'),dim=$('#dim');
let links=JSON.parse(localStorage.links||'null')||defaults;
engine.value=localStorage.engine||'Brave';
engine.onchange=()=>localStorage.engine=engine.value;
$('#search').onsubmit=e=>{
 e.preventDefault();const s=$('#query').value.trim();
 if(s)location.assign(address(s)||engines[engine.value]+encodeURIComponent(s))
};
function tick(){
 calendar();
 const now=new Date(),pad=x=>String(x).padStart(2,'0');
 const colon=document.createElement('span');colon.textContent=':';
 $('#clock').replaceChildren(pad(now.getHours()),colon,pad(now.getMinutes()));
 $('#date').textContent=now.toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 setTimeout(tick,60000-Date.now()%60000);
}
function shade(n){document.documentElement.style.setProperty('--dim',n/100)}
const logos={'github.com':'github','chatgpt.com':'openai','youtube.com':'youtube','translate.google.com':'googletranslate','facebook.com':'facebook'};
const prefs=JSON.parse(localStorage.prefs||'{}');
const weatherHosts=['https://api.open-meteo.com/*','https://geocoding-api.open-meteo.com/*'];
function shortcuts(){
 const nav=$('nav');nav.replaceChildren();
 let from=null;
 function move(i,j){
  if(i===null||j<0||j>=links.length||i===j)return;
  links.splice(j,0,links.splice(i,1)[0]);
  localStorage.links=JSON.stringify(links);shortcuts();nav.children[j].focus();
 }
 links.forEach(([name,url],i)=>{
  const host=new URL(url).hostname.replace(/^www\./,'');
  const a=document.createElement('a'),b=document.createElement('b'),label=document.createElement('span');
  a.href=url;a.title=name+' · '+host;a.draggable=true;
  const img=new Image(26,26);img.alt='';img.draggable=false;
  function fallback(){b.textContent=Array.from(name)[0].toUpperCase()}
  img.onerror=fallback;b.append(img);
  if(Object.hasOwn(logos,host))img.src='icons/'+logos[host]+'.svg';
  else if(window.chrome?.runtime?.getURL){
   const f=new URL(chrome.runtime.getURL('/_favicon/'));
   f.searchParams.set('pageUrl',new URL(url).origin+'/');f.searchParams.set('size',32);img.src=f.href;
  }else fallback();
  label.textContent=name;a.append(b,label);nav.append(a);
  a.ondragstart=e=>{from=i;e.dataTransfer.setData('text/plain',url);a.classList.add('moving')};
  a.ondragend=()=>{from=null;a.classList.remove('moving')};
  a.ondragover=e=>{if(from!==null){e.preventDefault();a.classList.add('over')}};
  a.ondragleave=()=>a.classList.remove('over');
  a.ondrop=e=>{e.preventDefault();a.classList.remove('over');move(from,i);from=null};
  a.onkeydown=e=>{if(e.altKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(i,i+(e.key==='ArrowLeft'?-1:1))}};
 });
 const add=document.createElement('button');add.textContent='＋';add.title='Thêm lối tắt';add.setAttribute('aria-label',add.title);
 add.onclick=()=>{openSettings();row().focus()};nav.append(add);
}
let offset=0;
function calendar(){
 const now=new Date(),d=new Date(now.getFullYear(),now.getMonth()+offset,1);
 $('#month').textContent='Tháng '+(d.getMonth()+1)+' · '+d.getFullYear();
 const days=$('#days');days.replaceChildren();
 for(const day of ['T2','T3','T4','T5','T6','T7','CN']){
  const el=document.createElement('small');el.textContent=day;days.append(el)
 }
 const month=d.getMonth();
 while(d.getMonth()===month){
  const el=document.createElement('span');el.textContent=d.getDate();
  if(d.getDate()===1)el.style.gridColumnStart=(d.getDay()+6)%7+1;
  if(!offset&&d.getDate()===now.getDate())el.className='today';
  days.append(el);d.setDate(d.getDate()+1);
 }
}
$('#prev').onclick=()=>{offset--;calendar()};
$('#next').onclick=()=>{offset++;calendar()};
$('#month').onclick=()=>{offset=0;calendar()};
$('#note').value=localStorage.note||'';
$('#note').oninput=e=>localStorage.note=e.target.value;
window.addEventListener('storage',e=>{
 if(e.key==='note'&&document.activeElement!==$('#note'))$('#note').value=e.newValue||'';
 if(e.key==='links'&&!dlg.open){links=JSON.parse(e.newValue);shortcuts()}
});
let sequence=0;
async function weather(){
 const el=$('#weather'),city=prefs.city,id=++sequence;
 el.hidden=!prefs.forecast;
 if(el.hidden)return;
 el.textContent=city+' · …';
 try{
  let data=JSON.parse(localStorage.weather||'{}');
  if(data.city!==city||Date.now()-data.at>1800000){
   const get=async url=>{let r=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(9000)});if(!r.ok)throw Error();return r.json()};
   let places=await get('https://geocoding-api.open-meteo.com/v1/search?count=1&language=vi&name='+encodeURIComponent(city));
   let place=places.results[0];
   let result=await get('https://api.open-meteo.com/v1/forecast?current=temperature_2m&latitude='+place.latitude+'&longitude='+place.longitude);
   const temp=result.current.temperature_2m;
   if(id!==sequence)return;
   if(!Number.isFinite(temp))throw Error();
   data={city,at:Date.now(),label:place.name+' · '+Math.round(temp)+'°C'};
   localStorage.weather=JSON.stringify(data);
  }
  if(id===sequence)el.textContent=data.label+'  ·  Open-Meteo';
 }catch{if(id===sequence)el.textContent='Chưa lấy được thời tiết · Open-Meteo'}
}
function storeWall(value){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('solstice',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('art');
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('art',value===undefined?'readonly':'readwrite'),art=tx.objectStore('art');
   const op=value===undefined?art.get('wall'):value===null?art.delete('wall'):art.put(value,'wall');
   tx.oncomplete=()=>{db.close();resolve(op.result)};tx.onabort=()=>reject(tx.error);
  };
 });
}
let wallpaper, draft, objectUrl;
function paint(blob,depth,blur){
 if(objectUrl)URL.revokeObjectURL(objectUrl);
 objectUrl=blob?URL.createObjectURL(blob):null;
 $('#wall').style.backgroundImage=objectUrl?'url('+objectUrl+')':'';
 $('#wall').style.filter='blur('+blur+'px)';shade(depth);
}
function render(){
 paint(wallpaper,localStorage.dim??12,prefs.blur||0);
 $('#calendar').hidden=!prefs.cal;$('#notes').hidden=!prefs.memo;
 calendar();shortcuts();weather();
}
function row(name='',url=''){
 const line=document.createElement('div');line.className='row';
 for(const [hint,val,max] of [['Tên',name,32],['https://…',url,2048]]){
  const field=document.createElement('input');field.placeholder=hint;field.setAttribute('aria-label',hint);
  field.value=val;field.maxLength=max;field.oninput=()=>line.children[1].setCustomValidity('');line.append(field)
 }
 const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Xóa lối tắt');remove.onclick=()=>line.remove();line.append(remove);$('#rows').append(line);return line.firstChild;
}
function cityToggle(){
 $('#privacy').hidden=$('#city').hidden=!$('#forecast').checked;
 $('#city').required=$('#forecast').checked;
}
function openSettings(){
 $('#err').textContent='';$('#rows').replaceChildren();links.forEach(pair=>row(...pair));
 for(const k of ['cal','memo','forecast'])$('#'+k).checked=!!prefs[k];
 $('#city').value=prefs.city||'';cityToggle();
 dim.value=localStorage.dim??12;$('#blur').value=prefs.blur||0;
 draft=undefined;$('#file').value='';dlg.showModal();dlg.scrollTop=0;
}
$('#settings').onclick=openSettings;
$('#more').onclick=()=>row().focus();
$('#forecast').onchange=cityToggle;
$('#cancel').onclick=()=>dlg.close();
dlg.onclose=render;
function preview(){paint(draft===undefined?wallpaper:draft,dim.value,$('#blur').value)}
dim.oninput=$('#blur').oninput=preview;
$('#reset').onclick=()=>{draft=null;$('#file').value='';preview()};
$('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
  if(f.size>20000000||!['image/webp','image/jpeg','image/png'].includes(f.type))throw Error();
  const bitmap=await createImageBitmap(f);bitmap.close();
  if(!dlg.open||e.target.files[0]!==f)return;
  draft=f;preview();$('#err').textContent='';
 }catch{$('#err').textContent='Chọn ảnh PNG, JPEG hoặc WebP tối đa 20 MB.'}
};
$('#edit').onsubmit=async e=>{
 e.preventDefault();let updated=[];
 for(const line of $('#rows').children){
  const [name,input]=line.children;const label=name.value.trim(),url=address(input.value);
  if(!label&&!input.value.trim())continue;
  if(!url){input.setCustomValidity('Nhập địa chỉ HTTP hoặc HTTPS hợp lệ.');input.reportValidity();return}
  updated.push([label||new URL(url).hostname,url]);
 }
 const forecast=$('#forecast').checked,city=$('#city').value.trim();
 if(forecast&&!city){$('#city').focus();return}
 try{
  if(forecast&&window.chrome?.permissions&&!await chrome.permissions.request({origins:weatherHosts})){
   $('#err').textContent='Cần quyền Open-Meteo để xem thời tiết. Có thể tắt mục này rồi lưu.';return
  }
  if(draft!==undefined){await storeWall(draft);wallpaper=draft}
  Object.assign(prefs,{city,forecast,blur:$('#blur').value,cal:$('#cal').checked,memo:$('#memo').checked});
  links=updated;localStorage.links=JSON.stringify(links);localStorage.dim=dim.value;
  localStorage.prefs=JSON.stringify(prefs);dlg.close()
 }catch{$('#err').textContent='Không lưu được. Kiểm tra quyền và dung lượng trình duyệt.'}
};
tick();render();
storeWall().then(blob=>{if(blob&&wallpaper===undefined){wallpaper=blob;if(!dlg.open)previewSaved()}});
function previewSaved(){paint(wallpaper,localStorage.dim??12,prefs.blur||0)}
