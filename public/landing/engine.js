(async()=>{
'use strict';
const $=s=>document.querySelector(s);
const stage=$('#stage'),scroller=$('#scroller'),cv=$('#film'),g=cv.getContext('2d');
const world=$('#world'),paper=$('#paper'),th=$('#th'),thg=th.getContext('2d'),bg2=$('#bg2'),vig=$('#vig'),spWrap=$('#sprites'),lab=$('#lab');
const fshadow=$('#fshadow'),copiesEl=$('#copies'),platesEl=$('#plates'),thumbsEl=$('#thumbs'),glowEl=$('#glow'),brushEl=$('#brush'),gB=brushEl.getContext('2d');
const t1=$('#t1'),t2=$('#t2'),dots=[...document.querySelectorAll('#dots div')],barI=$('#bar i'),hint=$('#hint'),pshadow=$('#pshadow'),t3=$('#t3'),vid=$('#vid'),vg=vid.getContext('2d'),bgE=$('#bgE'),hshadow=$('#hshadow'),hero=$('#hero');
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
function smoothDamp(cur,tgt,vel,st,dt){const om=2/st,x=om*dt,ex=1/(1+x+.48*x*x+.235*x*x*x),ch=cur-tgt,tmp=(vel+om*ch)*dt;return[tgt+(ch+tmp)*ex,(vel-om*tmp)*ex]}
const lin=(x,a,b)=>clamp((x-a)/(b-a)), sm=(x,a,b)=>{const t=lin(x,a,b);return t*t*(3-2*t)}, bez2=(a,b,c,t)=>(1-t)*(1-t)*a+2*(1-t)*t*b+t*t*c;
function spring(t,z,w){if(t<=0)return 0;if(t>=1)return 1;const wd=w*Math.sqrt(1-z*z),sg=z*w,v=1-Math.exp(-sg*t)*(Math.cos(wd*t)+(sg/wd)*Math.sin(wd*t));return lerp(v,1,sm(t,.82,1))}
const eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, eout=t=>1-Math.pow(1-t,3), sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const BLOB=window.__blob||(u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob()}));   // images déjà préchargées par la page si possible

/* ---- déroulé (en vh de scroll) ---- */
const N=185, UF=430;                       // fin de la section 1 : film image 185
const NT=190;                               // clip du fil sur blanc : 190 images ; 2,2 vh de scroll par image au départ, puis le fil ralentit doucement jusqu'à l'assiette (U=SH1)
const SH0=880,SH1=1060;                     // le blanc se rétrécit en assiette, lentement (180 vh) avec une courbe sinusoïdale douce
const TA=1/2.2, TD=SH1-UF, TB=(TA*TD-189)/(TD*TD);   // le fil ralentit doucement jusqu'à la fin du rétrécissement
const shE=t=>.5-.5*Math.cos(Math.PI*t);
const UP0=430,UP1=505;                      // feuille blanche : monte derrière le fil
const US2=505;                              // section 2 « active » (minuteur de 2 s)
const LU0=610,LST=26,LDUR=40;               // textes : début, décalage, durée d'entrée
const LO0=790,LOST=12,LODUR=44;             // textes : début de sortie
const PCX=648,PCY=626,PRX=450,PRY=62;       // l'assiette réelle du clip 2 (image 44) dans l'image 1280x720 : ellipse finale du blanc
const NV=190, VF0=1, VF1=44, VSP=1.7;       // clip 2 : 190 images ; images 1 à 44 pendant le rétrécissement, puis 1,7 vh de scroll par image
const UL0=SH1+282,UL1=UL0+106;                     // étape 6 : le plat (découpe de l'image 190) se lève au milieu de l'écran
const HK=.94548,HX=185.72,HY=47.50,HW=940.8,HH=647.7;   // découpe du plat alignée sur l'image 190 du clip 2 (coordonnées 1280x720)
const UG1=UL1+120;                                  // étape 7a : le plat glisse vers sa place (à droite), le texte du premier plat apparaît
const TT=[0,1.15,2.50,3.85],TLm=.85,PB=90,P0=.65;   // étape 7b : le menu. Même chronologie que le prototype « Scroll des plats » : 1 unité = 90 vh ; le plat 1 est au repos à U=UG1 (P=P0)
const UEND=Math.round(UG1+(5.3-P0)*PB);

/* ---- ingrédients (coordonnées vidéo 1280x720, image 185) ---- */
const SPR=[
 {n:'steak1', x:240,y:33, w:161,h:107, d:1.4, delay:0.00, dx:-40,dy:-30, rot:-7, amp:6},
 {n:'steak2', x:253,y:120,w:217,h:196, d:1.4, delay:0.14, dx:-34,dy:-18, rot: 5, amp:6},
 {n:'potato1',x:848,y:257,w:218,h:185, d:1.0, delay:0.34, dx: 50,dy:-30, rot: 6, amp:7},
 {n:'salad1', dis:1, x:256,y:419,w:266,h:199, d:2.0, delay:0.52, dx:-50,dy: 30, rot:-5, amp:8},
 {n:'parm1',  x:821,y:5,  w:79, h:90,  d:1.2, delay:0.70, dx: 20,dy:-40, rot: 12,amp:5},
 {n:'parm2',  x:903,y:66, w:87, h:64,  d:1.2, delay:0.78, dx: 30,dy:-30, rot:-10,amp:5},
 {n:'parm3',  x:818,y:100,w:105,h:93,  d:1.2, delay:0.86, dx: 10,dy:-30, rot: 9, amp:5},
 {n:'onion1', dis:1, x:858,y:529,w:186,h:139, d:1.8, delay:1.02, dx: 50,dy: 40, rot:-6, amp:7},
];
const LABELS=[
 {id:'steak', sp:'steak2',  fx:.04,fy:.34, side:'l', diag:[-36, 30], lines:['Entrecôte grillée']},
 {id:'potato',sp:'potato1', fx:.97,fy:.28, side:'r', diag:[ 38,-32], lines:['Pomme de terre','hasselback']},
 {id:'salad', sp:'salad1',  fx:.02,fy:.52, side:'l', diag:[-36, 30], lines:['Salade de saison']},
 {id:'parm',  sp:'parm2',   fx:.98,fy:.42, side:'r', diag:[ 38,-30], lines:['Copeaux de parmesan']},
];

