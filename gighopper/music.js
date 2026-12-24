"use strict";
/* Gig Hopper music: public-domain tunes, played by instrument models and bands written in code. */
const MUSIC=(()=>{
const SR=44100;
/* each bar holds 4 "pulses": bass on 1 and 3, guitar strum on 2 and 4 */
const TUNES=[
{id:'cabbage',name:'Boil Them Cabbage Down',by:'Traditional',key:'D',bpm:100,units:4,
 parts:{A:"f f/f/ f f|g g/g/ g g|f f/f/ f f|e4|f f/f/ f f|g g/g/ g g|f2 e2|d4",
        V:"A A/A/ A A|B B/B/ B B|A A/A/ A F|E4|A A/A/ A A|B B/B/ B B|A c/c/ e c|d4",
        B:"d d/d/ f A|d3 A|d d/d/ c B|A3 A|d d/d/ d d|B B/B/ B B|A c/c/ e c|d4"},
 chords:{A:"D|G|D|A|D|G|D A|D",V:"D|G|D|A|D|G|A|D",B:"D|D|D G|A|D|G|A|D"},form:"AVBAB"},
{id:'cripple',name:'Cripple Creek',by:'Traditional',key:'A',bpm:150,units:8,
 parts:{A:"a2 a2 ecec|defd e2 fg|agaf ecec|=c^cec A2 fg|a2 a2 ecec|defd e2 e2|(3B=c^c ec BAFF|E2 (3F=G^G A2 A2",
        B:"=c^cec decd|=c^cec E2 AB|=c^cec BAFF|E2 (3F=G^G A2 A2|=c^cec decd|=c^cec E2 AB|=c^cec BAFF|E2 (3F=G^G A4"},
 chords:{A:"A|D A|A|A|A|D A|E|E A",B:"A|A E|A E|E A|A|A E|A E|E A"},form:"ABAB"},
{id:'joe',name:'Old Joe Clark',by:'Traditional',key:'Am',bpm:172,units:8,
 parts:{A:"e2 f2 g2 af|efed c2 d2|e2 f2 g2 af|e2 ef e2 cd|e2 f2 g2 af|efed c2 A2|cBAc B2 AG|A4 A2 z2",
        B:"A2 Ac B2 cd|efed c2 BA|A2 AB c2 BA|G4 G2 EF|A2 Ac B2 cd|efed c2 A2|cBAc B2 AG|A4 A4"},
 chords:{A:"A|A|A|E|A|A|A G|A",B:"A|A|A|G|A|A|A G|A"},form:"AABBAB"},
/* Blue Note Alley */
{id:'saints',stop:'jazz',name:'When the Saints',by:'Traditional',key:'G',bpm:184,units:8,swing:.3,
 parts:{A:"z2 G2 B2 c2|d8|z2 G2 B2 c2|d8|z2 G2 B2 c2|d4 B4|G4 B4|A8|z2 B2 B2 A2|G6 G2|B4 d4|d2 c6|z4 B2 c2|d4 B4|G4 A4|G8",
        V:"z2 GA B2 c2|d2 e2 d4|z2 GA B2 c2|d2 ef e2 d2|z2 GA B2 c2|d2 BA G2 B2|G2 AB A2 G2|A4 A2 AB|c2 B2 AB A2|G4 G2 GA|B2 d2 d2 d2|d2 c4 e2|e2 dc B2 c2|d2 e2 d2 B2|G2 B2 A2 A2|G8"},
 chords:{A:"G|G|G|G|G|G|G|D7|G|G7|G7|C|C|G|D7|G",V:"G|G|G|G|G|G|G|D7|G|G7|G7|C|C|G|D7|G"},form:"AVA"},
{id:'entertainer',stop:'jazz',name:'The Entertainer',by:'Scott Joplin, 1902',key:'C',bpm:150,units:8,
 parts:{A:"E c2 E c2 Ec|c4 z cd^d|ecd e2 B d2|c6 D^D|E c2 E c2 Ec|c6 AG|^FAc e2 dcA|d6 D^D|E c2 E c2 Ec|c4 z cd^d|ecd e2 B d2|c6 cd|ecd e2 cdc|ecd e2 cdc|ecd e2 B d2|c6 D^D"},
 chords:{A:"C C7|F C|C G7|C|C C7|F C|D7|G7|C C7|F C|C G7|C|C C7|F Fm|C G7|C"},form:"AA"},
{id:'jingle',stop:'jazz',name:'Jingle Bells',by:'James Pierpont, 1857',key:'G',bpm:200,units:8,swing:.3,
 parts:{V:"D2 B2 A2 G2|D6 DD|D2 B2 A2 G2|E8|E2 c2 B2 A2|F8|d2 d2 c2 A2|B8|D2 B2 A2 G2|D8|D2 B2 A2 G2|E6 E2|E2 c2 B2 A2|d2 d2 d2 d2|e2 d2 c2 A2|G4 d4",
        A:"B2 B2 B4|B2 B2 B4|B2 d2 G3 A|B8|c2 c2 c3 c|c2 B2 B2 BB|B2 A2 A2 B2|A4 d4|B2 B2 B4|B2 B2 B4|B2 d2 G3 A|B8|c2 c2 c3 c|c2 B2 B2 BB|d2 d2 c2 A2|G8"},
 chords:{V:"G|G|G|C|Am|D7|D7|G|G|G|G|C|Am|D7|D7|G",A:"G|G|G|G|C|G|A7|D7|G|G|G|G|C|G|D7|G"},form:"VAA"},
/* Neon Rooftop */
{id:'king',stop:'neon',name:'Hall of the Mountain King',by:'Edvard Grieg, 1875',key:'Bm',bpm:128,units:8,
 parts:{A:"Bcde fdf2|=fcf2 e=ce2|Bcde fdfb|afdf a4",B:"F^G^AB c^Ac2|dBd2 c^Ac2|F^G^AB c^Ac2|dBd2 c4"},
 chords:{A:"Bm|Bm|Bm|D",B:"F#|Bm F#|F#|Bm F#"},form:"AABBAABA"},
{id:'elise',stop:'neon',name:'Für Elise',by:'Beethoven, 1810',key:'Am0',bpm:128,units:8,
 parts:{A:"e^de^d eB=dc|A4 zCEA|B4 zE^GB|c4 zEe^d|e^deB =dcA2|zCEA B4|zEcB A4|A8",B:"zBcd e4|zGfe d4|zFed c4|zEdc B4|z2 E2 e4|z^de^d e^de^d"},
 chords:{A:"Am|Am|E|Am|Am|Am E|E Am|Am",B:"C|G|Am|E|E|E"},form:"AABA"},
{id:'ode',stop:'neon',name:'Ode to Joy',by:'Beethoven, 1824',key:'G',bpm:128,units:8,
 parts:{A:"B2 B2 c2 d2|d2 c2 B2 A2|G2 G2 A2 B2|B3 A A4|B2 B2 c2 d2|d2 c2 B2 A2|G2 G2 A2 B2|A3 G G4",
        B:"A2 A2 B2 G2|A2 Bc B2 G2|A2 Bc B2 A2|G2 A2 D4|B2 B2 c2 d2|d2 c2 B2 A2|G2 G2 A2 B2|A3 G G4"},
 chords:{A:"G|D|Em|D|G|D|Em|D G",B:"D G|D G|D B|Em D|G|D|Em|D G"},form:"ABAB"},
/* Garage Rock */
{id:'cancan',stop:'rock',name:'Can-Can',by:'Jacques Offenbach, 1858',key:'C',bpm:152,units:8,
 parts:{A:"c4 dfed|g2 g2 gaef|d2 d2 dfed|cc'ba gfed|c4 dfed|g2 g2 gaef|d2 d2 dfed|cgde c4",
        V:"cccc dfed|gggg gaef|dddd dfed|cc'ba gfed|cccc dfed|gggg gaef|dddd dfed|cgde c4"},
 chords:{A:"C G|C F|G|C G|C G|C F|G|C",V:"C G|C F|G|C G|C G|C F|G|C"},form:"AVAVA"},
{id:'tell',stop:'rock',name:'William Tell Overture',by:'Rossini, 1829',key:'G',bpm:236,units:8,
 parts:{A:"DDD2 DDD2|DDG2 A2B2|DDD2 DDG2|BBA2 F2D2|DDD2 DDD2|DDG2 A2B2|GBd3 cBA|G2B2 G4",
        V:"ddd2 ddd2|ddg2 a2b2|ddd2 ddg2|bba2 f2d2|ddd2 ddd2|ddg2 a2b2|gbd'3 c'ba|g2b2 g4"},
 chords:{A:"G|G|G|D|G|G|G D|G",V:"G|G|G|D|G|G|G D|G"},form:"AAVVAAVV"},
{id:'fifth',stop:'rock',name:"Beethoven's Fifth",by:'Beethoven, 1808',key:'Cm',bpm:150,units:8,
 parts:{A:"zGGG E4|zFFF D4|zGGG EAAA|Geee c4|zGGG DAAA|Gfff d4|zggf eggf|e2 c2 g4",
        B:"B2 e2 d2 e2|f2 c2 c2 B2|B2 e2 d2 e2|f2 c2 c2 B2|zGGG E4|zFFF D4|zGGG EAAA|Geee c4"},
 chords:{A:"Cm|G|Cm|Cm|G|G|Cm|Cm G",B:"Eb|Bb|Eb|Bb|Cm|G|Cm|Cm"},form:"AABAB"},
/* Beach Bonfire */
{id:'sailor',stop:'beach',name:'Drunken Sailor',by:'Traditional sea shanty',key:'Dm',bpm:132,units:8,
 parts:{A:"A2 AA A2 AA|A2 D2 F2 A2|G2 GG G2 GG|G2 C2 E2 G2|A2 AA A2 AA|A2 B2 c2 d2|c2 A2 G2 E2|D4 D4",
        B:"A4 A3 A|A2 D2 F2 A2|G4 G3 G|G2 C2 E2 G2|A4 A3 A|A2 B2 c2 d2|c2 A2 G2 E2|D4 D4"},
 chords:{A:"Dm|Dm|C|C|Dm|Dm|C|Dm",B:"Dm|Dm|C|C|Dm|Dm|C|Dm"},form:"ABAB"},
{id:'sloop',stop:'beach',name:'Sloop John B',by:'Traditional, Bahamas',key:'G',bpm:138,units:8,
 parts:{A:"BB2A B2c2|B6 D2|B3A B2c2|B6 z2|B4 B2 c2|d3 d c2 B2|A8|z3 D E2 F2|G8|G2 G G2 A B2|c8|z4 c4|B2 B B2 G3|z2 A A2 G F2|G8|z6 D2"},
 chords:{A:"G|G|G|G|G|G|D|D|G|G7|C|Am|G|D|G|D"},form:"AA"},
{id:'auld',stop:'beach',name:'Auld Lang Syne',by:'Traditional, Scotland',key:'G',bpm:124,units:8,
 parts:{A:"G3 G G2 B2|A3 G A2 B2|G3 G B2 d2|e6 e2|d3 B B2 G2|A3 G A2 B2|G3 E E2 D2|G6 e2",
        B:"d3 B B2 G2|A3 G A2 e2|d3 B B2 d2|e6 g2|d3 B B2 G2|A3 G A2 B2|G3 E E2 D2|G6 z2"},
 chords:{A:"G|D|G|C|G|D|C D|G",B:"G|D|G|C|G|D|C D|G"},form:"ABAB"}];
TUNES.forEach(t=>t.stop=t.stop||'porch');
const KEYS={D:{F:1,C:1},A:{F:1,C:1,G:1},Am:{F:1,C:1},G:{F:1},C:{},Am0:{},Dm:{},Bm:{F:1,C:1},Cm:{B:-1,E:-1,A:-1}},ROOT={D:62,A:69,Am:69,G:67,C:72,Am0:69,Dm:62,Bm:71,Cm:72},PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function parse(abc,key){ // to [{o: offset in units, d, m}]
  const out=[];let pos=0,ks=KEYS[key];
  for(const bar of abc.split('|')){const acc={};let tri=0,trif=1,m;const re=/\(3|([\^_=]?)([A-Ga-gz])('?)(\d*)(\/?)(\d*)/g;
    while((m=re.exec(bar))){if(m[0]==='(3'){tri=3;continue}
      let d=(m[4]?+m[4]:1)/(m[5]?(m[6]?+m[6]:2):1);if(tri){d*=2/3;tri--}
      const L=m[2].toUpperCase();
      if(m[2]!=='z'){const k=m[2];if(m[1])acc[k]=m[1]==='^'?1:m[1]==='_'?-1:0;const a=k in acc?acc[k]:(ks[L]||0);
        out.push({o:pos,d,m:60+PC[L]+(k===L?0:12)+(m[3]?12:0)+a})}
      pos+=d}}
  return{notes:out,len:pos}}
function arrange(t,rate=1){
  const u=60/(t.bpm*rate)/2,pulse=u*t.units/4,intro=pulse*8,lead=[],chords=[];let at=intro;
  for(const p of t.form){const r=parse(t.parts[p],t.key),bars=t.chords[p].split('|');
    for(const n of r.notes){const sw=Math.abs(n.o%2-1)<1e-6&&n.d<=1?(t.swing||.05):0;lead.push({t:at+(n.o+sw)*u,d:(n.d-sw)*u,m:n.m,o:n.o,part:p})}
    bars.forEach((b,i)=>{const c=b.trim().split(' ');for(let k=0;k<4;k++)chords.push({t:at+(i*4+k)*pulse,k,c:c[Math.min(c.length-1,Math.floor(k*c.length/4))]})});
    at+=bars.length*t.units*u}
  return{t,u,pulse,intro,lead,chords,end:at,total:at+2.6}}
/* the taps: thin the melody to suit the level, and follow its rise and fall across four strings */
const GAP=[.50,.29,.15];
function chart(a,level){
  const L=a.lead.map((n,i)=>({...n,i})),st=n=>{const q=n.o/a.t.units*4;return Math.abs(q-Math.round(q))<.02?(Math.round(q)%2===0?3:2):Math.abs(q*2-Math.round(q*2))<.02?1:0};
  const keep=[];for(const n of L.slice().sort((x,y)=>st(y)-st(x)||x.t-y.t))if(keep.every(k=>Math.abs(k.t-n.t)>=GAP[level]*.98))keep.push(n);
  keep.sort((x,y)=>x.t-y.t);
  const ms=[...new Set(keep.map(n=>n.m))].sort((x,y)=>x-y),cnt=ms.map(m=>keep.filter(n=>n.m===m).length),tot=keep.length;let c=0;const lane={};
  ms.forEach((m,i)=>{lane[m]=Math.min(3,Math.floor((c+cnt[i]/2)/tot*4));c+=cnt[i]});
  const out=[];let p=null,run=0;
  for(const n of keep){let l=lane[n.m];if(p){if(n.m!==p.m&&l===p.l)l=clampi(l+(n.m>p.m?1:-1));run=l===p.l?run+1:0;if(run>=(level?3:5)){l=l<2?l+1:l-1;run=0}}
    const nx=keep[keep.indexOf(n)+1],room=(nx?nx.t:a.end)-n.t,len=Math.min(n.d,room-.22);
    const e={t:n.t,l,m:n.m,d:n.d,o:n.o,i:n.i,len:n.d>=.62&&len>.4?len:0};out.push(e);p={m:n.m,l}}
  if(level===2)out.forEach((e,i)=>{if(i%16===0&&i)out.push({t:e.t,l:(e.l+2)%4,m:e.m-12,d:.3,o:0,i:-1,len:0,two:1})});
  return out.sort((x,y)=>x.t-y.t)}
const clampi=v=>v<0?1:v>3?2:v;
/* ---------- sound models ---------- */
const hz=m=>440*2**((m-69)/12);let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647*2-1};
function peak(x,f,q,g){const A=10**(g/40),w=2*Math.PI*f/SR,al=Math.sin(w)/(2*q),c=Math.cos(w),a0=1+al/A,b0=(1+al*A)/a0,b1=-2*c/a0,b2=(1-al*A)/a0,a1=b1,a2=(1-al/A)/a0;let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=x[i],y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=v;y2=y1;y1=y;x[i]=y}return x}
function pass(x,f,hi){const k=Math.exp(-2*Math.PI*f/SR);let l=0;for(let i=0;i<x.length;i++){l=l*k+x[i]*(1-k);x[i]=hi?x[i]-l:l}return x}
function norm(x,g){let m=0;for(const v of x)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<x.length;i++)x[i]*=g/m;return x}
function pluck(f,dur,o){const N=Math.ceil(dur*SR),out=new Float32Array(N),per=SR/f,loss=o.loss,delay=.5+0,D=per-delay,n=Math.floor(D-.3),fr=D-n,ap=(1-fr)/(1+fr),buf=new Float32Array(n);
  let lp=0;for(let i=0;i<n;i++){lp=lp*o.soft+rnd()*(1-o.soft);buf[i]=lp}
  const pp=Math.max(1,Math.floor(n*o.pos)),c=buf.slice();for(let i=0;i<n;i++)buf[i]=c[i]-.92*c[(i-pp+n)%n];
  let mean=0;for(const v of buf)mean+=v/n;for(let i=0;i<n;i++)buf[i]-=mean;
  const g=10**(-3/(f*o.t60));let p=0,x1=0,ax=0,ay=0;
  for(let i=0;i<N;i++){const v=buf[p];out[i]=v;let y=g*((1-loss)*v+loss*x1);x1=v;const a=ap*y+ax-ap*ay;ax=y;ay=a;buf[p]=a;p=p+1===n?0:p+1}
  // two-point average delays by `loss` samples rather than one half: retune by the difference
  return out}
function tuned(f,dur,o){ // correct for the loop filter's own delay
  const per=SR/f;return pluck(SR/(per+(.5-o.loss)),dur,o)}
const fade=(x,s)=>{const n=Math.min(x.length,Math.floor(s*SR));for(let i=0;i<n;i++)x[x.length-1-i]*=i/n;return x};
const V={
 banjo(m){const f=hz(m-12),x=tuned(f,1.05,{t60:1.0,loss:.16,soft:.05,pos:.10});for(let i=0;i<260;i++)x[i]+=rnd()*.22*(1-i/260);pass(x,230,true);peak(x,620,1.6,7);peak(x,1150,2,5);peak(x,2700,1.4,7);peak(x,4300,2,4);return fade(norm(x,.95),.2)},
 mandolin(m){const f=hz(m),d=1.0,a=tuned(f*1.0011,d,{t60:1.15,loss:.22,soft:.25,pos:.13}),b=tuned(f*.9989,d,{t60:1.1,loss:.24,soft:.25,pos:.15}),x=new Float32Array(a.length),k=Math.floor(.004*SR);for(let i=0;i<x.length;i++)x[i]=a[i]+(i>=k?b[i-k]*.9:0);pass(x,180,true);peak(x,420,1.5,5);peak(x,1300,1.4,3);peak(x,3400,1.2,5);return fade(norm(x,.95),.2)},
 guitar(m){const x=tuned(hz(m),1.4,{t60:1.9,loss:.40,soft:.45,pos:.2});peak(x,110,1.4,5);peak(x,210,1.6,4);peak(x,2400,1,3);return fade(norm(x,.9),.3)},
 bass(m){const x=tuned(hz(m),.9,{t60:1.3,loss:.5,soft:.82,pos:.3}),f=hz(m);for(let i=0;i<x.length;i++)x[i]=x[i]*.8+Math.sin(2*Math.PI*f*i/SR)*Math.exp(-i/SR*4)*.5*Math.min(1,i/200);pass(x,900);return fade(norm(x,.95),.2)}};
const BODY=[[280,2.5,6],[460,3,8],[950,2.5,4],[1500,2,-3],[2700,1.6,9],[5200,1.5,-4]];
function bow(m,d,acc){ // fiddle note
  const n=Math.ceil((d+.05)*SR),x=new Float32Array(n),f0=hz(m);let ph=0,ph2=.3,ns=0;
  for(let i=0;i<n;i++){const t=i/SR,vib=Math.min(1,Math.max(0,(t-.16)/.2)),f=f0*(1-.022*Math.exp(-t/.022))*(1+.0052*vib*Math.sin(2*Math.PI*5.6*t));
    const dp=f/SR;ph+=dp;if(ph>=1)ph-=1;const bl=ph<dp?(q=>q+q-q*q-1)(ph/dp):ph>1-dp?(q=>q*q+q+q+1)((ph-1)/dp):0;
    ns=ns*.55+rnd()*.45;const env=Math.min(1,t/.028)*Math.min(1,Math.max(0,(d+.045-t)/.05))*(.80+.35*acc*Math.exp(-t/.07));
    x[i]=((2*ph-1-bl)*.8+ns*(.10+.35*Math.exp(-t/.018)))*env}
  pass(x,190,true);for(const b of BODY)peak(x,...b);pass(x,6200);return x}
const CH0={D:[38,45,[57,62,66]],G:[43,38,[55,59,62]],A:[45,40,[57,61,64]],E:[40,47,[56,59,64]]},cc={};
/* any chord name to [root, fifth, close voicing around middle C, letter flags] */
function chord(n){if(CH0[n])return CH0[n];if(cc[n])return cc[n];const m=/^([A-G])([#b]?)(m?)(7?)$/.exec(n);let r=PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);const b=36+((r+12)%12)+(((r+12)%12)<4?0:0),v=[0,m[3]?3:4,7].map(i=>{let x=48+r+i;while(x<54)x+=12;while(x>66)x-=12;return x}).sort((a,b)=>a-b);if(m[4]){let x=48+r+10;while(x<54)x+=12;while(x>67)x-=12;v.push(x)}return cc[n]=[b,b+7>45?b-5:b+7,v]}
const add=(buf,x,t,g)=>{let o=Math.round(t*SR);for(let i=o<0?-o:0;i<x.length&&o+i<buf.length;i++)buf[o+i]+=x[i]*g};
const cache={};
/* ---------- more instruments ---------- */
const sat=(x,k)=>{for(let i=0;i<x.length;i++)x[i]=Math.tanh(x[i]*k);return x};
const partials=(f,dur,ps,at=.002)=>{const n=Math.ceil(dur*SR),x=new Float32Array(n);for(const [r,g,t] of ps){const w=2*Math.PI*f*r/SR;if(f*r>15000)continue;const k=Math.exp(-6.9/(t*SR));let e=g,s0=0,s1=Math.sin(w),c=2*Math.cos(w);for(let i=0;i<n;i++){x[i]+=s0*e;const s2=c*s1-s0;s0=s1;s1=s2;e*=k}}const a=at*SR|0;for(let i=0;i<a;i++)x[i]*=i/a;return x};
Object.assign(V,{
 piano(m){const f=hz(m),B=.00045,ps=[];for(let k=1;k<=11;k++)for(const d of[-.35,.35])ps.push([k*Math.sqrt(1+B*k*k)*2**(d/1200*2),Math.exp(-k*.42)*(k===7?.4:1),Math.max(.25,3.0*(60/m)**2/(1+k*.38))]);const x=partials(f,1.7,ps);for(let i=0;i<500;i++)x[i]+=rnd()*.25*Math.exp(-i/90);return fade(norm(x,.9),.35)},
 upright(m){const x=tuned(hz(m-24),1.3,{t60:1.7,loss:.42,soft:.62,pos:.24}),f=hz(m-24);for(let i=0;i<x.length;i++)x[i]=x[i]*.75+Math.sin(6.2832*f*i/SR)*Math.exp(-i/SR*3)*.5*Math.min(1,i/200);for(let i=0;i<700;i++)x[i]+=rnd()*.35*Math.exp(-i/120);peak(x,110,1.2,3);peak(x,800,1,4);return fade(norm(x,.95),.3)},
 ebass(m){const x=tuned(hz(m-24),1.3,{t60:2.4,loss:.30,soft:.30,pos:.12});peak(x,90,1,5);peak(x,1500,1,6);sat(x,1.8);pass(x,4200);return fade(norm(x,.9),.25)},
 egt(m){const f=hz(m-12),a=tuned(f,1.5,{t60:3.2,loss:.26,soft:.2,pos:.12}),b=tuned(f*1.498,1.5,{t60:2.6,loss:.3,soft:.2,pos:.14}),x=new Float32Array(a.length);for(let i=0;i<x.length;i++)x[i]=a[i]+b[i]*.35;pass(x,140,true);norm(x,1);sat(x,9);peak(x,900,1,4);peak(x,2600,1.2,5);pass(x,3600);pass(x,5200);return fade(norm(x,.75),.3)},
 egtm(m){const x=tuned(hz(m),.5,{t60:1.1,loss:.45,soft:.4,pos:.2});sat(norm(x,1),7);pass(x,1900);return fade(norm(x,.8),.12)},
 uke(m){const x=tuned(hz(m),.75,{t60:.62,loss:.36,soft:.42,pos:.28});peak(x,330,1.4,6);peak(x,620,2,4);return fade(norm(x,.95),.15)},
 acoustic(m){const x=tuned(hz(m-12),1.5,{t60:2.2,loss:.24,soft:.2,pos:.16});peak(x,115,1.4,5);peak(x,220,1.6,4);peak(x,3200,1,6);return fade(norm(x,.95),.3)},
 steel(m){const f=hz(m),x=partials(f,1.3,[[1,1,1.1],[2.003,.75,.8],[3.01,.34,.5],[4.02,.20,.35],[5.4,.08,.2],[1.006,.4,1.0]],.004);for(let i=0;i<x.length;i++)x[i]*=1+.12*Math.sin(i/SR*6.283*6.2)*Math.min(1,i/8000);return fade(norm(x,.9),.2)},
 pads(m){const x=saws(hz(m),.42,[0,.07,-.07],t=>400+6500*Math.exp(-t*16));for(let i=0;i<x.length;i++)x[i]*=Math.exp(-i/SR*7);for(let i=0;i<220;i++)x[i]+=rnd()*.4*(1-i/220);return fade(norm(x,.9),.08)}});
/* band-limited saws through a moving low-pass */
function saws(f,dur,det,cut,sq){const n=Math.ceil(dur*SR),x=new Float32Array(n);det.forEach((dt,j)=>{let p=(j*.37)%1;const d=f*2**(dt/12)/SR,bl=q=>q<d?(u=>u+u-u*u-1)(q/d):q>1-d?(u=>u*u+u+u+1)((q-1)/d):0;for(let i=0;i<n;i++){p+=d;if(p>=1)p-=1;let v=2*p-1-bl(p);if(sq){const q=(p+.5)%1;v-=2*q-1-bl(q)}x[i]+=v}});
  let a=0,b=0;for(let i=0;i<n;i++){const g=1-Math.exp(-6.283*Math.min(16000,cut(i/SR))/SR);a+=(x[i]-a)*g;b+=(a-b)*g;x[i]=b}return x}
const shape=(x,d,at,rel)=>{for(let i=0;i<x.length;i++){const t=i/SR;x[i]*=Math.min(1,t/at)*Math.min(1,Math.max(0,(d+rel-t)/rel))}return x};
const LONG={fiddle:bow,
 trumpet(m,d,g){const n=Math.ceil((d+.06)*SR),x=new Float32Array(n),f0=hz(m);let ph=0;for(let i=0;i<n;i++){const t=i/SR,v=Math.min(1,Math.max(0,(t-.18)/.2)),f=f0*(1-.03*Math.exp(-t/.018))*(1+.006*v*Math.sin(34.5*t));ph+=f/SR;const br=(.55+.45*g)*(1-Math.exp(-t/.022))*(.78+.22*Math.exp(-t/.12)),z=Math.exp(-3.1*(1-br)-.13);let a=1,y=0;for(let k=1;k<=16&&f*k<14000;k++){y+=a*Math.sin(6.2832*ph*k)*(k<3?.75:1);a*=z}x[i]=y*br*.5+rnd()*.03*Math.exp(-t/.02)}peak(x,1250,1.4,5);peak(x,2400,1.6,3);return shape(x,d,.012,.05)},
 synth(m,d){return shape(norm(saws(hz(m),d+.12,[0,.11,-.11,.19,-.19,12],t=>900+7000*Math.exp(-t*5)),.8),d,.005,.11)},
 keytar(m,d){const f=hz(m),x=saws(f,d+.08,[0,.05],t=>1500+4200*Math.exp(-t*7),true);return shape(norm(x,.8),d,.004,.07)}};
const RMS={trumpet:.34,synth:.24,keytar:.24,piano:.42,upright:.80,ebass:.72,egt:.36,uke:.62,acoustic:.56,steel:.46,pads:.50};
/* ---------- drums ---------- */
const hit=(n,f)=>{const x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=f(i/SR,i);return x},DR={};
function drum(k){if(DR[k])return DR[k];let x;
  if(k==='kick')x=hit(12000,t=>Math.sin(6.2832*(48*t+9*(1-Math.exp(-t*32))))*Math.exp(-t*13)+rnd()*.25*Math.exp(-t*500));
  if(k==='boom')x=hit(16000,t=>Math.tanh(1.6*Math.sin(6.2832*(46*t+10*(1-Math.exp(-t*28))))*Math.exp(-t*9))+rnd()*.3*Math.exp(-t*600));
  if(k==='snare'){x=hit(11000,t=>rnd()*Math.exp(-t*19));pass(x,900,true);peak(x,2200,1,5);const b=hit(11000,t=>Math.sin(6.2832*(185*t+1.4*(1-Math.exp(-t*50))))*Math.exp(-t*22));for(let i=0;i<x.length;i++)x[i]=x[i]*.8+b[i]*.7}
  if(k==='tom')x=hit(15000,t=>Math.sin(6.2832*(98*t+4*(1-Math.exp(-t*22))))*Math.exp(-t*9)+rnd()*.12*Math.exp(-t*80));
  if(k==='hat'){x=hit(2600,t=>rnd()*Math.exp(-t*95));pass(x,7000,true)}
  if(k==='open'){x=hit(11000,t=>rnd()*Math.exp(-t*15));pass(x,6500,true)}
  if(k==='shaker'){x=hit(3600,t=>rnd()*Math.min(1,t/.018)*Math.exp(-Math.max(0,t-.02)*60));pass(x,5000,true)}
  if(k==='crash'||k==='ride'){const c=k==='crash';x=hit(c?52000:26000,t=>rnd()*Math.exp(-t*(c?3.6:9)));pass(x,c?3500:6000,true);const m=partials(1,(c?52000:26000)/SR,[2310,3170,4210,5390,6830,8120].map(f=>[f*(c?.9:1.1),.22,c?1.6:.9]));for(let i=0;i<x.length;i++)x[i]=x[i]*(c?.8:.35)+(m[i]||0)*(c?.35:.7)}
  if(k==='clap'){x=new Float32Array(9000);for(const [o,g] of[[0,.8],[480,.7],[960,1]])for(let i=0;i<7000&&o+i<9000;i++)x[o+i]+=rnd()*g*Math.exp(-i/(o===960?1500:170));peak(x,1300,1.1,9);pass(x,700,true)}
  if(k==='wood')x=partials(850,.12,[[1,1,.06],[2.4,.5,.04]],.0005);
  if(k==='cajon')x=hit(9000,t=>Math.sin(6.2832*(72*t+2*(1-Math.exp(-t*40))))*Math.exp(-t*20)+rnd()*.10*Math.exp(-t*120));
  if(k==='slap'){x=hit(6000,t=>rnd()*Math.exp(-t*55)+Math.sin(6.2832*330*t)*Math.exp(-t*60)*.5);peak(x,900,1,6);pass(x,300,true)}
  return DR[k]=norm(x,.9)}
/* what each lane plays when you sit at the drums */
const KIT=['kick','snare','tom','crash'];
const get=(v,m)=>cache[v+m]||(cache[v+m]=V[v](m));
const rest=()=>new Promise(r=>setTimeout(r,0));
/* one played note as its own sound, with the little ornaments that suit each instrument */
function voice(inst,n,P){const x=new Float32Array(Math.ceil((Math.max(n.d,.25)+1.3)*SR)),g=n.g||1;
  if(inst==='drums'){add(x,drum(KIT[n.l||0]),0,n.l===3?.5:.8);return x}
  if(inst in RMS){const G=RMS[inst]*g;if(LONG[inst])add(x,LONG[inst](n.m,n.d*(inst==='trumpet'?.93:.96),g),0,G);else add(x,get(inst,n.m),0,G);
    if(inst==='uke'&&n.d>.5)for(const [q,h] of[[-5,.012],[-9,.024]])add(x,get(inst,n.m+q),h,G*.4);if(inst==='steel'&&n.d>.6)for(let t=.11;t<n.d-.06;t+=.11)add(x,get(inst,n.m),t,G*.5);return x}
  if(inst==='fiddle'){add(x,bow(n.m,n.d*.97,g),0,.30*g);if(n.dr||n.o%4===0)add(x,bow(n.m>=69?64:57,Math.min(n.d,.3),.5),0,.09)}
  else{add(x,get(inst,n.m),0,.62*g*(inst==='banjo'?1:.85));
    if(inst==='mandolin'&&n.d>.5)for(let t=.13;t<n.d-.05;t+=.13)add(x,get(inst,n.m),t,.36);
    if(inst==='banjo'&&n.d>P*.9){add(x,get('banjo',n.root+12),n.d*.5,.20);if(n.d>P*1.9)add(x,get('banjo',n.m-5),n.d*.75,.22)}}
  return x}
/* the player's own notes are left out of the lead track (skip): those sound only when a string is tapped */
async function render(a,inst,prog=()=>{},skip=new Set()){
  const N=Math.ceil(a.total*SR),lead=new Float32Array(N),band=new Float32Array(N),clap=new Float32Array(N);
  const P=a.pulse,root=ROOT[a.t.key],stop=a.t.stop,porch=stop==='porch',minor=/m/.test(a.t.key)&&a.t.key!=='Am';
  // kick-off: the old "potatoes" shuffle, four of them
  const kick=[];if(porch)for(let i=0;i<4;i++){kick.push([i*2*P,P*.95,1],[i*2*P+P,P*.45,.5],[i*2*P+P*1.5,P*.45,.6])}
  const all=[...kick.map(([t,d,g])=>({t,d,m:root,g:g*.8,dr:1})),...a.lead.filter((n,i)=>inst==='drums'||!skip.has(i)).map(n=>({...n,g:.86+.14*(n.o%2===0)}))];let k=0;
  for(const n of all){
    add(lead,voice(inst==='drums'?'egt':inst,{...n,root},P),n.t,inst==='drums'?.8:1);
    if(++k%40===0){prog(.1+.6*k/all.length);await rest()}}
  const stomp=new Float32Array(9000);for(let i=0;i<9000;i++){const t=i/SR;stomp[i]=Math.sin(2*Math.PI*(52*t+3.2*(1-Math.exp(-t*30))))*Math.exp(-t*24)+rnd()*.10*Math.exp(-t*90)}
  const cl=new Float32Array(6000);for(const [o,g] of[[0,1],[260,.8],[520,.9],[900,.6],[1300,.5]])for(let i=0;i<2600;i++)if(o+i<6000)cl[o+i]+=rnd()*g*Math.exp(-i/420);peak(cl,1100,1.2,9);pass(cl,500,true);norm(cl,.9);
  const strum=(c,t,g)=>c.forEach((m,i)=>add(band,get('guitar',m),t+i*.009,g));
  if(!porch){await BANDS[stop]({a,band,clap,P,inst,cl,prog});
    const ro=chord(a.t.key.replace(/0/,'')==='Am'&&a.t.key==='Am0'?'Am':a.t.key),e=a.end;for(const m of ro[2])add(lead,voice(inst==='drums'?'egt':inst,{m:m+12,d:1.3,g:.8,o:1,root},P),e,.45);
    for(const b of[lead,band])for(let i=0;i<N;i++)b[i]=Math.tanh(b[i]*1.05);prog(1);return{lead,band,clap}}
  k=0;for(let i=0;i<8;i++){add(band,stomp,i*P,i%2?.18:.42)}
  for(const c of a.chords){const h=chord(c.c);
    if(c.k%2===0){add(band,get('bass',(c.k===0?h[0]:h[1])),c.t,.52);add(band,get('guitar',(c.k===0?h[0]:h[1])+ (h[0]<43?12:0)),c.t,.24);add(band,stomp,c.t,c.k===0?.44:.30)}
    else{strum(h[2],c.t,.17);if(inst!=='mandolin'){for(const m of h[2]){const x=get('mandolin',m+12).slice(0,3600);add(band,fade(x,.05),c.t,.085)}}add(clap,cl,c.t+rnd()*.004,.5)}
    if(++k%40===0){prog(.7+.28*k/a.chords.length);await rest()}}
  const e=a.end,h=chord(a.t.key[0]);strum([h[0]+12,...h[2],h[2][0]+12],e,.30);add(band,get('bass',h[0]),e,.6);add(band,stomp,e,.6);
  for(const m of[root,root+4,root+7])inst==='fiddle'?add(lead,bow(m,1.3,1),e,.14):add(lead,get(inst,m),e+(m-root)*.006,.42);
  for(const b of[lead,band])for(let i=0;i<N;i++)b[i]=Math.tanh(b[i]*1.05);
  prog(1);return{lead,band,clap}}
/* ---------- four bands ---------- */
const nextRoot=(cs,i)=>{for(let j=i+1;j<cs.length;j++)if(cs[j].c!==cs[i].c)return chord(cs[j].c)[0];return chord(cs[i].c)[0]};
async function each(o,f){let k=0;for(let i=0;i<o.a.chords.length;i++){f(o.a.chords[i],i,chord(o.a.chords[i].c));if(++k%40===0){o.prog(.7+.28*k/o.a.chords.length);await rest()}}}
const BANDS={
 async jazz(o){const {a,band,clap,P,inst,cl}=o,d=(k,t,g)=>add(band,drum(k),t,g),bass=inst==='upright'?.18:.5,keys=inst==='piano'?.05:.10,sw=.62;
  for(let i=0;i<8;i++){if(i%2===0||i>4)d('wood',i*P,.35);d('hat',i*P,i%2?.22:.08)}d('snare',7*P,.2);d('snare',7*P+P*sw,.28);
  await each(o,(c,i,h)=>{const n=nextRoot(a.chords,i),w=[h[0],h[2][1]-12>45?h[2][1]-24:h[2][1]-12,h[1],n+(i%8<4?-1:1)][c.k];add(band,get('upright',Math.max(28,w)+24),c.t,bass*.95);
    d('ride',c.t,c.k%2?.20:.13);if(c.k%2){d('ride',c.t+P*sw,.09);d('hat',c.t,.20)}if(c.k===0)d('kick',c.t,.22);if(i%16===15)d('snare',c.t+P*sw,.16);
    if((c.k===1&&i%8<4)||(c.k===3&&i%8>3))for(const m of h[2])add(band,get('piano',m),c.t+P*(i%8<4?sw:0),keys);
    if(c.k%2)add(clap,cl,c.t+rnd()*.004,.45)});
  const e=a.end,h=chord(a.t.key);d('crash',e,.35);d('kick',e,.5);add(band,get('upright',h[0]+24),e,.5);for(const m of h[2])add(band,get('piano',m),e,.16)},
 async neon(o){const {a,band,clap,P,cl}=o,d=(k,t,g)=>add(band,drum(k),t,g);
  for(let i=0;i<8;i++){d('boom',i*P,.6);if(i%2)d('clap',i*P,.3);for(let q=0;q<(i>5?4:2);q++)d('hat',i*P+q*P/(i>5?4:2),.12)}
  const pc={};await each(o,(c,i,h)=>{d('boom',c.t,.68);d('open',c.t+P/2,.20);d('hat',c.t+P/4,.08);d('hat',c.t+P*.75,.08);if(c.k%2)d('clap',c.t,.36);if(i%32===0)d('crash',c.t,.24);
    const b=pc['b'+h[0]]||(pc['b'+h[0]]=shape(norm(saws(hz(h[0]),P*.5,[0,12.04],t=>300+1700*Math.exp(-t*14)),.8),P*.36,.003,.05));for(const q of[.25,.5,.75])add(band,b,c.t+q*P,q===.5?.34:.24);
    for(const m of h[2]){const k='p'+m,x=pc[k]||(pc[k]=(()=>{const y=norm(saws(hz(m),P+.02,[0,.12,-.12],()=>1500),.7);for(let j=0;j<y.length;j++){const u=j/SR/P;y[j]*=Math.min(1,Math.max(0,(u-.08)*1.7))*Math.min(1,(1.02-u)*20)}return y})());add(band,x,c.t,.075)}
    if(c.k%2)add(clap,cl,c.t+rnd()*.004,.5)});
  const e=a.end,h=chord(a.t.key==='Am0'?'Am':a.t.key);d('crash',e,.45);d('boom',e,.8);for(const m of[h[0]+12,...h[2]])add(band,shape(norm(saws(hz(m),1.8,[0,.12,-.12],t=>4000*Math.exp(-t*2)+200),.7),1.2,.003,.6),e,.13)},
 async rock(o){const {a,band,clap,P,inst,cl}=o,q=inst==='drums'?.35:1,d=(k,t,g)=>add(band,drum(k),t,g*q),bs=inst==='ebass'?.12:.42;
  for(let i=0;i<8;i++)if(i%2===0||i>3)add(band,drum('wood'),i*P,.45);d('snare',7*P,.4);d('tom',7*P+P/2,.45);
  await each(o,(c,i,h)=>{d(c.k%2?'snare':'kick',c.t,c.k%2?.52:.62);if(c.k===2)d('kick',c.t+P/2,.45);for(const u of[0,.5])d('hat',c.t+u*P,.20-u*.12);if(i%16===0)d('crash',c.t,.30);if(i%16===15){d('tom',c.t+P*.5,.4);d('snare',c.t+P*.75,.3)}
    const r=h[0]<40?h[0]+12:h[0];for(const u of[0,.5]){add(band,get('ebass',(r>47?r-12:r)+24),c.t+u*P,bs*(u?.8:1));for(const m of[r,r+7])add(band,get('egtm',m),c.t+u*P,(inst==='egt'||inst==='drums'?.12:.16)*(u?.75:1))}
    if(c.k%2)add(clap,cl,c.t+rnd()*.004,.5)});
  const e=a.end,h=chord(a.t.key);add(band,drum('crash'),e,.5);add(band,drum('kick'),e,.7);for(const m of[h[0]+12,h[0]+19,h[0]+24])add(band,get('egt',m+12),e,.2)},
 async beach(o){const {a,band,clap,P,inst,cl}=o,d=(k,t,g)=>add(band,drum(k),t,g),st=inst==='uke'?.05:.095;
  const fire=new Float32Array(band.length);let l=0;for(let i=0;i<fire.length;i++){l=l*.985+rnd()*.015;fire[i]=l*.5;if(Math.random()<.00022){const g=.05+Math.random()*.10;for(let j=0;j<160&&i+j<fire.length;j++)fire[i+j]+=rnd()*g*Math.exp(-j/28)}}add(band,fire,0,.5);
  for(let i=0;i<8;i++){d('shaker',i*P,.3);d('shaker',i*P+P/2,.16);if(i%2)d('slap',i*P,.25)}
  await each(o,(c,i,h)=>{for(const u of[0,.25,.5,.75])d('shaker',c.t+u*P,u===0?.20:u===.5?.24:.10);if(c.k===0||c.k===2)d('cajon',c.t,.55);if(c.k===1)d('cajon',c.t+P*.5,.35);if(c.k%2)d('slap',c.t,.34);
    if(c.k===0)add(band,get('bass',h[0]),c.t,.46);if(c.k===1)add(band,get('bass',h[0]),c.t+P*.5,.32);if(c.k===3)add(band,get('bass',h[1]),c.t,.40);
    const v=[...h[2]].map(m=>m+12);for(const [u,g,up] of c.k%2?[[0,1,0],[.5,.7,1]]:[[.5,.75,1]])v.slice(0,3).sort((x,y)=>up?y-x:x-y).forEach((m,j)=>add(band,get('uke',m),c.t+u*P+j*.011,st*g));
    if(c.k%2)add(clap,cl,c.t+rnd()*.004,.45)});
  const e=a.end,h=chord(a.t.key);h[2].forEach((m,j)=>add(band,get('uke',m+12),e+j*.03,.2));add(band,get('bass',h[0]),e,.5);d('cajon',e,.6)}};
function woo(len=1.9){const n=Math.floor(len*SR),x=new Float32Array(n);
  for(let v=0;v<16;v++){const f0=170+Math.abs(rnd())*330,st=Math.abs(rnd())*.35,g=.4+Math.abs(rnd())*.6,rise=1.2+Math.abs(rnd())*.5;let ph=0;
    for(let i=0;i<n;i++){const t=i/SR-st;if(t<0)continue;const u=t/(len-st),f=f0*(1+(rise-1)*Math.sin(Math.min(1,u*2.2)*Math.PI*.6))*(1+.012*Math.sin(t*31+v));ph+=f/SR;x[i]+=(Math.sin(6.283*ph)+.6*Math.sin(12.566*ph)+.35*Math.sin(18.85*ph))*g*Math.min(1,t/.08)*Math.max(0,1-u)**1.4}}
  const nz=new Float32Array(n);for(let i=0;i<n;i++)nz[i]=rnd()*Math.min(1,i/3000)*(1-i/n)**1.3;peak(nz,1000,.7,8);pass(nz,2600);norm(nz,.55);norm(x,.6);peak(x,900,1.2,6);for(let i=0;i<n;i++)x[i]=x[i]*.7+nz[i];return norm(x,.8)}
function thud(){const x=new Float32Array(5000);for(let i=0;i<5000;i++)x[i]=(Math.sin(i/SR*6.283*150)*.6+rnd()*.5)*Math.exp(-i/600);pass(x,900);return norm(x,.7)}
return{SR,TUNES,voice,ROOT,chord,parse,arrange,chart,render,V,bow,hz,woo,thud,GAP}})();
if(typeof module!=='undefined')module.exports=MUSIC;
