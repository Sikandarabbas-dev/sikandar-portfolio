import{W as re,S as ie,P as le,C as ue,V as N,T as se,N as ce,L as ve,a as O,G as de,D as fe,b as X,M as me,c as pe,B as ee,d as G,A as te,e as he,f as xe}from"./three.module-BfaIuA-p.js";function J(h,e,s){const l=new Float32Array(e*e),f=new Float32Array(e*e),w=2*s+1;for(let c=0;c<e;c++){const v=c*e;let u=0;for(let i=-s;i<=s;i++)u+=h[v+Math.min(e-1,Math.max(0,i))];for(let i=0;i<e;i++)l[v+i]=u/w,u+=h[v+Math.min(e-1,i+s+1)]-h[v+Math.max(0,i-s)]}for(let c=0;c<e;c++){let v=0;for(let u=-s;u<=s;u++)v+=l[Math.min(e-1,Math.max(0,u))*e+c];for(let u=0;u<e;u++)f[u*e+c]=v/w,v+=l[Math.min(e-1,u+s+1)*e+c]-l[Math.max(0,u-s)*e+c]}return f}function ae(h,e,s,l){let f=h;for(let w=0;w<l;w++)f=J(f,e,s);return f}function ge(h,e=512,s=1600){const l=document.createElement("canvas");l.width=l.height=e;const f=l.getContext("2d",{willReadFrequently:!0});f.drawImage(h,0,0,e,e);const w=f.getImageData(0,0,e,e).data,c=new Uint8Array(e*e);for(let t=0,n=0;t<e*e;t++,n+=4)c[t]=Math.max(w[n],w[n+1],w[n+2]);const v=14,u=new Uint8Array(e*e),i=new Int32Array(e*e);let T=0,D=0,A=0;const y=t=>{D++,c[t]<v&&(A++,u[t]||(u[t]=1,i[T++]=t))};for(let t=0;t<e;t++)y(t),y((e-1)*e+t);for(let t=1;t<e-1;t++)y(t*e),y(t*e+e-1);const j=A/D>.45;let m=new Float32Array(e*e);if(j){const t=o=>{!u[o]&&c[o]<v&&(u[o]=1,i[T++]=o)};for(;T;){const o=i[--T],p=o%e;p>0&&t(o-1),p<e-1&&t(o+1),o>=e&&t(o-e),o<e*e-e&&t(o+e)}for(let o=0;o<e*e;o++)m[o]=u[o]?0:1;const n=J(m,e,2);for(let o=0;o<e*e;o++)m[o]=n[o]>.5?1:0}else for(let t=0;t<e;t++)for(let n=0;n<e;n++){const o=Math.max(0,Math.abs(n/e-.5)-.42),p=Math.max(0,Math.abs(t/e-.5)-.42);m[t*e+n]=Math.hypot(o,p)<.04?1:0}const M=J(m,e,1),k=ae(m,e,Math.round(e/48),2),b=ae(m,e,Math.round(e/12),2),R=new Float32Array(e*e);let C=0;for(let t=0;t<e*e;t++){let n=(.45*k[t]+.55*b[t])*M[t];if(!j){const o=t%e/e-.5,p=(t/e|0)/e-.42;n=Math.max(0,1-(o*o+p*p)*3)*M[t]}R[t]=n,n>C&&(C=n)}const U=[];let W=e;for(let t=1;t<e-1;t++)for(let n=1;n<e-1;n++){const o=t*e+n;if(!m[o]||(t<W&&(W=t),m[o-1]&&m[o+1]&&m[o-e]&&m[o+e])||t>e-3)continue;let p=b[o-1]-b[o+1],r=b[o-e]-b[o+e];const B=Math.hypot(p,r)||1;p/=B,r/=B,U.push(n/e,1-t/e,p,-r)}const L=U.length/4,E=Math.max(1,Math.floor(L/s)),V=[];for(let t=0;t<L;t+=E)V.push(U[t*4],U[t*4+1],U[t*4+2],U[t*4+3]);const P=new Uint8Array(e*e*4);for(let t=0;t<e;t++)for(let n=0;n<e;n++){const o=t*e+n,p=((e-1-t)*e+n)*4;P[p]=Math.round(Math.pow(C?R[o]/C:0,.8)*255),P[p+1]=Math.round(Math.min(1,M[o])*255),P[p+2]=0,P[p+3]=255}return{data:P,size:e,ok:j,edges:new Float32Array(V),headTop:1-W/e}}const we=`
uniform sampler2D uDepth; uniform float uAmt;
varying vec2 vUv;
void main(){
  vUv = uv;
  float d = texture2D(uDepth, uv).r;
  vec3 p = position; p.z += d * uAmt;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,ye=`