/* ---- mise en page ---- */
let W=0,H=0,DPR=1,s=1,ox=0,oy=0,portrait=false,kx=1,ks=1,maxScroll=1,Wp=0,kRest=1,restX=0,restB=0,brushDPR=1,lastBrushKey='';
function layout(){
  W=stage.clientWidth;H=stage.clientHeight;DPR=Math.min(devicePixelRatio||1,2);
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);vid.width=cv.width;vid.height=cv.height;
  portrait=W/H<.85;stage.classList.toggle('pt',portrait);
  Wp=portrait?W*.82:Math.min(W*.49,H*.98);restX=portrait?W*.5:W*.665;restB=portrait?H*.56:H*.775;kRest=Wp/1000;
  if(typeof els!=='undefined'){thumbsEl.style.left=(portrait?W*.5:restX)+'px';thumbsEl.style.bottom=(portrait?Math.max(18,H*.03):H*.045)+'px';
  }
  brushDPR=Math.min(DPR,1.25);brushEl.width=Math.round(W*brushDPR);brushEl.height=Math.round(H*brushDPR);lastBrushKey='';
  s=Math.max(W/1280,H/720);ox=(W-1280*s)/2;oy=(H-720*s)/2;
  kx=portrait?Math.min(1,(W*.27)/(450*s)):1; ks=portrait?clamp(kx*2.6,.5,1):1;
  maxScroll=Math.max(1,scroller.offsetHeight-H);
  {const tw=320*s,thh=720*s;th.width=Math.round(tw*DPR);th.height=Math.round(thh*DPR);
   th.style.left=(ox+480*s)+'px';th.style.top=oy+'px';th.style.width=tw+'px';th.style.height=thh+'px'}
  for(const p of SPR){p.el.style.width=(p.w*s*ks)+'px';p.el.style.height=(p.h*s*ks)+'px'}
  hero.style.width=(HW*s)+'px';hero.style.height=(HH*s)+'px';
  {const fw=920*s,fh=150*s;hshadow.style.width=fw+'px';hshadow.style.height=fh+'px'}
  measureLabels();dirty=true;
}
let dirty=true;
const vx=x=>portrait?W/2+(x-640)*s*kx:ox+x*s;
const vy=y=>oy+y*s;

/* ---- chargement ---- */
const bar=$('#load i');
const blobs=new Array(N);let loaded=0;
{let idx=0,openGate;const gate=new Promise(r=>{openGate=r});const GATE=Math.min(24,N);   // le film démarre dès les 24 premières images ; les autres arrivent derrière (near() montre l'image la plus proche en attendant)
 const work=async()=>{while(idx<N){const i=idx++;try{blobs[i]=await BLOB('f/'+String(i).padStart(4,'0')+'.webp')}catch(e){}loaded++;bar.style.width=(loaded/N*100)+'%';if(loaded>=GATE)openGate()}};
 Promise.all(Array.from({length:6},work)).then(openGate);
 await gate}
/* les ingrédients (sprites) : chargés en parallèle, sans bloquer le moteur ; ils servent bien plus loin dans la page */
for(const p of SPR){const im=new Image();im.className='sp';im.draggable=false;im.style.opacity=0;spWrap.appendChild(im);p.el=im;p.vis=0;p.ph=Math.random()*6.28;
  const u='s/'+p.n+'.webp';BLOB(u).then(b=>{im.src=URL.createObjectURL(b)}).catch(()=>{im.src=u}).then(()=>im.decode()).catch(()=>{})}
$('#load').style.opacity=0;

/* ---- clip du fil (RGBA, colonne x 480-800 de la vidéo 1280x720) : chargé en arrière-plan ---- */
const tblobs=new Array(NT),tbmp=new Map(),tpend=new Set();let tcur=0,tOk=false;
function wantT(i,force){if(i<0||i>=NT||tbmp.has(i)||tpend.has(i)||!tblobs[i])return;tpend.add(i);
  createImageBitmap(tblobs[i]).then(b=>{tpend.delete(i);if(!force&&Math.abs(i-tcur)>40){b.close();return}tbmp.set(i,b);dirty=true}).catch(()=>tpend.delete(i))}
function pumpT(){const lo=Math.max(0,tcur-10),hi=Math.min(NT-1,tcur+30);
  for(const [k,b] of tbmp){if((k<lo-8||k>hi+8)&&tbmp.size>3){b.close();tbmp.delete(k)}}
  const order=[tcur,tcur+1];for(let d=2;d<=30;d++){order.push(tcur+d);if(d<=10)order.push(tcur-d)}
  for(const i of order){if(tpend.size>=6)break;wantT(i)}
  /* repli : rien de décodé → on décode l'image reçue la plus proche, même éloignée (le fil ne disparaît jamais) */
  if(tbmp.size<2&&tpend.size<2){let best=-1,bd=1e9;for(let k=0;k<NT;k++)if(tblobs[k]&&!tbmp.has(k)&&!tpend.has(k)){const dd=Math.abs(k-tcur);if(dd<bd){bd=dd;best=k}}if(best>=0)wantT(best,true)}}
function nearT(i){if(tbmp.has(i))return tbmp.get(i);for(let d=1;d<NT;d++){if(tbmp.has(i-d))return tbmp.get(i-d);if(tbmp.has(i+d))return tbmp.get(i+d)}return null}
function drawThread(tf,kv){
  const i0=Math.floor(tf),a0=tf-i0,a=lerp(a0<.5?0:1,a0,kv),A=nearT(i0);if(!A)return false;
  const dw=th.width,dh=th.height;thg.clearRect(0,0,dw,dh);thg.globalAlpha=1;thg.drawImage(A,0,0,dw,dh);
  if(a>.03&&i0+1<NT){const B=nearT(i0+1);if(B&&B!==A){thg.globalAlpha=a;thg.drawImage(B,0,0,dw,dh);thg.globalAlpha=1}}
  return true}

/* ---- clip 2 (le plat se compose) : 190 images 960x540, regroupées par 4 (planches 2x2 de 1920x1080) pour limiter le nombre de fichiers ---- */
const NVA=Math.ceil(NV/4),vablobs=new Array(NVA),vabmp=new Map(),vapend=new Set();let vcur=0,vlastF=-1,vkv=0;
function wantA(a,force){if(a<0||a>=NVA||vabmp.has(a)||vapend.has(a)||!vablobs[a])return;vapend.add(a);
  createImageBitmap(vablobs[a]).then(b=>{vapend.delete(a);if(!force&&Math.abs(a-(vcur>>2))>10){b.close();return}vabmp.set(a,b);dirty=true}).catch(()=>vapend.delete(a))}
function pumpV(){const ac=vcur>>2;
  for(const [k,b] of vabmp){if((k<ac-3||k>ac+10)&&vabmp.size>2){b.close();vabmp.delete(k)}}
  const order=[ac,ac+1,ac+2,ac+3,ac-1,ac+4,ac+5,ac-2,ac+6,ac+7];
  for(const a of order){if(vapend.size>=3)break;wantA(a)}
  if(vabmp.size<1&&vapend.size<1){let best=-1,bd=1e9;for(let k=0;k<NVA;k++)if(vablobs[k]&&!vabmp.has(k)){const dd=Math.abs(k-ac);if(dd<bd){bd=dd;best=k}}if(best>=0)wantA(best,true)}}
