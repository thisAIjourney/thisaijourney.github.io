// Reads a photo of a paper bingo card, entirely on this device. The photo is never uploaded.
// digits.json holds a small network trained to read printed numbers 1 to 75 (label 75 means "not a number").
let net;
const loadNet=async()=>{
  if(net)return;
  const j=await(await fetch('digits.json')).json();
  net=j.layers.map(l=>{const b=atob(l.w),w=new Float32Array(b.length),n=l.scale.length;for(let i=0;i<b.length;i++)w[i]=(b.charCodeAt(i)<<24>>24)*l.scale[i%n];return{...l,w,b:Float32Array.from(l.b)}});
};
// conv 3x3 + relu + (max pool), then one dense layer. Data is height, width, channel.
const conv=(x,h,w,c,l)=>{
  const o=l.out,p=l.pool?2:1,H=h/p,W=w/p,y=new Float32Array(H*W*o).fill(0),t=new Float32Array(o),K=l.w;
  for(let i=0;i<h;i++)for(let j=0;j<w;j++){
    t.set(l.b);
    for(let a=-1;a<2;a++){const r=i+a;if(r<0||r>=h)continue;for(let b=-1;b<2;b++){const s=j+b;if(s<0||s>=w)continue;
      let q=(r*w+s)*c,k=((a+1)*3+b+1)*c*o;for(let d=0;d<c;d++,k+=o){const v=x[q+d];if(v!==0)for(let e=0;e<o;e++)t[e]+=v*K[k+e]}}}
    const g=((i/p|0)*W+(j/p|0))*o;for(let e=0;e<o;e++)if(t[e]>y[g+e])y[g+e]=t[e];
  }
  return y;
};
export const infer=cell=>{
  let x=cell,h=40,c=1;
  for(const l of net.slice(0,-1)){x=conv(x,h,h,c,l);if(l.pool)h/=2;c=l.out}
  const d=net[net.length-1],o=d.out,y=Float32Array.from(d.b);
  for(let i=0;i<x.length;i++){const v=x[i];if(v!==0)for(let e=0;e<o;e++)y[e]+=v*d.w[i*o+e]}
  const m=Math.max(...y);let s=0;for(let e=0;e<o;e++)s+=y[e]=Math.exp(y[e]-m);return y.map(v=>v/s);
};
// 3x3 map from the unit square to four corners (top left, top right, bottom right, bottom left)
const homog=q=>{const[[a,b],[c,d],[e,f],[g,h]]=q,X=a-c+e-g,Y=b-d+f-h,p=c-e,r=g-e,s=d-f,t=h-f,D=p*t-r*s,u=(X*t-r*Y)/D,v=(p*Y-X*s)/D;return[c-a+u*c,g-a+v*g,a,d-b+u*d,h-b+v*h,b,u,v]};
const at=(m,x,y)=>{const w=m[6]*x+m[7]*y+1;return[(m[0]*x+m[1]*y+m[2])/w,(m[3]*x+m[4]*y+m[5])/w]};
const sub=(q,t,b)=>{const m=homog(q);return[at(m,0,t),at(m,1,t),at(m,1,b),at(m,0,b)]};
const cellAt=(g,m,r,c)=>{
  const o=new Float32Array(1600),n=3;let s=0;
  for(let i=0;i<40;i++)for(let j=0;j<40;j++){let v=0;
    for(let a=0;a<n;a++)for(let b=0;b<n;b++){const[x,y]=at(m,(c+(j+(b+.5)/n)/40)/5,(r+(i+(a+.5)/n)/40)/5),X=Math.max(0,Math.min(g.w-1.01,x-.5)),Y=Math.max(0,Math.min(g.h-1.01,y-.5)),k=X|0,l=Y|0,f=X-k,e=Y-l,q=l*g.w+k;
      v+=(g.d[q]*(1-f)+g.d[q+1]*f)*(1-e)+(g.d[q+g.w]*(1-f)+g.d[q+g.w+1]*f)*e}
    s+=o[i*40+j]=v/n/n}
  s/=1600;let d=0;for(const v of o)d+=(v-s)**2;d=Math.sqrt(d/1600)+.02;return o.map(v=>(v-s)/d);
};
// Column rules do half the work: B is 1 to 15, I is 16 to 30, and so on.
const readQuad=(g,q)=>{
  const m=homog(q),R=[];let sum=0;
  for(let i=0;i<25;i++){if(i==12){R.push(null);continue}const c=i%5,p=[...infer(cellAt(g,m,i/5|0,c)).slice(c*15,c*15+15)];R.push(p);sum+=Math.max(...p)}
  return{q,R,score:sum/24};
};
const settle=({R})=>{ // no repeats: the surest cell in each column picks first
  const card=Array(25).fill(0),sure=Array(25).fill(1);
  for(let c=0;c<5;c++){const all=[];for(let r=0;r<5;r++){const i=r*5+c;if(R[i])R[i].forEach((p,k)=>all.push([p,i,k]))}all.sort((a,b)=>b[0]-a[0]);const used=new Set;for(const[p,i,k]of all)if(!card[i]&&!used.has(k)){card[i]=c*15+k+1;sure[i]=p;used.add(k)}}
  return{card,sure};
};
// Find the ruled grid: the biggest connected dark (or light) shape that has four sensible corners.
const findQuads=g=>{
  const f=Math.min(1,520/Math.max(g.w,g.h)),w=g.w*f|0,h=g.h*f|0,s=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=Math.min(g.w-2,x/f|0),Y=Math.min(g.h-2,y/f|0),e=Math.max(1,1/f|0);let v=0,n=0;for(let a=0;a<e&&Y+a<g.h;a++)for(let b=0;b<e&&X+b<g.w;b++){v+=g.d[(Y+a)*g.w+X+b];n++}s[y*w+x]=v/n}
  const I=new Float64Array((w+1)*(h+1));for(let y=0;y<h;y++){let r=0;for(let x=0;x<w;x++){r+=s[y*w+x];I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+r}}
  const R=Math.max(6,Math.max(w,h)/28|0),out=[];
  for(const sign of[1,-1])for(const k of[.06,.02]){
    const on=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=Math.max(0,x-R),b=Math.min(w,x+R),c=Math.max(0,y-R),d=Math.min(h,y+R),m=(I[d*(w+1)+b]-I[c*(w+1)+b]-I[d*(w+1)+a]+I[c*(w+1)+a])/((b-a)*(d-c));on[y*w+x]=sign*(m-s[y*w+x])>k?1:0}
    const st=new Int32Array(w*h);
    for(let i=0;i<w*h;i++)if(on[i]==1){let n=0,z=0;st[n++]=i;on[i]=2;const E=[[1e9],[1e9],[1e9],[1e9]];
      while(z<n){const p=st[z++],x=p%w,y=p/w|0;[x+y,y-x,-x-y,x-y].forEach((v,e)=>{if(v<E[e][0])E[e]=[v,x,y]});for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=x+a,Y=y+b,q=Y*w+X;if(X>=0&&Y>=0&&X<w&&Y<h&&on[q]==1){on[q]=2;st[n++]=q}}}
      const q=E.map(e=>[(e[1]+.5)/f,(e[2]+.5)/f]);let A=0;q.forEach((p,i)=>{const r=q[(i+1)%4];A+=p[0]*r[1]-r[0]*p[1]});A/=2;
      const side=q.map((p,i)=>Math.hypot(p[0]-q[(i+1)%4][0],p[1]-q[(i+1)%4][1]));
      if(A>g.w*g.h*.05&&Math.min(...side)>Math.max(...side)*.4&&!out.some(o=>o.q.every((p,i)=>Math.hypot(p[0]-q[i][0],p[1]-q[i][1])<side[0]*.04)))out.push({q,A})}
  }
  return out.sort((a,b)=>b.A-a.A).slice(0,6).map(o=>o.q);
};
const breathe=()=>new Promise(r=>setTimeout(r));
const refine=async(g,best,ms)=>{
  const end=performance.now()+ms;
  for(const st of[.3,.14,.07]){let go=true;while(go&&best.score<.985){go=false;
    // move whole edges first, then single corners
    for(const set of[[0,1],[2,3],[0,3],[1,2],[0],[1],[2],[3]])for(const sg of[1,-1]){
      if(performance.now()>end)return best;await breathe();
      const q=best.q.map(p=>[...p]),v=set.length>1&&(set[0]+set[1])%4!=3?1:0,D=(a,b)=>[(best.q[b][0]-best.q[a][0])/5*st*sg,(best.q[b][1]-best.q[a][1])/5*st*sg];
      for(const c of set){const dirs=set.length>1?(v?[D(0,3)]:[D(0,1)]):[D(c,(c+2)%4)];for(const d of dirs){q[c][0]+=d[0];q[c][1]+=d[1]}}
      const t=readQuad(g,q);if(t.score>best.score+.004){best=t;go=true}
    }}}
  return best;
};
export const analyse=async g=>{
  await loadNet();let best=null;const tried=[];
  for(const q of findQuads(g))for(const[a,b]of[[0,1],[1/6,1]]){await breathe();const t=readQuad(g,a?sub(q,a,b):q);tried.push(t);if(!best||t.score>best.score)best=t}
  if(best&&best.score<.5)for(const q of findQuads(g).slice(0,2))for(let k=1;k<4;k++){const r=[0,1,2,3].map(i=>q[(i+k)%4]);for(const a of[0,1/6]){await breathe();const t=readQuad(g,a?sub(r,a,1):r);if(t.score>best.score)best=t}}
  if(best&&best.score>.3)best=await refine(g,best,3500);
  return best;
};

