{
/* =====================================================================
   Asyk Atu trainer — app logic
   ===================================================================== */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=a=>a[Math.random()*a.length|0];
const sleep=ms=>new Promise(r=>setTimeout(r,RM?0:ms));
const KS=POS.map(p=>p.k),PK=Object.fromEntries(POS.map(p=>[p.k,p]));

/* ---------- storage (one viewer's progress, best effort) ---------- */
const KEY='asyk_trainer_v1';
const DEF={pts:0,ach:{},sel:'red',best:{speed:0,talapai:0},exp:{},expLog:[],expSim:[],simAlshy:0,okPos:{},lang:'kk',snd:1,p1:'',p2:'',name:''};
let S=Object.assign({},DEF);
try{const r=localStorage.getItem(KEY);if(r)S=Object.assign({},DEF,JSON.parse(r))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* ---------- language ---------- */
let LANG=L[S.lang]?S.lang:'kk';
const t=(k,v)=>{let s=(L[LANG][k]!==undefined?L[LANG][k]:L.kk[k]);if(s===undefined)return k;if(v&&typeof s==='string')for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};
const tx=o=>o?(o[LANG]||o.kk):'';
const pn=k=>tx(PK[k].n);
const pick=(arr)=>rnd(arr);

/* ---------- sakas ---------- */
const SK=[{id:'red',c:[.78,.2,.15],css:'#c0392b',need:0},{id:'blue',c:[.22,.42,.86],css:'#2f64c8',need:100},{id:'green',c:[.25,.66,.3],css:'#2e9a4b',need:250},{id:'purple',c:[.56,.32,.82],css:'#7d4fc4',need:450},{id:'black',c:[.28,.25,.24],css:'#3a3330',need:700},{id:'gold',c:[1,.8,.3],css:'#d9a400',need:1000}];
const skById=id=>SK.find(s=>s.id===id)||SK[0];
const sakaC=()=>skById(S.sel).c;

/* ---------- 3D snapshots / SVG fallback ---------- */
let HAS3D=false;try{if(typeof A3!=='undefined'&&A3){A3.snap('buk');HAS3D=true}}catch(e){HAS3D=false}
let uid=0;
const BP={top:'M34 62C30 42 46 30 64 34C76 37 84 32 98 31C114 30 124 36 138 33C158 29 172 42 170 62C176 76 176 92 168 106C162 124 142 128 126 120C114 115 104 122 90 123C72 124 66 116 54 120C38 124 26 108 30 92C26 82 30 70 34 62Z',side:'M26 80C24 64 40 56 60 58C78 60 88 52 106 51C128 50 152 54 168 64C180 72 178 92 166 100C152 108 130 106 112 104C96 102 86 110 64 108C42 106 28 96 26 80Z',ompa:'M80 30C78 16 96 11 108 15C122 19 128 30 124 46C132 70 132 104 124 126C118 140 86 142 78 128C70 106 70 68 80 30Z'};
function asykSvg(k,o={}){
 const i='a'+(uid++),u=s=>`url(#${i}${s})`,shape=k==='buk'||k==='shik'?'top':k==='ompa'?'ompa':'side',path=BP[shape];
 const feat={buk:`<path d="M60 40C49 60 49 98 62 118" fill="none" stroke="#9b7745" stroke-width="10" opacity=".45"/>`,shik:`<ellipse cx="104" cy="74" rx="26" ry="18" fill="#6a4c29" opacity=".7"/><ellipse cx="56" cy="96" rx="10" ry="7" fill="#6a4c29" opacity=".6"/>`,alshy:`<path d="M46 80C66 66 132 64 160 77C134 94 70 94 46 80Z" fill="#6a4c29" opacity=".6"/>`,taike:`<ellipse cx="104" cy="78" rx="62" ry="15" fill="#fffaf0" opacity=".6"/>`,ompa:`<path d="M98 26C88 50 112 70 100 94C94 108 106 120 102 134" fill="none" stroke="#5e4220" stroke-width="6" opacity=".5"/>`}[k];
 const tint=o.tint?`<path d="${path}" fill="${Array.isArray(o.tint)?'rgb('+o.tint.map(v=>v*255|0)+')':'#c0392b'}" opacity=".55"/>`:'';
 return `<svg viewBox="0 0 200 160" aria-hidden="true"><defs><linearGradient id="${i}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".5" stop-color="#ecdcbc"/><stop offset="1" stop-color="#b8955f"/></linearGradient><clipPath id="${i}c"><path d="${path}"/></clipPath></defs><path d="${path}" fill="${u('b')}" stroke="#7d5f35" stroke-width="1.5"/><g clip-path="${u('c')}">${feat}${tint}</g></svg>`;
}
function asyk(k,o={}){
 const tint=o.tint===true?sakaC():o.tint;
 if(HAS3D){try{return `<img class="a3" alt="" draggable="false" src="${A3.snap(k,{tint,view:o.view,yaw:o.yaw})}">`}catch(e){}}
 return o.view==='side'?face(k,{plain:true}):asykSvg(k,{tint});
}
const YAWS=[0,60,120,180,240,300];

/* ---------- cross-section diagram ---------- */
const FACE={top:'M-50 -18C-34 -40 34 -40 50 -18',right:'M50 -18C56 -6 56 6 50 20',bottom:'M50 20C30 34 20 10 0 10C-20 10 -30 34 -50 20',left:'M-50 20C-40 8 -40 -6 -50 -18'};
const FULL='M-50 -18C-34 -40 34 -40 50 -18C56 -6 56 6 50 20C30 34 20 10 0 10C-20 10 -30 34 -50 20C-40 8 -40 -6 -50 -18Z';
const FMAP={top:'buk',right:'taike',bottom:'shik',left:'alshy'},ROT={buk:[0,87],taike:[-90,62],shik:[180,78],alshy:[90,58],ompa:[0,64]},LBL={top:[0,-58],right:[78,0],bottom:[0,46],left:[-76,0]};
const rotp=([x,y],d)=>{const r=d*Math.PI/180;return[x*Math.cos(r)-y*Math.sin(r),x*Math.sin(r)+y*Math.cos(r)]};
function face(k,o={}){
 const i='f'+(uid++),[rot,cy]=ROT[k];
 const g=`<defs><linearGradient id="${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8ea"/><stop offset=".6" stop-color="#e6d2a8"/><stop offset="1" stop-color="#b8955f"/></linearGradient></defs>`;
 const ground=`<ellipse cx="110" cy="114" rx="${k==='ompa'?26:54}" ry="5" fill="#3b2508" opacity=".25"/><path d="M14 113H206" stroke="#7a5a2c" stroke-width="3" stroke-linecap="round"/>${[...Array(12)].map((_,j)=>`<path d="M${22+j*16} 116l-7 9" stroke="#7a5a2c" stroke-width="1.6" opacity=".5"/>`).join('')}`;
 let body;
 if(k==='ompa')body=`<g transform="translate(110 64)"><path d="M-16 -46C-22 -26 -20 28 -14 48H14C20 28 22 -26 16 -46C10 -56 -10 -56 -16 -46Z" fill="url(#${i})" stroke="#8a6a3a" stroke-width="2"/>${o.plain?'':`<path d="M-16 -46C-10 -56 10 -56 16 -46" fill="none" stroke="${PK.ompa.c}" stroke-width="6" stroke-linecap="round"/>`}</g>`;
 else{const fs=Object.entries(FACE).map(([f,d])=>{const q=FMAP[f],hl=o.all||(!o.plain&&q===k);return hl?`<path d="${d}" fill="none" stroke="${PK[q].c}" stroke-width="${q===k?7:4}" stroke-linecap="round" opacity="${q===k?1:.75}"/>`:''}).join('');
  body=`<g transform="translate(110 ${cy}) rotate(${rot})"><path d="${FULL}" fill="url(#${i})" stroke="#8a6a3a" stroke-width="2"/>${fs}</g>`}
 let lab='';
 if(o.labels&&k!=='ompa')lab=Object.entries(LBL).map(([f,p])=>{const[x,y]=rotp(p,rot),q=FMAP[f],up=q===k;return `<text x="${110+x}" y="${cy+y+5}" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="${up?15:12}" fill="${PK[q].c}">${esc(pn(q))}${up?' ↑':''}</text>`}).join('');
 if(o.labels&&k==='ompa')lab=`<text x="150" y="30" font-family="Rubik,sans-serif" font-weight="800" font-size="15" fill="${PK.ompa.c}">${esc(t('tipUp'))}</text>`;
 return `<svg viewBox="0 0 220 ${o.labels?160:132}" aria-hidden="true">${g}${ground}${body}${lab}</svg>`;
}

/* ---------- sound ---------- */
let AC=null;
const ac=()=>{if(!S.snd)return null;if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}if(AC.state==='suspended')AC.resume().catch(()=>{});return AC};
function tone(f,d,type='sine',g=.15,w=0){const c=ac();if(!c)return;const o=c.createOscillator(),v=c.createGain(),t0=c.currentTime+w;o.type=type;o.frequency.setValueAtTime(f,t0);v.gain.setValueAtTime(0,t0);v.gain.linearRampToValueAtTime(g,t0+.01);v.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(v).connect(c.destination);o.start(t0);o.stop(t0+d+.02)}
function noise(d,f,g=.3,w=0){const c=ac();if(!c)return;const n=Math.max(1,c.sampleRate*d|0),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**3;const s=c.createBufferSource(),bp=c.createBiquadFilter(),v=c.createGain(),t0=c.currentTime+w;s.buffer=b;bp.type='bandpass';bp.frequency.value=f;bp.Q.value=2.5;v.gain.value=g;s.connect(bp).connect(v).connect(c.destination);s.start(t0)}
const sfx={click(){noise(.05,2800,.6);noise(.04,1900,.4,.05)},thud(){tone(150,.12,'triangle',.22);noise(.06,900,.35)},ok(){tone(660,.1,'sine',.16);tone(880,.1,'sine',.16,.09);tone(1320,.18,'sine',.13,.18)},bad(){tone(220,.16,'square',.06);tone(155,.24,'square',.06,.13)},ach(){[523,659,784,1046].forEach((f,i)=>tone(f,.18,'triangle',.16,i*.09))},tick(){tone(1250,.03,'square',.04)},whoosh(){noise(.22,700,.18)}};
function speak(k){try{const sy=window.speechSynthesis;if(!sy)return;sy.cancel();const u=new SpeechSynthesisUtterance(PK[k].n.kk);const vs=sy.getVoices();const v=vs.find(v=>/^kk/i.test(v.lang))||vs.find(v=>/^ru/i.test(v.lang));if(v){u.voice=v;u.lang=v.lang}else u.lang='kk-KZ';u.rate=.85;sy.speak(u)}catch(e){}}
const SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8c1.5 1.2 1.5 6.8 0 8M18.5 5.5c3 2.5 3 10.5 0 13" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const sayBtn=k=>`<button class="namebtn" data-say="${k}" aria-label="${esc(t('listen'))}: ${esc(pn(k))}">${SPK}${esc(t('listen'))}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)speak(b.dataset.say)});

/* ---------- toasts, modal ---------- */
function toast(icon,title,text){const d=document.createElement('div');d.className='toast';d.innerHTML=`<div>${icon}</div><div><b>${esc(title)}</b><span>${esc(text)}</span></div>`;$('toasts').appendChild(d);setTimeout(()=>d.remove(),4200)}
function modal(html){const m=$('modal');$('mbox').innerHTML=html;m.hidden=false;const c=$('mbox').querySelector('[data-close]');if(c)c.focus();return $('mbox')}
const closeModal=()=>{$('modal').hidden=true};
$('modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('[data-close]'))closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').hidden)closeModal()});
function confirmBox(q,yes){const b=modal(`<p style="font-size:18px;font-weight:700">${esc(q)}</p><div class="ctrl"><button class="gold" id="cfY">${esc(t('yes'))}</button><button data-close>${esc(t('no'))}</button></div>`);b.querySelector('#cfY').addEventListener('click',()=>{closeModal();yes()})}

