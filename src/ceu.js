// Céu, costa e estúdio calculados no shader. A mesma função pinta o fundo, ilumina o barco e aparece refletida na água.
import * as THREE from 'three'
export const RUIDO=/*glsl*/`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`
export const CEU=/*glsl*/`
uniform vec3 uSol,uZen,uHor,uSolCor,uNuvCor,uMar,uMorro;uniform float uNuv,uBrilho,uCosta,uEstrela,uEstudio;
vec3 estudio(vec3 d){
  float v=mix(.80,1.0,smoothstep(-.1,.9,d.y));vec3 c=vec3(v)*vec3(.985,.99,1.);
  float cx=smoothstep(.62,.80,d.y)*1.9;                                   // teto de luz
  cx+=smoothstep(.10,.0,abs(d.y-.34)-.13)*smoothstep(.10,.0,abs(d.z)-.55)*step(0.,d.x)*1.0; // painel de proa
  float faixa=smoothstep(.05,.0,abs(d.y-.02)-.05);                       // horizonte escuro, desenha o vinco no casco
  return c*.62+cx-faixa*.26;}
vec3 ceu(vec3 d,float ambiente){
  if(uEstudio>.5)return estudio(d);
  float h=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(h,.36));
  float s=max(dot(d,uSol),0.);c+=uSolCor*(pow(s,6.)*.10+pow(s,60.)*.22+pow(s,900.)*2.5*(1.-ambiente))*uBrilho;
  if(d.y>.0){
    vec2 p=d.xz/(d.y+.14);float n=fbm(p*.85+vec2(3.1,8.7)),n2=fbm(p*.85+vec2(3.1,8.7)+normalize(uSol.xz+.001)*.16);
    float k=smoothstep(uNuv,uNuv+.30,n);float luz=clamp(.72+(n-n2)*3.2,.35,1.15);
    c=mix(c,uNuvCor*luz+uSolCor*pow(s,8.)*.10*uBrilho,k*smoothstep(.0,.16,d.y)*.86);
    if(uEstrela>0.){vec2 q=d.xz/(d.y+.35)*95.;float e=h21(floor(q));vec2 f=fract(q)-.5;c+=uEstrela*step(.985,e)*smoothstep(.16,.0,length(f))*(e-.98)*60.*(1.-k)*smoothstep(.02,.25,d.y);}
  }
  if(uCosta>0.){vec2 a=normalize(d.xz+1e-5);
    float az=atan(a.y,a.x);float larg=.25+.75*smoothstep(-.6,.5,dot(a,normalize(vec2(-.35,-1.))));
    float n1=fbm(a*2.6+4.),n2=fbm(a*5.2+19.),fino=fbm(vec2(az*34.,2.))-.5,mata=fbm(vec2(az*230.,7.))-.5;
    float r1=(.010+.105*n1*n1*1.7+fino*.006)*larg,r2=(max(n2-.36,0.)*.23+fino*.007+mata*.0022)*smoothstep(-.1,.7,dot(a,normalize(vec2(.25,-1.))));
    float e=.0011;vec2 q=vec2(az*42.,d.y*62.);
    float m1=smoothstep(e,-e,d.y-r1);float s1=fbm(q*vec2(.8,1.)+vec2(d.y*70.,0.));vec3 far=mix(uMorro*(.8+.9*s1),uHor,.70);far=mix(far,uHor,smoothstep(.03,.0,d.y)*.35);c=mix(c,far,m1*uCosta);
    float m2=smoothstep(e,-e,d.y-r2);float t=fbm(q*2.6+vec2(d.y*150.,0.)),luzm=smoothstep(.30,.68,fbm(q*.9+vec2(d.y*60.,3.)));float rocha=smoothstep(.011,.004,d.y+t*.010);
    vec3 perto=uMorro*(.35+1.15*t)*(.65+.85*luzm);perto=mix(perto,(uHor*.38+uSolCor*.20)*(.55+.8*t),rocha*.75);perto=mix(perto,uHor,.20);c=mix(c,perto,m2*uCosta);}
  if(d.y<0.)c=mix(c,uMar,ambiente*smoothstep(0.,-.12,d.y));
  return c;}`
