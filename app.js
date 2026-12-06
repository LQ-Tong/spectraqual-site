'use strict';
const $=id=>document.getElementById(id);
// Session storage can be unavailable (private modes, sandboxed hosts): never let it break the app.
const store={get(k){try{return sessionStorage.getItem(k)}catch{return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch{}},del(k){try{sessionStorage.removeItem(k)}catch{}}};
// When hosted as a Claude artifact, file downloads go through the platform's downloads capability.
let hostDownloads=null;try{window.claude?.use?.('downloads').then(d=>{hostDownloads=d}).catch(()=>{})}catch{}
const allowedViews=new Set(['home','spectra','about','login','signup','reset-password','upload']);
// Only the workspace needs a session; reading the Guide or About never does.
const protectedViews=new Set(['upload']);
// Older links keep working after pages were merged.
const viewAliases={dashboard:'spectra',qualification:'spectra',history:'about'};
let authenticated=store.get('spectraqual_demo_login')==='yes';
let intendedDestination='upload',demoAccount=null,toastTimeout;
function toast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>t.classList.remove('show'),3500)}
function initialsOf(name){const parts=String(name).trim().split(/\s+/).filter(Boolean);return ((parts[0]?.[0]||'U')+(parts.length>1?parts[parts.length-1][0]:'')).toUpperCase()}
function avatarTone(name){let h=0;for(const c of String(name))h=(h*31+c.charCodeAt(0))>>>0;return h%4}
function closeAccountMenu(){const b=document.querySelector('.account-button'),m=$('accountMenu');if(b&&m){b.setAttribute('aria-expanded','false');m.hidden=true}}
function updateAuthUI(){const box=$('navActions');box.replaceChildren();if(authenticated){
 const name=store.get('spectraqual_demo_name')||'Researcher',first=name.trim().split(/\s+/)[0];
 const wrap=document.createElement('div');wrap.className='account';
 const btn=document.createElement('button');btn.type='button';btn.className='account-button';btn.setAttribute('aria-haspopup','menu');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','accountMenu');btn.setAttribute('aria-label',`Account menu for ${name}`);
 const av=document.createElement('span');av.className=`account-avatar tone-${avatarTone(name)}`;av.setAttribute('aria-hidden','true');av.textContent=initialsOf(name);
 const nm=document.createElement('span');nm.className='account-name';nm.textContent=first;
 const chev=document.createElement('span');chev.className='account-chevron';chev.setAttribute('aria-hidden','true');chev.textContent='⌄';
 btn.append(av,nm,chev);
 const menu=document.createElement('div');menu.className='account-menu';menu.id='accountMenu';menu.setAttribute('role','menu');menu.hidden=true;
 const head=document.createElement('div');head.className='account-menu-head';const big=document.createElement('span');big.className=`account-avatar large tone-${avatarTone(name)}`;big.setAttribute('aria-hidden','true');big.textContent=initialsOf(name);
 const who=document.createElement('div');const strong=document.createElement('strong');strong.textContent=name;const small=document.createElement('span');small.textContent='Signed in';who.append(strong,small);head.append(big,who);
 const ws=document.createElement('a');ws.href='#upload';ws.setAttribute('role','menuitem');ws.textContent='Open Workspace';
 const gd=document.createElement('a');gd.href='#spectra';gd.setAttribute('role','menuitem');gd.textContent='Guide';
 const out=document.createElement('button');out.type='button';out.className='account-signout';out.setAttribute('role','menuitem');out.textContent='Sign Out';
 out.onclick=()=>{authenticated=false;store.del('spectraqual_demo_login');store.del('spectraqual_demo_name');updateAuthUI();location.hash='home';toast('Signed out')};
 menu.append(head,ws,gd,out);
 btn.onclick=e=>{e.stopPropagation();const open=menu.hidden;menu.hidden=!open;btn.setAttribute('aria-expanded',String(open));if(open)ws.focus()};
 menu.addEventListener('click',e=>{if(e.target.closest('a'))closeAccountMenu()});
 wrap.append(btn,menu);box.append(wrap)
 }else{for(const [name,hash,cls] of [['Sign In','#login','login-link'],['Sign Up','#signup','signup-link']]){const a=document.createElement('a');a.href=hash;a.className=cls;a.textContent=name;box.append(a)}}}