/* ---------- mascot ---------- */
const MASC=`<svg viewBox="0 0 120 140" aria-hidden="true"><path d="M14 140C16 116 30 104 60 104S104 116 106 140Z" fill="#1d3d6b"/><path d="M44 106L60 134L76 106" fill="none" stroke="#f2b705" stroke-width="4"/><path d="M22 128c10-4 18-4 26 0M72 128c8-4 16-4 26 0" stroke="#f2b705" stroke-width="2.5" fill="none"/><circle cx="60" cy="70" r="27" fill="#f0c39a"/><circle cx="44" cy="78" r="5" fill="#e89a7c" opacity=".6"/><circle cx="76" cy="78" r="5" fill="#e89a7c" opacity=".6"/><path d="M36 76C36 104 48 118 60 120C72 118 84 104 84 76C76 90 68 92 60 92S44 90 36 76Z" fill="#f6f3ec" stroke="#d6cfc0"/><path d="M60 82C54 78 44 80 40 86C48 85 54 86 60 88C66 86 72 85 80 86C76 80 66 78 60 82Z" fill="#fff" stroke="#d6cfc0"/><path d="M45 68q4-4 8 0M67 68q4-4 8 0" stroke="#3a2a1a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M42 61q6-5 13-1M65 60q7-4 13 1" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M58 70q2 6 4 0" stroke="#c98d6a" stroke-width="2" fill="none"/><path d="M34 56C34 22 46 10 60 10S86 22 86 56Z" fill="#fbfaf5" stroke="#d8d1c2" stroke-width="1.5"/><path d="M60 12V54" stroke="#e7e1d3" stroke-width="2"/><path d="M27 58Q60 44 93 58L90 66Q60 53 30 66Z" fill="#1b1b1b"/><path d="M40 58q3-4 6 0q3 4 6 0M68 58q3-4 6 0q3 4 6 0" stroke="#f2b705" stroke-width="1.6" fill="none"/></svg>`;
const masc=$('masc'),mBub=$('mBub'),mFig=$('mFig');mFig.innerHTML=MASC;
let mTimer=0;
function mSay(txt,ms=6500){$('mName').textContent=t('mName');$('mTxt').textContent=txt;mBub.hidden=false;mFig.classList.remove('talk');void mFig.offsetWidth;mFig.classList.add('talk');clearTimeout(mTimer);if(ms)mTimer=setTimeout(()=>mBub.hidden=true,ms)}
mFig.setAttribute('aria-label',t('mShow'));
mFig.addEventListener('click',()=>mSay(pick(t('mTips'))));
$('mX').addEventListener('click',e=>{e.stopPropagation();mBub.hidden=true});
const playing=()=>(VIEW==='talapai'&&TP.st==='play')||(VIEW==='jyldam'&&SP.st==='play')||(VIEW==='oiyn'&&(G.st==='aim'||G.st==='fly'));
const cheer=()=>{if(!playing()&&Math.random()<.4)mSay(pick(t('mCheer')),2600)};
const calm=()=>{if(!playing()&&Math.random()<.5)mSay(pick(t('mCalm')),3200)};

/* ---------- points, achievements ---------- */
const ACHC={first:'#2a7fd4',alshy10:'#d6452b',ompa:'#7a4fc0',sniper:'#c0392b',streak10:'#00799a',quiz:'#d99a00',speed15:'#2e9a5b',khan:'#b8860b',sci:'#4a6fa5',hist:'#8a5a2b',allpos:'#1d7a46',duel:'#6b3fa0'};
const medal=id=>`<svg viewBox="0 0 52 52" class="md" aria-hidden="true"><path d="M15 1h9l4 15h-9z" fill="#c0392b"/><path d="M37 1h-9l-4 15h9z" fill="#00799a"/><circle cx="26" cy="33" r="18" fill="${ACHC[id]}" stroke="#f2b705" stroke-width="3.5"/><path d="M17 27c0-4 6-5 9-3 3-2 9-1 9 3 2 3 2 8 0 11 0 4-6 5-9 3-3 2-9 1-9-3-2-3-2-8 0-11z" fill="#fffaf0" opacity=".92"/><path d="M26 26v14" stroke="${ACHC[id]}" stroke-width="2.5" opacity=".6"/></svg>`;
function award(id){if(S.ach[id])return;S.ach[id]=Date.now();save();sfx.ach();const a=t('ach')[id];toast(medal(id),t('achT'),a[0]);mSay(`${t('achT')} «${a[0]}» — ${pick(t('mCheer'))}`,4500);if($('v-jinaq').classList.contains('on'))renderJinaq()}
function addPts(n){if(!n)return;const old=S.pts;S.pts=Math.max(0,S.pts+n);save();ptsBadge();SK.forEach(s=>{if(s.need>0&&old<s.need&&S.pts>=s.need){setTimeout(()=>{sfx.ach();toast(HAS3D?`<img alt="" src="${A3.snap('buk',{tint:s.c})}">`:asykSvg('buk',{tint:s.c}),t('sakaT'),t('sakaN')[s.id])},600)}})}
const ptsBadge=()=>{$('ptsBadge').textContent=`${S.pts} ${t('ptsShort')}`};
let STREAK=0;
function gotRight(k){STREAK++;if(STREAK>=10)award('streak10');S.okPos[k]=1;save();if(KS.every(x=>S.okPos[x]))award('allpos');if(k==='ompa')award('ompa')}
function gotWrong(){STREAK=0}

/* =====================================================================
   STATIC TEXT
   ===================================================================== */
