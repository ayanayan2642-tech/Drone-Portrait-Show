const $=id=>document.getElementById(id);
const small=innerWidth<700||(navigator.hardwareConcurrency||4)<4, N=small?5000:11000, F=small?900:2400;
let R;try{R=new THREE.WebGLRenderer({canvas:$('sky'),antialias:false,preserveDrawingBuffer:true})}catch(e){document.querySelector('p').textContent='3D (WebGL) is not available on this device.';throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0x02030d);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,1,2000),group=new THREE.Group();scene.add(group);cam.position.z=260;
const arr=n=>new Float32Array(n*3),rnd=s=>(Math.random()-.5)*s;

const geo=new THREE.BufferGeometry(),A=arr(N),B=arr(N),CA=arr(N),CB=arr(N);
[['position',A],['b',B],['ca',CA],['cb',CB]].forEach(([k,v])=>geo.setAttribute(k,new THREE.BufferAttribute(v,3)));
const U={p:{value:1},t:{value:0},s:{value:1}};
const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
vertexShader:`attribute vec3 b,ca,cb;uniform float p,t,s;varying vec3 c;
void main(){float e=p*p*(3.-2.*p);vec3 q=mix(position,b,e);float h=position.x+b.y;
q+=vec3(sin(t*2.+h),cos(t*1.7+h),sin(t+h))*(.35+sin(p*3.1416)*8.);
c=mix(ca,cb,e)*(.85+.15*sin(t*5.+h*7.));vec4 m=modelViewMatrix*vec4(q,1.);gl_PointSize=s*420./-m.z;gl_Position=projectionMatrix*m;}`,
fragmentShader:`varying vec3 c;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(c,smoothstep(.5,.05,d));}`});
const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;group.add(pts);

const sg=new THREE.BufferGeometry(),sp=arr(1500);for(let i=0;i<4500;i++)sp[i]=rnd(1400);
sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0x8899cc,size:1.6})));

const fg=new THREE.BufferGeometry(),FP=arr(F),FC=arr(F),FV=arr(F),life=new Float32Array(F);FP.fill(9999);
fg.setAttribute('position',new THREE.BufferAttribute(FP,3));fg.setAttribute('color',new THREE.BufferAttribute(FC,3));
const fw=new THREE.Points(fg,new THREE.PointsMaterial({size:2.2,vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));fw.frustumCulled=false;scene.add(fw);
let next=0,fire=false,fireT=0;
function burst(){const x=(Math.random()<.5?-1:1)*(55+Math.random()*50),y=rnd(150),c=new THREE.Color().setHSL(Math.random(),1,.6);
 for(let k=0;k<150;k++){const i=next++%F,j=i*3,v=new THREE.Vector3(rnd(1),rnd(1),rnd(1)).normalize().multiplyScalar(25+Math.random()*30);
 FP.set([x,y,0],j);FV.set([v.x,v.y,v.z],j);FC.set([c.r,c.g,c.b],j);life[i]=1.8}boom()}

function colorOf(l){const c=new THREE.Color($('color').value).multiplyScalar(.15+l*.75);return[c.r,c.g,c.b]}
function sky(){return Array.from({length:N},()=>[rnd(420),rnd(260),rnd(250),...colorOf(Math.random()*.5)])}
function globe(){return Array.from({length:N},(_,i)=>{const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r*72,y*72,Math.sin(a)*r*72,...colorOf(i%9?.35:1)]})}
// Spread n drones over a picture: brighter pixels get more drones
function sample(cv,n,scale,dy){const{width:w,height:h}=cv,d=cv.getContext('2d').getImageData(0,0,w,h).data,L=[];
 for(let i=0;i<w*h;i++)L[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
 const s=[...L].sort((a,b)=>a-b),lo=s[s.length*.05|0],hi=s[s.length*.98|0]||255;
 const V=L.map(v=>Math.min(1,Math.max(0,(v-lo)/(hi-lo||1)))),W=V.map(v=>v*v+(v>0?.03:0)),step=W.reduce((a,b)=>a+b,0)/n,out=[];
 let acc=step/2;
 for(let i=0;i<w*h;i++){acc+=W[i];while(acc>=step&&out.length<n){acc-=step;out.push([(i%w-w/2+rnd(1))*scale,(h/2-(i/w|0)+rnd(1))*scale+dy,rnd(3),...colorOf(V[i])])}}
 while(out.length<n)out.push([rnd(400),rnd(260),-150,0,0,0]);return out}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function photo(img){const c=canvas(160,200),x=c.getContext('2d'),k=Math.max(160/img.width,200/img.height);x.drawImage(img,(160-img.width*k)/2,(200-img.height*k)/2,img.width*k,img.height*k);return c}
function text(t){const c=canvas(400,80),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,400,80);x.fillStyle='#fff';x.font='bold 60px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(t,200,42,390);return c}
function morph(list){const e=U.p.value,m=e*e*(3-2*e);for(let i=0;i<N*3;i++){A[i]+=(B[i]-A[i])*m;CA[i]+=(CB[i]-CA[i])*m}
 list.forEach((v,i)=>{B.set(v.slice(0,3),i*3);CB.set(v.slice(3),i*3)});U.p.value=0;
 for(const k in geo.attributes)geo.attributes[k].needsUpdate=true}

let ac,master,muted=false,noise;
function audio(){if(ac){ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();master=ac.createGain();master.connect(ac.destination);master.gain.value=muted?0:1;
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd(2);
 [55,82.5,110.4].forEach(f=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.04;o.connect(g).connect(master);o.start()})}
function hit(src,dur,vol,type,f1,f2){const t=ac.currentTime,g=ac.createGain(),f=ac.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+dur);
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.2);g.gain.exponentialRampToValueAtTime(.001,t+dur);src.connect(f).connect(g).connect(master);src.start();src.stop(t+dur)}
function whoosh(){if(!ac)return;const s=ac.createBufferSource();s.buffer=noise;hit(s,1.8,.25,'bandpass',200,2500)}
function boom(){if(!ac)return;const s=ac.createBufferSource();s.buffer=noise;hit(s,1,.35,'lowpass',900,60)}
function tone(f){if(!ac)return;const o=ac.createOscillator();o.frequency.value=f;hit(o,4,.12,'lowpass',3000,800)}

