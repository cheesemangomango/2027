{
const $=i=>document.getElementById(i),sheet=$('sheet'),A={},I={},P={},dirty={},busy={},timer={};
let rawDb=null,tr=(s,o)=>o,db=null,mode='',ready=false,sel=null,packs={},pick=null,toastT;
let PK='wb27me-pending';const okId=s=>/^[\w.~:@+-]{1,200}$/.test(s||''),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
/* спокойные состояния не показываем, только неполадки */
const stat=t=>{$('stat').textContent=t;$('stat').hidden=/^Сохран/.test(t)};
const toast=(t,b,f)=>{const e=$('toast');e.textContent=t;if(b){const x=document.createElement('button');x.textContent=b;x.onclick=()=>{e.hidden=true;f()};e.append(x)}e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,b?8000:5000)};
/* сохранение: один документ на поле, по одной записи за раз */
const keep=()=>{try{localStorage.setItem(PK,JSON.stringify(Object.fromEntries(Object.entries(dirty).filter(([p])=>!p.startsWith('pics/')))))}catch(e){}};
const push=async p=>{if(!db||!ready||busy[p])return;busy[p]=1;stat('Сохраняю…');let tries=0;
 while(p in dirty){const v=dirty[p];try{v===null?await db.doc(p).delete():await db.doc(p).set(v);if(dirty[p]===v)delete dirty[p];tries=0;keep()}
  catch(e){if(e&&e.code==='unavailable'&&tries++<2){await new Promise(r=>setTimeout(r,900+Math.random()*900));continue}
   delete busy[p];stat('Не сохранилось');toast(e&&e.code==='quota_exceeded'?'Место для записей закончилось.':'Не получилось сохранить. Текст остался черновиком в этом браузере.','Повторить',()=>Object.keys(dirty).forEach(push));return}}
 delete busy[p];if(!Object.keys(dirty).length)stat('Сохранено')};