uniform sampler2D uTex; uniform sampler2D uDepth; uniform vec2 uTexel;
uniform vec3 uLight; uniform vec3 uAccent; uniform float uReveal; uniform float uFade; uniform float uHasTex;
varying vec2 vUv;
float luma(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
void main(){
  vec4 dm = texture2D(uDepth, vUv);
  float a = dm.g;
  if (a < 0.004) discard;
  vec3 col = mix(vec3(0.07,0.06,0.05), texture2D(uTex, vUv).rgb, uHasTex);
  float dx = texture2D(uDepth, vUv + vec2(uTexel.x,0.)).r - texture2D(uDepth, vUv - vec2(uTexel.x,0.)).r;
  float dy = texture2D(uDepth, vUv + vec2(0.,uTexel.y)).r - texture2D(uDepth, vUv - vec2(0.,uTexel.y)).r;
  vec3 n = normalize(vec3(-dx*5., -dy*5., 1.));
  vec3 L = normalize(uLight);
  float diff = max(dot(n, L), 0.);
  vec3 lit = col * (0.86 + 0.24 * diff);
  float rim = pow(1. - n.z, 1.4) * smoothstep(-0.2, 1., dot(normalize(n.xy + 1e-4), normalize(L.xy + 1e-4)));
  lit += uAccent * rim * 0.55 * a;

  // film-developing reveal, bottom -> top
  float r = uReveal * 1.35 - 0.15;
  float dev = 1. - smoothstep(r - 0.18, r, vUv.y);
  vec3 latent = vec3(luma(col)) * uAccent * 0.35;
  vec3 c = mix(latent, lit, dev);
  float scan = exp(-abs(vUv.y - r) * 70.) * (1. - smoothstep(0.85, 1., uReveal));
  c += uAccent * scan * 0.55 * a;
  c *= smoothstep(0., 0.25, uReveal);
  gl_FragColor = vec4(c, a * uFade);
}`,Me=`
attribute vec3 aDir; attribute float aSeed;
uniform float uTime; uniform float uProg; uniform float uPR; uniform float uSize; uniform float uReveal;
uniform vec2 uMouse;
varying float vA;
void main(){
  vec3 p = position;
  float edge = aDir.z;
  float life = fract(uTime * (0.045 + aSeed * 0.06) + aSeed * 7.13);
  p.xy += aDir.xy * life * 0.42 * edge;
  p.z  += edge * life * 0.12;
  float amb = 1. - edge;
  p.y = mix(p.y, mod(p.y + uTime * 0.018 * (0.4 + aSeed) + 0.9, 1.8) - 0.9, amb);
  p.x += sin(uTime * 0.25 + aSeed * 40.) * 0.025 * amb;
  vec2 d = p.xy - uMouse; float f = exp(-dot(d, d) * 22.);
  p.xy += normalize(d + 1e-4) * f * 0.07;
  p.xy *= 1. + uProg * 0.6;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.45 + aSeed * 0.9) * uPR * (6. / -mv.z);
  float fade = edge > .5 ? sin(life * 3.14159) : (0.55 + 0.45 * sin(uTime * 0.8 + aSeed * 30.));
  vA = fade * uReveal * (1. - uProg) * (edge > .5 ? 0.9 : 0.35);
}`,Ae=`
uniform vec3 uColor; varying float vA;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, 0., d); a *= a;
  gl_FragColor = vec4(uColor * a * vA, a * vA);
}`,be=`
attribute float aT;
uniform float uTime; uniform float uLine; uniform float uReveal; uniform float uProg; uniform vec2 uMouse;
varying float vA;
void main(){
  vec3 p = position;
  float env = exp(-pow((p.x - uMouse.x) * 2.2, 2.)) * 0.85 + 0.15;
  p.y += sin(p.x * (7. + uLine * 3.) + uTime * (0.7 + uLine * 0.3)) * 0.022 * env + sin(p.x * 19. + uTime * 1.6 + uLine) * 0.004;
  vA = (1. - abs(aT * 2. - 1.)) * 0.32 * uReveal * (1. - uProg);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`,Fe=`
uniform vec3 uColor; varying float vA;
void main(){ gl_FragColor = vec4(uColor * vA, vA); }`;async function Te(h,e){const s=await fetch(h,{mode:"cors",cache:"force-cache"});if(!s.ok)throw new Error("Portrait request failed: "+s.status);const l=+s.headers.get("content-length")||0;let f;if(s.body&&l){const v=s.body.getReader(),u=[];let i=0;for(;;){const{done:T,value:D}=await v.read();if(T)break;u.push(D),i+=D.length,e(Math.min(1,i/l)*.9)}f=new Blob(u,{type:s.headers.get("content-type")||"image/jpeg"})}else f=await s.blob();const w=URL.createObjectURL(f),c=new Image;return c.src=w,await c.decode(),{img:c,url:w}}const Le=({visW:h,visH:e,narrow:s,aspect:l})=>{const f=s?Math.min(e*.7,h*1.3/l):Math.min(e*.94,h*.62/l);return{h:f,x:0,y:-e/2+f/2}};async function ze({canvas:h,image:e,accent:s="#ffb400",mobile:l=!1,fit:f=Le,lineY:w=.08,onProgress:c=()=>{}}){const v=new re({canvas:h,antialias:!l,alpha:!0,powerPreference:"high-performance",premultipliedAlpha:!0});v.setPixelRatio(Math.min(window.devicePixelRatio||1,l?1.5:1.75)),v.setClearColor(0,0);const u=new ie,i=new le(32,window.innerWidth/window.innerHeight,.1,50);i.position.set(0,0,6);const T=new ue(s),D=new N(T.r,T.g,T.b);let A=null,y,j=null,m=1;if(e)try{const{img:a,url:x}=await Te(e,c);j=x,m=a.naturalWidth/a.naturalHeight||1,y=ge(a,l?384:512,l?700:1500),A=new se(a),A.colorSpace=ce,A.minFilter=ve,A.magFilter=O,A.anisotropy=4,A.needsUpdate=!0}catch(a){console.warn("[fx] portrait unavailable, continuing without it",a)}c(1);const M=new de;u.add(M);let k=null,b=null;if(A&&y){b=new fe(y.data,y.size,y.size),b.minFilter=O,b.magFilter=O,b.needsUpdate=!0;const a=l?110:220,x=new X({vertexShader:we,fragmentShader:ye,transparent:!0,depthWrite:!1,uniforms:{uTex:{value:A},uDepth:{value:b},uTexel:{value:[1/y.size,1/y.size]},uAmt:{value:.07},uLight:{value:new N(.4,.3,.85)},uAccent:{value:D},uReveal:{value:0},uFade:{value:1},uHasTex:{value:1}}});k=new me(new pe(m,1,Math.max(8,Math.round(a*Math.min(1,m))),a),x),M.add(k)}const R=y?y.edges:new Float32Array(0),C=R.length/4,U=l?260:700,W=C+U,L=new Float32Array(W*3),E=new Float32Array(W*3),V=new Float32Array(W);for(let a=0;a<C;a++)L[a*3]=(R[a*4]-.5)*m,L[a*3+1]=R[a*4+1]-.5,L[a*3+2]=.02,E[a*3]=R[a*4+2],E[a*3+1]=R[a*4+3],E[a*3+2]=1,V[a]=Math.random();for(let a=C;a<W;a++)L[a*3]=(Math.random()-.5)*2.6,L[a*3+1]=(Math.random()-.5)*1.8,L[a*3+2]=-.9+Math.random()*1.1,V[a]=Math.random();const P=new ee;P.setAttribute("position",new G(L,3)),P.setAttribute("aDir",new G(E,3)),P.setAttribute("aSeed",new G(V,1));const t=new X({vertexShader:Me,fragmentShader:Ae,transparent:!0,depthWrite:!1,blending:te,uniforms:{uTime:{value:0},uProg:{value:0},uPR:{value:v.getPixelRatio()},uSize:{value:l?3.2:3.6},uReveal:{value:0},uMouse:{value:[9,9]},uColor:{value:D}}}),n=new he(P,t);n.frustumCulled=!1,M.add(n);const o=[],p=l?3:5;for(let a=0;a<p;a++){const g=new Float32Array(660),S=new Float32Array(220);for(let F=0;F<220;F++){const $=F/219;g[F*3]=-1.5+$*3,g[F*3+1]=w+a*.055,g[F*3+2]=-.35,S[F]=$}const _=new ee;_.setAttribute("position",new G(g,3)),_.setAttribute("aT",new G(S,1));const q=new X({vertexShader:be,fragmentShader:Fe,transparent:!0,depthWrite:!1,blending:te,uniforms:{uTime:{value:0},uLine:{value:a},uReveal:{value:0},uProg:{value:0},uMouse:{value:[0,0]},uColor:{value:D}}}),z=new xe(_,q);z.frustumCulled=!1,z.renderOrder=-1,M.add(z),o.push(z)}const r={size:1,baseY:0,x:0,visH:1,visW:1,reveal:0,prog:0};let B=0,K=0;function Q(a){const x=window.innerWidth,g=window.innerHeight;if(!a&&x===B&&Math.abs(g-K)<120&&l)return;B=x,K=g,v.setSize(x,g,!1),i.aspect=x/g,i.updateProjectionMatrix(),r.visH=2*Math.tan(i.fov*Math.PI/360)*i.position.z,r.visW=r.visH*i.aspect;const S=f({visW:r.visW,visH:r.visH,narrow:x<760,aspect:m});r.size=S.h,r.baseY=S.y,r.x=S.x||0,M.scale.setScalar(r.size)}Q(!0),window.addEventListener("resize",()=>Q(!1));const d={x:0,y:0,tx:0,ty:0,last:0};function Z(a){d.tx=a.clientX/window.innerWidth*2-1,d.ty=-(a.clientY/window.innerHeight*2-1),d.last=performance.now()}window.addEventListener("pointermove",Z,{passive:!0});let H=0,Y=!0;const oe=performance.now();function I(a){H=requestAnimationFrame(I);const x=(a-oe)/1e3;a-d.last>2600&&(d.tx=Math.sin(x*.35)*.7,d.ty=.25+Math.cos(x*.27)*.35),d.x+=(d.tx-d.x)*.06,d.y+=(d.ty-d.y)*.06;const g=r.prog;i.position.x=d.x*.22,i.position.y=d.y*.12,i.lookAt(0,0,0),M.position.x=r.x,M.position.y=r.baseY+g*r.visH*.12,M.position.z=-g*1.6,M.rotation.y=d.x*.07,M.rotation.x=-d.y*.03;const S=(d.x*r.visW/2-r.x)/r.size,_=(d.y*r.visH/2-r.baseY)/r.size;if(k){const z=k.material.uniforms;z.uLight.value.set(d.x*1.3,d.y*1.1+.2,.85),z.uReveal.value=r.reveal,z.uFade.value=1-Math.min(1,Math.max(0,(g-.55)/.45))}const q=t.uniforms;q.uTime.value=x,q.uProg.value=g,q.uReveal.value=r.reveal,q.uMouse.value=[S,_];for(const z of o){const F=z.material.uniforms;F.uTime.value=x,F.uReveal.value=r.reveal,F.uProg.value=g,F.uMouse.value=[S,_]}v.render(u,i)}function ne(a){a!==Y&&(Y=a,cancelAnimationFrame(H),a&&!document.hidden&&(H=requestAnimationFrame(I)))}return H=requestAnimationFrame(I),document.addEventListener("visibilitychange",()=>{cancelAnimationFrame(H),!document.hidden&&Y&&(H=requestAnimationFrame(I))}),h.addEventListener("webglcontextlost",a=>{a.preventDefault(),cancelAnimationFrame(H),document.documentElement.classList.remove("fx-gl")}),{hasPortrait:!!k,get reveal(){return r.reveal},set reveal(a){r.reveal=a},setProgress(a){r.prog=Math.min(1,Math.max(0,a))},setActive:ne,dispose(){cancelAnimationFrame(H),window.removeEventListener("pointermove",Z),u.traverse(a=>{a.geometry&&a.geometry.dispose(),a.material&&a.material.dispose()}),A&&A.dispose(),b&&b.dispose(),v.dispose(),j&&URL.revokeObjectURL(j)}}}export{ze as createStage};