let tl,img,rec,chunks=[],video,who='';
function show(){tl&&tl.kill();audio();stopRec(true);fire=false;$('end').hidden=true;$('panel').hidden=false;$('home').hidden=$('studio').hidden=true;$('play').textContent='Pause show';
 const d=+$('dur').value,face=photo(img),name=who.toUpperCase();video=null;record();
 U.p.value=1;morph(sky());U.p.value=1;U.s.value=0;group.rotation.set(0,0,0);cam.position.set(0,-40,360);
 tl=gsap.timeline({onUpdate:()=>$('bar').value=tl.progress(),onComplete:()=>{fire=false;stopRec();$('end').hidden=false}});
 const to=(fn,at,snd=whoosh)=>{tl.call(()=>{morph(fn());snd()},null,at*d+.01);tl.fromTo(U.p,{value:0},{value:1,duration:3*d,ease:'none',immediateRender:false},at*d+.02)};
 tl.to(U.s,{value:small?1.1:.9,duration:3*d},0).to(cam.position,{y:0,z:260,duration:5*d},0);
 to(globe,4,()=>tone(220));tl.to(group.rotation,{y:Math.PI*2,duration:6*d,ease:'none'},4*d);
 to(()=>sample(face,N,.8,0),10);tl.to(cam.position,{z:235,duration:5*d},11*d);
 to(()=>sample(text(name),N,.48,0),17);tl.to(cam.position,{z:270,duration:3*d},17*d);
 tl.call(()=>fire=true,null,22*d);
 to(()=>[...sample(face,N*.72|0,.66,18),...sample(text(name),N-(N*.72|0),.4,-66)],26,()=>{whoosh();tone(261);tone(329);tone(392)});
 tl.to(cam.position,{z:cam.aspect<.7?330:255,duration:6*d},27*d).to({},{duration:1},33*d)}