const write=(p,v,wait=0)=>{dirty[p]=v;keep();clearTimeout(timer[p]);timer[p]=setTimeout(()=>push(p),wait);if(!db&&ready)stat('Не сохраняется')};
const setA=(k,v,wait)=>{A[k]=v;write('ans/'+k,{v,at:Date.now()},wait)};
const get=k=>typeof A[k]==='string'?A[k]:'';
/* поля */
const fit=e=>{if(e.tagName!=='TEXTAREA')return;if(e.classList.contains('bt')){let z=1;do e.style.setProperty('--z',z);while((e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+2)&&(z-=.06)>.3);return}e.style.minHeight=e.rows*38+'px';if(!CSS.supports('field-sizing','content')){e.style.height='auto';e.style.height=e.scrollHeight+'px'}};
let phn=0;
const fill=()=>{sheet.querySelectorAll('[data-k]').forEach(e=>{e.readOnly=!ready;const v=get(e.dataset.k);if(e!==document.activeElement&&e.value!==v)e.value=v;fit(e)});
 sheet.querySelectorAll('[data-ph]').forEach(e=>{const id=get(e.dataset.ph),b=e.querySelector('.im'),im=b.querySelector('img');e.querySelector('.rm').hidden=e.querySelector('.rp').hidden=!id;
  if(okId(id)&&P[id]){if(!im||im.dataset.id!==id){const n=new Image;n.dataset.id=id;n.alt=get(e.dataset.ph+'c')||'Фото';n.loading='lazy';n.src=P[id];b.replaceChildren(n)}}else if(!b.querySelector('svg'))b.innerHTML='<svg viewBox="0 0 200 150" aria-hidden="true">'+eye(EO[(phn++*3+4)%EO.length],100,78,150,-6)+'</svg><span>+ фото</span>'});
 sheet.querySelectorAll('[data-chips]').forEach(e=>{const s=get(e.dataset.chips).split('|').filter(Boolean),std=[...e.querySelectorAll('[data-v]:not([data-no])')].map(b=>b.dataset.v),ownB=e.querySelector('[data-own]');
  /* свои слова хранятся рядом с готовыми */
  e.querySelectorAll('button[data-no]').forEach(b=>b.remove());s.filter(x=>!std.includes(x)).forEach(x=>{const b=document.createElement('button');b.dataset.no='';b.dataset.v=x;b.textContent=x;b.title='Нажми, чтобы убрать';e.insertBefore(b,ownB)});e.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',s.includes(b.dataset.v)))});
 sheet.querySelectorAll('[data-h]').forEach(e=>e.setAttribute('aria-pressed',get(e.dataset.h)==='1'));
 sheet.querySelectorAll('[data-list]').forEach(lists);sheet.querySelectorAll('[data-url]').forEach(a=>{const u=get(a.dataset.url).trim();a.hidden=!/^https:\/\/\S+$/.test(u);if(!a.hidden)a.href=u});
 mirror();drawWheel();drawEnergy()};
/* название фильма: дугой на лице и вдоль корешка */
const mirror=()=>{const f=$('f-story-film');if(!f)return;const t=(f.value.trim()||f.placeholder).replace(/\s+/g,' ');sheet.querySelector('[data-mirror]').textContent=t;
 const v=sheet.querySelector('.arc');if(v.dataset.t===t)return;v.dataset.t=t;
 /* длинное название делим на две дуги примерно пополам */
 let L=[t];if(t.length>13&&t.includes(' ')){let b=null;[...t].forEach((c,i)=>{if(c===' '&&(b===null||Math.abs(i-t.length/2)<Math.abs(b-t.length/2)))b=i});L=[t.slice(0,b),t.slice(b+1)]}
 v.innerHTML=L.map((x,i)=>{const r=L.length>1?(i?210:264):212,a=.97,X=r*Math.sin(a),Y=316-r*Math.cos(a);return `<path id="arc${i}" fill="none" d="M${240-X} ${Y}A${r} ${r} 0 0 1 ${240+X} ${Y}"/>`+['var(--k)','var(--yellow)'].map((c,n)=>`<text text-anchor="middle" fill="${c}" ${n?'':'transform="translate(4 5)"'}><textPath href="#arc${i}" startOffset="50%"></textPath></text>`).join('')}).join('');
 L.forEach((x,i)=>{const T=[...v.querySelectorAll('text')].slice(i*2,i*2+2);T.forEach(e=>{e.firstChild.textContent=x});T[0].style.fontSize='50px';const w=T[0].getComputedTextLength()||1,z=Math.min(L.length>1?56:92,50*(L.length>1?(i?210:264):212)*1.86/w);T.forEach(e=>e.style.fontSize=z+'px')})};
document.fonts?.ready.then(()=>{const v=sheet.querySelector('.arc');if(v){v.dataset.t='';mirror()}});
sheet.addEventListener('input',mirror);
const CC={cream:['white','yellow','pink','teal','green','red','black'],yellow:['white','pink','teal','cream','red','green'],green:['white','yellow','pink','cream','red','teal'],pink:['white','teal','yellow','cream','green','black'],teal:['white','pink','yellow','cream','green','black']};
/* каждый раздел начинает со своего цвета, чтобы соседние не выглядели одинаково */
const cc=(sec,i)=>{const L=CC[sec.dataset.c],o=PAGES.findIndex(p=>p.id===sec.dataset.p)*2;return 'c-'+L[(i+o)%L.length]};
const lists=e=>{const k=e.dataset.list,F=JSON.parse(e.dataset.f);let n=+e.dataset.min;Object.keys(A).forEach(x=>{if(x.startsWith(k+'-')&&A[x]){const i=+x.slice(k.length+1).split('-')[0];if(i>=n)n=i+1}});n=Math.min(n,300);
 while(e.children.length<n)addCard(e,k,F)};
const addCard=(e,k,F)=>{const i=e.children.length,d=document.createElement('div');d.className='card '+cc(e.closest('.sec'),i);
 d.innerHTML=F.map(([f,l,t])=>{const id=`${k}-${i}-${f}`,lab=l||'Достижение';return `<div class="f">${l?`<label for="f-${id}">${l}</label>`:''}${t==='area'?`<textarea id="f-${id}" data-k="${id}" rows="3" aria-label="${lab}"></textarea>`:`<input type="${t||'text'}" id="f-${id}" data-k="${id}" ${t==='url'?'placeholder="https://"':''}>`}${t==='url'?`<a data-url="${id}" target="_blank" rel="noopener" hidden>Открыть ссылку ↗</a>`:''}</div>`}).join('');
 e.append(d);d.querySelectorAll('[data-k]').forEach(x=>{x.readOnly=!ready;x.value=get(x.dataset.k);fit(x)});return d};
/* карта жизни */
const S=['Работа','Деньги','Психология','Литература','Любовь','Семья и друзья','Тело и здоровье','Отдых и радость'],WC=['#dc714b'];
const wv=(i,j)=>clamp(+get(`map-${i}-${j}`)||0,0,10);
const initWheel=()=>{const e=sheet.querySelector('[data-wheel]');if(!e)return;
 e.innerHTML=`<svg viewBox="-190 -128 380 262" role="img" data-no aria-label="Колесо из восьми сфер"></svg><div>${S.map((s,i)=>`<div class="sl"><b>${s}</b>${[0].map(j=>`<input type="range" min="0" max="10" id="w${i}${j}" data-w="map-${i}-${j}" style="--a:${WC[j]}" aria-label="${s}: сейчас"><span></span>`).join('')}</div>`).join('')}</div>`;
 e.querySelector('svg').onclick=x=>{if(!ready)return;const m=e.querySelector('svg'),p=new DOMPoint(x.clientX,x.clientY).matrixTransform(m.getScreenCTM().inverse()),r=Math.hypot(p.x,p.y);if(r>104)return;const i=Math.floor(((Math.atan2(p.y,p.x)+Math.PI/2+2*Math.PI)%(2*Math.PI))/(Math.PI/4));setA(`map-${i}-0`,String(clamp(Math.ceil(r/10),0,10)));drawWheel()}};
const drawWheel=()=>{const e=sheet.querySelector('[data-wheel]');if(!e||!e.firstChild)return;const P=(r,a)=>`${(r*Math.cos(a)).toFixed(1)} ${(r*Math.sin(a)).toFixed(1)}`;
 e.querySelector('svg').innerHTML=S.map((s,i)=>{const a=i*Math.PI/4-Math.PI/2,b=a+Math.PI/4,n=wv(i,0)*10,m=a+Math.PI/8,x=108*Math.cos(m),y=108*Math.sin(m),t=tr('map',s).split(' и ');return `<path d="M0 0L${P(100,a)}A100 100 0 0 1 ${P(100,b)}Z" fill="#fff" stroke="#0006"/>${n?`<path d="M0 0L${P(n,a)}A${n} ${n} 0 0 1 ${P(n,b)}Z" fill="${[C.red,C.yellow,C.teal,C.green,C.pink][i%5]}" stroke="#000"/>`:''}<text x="${x}" y="${y+(y>0?6:0)}" font-size="18" fill="#000" text-anchor="${x>0?'start':'end'}">${t.map((z,q)=>`<tspan x="${x}" dy="${q?14:0}">${q?'и ':''}${z}</tspan>`).join('')}</text>`}).join('')+[20,40,60,80].map(r=>`<circle r="${r}" fill="none" stroke="#0003"/>`).join('');
 e.querySelectorAll('[data-w]').forEach(x=>{x.disabled=!ready;const v=+get(x.dataset.w)||0;x.value=v;x.nextElementSibling.textContent=v||'–'})};
/* энергия */
const MO=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'],ex=i=>62+i*55,ey=v=>250-v*2.2;
const initEnergy=()=>{const e=sheet.querySelector('[data-energy]');if(!e)return;e.innerHTML='<svg class="en" viewBox="0 0 700 290"></svg><button class="er" hidden>Сбросить график</button>';const s=e.firstChild;
 e.lastChild.onclick=()=>{if(!ready)return;const old=MO.map((_,i)=>get('energy-m-'+i)),put=L=>{L.forEach((v,i)=>{if(get('energy-m-'+i)!==v)setA('energy-m-'+i,v)});drawEnergy()};put(MO.map(()=>''));toast('График очищен','Вернуть',()=>put(old))};let on=false,last=-1;
 const at=x=>{const p=new DOMPoint(x.clientX,x.clientY).matrixTransform(s.getScreenCTM().inverse()),i=clamp(Math.round((p.x-62)/55),0,11);last=i;A['energy-m-'+i]=String(clamp(Math.round((250-p.y)/2.2/5)*5,0,100));setA('energy-m-'+i,A['energy-m-'+i],400);drawEnergy()};
 s.onpointerdown=x=>{if(!ready)return;/* подписи месяцев внизу значений не ставят */if(!x.target.closest('circle')&&new DOMPoint(x.clientX,x.clientY).matrixTransform(s.getScreenCTM().inverse()).y>264)return;on=true;s.setPointerCapture(x.pointerId);at(x)};s.onpointermove=x=>on&&at(x);s.onpointerup=s.onpointercancel=()=>on=false;
 s.onkeydown=x=>{const i=+x.target.dataset?.m,d={ArrowUp:5,ArrowDown:-5}[x.key];if(!d||isNaN(i)||!ready)return;x.preventDefault();x.stopPropagation();setA('energy-m-'+i,String(clamp((get('energy-m-'+i)===''?50:+get('energy-m-'+i))+d,0,100)),300);drawEnergy();s.querySelector(`[data-m="${i}"]`).focus()}};
const drawEnergy=()=>{const s=sheet.querySelector('.en');if(!s)return;s.nextElementSibling.hidden=!ready||!MO.some((_,i)=>get('energy-m-'+i)!=='');const v=MO.map((_,i)=>get('energy-m-'+i)),pts=v.map((x,i)=>x===''?null:[ex(i),ey(clamp(+x||0,0,100))]).filter(Boolean);
 s.innerHTML=[0,50,100].map(k=>`<line x1="${k===100?50:k?38:26}" x2="690" y1="${ey(k)}" y2="${ey(k)}" stroke="#00000055" stroke-width="2"/><text x="9" y="${ey(k)+8}">${k}</text>`).join('')+(pts.length>1?`<polyline points="${pts.map(p=>p.join()).join(' ')}" fill="none" stroke="#01a4b3" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`:'')+MO.map((m,i)=>{const e=v[i]==='',y=ey(e?50:clamp(+v[i]||0,0,100));return `<text x="${ex(i)}" y="279" text-anchor="middle">${m}</text><circle data-m="${i}" tabindex="0" role="slider" aria-label="${m}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${e?50:+v[i]||0}" cx="${ex(i)}" cy="${y}" r="13" fill="${e?'#fff':'#dc714b'}" stroke="#000" stroke-width="3" ${e?'stroke-dasharray="5 4"':''}/>`}).join('')};
/* лента */
const W0=()=>sheet.clientWidth,secOf=id=>sheet.querySelector(`.sec[data-p="${id}"]`);
const build=()=>{
 sheet.innerHTML=PAGES.map((p,n)=>{const c=p.c;
  const bg='<svg class="bg" aria-hidden="true"><path/></svg>';
  if(p.full)return `<section class="sec full" data-p="${p.id}" data-c="${c}">${bg}<svg class="big" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${p.id==='cover'?cut('flame',680,330,620,C.yellow,-8)+star('lilac',800,150,420,8)+eye(2,560,105,230,-8)+star('navy:pink',120,500,270,0):star('navy:red',715,250,600,6)+eye(34,715,255,340,-4)+cut('flame',410,125,210,C.white,10)+star('lilac',285,95,200,0)}</svg><div class="t"><h1>${p.id==='cover'?'2026<br><svg viewBox="0 0 120 70" class="arr" role="img" aria-label="дальше"><path d="M6 40C36 30 66 32 104 34M78 8C88 20 98 28 112 34 98 42 86 52 80 64" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>2027':'Привет,<br>2027'}</h1><p class="lead">${p.lead}</p></div>${p.id==='cover'?badge:''}</section>`;
  return `<section class="sec" data-p="${p.id}" data-c="${c}">${bg}${artSvg(n,c)}<div class="in"><h1>${p.t}</h1>${p.lead?`<p class="lead">${p.lead}</p>`:''}${p.b.join('')}</div></section>`}).join('')+'<div id="items"></div>';
 sheet.querySelectorAll('.sec').forEach(x=>x.querySelectorAll('.cards').forEach(l=>[...l.children].forEach((k,i)=>k.classList.add(cc(x,i)))));
 const w=sheet.querySelector('[data-wish]');w.innerHTML=Array.from({length:30},(_,i)=>`<div><b>${i+1}</b><input type="text" id="f-wish-${i}" data-k="wish-${i}" aria-label="Желание ${i+1}"><button class="ht" data-h="wish-${i}h" aria-pressed="false" aria-label="Ёкает"><svg viewBox="0 0 30 28"><path d="M15 25C5 18 2 13 2 9a6.5 6.5 0 0 1 13-2 6.5 6.5 0 0 1 13 2c0 4-3 9-13 16z"/></svg></button></div>`).join('');
 initWheel();initEnergy();
 const ro=new ResizeObserver(L=>L.forEach(({target:x})=>{const w=x.clientWidth,h=x.clientHeight-parseFloat(getComputedStyle(x).paddingBottom),n=PAGES.findIndex(p=>p.id===x.dataset.p),q=x.querySelector('.bg path');q.setAttribute('d',blob(w,h,n*977+31,w<700?34:62))}));
 sheet.querySelectorAll('.sec').forEach(x=>ro.observe(x));fill();drawItems()};
/* вкладки */
const go=id=>secOf(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
/* гирлянда: рваный край флажков, провис верёвки и наклон */
const flag=(i,ins)=>{let k=i*97+ins*13+5;const rnd=()=>(k=(k*1103515245+12345)%2147483648)/2147483648,P=[],T=[[1.5+ins,ins*.6],[98.5-ins,ins*.6],[50+(i%3-1)*3,99-ins*2.6]],J=[.6,1.5,1.5];
 T.forEach((a,s)=>{const b=T[(s+1)%3],N=s?15:9;for(let j=0;j<N;j++){const t=j/N,o=j?(rnd()-.5)*2*J[s]:0;P.push((a[0]+(b[0]-a[0])*t+(s?o:0)).toFixed(1)+'% '+Math.max(0,a[1]+(b[1]-a[1])*t+o*.7).toFixed(1)+'%')}});return`polygon(${P.join()})`};
$('tabs').innerHTML='<div class="gl"><svg class="rope" aria-hidden="true"><path fill="none" stroke="#a98a5c" stroke-width="3"/><path fill="none" stroke="#e2cda3" stroke-width="1.2" stroke-dasharray="4 4"/></svg>'+TABS.map(([t,id],i)=>{const c=['red','yellow','teal','pink','green'][i%5];return`<button data-go="${id}" style="--ink:var(--k);--pw:url(paper/white.webp);--pp:url(paper/${c}.webp);--bx:${i*37%100}%;--o:${flag(i,0)};--n:${flag(i,2.2)}"><span class="fl"><b>${t}</b></span></button>`}).join('')+'</div>';
const hang=()=>{const g=$('tabs').firstChild,W=g.offsetWidth,n=Math.max(1,Math.round(W/1300)),S=W/n,D=Math.min(30,S*.026),y=x=>{const t=(x%S)/S;return 5+D*4*t*(1-t)};
 let d='';for(let x=0;x<=W;x+=12)d+=(x?'L':'M')+x+' '+y(x).toFixed(1);const s=g.firstChild;s.style.width=W+'px';s.querySelectorAll('path').forEach(e=>e.setAttribute('d',d));
 g.querySelectorAll('button').forEach((b,i)=>{const x=b.offsetLeft+b.offsetWidth/2,sl=Math.atan((y(x+4)-y(x-4))/8)*57.3;b.style.setProperty('--y',(y(x)-3).toFixed(1)+'px');b.style.setProperty('--r',(sl+[-1.5,1.2,-.6,1.8][i%4]).toFixed(2)+'deg')})};
hang();addEventListener('resize',hang);document.fonts?.ready.then(hang);
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.go)};
let raf=0;const spy=()=>{raf=0;let on=0;TABS.forEach(([,id],i)=>{if(secOf(id).getBoundingClientRect().top<innerHeight*.4)on=i});const l=$('tabs');[...l.querySelectorAll('button')].forEach((b,i)=>{const was=b.hasAttribute('aria-current');b.toggleAttribute('aria-current',i===on);if(i===on&&!was)l.scrollTo({left:b.offsetLeft-l.clientWidth/2+b.offsetWidth/2})})};
addEventListener('scroll',()=>raf||(raf=requestAnimationFrame(spy)),{passive:true});
/* события полей */
sheet.addEventListener('input',e=>{const k=e.target.dataset.k,w=e.target.dataset.w;if(k){setA(k,e.target.value,600);fit(e.target)}if(w){setA(w,e.target.value,400);drawWheel()}
 const u=e.target.type==='url'&&e.target.parentNode.querySelector('[data-url]');if(u){const v=e.target.value.trim();u.hidden=!/^https:\/\/\S+$/.test(v);if(!u.hidden)u.href=v}});
sheet.addEventListener('focusout',e=>{const k=e.target.dataset?.k;if(k&&('ans/'+k)in dirty)push('ans/'+k)});
sheet.addEventListener('click',e=>{const t=e.target,b=t.closest('button');if(!b||!ready)return;
 const c=t.closest('[data-chips]');if(c){const k=c.dataset.chips,s=get(k).split('|').filter(Boolean),x=b.dataset.v;
  if('own'in b.dataset)return ownChip(c,b);if('no'in b.dataset){const o=get(k);toast('Убрано','Вернуть',()=>{setA(k,o);fill()})}setA(k,(s.includes(x)?s.filter(y=>y!==x):[...s,x]).join('|'));return fill()}
 if(b.dataset.h){setA(b.dataset.h,get(b.dataset.h)==='1'?'':'1');return fill()}
 if('add'in b.dataset){const l=b.parentNode.querySelector('[data-list]');addCard(l,l.dataset.list,JSON.parse(l.dataset.f)).querySelector('[data-k]').focus();return}
 if('pull'in b.dataset){const W=Array.from({length:30},(_,i)=>i).filter(i=>get(`wish-${i}h`)==='1'&&get('wish-'+i).trim()).map(i=>get('wish-'+i).trim()),have=Array.from({length:6},(_,i)=>get(`why-t-${i}-0`));let n=0;
  W.filter(x=>!have.includes(x)).forEach(x=>{const i=have.findIndex(h=>!h.trim());if(i<0)return;have[i]=x;setA(`why-t-${i}-0`,x);n++});fill();return toast(n?'Готово, добавлено: '+n:W.length?'Новых желаний с сердечком нет или строки заняты.':'Сначала поставь сердечки в разделе «30 желаний».')}
 const p=t.closest('[data-ph]');if(p){if(b.classList.contains('rm')){const k=p.dataset.ph,o=get(k);setA(k,'');fill();return toast('Фото убрано','Вернуть',()=>{setA(k,o);fill()})}
  const k=p.dataset.ph,o=get(k);choose(id=>{setA(k,id);fill();if(o)toast('Фото заменено','Вернуть',()=>{setA(k,o);fill()})})}});
/* своё слово в списке */
const ownChip=(c,b)=>{if(!ready)return toast('Подожди секунду, записи ещё загружаются.');const i=document.createElement('input'),k=c.dataset.chips;i.type='text';i.maxLength=30;i.placeholder='своё слово';i.setAttribute('aria-label','Своё слово');i.dataset.no='1';i.className='ownin';b.hidden=true;c.append(i);i.focus();let done=false;
 const end=ok=>{if(done)return;done=true;const x=i.value.replace(/[|\s]+/g,' ').trim(),s=get(k).split('|').filter(Boolean);i.remove();b.hidden=false;if(ok&&x&&!s.some(y=>y.toLowerCase()===x.toLowerCase())){const w=[...c.querySelectorAll('[data-v]')].find(y=>y.dataset.v.toLowerCase()===x.toLowerCase());setA(k,[...s,w?w.dataset.v:x].join('|'))}fill()};
 i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();end(true);b.focus()}else if(e.key==='Escape')end(false)};i.onblur=()=>end(true)};
