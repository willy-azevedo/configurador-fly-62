// Mar leve: ondas numa textura repetida (4 leituras por pixel), céu lido de um cubo pronto e reflexo do barco refeito só quando algo muda.
import * as THREE from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {uCeu} from './ceu.js'
// textura que repete sem emenda: inclinação da onda em x e z (rg) e altura (b)
function ondas(n=512){
  const h=new Float32Array(n*n);let amp=1,soma=0
  for(let o=0,c=8;o<5;o++,c*=2){const g=new Float32Array(c*c).map(()=>Math.random()),k=c/n;for(let y=0;y<n;y++){const v=y*k,j=v|0;let f=v-j;f=f*f*f*(f*(f*6-15)+10);const a=j*c,b=((j+1)%c)*c;for(let x=0;x<n;x++){const u=x*k,i=u|0,i1=(i+1)%c;let e=u-i;e=e*e*e*(e*(e*6-15)+10);const p=g[a+i]+(g[a+i1]-g[a+i])*e,q=g[b+i]+(g[b+i1]-g[b+i])*e,r=p+(q-p)*f;h[y*n+x]+=amp*(r*.78+(1-Math.abs(2*r-1))*.22)}}soma+=amp;amp*=.47}
  const d=new Uint8Array(n*n*4),z=v=>Math.max(0,Math.min(255,v*127.5+127.5)),E=n/8/soma   // inclinação por célula de base
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,dx=(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*.5*E,dy=(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*.5*E;d.set([z(dx*.25),z(dy*.25),h[i]/soma*255,255],i*4)}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
export function criarAgua(renderer,esconder,tam,cubo){
  const shader={name:'Agua',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},uT:{value:0},uAgua:{value:new THREE.Color()},uNoite:{value:0},uLuzCor:{value:new THREE.Color()},uCam:{value:new THREE.Vector3()},uOnda:{value:ondas()},uCubo:cubo},
  vertexShader:`uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vP;void main(){vU=textureMatrix*vec4(position,1.);vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D tDiffuse,uOnda;uniform samplerCube uCubo;uniform float uT,uNoite,uBrilho;uniform vec3 uAgua,uLuzCor,uCam,uSol,uSolCor;varying vec4 vU;varying vec3 vP;
  void main(){
    vec3 V=uCam-vP;float dist=length(V);V/=dist;vec2 p=vP.xz,v=vec2(.75,.35)*uT;
    vec3 a=texture2D(uOnda,(p+v*.55)/24.).rgb,b1=texture2D(uOnda,(mat2(.80,.60,-.60,.80)*p-v.yx*.45)/11.3+.37).rgb,c1=texture2D(uOnda,(mat2(.28,.96,-.96,.28)*p+v*.5)/5.1+.71).rgb,l=texture2D(uOnda,(p*.7-v*.4)/83.+.13).rgb;
    vec2 g=(a.xy-.502)*.62+(b1.xy-.502)*mat2(.80,-.60,.60,.80)*.42+(c1.xy-.502)*mat2(.28,-.96,.96,.28)*.26+(l.xy-.502)*.34;float h=a.z*.6+b1.z*.4;
    vec3 N=normalize(vec3(-g.x*1.15,1.,-g.y*1.15));
    float nv=max(dot(N,V),.02);float F=.02+.98*pow(1.-nv,5.);F=mix(F,.55,smoothstep(150.,2500.,dist)*.6);
    vec3 R=reflect(-V,N);R.y=abs(R.y)+.004;vec3 sky=textureLod(uCubo,R,clamp(dist*.012,0.,2.5)).rgb;
    vec2 uv=vU.xy/vU.w+N.xz*vec2(.045,.095)*clamp(18./dist+.25,0.,1.);vec4 b=texture2D(tDiffuse,uv);float ba=clamp(b.a,0.,1.);if(any(isnan(b)))ba=0.;
    vec3 refl=ba<=0.?sky:sky*(1.-ba)+max(b.rgb,vec3(0.));
    float s=clamp(h*1.5-.5,0.,1.);vec3 corpo=uAgua*(1.+s*1.5)+uAgua*uSolCor*.6*uBrilho*max(uSol.y,.1);
    float perto=1.-smoothstep(.75,1.35,length((p-vec2(9.6,0.))/vec2(10.4,3.3)));corpo*=1.-.62*perto;
    if(uNoite>.5){vec2 c=p-vec2(-.5,1.25),e=p-vec2(-.5,-1.25);corpo+=vec3(.02,.42,.62)*(exp(-dot(c,c)*.16)+exp(-dot(e,e)*.16))*(.6+h*.7);}
    vec3 c=mix(corpo,refl,F);
    c+=uSolCor*uLuzCor*pow(max(dot(N,normalize(V+uSol)),0.),1200.)*6.;
    if(dist>900.)c=mix(c,textureLod(uCubo,vec3(-V.x,.004,-V.z),0.).rgb,smoothstep(900.,3400.,dist)*.92);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`}
  const a=new Reflector(new THREE.CircleGeometry(3800,96),{textureWidth:tam[0],textureHeight:tam[1],multisample:4,clipBias:.002,shader})
  a.rotation.x=-Math.PI/2;Object.assign(a.material.uniforms,uCeu,{uCubo:cubo});a.material.toneMapped=true;a.refazer=true
  const antes=a.onBeforeRender,c=new THREE.Color()
  a.onBeforeRender=(r,s,cam,...x)=>{a.material.uniforms.uCam.value.setFromMatrixPosition(cam.matrixWorld);if(!a.refazer)return;a.refazer=false;renderer.getClearColor(c);const al=renderer.getClearAlpha();renderer.setClearColor(0,0);const v=esconder.map(o=>o.visible);esconder.forEach(o=>o.visible=false);antes.call(a,r,s,cam,...x);esconder.forEach((o,i)=>o.visible=v[i]);renderer.setClearColor(c,al)}
  return a}