const $=i=>document.getElementById(i),L='BINGO';
let use,photo,gray,quad,res;
const step=n=>{for(const k of['wait','fit','check'])$('s-'+k).hidden=k!=n};
const say=t=>$('s-say').textContent=t;
const toGray=cv=>{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,o=new Float32Array(cv.width*cv.height);for(let i=0;i<o.length;i++)o[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;return{d:o,w:cv.width,h:cv.height}};
const place=()=>{const b=$('s-img').getBoundingClientRect(),p=$('s-stage').getBoundingClientRect(),k=b.width/photo.width,m=homog(quad),P=(x,y)=>at(m,x,y).map(v=>v*k).join();
  [...$('s-stage').querySelectorAll('button')].forEach((e,i)=>{e.style.left=b.left-p.left+quad[i][0]*k+'px';e.style.top=b.top-p.top+quad[i][1]*k+'px'});
  const s=$('s-lines');s.style.cssText=`left:${b.left-p.left}px;top:${b.top-p.top}px;width:${b.width}px;height:${b.height}px`;
  s.innerHTML=[0,1,2,3,4,5].map(i=>`<path d="M${P(i/5,0)}L${P(i/5,1)}M${P(0,i/5)}L${P(1,i/5)}"/>`).join('')};
const showFit=t=>{step('fit');say(t);$('s-img').width=photo.width;$('s-img').height=photo.height;$('s-img').getContext('2d').drawImage(photo,0,0);place()};
const paint=()=>{const dup=res.card.map((n,i)=>n&&res.card.indexOf(n)!=res.card.lastIndexOf(n));
  $('s-card').innerHTML=[...L].map(l=>`<h2 class="disp ${l}">${l}</h2>`).join('')+res.card.map((n,i)=>n?`<button class="disp ${dup[i]||res.sure[i]<.8?'ask':''}" data-i="${i}" aria-label="${L[i%5]} ${n}, tap to change">${n}</button>`:'<span class="disp">Free</span>').join('');
  const d=dup.findIndex(Boolean),q=res.sure.filter(p=>p<.8).length;$('s-use').disabled=d>=0;
  say(d>=0?`${res.card[d]} is on there twice. Tap one to fix it.`:q?`Check the ${q==1?'circled number':q+' circled numbers'}. Tap any number to change it.`:'Compare it with your card. Tap any number to change it.')};
const showCheck=()=>{res=settle(res);step('check');paint();
  const c=$('s-flat'),n=400,m=homog(quad),x=c.getContext('2d'),o=x.createImageData(n,n),src=photo.getContext('2d').getImageData(0,0,photo.width,photo.height);
  for(let i=0;i<n*n;i++){const[a,b]=at(m,(i%n+.5)/n,((i/n|0)+.5)/n),X=Math.max(0,Math.min(photo.width-1,a|0)),Y=Math.max(0,Math.min(photo.height-1,b|0)),k=(Y*photo.width+X)*4;for(let e=0;e<4;e++)o.data[i*4+e]=src.data[k+e]}
  x.putImageData(o,0,0)};
const close=()=>{$('scan').hidden=true;$('s-pick').close();use(null)};
export const open=async(file,done)=>{
  use=done;$('scan').hidden=false;step('wait');say('Reading your card…');
  try{
    const im=new Image();im.src=URL.createObjectURL(file);await im.decode();
    const k=Math.min(1,1500/Math.max(im.naturalWidth,im.naturalHeight));photo=document.createElement('canvas');photo.width=im.naturalWidth*k|0;photo.height=im.naturalHeight*k|0;photo.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,photo.width,photo.height);URL.revokeObjectURL(im.src);
    gray=toGray(photo);await breathe();const t=await analyse(gray);if($('scan').hidden)return;
    if(t&&t.score>.8){res=t;quad=t.q;showCheck();return}
    const w=photo.width,h=photo.height,s=Math.min(w,h)*.36;quad=t&&t.score>.45?t.q:[[w/2-s,h/2-s],[w/2+s,h/2-s],[w/2+s,h/2+s],[w/2-s,h/2+s]];
    showFit('Drag the 4 dots to the corners of the numbers. Leave out the B-I-N-G-O letters.');
  }catch(e){console.error(e);step('none');say("That photo couldn't be opened. Try another one.")}
};
$('s-stage').querySelectorAll('button').forEach((b,i)=>{
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);b.on=[e.clientX-parseFloat(b.style.left),e.clientY-parseFloat(b.style.top)]};
  const move=(x,y)=>{const r=$('s-img').getBoundingClientRect(),p=$('s-stage').getBoundingClientRect(),k=photo.width/r.width,o=quad[i];quad[i]=[Math.max(0,Math.min(photo.width,(x-(r.left-p.left))*k)),Math.max(0,Math.min(photo.height,(y-(r.top-p.top))*k))];
    const s=quad.map((a,j)=>{const b=quad[(j+1)%4],c=quad[(j+2)%4];return(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])});if(Math.min(...s)<900)quad[i]=o;place()};
  b.onpointermove=e=>{if(b.on)move(e.clientX-b.on[0],e.clientY-b.on[1])};
  b.onpointerup=b.onpointercancel=()=>b.on=null;
  b.onkeydown=e=>{const d={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]}[e.key];if(d){e.preventDefault();move(parseFloat(b.style.left)+d[0],parseFloat(b.style.top)+d[1])}};
});
new ResizeObserver(()=>{if(!$('s-fit').hidden&&photo)place()}).observe($('s-stage'));
$('s-read').onclick=async()=>{step('wait');say('Reading your card…');await breathe();res=await refine(gray,readQuad(gray,quad),2500);quad=res.q;showCheck()};
$('s-refit').onclick=()=>showFit('Line up the grid with the 25 numbers, then read it again.');
$('s-close').onclick=close;
$('s-use').onclick=()=>{$('scan').hidden=true;use(res.card)};
$('s-card').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,c=i%5;
  $('s-pick').innerHTML=`<p>${L[c]} column, row ${(i/5|0)+1}</p><div>${Array.from({length:15},(_,k)=>c*15+k+1).map(n=>`<button class="disp" data-n="${n}" ${n==res.card[i]?'aria-current="true"':''}>${n}</button>`).join('')}</div>`;
  $('s-pick').onclick=e=>{const n=+e.target.dataset?.n;if(n){res.card[i]=n;res.sure[i]=1;paint();$('s-pick').close()}else if(e.target==$('s-pick'))$('s-pick').close()};$('s-pick').showModal()};