/* загрузка картинок */
const choose=(f,png)=>{if(!ready)return toast('Подожди секунду, записи ещё загружаются.');pick=[f,png];$('file').value='';$('file').click()};
$('file').onchange=()=>{const f=$('file').files[0];if(f&&pick)upload(f,...pick)};
const upload=async(f,done,png)=>{if(!ready)return toast('Подожди секунду, записи ещё загружаются.');toast('Добавляю…');
 try{const b=await createImageBitmap(f),c=document.createElement('canvas');let side=png?640:1200,u='';
  /* один документ вмещает до 256 КБ, поэтому уменьшаем, пока картинка не поместится */
  for(let n=0;n<9;n++,side*=.8){const k=Math.min(1,side/Math.max(b.width,b.height));c.width=Math.max(1,Math.round(b.width*k));c.height=Math.max(1,Math.round(b.height*k));const x=c.getContext('2d');if(!png){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(b,0,0,c.width,c.height);u=png?c.toDataURL('image/webp',.86):c.toDataURL('image/jpeg',.8);if(u.length<230000)break}
  if(u.length>=230000)return toast('Не получилось уменьшить картинку. Попробуй другую.');
  const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);P[id]=u;write('pics/'+id,{v:u,at:Date.now()});$('toast').hidden=true;done(id)}catch(e){toast('Этот файл не открывается. Попробуй JPG или PNG.')}};