document.addEventListener('click',e=>{if(!e.target.closest('.account'))closeAccountMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('accountMenu')&&!$('accountMenu').hidden){closeAccountMenu();document.querySelector('.account-button')?.focus()}});
function nav(){let id=location.hash.slice(1)||'home';if(viewAliases[id]){id=viewAliases[id];history.replaceState(null,'','#'+id)}if(!allowedViews.has(id))id='home';if(protectedViews.has(id)&&!authenticated){intendedDestination=id;history.replaceState(null,'','#login');id='login';toast('Please sign in to open the Workspace')};document.querySelectorAll('.page').forEach(p=>p.hidden=p.id!==id);document.querySelectorAll('[data-nav]').forEach(a=>{a.classList.toggle('active',a.dataset.nav===id);if(a.dataset.nav===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});$('nav').classList.remove('open');$('navToggle').setAttribute('aria-expanded','false');if(id!=='upload')closeAssistant(false);window.scrollTo({top:0,behavior:'instant'});syncMacNav()}
window.addEventListener('hashchange',nav);
$('navToggle').addEventListener('click',()=>{const open=$('nav').classList.toggle('open');$('navToggle').setAttribute('aria-expanded',String(open))});
// In-page jump buttons (Guide/About) scroll without changing the hash-based page route.
document.addEventListener('click',e=>{const b=e.target.closest('[data-scroll]');if(!b)return;const t=$(b.dataset.scroll);if(!t)return;t.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});t.setAttribute('tabindex','-1');t.focus({preventScroll:true})});
function authError(id,message){$(id).textContent=message;$(id).hidden=!message}
$('loginForm').addEventListener('submit',e=>{e.preventDefault();authError('loginError','');const email=$('loginEmail').value.trim().toLowerCase(),password=$('loginPassword').value;const known=email==='demo@spectraqual.test'&&password==='Demo123!';const local=demoAccount&&email===demoAccount.email&&password===demoAccount.password;if(!known&&!local){authError('loginError','Incorrect email or password. Use the demo credentials shown above.');return}authenticated=true;store.set('spectraqual_demo_login','yes');store.set('spectraqual_demo_name',known?'Demo Researcher':demoAccount.name);$('loginPassword').value='';updateAuthUI();location.hash=intendedDestination;toast('Signed in')});
$('signupForm').addEventListener('submit',e=>{e.preventDefault();authError('signupError','');const name=$('signupName').value.trim(),email=$('signupEmail').value.trim().toLowerCase(),password=$('signupPassword').value;if(name.length<2){authError('signupError','Enter your full name.');return}if(password.length<8){authError('signupError','Password needs at least 8 characters.');return}if(password!==$('signupConfirm').value){authError('signupError','Passwords do not match.');return}if(email==='demo@spectraqual.test'){authError('signupError','That demo email address is reserved.');return}demoAccount={name,email,password};authenticated=true;store.set('spectraqual_demo_login','yes');store.set('spectraqual_demo_name',name);$('signupPassword').value='';$('signupConfirm').value='';updateAuthUI();location.hash=intendedDestination;toast('Account created')});
for(const anchor of document.querySelectorAll('a[href="#research-background"],a[href="#landing-features"]'))anchor.addEventListener('click',event=>{if(!$('home').hidden){event.preventDefault();document.querySelector(anchor.getAttribute('href'))?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}});
function syncMacNav(){document.body.classList.toggle('home-scrolled',window.scrollY>56)}window.addEventListener('scroll',syncMacNav,{passive:true});