function record(){if(!window.MediaRecorder||!$('sky').captureStream){$('vid').hidden=true;return}
 const s=$('sky').captureStream(30);if(ac){const out=ac.createMediaStreamDestination();master.connect(out);s.addTrack(out.stream.getAudioTracks()[0])}
 chunks=[];rec=new MediaRecorder(s);const mine=chunks,r=rec;r.ondataavailable=e=>mine.push(e.data);r.onstop=()=>{if(!r.drop)video=new Blob(mine,{type:r.mimeType})};r.start()}
function stopRec(drop){if(rec&&rec.state!=='inactive'){rec.drop=drop;rec.stop()}}
async function save(data,filename){if(!data)return;try{if(window.claude&&claude.use){const d=await claude.use('downloads');if(d){await d.save({filename,data});return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click()}catch(e){}}

function load(f){if(!f)return;if(!/image\/(jpeg|png|webp)/.test(f.type)||f.size>15e6){$('err').textContent='Choose a JPG, PNG or WEBP photo under 15 MB.';return}
 const i=new Image();i.onload=()=>{img=i;$('prev').src=i.src;$('prev').hidden=false;$('hint').textContent='Tap or drop to replace photo';$('err').textContent=''};
 i.onerror=()=>$('err').textContent='This photo could not be opened. Try another one.';i.src=URL.createObjectURL(f)}
$('file').onchange=e=>load(e.target.files[0]);
$('drop').onkeydown=e=>{if(e.key==='Enter')$('file').click()};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();if(!$('studio').hidden)load(e.dataTransfer.files[0])});
const studio=()=>{tl&&tl.kill();stopRec(true);fire=false;$('panel').hidden=$('home').hidden=true;$('studio').hidden=false;morph(sky())};
$('create').onclick=$('again').onclick=studio;
$('back').onclick=()=>{$('studio').hidden=true;$('home').hidden=false};
$('start').onclick=()=>{who=$('name').value.trim();if(!img||!who){$('err').textContent='Add a photo and your name first.';return}show()};
$('demo').onclick=()=>{const c=canvas(160,200),x=c.getContext('2d'),o=(col,a,b,rx,ry)=>{x.fillStyle=col;x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fill()};
 o('#000',80,100,200,200);o('#555',80,205,70,50);o('#666',80,90,58,72);o('#ddd',80,102,45,60);o('#222',62,90,10,5);o('#222',98,90,10,5);o('#888',80,112,6,14);o('#333',80,138,18,5);img=c;who='Demo';show()};
$('play').onclick=()=>{const p=!tl.paused();tl.paused(p);$('play').textContent=p?'Play show':'Pause show';if(ac)p?ac.suspend():ac.resume();if(rec&&rec.state!=='inactive')p?rec.pause():rec.resume()};
$('replay').onclick=show;
$('full').onclick=()=>{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();p?.catch(()=>{})};
$('sound').onclick=()=>{muted=!muted;if(master)master.gain.value=muted?0:1;$('sound').textContent=muted?'Sound on':'Sound off'};
$('img').onclick=()=>$('sky').toBlob(b=>save(b,'drone-show.png'));
$('vid').onclick=()=>save(video,'drone-show.'+(video&&video.type.includes('mp4')?'mp4':'webm'));

function resize(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();U.s.value&&(U.s.value=small?1.1:.9);const k=Math.min(1,cam.aspect*1.1);group.scale.setScalar(k)}
addEventListener('resize',resize);resize();
morph(globe());
let last=0;
function loop(ms){requestAnimationFrame(loop);const dt=Math.min(.05,(ms-last)/1000);last=ms;const paused=tl&&tl.paused();
 if(!paused){U.t.value+=dt;if($('panel').hidden){U.p.value=Math.min(1,U.p.value+dt/2);group.rotation.y+=dt*.15}
  if(fire&&(fireT-=dt)<0){burst();fireT=.6/+$('power').value}
  for(let i=0;i<F;i++){if(life[i]<=0)continue;const j=i*3;life[i]-=dt;FV[j+1]-=18*dt;for(let k=0;k<3;k++){FP[j+k]+=FV[j+k]*dt;FC[j+k]*=1-dt*.7}if(life[i]<=0)FP[j+1]=9999}
  fg.attributes.position.needsUpdate=fg.attributes.color.needsUpdate=true}
 R.render(scene,cam)}
requestAnimationFrame(loop);