/* стикеры и свободные фото: x, y, w в долях ширины страницы, центр предмета */
const src=o=>o.t==='s'?(/^s([135-9]|1[0-267]|2[3-6]|3[127-9]|4[0-2569]|5[0-5])$/.test(o.src)?`stickers/${o.src}.webp`:P[o.src]||''):P[o.src]||'';
const num=(v,d,a,b)=>Number.isFinite(+v)?clamp(+v,a,b):d;
/* y считается от верха своего раздела, поэтому наклейки не уезжают, когда выше прибавляется текст */
const topOf=o=>{const x=secOf(o.p);return clamp((x?x.offsetTop:0)+(drag?num(o.y,.3,-99,99)*W0():Math.min(num(o.y,.3,0,30)*W0(),(x?x.clientHeight:1e6))),10,sheet.clientHeight-10)};
const place=(el,o)=>{const W=W0(),y=topOf(o);Object.assign(el.style,{left:num(o.x,.5,0,1)*100+'%',top:y+'px',width:Math.max(56,num(o.w,.2,.03,1)*W)+'px',transform:`rotate(${num(o.r,0,-3600,3600)}deg)`,zIndex:num(o.z,1,0,900)})};
const drawItems=()=>{const L=$('items');if(!L)return;const ids=Object.keys(I).filter(i=>I[i]&&secOf(I[i].p)&&src(I[i]));
 L.querySelectorAll('.it').forEach(e=>{if(!ids.includes(e.dataset.id)){if(sel===e.dataset.id)sel=null;e.remove()}});
 ids.forEach(id=>{const o=I[id];let e=L.querySelector(`.it[data-id="${id}"]`);if(!e){e=document.createElement('div');e.dataset.id=id;e.tabIndex=0;
   const im=new Image;im.draggable=false;im.alt=o.t==='s'?'Стикер':'Фото';im.loading='lazy';im.src=src(o);
   if(o.t==='s')e.append(im);else{const d=document.createElement('div');d.className='ph';const c=document.createElement('input');c.type='text';c.placeholder='подпись';c.setAttribute('aria-label','Подпись к фото');c.oninput=()=>{I[id]={...I[id],cap:c.value};write('items/'+id,I[id],600)};d.append(im,c);e.append(d)}
   L.append(e)}
  e.className='it '+(o.t==='s'?'st':'pt')+(sel===id?' sel':'');const g=e.querySelector('img');if(g.getAttribute('src')!==src(o))g.src=src(o);const p=e.querySelector('.ph');if(p){p.classList.toggle('fr',!o.nf);const c=p.querySelector('input');c.hidden=!!o.nf;if(c!==document.activeElement)c.value=typeof o.cap==='string'?o.cap:''}
  let h=e.querySelector('.hd');if(sel===id&&!h){h=document.createElement('button');h.className='hd';h.textContent='↻';h.title='Нажми, чтобы повернуть. Потяни, чтобы изменить размер и наклон';h.setAttribute('aria-label','Повернуть. Потяни, чтобы изменить размер и наклон');e.append(h)}if(sel!==id&&h)h.remove();place(e,o)});
 L.querySelector('.tl')?.remove();if(sel&&I[sel]){const o=I[sel],W=sheet.clientWidth,el=L.querySelector(`.it[data-id="${sel}"]`),t=document.createElement('div');t.className='tl';
  const half=Math.hypot(el.offsetWidth,el.offsetHeight)/2;let ty=topOf(o)-half-62;if(ty<4)ty+=2*half+124;t.style.top=ty+'px';t.style.left=clamp(num(o.x,.5,0,1)*W,140,Math.max(140,W-140))+'px';
  const B=(x,f)=>{const b=document.createElement('button');b.textContent=x;b.onclick=f;t.append(b)};
  if(o.t==='p')B('Заменить',()=>{const id=sel,old=o.src;choose(n=>{if(!I[id])return;upd(id,{src:n});toast('Фото заменено','Вернуть',()=>I[id]&&upd(id,{src:old}))})});if(o.t==='p')B(o.nf?'С рамкой':'Без рамки',()=>upd(sel,{nf:!o.nf}));B('Убрать',()=>del(sel));L.append(t)}};