function applyStatic(){
 document.documentElement.lang=LANG;
 document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=t(e.dataset.t)});
 document.querySelectorAll('[data-h]').forEach(e=>{e.innerHTML=t(e.dataset.h)});
 $('sndBtn').textContent=S.snd?t('sndOn'):t('sndOff');$('sndBtn').classList.toggle('off',!S.snd);
 document.querySelectorAll('#langSw button').forEach(b=>b.classList.toggle('on',b.dataset.l===LANG));
 $('hstage').setAttribute('aria-label',`${t('lblSh')}, ${t('lblKon')}, ${t('lblSaka')}`);
 mFig.setAttribute('aria-label',t('mShow'));ptsBadge();
}
$('sndBtn').addEventListener('click',()=>{S.snd=S.snd?0:1;save();applyStatic();if(S.snd)sfx.ok()});
$('langSw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.l===LANG)return;LANG=b.dataset.l;S.lang=LANG;save();renderAll()});

/* =====================================================================
   HERO + HUB
   ===================================================================== */
function renderHero(){
 const hs=$('hstage');hs.querySelectorAll('.pl,.hlabel').forEach(n=>n.remove());let h='';
 ['alshy','taike','alshy','alshy','taike','alshy'].forEach((k,i)=>{h+=`<div class="pl" style="left:${24+i*10.4}%;top:${40+(i%2)*2}%;width:15%;aspect-ratio:1.25;transform:translate(-50%,-50%) rotate(${90+(i%3-1)*6}deg)">${asyk(k)}</div>`});
 h+=`<div class="pl" style="left:70%;top:76%;width:24%;aspect-ratio:1.25;transform:translate(-50%,-50%) rotate(-16deg)">${asyk('buk',{tint:true})}</div>`;
 h+=`<div class="pl" style="left:28%;top:72%;width:17%;aspect-ratio:1.25;transform:translate(-50%,-50%) rotate(20deg)">${asyk('shik')}</div>`;
 h+=`<span class="hlabel" style="left:50%;top:24%">${esc(t('lblKon'))}</span><span class="hlabel" style="left:70%;top:92%">${esc(t('lblSaka'))}</span><span class="hlabel" style="left:15%;top:88%">${esc(t('lblSh'))}</span>`;
 hs.insertAdjacentHTML('beforeend',h);
}
function renderHub(){
 const pl=(k,x,y,w,r,o={})=>`<div class="pl" style="left:${x}%;top:${y}%;width:${w}%;transform:translate(-50%,-50%) rotate(${r}deg)">${asyk(k,o)}</div>`;
 const G=[
  {h:'#oiyn',T:'g1T',D:'g1D',p:pl('alshy',32,44,56,0)+pl('buk',70,64,58,-12,{tint:true})},
  {h:'#talapai',T:'g2T',D:'g2D',p:pl('buk',24,34,42,10)+pl('shik',56,62,42,-20,{yaw:60})+pl('alshy',80,32,40,30,{yaw:120})+pl('taike',24,78,38,0,{yaw:240})},
  {h:'#jyldam',T:'g3T',D:'g3D',p:pl('shik',40,54,66,0,{yaw:60})+`<span class="hlabel" style="left:78%;top:30%;font-size:28px">30</span>`},
  {h:'#ekeu',T:'g4T',D:'g4D',p:pl('buk',30,56,56,12,{tint:true})+pl('buk',70,50,56,-14,{tint:skById(S.sel==='blue'?'red':'blue').c,yaw:180})}
 ];
 $('ghub').innerHTML=G.map(g=>`<a class="gcard" href="${g.h}"><div class="gp2 earth">${g.p}</div><div class="tx"><h3>${esc(t(g.T))}</h3><p>${esc(t(g.D))}</p><span class="go">${esc(t('play'))}</span></div></a>`).join('');
}

/* =====================================================================
   ALIPPE: cards, explainer, steps, terms
   ===================================================================== */
function renderCards(){
 $('cards').innerHTML=POS.map(p=>`<article class="pc" style="--pc:${p.c}"><div class="pic earth"><span class="vl">${esc(t('fromTop'))}</span>${asyk(p.k)}</div><div class="strip"><div>${face(p.k)}</div><p><span class="grp">${esc(tx(p.g))}</span><br>${esc(t('upLbl'))}: <b>${esc(tx(p.up))}</b></p></div><div class="tx"><div class="row"><h3>${esc(tx(p.n))}</h3><span class="chip">${p.w}%</span></div>${sayBtn(p.k)}<p class="clue">${esc(tx(p.h))}</p><p>${esc(tx(p.d))}</p></div></article>`).join('');
 const T=[{n:'tSaka',d:'tSakaD',p:asyk('buk',{tint:true})},{n:'tKon',d:'tKonD',p:`<div style="position:relative;z-index:1;display:flex;width:96%">${['alshy','taike','alshy'].map(k=>`<div style="flex:1;transform:rotate(90deg)">${asyk(k)}</div>`).join('')}</div>`},{n:'tSh',d:'tShD',p:'<svg viewBox="0 0 100 100" style="position:relative;z-index:1"><ellipse cx="50" cy="52" rx="38" ry="28" fill="none" stroke="#6e5023" stroke-width="3.5" stroke-dasharray="7 6"/></svg>'}];
 $('terms').innerHTML=T.map(x=>`<div class="term"><div class="ti earth">${x.p}</div><div><h3>${esc(t(x.n))}</h3><p>${esc(t(x.d))}</p></div></div>`).join('');
 const st=[{t:'st1t',d:'st1d',k:['ompa']},{t:'st2t',d:'st2d',k:['buk','shik']},{t:'st3t',d:'st3d',k:['alshy','taike']}];
 $('steps').innerHTML=st.map(x=>`<div class="step"><h3>${esc(t(x.t))}</h3><div class="sk">${x.k.map(k=>`<figure>${face(k)}<figcaption style="color:${PK[k].c}">${esc(pn(k))}</figcaption></figure>`).join('')}</div><p>${t(x.d)}</p></div>`).join('');
}
/* live 3D viewer */
function live(cv,o={}){
 const v=A3.Viewer(cv);Object.assign(v.st,{elev:o.elev||40,dist:o.dist||6.2,yaw:25,ty:.6},o.st||{});
 const ro=new ResizeObserver(()=>v.fit());ro.observe(cv);v.fit();
 let drag=null;
 cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,v.st.yaw,v.st.elev];cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!drag)return;v.st.yaw=drag[2]-(e.clientX-drag[0])*.5;v.st.elev=Math.max(4,Math.min(86,drag[3]+(e.clientY-drag[1])*.4));v.draw()});
 const end=()=>drag=null;cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 let anim=0;
 function go(k,a={}){
  const to=A3.qMul(A3.qAx([0,1,0],a.yaw||0),A3.ORI[k]),from=v.st.q.slice(),dur=RM?1:(a.dur||900),hop=a.hop||0,ax=[Math.random()-.5,Math.random()-.5,Math.random()-.5],turns=(a.spin||0)*360,ty0=v.st.ty,ty1=A3.HT[k]/2+.05;
  cancelAnimationFrame(anim);
  return new Promise(res=>{const t0=performance.now();const step=now=>{const q=Math.min(1,(now-t0)/dur),e=1-(1-q)**3;
   v.st.q=A3.qMul(A3.qAx(ax,turns*(1-e)),A3.qSlerp(from,to,e));v.st.lift=hop*4*q*(1-q)*(1+.25*Math.sin(q*9)*(1-q));v.st.ty=ty0+(ty1-ty0)*e;v.draw();
   if(q<1)anim=requestAnimationFrame(step);else{v.st.lift=0;v.draw();res()}};anim=requestAnimationFrame(step)})
 }
 return{v,go};
}
let L3=null,flipK='buk';
function initExplainer(){
 const ft=$('flipTop');
 if(HAS3D){try{ft.innerHTML='<canvas class="live"></canvas>';L3=live(ft.firstChild,{elev:38,dist:6.4});const fb=$('faceBtn');fb.hidden=false;fb.addEventListener('click',()=>{L3.v.st.face=L3.v.st.face?0:1;fb.classList.toggle('on',!!L3.v.st.face);fb.textContent=t(L3.v.st.face?'faceOff':'faceOn');L3.v.draw()})}catch(e){L3=null}}
 $('fbtns').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(b){setF(b.dataset.k,true);sfx.thud()}});
}
function setF(k,anim){
 flipK=k;const p=PK[k];
 $('flipSvg').innerHTML=face(k,{labels:true,all:true});
 if(L3){if(anim)L3.go(k,{hop:1.2,spin:1});else L3.go(k,{dur:1})}else $('flipTop').innerHTML=asyk(k);
 $('flipName').innerHTML=`${esc(tx(p.n))} <span class="grp" style="background:${p.c}">${esc(tx(p.g))}</span> ${sayBtn(k)}`;
 $('flipTxt').textContent=tx(p.d);
 $('fbtns').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
}
function renderExplainer(){
 $('fbtns').innerHTML=POS.map(p=>`<button data-k="${p.k}" style="--pc:${p.c}">${esc(tx(p.n))}</button>`).join('');
 if(L3)$('faceBtn').textContent=t(L3.v.st.face?'faceOff':'faceOn');else $('v3l').textContent=t('fromTop');
 setF(flipK,false);
}

/* =====================================================================
   SIMULATOR
   ===================================================================== */
