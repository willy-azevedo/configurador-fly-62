// Materiais do barco: mesmos valores do Blender, com desenho procedural de teca, madeira, tecido, faixa do casco e para-brisa.
import * as THREE from 'three'
import {RUIDO} from './ceu.js'
export const uLuz={value:null},uCab={value:new THREE.Color()},uDeque={value:new THREE.Color()},uClip={value:-9},uTom={value:0} // uTom: exposição do ajuste de brilho feito na própria peça (0 = desligado) // luz da cabine e dos conveses
const DENTRO=new Set(['Carvalho','Tecido claro','Couro claro','Almofada verde','Gelcoat fosco','Tampo','Preto brilho','Preto'])
const COMUM=/*glsl*/`varying vec3 vB;varying vec3 vBn;varying vec4 vLz;varying vec2 vPb;uniform sampler2D uLuz;uniform vec3 uCab,uDeque;uniform float uClip,uModo,uDen,uTom;
vec3 tomNeutro(vec3 c){c*=uTom;float x=min(c.r,min(c.g,c.b));c-=x<.08?x-6.25*x*x:.04;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float n=1.-.0576/(p-.52);c*=n/p;return mix(c,vec3(n),1.-1./(.15*(p-n)+1.));}
float caixa(vec3 p,vec3 a,vec3 b){vec3 q=smoothstep(a-.12,a+.12,p)*smoothstep(b+.12,b-.12,p);return q.x*q.y*q.z;}
${RUIDO}
float oclus;float lerLuz(){
if(uModo<.5){float a=texture2D(uLuz,vLz.xy).r;return a*a;}return uModo<1.5?vLz.r:.8;}
vec3 relevo(vec3 n,vec3 p,float h,float f){vec3 sx=dFdx(p),sy=dFdy(p);vec3 r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-f*g);}
vec2 plano(){vec3 n=abs(normalize(vBn));return n.z>.62?vB.xy:(n.x>n.y?vB.yz:vB.xz);}`
function injetar(m,{modo='g',cor='',normal='',fim='',uniforms={},chave}){
  if(!cor){cor='diffuseColor.rgb=uCor;';uniforms={...uniforms,uCor:{value:m.color.clone()}}}
  const uModo={value:modo==='a'?0:modo==='v'?1:2},uDen={value:DENTRO.has(chave)?chave==='Gelcoat fosco'?2:1:0}
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uLuz,uCab,uDeque,uClip,uModo,uDen,uTom},uniforms)
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      invariant gl_Position;attribute vec4 aLuz;attribute vec2 aPb;varying vec3 vB;varying vec3 vBn;varying vec4 vLz;varying vec2 vPb;`)
      .replace('#include <project_vertex>',`#include <project_vertex>
      vec3 wp=(modelMatrix*vec4(position,1.)).xyz;vB=vec3(wp.x,-wp.z,wp.y);vec3 wn=mat3(modelMatrix)*normal;vBn=vec3(wn.x,-wn.z,wn.y);vLz=aLuz;vPb=aPb;`)
    const decl=Object.entries(uniforms).map(([k,u])=>`uniform ${u.value.isColor||u.value.isVector3?'vec3':'float'} ${k};`).join('')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\n${decl}${COMUM}`)
      .replace('#include <color_fragment>',`#include <color_fragment>\nif(vB.z<uClip)discard;oclus=lerLuz();\n${cor}`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n${normal}`)
      .replace('#include <aomap_fragment>',`
        reflectedLight.indirectDiffuse*=oclus;float nvO=saturate(dot(geometryNormal,geometryViewDir));
        float so=saturate(pow(nvO+oclus,exp2(-16.*material.roughness-1.))-1.+oclus);so=mix(so,1.,.12);so*=1.-.8*caixa(vB,vec3(5.75,-1.8,1.),vec3(12.7,1.8,3.02));reflectedLight.indirectSpecular*=so;
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect*=so;
        #endif
        #ifdef USE_SHEEN
          sheenSpecularIndirect*=oclus;
        #endif`)
      .replace('#include <opaque_fragment>',`{vec3 nb=normalize(vBn);if(!gl_FrontFacing)nb=-nb;float ci=.55+.45*nb.z;
if(uDen>.5)outgoingLight+=diffuseColor.rgb*uCab*caixa(vB,vec3(5.75,-1.86,1.),vec3(13.,1.86,3.2))*(uDen>1.5?1.1:ci)*sqrt(oclus+.05);
float pe=caixa(vB,vec3(2.9,-1.95,1.),vec3(5.5,1.95,3.12))+caixa(vB,vec3(5.4,-1.75,3.25),vec3(10.7,1.75,5.55));outgoingLight+=diffuseColor.rgb*uDeque*pe*max(ci-.1,.0)*sqrt(oclus+.02);}
${fim}\noutgoingLight=mix(vec3(0.),min(outgoingLight,vec3(6.)),vec3(greaterThanEqual(outgoingLight,vec3(0.))));if(any(isnan(outgoingLight)))outgoingLight=diffuseColor.rgb*.5;\n#include <opaque_fragment>`)
      .replace('#include <tonemapping_fragment>','if(uTom>0.)gl_FragColor.rgb=tomNeutro(gl_FragColor.rgb);')
  }
  const k=[cor,normal,fim,Object.keys(uniforms)].join('~');m.customProgramCacheKey=()=>k+(m.userData.metal||'');return m}