const cor=(r,g,b)=>new THREE.Color(r,g,b)
const dir=(x,y,z)=>new THREE.Vector3(x,z,-y).normalize()
// luz: direção do sol em coordenadas do barco (x proa, y bombordo, z cima)
const HORAS={
 dia:{sol:dir(-.12,-.70,.68),zen:cor(.045,.24,.60),hor:cor(.56,.77,.90),solCor:cor(1,.93,.82),nuvCor:cor(1.0,1.02,1.06),nuv:.50,brilho:1,estrela:0,mar:cor(.03,.17,.22),agua:cor(.004,.105,.125),morro:cor(.070,.115,.055),luz:5.4,exp:.94,env:1.0,noite:0},
 tarde:{sol:dir(.62,-.80,.17),zen:cor(.10,.19,.42),hor:cor(1.05,.60,.36),solCor:cor(1.25,.62,.27),nuvCor:cor(.92,.55,.44),nuv:.47,brilho:2.1,estrela:0,mar:cor(.10,.12,.15),agua:cor(.008,.045,.065),morro:cor(.07,.06,.075),luz:5.0,exp:.92,env:1.0,noite:0},
 noite:{sol:dir(.35,-.75,.62),zen:cor(.008,.014,.034),hor:cor(.040,.060,.105),solCor:cor(.30,.38,.55),nuvCor:cor(.05,.065,.10),nuv:.56,brilho:.30,estrela:1,mar:cor(.008,.016,.026),agua:cor(.001,.006,.011),morro:cor(.006,.009,.014),luz:.55,exp:1.75,env:1.5,noite:1},
 estudio:{sol:dir(.25,-.5,1),zen:cor(1,1,1),hor:cor(1,1,1),solCor:cor(1,1,1),nuvCor:cor(1,1,1),nuv:1,brilho:0,estrela:0,mar:cor(.7,.7,.7),agua:cor(0,0,0),morro:cor(0,0,0),luz:1.5,exp:.92,env:.95,noite:0}}
export const uCeu={uSol:{value:new THREE.Vector3(0,1,0)},uZen:{value:cor(0,0,0)},uHor:{value:cor(0,0,0)},uSolCor:{value:cor(0,0,0)},uNuvCor:{value:cor(0,0,0)},uMar:{value:cor(0,0,0)},uMorro:{value:cor(0,0,0)},uNuv:{value:.5},uBrilho:{value:1},uCosta:{value:1},uEstrela:{value:0},uEstudio:{value:0}}
export function clima(cenario,hora){
  const e=cenario==='estudio',p=e?HORAS.estudio:HORAS[hora]
  uCeu.uSol.value.copy(p.sol);uCeu.uZen.value.copy(p.zen);uCeu.uHor.value.copy(p.hor);uCeu.uSolCor.value.copy(p.solCor);uCeu.uNuvCor.value.copy(p.nuvCor);uCeu.uMar.value.copy(p.mar);uCeu.uMorro.value.copy(p.morro)
  uCeu.uNuv.value=p.nuv;uCeu.uBrilho.value=p.brilho;uCeu.uEstrela.value=p.estrela;uCeu.uEstudio.value=e?1:0;uCeu.uCosta.value=cenario==='enseada'?1:0
  return p}
const V=/*glsl*/`varying vec3 vD;void main(){vD=(modelMatrix*vec4(position,1.)).xyz-(modelMatrix*vec4(0.,0.,0.,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
export function domo(ambiente){
  return new THREE.Mesh(new THREE.SphereGeometry(1,64,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:!!ambiente,uniforms:uCeu,vertexShader:V,toneMapped:!ambiente,
    fragmentShader:`varying vec3 vD;${RUIDO}${CEU}void main(){vec3 d=normalize(vD);vec3 c=ceu(d,${ambiente?'1.':'0.'});${ambiente?'c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.52);':''}${ambiente?'':'if(uEstudio>.5)c=vec3(.800,.806,.815)*mix(1.,1.12,smoothstep(.0,.55,d.y));'}
    gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}))}

// céu na tela: lê o cubo pronto em vez de recalcular nuvens e morros em cada pixel
export function domoLeve(cubo){
  return new THREE.Mesh(new THREE.SphereGeometry(1,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uCubo:cubo,uEstudio:uCeu.uEstudio},vertexShader:V.replace('gl_Position=','gl_Position=').replace('vec4(position,1.);}','vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}'),
    fragmentShader:`varying vec3 vD;uniform samplerCube uCubo;uniform float uEstudio;void main(){vec3 d=normalize(vD);vec3 c=uEstudio>.5?vec3(.800,.806,.815)*mix(1.,1.12,smoothstep(.0,.55,d.y)):textureLod(uCubo,d,0.).rgb;
    gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}))}
