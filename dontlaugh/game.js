// Don't Laugh. All face reading happens on this device; no picture is ever stored or sent.
const $=i=>document.getElementById(i),all=s=>[...document.querySelectorAll(s)],rnd=a=>a[Math.random()*a.length|0],clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const TURN=30,GAP=10,LIMIT={easy:.5,normal:.36,strict:.22},HOLD=450;   // seconds, seconds, smile rise that counts, how long it must last (ms)
const store={get(k,d){try{return JSON.parse(localStorage.getItem('dl-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('dl-'+k,JSON.stringify(v))}catch{}}};
const S={n:store.get('n',2),names:store.get('names',[]),level:store.get('level','normal'),mute:store.get('mute',false)};
let run=0;const sleep=ms=>new Promise(r=>setTimeout(r,ms));

// Taps: answer on finger or pencil lift, so a tiny slide of an Apple Pencil doesn't cancel the press
let last=0;   // shared, so one press can never also hit a button on the screen it opens
function tap(el,fn){let down=null;const go=e=>{if(el.disabled||Date.now()-last<(e.type=='click'?450:120))return;last=Date.now();unlock();if(!el.matches('#stage'))play('tap');fn(e)};
 el.addEventListener('pointerdown',e=>{down=e.pointerId});el.addEventListener('pointercancel',()=>down=null);
 el.addEventListener('pointerup',e=>{if(down!==e.pointerId)return;down=null;const r=el.getBoundingClientRect();if(e.clientX>r.left-20&&e.clientX<r.right+20&&e.clientY>r.top-20&&e.clientY<r.bottom+20)go(e)});
 el.addEventListener('click',go)}

/* ---------- Mort ---------- */
const POSES=['m0','m1','m2','blink','smug','roar'];
for(const m of all('.mort'))m.innerHTML=POSES.map(p=>`<img data-p="${p}" src="img/${p}.webp" alt="" ${p=='m0'?'class="on"':''}>`).join('');
let pose='';function setPose(p){if(p==pose)return;pose=p;for(const i of all('.mort img'))i.classList.toggle('on',i.dataset.p==p)}
let mood='m0',nextBlink=2000;setPose('m0');

/* ---------- sound ---------- */
let AC,out,ana,adata,voiceOn=0,faking=false;const raw={},buf={},live=new Set();
const files=['tap','tick','ding','chuckle','roar','buzzer','rimshot','roll','fanfare','whoosh',...SOUNDS.map(s=>s[1])];
if(RECORDED)files.push(...JOKES.map(j=>'v-'+j[1]),...Object.values(HOST).flat().map(h=>'v-'+h[0]));
for(const f of files)raw[f]=fetch(`snd/${f}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>null);
function unlock(){if(!AC){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.gain.value=S.mute?0:1;out.connect(AC.destination);ana=AC.createAnalyser();ana.fftSize=512;adata=new Uint8Array(512);ana.connect(out);
  for(const f of files)raw[f].then(b=>b&&AC.decodeAudioData(b,d=>buf[f]=d,()=>{}));
  try{speechSynthesis.speak(new SpeechSynthesisUtterance(' '))}catch{}}
 if(AC.state!='running'&&!T.held)AC.resume?.()}
function play(f,vol=1,talk=false){return new Promise(res=>{const b=buf[f];if(!AC||!b)return res(0);const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=vol;s.connect(g);g.connect(talk?ana:out);live.add(s);s.onended=()=>{live.delete(s);if(talk)voiceOn--;res(b.duration)};if(talk)voiceOn++;s.start()})}
function hush(){for(const s of live)try{s.stop()}catch{}live.clear();try{speechSynthesis.cancel()}catch{}faking=false;caption('')}
let sv;function pickVoice(){try{const v=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));sv=v.find(x=>/Evan|Tom|Aaron|Fred|Daniel|Nathan/i.test(x.name))||v.find(x=>/US/.test(x.lang))||v[0]}catch{}}
pickVoice();try{speechSynthesis.onvoiceschanged=pickVoice}catch{}
function caption(t){$('cap').textContent=t;$('cap').style.display=t?'block':'none'}
async function say([id,text]){const my=run,len=900+text.length*62;
 if(S.mute)caption(text);
 if(RECORDED&&buf['v-'+id]){await play('v-'+id,1,true)}
 else if(S.mute||!sv){if(!S.mute)caption(text);faking=true;await sleep(len);if(my==run)faking=false}
 else await new Promise(r=>{const u=new SpeechSynthesisUtterance(text);u.voice=sv;u.lang=sv.lang;u.pitch=.75;u.rate=.98;const d=()=>{faking=false;r()};u.onstart=()=>faking=true;u.onend=u.onerror=d;setTimeout(d,len+2500);speechSynthesis.speak(u)});
 if(my==run)setTimeout(()=>my==run&&caption(''),700)}
function sndLabel(){for(const b of all('.snd'))b.textContent=S.mute?'Sound is off':'Sound is on';if(out)out.gain.value=S.mute?0:1}
for(const b of all('.snd'))tap(b,()=>{S.mute=!S.mute;store.set('mute',S.mute);if(S.mute)try{speechSynthesis.cancel()}catch{}sndLabel()});sndLabel();

/* ---------- face reader ---------- */
const vid=$('vid');let stream,reader,prog=0,failed;
const F={ok:false,s:0,at:0,pts:null};   // latest reading: s = how much smile, 0..1
async function grab(url,size,part,base){const r=await fetch(url);if(!r.ok)throw Error(url);const rd=r.body.getReader(),c=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;c.push(value);n+=value.length;prog=base+part*Math.min(1,n/size)}return new Blob(c,{type:url.endsWith('wasm')?'application/wasm':''})}
const loading=(async()=>{const[m,w,mod]=await Promise.all([grab('mp/face_landmarker.task',3758596,.2,0),grab('mp/vision_wasm_internal.wasm',13793926,.7,.2),import('./mp/vision_bundle.mjs')]);
 reader=await mod.FaceLandmarker.createFromOptions({wasmLoaderPath:new URL('mp/vision_wasm_internal.js',location.href).href,wasmBinaryPath:URL.createObjectURL(w)},
  {baseOptions:{modelAssetBuffer:new Uint8Array(await m.arrayBuffer()),delegate:'CPU'},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true});prog=1})();
loading.catch(e=>{failed=e;console.error('face reader',e)});
async function openCam(){if(stream?.getVideoTracks()[0]?.readyState=='live')return;
 if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'NoCamera'});
 stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480}}});vid.srcObject=stream;await vid.play().catch(()=>{})}
function closeCam(){stream?.getTracks().forEach(t=>t.stop());stream=null;vid.srcObject=null;F.ok=false;F.pts=null}
let lastRead=0,lastVT=-1;
function read(now){if(!reader||!stream||vid.readyState<2||now-lastRead<50||vid.currentTime===lastVT)return;lastRead=now;lastVT=vid.currentTime;
 let r;try{r=reader.detectForVideo(vid,now)}catch(e){return}
 const p=r.faceLandmarks?.[0],b=r.faceBlendshapes?.[0]?.categories;F.at=now;
 if(!p||!b){F.ok=false;F.pts=null;return}
 const v=n=>b.find(c=>c.categoryName==n)?.score||0;F.s=(v('mouthSmileLeft')+v('mouthSmileRight'))/2;
 const w=p[454].x-p[234].x,turn=(p[1].x-p[234].x)/(w||1);F.w=Math.abs(w);F.pts=p;F.ok=turn>.17&&turn<.83&&F.w>.09}
const tiny=document.createElement('canvas');tiny.width=tiny.height=16;const tc=tiny.getContext('2d',{willReadFrequently:true});
function dark(){try{tc.drawImage(vid,0,0,16,16);const d=tc.getImageData(0,0,16,16).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]*.3+d[i+1]*.6+d[i+2]*.1;return s/256<38}catch{return false}}

/* ---------- mirror with funhouse effects ---------- */
const gc=$('gl'),oc=$('ov'),ox=oc.getContext('2d'),gl=gc.getContext('webgl',{preserveDrawingBuffer:true});let U,gag='',gagT=0,goog=[{x:0,y:0,vx:0,vy:0},{x:0,y:0,vx:0,vy:0}],prevEye=null;
if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();
 gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
 gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 p;uniform sampler2D v;uniform vec2 S,L,R,M,C;uniform vec4 K;uniform float f,k,t,g;
 vec4 tex(vec2 q){q/=S;q=K.xy+q*K.zw;q.x=1.-q.x;return texture2D(v,q);}
 vec2 mag(vec2 q,vec2 c,float r,float a){vec2 d=q-c;float l=length(d)/r;if(l<1.){float w=1.-l*l;d*=1.-a*w*w;}return c+d;}
 void main(){vec2 q=p*S;vec4 o;
 if(g<.5){o=tex(q);}
 else if(g<1.5){q=mag(q,L,f*.62,k*.68);q=mag(q,R,f*.62,k*.68);o=tex(q);}
 else if(g<2.5){q=mag(q,L,f*.42,-k*1.5);q=mag(q,R,f*.42,-k*1.5);q=mag(q,M,f*.7,-k*2.2);o=tex(q);}
 else if(g<3.5){q=mag(q,M,f*1.05,k*.74);o=tex(q);}
 else if(g<4.5){q=mag(q,C-vec2(0.,f*.35),f*2.,k*(.62+.08*sin(t*5.)));o=tex(q);}
 else if(g<5.5){vec2 d=q-C;float w=exp(-dot(d,d)/(f*f*5.));q.x=C.x+d.x*(1.+k*1.9*w);o=tex(q);}
 else if(g<6.5){vec2 d=q-C;float w=exp(-dot(d,d)/(f*f*5.))*k;q.x+=sin(d.y/f*5.+t*7.)*f*.17*w;q.y+=sin(d.x/f*4.+t*5.)*f*.12*w;o=tex(q);}
 else if(g<7.5){vec2 d=q-C;float a=k*3.14159+sin(t*2.2)*.35*k;mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 e=d/vec2(f*.98,f*1.22);float w=1.-smoothstep(.80,1.,length(e));o=mix(tex(q),tex(C+m*d),w);}
 else{o=tex(q);for(int i=0;i<2;i++){vec2 c=i==0?L:R;vec2 d=q-c;float w=(1.-smoothstep(.72,1.,length(d/vec2(f*.46,f*.30))))*k;o=mix(o,tex(M+d*1.12),w);}}
 gl_FragColor=vec4(o.rgb,1.);}`));gl.linkProgram(P);gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 U={};for(const n of['S','L','R','M','C','K','f','k','t','g'])U[n]=gl.getUniformLocation(P,n)}
const WARP={eyes:1,tiny:2,mouth:3,balloonhead:4,skinny:5,jelly:6,spin:7,moutheyes:8};
const sm={};function smooth(k,x,y){const o=sm[k]||(sm[k]={x,y});o.x+=(x-o.x)*.5;o.y+=(y-o.y)*.5;return[o.x,o.y]}
function mirror(now){if(vid.readyState<2||!stream)return;const r=$('mir').getBoundingClientRect(),q=Math.min(1.5,devicePixelRatio||1,900/Math.max(r.width,r.height)),W=Math.max(2,r.width*q|0),H=Math.max(2,r.height*q|0);
 if(gc.width!=W||gc.height!=H){gc.width=oc.width=W;gc.height=oc.height=H;for(const k in sm)delete sm[k]}
 const va=vid.videoWidth/vid.videoHeight,ca=W/H,kw=va>ca?ca/va:1,kh=va>ca?1:va/ca,kx=(1-kw)/2,ky=(1-kh)/2;
 const at=i=>[(1-F.pts[i].x-kx)/kw*W,(F.pts[i].y-ky)/kh*H];
 let L=[0,0],R=[0,0],M=[0,0],C=[0,0],f=1;
 if(F.pts){const e=(a,b)=>{const A=at(a),B=at(b);return[(A[0]+B[0])/2,(A[1]+B[1])/2]};L=smooth('L',...e(33,133));R=smooth('R',...e(362,263));M=smooth('M',...e(13,14));C=smooth('C',...e(168,2));const a=at(234),b=at(454);f=smooth('f',Math.hypot(a[0]-b[0],a[1]-b[1])/2,0)[0]}
 const k=gag&&F.pts?clamp((now-gagT)/900):0;
 if(gl){gl.viewport(0,0,W,H);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,vid);gl.uniform2f(U.S,W,H);gl.uniform2f(U.L,...L);gl.uniform2f(U.R,...R);gl.uniform2f(U.M,...M);gl.uniform2f(U.C,...C);gl.uniform4f(U.K,kx,ky,kw,kh);gl.uniform1f(U.f,f);gl.uniform1f(U.k,k*k*(3-2*k));gl.uniform1f(U.t,now/1000%1000);gl.uniform1f(U.g,k?WARP[gag]||0:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 ox.clearRect(0,0,W,H);if(!gl){ox.save();ox.scale(-1,1);ox.drawImage(vid,kx*vid.videoWidth,ky*vid.videoHeight,kw*vid.videoWidth,kh*vid.videoHeight,-W,0,W,H);ox.restore()}
 if(!k)return;const ang=Math.atan2(R[1]-L[1],R[0]-L[0])+(R[0]<L[0]?Math.PI:0),pop=k<1?1+.3*Math.sin(k*Math.PI):1;
 if(gag=='googly'){const mv=prevEye?[L[0]-prevEye[0],L[1]-prevEye[1]]:[0,0];prevEye=[...L];[L,R].forEach((c,i)=>{const g=goog[i],rad=f*(i?.36:.44)*k*pop,pr=rad*.5,lim=rad-pr;g.vx=(g.vx-mv[0]*.9)*.93+Math.sin(now/(170+i*60))*lim*.05;g.vy=(g.vy-mv[1]*.9+lim*.09)*.93;g.x+=g.vx;g.y+=g.vy;const l=Math.hypot(g.x,g.y);if(l>lim){g.x*=lim/l;g.y*=lim/l;g.vx*=-.55;g.vy*=-.55}
   ox.save();ox.translate(...c);ox.shadowColor='#0009';ox.shadowBlur=rad*.3;ox.shadowOffsetY=rad*.12;const gr=ox.createRadialGradient(-rad*.3,-rad*.35,rad*.1,0,0,rad);gr.addColorStop(0,'#fff');gr.addColorStop(.75,'#f4f1ea');gr.addColorStop(1,'#bdb6a8');ox.fillStyle=gr;ox.beginPath();ox.arc(0,0,rad,0,7);ox.fill();ox.shadowColor='transparent';ox.fillStyle='#0c0a0b';ox.beginPath();ox.arc(g.x,g.y,pr,0,7);ox.fill();ox.fillStyle='#fffc';ox.beginPath();ox.ellipse(-rad*.38,-rad*.5,rad*.24,rad*.13,-.6,0,7);ox.fill();ox.restore()})}
 if(gag=='mustache'){const grow=k*(1+Math.min(1.5,(now-gagT)/4200)),w=f*.95*grow,h=f*.36*(.7+.3*grow),wig=Math.sin(now/130)*.05;ox.save();ox.translate(M[0],M[1]-f*.13);ox.rotate(ang+wig);ox.shadowColor='#000a';ox.shadowBlur=f*.08;ox.shadowOffsetY=f*.04;for(const s of[-1,1]){ox.save();ox.scale(s,1);const g=ox.createLinearGradient(0,-h*.5,0,h*.6);g.addColorStop(0,'#6b3a17');g.addColorStop(1,'#1d0d05');ox.fillStyle=g;ox.beginPath();ox.moveTo(0,-h*.30);ox.bezierCurveTo(w*.25,-h*.75,w*.55,h*.35,w*.92,-h*.15);ox.bezierCurveTo(w*1.12,-h*.5,w*.98,-h*1.05,w*.78,-h*.80);ox.bezierCurveTo(w*1.18,-h*1.35,w*1.42,-h*.25,w*1.02,h*.28);ox.bezierCurveTo(w*.65,h*.75,w*.2,h*.62,0,h*.10);ox.fill();ox.shadowColor='transparent';ox.strokeStyle='#a4683555';ox.lineWidth=Math.max(1,f*.012);for(let i=0;i<6;i++){ox.beginPath();ox.moveTo(w*.05,-h*.22+i*h*.07);ox.bezierCurveTo(w*.3,-h*.45+i*h*.17,w*.55,h*.3+i*h*.06,w*.95,-h*.05+i*h*.05);ox.stroke()}ox.restore()}ox.restore()}}

/* ---------- decks: every bit is used once before any comes back ---------- */
const BITS=[...JOKES.map(([l,id,t])=>({l,k:'joke',id,t})),...SOUNDS.map(([l,id])=>({l,k:'sound',id})),...GAGS.map(([l,id])=>({l,k:'gag',id}))];
const mixup=a=>{for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const decks=store.get('decks',{});let used=new Set();
function deal(l,avoid){let d=(decks[l]||[]).filter(id=>BITS.some(b=>b.id==id&&b.l==l)&&!used.has(id));
 const find=(d,strict)=>d.find(id=>!strict||BITS.find(b=>b.id==id).k!=avoid);
 let id=find(d,true);if(!id){const rest=mixup(BITS.filter(b=>b.l==l&&!used.has(b.id)&&!d.includes(b.id)).map(b=>b.id));d=[...d,...rest];id=find(d,true)||d[0]}
 decks[l]=d.filter(x=>x!=id);used.add(id);store.set('decks',decks);return BITS.find(b=>b.id==id)}

/* ---------- screens ---------- */
let cur='home';function go(id){cur=id;for(const s of all('.scr'))s.classList.toggle('on',s.id==id);$('pause').classList.remove('on')}
const nm=i=>(S.names[i]||'').trim()||'Player '+(i+1);
$('count').innerHTML=[1,2,3,4,5,6].map(n=>`<button data-v="${n}">${n}</button>`).join('');
$('names').innerHTML=[0,1,2,3,4,5].map(i=>`<input id="p${i}" maxlength="12" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Name of player ${i+1}" placeholder="Player ${i+1}">`).join('');
all('#names input').forEach((e,i)=>{e.value=S.names[i]||'';e.oninput=()=>{S.names[i]=e.value;store.set('names',S.names)};e.onkeydown=k=>k.key=='Enter'&&e.blur();e.onblur=()=>scrollTo(0,0)});
function menu(){for(const b of all('#count button'))b.setAttribute('aria-pressed',b.dataset.v==S.n);for(const b of all('#level button'))b.setAttribute('aria-pressed',b.dataset.v==S.level);all('#names input').forEach((e,i)=>e.disabled=i>=S.n)}
for(const b of all('#count button'))tap(b,()=>{S.n=+b.dataset.v;store.set('n',S.n);menu()});for(const b of all('#level button'))tap(b,()=>{S.level=b.dataset.v;store.set('level',S.level);menu()});menu();
function home(){run++;hush();T.on=T.held=false;AC?.resume?.();closeCam();wipe();gag='';mood='m0';lock?.release?.().catch(()=>{});lock=null;go('home')}
for(const b of all('.home'))tap(b,home);
let lock;async function awake(){try{lock=await navigator.wakeLock?.request('screen')}catch{}}

tap($('play'),()=>{document.activeElement?.blur?.();game()});
tap($('again'),()=>game());
function game(){G={i:0,res:[]};used=new Set();awake();stream?intro():explain()}
let G={i:0,res:[]};
function explain(){go('ask');mood='smug';$('ld').hidden=true;$('askH').textContent='Mort needs to see you';$('askP').textContent='The game uses the camera to catch you smiling. Nothing is saved or sent. When Safari asks, tap Allow.';$('askGo').textContent='Turn on the camera';askDo=start}
let askDo=()=>{};tap($('askGo'),()=>askDo());
async function start(){const my=++run;$('askGo').disabled=true;try{await openCam()}catch(e){if(my!=run)return;$('askGo').disabled=false;
  const none=/NoCamera|NotFound|Overconstrained/.test(e.name),busy=/NotReadable|Abort/.test(e.name);mood='m0';$('askH').textContent=none?'No camera here':busy?'The camera is busy':'The camera is blocked';
  $('askP').textContent=none?'Open this page in Safari on an iPhone or iPad with a front camera.':busy?'Close any other app that is using the camera, then try again.':'On your iPhone or iPad, open Settings, then Apps, Safari, Camera, and pick Ask or Allow. Then come back and try again.';$('askGo').textContent='Try again';return}
 $('askGo').disabled=false;if(my!=run){closeCam();return}intro()}
async function intro(){const my=++run;
 if(!reader){go('ask');mood='m0';$('askH').textContent='Mort is warming up';$('askP').textContent='Loading the face reader. This takes longer the first time.';$('ld').hidden=false;$('askGo').disabled=true;$('askGo').textContent='One moment';
  while(!reader&&!failed){$('ld').firstChild.style.width=prog*100+'%';await sleep(120);if(my!=run){$('askGo').disabled=false;return}}
  $('askGo').disabled=false;if(failed){$('askH').textContent="The face reader didn't load";$('askP').textContent='Check the internet connection, then try again.';$('ld').hidden=true;$('askGo').textContent='Reload';askDo=()=>location.reload();return}}
 wipe();mood='smug';$('nextH').textContent=G.i?`Pass it to ${nm(G.i)}`:S.n>1?`${nm(0)}, you're up`:'Ready for Mort?';go('next')}
tap($('ready'),()=>turn());

/* ---------- a turn ---------- */
const T={on:false,held:false};
function overlay(h,p,soft,bar){$('over').className=h?'on'+(soft?' soft':''):'';$('ovH').textContent=h||'';$('ovP').textContent=p||'';$('ovB').style.display=bar==null?'none':'block';if(bar!=null)$('ovB').firstChild.style.width=bar*100+'%'}
async function turn(){const my=++run;hush();gag='';try{await openCam()}catch{explain();return}if(my!=run)return;
 go('show');setMeter(0);$('clock').textContent=TURN;$('clock').className='big';mood='m0';Object.assign(T,{on:false,phase:'cal',base:[],calT:0,t:0,over:0,ema:0,peak:0,away:0,strikes:0,lost:false,held:false,bit:0,last:performance.now(),kind:''});
 T.on=true;say(HOST.start[0])}
function setMeter(v){$('meter').querySelector('i').style.transform=`scaleX(${clamp(v)})`;$('pct').textContent=Math.round(clamp(v)*100)+'%'}
const median=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
let darkT=0,isDark=false,seenAt=0;
function tick(now){const dt=Math.min(100,now-T.last);T.last=now;if(T.held)return;
 const fresh=F.at!=seenAt;seenAt=F.at;const face=F.ok&&now-F.at<500;
 if(now-darkT>700){darkT=now;isDark=dark()}
 if(T.phase=='cal'){
  if(!face){T.base=[];T.calT=0;overlay(isDark?"It's too dark in here":'Where are you?',isDark?'Turn on a light or face a window.':F.pts?'Look straight at the screen and come a little closer.':'Get your whole face in the mirror.');return}
  T.calT+=dt;if(fresh)T.base.push(F.s);const left=3000-T.calT;overlay('Poker face!',isDark?'More light would help Mort see you.':'Hold still. Learning your normal face.',true,T.calT/3000);
  if(left<=0){const b=median(T.base);if(T.base.length<8||b>.42){T.base=[];T.calT=0;if(b>.42){overlay("That's already a smile",'Relax your mouth and try again.');T.held=true;const my=run;setTimeout(()=>{if(my==run&&!$('pause').classList.contains('on'))T.held=false},1600)}return}
   T.b=b;T.phase='go';overlay('');play('ding')}
  return}
 // face hidden or turned away: stop the clock and the act
 if(!face){T.away+=dt;if(T.away>600&&!T.lost){T.lost=true;T.strikes++;try{speechSynthesis.cancel()}catch{}if(T.strikes>=3){finish('away');return}AC?.suspend?.();overlay('Hey! Eyes up here!',isDark?"It's too dark to see you. Find some light.":`The clock is stopped. ${T.strikes==1?'Do it twice more':'Do it once more'} and you're out.`);mood='m0'}return}
 if(T.lost){T.lost=false;AC?.resume?.();overlay('')}T.away=0;
 T.t+=dt/1000;const left=TURN-T.t;$('clock').textContent=Math.max(0,Math.ceil(left));$('clock').className='big'+(left<=5?' hot':'');
 if(left<=5&&Math.ceil(left)!=T.tk){T.tk=Math.ceil(left);play('tick')}
 if(T.bit<TURN/GAP&&T.t>=T.bit*GAP)perform(T.bit++);
 const v=clamp((F.s-T.b)/LIMIT[S.level],0,1.4);T.ema+=(v-T.ema)*(1-Math.exp(-dt/110));setMeter(T.ema);T.peak=Math.max(T.peak,Math.min(1,T.ema));
 T.over=T.ema>=.97?T.over+dt:Math.max(0,T.over-dt*2);
 if(T.over>=HOLD-110){finish('smile');return}
 if(left<=0)finish('stone')}
async function perform(i){const my=run;hush();gag='';prevEye=null;const b=deal(i+1,T.kind);T.kind=b.k;T.b0=b;const ok=()=>my==run&&T.on&&T.b0==b;
 if(b.k=='joke'){mood='m0';await say([b.id,b.t]);if(!ok())return;mood='smug';play(Math.random()<.5?'rimshot':'chuckle',.6)}
 else if(b.k=='sound'){mood='smug';if(S.mute)caption('('+b.id+')');await play(b.id,1);if(!ok())return;caption('');mood='m0';await sleep(500);if(!ok())return;mood='smug';play('chuckle',.55)}
 else{mood='smug';play('whoosh',.7);gag=b.id;gagT=performance.now()}}
function shot(){const c=$('shot'),x=c.getContext('2d'),m=Math.min(gc.width,gc.height);c.width=c.height=Math.min(640,m);const s=c.width/m;x.drawImage(gc,-(gc.width-m)/2*s,-(gc.height-m)/2*s,gc.width*s,gc.height*s);x.drawImage(oc,-(gc.width-m)/2*s,-(gc.height-m)/2*s,gc.width*s,gc.height*s)}
function wipe(){const c=$('shot');c.width=c.height=1}   // the caught picture is gone before the next turn
async function finish(why){T.on=false;const my=++run;hush();AC?.resume?.();const secs=Math.min(TURN,Math.round(T.t*10)/10);
 if(why!='stone')shot();G.res.push({p:G.i,t:secs,stone:why=='stone',peak:T.peak});gag='';overlay('');
 $('bust').classList.toggle('stone',why=='stone');$('bustH').textContent=why=='stone'?'Stone Face!':why=='away'?'No hiding!':'Busted!';$('bustH').classList.remove('slam');void $('bustH').offsetWidth;$('bustH').classList.add('slam');
 $('bustT').textContent=why=='stone'?`${S.n>1?nm(G.i)+' made':'You made'} it the full ${TURN} seconds. Closest to a smile: ${Math.round(T.peak*100)}%`:why=='away'?`${S.n>1?nm(G.i):'You'} looked away three times. Lasted ${secs.toFixed(1)} seconds`:`${S.n>1?nm(G.i):'You'} lasted ${secs.toFixed(1)} seconds`;
 $('bustGo').textContent=G.i+1<S.n?`Next: ${nm(G.i+1)}`:'See the results';mood='roar';go('bust');
 play(why=='stone'?'fanfare':'buzzer');await sleep(why=='stone'?1500:650);if(my!=run)return;if(why!='stone')play('roar',.8);await say(rnd(HOST[why=='stone'?'stone':why=='away'?'away':'bust']))}
tap($('bustGo'),()=>{run++;hush();wipe();if(++G.i<S.n)intro();else results()});
const better=(a,b)=>b.t-a.t||a.peak-b.peak;
async function results(){const my=++run;closeCam();const r=[...G.res].sort(better),w=r[0];mood='roar';
 if(S.n>1){const tie=r[1]&&r[1].t==w.t&&Math.round(r[1].peak*100)==Math.round(w.peak*100);
  $('endH').textContent=tie?"It's a tie!":`${nm(w.p)} wins!`;$('endP').textContent=tie?'Nobody blinked first. Play it again.':r[1]&&r[1].t==w.t?`Same time, but ${nm(w.p)} came least close to smiling.`:'Winner of the Stone Face trophy.'}
 else{const old=store.get('best-'+S.level,null),nw=!old||better(w,old)<0;if(nw)store.set('best-'+S.level,{t:w.t,peak:w.peak});const show=x=>x.t>=TURN?`${TURN} seconds, ${Math.round(x.peak*100)}% smirk`:`${x.t.toFixed(1)} seconds`;
  $('endH').textContent=nw?'New personal best!':'Tough crowd!';$('endP').textContent=nw?(old?`You beat ${show(old)}.`:'Now try to beat it.'):`Your best on ${S.level} is ${show(old)}.`}
 const b=$('board');b.textContent='';r.forEach((x,i)=>{const d=document.createElement('div');for(const t of[i+1,nm(x.p),x.t>=TURN?`${TURN}s, ${Math.round(x.peak*100)}% smirk`:x.t.toFixed(1)+'s']){const s=document.createElement('span');s.textContent=t;d.append(s)}b.append(d)});
 go('end');play('fanfare');if(S.n>1){await sleep(2300);if(my==run)say(HOST.win[0])}}

/* ---------- pause ---------- */
function hold(){if(!T.on||$('pause').classList.contains('on'))return;T.held=true;AC?.suspend?.();try{speechSynthesis.cancel()}catch{}$('pause').classList.add('on')}
tap($('stage'),hold);
tap($('resume'),async()=>{$('pause').classList.remove('on');try{await openCam();await vid.play()}catch{explain();return}T.held=false;T.away=0;T.last=performance.now();if(!T.lost)AC?.resume?.()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hold();else if(cur!='home')awake()});

/* ---------- every frame ---------- */
function frame(now){requestAnimationFrame(frame);
 if(cur=='show'){if(!T.held){read(now);mirror(now)}if(T.on)tick(now)}
 let m=mood;if(voiceOn>0&&ana){ana.getByteTimeDomainData(adata);let p=0;for(const v of adata)p=Math.max(p,Math.abs(v-128));m=p>34?'m2':p>9?'m1':'m0'}
 else if(faking){const q=Math.sin(now/61)+Math.sin(now/97);m=q>.7?'m2':q>-.6?'m1':'m0'}
 else if(m=='m0'){if(now>nextBlink)m='blink';if(now>nextBlink+130)nextBlink=now+1800+Math.random()*3200}
 setPose(m)}
requestAnimationFrame(frame);
window.DL={S,T,F,G:()=>G,run:()=>run,used:()=>used,setGag:g=>{gag=g;gagT=performance.now()},go,results,ready:()=>!!reader};