const die=$('die'),resEl=$('res');
const cnt={};let total=0,since=null,hist=[],busy=false,D3=null;KS.forEach(k=>cnt[k]=0);
function roll(key='w'){let r=Math.random()*100;for(const p of POS){if(r<p[key])return p;r-=p[key]}return PK.buk}
function initSim(){
 if(HAS3D){try{die.innerHTML='<canvas class="live"></canvas>';D3=live(die.firstChild,{elev:42,dist:6.6,st:{tint:sakaC()}});D3.go('buk',{dur:1})}catch(e){D3=null}}
 if(!D3)die.innerHTML=asyk('buk',{tint:true});
 $('spin').addEventListener('click',spinOnce);
 $('x10').addEventListener('click',()=>many(10));$('x100').addEventListener('click',()=>many(100));
 $('reset').addEventListener('click',()=>{if(busy)return;KS.forEach(k=>cnt[k]=0);total=0;since=null;hist=[];if(D3)D3.go('buk',{dur:400});else die.innerHTML=asyk('buk',{tint:true});resEl.innerHTML=`${esc(t('ready'))}<small>${esc(t('cleared'))}</small>`;renderSim()});
}
function rec(p){cnt[p.k]++;total++;if(p.k==='ompa'){since=0;award('ompa')}else if(since!==null)since++;if(p.k==='alshy'){S.simAlshy=(S.simAlshy||0)+1;save();if(S.simAlshy>=10)award('alshy10')}hist.unshift(p.k);hist=hist.slice(0,16)}
function renderSim(first){
 $('tot').textContent=total;$('streak').textContent=since===null?'—':since;
 $('bars').innerHTML=POS.map(p=>{const pc=total?cnt[p.k]/total*100:0;return `<div class="bar"><span class="nm">${esc(tx(p.n))}</span><div class="tr"><div class="fl" style="width:${pc.toFixed(1)}%"></div><div class="ex" style="left:calc(${p.w}% - 1px)"></div></div><span class="v">${pc.toFixed(1)}%<small>${cnt[p.k]} ${esc(t('times'))}</small></span></div>`}).join('');
 $('hist').innerHTML=hist.map(k=>`<span class="${k==='ompa'?'o':''}">${esc(pn(k))}</span>`).join('');
 if(first||!total)resEl.innerHTML=`${esc(t('ready'))}<small>${esc(t('readySub'))}</small>`;
}
const simSub=p=>p.k==='ompa'?t('rare'):t('prob',{p:p.w});
function lockSim(v){busy=v;document.querySelectorAll('#simCtrl button').forEach(b=>b.disabled=v)}
function spinOnce(){
 if(busy)return;const p=roll();lockSim(true);award('first');sfx.whoosh();
 resEl.innerHTML=`&nbsp;<small>${esc(t('spinning'))}</small>`;
 const done=()=>{rec(p);resEl.innerHTML=`${esc(tx(p.n))}<small>${esc(simSub(p))}</small>`;renderSim();lockSim(false);sfx.thud()};
 if(D3){D3.v.st.tint=sakaC();D3.go(p.k,{dur:1400,hop:2.2,spin:3,yaw:Math.random()*60-30}).then(done);return}
 die.classList.remove('spin');void die.offsetWidth;die.classList.add('spin');
 setTimeout(()=>{die.classList.remove('spin');die.innerHTML=asyk(p.k,{tint:true});done()},RM?150:1100);
}
function many(n){if(busy)return;award('first');let last;for(let i=0;i<n;i++){last=roll();rec(last)}if(D3){D3.v.st.tint=sakaC();D3.go(last.k,{dur:350,yaw:Math.random()*60-30})}else die.innerHTML=asyk(last.k,{tint:true});resEl.innerHTML=`${esc(tx(last.n))}<small>${esc(t('lastOf',{n}))}</small>`;renderSim();sfx.click()}

/* =====================================================================
   QUIZ + CERTIFICATE
   ===================================================================== */
const qz=$('quiz');let QZ=null;
function quizStart(){
 QZ={i:0,score:0,ans:[],items:QUIZ.map(q=>{
  if(q.img&&!q.q){const opts=shuffle([q.a,...shuffle(KS.filter(k=>k!==q.a)).slice(0,3)]);return{img:q.img,tint:q.tint,q:t('qHow'),opts:opts.map(k=>({v:k,txt:pn(k)})),ans:q.a,ansTxt:pn(q.a),e:tx(q.e),pos:q.a}}
  const o=tx(q.o),ord=shuffle(o.map((s,i)=>({v:i,txt:s})));return{img:q.img,tint:q.tint,q:tx(q.q),opts:ord,ans:q.ai,ansTxt:o[q.ai],e:tx(q.e)}
 }),yaw:QUIZ.map(()=>rnd([0,180,12,-12]))};
 drawQ();
}
function drawQ(){
 const q=QZ.items[QZ.i],n=QZ.items.length;
 qz.innerHTML=`<div class="qmeta"><span>${esc(t('qOf',{i:QZ.i+1,n}))}</span><span>${esc(t('score'))}: ${QZ.score}</span></div><div class="prog"><i style="width:${QZ.i/n*100}%"></i></div>${q.img?`<div class="zoom earth qimg"><span class="vl">${esc(t('qPic'))}</span>${asyk(q.img,{tint:q.tint?true:undefined,yaw:QZ.yaw[QZ.i]})}</div>`:''}<h3>${esc(q.q)}</h3><div class="opts">${q.opts.map(o=>`<button data-v="${o.v}">${esc(o.txt)}</button>`).join('')}</div><div class="fb" id="fb"></div><div class="ctrl" id="nx"></div>`;
 qz.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>qPick(b.dataset.v)));
}
function qPick(v){
 const q=QZ.items[QZ.i],ok=String(v)===String(q.ans);if(ok)QZ.score++;QZ.ans.push(ok);
 if(ok){sfx.ok();cheer();if(q.pos)gotRight(q.pos)}else{sfx.bad();calm();gotWrong()}
 qz.querySelectorAll('.opts button').forEach(b=>{b.disabled=true;if(String(b.dataset.v)===String(q.ans))b.classList.add('right');else if(b.dataset.v===String(v))b.classList.add('wrong')});
 qz.querySelector('.qmeta span:last-child').textContent=`${t('score')}: ${QZ.score}`;
 $('fb').innerHTML=(ok?`<b>${esc(t('ok'))} </b>`:`<b class="no">${esc(t('bad'))} </b>`)+esc(q.e)+(q.pos?' '+sayBtn(q.pos):'');
 const last=QZ.i===QZ.items.length-1,nb=document.createElement('button');nb.className='main';nb.textContent=t(last?'seeRes':'next');
 nb.addEventListener('click',()=>{if(last)quizEnd();else{QZ.i++;drawQ()}});$('nx').appendChild(nb);nb.focus({preventScroll:true});
}
function quizEnd(){
 const n=QZ.items.length,s=QZ.score,pc=Math.round(s/n*100);addPts(s*10);if(s===n)award('quiz');
 const msg=t(s===n?'qM4':s>=5?'qM3':s>=3?'qM2':'qM1');if(s>=6)mSay(pick(t('mCheer'))+' '+msg,5000);
 qz.innerHTML=`<div class="qmeta"><span>${esc(t('result'))}</span><span>${pc}%</span></div><div class="prog"><i style="width:100%"></i></div><div class="score">${s} / ${n}</div><p style="margin-top:10px;font-size:19px">${esc(msg)}</p><ul class="review">${QZ.items.map((q,i)=>`<li class="${QZ.ans[i]?'y':'n'}">${esc(q.q)} — <b>${esc(q.ansTxt)}</b></li>`).join('')}</ul>${s>=6?`<div class="certf"><h3>${esc(t('certT'))}</h3><label for="certNm" class="small">${esc(t('certName'))}</label><input type="text" id="certNm" maxlength="40" value="${esc(S.name||'')}"><button class="gold" id="certB">${esc(t('certBtn'))}</button></div>`:''}<div class="ctrl"><button class="main" id="again">${esc(t('again'))}</button></div>`;
 $('again').addEventListener('click',quizStart);
 if(s>=6)$('certB').addEventListener('click',()=>{const nm=$('certNm').value.trim();if(!nm){$('certNm').focus();return}S.name=nm;save();makeCert(nm,s,n)});
}
async function makeCert(nm,s,n){
 try{await document.fonts.load('900 40px Rubik');await document.fonts.load('700 20px Nunito')}catch(e){}
 const W=1600,H=1130,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 g.fillStyle='#fbf5e6';g.fillRect(0,0,W,H);
 g.strokeStyle='#06324a';g.lineWidth=28;g.strokeRect(34,34,W-68,H-68);g.strokeStyle='#f2b705';g.lineWidth=5;g.strokeRect(70,70,W-140,H-140);
 const horn=(x,y,sx,sy)=>{g.save();g.translate(x,y);g.scale(sx,sy);g.strokeStyle='#f2b705';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(0,90);g.bezierCurveTo(0,40,-50,10,-80,34);g.bezierCurveTo(-104,52,-86,88,-62,76);g.bezierCurveTo(-44,66,-56,46,-68,52);g.moveTo(0,90);g.bezierCurveTo(0,40,50,10,80,34);g.bezierCurveTo(104,52,86,88,62,76);g.bezierCurveTo(44,66,56,46,68,52);g.stroke();g.restore()};
 horn(200,110,1,1);horn(W-200,110,1,1);horn(200,H-110,1,-1);horn(W-200,H-110,1,-1);
 g.textAlign='center';g.fillStyle='#4d5d6c';g.font='700 34px Nunito, sans-serif';g.fillText(t('certSub'),W/2,210);
 g.fillStyle='#06324a';g.font='900 110px Rubik, sans-serif';g.fillText(t('certTitle'),W/2,330);
 g.fillStyle='#c08a00';g.font='900 52px Rubik, sans-serif';g.fillText(t('certRank'),W/2,410);
 g.fillStyle='#10233a';let fs=96;g.font=`800 ${fs}px Rubik, sans-serif`;while(g.measureText(nm).width>W-420&&fs>40){fs-=4;g.font=`800 ${fs}px Rubik, sans-serif`}g.fillText(nm,W/2,560);
 g.strokeStyle='#f2b705';g.lineWidth=3;g.beginPath();g.moveTo(W/2-420,595);g.lineTo(W/2+420,595);g.stroke();
 g.fillStyle='#4d5d6c';g.font='700 38px Nunito, sans-serif';const line=t('certLine',{s,n});
 const words=line.split(' ');let ln='',y=670;for(const w of words){const tt=ln?ln+' '+w:w;if(g.measureText(tt).width>W-480){g.fillText(ln,W/2,y);ln=w;y+=52}else ln=tt}g.fillText(ln,W/2,y);
 const d=new Date();g.textAlign='left';g.fillStyle='#10233a';g.font='700 32px Nunito, sans-serif';g.fillText(`${t('certDate')}: ${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`,170,H-170);
 g.textAlign='right';g.fillText(t('mName'),W-170,H-170);
 if(HAS3D){try{const im=new Image();im.src=A3.snap('buk',{tint:skById('gold').c});await im.decode();g.drawImage(im,W/2-150,H-330,300,225)}catch(e){}}
 const url=c.toDataURL('image/png');
 const b=modal(`<img src="${url}" alt="${esc(t('certTitle'))} — ${esc(nm)}"><p class="small">${esc(t('certHint'))}</p><div class="ctrl"><button class="gold" id="cpI">${esc(t('copyImg'))}</button><button data-close>${esc(t('close'))}</button></div>`);
 b.querySelector('#cpI').addEventListener('click',async e=>{try{const bl=await (await fetch(url)).blob();await navigator.clipboard.write([new ClipboardItem({'image/png':bl})]);e.target.textContent=t('copied')}catch(err){e.target.disabled=true}});
 sfx.ach();
}