const topZ=()=>Math.min(900,1+Math.max(0,...Object.values(I).filter(o=>o).map(o=>num(o.z,0,0,900))));
const upd=(id,v,wait=0)=>{I[id]={...I[id],...v};drawItems();write('items/'+id,I[id],wait)};
const del=id=>{const o=I[id];delete I[id];sel=null;drawItems();write('items/'+id,null);toast('Убрано','Вернуть',()=>{I[id]=o;drawItems();write('items/'+id,o)})};
/* раздел, на который попала точка ленты */
const home=y=>{const S=[...sheet.querySelectorAll('.sec')],x=S.filter(e=>e.offsetTop<=y).pop()||S[0];return{p:x.dataset.p,y:clamp((y-x.offsetTop)/W0(),0,x.clientHeight/W0())}};
const add=(t,s,x,y)=>{if(!ready)return toast('Подожди секунду, записи ещё загружаются.');const r=sheet.getBoundingClientRect(),W=r.width,id='i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 if(x===undefined){x=r.left+W*(.4+Math.random()*.2);y=innerHeight*(.38+Math.random()*.16)}
 const a=home(y-r.top);I[id]={...a,t,src:s,x:clamp((x-r.left)/W,.02,.98),w:clamp((t==='s'?170:260)/W,.12,.55),r:Math.round(Math.random()*20-10),z:topZ()};sel=id;drawItems();write('items/'+id,I[id])};
let drag=null;
sheet.addEventListener('pointerdown',e=>{if(!ready)return;const el=e.target.closest('.it');if(e.target.closest('.tl'))return;if(!el){if(sel){sel=null;drawItems()}return}
 const id=el.dataset.id,was=sel===id;if(e.target.tagName==='INPUT'&&was)return;const o=I[id],r=sheet.getBoundingClientRect(),W=r.width;
 const cx=r.left+o.x*W,cy=r.top+topOf(o);
 if(!was){sel=id;drawItems();if(e.pointerType==='touch')return}
 e.preventDefault();el.focus({preventScroll:true});drag={id,top:r.top,rot:!!e.target.closest('.hd'),x:e.clientX,y:e.clientY,o:{...o},W,cx,cy,d:Math.hypot(e.clientX-cx,e.clientY-cy)||1,a:Math.atan2(e.clientY-cy,e.clientX-cx),mv:false};sheet.setPointerCapture(e.pointerId)});
sheet.addEventListener('pointermove',e=>{const g=drag;if(!g||!I[g.id]||!g.mv&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<4)return;g.mv=true;const o=I[g.id];
 I[g.id]=g.rot?{...o,w:clamp(g.o.w*Math.hypot(e.clientX-g.cx,e.clientY-g.cy)/g.d,.05,1),r:Math.round(g.o.r+(Math.atan2(e.clientY-g.cy,e.clientX-g.cx)-g.a)*180/Math.PI)}:{...o,x:clamp(g.o.x+(e.clientX-g.x)/g.W,0,1),y:g.o.y+(e.clientY-g.y+g.top-sheet.getBoundingClientRect().top)/g.W};drawItems()});
/* нажатие на стрелку поворачивает на 15°, перетаскивание меняет размер и наклон; что подвинули, то ложится сверху */
const end=e=>{const g=drag;if(g&&!g.mv&&g.rot&&e.type==='pointerup'&&I[g.id]){drag=null;return upd(g.id,{r:Math.round(num(g.o.r,0,-3600,3600)+15)%360})}if(g&&g.mv&&I[g.id]){const y=topOf(I[g.id]);drag=null;if(!g.rot)I[g.id]={...I[g.id],...home(y),z:num(g.o.z,0,0,900)>=topZ()-1?g.o.z:topZ()};drawItems();write('items/'+g.id,I[g.id])}drag=null};sheet.addEventListener('pointerup',end);sheet.addEventListener('pointercancel',end);
sheet.addEventListener('keydown',e=>{const el=e.target;if(!el.classList?.contains('it')||!ready)return;const id=el.dataset.id,o=I[id],m={ArrowLeft:{x:clamp(o.x-.01,0,1)},ArrowRight:{x:clamp(o.x+.01,0,1)},ArrowUp:{y:Math.max(0,o.y-.01)},ArrowDown:{y:o.y+.01},'+':{w:Math.min(1,o.w*1.08)},'=':{w:Math.min(1,o.w*1.08)},'-':{w:Math.max(.05,o.w/1.08)},'[':{r:o.r-5},']':{r:o.r+5}}[e.key];
 if(m){e.preventDefault();sel=id;upd(id,m,400)}else if(e.key==='Enter'){sel=id;drawItems()}else if(e.key==='Escape'){sel=null;drawItems()}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();del(id)}});
/* конверт */
const drawPack=()=>{$('grid').innerHTML='';[...[16,17,23,24,25,26,31,32,37,38,39,40,41,42,45,46,49,50,51,52,53,54,55,1,3,5,6,7,8,9,10,11,12].map(i=>'s'+i),...Object.values(packs).filter(x=>P[x])].forEach((s,i)=>{const b=document.createElement('button'),m=new Image;m.src=src({t:'s',src:s});m.alt='Стикер '+(i+1);m.draggable=false;b.append(m);$('grid').append(b);
  let st=null,gh=null;b.onpointerdown=e=>{if(e.pointerType==='touch')return;st=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)};
  b.onpointermove=e=>{if(!st)return;if(!gh&&Math.hypot(e.clientX-st[0],e.clientY-st[1])>6){gh=new Image;gh.id='ghost';gh.src=m.src;document.body.append(gh)}if(gh){gh.style.left=e.clientX+'px';gh.style.top=e.clientY+'px'}};
  let skip=false;b.onpointerup=e=>{st=null;if(!gh)return;gh.remove();gh=null;skip=true;setTimeout(()=>skip=false,50);const p=$('pack').getBoundingClientRect(),r=sheet.getBoundingClientRect(),X=e.clientX,Y=e.clientY;if(X>p.left&&X<p.right&&Y>p.top&&Y<p.bottom)return;if(X>r.left&&X<r.right&&Y>r.top&&Y<r.bottom)add('s',s,X,Y)};b.onpointercancel=()=>{st=null;gh?.remove();gh=null};
  b.onclick=()=>{if(skip)return;add('s',s);if(innerWidth<700)pack(false)}})};