// RGB workspace: all image content and calculations stay within this browser tab.
const canvas=$('imageCanvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
let imageData=null,originalImageData=null,sourceName='',selection=null,dragOrigin=null,isDragging=false,analysis=null;
let activeFilter='none',sharpenEnabled=false;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function statusText(id,text,error=false){$(id).textContent=text;$(id).classList.toggle('is-error',error)}
function draw(){ctx.clearRect(0,0,canvas.width,canvas.height);if(!imageData)return;ctx.putImageData(imageData,0,0);if(selection){const {x,y,w,h}=selection;ctx.save();ctx.fillStyle='rgba(43,92,220,.14)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#f9fdff';ctx.lineWidth=3;ctx.strokeRect(x+1.5,y+1.5,w-3,h-3);ctx.strokeStyle='#3157dc';ctx.lineWidth=2;ctx.strokeRect(x+4,y+4,w-8,h-8);ctx.restore()}}
function setSelection(rect){if(!imageData)return;const x=clamp(Math.floor(rect.x),0,canvas.width-1),y=clamp(Math.floor(rect.y),0,canvas.height-1),w=clamp(Math.ceil(rect.w),1,canvas.width-x),h=clamp(Math.ceil(rect.h),1,canvas.height-y);selection={x,y,w,h};draw();analyse();statusText('regionStatus',`Region selected: x ${x}, y ${y}, ${w} × ${h} px (${(w*h).toLocaleString()} pixels).`)}
function displayImage(img,name,demo=false){const max=1200,scale=Math.min(1,max/Math.max(img.width,img.height));canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));ctx.drawImage(img,0,0,canvas.width,canvas.height);imageData=ctx.getImageData(0,0,canvas.width,canvas.height);originalImageData=ctx.getImageData(0,0,canvas.width,canvas.height);imageData=originalImageData;sourceName=name;selection=null;analysis=null;activeFilter='none';sharpenEnabled=false;$('imageFilter').value='none';$('sharpenToggle').checked=false;$('canvasPlaceholder').hidden=true;$('imageDimensions').textContent=`${canvas.width} × ${canvas.height} px`;for(const id of ['fullRegion','sampleLeaf','sampleBackground','imageFilter','sharpenToggle','resetProcessing'])$(id).disabled=false;statusText('processingStatus','Original image displayed · no filters or sharpening.');$('processingState').textContent='Original image';statusText('imageStatus',`${name} ready · ${canvas.width} × ${canvas.height} pixels · processed locally.`);setSelection({x:0,y:0,w:canvas.width,h:canvas.height});toast('Image ready. Drag to select a region or use a region button.')}
// Built-in RGB test chart: pure primary/secondary colours, neutrals, a hue spectrum and a gray ramp.
// Layout keeps the quick-select presets on clean patches: centre 30% falls inside pure green, top-left 25% inside pure red.
function makeDemo(){const W=720,H=450,c=document.createElement('canvas');c.width=W;c.height=H;const d=c.getContext('2d');
 const cols=[0,240,480,720],rows=[0,140,310,390];
 const patches=[
  ['Red',[255,0,0]],['Yellow',[255,255,0]],['Blue',[0,0,255]],
  ['Magenta',[255,0,255]],['Green',[0,255,0]],['Cyan',[0,255,255]],
  ['Black',[0,0,0]],['Mid gray',[128,128,128]],['White',[255,255,255]]];
 patches.forEach(([name,[r,g,b]],i)=>{const x=cols[i%3],y=rows[Math.floor(i/3)],w=cols[i%3+1]-x,h=rows[Math.floor(i/3)+1]-y;
  d.fillStyle=`rgb(${r},${g},${b})`;d.fillRect(x,y,w,h);
  const light=.2126*r+.7152*g+.0722*b>140;d.fillStyle=light?'rgba(0,0,0,.72)':'rgba(255,255,255,.88)';d.font='600 11px system-ui,-apple-system,Segoe UI,sans-serif';
  d.fillText(`${name}  ${r}, ${g}, ${b}`,x+10,y+h-8)});
 const hue=d.createLinearGradient(0,0,W,0);['#ff0000','#ffff00','#00ff00','#00ffff','#0000ff','#ff00ff','#ff0000'].forEach((col,i,arr)=>hue.addColorStop(i/(arr.length-1),col));
 d.fillStyle=hue;d.fillRect(0,390,W,30);
 const gray=d.createLinearGradient(0,0,W,0);gray.addColorStop(0,'#000');gray.addColorStop(1,'#fff');d.fillStyle=gray;d.fillRect(0,420,W,30);
 d.font='600 10px system-ui,-apple-system,Segoe UI,sans-serif';d.fillStyle='rgba(0,0,0,.75)';d.fillText('Hue spectrum',8,409);d.fillStyle='rgba(255,255,255,.9)';d.fillText('Gray ramp 0 → 255',8,439);
 displayImage(c,'Built-in RGB colour test chart (synthetic)',true)}