/* =====================================================================
   GAME 1: ASYK ATU (1 or 2 players)
   ===================================================================== */
const field=$('field'),aim=$('aim'),gp=$('gp'),fire=$('fire'),fmsg=$('fmsg');
const SLOTS=[27,38.5,50,61.5,73],ROWY=40,TOL=4.2,MAX=10;
const G={st:'intro',duo:false,round:0,sc:[0,0],correct:0,hits:0,hitRun:0,won:[],seen:{},kon:[],saka:null,land:null,ax:50,raf:0,ctx:null,hint:false,t0:0};
const pl=i=>G.duo?((i?S.p2:S.p1)||t(i?'p2':'p1')):t('p1');
const cur=()=>G.duo?(G.round-1)%2:0;
const tintOf=i=>i===0?sakaC():skById(S.sel==='blue'?'red':'blue').c;
function el(html,cls,x,y,rot=0){const d=document.createElement('div');d.className='ak '+cls;d.innerHTML=html;place(d,x,y,rot);field.appendChild(d);return d}
function place(d,x,y,rot=0,sc=1){d.style.left=x+'%';d.style.top=y+'%';d.style.transform=`translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`;d._x=x;d._y=y}
function fly(d,frames,dur){
 const kf=frames.map(f=>({left:f[0]+'%',top:f[1]+'%',transform:`translate(-50%,-50%) rotate(${f[2]||0}deg) scale(${f[3]||1})`}));
 const a=d.animate(kf,{duration:RM?1:dur,easing:'cubic-bezier(.25,.7,.3,1)',fill:'forwards'});
 return a.finished.then(()=>{const l=frames[frames.length-1];place(d,l[0],l[1],l[2]||0,l[3]||1);a.cancel()});
}
function fillKon(){SLOTS.forEach((x,i)=>{if(!G.kon[i]){const k=Math.random()<.5?'alshy':'taike';G.kon[i]=el(asyk(k),'kon',x,ROWY+(i%2),90+(Math.random()*10-5))}})}
function hud(){
 $('hR').textContent=`${G.round} / ${MAX}`;$('hS').textContent=G.sc[0];$('hS2').textContent=G.sc[1];$('hC').textContent=G.correct;
 $('hP1n').textContent=G.duo?pl(0):t('pts');$('hP2n').textContent=pl(1);
 document.getElementById('v-oiyn').classList.toggle('duo',G.duo);
 $('tray').innerHTML=G.won.map(k=>`<span>${asyk(k)}</span>`).join('')||`<em class="small" style="color:#bcd3de">${esc(t('none'))}</em>`;
}
function gIntro(duo){
 G.st='intro';G.duo=!!duo;fire.disabled=true;aim.classList.add('off');cancelAnimationFrame(G.raf);fmsg.textContent='';
 G.kon.forEach(d=>d&&d.remove());G.kon=[];if(G.land){G.land.remove();G.land=null}fillKon();
 if(!G.saka)G.saka=el(asyk('buk',{tint:tintOf(0)}),'saka',50,90);else{G.saka.innerHTML=asyk('buk',{tint:tintOf(0)});G.saka.classList.remove('land');place(G.saka,50,90)}
 G.round=0;G.sc=[0,0];G.correct=0;G.won=[];hud();
 gp.innerHTML=`<h3>${esc(t('howT'))}</h3><ol class="rules">${t('rules')}</ol><p class="small">${esc(t('ptsInfo'))}</p><p class="small" style="font-weight:800;color:var(--ink)">${esc(t('mode'))}</p><div class="seg" id="gMode"><button data-m="1" class="${G.duo?'':'on'}">${esc(t('mode1'))}</button><button data-m="2" class="${G.duo?'on':''}">${esc(t('mode2'))}</button></div><div class="names" id="gNames" ${G.duo?'':'hidden'}><input type="text" id="gp1" maxlength="16" placeholder="${esc(t('p1'))}" value="${esc(S.p1)}" aria-label="${esc(t('p1'))}"><input type="text" id="gp2" maxlength="16" placeholder="${esc(t('p2'))}" value="${esc(S.p2)}" aria-label="${esc(t('p2'))}"></div><button class="gold" id="gStart">${esc(t('start'))}</button>`;
 $('gMode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;G.duo=b.dataset.m==='2';$('gMode').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));$('gNames').hidden=!G.duo;hud()});
 $('gStart').addEventListener('click',()=>{if(G.duo){S.p1=$('gp1').value.trim();S.p2=$('gp2').value.trim();save()}gBegin()});
}
function gBegin(){G.round=0;G.sc=[0,0];G.correct=0;G.hits=0;G.hitRun=0;G.won=[];G.seen={};KS.forEach(k=>G.seen[k]={n:0,c:0});G.kon.forEach(d=>d&&d.remove());G.kon=[];if(G.land){G.land.remove();G.land=null}gNext()}
function gNext(){
 if(G.land){G.land.remove();G.land=null}
 if(G.round>=MAX)return gFinish();
 G.round++;fillKon();const i=cur();
 G.saka.innerHTML=asyk('buk',{tint:tintOf(i)});G.saka.classList.remove('land');place(G.saka,50,90,0);
 hud();fmsg.textContent=G.duo?t('turn',{p:pl(i)}):'';
 gp.innerHTML=`<p class="tag">${esc(t('round'))} ${G.round}${G.duo?' · '+esc(t('turn',{p:pl(i)})):''}</p><h3>${esc(t('aimT'))}</h3><p class="small">${esc(t('aimL'))}</p><div class="zoom earth">${asyk('buk',{tint:tintOf(i)})}</div><p class="small" style="text-align:center">${esc(t('yourSaka'))}</p>`;
 mBub.hidden=true;G.st='aim';aim.classList.remove('off');fire.disabled=false;G.t0=performance.now();cancelAnimationFrame(G.raf);G.raf=requestAnimationFrame(gLoop);
}
function gLoop(ts){if(G.st!=='aim')return;const per=Math.max(1.3,2.6-.13*(G.round-1)),q=(ts-G.t0)/1000;G.ax=14+72*(.5-.5*Math.cos(2*Math.PI*q/per));aim.style.left=G.ax+'%';G.raf=requestAnimationFrame(gLoop)}
function tumble(d,f){let n=0;const id=RM?0:setInterval(()=>{d.innerHTML=f(KS[n++%5])},90);return()=>clearInterval(id)}
async function gShoot(){
 if(G.st!=='aim')return;G.st='fly';cancelAnimationFrame(G.raf);fire.disabled=true;aim.classList.add('off');sfx.whoosh();
 const x=G.ax,hi=SLOTS.findIndex((s,i)=>G.kon[i]&&Math.abs(s-x)<=TOL),pos=roll('gw'),i=cur();
 gp.innerHTML=`<h3>${esc(t('flying'))}</h3>`;
 if(hi>=0){
  const tg=G.kon[hi];G.kon[hi]=null;G.hits++;G.hitRun++;if(G.hitRun>=5)award('sniper');
  await fly(G.saka,[[50,90,0],[x,ROWY+2,540,.9]],420);sfx.click();fmsg.textContent=t('hitMsg');
  const lx=Math.min(84,Math.max(16,x+(Math.random()*36-18))),ly=60+Math.random()*12;
  fly(G.saka,[[x,ROWY+2,540,.9],[x+(Math.random()*8-4),ROWY+12,600,1]],400);
  tg.classList.remove('kon');tg.classList.add('land');
  const stop=tumble(tg,k=>asyk(k,{yaw:rnd([0,90,180,270])}));
  await fly(tg,[[tg._x,tg._y,90],[(tg._x+lx)/2,ROWY-14,500,1.7],[lx,ly,1080+Math.random()*30-15,1.25]],1000);
  stop();tg.innerHTML=asyk(pos.k);G.land=tg;sfx.thud();gAsk({hit:true,pos,i});
 }else{
  G.hitRun=0;const ly=12+Math.random()*8;
  const stop=tumble(G.saka,k=>asyk(k,{tint:tintOf(i)}));
  await fly(G.saka,[[50,90,0],[(50+x)/2,52,500,1.4],[x,ly,1080+Math.random()*30-15,1.15]],950);
  stop();G.saka.innerHTML=asyk(pos.k,{tint:tintOf(i)});G.saka.classList.add('land');sfx.thud();fmsg.textContent=t('missMsg');gAsk({hit:false,pos,i});
 }
}
function gAsk(c){
 G.ctx=c;G.st='ask';G.hint=false;if(c.pos.k==='ompa')award('ompa');
 const opts=shuffle([c.pos,...shuffle(POS.filter(p=>p.k!==c.pos.k)).slice(0,3)]);
 const pic=c.hit?asyk(c.pos.k):asyk(c.pos.k,{tint:tintOf(c.i)});
 gp.innerHTML=`<p class="tag ${c.hit?'':'miss'}">${esc(t(c.hit?'hitTag':'missTag'))}${G.duo?' · '+esc(pl(c.i)):''}</p><h3>${esc(t(c.hit?'hitQ':'missQ'))}</h3><div class="zoom earth big"><span class="vl">${esc(t('closer'))}</span>${pic}</div><div class="opts big">${opts.map(p=>`<button data-k="${p.k}">${esc(tx(p.n))}</button>`).join('')}</div><button id="hintB">${esc(t('hint'))}</button><div class="fb" id="gfb"></div>`;
 if(c.hit){G.sc[c.i]+=5;addPts(5)}hud();
 gp.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>gAnswer(b.dataset.k)));
 $('hintB').addEventListener('click',e=>{G.hint=true;e.target.disabled=true;$('gfb').innerHTML=`<b style="color:var(--sky)">${esc(t('hintLbl'))} </b>${esc(tx(c.pos.h))}`});
 gp.querySelector('.opts button').focus({preventScroll:true});
}
function gAnswer(k){
 if(G.st!=='ask')return;G.st='done';
 const c=G.ctx,ok=k===c.pos.k,me=PK[k],add=ok?(G.hint?5:10):0;
 G.seen[c.pos.k].n++;if(ok){G.seen[c.pos.k].c++;G.correct++;G.sc[c.i]+=add;addPts(add);sfx.ok();cheer();gotRight(c.pos.k)}else{sfx.bad();calm();gotWrong()}
 if(c.hit)G.won.push(c.pos.k);hud();
 gp.querySelectorAll('.opts button').forEach(b=>{b.disabled=true;if(b.dataset.k===c.pos.k)b.classList.add('right');else if(b.dataset.k===k)b.classList.add('wrong')});
 $('hintB').remove();
 $('gfb').innerHTML=ok?`<b>${esc(t('rightIs',{n:tx(c.pos.n)}))}</b> ${esc(tx(c.pos.d))} ${sayBtn(c.pos.k)}<div class="zoom earth" style="margin-top:10px;aspect-ratio:2">${face(c.pos.k,{labels:true,all:true})}</div>`
  :`<b class="no">${t('wrongIs',{n:esc(tx(c.pos.n)),m:esc(tx(me.n))})}</b><div class="cmp" style="margin-top:10px"><figure><div class="zoom earth">${asyk(c.pos.k)}</div>${esc(tx(c.pos.n))} ✓</figure><figure><div class="zoom earth">${asyk(k)}</div>${esc(tx(me.n))}</figure></div><p style="margin-top:8px">${esc(tx(c.pos.h))}</p>`;
 const nb=document.createElement('button');nb.className='gold';nb.textContent=t(G.round>=MAX?'seeRes':'nextShot');nb.addEventListener('click',gNext);gp.appendChild(nb);nb.focus({preventScroll:true});
}
function gFinish(){
 G.st='end';fire.disabled=true;aim.classList.add('off');fmsg.textContent=t('over');hud();sfx.ach();
 let head;
 if(G.duo){award('duel');head=G.sc[0]===G.sc[1]?t('draw'):t('winner',{p:pl(G.sc[0]>G.sc[1]?0:1)});mSay(head,5000);head=`<div class="score" style="font-size:clamp(30px,5vw,44px)">${esc(head)}</div><p class="small">${esc(pl(0))}: <b>${G.sc[0]}</b> · ${esc(pl(1))}: <b>${G.sc[1]}</b></p>`}
 else head=`<div class="score">${G.sc[0]}</div>`;
 const msg=t(G.correct===MAX?'gM4':G.correct>=7?'gM3':G.correct>=4?'gM2':'gM1');
 gp.innerHTML=`<p class="tag">${esc(t('result'))}</p>${head}<p class="small">${esc(t('gStat',{c:G.correct,n:MAX,h:G.hits,w:G.won.length}))}</p><p style="font-size:18px">${esc(msg)}</p><table class="rs"><thead><tr><th>${esc(t('tblPos'))}</th><th style="text-align:right">${esc(t('tblSeen'))}</th><th style="text-align:right">${esc(t('tblOk'))}</th></tr></thead><tbody>${POS.map(p=>`<tr><td>${esc(tx(p.n))}</td><td class="n">${G.seen[p.k].n}</td><td class="n">${G.seen[p.k].c}</td></tr>`).join('')}</tbody></table><div class="ctrl"><button class="gold" id="again2">${esc(t('playAgain'))}</button><button id="toAl">${esc(t('toAl'))}</button></div>`;
 $('again2').addEventListener('click',()=>gIntro(G.duo));$('toAl').addEventListener('click',()=>{location.hash='alippe'});
}
fire.addEventListener('click',gShoot);
field.addEventListener('pointerdown',()=>{if(G.st==='aim')gShoot()});