function nearV(i){for(let d=0;d<NV;d++){for(const j of d?[i-d,i+d]:[i]){if(j<0||j>=NV)continue;const b=vabmp.get(j>>2);if(b)return{b,sx:(j&1)*960,sy:((j>>1)&1)*540}}}return null}
function drawVid(f,kv){
  const i0=Math.floor(f),a0=f-i0,a=lerp(a0<.5?0:1,a0,kv),A=nearV(i0);if(!A)return false;
  const dw=vid.width,dh=vid.height,k=Math.max(dw/960,dh/540),w=960*k,h=540*k,x=(dw-w)/2,y=(dh-h)/2;
  vg.globalAlpha=1;vg.drawImage(A.b,A.sx,A.sy,960,540,x,y,w,h);
  if(a>.03&&i0+1<NV){const B=nearV(i0+1);if(B&&!(B.b===A.b&&B.sx===A.sx&&B.sy===A.sy)){vg.globalAlpha=a;vg.drawImage(B.b,B.sx,B.sy,960,540,x,y,w,h);vg.globalAlpha=1}}
  return true}
/* chargement en arrière-plan, dans l'ordre du besoin : d'abord ce qui est devant la position actuelle (fil, puis planches du clip 2), ensuite le reste.
   Si une image manque quand même (connexion lente), on garde l'image la plus proche déjà reçue : le fil ne disparaît jamais. */
const tFlight=new Set(),vFlight=new Set(),tTried=new Set(),vTried=new Set();
function nextJob(){
  for(let d=0;d<28;d++){const k=tcur+d;if(k<NT&&!tblobs[k]&&!tFlight.has(k)&&!tTried.has(k))return['t',k]}
  if(U>SH0-160){const ac=vcur>>2;for(let d=0;d<5;d++){const a=ac+d;if(a<NVA&&!vablobs[a]&&!vFlight.has(a)&&!vTried.has(a))return['v',a]}}
  for(let k=0;k<NT;k++)if(!tblobs[k]&&!tFlight.has(k)&&!tTried.has(k))return['t',k];
  for(let a=0;a<NVA;a++)if(!vablobs[a]&&!vFlight.has(a)&&!vTried.has(a))return['v',a];
  return null}
async function loadWorker(){
  for(;;){
    const job=nextJob();if(!job)return;const kind=job[0],k=job[1];
    if(kind==='t'){tFlight.add(k);try{tblobs[k]=await BLOB('c/'+String(k).padStart(4,'0')+'.webp')}catch(e){tTried.add(k)}tFlight.delete(k);if(Math.abs(k-tcur)<40)pumpT()}
    else{vFlight.add(k);try{vablobs[k]=await BLOB('va/'+String(k).padStart(3,'0')+'.webp')}catch(e){vTried.add(k)}vFlight.delete(k);if(Math.abs(k-(vcur>>2))<8)pumpV()}
  }
}

/* ---- images du film ---- */
const bmp=new Map(),pending=new Set();let cur=0;
function want(i){if(i<0||i>=N||bmp.has(i)||pending.has(i)||!blobs[i])return;pending.add(i);
  createImageBitmap(blobs[i]).then(b=>{pending.delete(i);if(Math.abs(i-cur)>40){b.close();return}bmp.set(i,b);dirty=true}).catch(()=>pending.delete(i))}
function pump(){const lo=Math.max(0,cur-10),hi=Math.min(N-1,cur+24);
  for(const [k,b] of bmp){if(k<lo-8||k>hi+8){b.close();bmp.delete(k)}}
  const order=[cur,cur+1];for(let d=2;d<=24;d++){order.push(cur+d);if(d<=10)order.push(cur-d)}
  for(const i of order){if(pending.size>=6)break;want(i)}}
function near(i){if(bmp.has(i))return bmp.get(i);for(let d=1;d<30;d++){if(bmp.has(i-d))return bmp.get(i-d);if(bmp.has(i+d))return bmp.get(i+d)}return null}
function drawFilm(f,kv){
  const i0=Math.floor(f),a0=f-i0,a=lerp(a0<.5?0:1,a0,kv),A=near(i0);if(!A)return;
  const dw=cv.width,dh=cv.height,k=Math.max(dw/A.width,dh/A.height),w=A.width*k,h=A.height*k,x=(dw-w)/2,y=(dh-h)/2;
  g.globalAlpha=1;g.drawImage(A,x,y,w,h);
  if(a>.03&&i0+1<N){const B=near(i0+1);if(B){g.globalAlpha=a;g.drawImage(B,x,y,w,h);g.globalAlpha=1}}
}

/* ---- textes (repère, trait, texte italique) ---- */
const NS='http://www.w3.org/2000/svg';
for(const L of LABELS){
  L.ring=document.createElementNS(NS,'circle');L.ring.setAttribute('class','ring');
  L.dot=document.createElementNS(NS,'circle');L.dot.setAttribute('class','dot');L.dot.setAttribute('r','1.8');
  L.path=document.createElementNS(NS,'path');L.path.setAttribute('pathLength','1');L.path.style.strokeDasharray='1';
  lab.append(L.path,L.ring,L.dot);
  L.txt=document.createElement('div');L.txt.className='lt';L.txt.innerHTML=L.lines.join('<br>');document.querySelector('#labels').appendChild(L.txt);
  L.spr=SPR.find(p=>p.n===L.sp);L.v=0;
}
function measureLabels(){for(const L of LABELS){L.tw=L.txt.offsetWidth;L.th=L.txt.offsetHeight}}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{measureLabels();dirty=true});