$('loadDemo').addEventListener('click',makeDemo);
$('imageFile').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f){statusText('imageStatus','No image selected.');return}if(f.size>8*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type)){statusText('imageStatus','Unsupported image. Choose PNG, JPEG or WebP up to 8 MB.',true);return}statusText('imageStatus',`Loading ${f.name}…`);try{const bitmap=await createImageBitmap(f);displayImage(bitmap,f.name,false);bitmap.close?.()}catch{statusText('imageStatus','Could not decode the image. Try a valid PNG, JPEG or WebP.',true)}});
$('fullRegion').onclick=()=>{if(imageData)setSelection({x:0,y:0,w:canvas.width,h:canvas.height})};
$('sampleLeaf').onclick=()=>{if(imageData)setSelection({x:canvas.width*.35,y:canvas.height*.35,w:canvas.width*.30,h:canvas.height*.30})};
$('sampleBackground').onclick=()=>{if(imageData)setSelection({x:0,y:0,w:canvas.width*.25,h:canvas.height*.25})};
function pointerPosition(e){const r=canvas.getBoundingClientRect();return {x:clamp(Math.floor((e.clientX-r.left)*canvas.width/r.width),0,canvas.width-1),y:clamp(Math.floor((e.clientY-r.top)*canvas.height/r.height),0,canvas.height-1)}}
canvas.addEventListener('pointerdown',e=>{if(!imageData)return;dragOrigin=pointerPosition(e);isDragging=true;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!isDragging||!dragOrigin)return;const p=pointerPosition(e),x=Math.min(p.x,dragOrigin.x),y=Math.min(p.y,dragOrigin.y),w=Math.abs(p.x-dragOrigin.x)+1,h=Math.abs(p.y-dragOrigin.y)+1;selection={x,y,w,h};draw()});
canvas.addEventListener('pointerup',e=>{if(!isDragging||!dragOrigin)return;isDragging=false;const p=pointerPosition(e),x=Math.min(p.x,dragOrigin.x),y=Math.min(p.y,dragOrigin.y);setSelection({x,y,w:Math.abs(p.x-dragOrigin.x)+1,h:Math.abs(p.y-dragOrigin.y)+1});dragOrigin=null});
canvas.addEventListener('pointercancel',()=>{isDragging=false;dragOrigin=null;draw()});
// Apply image processing to a fresh copy of the original, preventing cumulative effects.
function processImage(){
 if(!originalImageData)return;
 const original=originalImageData.data;
 const output=new Uint8ClampedArray(original);
 const filter=activeFilter;
 for(let i=0;i<output.length;i+=4){
  const r=original[i],g=original[i+1],b=original[i+2];
  if(filter==='grayscale'){
   const gray=.299*r+.587*g+.114*b;output[i]=gray;output[i+1]=gray;output[i+2]=gray;
  }else if(filter==='sepia'){
   output[i]=.393*r+.769*g+.189*b;
   output[i+1]=.349*r+.686*g+.168*b;
   output[i+2]=.272*r+.534*g+.131*b;
  }else if(filter==='contrast'){
   for(let c=0;c<3;c++)output[i+c]=(original[i+c]-128)*1.55+128;
  }
 }
 if(sharpenEnabled){
  const src=output.slice(),w=canvas.width,h=canvas.height;
  // Unsharp-style 3x3 kernel: centre 5 and four neighbours -1.
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=(y*w+x)*4;
   for(let c=0;c<3;c++)output[i+c]=5*src[i+c]-src[i-4+c]-src[i+4+c]-src[i-w*4+c]-src[i+w*4+c];
  }
 }
 imageData=new ImageData(output,canvas.width,canvas.height);
 draw();analyse();
 const labels={none:'Original',grayscale:'Grayscale',sepia:'Sepia',contrast:'High contrast'};
 const state=`${labels[filter]}${sharpenEnabled?' + sharpening':''}`;
 $('processingState').textContent=state;
 statusText('processingStatus',`${state} applied · ROI statistics recalculated from displayed pixels. Original file preserved.`);
 toast(`${state}: image and RGB analysis updated`);
}
$('imageFilter').addEventListener('change',e=>{activeFilter=e.target.value;processImage()});
$('sharpenToggle').addEventListener('change',e=>{sharpenEnabled=e.target.checked;processImage()});
$('resetProcessing').onclick=()=>{if(!originalImageData)return;activeFilter='none';sharpenEnabled=false;$('imageFilter').value='none';$('sharpenToggle').checked=false;processImage()};
function analyse(){if(!imageData||!selection)return;const {data,width}=imageData,{x,y,w,h}=selection,sums=[0,0,0],squares=[0,0,0],count=w*h;for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){const i=(yy*width+xx)*4;for(let c=0;c<3;c++){const v=data[i+c];sums[c]+=v;squares[c]+=v*v}}const means=sums.map(s=>s/count),stdev=squares.map((s,c)=>Math.sqrt(Math.max(0,s/count-means[c]**2))),lum=.2126*means[0]+.7152*means[1]+.0722*means[2];analysis={means,stdev,lum,count,selection:{...selection},name:sourceName,filter:activeFilter,sharpen:sharpenEnabled};$('analysisEmpty').hidden=true;$('analysisResults').hidden=false;$('analysisState').textContent=`Updated · ${count.toLocaleString()} pixels`;
const names=['Red','Green','Blue'],colors=['#b64250','#28845c','#4563c2'];$('rgbMetrics').innerHTML=[...means.map((v,i)=>`<div class="metric"><div class="value">${v.toFixed(1)}</div><div class="label">${names[i]} mean / 255</div></div>`),`<div class="metric"><div class="value">${lum.toFixed(1)}</div><div class="label">Estimated luminance / 255</div></div>`].join('');$('channelBars').innerHTML=means.map((v,i)=>`<div class="channel-row"><div class="channel-bar-label"><strong>${names[i]}</strong><span>${v.toFixed(1)} / 255 · SD ${stdev[i].toFixed(1)}</span></div><div class="channel-track"><div class="channel-fill" style="width:${(v/255*100).toFixed(2)}%;background:${colors[i]}"></div></div></div>`).join('');const winner=means.indexOf(Math.max(...means));$('analysisExplanation').textContent=`${names[winner]} has the highest mean channel intensity (${means[winner].toFixed(1)}/255) in the selected ${count.toLocaleString()} pixels. These are image colour values, not reflectance versus wavelength. Filter: ${$('imageFilter').selectedOptions[0].textContent}${sharpenEnabled?' + Sharpen':''}. Changes reflect image processing, not a change in the physical scene. Click Export to save the numbers.`}
$('resetWorkspace').onclick=()=>{imageData=null;originalImageData=null;sourceName='';selection=null;analysis=null;activeFilter='none';sharpenEnabled=false;$('imageFilter').value='none';$('sharpenToggle').checked=false;ctx.clearRect(0,0,canvas.width,canvas.height);$('imageFile').value='';$('canvasPlaceholder').hidden=false;$('analysisEmpty').hidden=false;$('analysisResults').hidden=true;$('analysisState').textContent='Awaiting image';$('imageDimensions').textContent='Awaiting image';$('processingState').textContent='Awaiting image';statusText('processingStatus','No effects applied. Load an image to begin.');for(const id of ['fullRegion','sampleLeaf','sampleBackground','imageFilter','sharpenToggle','resetProcessing'])$(id).disabled=true;statusText('imageStatus','No image loaded. Choose a file or load the sample image.');statusText('regionStatus','No region selected.');toast('Workspace reset')};
$('downloadAnalysis').onclick=()=>{if(!analysis)return;const a=analysis,cols=['Image','ROI x','ROI y','ROI width','ROI height','Pixels','Red mean (0-255)','Green mean (0-255)','Blue mean (0-255)','Red SD','Green SD','Blue SD','Luminance estimate','Colour filter','Sharpen enabled'];const values=[a.name,a.selection.x,a.selection.y,a.selection.w,a.selection.h,a.count,...a.means.map(v=>v.toFixed(3)),...a.stdev.map(v=>v.toFixed(3)),a.lum.toFixed(3),a.filter,a.sharpen?'Yes':'No'];const csv=[cols,values].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');const filename='spectraqual_rgb_analysis.csv';
 if(hostDownloads){hostDownloads.save({filename,data:csv}).then(()=>toast('RGB analysis CSV saved')).catch(err=>{const c=err&&err.code;toast(c==='declined'?'Download cancelled':c==='rate_limited'?'A download prompt is already open':'Download unavailable here, CSV copied to clipboard instead');if(c!=='declined'&&c!=='rate_limited')navigator.clipboard?.writeText(csv).catch(()=>{})});return}
 if(window.claude){navigator.clipboard?.writeText(csv).then(()=>toast('CSV copied to clipboard (downloads unavailable here)')).catch(()=>toast('Export unavailable in this view'));return}
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('RGB analysis CSV downloaded')};