/* =====================================================================
   GAME 2: KHAN TALAPAI
   ===================================================================== */
const tf=$('tfield'),tp=$('tp'),tmsg=$('tmsg');
const TP={st:'intro',round:0,max:5,score:0,col:0,items:[],target:null,left:0,end:0,raf:0,dur:12000};
function tHud(){$('tR').textContent=`${TP.round} / ${TP.max}`;$('tS').textContent=TP.score;$('tC').textContent=TP.col;$('tB').textContent=S.best.talapai||0}
function tClear(){TP.items.forEach(o=>o.el.remove());TP.items=[]}
function tIntro(){
 TP.st='intro';cancelAnimationFrame(TP.raf);tClear();TP.round=0;TP.score=0;TP.col=0;tmsg.textContent='';tHud();
 tp.innerHTML=`<div class="khan"><div class="kp earth">${asyk('buk',{tint:skById('gold').c})}</div><div><span class="small" style="color:#bcd3de">${esc(t('tKhan'))}</span><b>${esc(t('tT'))}</b></div></div><ol class="rules">${t('tRules')}</ol><button class="gold" id="tGo">${esc(t('tStart'))}</button>`;
 $('tGo').addEventListener('click',()=>{TP.round=0;TP.score=0;TP.col=0;tRound()});
}
function spots(n){const r=[];let tries=0;while(r.length<n&&tries<3000){tries++;const x=12+Math.random()*76,y=16+Math.random()*68;const dx=(x-50)/44,dy=(y-50)/40;if(dx*dx+dy*dy>1)continue;if(r.every(p=>Math.hypot((p[0]-x)*1.45,p[1]-y)>21))r.push([x,y])}return r}
async function tRound(){
 TP.round++;tClear();tHud();TP.st='throw';tmsg.textContent='';
 const target=Math.random()<.12?'ompa':rnd(['alshy','taike','buk','shik']);TP.target=target;
 const nT=target==='ompa'?2:2+(Math.random()*2|0),N=9;
 const ks=[...Array(nT)].map(()=>target);while(ks.length<N){const p=roll('gw');if(p.k!==target)ks.push(p.k)}
 const sp=spots(N),others=ks.filter(k=>k!==target),list=shuffle([...ks.filter(k=>k===target),...others.slice(0,Math.max(0,sp.length-nT))]);
 tp.innerHTML=`<p class="tag">${esc(t('tRound',{i:TP.round,n:TP.max}))}</p><h3>${esc(t('tThrow'))}…</h3>`;
 sfx.whoosh();
 const proms=list.map((k,j)=>{const b=document.createElement('button');b.className='ta';b.setAttribute('aria-label',t('brand')+' '+(j+1));const yaw=rnd(YAWS);b.innerHTML=asyk(k,{yaw});b.style.left='50%';b.style.top='108%';tf.appendChild(b);const o={k,el:b,done:false,yaw};TP.items.push(o);b.addEventListener('click',()=>tTap(o));
  const [x,y]=sp[j],rot=Math.random()*40-20;
  const a=b.animate([{left:'50%',top:'108%',transform:'translate(-50%,-50%) rotate(0) scale(.6)'},{left:(50+x)/2+'%',top:(y-18)+'%',transform:`translate(-50%,-50%) rotate(${360+rot}deg) scale(1.3)`},{left:x+'%',top:y+'%',transform:`translate(-50%,-50%) rotate(${720+rot}deg) scale(1)`}],{duration:RM?1:700+Math.random()*350,delay:RM?0:j*45,easing:'cubic-bezier(.25,.7,.3,1)',fill:'forwards'});
  return a.finished.then(()=>{b.style.left=x+'%';b.style.top=y+'%';b.style.transform=`translate(-50%,-50%) rotate(${rot}deg)`;a.cancel();if(j%3===0)sfx.click()})});
 await Promise.all(proms);
 mBub.hidden=true;TP.left=TP.items.filter(o=>o.k===target).length;TP.st='play';TP.end=performance.now()+TP.dur;
 tp.innerHTML=`<p class="tag">${esc(t('tRound',{i:TP.round,n:TP.max}))}</p><div class="khan"><div class="kp earth">${asyk('buk',{tint:skById('gold').c})}</div><div><span class="small" style="color:#bcd3de">${esc(t('tKhan'))}</span><b>${esc(t('tCollect',{n:tx(PK[target].n)}))}</b></div></div><div>${sayBtn(target)}</div><div class="tbar"><i id="tbar" style="width:100%"></i></div><p class="small" id="tLeft">${esc(t('tLeft',{n:TP.left}))}</p>`;
  TP.raf=requestAnimationFrame(tTick);
}
function tTick(now){if(TP.st!=='play')return;const r=Math.max(0,TP.end-now)/TP.dur,b=$('tbar');if(b){b.style.width=(r*100)+'%';b.classList.toggle('low',r<.3)}if(r<=0)return tEndRound(false);TP.raf=requestAnimationFrame(tTick)}
function tTap(o){
 if(TP.st!=='play'||o.done)return;
 if(o.k===TP.target){o.done=true;TP.left--;TP.score+=3;TP.col++;addPts(3);sfx.ok();gotRight(o.k);
  const a=o.el.animate([{opacity:1},{transform:'translate(-50%,-50%) scale(1.5)',opacity:0}],{duration:RM?1:350,fill:'forwards'});a.finished.then(()=>o.el.remove());
  $('tLeft').textContent=t('tLeft',{n:TP.left});tHud();if(TP.left<=0)tEndRound(true);
 }else{TP.score=Math.max(0,TP.score-2);sfx.bad();gotWrong();o.el.classList.remove('bad');void o.el.offsetWidth;o.el.classList.add('bad');tmsg.textContent=t('tWrongTap',{n:tx(PK[o.k].n)});clearTimeout(o.tm);o.tm=setTimeout(()=>{o.el.classList.remove('bad');if(TP.st==='play')tmsg.textContent=''},1100);tHud()}
}
function tEndRound(all){
 TP.st='between';cancelAnimationFrame(TP.raf);const missed=TP.items.filter(o=>o.k===TP.target&&!o.done);missed.forEach(o=>o.el.classList.add('miss'));
 tmsg.textContent=all?t('tAll'):t('tTime');if(all){sfx.ach();cheer()}else sfx.bad();
 const last=TP.round>=TP.max;
 tp.innerHTML=`<p class="tag">${esc(t('tRound',{i:TP.round,n:TP.max}))}</p><h3>${esc(all?t('tAll'):t('tTime'))}</h3>${missed.length?`<p>${esc(t('tMissed',{n:missed.length}))} — ${esc(tx(PK[TP.target].n))}</p><div class="cmp"><figure><div class="zoom earth">${asyk(TP.target)}</div>${esc(tx(PK[TP.target].n))}</figure></div><p class="small">${esc(tx(PK[TP.target].h))}</p>`:''}<button class="gold" id="tNx">${esc(t(last?'seeRes':'tNext'))}</button>`;
 $('tNx').addEventListener('click',()=>last?tFinish():tRound());$('tNx').focus({preventScroll:true});
}
function tFinish(){
 TP.st='end';tClear();tmsg.textContent=t('over');S.tTot=(S.tTot||0)+TP.col;save();if(S.tTot>=20)award('khan');
 const nb=TP.col>(S.best.talapai||0);if(nb){S.best.talapai=TP.col;save()}tHud();
 tp.innerHTML=`<p class="tag">${esc(t('tRes'))}</p><div class="score">${TP.score}</div><p style="font-size:18px">${esc(t('tGot',{n:TP.col}))}${nb?' — '+esc(t('sNewBest')):''}</p><p class="small">${esc(t('tBest',{n:S.best.talapai||0}))}</p><button class="gold" id="tAg">${esc(t('playAgain'))}</button>`;
 $('tAg').addEventListener('click',()=>{TP.round=0;TP.score=0;TP.col=0;tRound()});sfx.ach();
}