const pack=v=>{$('pack').hidden=!v;$('env').setAttribute('aria-expanded',v)};
$('env').onclick=()=>pack($('pack').hidden);$('packx').onclick=()=>pack(false);$('addph').onclick=()=>{choose(id=>add('p',id));if(innerWidth<700)pack(false)};
$('own').onclick=()=>choose(id=>{packs[id]=id;drawPack();write('pack/'+id,{src:id})},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')pack(false)});
sheet.addEventListener('dragover',e=>e.preventDefault());sheet.addEventListener('drop',e=>{e.preventDefault();const f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(f){const x=e.clientX,y=e.clientY;upload(f,id=>add('p',id,x,y))}});
document.addEventListener('paste',e=>{const f=[...(e.clipboardData?.files||[])].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();upload(f,id=>add('p',id))}});
let rw=0;new ResizeObserver(()=>{const k=sheet.clientWidth+'x'+sheet.clientHeight;if(k!==rw){rw=k;if(!drag)drawItems()}}).observe(sheet);
/* хлопушка: звёзды вылетают из трубки, разлетаются по экрану и тают */
{const NS=72,CELL=112,COL=10,BAD=61,sheetImg=new Image;let L=[],cv=null,g=null,raf2=0,prev=0;sheetImg.src='art/stars.webp';
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const size=()=>{const d=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*d;cv.height=innerHeight*d;g.setTransform(d,0,0,d,0,0)};
 const stop=()=>{cancelAnimationFrame(raf2);raf2=0;L=[];cv?.remove();cv=null;removeEventListener('resize',size)};
 const frame=now=>{const dt=Math.min(.04,(now-prev)/1000);prev=now;g.clearRect(0,0,innerWidth,innerHeight);
  L=L.filter(s=>{s.t+=dt;if(s.t<0)return true;if(s.t>s.life||s.y>innerHeight+80)return false;
   if(!s.calm){const k=Math.exp(-s.drag*dt);s.vx*=k;s.vy=s.vy*k+s.fall*dt;s.x+=(s.vx+Math.sin(s.t*s.sw+s.ph)*22)*dt;s.y+=s.vy*dt;s.r+=s.vr*dt}
   const left=s.life-s.t,a=Math.min(1,left/.6,s.calm?s.t/.5:1),z=s.w*Math.min(1,.35+s.t*4)*(left<.6?.55+.45*left/.6:1),f=s.calm?1:.35+.65*Math.abs(Math.cos(s.t*s.fl+s.ph));
   g.save();g.globalAlpha=a;g.translate(s.x,s.y);g.rotate(s.r);g.scale(f,1);g.drawImage(sheetImg,s.i%COL*CELL,Math.floor(s.i/COL)*CELL,CELL,CELL,-z/2,-z/2,z,z);g.restore();return true});
  if(L.length)raf2=requestAnimationFrame(frame);else stop()};
 $('pop').onclick=()=>{const b=$('pop'),m=b.querySelector('img').getBoundingClientRect(),W=innerWidth,H=innerHeight,x0=m.left+m.width*.45,y0=m.top+m.height*.2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  b.classList.remove('go');void b.offsetWidth;b.classList.add('go');
  if(!cv){cv=document.createElement('canvas');cv.id='sky';cv.setAttribute('aria-hidden','true');g=cv.getContext('2d');document.body.append(cv);size();addEventListener('resize',size)}
  const n=calm?26:Math.round(clamp(W*H/7000,80,170)),u=clamp(Math.sqrt(W*H)/18,30,58);
  for(let j=0;j<n&&L.length<420;j++){let i;do i=Math.floor(Math.random()*NS);while(i===BAD);
   /* цель равномерно по экрану, скорость подбираем так, чтобы звезда до неё долетела */
   const tx=rnd(-.02,1.02)*W,ty=rnd(-.05,.8)*H,drag=rnd(2.1,3),w=u*rnd(.55,1.45);
   L.push(calm?{i,x:tx,y:ty,r:rnd(-.5,.5),w,t:-rnd(0,.5),life:rnd(1.8,2.6),calm}:{i,x:x0+rnd(-6,6),y:y0+rnd(-4,4),vx:(tx-x0)*drag,vy:(ty-y0)*drag-60,drag,fall:rnd(150,330),r:rnd(0,6.3),vr:rnd(-5,5),fl:rnd(1.5,4.5),sw:rnd(1.5,3.5),ph:rnd(0,6.3),w,t:-rnd(0,.16),life:rnd(1.6,3.6)})}
  if(!raf2){prev=performance.now();raf2=requestAnimationFrame(frame)}};
}
const okPic=u=>typeof u==='string'&&u.length<260000&&/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(u);
const where=()=>{const e=sheet.querySelector('[data-where]');if(e&&mode==='off')e.textContent='Этот браузер не даёт сохранять записи. Открой воркбук в другом, например в Chrome, или скачай книжечку перед тем, как закрыть страницу.'};
/* книжечка в PDF. Айфон отдаёт файл только через «Поделиться» и только сразу после нажатия, поэтому там кнопок две: собрать и сохранить */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),NAME='lichnyj-2026-2027.pdf';let made=null,making=false,shots=[];
const give=async b=>{if(window.claude?.use){const d=await window.claude.use('downloads');if(!d)throw new Error('downloads');return d.save({filename:NAME,data:b})}
 const f=new File([b],NAME,{type:'application/pdf'});if(IOS&&navigator.canShare?.({files:[f]}))return navigator.share({files:[f]});
 const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=NAME;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
/* записи внутри книжечки: только то, что сейчас есть в воркбуке, без удалённых фото */
const pack27=()=>{const E=(o,f)=>Object.fromEntries(Object.entries(o).filter(([,v])=>f(v))),ans=E(A,v=>v),items=E(I,v=>v),used=new Set([...Object.values(ans),...Object.values(items).map(o=>o.src),...Object.values(packs)]);return JSON.stringify({app:'wb27',ans,items,pack:packs,pics:Object.fromEntries(Object.entries(P).filter(([k])=>used.has(k)))})};
const unpack=async f=>{const b=new Uint8Array(await f.arrayBuffer()),t=new TextDecoder('latin1').decode(b),i=t.lastIndexOf('WB27DATA:');if(i<0)throw 0;const n=/^WB27DATA:(\d+)\n/.exec(t.slice(i,i+30)),s=i+n[0].length,d=JSON.parse(new TextDecoder().decode(b.subarray(s,s+ +n[1])));if(d.app!=='wb27')throw 0;return d};
const restore=()=>{if(!ready)return toast('Подожди секунду, записи ещё загружаются.');const f=document.createElement('input');f.type='file';f.accept='application/pdf,.pdf';f.onchange=async()=>{let d;if(!f.files[0])return;try{d=await unpack(f.files[0])}catch(e){return toast('В этом файле нет записей. Выбери PDF, который скачивается отсюда.')}
 const E=o=>Object.entries(o&&typeof o==='object'?o:{}).filter(([k])=>okId(k)),go=()=>{const at=Date.now();
  E(d.pics).forEach(([k,v])=>{if(okPic(v)){P[k]=v;write('pics/'+k,{v,at})}});E(d.ans).forEach(([k,v])=>{if(typeof v==='string')setA(k,v)});
  E(d.items).forEach(([k,v])=>{if(v&&typeof v==='object'){I[k]=v;write('items/'+k,v)}});E(d.pack).forEach(([k,v])=>{if(okId(v)){packs[k]=v;write('pack/'+k,{src:v})}});fill();drawItems();drawPack();toast('Готово, всё на месте. Можно продолжать!')};
 Object.values(A).some(Boolean)||Object.keys(I).length?toast('Здесь уже есть записи. Ответы на те же вопросы заменятся теми, что в книжечке.','Заменить',go):go()};f.click()};
const resetBook=()=>{if(made&&!making){made=null;const b=sheet.querySelector('[data-book]');b.textContent='Скачать'}};
const bookBtn=async()=>{const b=sheet.querySelector('[data-book]'),v=sheet.querySelector('.bv');if(making)return;if(!ready)return toast('Подожди секунду, записи ещё загружаются.');
 if(!made){making=true;b.disabled=true;b.textContent='Собираю…';let r=null;try{r=await makeBook({get,P,I,src,sheet,secOf,wv,data:pack27(),step:n=>b.textContent='Собираю… '+n})}catch(e){console.warn(e);making=false;b.disabled=false;b.textContent='Скачать';return toast('Книжечка не собралась. Попробуй ещё раз.')}
  making=false;b.disabled=false;b.textContent='Скачать';if(!r)return toast('Пока пусто. Заполни хотя бы одну страницу, и будет что скачать.');
  shots.forEach(u=>URL.revokeObjectURL(u));shots=[];v.replaceChildren(...r.pages.slice(0,3).map((p,i)=>{const m=new Image;m.src=URL.createObjectURL(p);shots.push(m.src);m.alt='Страница '+(i+1);return m}));v.hidden=false;
  if(IOS){made=r;b.textContent='Сохранить PDF';return toast('Книжечка готова, страниц: '+r.pages.length+'. Нажми «Сохранить PDF».')}made=r}
 try{await give(made.blob);if(!IOS)toast('Книжечка готова, страниц: '+made.pages.length);resetBook()}catch(e){if(e?.name!=='AbortError'&&e?.code!=='declined')toast('Файл не сохранился. Нажми кнопку ещё раз.')}if(!IOS)resetBook()};
sheet.addEventListener('click',e=>{if(e.target.closest('[data-restore]'))restore();else if(e.target.closest('[data-book]'))bookBtn();else resetBook()});sheet.addEventListener('input',resetBook);
/* хранилище в браузере: те же вызовы, что у общей базы */
const localDb=async()=>{const q=indexedDB.open('wb27me',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');
 const d=await new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=q.onblocked=()=>no(q.error)});
 const tx=(m,f)=>new Promise((ok,no)=>{const t=d.transaction('kv',m),r=f(t.objectStore('kv'));t.oncomplete=()=>ok(r);t.onerror=t.onabort=()=>no({code:t.error?.name==='QuotaExceededError'?'quota_exceeded':'local'})});
 return{doc:p=>({set:v=>tx('readwrite',s=>s.put(v,p)),delete:()=>tx('readwrite',s=>s.delete(p))}),
  collection:c=>({onSnapshot:(f,no)=>{const g=IDBKeyRange.bound(c+'/',c+'0',false,true);tx('readonly',s=>[s.getAllKeys(g),s.getAll(g)]).then(([k,v])=>f({metadata:{fromCache:false},docChanges:()=>k.result.map((x,i)=>({type:'added',doc:{id:x.slice(c.length+1),data:()=>v.result[i]}}))})).catch(no)}})}};