// Offline rule-based assistant (assistant.js): live analysis numbers + a local knowledge base, no AI service.
function assistantState(){return {analysis,hasImage:!!imageData,width:canvas.width,height:canvas.height,name:sourceName,filterLabel:$('imageFilter').selectedOptions[0].textContent,sharpen:sharpenEnabled}}
function chat(q){const log=$('chatMessages');log.querySelectorAll('.chat-suggestions').forEach(n=>n.remove());const res=SQAssistant.answer(q,assistantState());
 const u=document.createElement('div');u.className='chat-message user';u.textContent=q;
 const bot=document.createElement('div');bot.className='chat-message bot';bot.textContent=res.text;log.append(u,bot);
 if(res.s&&res.s.length){const row=document.createElement('div');row.className='chat-suggestions';for(const sq of res.s){const btn=document.createElement('button');btn.type='button';btn.textContent=sq;btn.onclick=()=>chat(sq);row.append(btn)}log.append(row)}
 log.scrollTop=log.scrollHeight;$('chatStatus').textContent='Answered on this device · no data sent anywhere.'}
function openAssistant(){const panel=$('assistantPanel');panel.hidden=false;$('assistantLauncher').setAttribute('aria-expanded','true');$('assistantLauncher').classList.add('is-open');$('chatInput').focus()}
function closeAssistant(returnFocus=true){const panel=$('assistantPanel');panel.hidden=true;$('assistantLauncher').setAttribute('aria-expanded','false');$('assistantLauncher').classList.remove('is-open');if(returnFocus&&$('upload').hidden===false)$('assistantLauncher').focus()}
$('assistantLauncher').addEventListener('click',()=>{$('assistantPanel').hidden?openAssistant():closeAssistant()});
$('assistantClose').addEventListener('click',()=>closeAssistant());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('assistantPanel').hidden)closeAssistant()});
$('chatForm').addEventListener('submit',e=>{e.preventDefault();const input=$('chatInput'),q=input.value.trim();if(!q)return;chat(q);input.value='';input.focus()});
document.querySelectorAll('[data-question]').forEach(b=>b.onclick=()=>chat(b.dataset.question));
updateAuthUI();nav();