/* ---- le menu : 4 plats (étape 7b) ---- */
const DISH=[
 {id:'steak',  name:'Entrécôte', t1:'Entrecôte',  t2:'grillée',     tag:'Grillades',          color:'#b5451b', ac:'#b5451b', rgb:[181,69,27], price:'7 500', rate:'4,9', time:'20 min', img:'p/hero.webp', rgb2:[214,126,74], brush:[[1.15,.10],[.80,.42],[.45,.70],[-.15,.55]],
  desc:"Pièce de bœuf saisie à la braise, oignons confits au jus, pomme de terre hasselback et spaghetti au parmesan. Servie avec une salade de saison."},
 {id:'chicken',name:'Poulet',    t1:'Poulet',     t2:'croustillant',tag:'Du wok à la poêle',  color:'#1b4b4a', ac:'#3e8078', rgb:[27,75,74],  price:'6 000', rate:'4,8', time:'18 min', img:'p/chicken.webp', rgb2:[62,128,120], brush:[[1.15,.05],[.85,.65],[.40,.20],[-.15,.70]],
  desc:"Escalope panée, sauce crémeuse aux amandes effilées, tagliatelles fraîches et éventail de filet nappé de jus balsamique."},
 {id:'duck',   name:'Canard',    t1:'Magret',     t2:'aux figues',  tag:'Plat du chef',       color:'#6a1f35', ac:'#c0607f', rgb:[106,31,53], price:'9 500', rate:'4,9', time:'25 min', img:'p/duck.webp', rgb2:[160,70,98], brush:[[1.15,.20],[.70,.05],[.45,.85],[-.15,.45]],
  desc:"Magret rosé, purée de céleri, figues rôties, pistaches concassées et réduction de fruits rouges. Dressé minute."},
 {id:'dessert',name:'Mousse',    t1:'Mousse',     t2:'chocolat',    tag:'Pour finir',         color:'#b8791f', ac:'#e2aa54', rgb:[184,121,31],price:'3 500', rate:'4,8', time:'10 min', img:'p/dessert.webp', rgb2:[226,170,84], brush:[[1.15,.12],[.90,.60],[.30,.45],[-.15,.80]],
  desc:"Entremets de mousse au chocolat noir, glaçage miroir, chantilly cacao, fruits rouges et son café latte."}
];
DISH[0].name='Entrecôte';
const DIMS={steak:{w:995,h:685},chicken:{w:1047,h:566},duck:{w:1006,h:488},dessert:{w:995,h:532}};
const star='<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>';
const clock='<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 5v5.4l3.8 2.3-.8 1.3L11 13V7z"/></svg>';
const playI='<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>';
const els=DISH.map((d,i)=>{
  const copy=document.createElement('div');copy.className='copy';copy.style.setProperty('--c',d.ac);
  copy.innerHTML='<div class="head"><div class="tag"><i></i><span>'+d.tag+'</span></div>'+
   '<h2 class="title" aria-label="'+d.t1+' '+d.t2+'"><span class="ln"><span class="t1">'+d.t1+'</span></span><span class="ln"><span class="t2">'+d.t2+'</span></span></h2></div>'+
   '<div class="body"><p class="desc">'+d.desc+'</p>'+
   '<ul class="meta"><li>'+star+'<b style="font-weight:600">'+d.rate+'</b></li><li>Chef de cuisine</li><li>'+clock+d.time+'</li></ul>'+
   '<div class="cta"><button class="btn" type="button">'+playI+'Voir la vidéo</button><button class="btn solid" type="button">Commander · '+d.price+' F</button></div></div>';
  copiesEl.appendChild(copy);
  let pl,shd;
  if(i===0){pl=hero;shd=fshadow}
  else{
    shd=document.createElement('div');shd.className='shadow';shd.style.zIndex=10+i;
    pl=document.createElement('img');pl.className='plate';pl.alt=d.t1+' '+d.t2;pl.draggable=false;pl.src=d.img;pl.style.zIndex=10+i;
    pl.style.width=DIMS[d.id].w+'px';pl.style.height=DIMS[d.id].h+'px';
    platesEl.appendChild(shd);platesEl.appendChild(pl);
  }
  const th=document.createElement('button');th.className='th';th.type='button';th.style.setProperty('--c',d.ac);th.setAttribute('aria-label',d.t1+' '+d.t2);
  th.innerHTML='<span>'+d.name+'</span><div class="im"><img alt="" src="'+d.img+'"></div>';
  th.addEventListener('click',()=>goto(i));thumbsEl.appendChild(th);
  const q=sel=>copy.querySelector(sel);
  return {copy,pl,shd,th,tag:q('.tag'),t1:q('.t1'),t2:q('.t2'),desc:q('.desc'),meta:q('.meta'),cta:q('.cta')};
});

