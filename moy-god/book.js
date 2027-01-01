/* Книжечка: собирает заполненное в постраничный PDF формата А5 прямо в браузере.
   Каждая страница рисуется на холсте и кладётся в PDF картинкой, поэтому файл везде выглядит одинаково.
   Незаполненные вопросы и разделы пропускаются. */
const makeBook=async({get,P,I,src,sheet,secOf,wv,step,data})=>{
const W=1240,H=1759,M=104,B=H-128,CW=W-2*M,INK='#2c2628';
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d',{alpha:false});
const F=(z,big)=>`${z}px ${big?'Soledago, Georgia, serif':'Bistra, "Helvetica Neue", Arial, sans-serif'}`;
await Promise.all([document.fonts.load(F(40),'Год'),document.fonts.load(F(40,1),'Год')]).catch(()=>{});
/* картинки */
const IM={},img=u=>IM[u]??=new Promise(ok=>{if(!u)return ok(null);const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u});
const cssUrl=s=>/url\(\s*["']?(.*?)["']?\s*\)/.exec(s||'')?.[1]||'';
const PAPER={};for(const c of['white','red','pink','green','teal','cream','yellow','black']){const e=document.createElement('i');e.className='c-'+c;e.hidden=true;sheet.append(e);PAPER[c]=await img(cssUrl(getComputedStyle(e).getPropertyValue('--p')));e.remove()}
/* страницы */
const out=[],links=[];let bg=C.cream,y=0,no=0,open=false,plain=false,tail=null;
const close=async()=>{if(!open)return;open=false;if(!plain&&tail&&H-y>620)await tail();if(!plain){x.fillStyle=INK;x.font=F(30);x.textAlign='center';x.fillText(String(no),W/2,H-58);x.textAlign='left'}
 out.push(await new Promise((ok,er)=>cv.toBlob(b=>b?ok(b):er(new Error('canvas')),'image/jpeg',.86)));step(out.length);await new Promise(r=>setTimeout(r))};
const page=async(c=bg,full=false)=>{await close();no++;bg=c;plain=full;open=true;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.fillStyle=c;x.fillRect(0,0,W,H);x.fillStyle=INK;x.textAlign='left';x.textBaseline='alphabetic';y=116};
/* текст */
const wrap=(t,w,f)=>{x.font=f;const L=[];for(const p of String(t).replace(/\r/g,'').replace(/\t/g,' ').trimEnd().split('\n')){let l='';for(let q of p.split(/ +/)){const n=l?l+' '+q:q;if(x.measureText(n).width<=w){l=n;continue}
   if(l)L.push(l);while(x.measureText(q).width>w){const g=[...q];let k=1;while(k<g.length&&x.measureText(g.slice(0,k+1).join('')).width<=w)k++;L.push(g.slice(0,k).join(''));q=g.slice(k).join('')}l=q}L.push(l)}return L};
const lines=(L,X,Y,f,lh,c=INK,rule=0,al='left')=>{x.font=f;L.forEach((l,i)=>{if(rule){x.fillStyle=c;x.globalAlpha=.28;x.fillRect(X,Y+i*lh+lh*.98,rule,2);x.globalAlpha=1}x.fillStyle=c;x.textAlign=al;x.fillText(l,X,Y+i*lh+lh*.76)});x.textAlign='left'};
const paper=(c,X,Y,w,h)=>{const p=PAPER[c]||PAPER.white;if(!p){x.fillStyle=C[c]||'#fff';return x.fillRect(X,Y,w,h)}
 const s=62,d=48,n=p.naturalWidth,a=[0,s,n-s,n],u=[X-8,X-8+d,X+w+8-d,X+w+8],v=[Y-8,Y-8+d,Y+h+8-d,Y+h+8];x.save();x.shadowColor='#0003';x.shadowBlur=9;x.shadowOffsetY=5;
 /* тень рисуем один раз под целым листом */
 x.fillStyle=C[c]||'#fff';x.fillRect(X+8,Y+8,w-16,h-16);x.restore();
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)x.drawImage(p,a[i],a[j],a[i+1]-a[i],a[j+1]-a[j],u[i],v[j],u[i+1]-u[i]+.6,v[j+1]-v[j]+.6)};
/* рисунки со страницы: фигуры, звёзды, глаза, карта жизни, график */
const svg=async(e,X,Y,w,h,rot=0)=>{const[vx,vy,vw,vh]=e.getAttribute('viewBox').split(/[ ,]+/).map(Number),k=Math.min(w/vw,h/vh);x.save();x.translate(X+w/2,Y+h/2);x.rotate(rot*Math.PI/180);x.scale(k,k);x.translate(-vx-vw/2,-vy-vh/2);
 for(const n of e.children){const g=a=>n.getAttribute(a),v=a=>+g(a)||0;if(g('stroke-dasharray')&&n.tagName==='circle')continue;x.save();
  for(const[,f,a]of(g('transform')||'').matchAll(/(\w+)\(([^)]*)\)/g)){const q=a.split(/[ ,]+/).map(Number);f==='translate'?x.translate(q[0],q[1]||0):f==='rotate'?x.rotate(q[0]*Math.PI/180):f==='scale'&&x.scale(q[0],q[1]??q[0])}
  let p=null;if(n.tagName==='path')p=new Path2D(g('d'));else if(n.tagName==='circle'){p=new Path2D;p.arc(v('cx'),v('cy'),v('r'),0,7)}else if(n.tagName==='line')p=new Path2D(`M${g('x1')} ${g('y1')}L${g('x2')} ${g('y2')}`);
  else if(/^poly/.test(n.tagName))p=new Path2D('M'+g('points').trim().split(/\s+/).join('L')+(n.tagName==='polygon'?'Z':''));
  if(p){const f=g('fill'),s=g('stroke');if(f!=='none'&&n.tagName!=='line'){x.fillStyle=f||'#000';x.fill(p)}if(s&&s!=='none'){x.strokeStyle=s;x.lineWidth=+g('stroke-width')||1;x.lineJoin=x.lineCap='round';x.stroke(p)}}
  else if(n.tagName==='image'){const i=await img(g('href'));if(i)x.drawImage(i,v('x'),v('y'),v('width'),v('height'))}
  else if(n.tagName==='text'){x.font=F(+g('font-size')||24);x.fillStyle=INK;x.textAlign={middle:'center',end:'right'}[g('text-anchor')]||'left';let Y=v('y');const T=[...n.querySelectorAll('tspan')];(T.length?T:[n]).forEach(t=>{Y+=+t.getAttribute('dy')||0;x.fillText(t.textContent,v('x'),Y)})}
  x.restore()}x.restore();x.textAlign='left'};
const cover=(i,X,Y,w,h)=>{const k=Math.max(w/i.naturalWidth,h/i.naturalHeight),a=w/k,b=h/k;x.drawImage(i,(i.naturalWidth-a)/2,(i.naturalHeight-b)/2,a,b,X,Y,w,h)};
const need=async h=>{if(y+h>B&&y>130)await page()};
/* блоки */
const TF=F(48),LH=62,LF=F(37),LL=45;
const labels=(b,w)=>[...(b.t?wrap(b.t,w,LF):[]),...(b.h?wrap(b.h,w,LF):[])];
const flow=async(b,card)=>{const px=card?52:0,py=card?46:0,w=CW-2*px;let hd=labels(b,w),L=wrap(b.v,w,b.big?F(76,1):TF);const lh=b.big?84:LH;
 /* лист, который целиком влезает на новую страницу, не разрываем */
 if(card){const h=hd.length*LL+12+L.length*lh+2*py;if(y+h>B&&h<B-120)await page()}
 while(L.length){const top=hd.length*LL+(hd.length?12:0);await need(top+Math.min(3,L.length)*lh+2*py);let n=Math.max(1,Math.floor((B-y-top-2*py)/lh));if(L.length-n===1&&n>3)n--;const S=L.splice(0,n),h=top+S.length*lh+2*py;
  if(card)paper(b.c,M,y,CW,h);const c=card&&b.c==='black'?'#fff':INK;x.globalAlpha=.72;lines(hd,M+px,y+py,LF,LL,c);x.globalAlpha=1;lines(S,M+px,y+py+top,b.big?F(76,1):TF,lh,c,card?0:w);y+=h+(card?40:50);hd=[];if(L.length)await page()}};
const half=(CW-36)/2,small=b=>wrap(b.v,half-88,TF).length<=11,pairH=(a,b)=>Math.max(...[a,b].map(q=>labels(q,half-88).length*LL+12+wrap(q.v,half-88,TF).length*LH))+88;
const pair=async(a,b)=>{const D=[a,b].map(q=>({q,hd:labels(q,half-88),L:wrap(q.v,half-88,TF)})),h=Math.max(...D.map(d=>d.hd.length*LL+12+d.L.length*LH))+88;await need(h);
 D.forEach((d,i)=>{const X=M+i*(half+36),c=d.q.c==='black'?'#fff':INK;paper(d.q.c,X,y,half,h);x.globalAlpha=.72;lines(d.hd,X+44,y+42,LF,LL,c);x.globalAlpha=1;lines(d.L,X+44,y+42+d.hd.length*LL+(d.hd.length?12:0),TF,LH,c)});y+=h+40};
const photos=async L=>{for(let i=0;i<L.length;){const n=L.length-i===4?2:Math.min(3,L.length-i),R=L.slice(i,i+n);i+=n;const w=[600,474,318][n-1],D=[];for(const p of R){const m=await img(p.u);if(!m)continue;const r=p.free?Math.min(1.35,Math.max(.62,m.naturalHeight/m.naturalWidth)):.95;D.push({p,m,ih:(w-44)*r,L:p.cap?wrap(p.cap,w-50,F(n>2?30:36)):[]})}
  if(!D.length)continue;const lh=n>2?38:44,hh=d=>d.ih+44+(d.p.nf?0:Math.max(40,d.L.length*lh+14)),h=Math.max(...D.map(hh))+36,gap=36;await need(h);let X=(W-D.length*w-(D.length-1)*gap)/2;
  D.forEach((d,k)=>{x.save();x.translate(X+w/2,y+10+hh(d)/2);x.rotate([-2.2,1.6,-1.2][k%3]*Math.PI/180);x.translate(-w/2,-hh(d)/2);if(!d.p.nf){x.shadowColor='#0005';x.shadowBlur=14;x.shadowOffsetY=6;x.fillStyle='#fff';x.fillRect(0,0,w,hh(d));x.shadowColor='transparent'}cover(d.m,22,22,w-44,d.ih);lines(d.L,w/2,d.ih+30,F(n>2?30:36),lh,INK,0,'center');x.restore();X+=w+gap});y+=h+34}};
const chipsB=async b=>{await need(150);x.globalAlpha=.72;lines([b.t],M,y,LF,LL);x.globalAlpha=1;y+=LL+16;let X=M;x.font=TF;for(const v of b.v){const w=Math.min(CW,x.measureText(v).width+56);if(X+w>W-M&&X>M){X=M;y+=88;await need(90)}x.fillStyle=INK;x.beginPath();x.rect(X,y,w,72);x.fill();x.fillStyle='#fff';x.font=TF;x.fillText(v,X+28,y+49);X+=w+16}y+=72+50};
const table=async b=>{const n=b.heads.length,cw=(CW-(n-1)*20)/n,rows=b.rows.map(r=>r.map(c=>wrap(c,cw-48,F(36)))),hd=b.heads.map(h=>wrap(h,cw-48,F(30)));
 /* слишком длинную таблицу печатаем обычными ответами */
 if(rows.some(r=>Math.max(...r.map(c=>c.length))*48>1100)){for(const r of b.rows)for(let i=0;i<n;i++)if(r[i])await flow({t:b.heads[i],v:r[i]});return}
 const head=()=>{hd.forEach((h,i)=>{x.globalAlpha=.72;lines(h,M+24+i*(cw+20),y,F(30),36);x.globalAlpha=1});y+=Math.max(...hd.map(h=>h.length))*36+10};let first=true;
 for(const r of rows){const h=Math.max(...r.map(c=>c.length))*48+44;if(first||y+h>B){await need(h+90);if(!first&&y>130)await page();head();first=false}r.forEach((c,i)=>{const X=M+i*(cw+20);x.fillStyle='#fff';x.fillRect(X,y,cw,h);lines(c,X+24,y+18,F(36),48)});y+=h+14}y+=40};
const wishes=async L=>{const heart=new Path2D('M15 25C5 18 2 13 2 9a6.5 6.5 0 0 1 13-2 6.5 6.5 0 0 1 13 2c0 4-3 9-13 16z');for(const b of L){const T=wrap(b.v,CW-150,TF),h=T.length*LH+16;await need(h);lines([String(b.n)],M,y,F(46,1),LH);lines(T,M+76,y,TF,LH);if(b.on){x.save();x.translate(W-M-52,y+8);x.scale(1.6,1.6);x.fillStyle=C.red;x.fill(heart);x.strokeStyle=INK;x.lineWidth=1.6;x.stroke(heart);x.restore()}x.globalAlpha=.25;x.fillStyle=INK;x.fillRect(M,y+h-6,CW,2);x.globalAlpha=1;y+=h}y+=40};
const drawing=async(e,w,h)=>{await need(h+20);await svg(e,(W-w)/2,y,w,h);y+=h+50};
const stick=async L=>{/* наклейки ложатся рядом под ближайшим ответом, чтобы не закрывать текст */
 const D=[];for(const o of L){const m=await img(src(o));if(!m)continue;const k=Math.min(230,Math.max(120,o.w*W*.95))/Math.max(m.naturalWidth,m.naturalHeight);D.push({o,m,w:m.naturalWidth*k,h:m.naturalHeight*k})}
 while(D.length){let w=0,n=0;while(n<D.length&&(!n||w+D[n].w+24<=CW))w+=D[n++].w+24;const R=D.splice(0,n).sort((a,b)=>a.o.x-b.o.x),h=Math.max(...R.map(r=>r.h));y-=y>200?18:0;await need(h);let rest=w,X=M;for(const r of R){X=Math.max(X,Math.min(r.o.x*W-r.w/2,W-M-rest+24));x.save();x.translate(X+r.w/2,y+h/2);x.rotate(r.o.r*Math.PI/180);x.drawImage(r.m,-r.w/2,-r.h/2,r.w,r.h);x.restore();X+=r.w+24;rest-=r.w+24}y+=h+34}};
/* что заполнено в разделе */
const has=k=>get(k).trim(),lab=e=>{if(!e)return['',''];const s=e.querySelector('small'),c=e.cloneNode(true);c.querySelector('small')?.remove();return[c.textContent.trim(),s?s.textContent.trim():'']};
const pic=(e,cap)=>{const id=get(e.dataset.ph);return P[id]?{u:P[id],cap:cap??has(e.dataset.ph+'c')}:null};
const collect=sec=>{const L=[];const put=(e,b)=>L.push({e,s:[],...b});
 const visit=e=>{if(e.matches('.lead,h1,.keep,button'))return;
  if(e.matches('.vw')){const S=[...e.querySelectorAll('.vs [data-ph]')].map(q=>pic(q,'')).filter(Boolean),t=has('story-common');if(S.length)put(e,{k:'photos',L:S});if(t)put(e,{k:'q',t:'Аннотация',v:t});return}
  if(e.matches('.slots')){const S=[...e.querySelectorAll('[data-ph]')].map(q=>pic(q)).filter(Boolean);if(S.length)put(e,{k:'photos',L:S});return}
  if(e.matches('.tb')){const n=e.querySelectorAll('.h').length,c=[...e.children],rows=[];let own=false;for(let i=n;i<c.length;i+=n){const r=c.slice(i,i+n),f=r.map(q=>q.querySelector('[data-k]'));if(f.some(q=>q&&has(q.dataset.k))){rows.push(r.map((q,j)=>f[j]?has(f[j].dataset.k):q.textContent.trim()))}}if(rows.length)put(e,{k:'tb',heads:c.slice(0,n).map(q=>q.textContent.trim()),rows});return}
  if(e.matches('[data-chips]')){const v=get(e.dataset.chips).split('|').filter(Boolean);if(v.length)put(e,{k:'chips',t:e.parentNode.querySelector('.lab').textContent,v});return}
  if(e.matches('[data-wheel]')){if([0,1,2,3,4,5,6,7].some(i=>wv(i,0)))put(e,{k:'svg',svg:e.querySelector('svg'),w:CW,h:CW*262/380});return}
  if(e.matches('[data-energy]')){if([...Array(12).keys()].some(i=>get('energy-m-'+i)!==''))put(e,{k:'svg',svg:e.querySelector('svg'),w:CW,h:CW*290/700});return}
  if(e.matches('[data-wish]')){const S=[...Array(30).keys()].map(i=>({n:i+1,v:has('wish-'+i),on:get(`wish-${i}h`)==='1'})).filter(q=>q.v);if(S.length)put(e,{k:'wish',L:S});return}
  /* карточка из нескольких полей, например «Мои победы»: печатаем все заполненные */
  if(e.matches('.card')&&e.querySelectorAll('[data-k]').length>1){const S=[...e.querySelectorAll('.f')].map(f=>({t:f.querySelector('label').textContent.trim(),v:has(f.querySelector('[data-k]').dataset.k)})).filter(q=>q.v);
   if(S.length)put(e,{k:'card',t:S[0].t,v:S[0].v+S.slice(1).map(q=>`\n${q.t}: ${q.v}`).join(''),c:(/\bc-(\w+)/.exec(e.className)||[])[1]||'white'});return}
  if(e.matches('.card,.note,.q')){const f=e.querySelector('[data-k]'),v=f&&has(f.dataset.k);if(v){const[t,h]=lab(e.querySelector('label'));put(e,{k:e.matches('.card')?'card':e.matches('.note')?'note':'q',t,h:h||(e.matches('.card')?lab(e)[1]:''),v,c:(/\bc-(\w+)/.exec(e.className)||[])[1]||'white'})}return}
  if(e.firstElementChild?.matches('.lab')&&!e.querySelector('[data-chips]')){const w=[...e.querySelectorAll('.row>input')].map(q=>has(q.dataset.k)).filter(Boolean),t=e.firstElementChild.textContent;if(w.length)return put(e,{k:'note',t,v:w.join(', '),c:'white'});const n=L.length;[...e.children].slice(1).forEach(visit);if(L.length>n)L[n].head=t;return}
  [...e.children].forEach(visit)};
 visit(sec.querySelector('.in'));return L};
/* наклейки и свободные фото раздела: каждая к ближайшему заполненному ответу */
const own=id=>Object.values(I).filter(o=>o&&o.p===id&&src(o)).map(o=>({...o,x:Math.min(1,Math.max(0,+o.x||0)),y:+o.y||0,w:+o.w||.2,r:+o.r||0})).sort((a,b)=>a.y-b.y);
const attach=(sec,L,S)=>{const r=sec.getBoundingClientRect(),top=[],ph=[];for(const o of S){const X=o.x*r.width,Y=o.y*r.width;let best=null,d=Math.max(0,Y-(sec.querySelector('h1').getBoundingClientRect().bottom-r.top));
  if(L.length&&d>0)for(const b of L){const q=b.e.getBoundingClientRect(),n=Math.hypot(Math.max(q.left-r.left-X,0,X-q.right+r.left),Math.max(q.top-r.top-Y,0,Y-q.bottom+r.top));if(n<d){d=n;best=b}}
  if(o.t==='p')ph.push({u:src(o),cap:o.nf?'':(o.cap||'').trim(),nf:o.nf,free:1});else(best?best.s:top).push(o)}return{top,ph}};
const freeOn=async(id,sec)=>{const r=sec.getBoundingClientRect();for(const o of own(id)){const m=await img(src(o));if(!m)continue;const w=Math.min(420,Math.max(130,o.w*W)),h=w*m.naturalHeight/m.naturalWidth;x.save();x.translate(o.x*W,Math.min(1,o.y*r.width/r.height)*H);x.rotate(o.r*Math.PI/180);if(o.t==='p'&&!o.nf){x.fillStyle='#fff';x.shadowColor='#0005';x.shadowBlur=14;x.fillRect(-w/2-16,-h/2-16,w+32,h+60);x.shadowColor='transparent'}x.drawImage(m,-w/2,-h/2,w,h);x.restore()}};
/* обложка */
const arrow=(X,Y,k)=>{x.save();x.translate(X,Y);x.scale(k,k);x.strokeStyle=INK;x.lineWidth=13;x.lineCap=x.lineJoin='round';x.stroke(new Path2D('M6 40C36 30 66 32 104 34M78 8C88 20 98 28 112 34 98 42 86 52 80 64'));x.restore()};
const fitFont=(t,w,z,big)=>{do x.font=F(z,big);while(x.measureText(t).width>w&&(z-=2)>16);return z};
const front=async()=>{const sec=secOf('cover');await page(C.cream,true);await svg(sec.querySelector('.big'),-420,-90,2000,1240);x.fillStyle=INK;x.font=F(330,1);x.fillText('2026',M-10,350);arrow(M,440,2.1);x.font=F(330,1);x.fillText('2027',M+290,620);
 const cw=640,ch=850,cx=W/2-cw/2+60,cy=780;x.save();x.translate(cx+cw/2,cy+ch/2);x.rotate(.035);x.translate(-cw/2,-ch/2);x.shadowColor='#0004';x.shadowBlur=26;x.shadowOffsetY=10;x.fillStyle='#fbfaf3';x.fillRect(0,0,cw,ch);x.shadowColor='transparent';x.fillStyle=INK;
 const T=(has('me-title')||sec.querySelector('[data-k=me-title]').placeholder).split('\n').slice(0,2);let Y=40;T.forEach(t=>{const z=fitFont(t,cw-90,82,1);x.fillText(t,45,Y+z*.78);Y+=z*.95});x.fillRect(45,Y+8,cw-90,3);x.font=F(24);x.fillText('ЛИЧНЫЙ ВОРКБУК',45,Y+42);x.textAlign='right';x.fillText('2026 → 2027'.replace('→','–'),cw-45,Y+42);x.textAlign='left';Y+=68;
 const F3=[['me-name','ИМЯ'],['me-who','КТО Я'],['me-mood','ОТТЕНОК']].filter(q=>has(q[0])),ph=pic(sec.querySelector('[data-ph=me-ph]'),''),ih=ch-Y-40-F3.length*68,m=ph&&await img(ph.u);if(m)cover(m,45,Y,cw-90,ih);else{x.fillStyle=C.pink;x.fillRect(45,Y,cw-90,ih);const s=sec.querySelector('.bp svg')||null;if(s)await svg(s,95,Y+20,cw-190,ih-40)}Y+=ih+10;
 F3.forEach(([k,l])=>{x.fillStyle=INK;x.font=F(22);x.fillText(l,45,Y+48);const z=fitFont(has(k),cw-250,40);x.fillText(has(k),190,Y+49);x.globalAlpha=.4;x.fillRect(190,Y+60,cw-235,2);x.globalAlpha=1;Y+=68});x.restore();await freeOn('cover',sec)};
const hello=async()=>{const sec=secOf('hello');tail=null;await page(C.yellow,true);await svg(sec.querySelector('.big'),-560,-60,2100,1302);x.fillStyle=INK;fitFont('Привет,',CW,250,1);x.fillText('Привет,',M-6,1330);x.fillText('2027',M-6,1560);await freeOn('hello',sec)};
/* фильм года: лицо кассеты */
const arc=(t,cx,cy,r,max,c,dx=0,dy=0)=>{let z=max;x.font=F(z,1);const w=x.measureText(t).width;z=Math.min(z,z*r*1.86/w);x.font=F(z,1);x.fillStyle=c;const G=[...t],tw=x.measureText(t).width;let done='';x.textAlign='center';G.forEach(g=>{const a0=x.measureText(done).width;done+=g;const a=((a0+x.measureText(done).width)/2-tw/2)/r;x.save();x.translate(cx+dx+r*Math.sin(a),cy+dy-r*Math.cos(a));x.rotate(a);x.fillText(g,0,0);x.restore()});x.textAlign='left'};
const film=async sec=>{const t=has('story-film').replace(/\s+/g,' '),ph=pic(sec.querySelector('[data-ph=story-ph]'),''),v=k=>has('story-'+k);if(!t&&!ph&&!v('star')&&!v('genre')&&!v('tag')&&!v('cast'))return;
 await close();tail=null;await page(C.red,true);const cx=W/2,cy=850,k=2.05,R=192*k;if(v('star')){fitFont(v('star'),CW,64,1);x.textAlign='center';x.fillText(v('star'),cx,136);x.font=F(36);x.fillText('в фильме',cx,190);x.textAlign='left'}
 const m=ph&&await img(ph.u);x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle=C.green;x.fill();x.clip();if(m)cover(m,cx-R,cy-R,2*R,2*R);else await svg(sec.querySelector('.big1 svg')||secOf('hello').querySelector('.big'),cx-R*.6,cy-R*.6,R*1.2,R*1.2);x.restore();x.lineWidth=8;x.strokeStyle='#f7eede';x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();
 if(t){let L=[t];if(t.length>13&&t.includes(' ')){let b=null;[...t].forEach((c,i)=>{if(c===' '&&(b===null||Math.abs(i-t.length/2)<Math.abs(b-t.length/2)))b=i});L=[t.slice(0,b),t.slice(b+1)]}L.forEach((l,i)=>{const r=(L.length>1?(i?210:264):212)*k,z=L.length>1?112:186;arc(l,cx,cy,r,z,INK,8,10);arc(l,cx,cy,r,z,C.yellow)})}
 let Y=cy+R+50;x.textAlign='center';if(v('genre')){fitFont(v('genre'),CW-60,46);const w=x.measureText(v('genre')).width+70;x.fillStyle=C.yellow;x.fillRect(cx-w/2,Y-26,w,72);x.fillStyle=INK;x.fillText(v('genre').replace(/\n/g,' '),cx,Y+26);Y+=92}
 x.fillStyle=INK;if(v('tag')){const L=wrap(v('tag'),CW,F(54,1));lines(L,cx,Y,F(54,1),62,INK,0,'center');Y+=L.length*62+26}if(v('cast')){let z=38,L;do L=wrap(v('cast'),CW,F(z));while(L.length*z*1.25>B-Y-20&&(z-=2)>16);lines(['В ролях'],cx,Y,F(30),40,INK,0,'center');lines(L,cx,Y+44,F(z),z*1.25,INK,0,'center')}
 x.textAlign='left';const w=await img(cssUrl(getComputedStyle(sec.querySelector('.vl'),'::after').backgroundImage));if(w)x.drawImage(w,0,0,W,H)};
/* разделы */
const TITLES={start:'Разговор с собой'};
/* внизу полупустой страницы остаётся фигура из другого раздела того же цвета */
const ARTS={};PAGES.forEach(p=>{const e=secOf(p.id).querySelector('.art');if(e)(ARTS[p.c]??=[]).push(e)});let td=0;
const J=PAGES.filter(p=>!['cover','hello','book'].includes(p.id)).map(p=>{const sec=secOf(p.id),L=collect(sec),S=own(p.id);return{p,sec,L,S,film:p.id==='story'&&['film','ph','star','genre','tag','cast'].some(k=>has('story-'+k))}}).filter(j=>j.L.length||j.S.length||j.film);
const face=['me-name','me-who','me-mood','me-title','me-ph'].some(has);if(!J.length&&!face&&!own('cover').length&&!own('hello').length)return null;
await front();let met=false;
for(const j of J){if(j.p.y===27&&!met){met=true;await close();await hello()}if(j.film)await film(j.sec);if(!j.L.length&&!j.S.length)continue;await close();
 const art=j.sec.querySelector('.art');await page(C[j.p.c]);tail=async()=>{const A=ARTS[j.p.c].filter(e=>e!==art),z=Math.min(520,H-y-190);if(A.length)await svg(A[(td++*3+1)%A.length],td%2?W-z-40:40,H-z-110,z,z,td%2?6:-8)};if(art)await svg(art,W-430,-46,420,420,PAGES.indexOf(j.p)%2?7:-7);
 const T=wrap(TITLES[j.p.id]||j.sec.querySelector('h1').textContent,CW-300,F(124,1));lines(T,M-4,96,F(124,1),114);y=Math.max(96+T.length*114+64,360);
 const{top,ph}=attach(j.sec,j.L,j.S);await stick(top);
 for(let i=0;i<j.L.length;i++){const b=j.L[i],n=j.L[i+1];if(b.head){await need(86+(n&&small(b)&&small(n)?pairH(b,n):330));lines(wrap(b.head,CW,F(62,1)).slice(0,2),M,y,F(62,1),66);y+=86}
  let s=b.s;if(b.k==='card'&&small(b)&&n&&n.k==='card'&&!n.head&&small(n)){await pair(b,n);s=[...s,...n.s];i++}else if(b.k==='card')await flow(b,true);else if(b.k==='note')await flow({...b,big:b.v.length<60},true);else if(b.k==='q')await flow(b);else if(b.k==='photos')await photos(b.L);else if(b.k==='tb')await table(b);else if(b.k==='chips')await chipsB(b);else if(b.k==='wish')await wishes(b.L);else if(b.k==='svg')await drawing(b.svg,b.w,b.h);
  await stick(s)}
 await photos(ph)}
await close();tail=null;
/* последняя страница */
await page(C.pink,true);await svg(secOf('cover').querySelector('.big'),-300,150,1840,1140);x.textAlign='center';x.fillStyle=INK;x.font=F(130,1);x.fillText('Конец',W/2,1240);x.font=F(44);x.fillText('и начало',W/2,1310);x.textAlign='left';await close();
/* PDF: одна картинка на страницу */
const pw=419.53,ph=595.28,k=pw/W,n=out.length,parts=[],off=[];let len=0;const enc=new TextEncoder,add=d=>{if(typeof d==='string')d=enc.encode(d);parts.push(d);len+=d.size??d.length},obj=(i,s)=>{off[i]=len;add(`${i} 0 obj\n${s}\nendobj\n`)};
const hex=s=>'<FEFF'+[...s].map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('').toUpperCase()+'>';
add('%PDF-1.4\n');add(new Uint8Array([37,226,227,207,211,10]));const N=5+n*3;obj(1,`<</Type/Catalog/Pages 2 0 R/PageLayout/SinglePage/WB27Data ${N-1} 0 R>>`);obj(2,`<</Type/Pages/Count ${n}/Kids[${out.map((_,i)=>4+i*3+' 0 R').join(' ')}]>>`);obj(3,`<</Title ${hex('Мой 2026 – 2027')}>>`);
out.forEach((b,i)=>{const o=4+i*3,q=links.filter(l=>l[0]===i).map(([,X,Y,w,h,u])=>`<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${[X*k,ph-(Y+h)*k,(X+w)*k,ph-Y*k].map(v=>v.toFixed(1)).join(' ')}]/A<</S/URI/URI(${u})>>>>`).join('');
 obj(o,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</I ${o+2} 0 R>>>>/Contents ${o+1} 0 R${q?`/Annots[${q}]`:''}>>`);const c=`q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`;obj(o+1,`<</Length ${c.length}>>\nstream\n${c}\nendstream`);
 off[o+2]=len;add(`${o+2} 0 obj\n<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.size}>>\nstream\n`);add(b);add('\nendstream\nendobj\n')});
/* сами записи лежат внутри PDF, из них воркбук можно восстановить */
const raw=enc.encode(data),mark=enc.encode(`WB27DATA:${raw.length}\n`);off[N-1]=len;add(`${N-1} 0 obj\n<</Length ${raw.length+mark.length}>>\nstream\n`);add(mark);add(raw);add('\nendstream\nendobj\n');
const xr=len;add(`xref\n0 ${N}\n0000000000 65535 f \n`+Array.from({length:N-1},(_,i)=>String(off[i+1]).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${N}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${xr}\n%%EOF`);
cv.width=cv.height=1;return{blob:new Blob(parts,{type:'application/pdf'}),pages:out}};