const P=o=>new THREE.MeshPhysicalMaterial(o)
export const C=h=>new THREE.Color(h)
export const lin=(r,g,b)=>new THREE.Color().setRGB(r,g,b,THREE.LinearSRGBColorSpace)
const G=THREE.DoubleSide
// uniforms que as opções mudam
export const U={
  casco:{value:lin(.86,.87,.88)},cascoMetal:{value:0},cascoAsp:{value:.2},super:{value:lin(.86,.87,.88)},fundo:{value:lin(.006,.012,.045)},faixa:{value:lin(.008,.009,.012)},
  teca0:{value:lin(.43,.365,.31)},teca1:{value:lin(.61,.54,.47)},calafeto:{value:lin(.018,.017,.016)},
  mad0:{value:lin(.36,.22,.12)},mad1:{value:lin(.53,.36,.21)},
  tecido:{value:lin(.65,.60,.545)},tipo:{value:0},sofa:{value:lin(.68,.66,.62)},almofada:{value:lin(.33,.4,.38)},lona:{value:lin(.75,.73,.68)},tipo0:{value:0},
  couro:{value:lin(.78,.75,.69)},couroExt:{value:lin(.78,.75,.69)},tira:{value:lin(.27,.12,.055)},detalhe:{value:lin(.055,.062,.075)},detMetal:{value:.6},detAsp:{value:.3},
  vidro:{value:lin(.012,.020,.024)},vidroOp:{value:.80},noite:{value:0}}
const METAL=`metalnessFactor=uMetal;`,
 fTeca=/*glsl*/`{float y=(vB.y+10.)/.052,w=fwidth(y),fr=fract(y),id=floor(y);float g=vn(vec2(vB.x*3.2,vB.y*76.))*.6+vn(vec2(vB.x*9.,vB.y*190.))*.4;g=mix(g,.5,smoothstep(.01,.05,fwidth(vB.y)));
   float r=mix(h21(vec2(id,3.)),.5,smoothstep(.4,1.2,w));vec3 c=mix(uC0,uC1,clamp(r*.45+g*.55,0.,1.));float l=smoothstep(.055+w*.5,.055-w*.5,abs(fr-.05));l=mix(l,.10,smoothstep(.5,1.4,w));diffuseColor.rgb=mix(c,uCal,l);}`,
 fMad=/*glsl*/`{vec2 p=abs(normalize(vBn)).z>.6?vB.xy:vec2(vB.x+vB.y,vB.z);float g=fbm(vec2(p.x*2.4,p.y*34.));float a=fbm(vec2(p.x*.9,p.y*7.)+3.);diffuseColor.rgb=mix(uC0,uC1,smoothstep(.22,.78,g*.6+a*.4));
   float q=p.y/.14,w=fwidth(q);diffuseColor.rgb*=1.-.35*smoothstep(.02+w,.0,abs(fract(q)-.5)-.0)*step(w,.4);}`,
 fTec=/*glsl*/`float hT=0.,fT=0.;{vec2 p=plano();float px=max(fwidth(vB.x),max(fwidth(vB.y),fwidth(vB.z)));
   if(uTipo<.5){vec2 q=p/.0030;fT=1.-smoothstep(.0008,.0030,px);vec2 s=abs(sin(q*3.14159));float qual=mod(floor(q.x)+floor(q.y),2.);hT=mix(s.x,s.y,qual);diffuseColor.rgb*=mix(1.,.80+.30*hT+.10*h21(floor(q)),fT);hT*=.0006;}
   else if(uTipo<1.5){fT=1.-smoothstep(.0010,.0040,px);hT=(vn(p*330.)*.6+vn(p*760.)*.4)*.00035;diffuseColor.rgb*=mix(1.,.93+.12*vn(p*330.),fT);}
   else{fT=1.-smoothstep(.0025,.0090,px);float b=vn(p*150.+vn(p*60.)*2.);hT=(b*.7+vn(p*420.)*.3)*.0030;diffuseColor.rgb*=mix(1.,.74+.42*b,fT);}
   diffuseColor.rgb*=.94+.10*fbm(p*3.1);}`,
 nTec=/*glsl*/`{float d=(vn(vB.xy*5.+vB.z*3.)+vn(vB.yz*6.))*.010;normal=relevo(normal,-vViewPosition,hT*fT+d,1.);}`,
 fPb=/*glsl*/`{vec2 pb=vec2(vPb.x-13.25,1.-vPb.y);float r=.13+.17*step(0.,pb.x);vec2 q=vec2(abs(pb.x)-.595,abs(pb.y)-1.585)+r;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;`