/* ---- coups de pinceau de couleur derrière chaque plat : des poils dessinés un par un, sans flou ---- */
function rng(seed){let q=seed>>>0;return()=>{q+=0x6D2B79F5;let t=q;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function mkBrush(seed,pts,widthN,n,rgb,alpha){
  const r=rng(seed),bs=[],gph=r()*6.28;
  for(let k=0;k<n;k++){
    const off=k/(n-1)-.5,edge=Math.abs(off)>.36,outer=Math.abs(off)>.44;
    bs.push({off,lag:r(),lag2:r(),
      st:edge?r()*(outer?.16:.08):r()*.015,
      en:edge?.80+r()*.2:.985+r()*.015,
      ph:gph+off*2.2,amp:.012+(edge?r()*.01:0),jit:(r()-.5)*2.2,
      th:(edge?.7:1)*(.95+r()*.35),a:(edge?.5+r()*.5:.9+r()*.1)*alpha,
      sh:(r()-.5)*(edge?34:16),dry:edge&&r()<.7,dash:[40+r()*110,4+r()*22]});
  }
  return {pts,widthN,bs,rgb};
}
const brushes=DISH.map((d,i)=>{const thin=d.brush.map(([x,y])=>[x,y+.16]);return {main:mkBrush(300+i*13,d.brush,.64,210,d.rgb,1),thin:mkBrush(900+i*7,thin,.2,70,d.rgb2,.55)}});
function bezPt(p,u){const a=1-u;return [a*a*a*p[0][0]+3*a*a*u*p[1][0]+3*a*u*u*p[2][0]+u*u*u*p[3][0],a*a*a*p[0][1]+3*a*a*u*p[1][1]+3*a*u*u*p[2][1]+u*u*u*p[3][1]]}
function drawBrush(g,b,head,tail){
  if(head<=0||tail>=1)return;
  const m=.3,widthPx=b.widthN*(portrait?H*.72:H),n=b.bs.length,lw0=widthPx/n*2.15;
  g.lineCap='round';g.lineJoin='round';
  for(const bb of b.bs){
    const uh=head*(1+m)-m*bb.lag, ut=tail*(1+m)-m*(1-bb.lag2);
    const ua=Math.max(bb.st,ut), ub=Math.min(bb.en,uh);
    if(ub-ua<.004)continue;
    const steps=Math.max(5,Math.ceil((ub-ua)/.03));
    const c=b.rgb;g.strokeStyle='rgba('+(clamp(c[0]+bb.sh,0,255)|0)+','+(clamp(c[1]+bb.sh*.8,0,255)|0)+','+(clamp(c[2]+bb.sh*.7,0,255)|0)+','+bb.a+')';
    g.lineWidth=lw0*bb.th;
    if(bb.dry)g.setLineDash(bb.dash);else g.setLineDash([]);
    g.beginPath();
    for(let q=0;q<=steps;q++){
      const u=ua+(ub-ua)*q/steps, p0=bezPt(b.pts,u), p1=bezPt(b.pts,Math.min(1,u+.01)), p2=bezPt(b.pts,Math.max(0,u-.01));
      let tx=(p1[0]-p2[0])*W,ty=(p1[1]-p2[1])*H;const tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;
      const taper=Math.pow(Math.min(1,u/.08,(1-u)/.14),.55);
      const wp=lerp(.8,1,Math.sin(Math.PI*u))*taper;
      const o=bb.off*widthPx*wp+Math.sin(u*7+bb.ph)*bb.amp*H+bb.jit;
      const x=p0[0]*W-ty*o, y=p0[1]*H+tx*o;
      if(q===0)g.moveTo(x,y);else g.lineTo(x,y);
    }
    g.stroke();
  }
  g.setLineDash([]);
}
let brushCost=0,brushTick=0;
function paintBrushes(stt){
  let key='';const act=[];
  for(let i=0;i<4;i++){
    const {Ae,Xe}=stt[i];
    const head=i===0?lin(Ae,.05,.85):lin(Ae,0,.55);
    const tail=i<3?lin(Xe,.18,.80):0;
    if(head>0&&tail<1){act.push([i,head,tail]);key+=i+':'+head.toFixed(3)+':'+tail.toFixed(3)+'|'}
  }
  if(key===lastBrushKey)return;
  if(brushCost>9&&(++brushTick&1))return;   // appareil lent : on ne repeint qu'une image sur deux, le reste de l'animation garde sa fluidité
  lastBrushKey=key;const tb0=performance.now();
  gB.setTransform(1,0,0,1,0,0);gB.clearRect(0,0,brushEl.width,brushEl.height);
  gB.setTransform(brushDPR,0,0,brushDPR,0,0);
  for(const [i,h,t] of act){drawBrush(gB,brushes[i].main,h,t);drawBrush(gB,brushes[i].thin,Math.max(0,h-.08),Math.min(1,t+.05))}
  brushCost=lerp(brushCost,performance.now()-tb0,.4);
}
/* pose d'un plat à l'écran : arrivée en arc depuis le haut à droite (avec un petit rebond de ressort), départ vers le bas à gauche */
function plateState(i,Ae,Xe){
  const R=[restX,restB];
  let ax=R[0],ay=R[1],k=kRest,rot=0,rx=0,op=1,sh=1,shs=1;
  if(i>0){
    const q=lin(Ae,.24,.90),tq=lerp(q,q*q*(3-2*q),.8),u=spring(tq,.7,8);
    const S=[W*1.28,-H*.10],C=[W*1.12,H*.98];
    ax=bez2(S[0],C[0],R[0],u);ay=bez2(S[1],C[1],R[1],u);
    k=lerp(.5,1,u)*kRest;rot=lerp(28,0,u);rx=lerp(36,0,u);
    op=sm(Ae,.22,.30);sh=sm(u,.45,1);shs=lerp(.6,1,u);
  }
  if(Xe>0){
    const w=eio(lin(Xe,.26,.80));
    const E=[-W*.60,H*.95],C2=[W*.30,H*1.12];
    const an=Math.sin(Math.PI*lin(Xe,0,.30));
    ax=bez2(R[0],C2[0],E[0],w)+W*.016*an;ay=bez2(R[1],C2[1],E[1],w)-H*.012*an;
    k=kRest*lerp(1,.6,w)*(1+.025*an);rot=lerp(0,-40,w);rx=lerp(0,30,w);
    op=1-sm(Xe,.70,.86);sh=1-sm(Xe,.15,.55);shs=lerp(1,.7,w);
  }
  return {ax,ay,k,rot,rx,op,sh,shs};
}
const restU=i=>i===0?UG1:UG1+(TT[i]+TLm+.2-P0)*PB;
function goto(i){window.scrollTo({top:restU(i)/100*H+__off(),behavior:reduce?'auto':'smooth'})}
addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    if(U<UG1-20||U>restU(3)+60)return;   /* hors du menu (page livraison plus bas) : on laisse les flèches tranquilles */
    let b=0,m=1e9;for(let i=0;i<4;i++){const dd=Math.abs(U-restU(i));if(dd<m){m=dd;b=i}}
    goto(clamp(b+(e.key==='ArrowRight'?1:-1),0,3));e.preventDefault();
  }
});
let lastGlow='';

/* aimant doux (menu des plats) : on s'arrête → le plat se pose tout seul sur sa position de repos ; pas pendant un geste tactile */
{let tmr=0,touching=false,lastY=window.scrollY,dir=1;
 const rests=()=>[0,1,2,3].map(restU);
 const run=()=>{
   if(touching||reduce||window.__nosnap)return;
   const u=(window.scrollY-__off())/H*100,R=rests();
   if(u<R[0]-2||u>R[3]+2)return;
   let i=0;while(i<3&&u>=R[i+1])i++;
   if(i===3)return;
   const frac=(u-R[i])/(R[i+1]-R[i]),tgt=frac>=(dir>=0?.05:.95)?R[i+1]:R[i];   // un cran de molette suffit pour passer au plat suivant (ou revenir au précédent)
   if(Math.abs(u-tgt)<.8)return;
   window.scrollTo({top:tgt/100*H+__off(),behavior:'smooth'});
 };
 addEventListener('scroll',()=>{const y=window.scrollY;if(Math.abs(y-lastY)>.5)dir=y>lastY?1:-1;lastY=y;clearTimeout(tmr);tmr=setTimeout(run,190)},{passive:true});
 addEventListener('touchstart',()=>{touching=true;clearTimeout(tmr)},{passive:true});
 addEventListener('touchend',()=>{touching=false;clearTimeout(tmr);tmr=setTimeout(run,260)},{passive:true});
 addEventListener('touchcancel',()=>{touching=false},{passive:true});
}