/* =====================================================================
   GAME 3: 30 SECONDS
   ===================================================================== */
const SP={st:'intro',sc:0,run:0,end:0,raf:0,k:null,mist:[],lock:false,last:0};
function sIntro(){
 SP.st='intro';cancelAnimationFrame(SP.raf);$('sTm').textContent='30';$('sSc').textContent='0';$('sBe').textContent=S.best.speed||0;$('sbar').style.width='100%';
 $('spic').innerHTML=asyk('shik',{yaw:60});
 $('sPanel').innerHTML=`<button class="gold" id="sGo" style="margin-top:16px;width:100%;min-height:64px;font-size:24px">${esc(t('sStart'))}</button>`;
 $('sGo').addEventListener('click',sStart);
}
function sStart(){
 mBub.hidden=true;SP.st='play';SP.sc=0;SP.run=0;SP.mist=[];SP.end=performance.now()+30000;SP.last=30;$('sSc').textContent='0';
 $('sPanel').innerHTML=`<div class="sbig" id="sBtns">${POS.map((p,i)=>`<button data-k="${p.k}" style="--pc:${p.c}">${esc(tx(p.n))}</button>`).join('')}</div><p class="small" style="margin-top:8px">1–5</p>`;
 $('sBtns').addEventListener('click',e=>{const b=e.target.closest('button');if(b)sAns(b.dataset.k)});
 sNew();SP.raf=requestAnimationFrame(sTick);
}
function sNew(){let p;do{p=roll('gw')}while(p.k===SP.k&&Math.random()<.6);SP.k=p.k;$('spic').innerHTML=asyk(p.k,{yaw:rnd(YAWS)});SP.lock=false}
function sTick(now){if(SP.st!=='play')return;const ms=Math.max(0,SP.end-now),s=Math.ceil(ms/1000);$('sbar').style.width=(ms/300)+'%';$('sbar').classList.toggle('low',ms<8000);if(s!==SP.last){SP.last=s;$('sTm').textContent=s;if(s<=5&&s>0)sfx.tick()}if(ms<=0)return sEnd();SP.raf=requestAnimationFrame(sTick)}
function sAns(k){
 if(SP.st!=='play'||SP.lock)return;const sp=$('spic');
 if(k===SP.k){SP.sc++;SP.run++;$('sSc').textContent=SP.sc;sfx.ok();gotRight(k);sp.classList.add('flash-ok');setTimeout(()=>sp.classList.remove('flash-ok'),180);sNew()}
 else{SP.run=0;SP.mist.push([SP.k,k]);sfx.bad();gotWrong();SP.lock=true;sp.classList.add('flash-bad');sp.insertAdjacentHTML('beforeend',`<span class="fmsg" style="top:auto;bottom:10px">${esc(t('tWrongTap',{n:tx(PK[SP.k].n)}))}</span>`);setTimeout(()=>{sp.classList.remove('flash-bad');if(SP.st==='play')sNew()},750)}
}
function sEnd(){
 SP.st='end';cancelAnimationFrame(SP.raf);$('sTm').textContent='0';$('sbar').style.width='0%';sfx.ach();
 const nb=SP.sc>(S.best.speed||0);if(nb){S.best.speed=SP.sc;save()}$('sBe').textContent=S.best.speed||0;addPts(SP.sc*2);if(SP.sc>=15)award('speed15');
 if(nb&&SP.sc>0)mSay(t('sNewBest')+' '+pick(t('mCheer')),4000);
 const ms=SP.mist.slice(-8);
 $('sPanel').innerHTML=`<h3 style="margin-top:16px">${esc(t('sEnd'))}</h3><div class="score">${SP.sc}</div><p style="font-size:18px">${esc(t('sRes',{n:SP.sc}))}${nb&&SP.sc?' — '+esc(t('sNewBest')):''}</p><p class="small" style="font-weight:800;margin-top:10px">${esc(t('sMist'))}</p>${ms.length?`<div class="mist">${ms.map(([a,b])=>`<figure><div class="zoom earth">${asyk(a)}</div>${esc(tx(PK[a].n))} ✓<br><span style="color:var(--red)">${esc(tx(PK[b].n))} ✗</span></figure>`).join('')}</div>`:`<p>${esc(t('sNoMist'))}</p>`}<button class="gold" id="sAg" style="margin-top:14px">${esc(t('sAgain'))}</button>`;
 $('sAg').addEventListener('click',sStart);
}

/* keyboard for games */
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea'))return;
 if(e.code==='Space'&&G.st==='aim'&&VIEW==='oiyn'){e.preventDefault();gShoot()}
 if(VIEW==='jyldam'&&SP.st==='play'&&/^[1-5]$/.test(e.key)){sAns(KS[+e.key-1])}
});

/* =====================================================================
   EXPERIMENT
   ===================================================================== */