// alfa sobe com o reflexo: o vidro continua espelhando mesmo quando é transparente
const VIDRO='float rl=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);diffuseColor.a=clamp(max(diffuseColor.a,rl*.9),0.,1.);'
export function material(nome,modo){
  const o={side:G},I=(m,x={})=>injetar(m,{modo,chave:nome,...x}),t=(c,ty)=>I(P({...o,roughness:.92,sheen:.35,sheenRoughness:.5,sheenColor:C('#ffffff')}),{cor:'diffuseColor.rgb=uCor;'+fTec,normal:nTec,uniforms:{uCor:c,uTipo:ty}})
  switch(nome){
    case'Casco':return I(P({...o,roughness:.2,clearcoat:1,clearcoatRoughness:.03}),{uniforms:{uCor:U.casco,uFundo:U.fundo,uFaixa:U.faixa,uMetal:U.cascoMetal,uAsp:U.cascoAsp},
      cor:`float zz=vB.z-max(vB.x-11.,0.)*.018,wz=fwidth(zz)*.7+1e-5;float acima=smoothstep(-wz,wz,zz-.15),fx=smoothstep(-wz,wz,zz-.045)*(1.-acima),baixo=1.-smoothstep(-wz,wz,zz);
        float gr=(h21(floor(plano()*2600.))-.5)*uMetal*(1.-smoothstep(.0004,.0014,fwidth(vB.x)+fwidth(vB.z)));diffuseColor.rgb=mix(mix(uCor*(1.+gr*.5),uFaixa,fx),uFundo,baixo);`,
      normal:'',fim:''},0)
    case'Gelcoat':return I(P({...o,roughness:.28,clearcoat:1,clearcoatRoughness:.03}),{cor:'diffuseColor.rgb=uCor;',uniforms:{uCor:U.super}})
    case'Gelcoat fosco':return I(P({...o,color:lin(.8,.8,.79),roughness:.5}))
    case'Para-brisa':return I(P({...o,roughness:.28,clearcoat:1,clearcoatRoughness:.03}),{cor:fPb+'if(d<-.05)discard;diffuseColor.rgb=mix(uCor,vec3(.006,.007,.009),step(d,0.));}',uniforms:{uCor:U.super}})
    case'Para-brisa vidro':return I(P({...o,transparent:true,depthWrite:false,roughness:0,opacity:.7}),{cor:fPb+'if(d>=-.05)discard;}diffuseColor.rgb=uCor;diffuseColor.a=min(uOp,.86)*(1.-.35*uNoite);',uniforms:{uCor:U.vidro,uOp:U.vidroOp,uNoite:U.noite},fim:VIDRO})
    case'Vidro escuro':return I(P({...o,transparent:true,depthWrite:false,roughness:0,ior:1.7}),{cor:'diffuseColor.rgb=uCor;diffuseColor.a=uOp*uMul*(1.-.35*uNoite);',uniforms:{uCor:U.vidro,uOp:U.vidroOp,uMul:{value:1},uNoite:U.noite},fim:VIDRO})
    case'Vidro fume':return I(P({...o,transparent:true,depthWrite:false,roughness:0}),{cor:'diffuseColor.rgb=uCor;diffuseColor.a=uOp*uMul*(1.-.35*uNoite);',uniforms:{uCor:U.vidro,uOp:U.vidroOp,uMul:{value:.68},uNoite:{value:0}},fim:VIDRO})
    case'Vidro claro':return I(P({...o,transparent:true,depthWrite:false,color:lin(.5,.56,.56),roughness:0}),{cor:'diffuseColor.rgb=uCor;diffuseColor.a=uOp*uMul*(1.-.35*uNoite);',uniforms:{uCor:{value:lin(.5,.56,.56)},uOp:{value:.12},uMul:{value:1},uNoite:{value:0}},fim:VIDRO})
    case'Vidro interno':return I(P({...o,roughness:.03}),{cor:'diffuseColor.rgb=uCor*1.8;',fim:'outgoingLight+=vec3(1.,.66,.36)*uNoite*.55;',uniforms:{uCor:U.vidro,uNoite:U.noite}})
    case'Friso janela':return I(P({...o,color:lin(.30,.34,.35),roughness:.35,metalness:.4}))
    case'Galvanizado':return I(P({...o,color:lin(.50,.53,.55),roughness:.42,metalness:.85}))
    case'Teca':case'Teca clara':return I(P({...o,roughness:.62}),{cor:fTeca,uniforms:{uC0:U.teca0,uC1:U.teca1,uCal:U.calafeto}})
    case'Carvalho':return I(P({...o,roughness:.45}),{cor:fMad,uniforms:{uC0:U.mad0,uC1:U.mad1}})
    case'Inox':return I(P({...o,color:lin(.74,.745,.75),roughness:.14,metalness:1}))
    case'Inox escovado':return I(P({...o,color:lin(.62,.63,.64),roughness:.3,metalness:1}))
    case'Grafite':return I(P({...o,clearcoat:.7,clearcoatRoughness:.05,roughness:.3}),{cor:'diffuseColor.rgb=uCor;',uniforms:{uCor:U.detalhe,uMetal:U.detMetal,uAsp:U.detAsp}})
    case'Preto brilho':return I(P({...o,color:lin(.022,.027,.031),roughness:.05}))
    case'Borracha':return I(P({...o,color:lin(.02,.02,.02),roughness:.8}))
    case'Tecido bege':return t(U.tecido,U.tipo)
    case'Tecido claro':return t(U.sofa,U.tipo0)
    case'Almofada verde':return t(U.almofada,U.tipo0)
    case'Lona':return t(U.lona,U.tipo0)
    case'Couro claro':return I(P({...o,roughness:.5}),{cor:'diffuseColor.rgb=uCor;',uniforms:{uCor:U.couro}})
    case'Couro externo':return I(P({...o,roughness:.5}),{cor:'diffuseColor.rgb=uCor;',uniforms:{uCor:U.couroExt}})
    case'Couro caramelo':return I(P({...o,roughness:.55}),{cor:'diffuseColor.rgb=uCor;',uniforms:{uCor:U.tira}})
    case'Pedra cinza':return I(P({...o,color:lin(.4,.47,.47),roughness:.35}))
    case'Tampo':return I(P({...o,color:lin(.8,.78,.73),roughness:.22,clearcoat:.6}))
    case'Tela':return I(P({...o,color:lin(.01,.012,.015),roughness:.1}),{fim:`{vec2 p=vec2(vB.y+.75,vB.z-4.17)*vec2(1.,1.2);float lado=step(0.,p.x);vec2 q=vec2(abs(p.x)-.17,p.y);float b=step(abs(q.x),.14)*step(abs(q.y),.085);
        float r=length(q);vec3 c=mix(vec3(.02,.10,.16),vec3(.10,.17,.10),step(.52,fbm(q*18.+4.)));vec3 k=vec3(.01,.03,.04)+vec3(.1,.8,.6)*smoothstep(.004,.0,abs(mod(r,.03)-.015)-.0005)*.4*step(r,.085);outgoingLight+=mix(c,k,lado)*b*1.1;}`})
    case'Cavalete':return I(P({...o,color:lin(.16,.17,.18),roughness:.7}))
    default:return I(P({...o,color:lin(.012,.012,.013),roughness:.35}))
  }}
// metal e aspereza vindos de uniform
export function comMetal(m){m.userData.metal=m.userData.casco?'c':'m';const a=m.onBeforeCompile;m.onBeforeCompile=s=>{a(s);s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=uMetal;'+(m.userData.casco?'metalnessFactor*=acima;':'')).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=uAsp;'+(m.userData.casco?'roughnessFactor=mix(.55,uAsp,acima);':''))
   if(m.userData.casco)s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=mix(.1,1.,acima)*(1.-smoothstep(.3,.4,uAsp)*.92);')};return m}