/* личный раздел в базе, если человеку разрешено писать, иначе этот браузер */
const openDb=async()=>{const cl=window.claude;
 if(cl?.use){let raw=null,uid=null;try{rawDb=raw=await cl.use('db');uid=raw&&await (await cl.use('user'))?.id()}catch(e){}
  if(raw&&uid){const root=`data/users/${uid}/lists/`,K='wb27me-own-'+uid;let ok=false;try{ok=localStorage.getItem(K)==='1'}catch(e){}
   for(let n=0;!ok&&n<3;n++)try{await raw.doc(root+'meta/open').set({v:1});ok=true;try{localStorage.setItem(K,'1')}catch(e){}}catch(e){if(e?.code!=='unavailable')break;if(n===2)throw e;await new Promise(r=>setTimeout(r,900))}
   if(ok){mode='own';PK+='-'+uid;return{doc:p=>raw.doc(root+p),collection:c=>raw.collection(root+c)}}}}
 const l=await localDb();mode='local';return l};
/* правка надписей: доступна только автору страницы, правки лежат в базе в texts/ и потом переносятся в pages.js */
const editor=()=>{if(!rawDb||mode!=='own')return;const T={},O=new WeakMap,all=new Set;let live=false,cur=null,tm={};
 const RE=/[a-zа-яё]/i,scope=e=>e.closest('#tabs')?'tabs':e.closest('.sec')?.dataset.p||'ui';
 const skip=e=>!e||e.closest('#stat,#toast,#items,#edbox,[data-no],script,style,textarea,noscript');
 const id=(s,o)=>{let a=5381,b=52711;for(const c of s+'|'+o){const n=c.codePointAt(0);a=(a*33^n)>>>0;b=(b*31^n)>>>0}return s+'-'+a.toString(36)+b.toString(36)};
 const val=u=>{const t=T[id(u.s,u.o)];return t?t.v:u.o};
 tr=(s,o)=>{const t=T[id(s,o)];return t&&t.v||o};
 const put=u=>{const v=val(u);if(u.ph)u.n.placeholder=v;else{const x=u.a+v+u.z;if(u.n.nodeValue!==x)u.n.nodeValue=x}};
 const reg=(n,ph)=>{if(O.has(n))return;const e=ph?n:n.parentElement,t=ph?n.placeholder:n.nodeValue;if(skip(ph?e.parentElement:e)||!RE.test(t))return;
  const u={n,ph,s:scope(e),o:t.trim().replace(/[ \t]*\n[ \t]*/g,'\n'),a:ph?'':t.match(/^\s*/)[0],z:ph?'':t.match(/\s*$/)[0]};O.set(n,u);all.add(u);put(u)};
 const walk=r=>{if(r.nodeType===3)return r.parentElement&&reg(r);if(r.nodeType!==1)return;const w=document.createTreeWalker(r,4);while(w.nextNode())reg(w.currentNode);[r,...r.querySelectorAll('[placeholder]')].forEach(e=>e.placeholder&&reg(e,1))};
 const again=()=>{all.forEach(u=>u.n.isConnected?put(u):all.delete(u));mirror();drawWheel();hang();sheet.querySelectorAll('textarea').forEach(fit)};
 const box=document.createElement('div');box.id='edbox';box.hidden=true;box.innerHTML='<textarea rows="3" aria-label="Текст надписи"></textarea><div><button data-ok>Готово</button><button data-back>Вернуть исходный</button></div>';document.body.append(box);const ta=box.firstChild;
 const save=u=>{const k=id(u.s,u.o);clearTimeout(tm[k]);tm[k]=setTimeout(async()=>{stat('Сохраняю…');const t=T[k];try{await(t?rawDb.doc('texts/'+k).set({s:u.s,o:u.o,v:t.v,at:Date.now()}):rawDb.doc('texts/'+k).delete());stat('Сохранено')}catch(e){stat('Не сохранилось');toast('Правка текста не сохранилась.','Повторить',()=>save(u))}},500)};
 const change=v=>{const u=cur;v=v.trim()?v.trim():'';const k=id(u.s,u.o);if(v===u.o)delete T[k];else T[k]={v};all.forEach(x=>x.s===u.s&&x.o===u.o&&put(x));if(u.s==='map')drawWheel();mirror();if(u.s==='tabs')hang();if(u.ph)fit(u.n);box.querySelector('[data-back]').hidden=v===u.o;save(u)};
 const close=()=>{const u=cur;if(u&&!val(u))toast('Надпись убрана.','Вернуть',()=>{cur=u;change(u.o);cur=null});box.hidden=true;document.querySelectorAll('.edon').forEach(e=>e.classList.remove('edon'));cur=null};
 const open=(u,r)=>{close();cur=u;(u.ph?u.n:u.n.parentElement).classList.add('edon');ta.value=val(u);box.hidden=false;ta.rows=Math.min(9,Math.max(2,Math.ceil(ta.value.length/30)));box.querySelector('[data-back]').hidden=val(u)===u.o;
  const w=box.offsetWidth,h=box.offsetHeight;box.style.left=clamp(r.left,10,Math.max(10,innerWidth-w-10))+'px';box.style.top=(r.bottom+12+h<innerHeight?r.bottom+12:Math.max(10,r.top-h-12>10?r.top-h-12:innerHeight-h-10))+'px';ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)};
 const find=e=>{let t=e.target;if(!(t instanceof Element))return;if(t.placeholder&&O.has(t))return O.get(t);
  /* ближайшая к пальцу надпись внутри нажатого элемента или его соседей */
  for(let k=0;t&&k<4&&t!==sheet&&t!==document.body;k++,t=t.parentElement){let best=null,d=30;all.forEach(u=>{if(!t.contains(u.n))return;let R;if(u.ph)R=[u.n.getBoundingClientRect()];else{const g=document.createRange();g.selectNodeContents(u.n);R=[...g.getClientRects()]}
    R.forEach(r=>{const q=Math.hypot(Math.max(r.left-e.clientX,0,e.clientX-r.right),Math.max(r.top-e.clientY,0,e.clientY-r.bottom));if(q<d&&r.width){d=q;best=u}})});if(best)return best}};
 /* двойной щелчок по надписи открывает окошко; заполненные поля не трогаем, там он выделяет слово */
 addEventListener('dblclick',e=>{if(!live||e.target.closest?.('#edbox,#items,.en circle')||e.target.value)return;const u=find(e);if(!u)return;e.preventDefault();e.stopPropagation();let r;if(u.ph)r=u.n.getBoundingClientRect();else{const g=document.createRange();g.selectNodeContents(u.n);r=g.getBoundingClientRect()}open(u,r)},true);
 addEventListener('pointerdown',e=>{if(cur&&!e.target.closest?.('#edbox'))close()},true);
 ta.oninput=()=>change(ta.value);ta.onkeydown=e=>{if(e.key==='Escape'||(e.key==='Enter'&&!e.shiftKey)){e.preventDefault();close()}e.stopPropagation()};
 box.onclick=e=>{if(e.target.closest('[data-ok]'))close();else if(e.target.closest('[data-back]')){ta.value=cur.o;change(cur.o);ta.focus()}};
 addEventListener('scroll',()=>{if(cur&&document.activeElement!==ta)close()},{passive:true});
 rawDb.collection('texts').onSnapshot(q=>{q.docChanges().forEach(c=>{const v=c.doc.data();if(c.type==='removed')delete T[c.doc.id];else if(v&&typeof v.v==='string'&&!(cur&&id(cur.s,cur.o)===c.doc.id))T[c.doc.id]={v:v.v}});
  if(!live){live=true;walk(document.body);new MutationObserver(M=>M.forEach(m=>m.addedNodes.forEach(n=>n.isConnected&&walk(n)))).observe(document.body,{childList:true,subtree:true})}again()},()=>box.remove())};