KS.forEach(k=>{S.exp[k]=S.exp[k]||0});
function renderExp(){
 $('tally').innerHTML=POS.map(p=>`<button data-k="${p.k}" style="--pc:${p.c}"><span class="tp earth">${asyk(p.k)}</span><b>${esc(tx(p.n))}</b><small>${S.exp[p.k]} ${esc(t('times'))}</small></button>`).join('');
 const n=KS.reduce((a,k)=>a+S.exp[k],0),sim={};KS.forEach(k=>sim[k]=0);(S.expSim||[]).forEach(k=>{if(sim[k]!=null)sim[k]++});
 $('eTot').textContent=n;
 $('eLeg').innerHTML=`<span><i style="background:var(--ink)"></i>${esc(t('eMine'))}</span><span><i style="background:var(--gold)"></i>${esc(t('eExp'))}</span><span><i style="background:var(--sky)"></i>${esc(t('eSim'))}</span>`;
 const pc=(a,b)=>b?a/b*100:0;
 $('eBars').innerHTML=POS.map(p=>{const m=pc(S.exp[p.k],n),s=pc(sim[p.k],n);return `<div class="cb"><div class="nm"><span style="color:${p.c}">${esc(tx(p.n))}</span><span class="small">${S.exp[p.k]} ${esc(t('times'))}</span></div><div class="rw"><span>${esc(t('eMine'))}</span><div class="tr"><i style="width:${m}%;background:${p.c}"></i></div><span class="v">${m.toFixed(0)}%</span></div><div class="rw"><span>${esc(t('eExp'))}</span><div class="tr"><i style="width:${p.w}%;background:var(--gold)"></i></div><span class="v">${p.w}%</span></div><div class="rw"><span>${esc(t('eSimS'))}</span><div class="tr"><i style="width:${s}%;background:var(--sky)"></i></div><span class="v">${s.toFixed(0)}%</span></div></div>`}).join('');
 let c;if(!n)c=t('eC0');else if(n<30)c=t('eC1',{n});else{const top=KS.slice().sort((a,b)=>S.exp[b]-S.exp[a])[0];c=t('eC2',{p:esc(tx(PK[top].n)),v:pc(S.exp[top],n).toFixed(0)})+(n<50?' '+t('eC1',{n}):'')}
 $('eConc').innerHTML=c;
}
$('tally').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;const k=b.dataset.k;S.exp[k]++;S.expLog.push(k);S.expSim=S.expSim||[];S.expSim.push(roll().k);save();sfx.click();if(k==='ompa')award('ompa');if(S.expLog.length>=50)award('sci');renderExp()});
$('eUndo').addEventListener('click',()=>{const k=S.expLog.pop();if(!k)return;S.exp[k]=Math.max(0,S.exp[k]-1);(S.expSim||[]).pop();save();renderExp()});
$('eReset').addEventListener('click',()=>confirmBox(t('eReset')+'?',()=>{KS.forEach(k=>S.exp[k]=0);S.expLog=[];S.expSim=[];save();renderExp()}));
$('eCopy').addEventListener('click',async e=>{const n=KS.reduce((a,k)=>a+S.exp[k],0);const txt=[`${t('eT')} — ${t('eTotal')}: ${n}`,`${t('ePos')}\t${t('eCnt')}\t${t('eMine')}\t${t('eExp')}`,...POS.map(p=>`${tx(p.n)}\t${S.exp[p.k]}\t${n?(S.exp[p.k]/n*100).toFixed(1):0}%\t${p.w}%`)].join('\n');try{await navigator.clipboard.writeText(txt);e.target.textContent=t('eCopied');setTimeout(()=>e.target.textContent=t('eCopy'),1800)}catch(err){modal(`<pre style="white-space:pre-wrap">${esc(txt)}</pre><button data-close>${esc(t('close'))}</button>`)}});

/* =====================================================================
   HISTORY
   ===================================================================== */
function renderHist(){
 $('tl').innerHTML=HIST.map(h=>`<article class="hc"><span class="yr">${esc(tx(h.y))}</span><h3>${esc(tx(h.t))}</h3><p>${tx(h.d)}</p><p class="src">${esc(t('hSrc'))}: <a href="${h.u}" target="_blank" rel="noopener">${esc(h.s.split(';')[0])}</a>${h.u2?`, <a href="${h.u2}" target="_blank" rel="noopener">${esc(h.s.split(';')[1].trim())}</a>`:''}</p></article>`).join('');
 const p=(k,x,y,w,r,o={})=>`<div class="pl" style="left:${x}%;top:${y}%;width:${w}%;transform:translate(-50%,-50%) rotate(${r}deg)">${asyk(k,o)}</div>`;
 $('hpic').innerHTML=p('alshy',30,40,40,-8)+p('shik',70,36,40,14,{yaw:120})+p('buk',50,72,44,0,{tint:skById('gold').c});
 $('hendMsg').textContent=t('hEnd');
}
new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&VIEW==='main'){award('hist');$('hendMsg').hidden=false}},{threshold:1}).observe($('hEnd'));

/* =====================================================================
   COLLECTION
   ===================================================================== */
function renderJinaq(){
 $('jPts').textContent=S.pts;
 const nx=SK.find(s=>s.need>S.pts),pv=SK.filter(s=>s.need<=S.pts).pop();
 $('jProg').style.width=nx?((S.pts-pv.need)/(nx.need-pv.need)*100)+'%':'100%';
 $('jNext').textContent=nx?t('jNext',{n:nx.need-S.pts}):t('jAll');
 $('sakas').innerHTML=SK.map(s=>{const un=S.pts>=s.need,sel=S.sel===s.id;return `<div class="sk3 ${un?'':'lock'} ${sel?'sel':''}"><div class="sp earth">${asyk('buk',{tint:s.c,yaw:sel?0:30})}</div><div class="tx"><b>${esc(t('sakaN')[s.id])}</b>${un?`<button data-s="${s.id}" ${sel?'disabled':''}>${esc(t(sel?'jSelected':'jSel'))}</button>`:`<span class="small">${esc(t('jNeed',{n:s.need}))}</span>`}</div></div>`}).join('');
 const A=t('ach');$('achs').innerHTML=Object.keys(ACHC).map(id=>`<div class="ach ${S.ach[id]?'':'lock'}">${medal(id)}<div><b>${esc(A[id][0])}</b><span>${esc(A[id][1])}</span></div></div>`).join('');
}
$('sakas').addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(!b)return;S.sel=b.dataset.s;save();sfx.ok();renderJinaq();renderHero();renderHub();renderCards();if(D3){D3.v.st.tint=sakaC();D3.v.draw()}else if(!busy)die.innerHTML=asyk('buk',{tint:true});if(G.st==='intro'&&G.saka)G.saka.innerHTML=asyk('buk',{tint:tintOf(0)})});
$('jReset').addEventListener('click',()=>confirmBox(t('jResetQ'),()=>{S.pts=0;S.ach={};S.sel='red';S.best={speed:0,talapai:0};S.okPos={};S.simAlshy=0;save();ptsBadge();renderJinaq();renderAll()}));

/* =====================================================================
   ROUTING
   ===================================================================== */
let VIEW='main';const GV=['oiyn','talapai','jyldam','jinaq'];const greeted={};
function route(){
 const h=location.hash.slice(1),v=h==='ekeu'?'oiyn':GV.includes(h)?h:'main';
 if(VIEW==='oiyn'&&v!=='oiyn'&&G.st==='aim')cancelAnimationFrame(G.raf);
 if(VIEW==='talapai'&&v!=='talapai'&&TP.st!=='intro'&&TP.st!=='end')tIntro();
 if(VIEW==='jyldam'&&v!=='jyldam'&&SP.st==='play')sIntro();
 VIEW=v;document.body.classList.toggle('ingame',['oiyn','talapai','jyldam'].includes(v));document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+h||(v!=='main'&&a.getAttribute('href')==='#oiyndar'&&['oiyn','talapai','jyldam'].includes(v))));
 if(v==='oiyn'){if(h==='ekeu'||G.st==='intro'||G.st==='end')gIntro(h==='ekeu'?true:G.duo);else if(G.st==='aim'){G.t0=performance.now();G.raf=requestAnimationFrame(gLoop)}}
 if(v==='talapai'&&TP.st==='intro')tIntro();
 if(v==='jyldam'&&SP.st!=='play')sIntro();
 if(v==='jinaq')renderJinaq();
 if(v==='main'){const tg=h&&document.getElementById(h);if(tg)requestAnimationFrame(()=>tg.scrollIntoView());else window.scrollTo(0,0)}else window.scrollTo(0,0);
 const pg=v==='main'?(h==='tarih'||h==='tajiribe'?h:null):v;
 if(pg&&!greeted[pg]){greeted[pg]=1;const m=t('mPage')[pg];if(m)setTimeout(()=>{if(!playing())mSay(m,5000)},500)}
}
addEventListener('hashchange',route);

/* =====================================================================
   RENDER ALL (language change)
   ===================================================================== */
function renderAll(){
 applyStatic();renderHero();renderHub();renderCards();renderExplainer();renderSim(true);quizStart();renderExp();renderHist();
 gIntro(G.duo);tIntro();sIntro();if(VIEW==='jinaq')renderJinaq();
 $('mName').textContent=t('mName');mBub.hidden=true;
}

/* init */
initExplainer();initSim();renderAll();route();
setTimeout(()=>{if(!greeted.hello){greeted.hello=1;mSay(t('mGreet'),7000)}},1200);
}