/* ---- état ---- */
let U=0,Ut=0,uVel=0,last=performance.now(),s2On=false,t0=0,fkv=0,tkv=0,heroA=-1;
function frame(now){
  const dt=clamp((now-last)/1000,.001,.05);last=now;
  Ut=Math.max(0,(window.scrollY-__off())/H*100);
  const prev=U;
  if(reduce){U=Ut;uVel=0}else{const r=smoothDamp(U,Ut,uVel,.30,dt);U=r[0];uVel=r[1];if(Math.abs(Ut-U)<.006&&Math.abs(uVel)<.06){U=Ut;uVel=0}}
  const f=clamp(U/UF)*(N-1),ci=Math.round(f);
  if(ci!==cur){cur=ci;pump()}
  const kvm=clamp(Math.abs(U-prev)/dt/6);   // à l'arrêt : image nette, jamais de double image ; en mouvement : fondu entre images voisines
  if(Math.abs(U-prev)>1e-4||dirty||fkv>0){drawFilm(f,kvm);fkv=kvm}

  /* feuille blanche : monte derrière le fil, puis reste (la section 2 est une page blanche) */
  const pp=eio(clamp((U-UP0)/(UP1-UP0))), py=100*(1-pp);
  const showP=py<99.5;
  paper.style.visibility=showP?'visible':'hidden';
  if(showP)paper.style.transform='translate3d(0,'+py+'%,0)';
  /* le fil : clip sur fond transparent, devant la feuille blanche ; le fond sans fil remplace l'image figée du film */
  const dU=Math.max(0,Math.min(U-UF,TD)),tf=clamp(TA*dU-TB*dU*dU,0,NT-1),ti=Math.round(tf);
  if(ti!==tcur){tcur=ti;pumpT()}
  const xf=sstep(UF-3,UF+6,U);
  if(xf>0&&(Math.abs(U-prev)>1e-4||dirty||tkv>0)){tOk=drawThread(tf,kvm);tkv=kvm}
  const showT=xf>0&&tOk;
  bg2.style.opacity=showT?xf:0;
  /* le blanc se rétrécit en ellipse (l'assiette vue en perspective) et révèle la scène sombre */
  const sh=shE(clamp((U-SH0)/(SH1-SH0)));
  th.style.opacity=showT?xf*(1-sstep(.45,.6,sh)):0;
  const wh=pp*(1-sstep(.55,.95,sh));
  th.style.filter=wh>.02?'drop-shadow(0 26px 30px rgba(70,42,16,'+(.22*wh)+'))':'none';
  stage.classList.toggle('light',wh>.5);
  vig.style.opacity=1-wh;
  /* clip 2 : images 1 à 44 pendant le rétrécissement (l'assiette monte, cachée sous le blanc), puis lecture au scroll */
  const ex2=Math.max(0,U-SH1),LR=40,gx=ex2<LR?ex2*ex2/(2*LR):ex2-LR/2;
  const fv=clamp((sh<1?VF0+(VF1-VF0)*sh*sh:VF1+gx/VSP)-1,0,NV-1),vi=Math.round(fv);
  if(vi!==vcur){vcur=vi;pumpV()}
  if(sh>0){
    const kv=clamp(Math.abs(U-prev)/dt/6);   // à l'arrêt : image nette (pas de double image) ; en mouvement : fondu entre images voisines
    if(Math.abs(fv-vlastF)>1e-3||dirty||Math.abs(U-prev)>1e-4||vkv>0){drawVid(fv,kv);vlastF=fv;vkv=kv}
    vid.style.opacity=U>=UL0+30?0:1;
    const sc=sh+(1-sh)*sstep(.7,.93,sh);     // la forme rejoint le contour de l'assiette un peu avant la fin, le temps que l'assiette réelle finisse de monter
    const cx=lerp(W/2,ox+PCX*s,sc),cy=lerp(H/2,oy+PCY*s,sc),rx=lerp(W*1.0,PRX*s,sc),ry=lerp(H*1.0,PRY*s,sc);
    const fe=0;
    /* le blanc : bord adouci qui se durcit jusqu'au contour exact de l'assiette ; fil et ingrédients : même ellipse, un peu plus large (ils s'effacent une fois le blanc parti) */
    const mkP=(ex,ey)=>'radial-gradient(ellipse '+rx+'px '+ry+'px at '+(cx-ex)+'px '+(cy-ey)+'px,#000 calc(100% - 1.5px),transparent 100%)';
    const mkS=(ex,ey)=>'radial-gradient(ellipse '+rx+'px '+ry+'px at '+(cx-ex)+'px '+(cy-ey)+'px,#000 calc(100% - 1.5px),transparent 100%)';
    /* le fil du clip 2 n'a pas exactement la même pose que celui de la page : on le dissout sur une grande largeur plutôt que de le couper net */
    const mp=mkP(-W*.03,-H*.10),ms=mkS(0,0),mt=mkS(ox+480*s,oy);
    paper.style.webkitMaskImage=mp;paper.style.maskImage=mp;
    spWrap.style.webkitMaskImage=ms;spWrap.style.maskImage=ms;
    th.style.webkitMaskImage=mt;th.style.maskImage=mt;
    paper.style.opacity=1-sstep(.95,.995,sh);
    pshadow.style.width=(rx*2)+'px';pshadow.style.height=(ry*2*.9)+'px';
    pshadow.style.transform='translate3d('+(cx-rx)+'px,'+(cy-ry*.9+ry*.28)+'px,0)';
    pshadow.style.opacity=0;
    spWrap.style.visibility=th.style.visibility=sh>.999?'hidden':'visible';
  }else{
    vid.style.opacity=0;vlastF=-1;
    paper.style.webkitMaskImage=paper.style.maskImage='none';spWrap.style.webkitMaskImage=spWrap.style.maskImage='none';th.style.webkitMaskImage=th.style.maskImage='none';
    paper.style.opacity=1;pshadow.style.opacity=0;spWrap.style.visibility=th.style.visibility='visible';
  }
  /* étape 6 : le plat (découpe alignée sur la dernière image du clip) apparaît par-dessus l'assiette de la vidéo, le fond sans assiette remplace la vidéo, puis le plat se lève au milieu.
     étape 7a : il glisse ensuite vers sa place (à droite) pendant que le texte du premier plat apparaît.
     étape 7b : puis les trois autres plats arrivent à tour de rôle (le précédent part vers le bas à gauche) ; mouvements sans flou */
  const Pm=(U-UG1)/PB+P0;
  const stt=DISH.map((d,i)=>({Ae:i===0?clamp((U-UL1)/(UG1-UL1)):(Pm-TT[i])/TLm,Xe:i<3?(Pm-TT[i+1])/TLm:0}));
  const wsc=1+.035*clamp((U-UP1)/360),oX=W/2,oY=H*.6;
  {const hin=sstep(UL0-20,UL0-4,U),bgo=sstep(UL0-8,UL0+22,U),rr=eio(clamp((U-UL0)/(UL1-UL0))),gl=shE(clamp((U-UL1)/(UG1-UL1))),x0=stt[0].Xe;
   bgE.style.opacity=bgo;
   const dimv=1-.62*gl;   // la photo s'assombrit pendant que le premier coup de pinceau se peint
   bgE.style.filter=dimv<.999?'brightness('+dimv.toFixed(3)+')':'none';
   if(hin<=0){hero.style.visibility='hidden';hshadow.style.opacity=0;fshadow.style.opacity=0}
   else{
     const w0=HW*s,h0=HH*s,cx0=ox+(HX+HW/2)*s,cy0=oy+(HY+HH/2)*s,tX=W/2,tY=H*.49;
     const px=oX+(tX-oX)/wsc,py2=oY+(tY-oY)/wsc;
     const kT=(portrait?W*.86:Math.min(W*.58,H*1.06))/w0;
     /* pose de repos (même mise en page que le prototype des plats) : plat ancré en bas au centre (restX, restB) */
     const rcx=oX+(restX-oX)/wsc, rcy=oY+((restB-.685*Wp/2)-oY)/wsc, kR=.995*Wp/(w0*wsc);
     const bob=reduce?0:Math.sin(now/1000*.9)*5*s*rr;
     let cx=lerp(lerp(cx0,px,rr),rcx,gl),cy=lerp(lerp(cy0,py2,rr),rcy,gl)+bob,k=lerp(lerp(1,kT,rr),kR,gl),rot=0,rx=0,op=1;
     const pst=plateState(0,1,x0);
     if(x0>0){   // départ du premier plat : même trajectoire que les autres, calculée à l'écran puis ramenée dans le repère du monde
       const dm=DIMS.steak;
       cx=oX+(pst.ax-oX)/wsc;cy=oY+((pst.ay-dm.h*pst.k/2)-oY)/wsc+bob*(1-sstep(0,.12,x0));k=dm.w*pst.k/(w0*wsc);rot=pst.rot;rx=pst.rx;op=pst.op;
     }
     hero.style.visibility=op<.003?'hidden':'visible';hero.style.opacity=hin*op;
     hero.style.transform='translate3d('+(cx-w0/2)+'px,'+(cy-h0/2)+'px,0)'+((rx||rot)?' perspective(1500px) rotateX('+rx+'deg) rotate('+rot+'deg)':'')+' scale('+k+')';
     const ha=+(.45*(1-gl)).toFixed(3);
     if(ha!==heroA){heroA=ha;hero.style.filter=ha>.004?'drop-shadow(0 '+(26-14*gl)+'px '+(34-14*gl)+'px rgba(0,0,0,'+ha+'))':'none'}
     /* ombre posée sur la table : elle reste en place, s'étale et s'efface à mesure que le plat monte */
     const fw=920*s,fh=150*s,fx=ox+656*s,fy=oy+660*s,sk=1+.28*rr;
     hshadow.style.opacity=.7*hin*Math.pow(1-rr,1.5);
     hshadow.style.transform='translate3d('+(fx-fw/2)+'px,'+(fy-fh/2)+'px,0) scale('+sk+')';
     /* ombre du plat posé à sa place (apparaît pendant le glissement, part avec le plat) */
     if(gl>.001&&x0<1){
       const sw=1000*pst.k*1.02*pst.shs,shh=sw*.17,sxs=pst.ax-sw/2,sys=pst.ay-shh*.30+H*.012;
       fshadow.style.width=(sw/wsc)+'px';fshadow.style.height=(shh/wsc)+'px';
       fshadow.style.transform='translate3d('+(oX+(sxs-oX)/wsc)+'px,'+(oY+(sys-oY)/wsc)+'px,0)';
       fshadow.style.opacity=.62*gl*hin*pst.sh*pst.op;
     }else fshadow.style.opacity=0;
   }}
  paintBrushes(stt);
  /* plats 2 à 4 : dans le repère de l'écran (au-dessus du monde) */
  for(let i=1;i<4;i++){
    const e=els[i],{Ae,Xe}=stt[i],on=Ae>0&&Xe<1;
    if(!on){e.pl.style.visibility='hidden';e.pl.style.opacity=0;e.shd.style.opacity=0;continue}
    const ps=plateState(i,Ae,Xe),dm=DIMS[DISH[i].id];
    const bob=reduce?0:Math.sin(now/1000*.9+i*1.7)*5*s*sstep(.9,1,Ae)*(1-sstep(0,.12,Xe));
    const cx=ps.ax,cy=ps.ay-dm.h*ps.k/2+bob;
    e.pl.style.visibility='visible';e.pl.style.opacity=ps.op;
    e.pl.style.transform='translate3d('+(cx-dm.w/2)+'px,'+(cy-dm.h/2)+'px,0) perspective(1500px) rotateX('+ps.rx+'deg) rotate('+ps.rot+'deg) scale('+ps.k+')';
    const sw=1000*ps.k*1.02*ps.shs,shh=sw*.17;
    e.shd.style.width=sw+'px';e.shd.style.height=shh+'px';
    e.shd.style.transform='translate3d('+(ps.ax-sw/2)+'px,'+(ps.ay-shh*.30+H*.012)+'px,0)';
    e.shd.style.opacity=.62*ps.sh*ps.op;
  }
  /* lueur colorée derrière le plat, chiffre fantôme, fiches, vignettes */
  {let gr=0,gg=0,gb=0,gw=0,best=0,bw=-1;
   for(let i=0;i<4;i++){
     const {Ae,Xe}=stt[i],on=Ae>0&&Xe<1,w=Ae<=0?0:sm(Ae,.2,.8)*(1-sm(Xe,.1,.6));
     gr+=DISH[i].rgb[0]*w;gg+=DISH[i].rgb[1]*w;gb+=DISH[i].rgb[2]*w;gw+=w;
     const bwt=on?sm(Ae,.35,.9)*(1-sm(Xe,0,.5)):0;if(bwt>bw){bw=bwt;best=i}
   }
   const cxg=(restX/W*100).toFixed(1),cyg=((restB-Wp*.2)/H*100).toFixed(1);
   const gs=gw>.002?'radial-gradient(70% 70% at '+cxg+'% '+cyg+'%,rgba('+(gr/gw|0)+','+(gg/gw|0)+','+(gb/gw|0)+','+(.30*clamp(gw)).toFixed(3)+'),rgba(0,0,0,0) 70%)':'none';
   if(gs!==lastGlow){lastGlow=gs;glowEl.style.background=gs}
   const c0=UL1+48;
   for(let i=0;i<4;i++){
     const e=els[i],{Ae,Xe}=stt[i];
     const vis=(i===0?U>c0-2:Ae>.45)&&Xe<1;
     e.copy.style.visibility=vis?'visible':'hidden';e.copy.classList.toggle('on',i===best&&vis);
     if(!vis)continue;
     const In=(stp,stv)=>i===0?sstep(c0+stv,c0+stv+38,U):sm(Ae,.52+stp,.78+stp),Out=stp=>sm(Xe,stp*.4,stp*.4+.3);
     const put=(el,stp,stv,d)=>{const a=In(stp,stv),o=Out(stp);el.style.opacity=a*(1-o);el.style.transform='translate3d(0,'+((1-a)*d-o*d*.5)+'px,0)'};
     const line=(el,stp,stv)=>{const a=In(stp,stv),o=Out(stp);el.style.opacity=1-o*.9;el.style.transform='translate3d(0,'+((1-a)*125-o*108*.7)+'%,0)'};
     put(e.tag,0,0,18);line(e.t1,.04,6);line(e.t2,.10,12);put(e.desc,.14,18,26);put(e.meta,.19,24,26);put(e.cta,.24,30,28);
   }
   els.forEach((e,i)=>e.th.classList.toggle('on',i===best));
   const ui=sstep(UL1+60,UL1+110,U);
   thumbsEl.style.opacity=ui;thumbsEl.style.pointerEvents=ui>.5?'auto':'none';
  }
  world.style.transform='scale('+wsc+')';

  /* titre de section, repères */
  const sw=sstep(UP0+55,UP1,U);
  t1.style.opacity=1-sw;t1.style.transform='translate3d(0,'+(-sw*10)+'px,0)';
  t2.style.opacity=sw;t2.style.transform='translate3d(0,'+(1-sw)*10+'px,0)';
  const s3=sstep(SH0+15,SH1-25,U);
  t2.style.opacity=sw*(1-s3);
  t3.style.opacity=s3;t3.style.transform='translate3d(0,'+(1-s3)*10+'px,0)';
  stage.classList.toggle('p3',U>=UL1);
  dots.forEach((d,i)=>d.classList.toggle('on',i===(U<UP0+55?0:U<SH0+15?1:2)));
  barI.style.height=(clamp(U/UEND)*100)+'%';
  hint.style.opacity=1-clamp(U/8);

  /* minuteur : 2 s après l'arrivée dans la section 2 */
  if(!s2On&&U>=US2){s2On=true;t0=now}
  else if(s2On&&U<US2-30){s2On=false}
  const since=(now-t0)/1000;
  const calm=1-sstep(840,895,U);                       // le flottement et la parallaxe s'apaisent : les ingrédients retrouvent leur place exacte (image 1 du clip 2)
  const par=clamp(U-US2,0,360)/100*H*.04*calm;
  const tt=now/1000;
  for(const p of SPR){
    const tgt=s2On&&since>=2.0+p.delay?1:0;
    p.vis=clamp(p.vis+(tgt?dt/1.15:-dt/.4)*(reduce?10:1)*(tgt?1:1));
    const v=eout(p.vis), b=v<1?1+.55*Math.sin(Math.PI*v)*(1-v)*.4:1;
    const idle=reduce?0:calm;
    const bx=Math.sin(tt*.55+p.ph)*p.amp*idle, by=Math.cos(tt*.43+p.ph*1.3)*p.amp*1.2*idle, br=Math.sin(tt*.35+p.ph*.7)*1.6*idle;
    const cxv=p.x+p.w/2+bx+(1-v)*p.dx, cyv=p.y+p.h/2+by+(1-v)*p.dy;
    const sx=vx(cxv)-p.w*s*ks/2, sy=vy(cyv)-p.h*s*ks/2-par*p.d;
    p.sx=vx(p.x+p.w/2+bx)-p.w*s*ks/2; p.sy=vy(p.y+p.h/2+by)-p.h*s*ks/2-par*p.d;
    const dz=(p.dis||portrait)?1-sstep(.2,.6,sh):1;   // en portrait, l'image est recadrée : les ingrédients ne coïncident plus avec ceux du clip, ils se dissolvent tous
    p.el.style.opacity=clamp(v*1.25)*dz;
    p.el.style.filter='drop-shadow(0 '+lerp(18,22,wh)+'px '+lerp(22,26,wh)+'px rgba('+(wh>.5?'70,42,16':'0,0,0')+','+(lerp(.45,.26,wh)*v)+'))';
    p.el.style.transform='translate3d('+sx+'px,'+sy+'px,0) rotate('+(br+(1-v)*p.rot)+'deg) scale('+(lerp(.8,1,v)*b)+')';
  }

  /* textes */
  for(let i=0;i<LABELS.length;i++){
    const L=LABELS[i];
    const vin=clamp((U-(LU0+i*LST))/LDUR), vout=1-clamp((U-(LO0+i*LOST))/LODUR);
    const v=Math.min(vin,vout)*L.spr.vis*(portrait?0:1);
    if(v<=0.001){L.path.style.display=L.ring.style.display=L.dot.style.display='none';L.txt.style.opacity=0;continue}
    L.path.style.display=L.ring.style.display=L.dot.style.display='';
    const sp=L.spr, ax=sp.sx+sp.w*s*ks*L.fx, ay=sp.sy+sp.h*s*ks*L.fy;
    const dgx=L.diag[0]*Math.max(.8,s*.8), dgy=L.diag[1]*Math.max(.8,s*.8);
    const bx=ax+dgx, by=ay+dgy, dirn=L.side==='r'?1:-1, ul=(L.tw||160)+14, cx=bx+dirn*ul;
    L.path.setAttribute('d','M'+ax+' '+ay+' L'+bx+' '+by+' L'+cx+' '+by);
    const pTick=clamp(v/.18), pLine=clamp((v-.12)/.56), pTxt=clamp((v-.6)/.4);
    L.path.style.strokeDashoffset=String(1-eout(pLine));
    L.ring.setAttribute('cx',ax);L.ring.setAttribute('cy',ay);L.ring.setAttribute('r',String(5.5*eout(pTick)));
    L.ring.style.opacity=pTick;L.dot.setAttribute('cx',ax);L.dot.setAttribute('cy',ay);L.dot.style.opacity=pTick;
    const th=L.th||24, tx=Math.min(bx,cx)+7, ty=by-th-5;
    L.txt.style.textAlign='left';
    L.txt.style.transform='translate3d('+tx+'px,'+(ty+(1-eout(pTxt))*7)+'px,0)';
    L.txt.style.opacity=eout(pTxt);L.txt.style.filter='blur('+((1-eout(pTxt))*9)+'px)';
  }
  dirty=false;requestAnimationFrame(frame);
}
addEventListener('resize',layout);
window.__jump=u=>{window.scrollTo(0,u/100*H+__off());Ut=U=u;uVel=0;cur=Math.round(clamp(U/UF)*(N-1));pump();{const d=Math.max(0,Math.min(U-UF,TD));tcur=Math.round(clamp(TA*d-TB*d*d,0,NT-1))}pumpT();{const e=shE(clamp((U-SH0)/(SH1-SH0))),x=Math.max(0,U-SH1),g2=x<40?x*x/80:x-20;vcur=Math.round(clamp((e<1?VF0+(VF1-VF0)*e*e:VF1+g2/VSP)-1,0,NV-1))}pumpV();dirty=true};
window.__state=()=>({bc:+brushCost.toFixed(2),U,s2On,vis:SPR.map(p=>+p.vis.toFixed(2)),bm:bmp.size,tbm:tbmp.size,tOk,tcur,vbm:vabmp.size,vcur});
layout();pump();requestAnimationFrame(frame);
for(let w=0;w<6;w++)loadWorker();
const lateF=setInterval(()=>{pump();if(loaded>=N)clearInterval(lateF)},400);   // images du film arrivées après le départ
})();