/* запуск */
drawPack();build();spy();document.fonts?.ready.then(()=>fill());
(async()=>{let got={};const at={},pat={},C=['ans','items','pack','pics'];
 const slow=setTimeout(()=>{if(!ready)stat('Записи грузятся дольше обычного…')},10000);
 const start=()=>{if(ready||C.some(c=>!got[c]))return;ready=true;clearTimeout(slow);let old={};try{old=JSON.parse(localStorage.getItem(PK)||'{}')||{}}catch(e){}
  Object.entries(old).forEach(([p,v])=>{const[c,k]=p.split('/');if(!k||p in dirty)return;if(c==='ans'&&v&&!((at[k]||0)>v.at)){A[k]=v.v;dirty[p]=v}else if(c==='items'){if(v)I[k]=v;else delete I[k];dirty[p]=v}else if(c==='pack'&&v){packs[k]=v.src;dirty[p]=v}});
  /* картинки, которые больше нигде не стоят, убираем через сутки */
  const used=new Set([...Object.values(A),...Object.values(I).map(o=>o&&o.src),...Object.values(packs)]);Object.keys(P).forEach(k=>{if(!used.has(k)&&pat[k]<Date.now()-864e5){delete P[k];write('pics/'+k,null)}});
  stat('Сохранено');Object.keys(dirty).forEach(p=>push(p));fill();drawItems();drawPack();where()};
 const off=()=>{db=null;mode='off';ready=true;clearTimeout(slow);stat('Не сохраняется');fill();where();toast('Хранилище недоступно: новые записи могут пропасть. Обнови страницу или открой её в другом браузере.')};
 try{db=await openDb()}catch(e){return off()}
 try{editor()}catch(e){}
 const sub=(c,f)=>db.collection(c).onSnapshot(q=>{q.docChanges().forEach(ch=>{if((c+'/'+ch.doc.id)in dirty)return;f(ch.doc.id,ch.type==='removed'?null:ch.doc.data())});if(!q.metadata.fromCache){got[c]=1;start()}if(c==='ans')fill();else if(c==='items'){if(!drag)drawItems()}else if(c==='pack')drawPack();else{fill();if(!drag)drawItems();drawPack()}},off);
 sub('pics',(k,v)=>{if(v&&okPic(v.v)){P[k]=v.v;pat[k]=+v.at||0}else delete P[k]});
 sub('ans',(k,v)=>{if(v){A[k]=v.v;at[k]=+v.at||0}else delete A[k]});
 sub('items',(k,v)=>{if(v)I[k]=v;else delete I[k]});sub('pack',(k,v)=>{if(v)packs[k]=v.src;else delete packs[k]});
})();
}
