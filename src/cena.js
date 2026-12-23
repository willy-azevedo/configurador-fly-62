import * as THREE from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {clima,domo,domoLeve,uCeu} from './ceu.js'
import {criarAgua} from './agua.js'
import {material,comMetal,uLuz,uCab,uDeque,uClip,uTom,U} from './materiais.js'
const B=([x,y,z])=>new THREE.Vector3(x,z,-y)
// câmera e alvo em coordenadas do barco (x proa, y bombordo, z cima); lente em mm sobre 36 mm de largura
export const VISTAS=[
 {id:'heroi',nome:'Três quartos de proa',cam:[33,-19,4.6],alvo:[9.7,-.2,2.35],lente:47},
 {id:'perfil',nome:'Perfil',cam:[9.6,-45,2.6],alvo:[9.7,0,2.9],lente:70},
 {id:'popa3',nome:'Três quartos de popa',cam:[-12,-16.5,5],alvo:[8,0,2.5],lente:42},
 {id:'popa',nome:'Popa',cam:[-9.5,-3.6,3.6],alvo:[4,0,2.2],lente:36},
 {id:'frente',nome:'Proa de frente',cam:[38,-4,3.4],alvo:[12,0,2.9],lente:62},
 {id:'alto',nome:'Do alto',cam:[24,-17,22],alvo:[9.4,0,1.4],lente:44},
 {id:'vigias',nome:'Vigias e frisos',cam:[17.6,-9.2,2.1],alvo:[11.2,-2,2.1],lente:36},
 {id:'lounge',nome:'Lounge de proa',cam:[20.4,-4.4,4.9],alvo:[14.9,.1,2.45],lente:32},
 {id:'popaalto',nome:'Cockpit e plataforma',cam:[-4.6,-4.4,5.2],alvo:[2.8,-.1,1.1],lente:36},
 {id:'cockpit',nome:'Cockpit',cam:[.3,-1.5,2.75],alvo:[4.6,0,1.55],lente:24},
 {id:'fly',nome:'Flybridge',cam:[-1.6,-4.2,7.0],alvo:[6.8,.1,4.1],lente:32},
 {id:'bar',nome:'Bar da flybridge',cam:[4.9,-.9,5.15],alvo:[7.9,.6,4.15],lente:24},
 {id:'salao',nome:'Salão',cam:[6.25,-.15,2.62],alvo:[11.5,.15,1.85],lente:19,dentro:true},
 {id:'fundo',nome:'Fundo e hélices',cam:[-6.5,-10.5,.2],alvo:[5.2,0,.35],lente:32,escondida:true}]
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
export async function criarCena(canvas,progresso){
  const movel=matchMedia('(max-width:760px)').matches,calmo=matchMedia('(prefers-reduced-motion:reduce)')
  const r=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
  r.toneMapping=THREE.NeutralToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;const ORC=movel?.9e6:2.3e6,ORCT=movel?2e6:6e6,ORCM=ORC*.58;let DPR=1;const calcDpr=(w,h)=>DPR=Math.max(.75,Math.min(2,Math.sqrt(ORCT/(w*h))))
  const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,16/9,.3,6000),tc=new THREE.WebGLCubeRenderTarget(movel?1024:2048,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthBuffer:false}),uCubo={value:tc.texture},fundo=domoLeve(uCubo);fundo.scale.setScalar(4500);fundo.renderOrder=3;fundo.frustumCulled=false;s.add(fundo)
  const amb=new THREE.Scene(),dAmb=domo(true);dAmb.scale.setScalar(50);amb.add(dAmb);const cenaCeu=new THREE.Scene(),dCeu=domo(false),camCubo=new THREE.CubeCamera(.1,100,tc);dCeu.scale.setScalar(50);cenaCeu.add(dCeu);const pm=new THREE.PMREMGenerator(r),cache={}
  const sol=new THREE.DirectionalLight(0xffffff,3);sol.castShadow=true;sol.shadow.mapSize.set(movel?2048:4096,movel?2048:4096);Object.assign(sol.shadow.camera,{left:-12.5,right:12.5,top:8,bottom:-8,near:1,far:80});sol.shadow.bias=-.0004;sol.shadow.normalBias=.018;sol.shadow.radius=3;sol.layers.enableAll();s.add(sol,sol.target)
  const agua=criarAgua(r,[fundo],movel?[512,384]:[1024,576],uCubo);{const g=agua.getReflectionCamera.bind(agua);agua.getReflectionCamera=c=>{const k=g(c);k.layers.set(2);return k}}s.add(agua)
  const gl=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),tl=new THREE.TextureLoader()
  const tex=async(u)=>{const t=await tl.loadAsync(u);t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.colorSpace=THREE.NoColorSpace;return t}
  const [g,luz,tp]=await Promise.all([gl.loadAsync('./barco.glb',e=>progresso?.(e.total?e.loaded/e.total:.5)),tex('./luz.webp'),tex('./piso.webp')])
  uLuz.value=luz
  const nos={},mats={};let piso
  const orig={};g.scene.updateMatrixWorld(true);const lista=[];g.scene.traverse(o=>o.isMesh&&lista.push(o))
  const barco=new THREE.Group();s.add(barco)
  for(const o of lista){
    let n=o.name.includes('|')?o.name:o.parent.name;const [nm,gr,mo]=(o.userData.name||n).split('|');const geo=o.geometry,at=geo.attributes
    const N=nm.replaceAll('_',' ')
    if(N==='Piso'){piso=o;continue}
    const ld=mo==='a'?(at.uv1||at.uv):mo==='v'?at.color:null;if(ld)geo.setAttribute('aLuz',ld);if(N==='Para-brisa')geo.setAttribute('aPb',at.uv)
    ;['uv','uv1','color'].forEach(a=>geo.deleteAttribute(a))
    const k=N+mo;const mk=(nome,k)=>{if(!mats[k]){const m=material(nome,mo);if(nome==='Casco'||nome==='Grafite'){m.userData.casco=nome==='Casco';comMetal(m)}mats[k]=m}return mats[k]}
    const m=new THREE.Mesh(geo,mk(N,k));m.applyMatrix4(o.matrixWorld);m.name=n;const vid=N.startsWith('Vidro')&&N!=='Vidro interno';m.castShadow=!vid;m.receiveShadow=true;if(vid)m.renderOrder=5;barco.add(m);(nos[gr]??=[]).push(m)
    if(N==='Para-brisa'){m.material.shadowSide=THREE.DoubleSide;const v=new THREE.Mesh(geo,mk('Para-brisa vidro','pbv'+mo));v.applyMatrix4(o.matrixWorld);v.renderOrder=5;barco.add(v)}
  }
  // primeira passada só de profundidade: cada pixel do barco é pintado uma vez, mesmo com peças umas atrás das outras
  const mp=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide});mp.onBeforeCompile=s=>{s.uniforms.uClip=uClip;s.vertexShader='invariant gl_Position;varying float vZ;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvZ=(modelMatrix*vec4(position,1.)).y;');s.fragmentShader='varying float vZ;uniform float uClip;\n'+s.fragmentShader.replace('void main() {','void main() {\nif(vZ<uClip)discard;')}
  for(const m of [...barco.children]){if(m.material.transparent||m.name.startsWith('Para-brisa'))continue;const q=new THREE.Mesh(m.geometry,mp);q.applyMatrix4(m.matrixWorld);q.renderOrder=-5;q.layers.set(1);const gr=m.name.split('|')[1];m.add(q);q.position.set(0,0,0);q.quaternion.identity();q.scale.set(1,1,1)}
  barco.children.forEach(m=>m.layers.set(2))
  // piso do estúdio: a cor do fundo escurecida pela sombra calculada no Blender
  const pg=new THREE.Mesh(piso.geometry,new THREE.ShaderMaterial({uniforms:{t:{value:tp}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D t;varying vec2 u;void main(){float a=texture2D(t,u).r;a*=a;vec2 b=abs(u-.5)*2.;float f=smoothstep(.98,.55,length(b));a=mix(1.,smoothstep(0.,.985,a),f);gl_FragColor=vec4(vec3(.800,.806,.815)*mix(.10,1.,a),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));pg.applyMatrix4(piso.matrixWorld)
  const longe=new THREE.Mesh(new THREE.CircleGeometry(400,48),new THREE.MeshBasicMaterial({color:new THREE.Color().setRGB(.800,.806,.815,THREE.LinearSRGBColorSpace)}));longe.rotation.x=-Math.PI/2;longe.position.y=-1.757
  const est=new THREE.Group();est.add(pg,longe,...(nos.cavaletes||[]));s.add(est)
  const ctl=new OrbitControls(cam,canvas);ctl.enableDamping=!calmo.matches;ctl.dampingFactor=.07;ctl.enablePan=false;ctl.zoomSpeed=.6
  const E={r,s,cam,ctl,nos,vista:'heroi',cenario:'enseada',hora:'dia',antes:null,corte:.5,sujo:3,p:null}
  let aspecto=16/9,anim=null,ultimo=0,agito=0
  const fovDe=(l,a)=>2*Math.atan(36/a/2/l)*180/Math.PI
  const lente=()=>{cam.aspect=aspecto;cam.fov=fovDe(E.lente||47,Math.min(aspecto,1.9));cam.updateProjectionMatrix()}
  E.pedir=(n=1)=>{E.sujo=Math.max(E.sujo,n);agua.refazer=barcoVelho=true};E.sombra=()=>{r.shadowMap.needsUpdate=true;E.pedir()}
  E.clima=(c,h)=>{E.cenario=c;E.hora=h;const e=c==='estudio',p=E.p=clima(c,h),k=e?c:c+h
    if(!cache[k])cache[k]=pm.fromScene(amb,0,.1,100,{size:512}).texture
    if(!e){camCubo.update(r,cenaCeu)}
    s.environment=cache[k];s.environmentIntensity=p.env;r.toneMappingExposure=p.exp;sol.color.copy(p.solCor);sol.intensity=p.luz;sol.position.copy(p.sol).multiplyScalar(40).add(B([9.6,0,2]));sol.target.position.copy(B([9.6,0,2]));sol.target.updateMatrixWorld()
    agua.material.uniforms.uAgua.value.copy(p.agua);agua.material.uniforms.uNoite.value=p.noite;agua.material.uniforms.uLuzCor.value.setScalar(p.luz*.6);U.noite.value=p.noite;uCab.value.setRGB(...(p.noite?[1.15,.72,.42]:[.95,.90,.83]));uDeque.value.setRGB(...(p.noite?[.85,.52,.29]:[0,0,0]))
    agua.visible=!e;est.visible=e;uClip.value=e?-9:0;(nos.cavaletes||[]).forEach(o=>o.visible=e);limites();E.sombra();E.pedir(4)}
  function limites(){const v=VISTAS.find(v=>v.id===E.vista),e=E.cenario==='estudio';ctl.enableZoom=!v.dentro;ctl.rotateSpeed=v.dentro?-.32:.55
    if(v.dentro){ctl.minDistance=0;ctl.maxDistance=1;ctl.minPolarAngle=1.05;ctl.maxPolarAngle=2.0}else{ctl.minDistance=3.2;ctl.maxDistance=60;ctl.minPolarAngle=.12;ctl.maxPolarAngle=e?1.60:1.53}cam.near=v.dentro?.04:.25;cam.updateProjectionMatrix()}
  const pose=v=>{const c=B(v.cam),t=B(v.alvo);if(v.dentro){const d=t.clone().sub(c).normalize().multiplyScalar(.12);return{c,t:c.clone().add(d),l:v.lente}}return{c,t,l:v.lente}}
  const por=q=>{cam.position.copy(q.c);ctl.target.copy(q.t);E.lente=q.l;lente();ctl.update()}
  E.ir=(id,imediato)=>{const a=VISTAS.find(v=>v.id===E.vista),v=VISTAS.find(v=>v.id===id);if(!v)return;const q=pose(v);E.vista=id;ctl.autoRotate=false;E.aoGirar?.(false)
    if(imediato||calmo.matches){limites();por(q);anim=null;E.pedir(4);return}
    if(a.dentro||v.dentro){canvas.classList.add('some');clearTimeout(E.tt);E.tt=setTimeout(()=>{limites();por(q);E.pedir(4);canvas.classList.remove('some')},260);anim=null;return}
    limites();const s0=new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)),s1=new THREE.Spherical().setFromVector3(q.c.clone().sub(q.t));let dt=s1.theta-s0.theta;if(dt>Math.PI)dt-=2*Math.PI;if(dt<-Math.PI)dt+=2*Math.PI
    anim={t0:performance.now(),d:900+Math.min(700,Math.abs(dt)*350),s0,s1,dt,a0:ctl.target.clone(),a1:q.t,l0:E.lente,l1:q.l}}
  ctl.addEventListener('start',()=>{anim=null;ctl.autoRotate=false;E.aoGirar?.(false)});ctl.addEventListener('change',()=>{agito=performance.now();E.pedir()})
  E.girar=v=>{if(v){if(VISTAS.find(x=>x.id===E.vista).dentro||!['heroi','perfil','popa3','frente','alto'].includes(E.vista))E.ir('heroi',true);anim=null}ctl.autoRotate=v;ctl.autoRotateSpeed=1.1;E.pedir()}
  const sph=new THREE.Spherical()
  // Três camadas: fundo (céu, mar ou piso, em definição menor), barco (só refeito quando algo muda) e a soma das duas.
  const alvoB=()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}),alvoF=()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType})
  const jogo=()=>({b:alvoB(),b2:null,f:alvoF(),a:null,a2:null,n:0}),palco=jogo(),pequeno=jogo()
  const tq=new THREE.Scene(),cq=new THREE.OrthographicCamera(-1,1,1,-1,0,1),mq=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{b:{value:null},b2:{value:null},f:{value:null},eB:{value:1},peso:{value:1},liso:{value:false},corte:{value:-1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D b,b2,f;uniform float eB,corte,peso;uniform bool liso;varying vec2 u;void main(){vec4 c=u.x<corte?texture2D(b2,u*eB):texture2D(b,u*eB);c*=peso;vec4 t=c;c.rgb=c.a>.001?c.rgb/c.a:vec3(0.);
      gl_FragColor=vec4(texture2D(f,u).rgb,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec4 fundo=gl_FragColor;gl_FragColor=vec4(c.rgb,1.);if(!liso){
      #include <colorspace_fragment>
      }
      gl_FragColor=vec4(mix(fundo.rgb,gl_FragColor.rgb,clamp(t.a,0.,1.)),1.);}`})
  const quadGeo=new THREE.PlaneGeometry(2,2),quad=new THREE.Mesh(quadGeo,mq);quad.frustumCulled=false;tq.add(quad)
  let par=0,escMov=1,escB=1,barcoVelho=true
  const FUNDO=.62
  function passaBarco(rt,w,h){rt.viewport.set(0,0,w,h);rt.scissor.set(0,0,w,h);rt.scissorTest=true;cam.layers.set(2);cam.layers.enable(1);r.setClearColor(0,0);uTom.value=r.toneMappingExposure;r.setRenderTarget(rt);r.render(s,cam);uTom.value=0}
  function passaFundo(rt,x0,x1){const w=rt.width,h=rt.height;rt.scissor.set(Math.round(x0*w),0,Math.round((x1-x0)*w)+1,h);rt.scissorTest=true;cam.layers.set(0);r.setRenderTarget(rt);r.render(s,cam)}
  // Parado, o barco é desenhado mais vezes com desvios menores que um pixel e as imagens são somadas: contornos lisos sem pesar no movimento.
  const NA=16,MOSTRA=8,halton=(i,b)=>{let f=1,v=0;while(i>0){f/=b;v+=f*(i%b);i=Math.floor(i/b)}return v}
  const ts=new THREE.Scene(),ms=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,uniforms:{b:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D b;varying vec2 u;void main(){vec4 c=texture2D(b,u);vec3 k=clamp(c.rgb/max(c.a,1e-4),0.,1.);k=mix(1.055*pow(k,vec3(.41666))-.055,k*12.92,vec3(lessThanEqual(k,vec3(.0031308))));gl_FragColor=vec4(k*c.a,c.a);}'}),qs=new THREE.Mesh(quadGeo,ms);qs.frustumCulled=false;ts.add(qs)
  const am=alvoF()
  function amostra(ac,W,H,n){if(am.width!==W||am.height!==H)am.setSize(W,H);if(ac.width!==W||ac.height!==H)ac.setSize(W,H)
    const e=cam.projectionMatrix.elements,x=e[8],y=e[9];e[8]+=(halton(n+1,2)-.5)*2.6/W;e[9]+=(halton(n+1,3)-.5)*2.6/H;passaBarco(am,W,H);e[8]=x;e[9]=y
    r.setRenderTarget(ac);if(!n){r.setClearColor(0,0);r.clear()}ms.uniforms.b.value=am.texture;r.autoClear=false;r.render(ts,cq);r.autoClear=true}
  function somar(j,W,H){j.a??=alvoF();if(j===palco&&E.antes){j.a2??=alvoF();E.antes.aplicarPadrao();amostra(j.a2,W,H,j.n);E.antes.aplicarAtual()}amostra(j.a,W,H,j.n);j.n++}
  function compor(j,W,H,mexendo){ // W,H em pixels reais
    const caber=(rt,w,h)=>{if(rt.width!==w||rt.height!==h){rt.setSize(w,h);return true}},R=Math.min(1,Math.sqrt(ORC/(W*H))),BW=Math.round(W*R),BH=Math.round(H*R),fe=E.cenario==='estudio'?1:FUNDO*R,fw=Math.max(2,Math.round(W*fe)),fh=Math.max(2,Math.round(H*fe))
    if(caber(j.b,BW,BH)){agua.refazer=barcoVelho=true}caber(j.f,fw,fh);fundo.position.copy(cam.position)
    const novo=barcoVelho||j!==palco,e=mexendo?Math.min(1,Math.sqrt(ORCM/(BW*BH)))*escMov:1,w=Math.round(BW*e),h=Math.round(BH*e)
    if(j===palco&&E.antes){if(novo||mexendo){j.b2??=alvoB();caber(j.b2,BW,BH);E.antes.aplicarPadrao();passaBarco(j.b2,w,h);agua.refazer=true;passaFundo(j.f,0,E.corte);E.antes.aplicarAtual();passaBarco(j.b,w,h);agua.refazer=true;passaFundo(j.f,E.corte,1);escB=e}}
    else{if(novo||(j===palco&&!mexendo&&escB!==1)){passaBarco(j.b,w,h);if(j===palco)escB=e}if(mexendo&&(par^=1))agua.refazer=false;passaFundo(j.f,0,1)}
    agua.refazer=false
    if(novo||mexendo)j.n=0;else if(j===palco&&j.n<NA&&!anim)somar(j,W,H)
    if(j===palco)barcoVelho=false;else if(j!==pequeno)while(j.n<NA)somar(j,W,H)
    const liso=j.n>=MOSTRA
    mq.uniforms.b.value=(liso?j.a:j.b).texture;mq.uniforms.b2.value=liso?(j.a2||j.a).texture:(j.b2||j.b).texture;mq.uniforms.liso.value=liso;mq.uniforms.peso.value=liso?1/j.n:1;mq.uniforms.f.value=j.f.texture;mq.uniforms.eB.value=liso?1:j===palco?escB:e;mq.uniforms.corte.value=j===palco&&E.antes?E.corte:-1;r.setRenderTarget(null);r.render(tq,cq)}
  const desenhar=(mexendo=false)=>compor(palco,canvas.width,canvas.height,mexendo)
  E.desenhar=desenhar;E.liso=()=>palco.n
  // se o aparelho não acompanha enquanto a câmera se mexe, baixa a definição um degrau
  let ant=0,lentos=0,rapidos=0,tMini=0
  function vigiar(t,mexendo){const d=t-ant;ant=t;if(!mexendo||d>250)return;if(d>24)lentos++;else rapidos++;if(lentos+rapidos>=45){if(lentos>18&&escMov>.5)escMov*=.8;lentos=rapidos=0}}
  function quadro(t){requestAnimationFrame(quadro);if(document.hidden||!canvas.clientWidth)return
    if(anim){const k=Math.min(1,(t-anim.t0)/anim.d),e=ease(Math.max(0,k)),a=anim;sph.set(a.s0.radius+(a.s1.radius-a.s0.radius)*e,a.s0.phi+(a.s1.phi-a.s0.phi)*e,a.s0.theta+a.dt*e);ctl.target.lerpVectors(a.a0,a.a1,e);cam.position.setFromSpherical(sph).add(ctl.target);E.lente=a.l0+(a.l1-a.l0)*e;lente();if(k>=1)anim=null;agito=t;E.pedir()}
    ctl.update();const mar=E.cenario!=='estudio'&&!calmo.matches&&!E.antes,vivo=t-agito<180;if(E.vivo&&!vivo)E.pedir();E.vivo=vivo;vigiar(t,vivo||ctl.autoRotate)
    if(fila.length&&!vivo&&!anim&&!E.antes&&!ctl.autoRotate&&t-tMini>70){tMini=t;mini(fila.shift());E.sujo=Math.max(E.sujo,1)}
    const falta=!vivo&&!anim&&!ctl.autoRotate&&palco.n<NA
    if(E.sujo<=0&&!(mar&&vivo)&&!((mar||falta)&&t-ultimo>31))return
    if(E.sujo>0)E.sujo--;ultimo=t;agua.material.uniforms.uT.value=t/1000*.9;desenhar(vivo||ctl.autoRotate);E.aoDesenhar?.()}
  E.medir=()=>{const w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight;if(!w||!h)return;aspecto=w/h;r.setPixelRatio(calcDpr(w,h));r.setSize(w,h,false);lente();E.pedir(1);desenhar()}
  new ResizeObserver(E.medir).observe(canvas.parentElement)
  // foto fora do ciclo: desenha noutro tamanho, copia e devolve o palco como estava
  E.foto=(w,h,id,saida)=>{const g0={c:cam.position.clone(),t:ctl.target.clone(),l:E.lente,a:aspecto,n:cam.near},an=E.antes,v=VISTAS.find(v=>v.id===id),q=v&&pose(v),W=canvas.parentElement.clientWidth,H=canvas.parentElement.clientHeight,est=canvas.style.cssText
    const jf=jogo();E.antes=null;r.setPixelRatio(1);r.setSize(w,h,false);aspecto=w/h;agua.refazer=true;if(q){cam.position.copy(q.c);cam.lookAt(q.t);cam.near=v.dentro?.04:.25;E.lente=q.l}lente();compor(jf,w,h,false);jf.b.dispose();jf.f.dispose();jf.a?.dispose();const o=saida||document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(canvas,0,0)
    cam.near=g0.n;aspecto=g0.a;E.lente=g0.l;cam.position.copy(g0.c);ctl.target.copy(g0.t);cam.lookAt(g0.t);E.antes=an;r.setPixelRatio(DPR);r.setSize(W,H,false);lente();agua.refazer=barcoVelho=true;desenhar();return o}
  // miniatura: num canto do próprio palco, sem mudar o tamanho da tela; o quadro normal vem logo em seguida e cobre
  let fila=[];E.miniaturas=l=>{fila=l.slice()}
  const PW=276,PH=162;function mini(b){const v=VISTAS.find(v=>v.id===b.dataset.v),q=pose(v),g0={c:cam.position.clone(),q:cam.quaternion.clone(),l:E.lente,a:aspecto,n:cam.near},o=b.firstChild
    cam.position.copy(q.c);cam.lookAt(q.t);cam.near=v.dentro?.04:.25;E.lente=q.l;aspecto=PW/PH;lente();fundo.position.copy(cam.position);agua.refazer=true
    r.setViewport(0,0,PW/DPR,PH/DPR);r.setScissor(0,0,PW/DPR,PH/DPR);r.setScissorTest(true);compor(pequeno,PW,PH,false);r.setScissorTest(false);r.setViewport(0,0,canvas.parentElement.clientWidth,canvas.parentElement.clientHeight)
    if(o.width!==PW){o.width=PW;o.height=PH}o.getContext('2d').drawImage(canvas,0,canvas.height-PH,PW,PH,0,0,PW,PH)
    cam.position.copy(g0.c);cam.quaternion.copy(g0.q);cam.near=g0.n;aspecto=g0.a;E.lente=g0.l;lente();agua.refazer=true}
  E.clima(E.cenario,E.hora);por(pose(VISTAS[0]));
  // compila os materiais em paralelo antes do primeiro quadro, sem travar a página
  progresso?.(1.1);const tp0=performance.now();cam.layers.enableAll();r.setRenderTarget(palco.b);await Promise.race([r.compileAsync(s,cam),new Promise(f=>setTimeout(f,8000))]);r.setRenderTarget(null);E.tCompila=performance.now()-tp0;E.tAntes=tp0
  E.medir();requestAnimationFrame(quadro);return E}
