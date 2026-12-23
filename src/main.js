import './estilo.css'
import {criarCena,VISTAS} from './cena.js'
import {SECOES,GRUPOS,PADRAO,itemDe,aplicar,validar,codificar,decodificar,mudancas,FICHA} from './opcoes.js'
const $=q=>document.querySelector(q),el=(t,a={},...f)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(a))k==='on'?Object.entries(v).forEach(([n,h])=>e.addEventListener(n,h)):k==='html'?(v!=null&&(e.innerHTML=v)):v!=null&&v!==false&&e.setAttribute(k,v===true?'':v);e.append(...f.filter(x=>x!=null));return e}
const ic=n=>`<svg aria-hidden="true"><use href="#i-${n}"/></svg>`,CH='fly62.salvas',est=new URLSearchParams(location.hash.slice(1))
let cfg=decodificar(location.hash),E=null,rolando=0
const amostra=(it,cf)=>{const c=it.s==='casco'?itemDe(GRUPOS[0],cf.casco).s:it.s;return{class:'a '+(it.metal?'metalico':it.tipo||'pintura'),style:`--c:${c};--c2:${it.s2||c};--j:${itemDe(GRUPOS.find(g=>g.id==='calafeto'),cf.calafeto).s}`}}
// ---------- painel
const vivos=[]
function montar(){
  for(const s of SECOES){
    const corpo=el('div',{class:'corpo'+(s.id==='equip'?' eq':''),id:'c-'+s.id}),bt=el('button',{'aria-expanded':'true','aria-controls':'c-'+s.id,html:`<span>${s.nome}</span>${ic('seta')}`,on:{click(){const a=bt.getAttribute('aria-expanded')!=='true';bt.setAttribute('aria-expanded',a);corpo.hidden=!a;if(a)ver(s.vista)}}})
    s.no=el('section',{class:'cartao','data-s':s.id,'aria-label':s.nome},el('h2',{},bt),corpo);s.bt=bt;s.corpo=corpo
    for(const g of s.grupos){const no=g.no=el('div',{class:'g'});corpo.append(no)
      if(g.forma==='chave'){const b=el('button',{class:'ch',role:'switch',html:`<span><b>${g.nome}</b><small>${g.texto}</small></span><i></i>`,on:{click(){mudar(g,cfg[g.id]?0:1,g.vista)}}});no.append(b);vivos.push(()=>b.setAttribute('aria-checked',!!cfg[g.id]));continue}
      const radios=[],mk=(it,cls,html)=>{const b=el('button',{role:'radio','aria-label':it.nome,title:it.nome,...cls,html,on:{click(){mudar(g,it.id)},keydown(e){const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const n=radios[(radios.indexOf(b)+d+radios.length)%radios.length];n.focus();n.click()}}});b.it=it;radios.push(b);return b}
      const grupo=(cls,...f)=>el('div',{class:cls,role:'radiogroup','aria-label':g.nome||s.nome},...f)
      if(g.forma==='texto')no.append(el('h3',{},g.nome),grupo('tx',...g.itens.map(i=>mk(i,{title:null},i.nome))))
      else if(g.forma==='ficha')no.append(grupo('fi',...g.itens.map(i=>mk(i,{title:null},`<strong>${i.nome}<em>${i.marca}</em></strong><span>${i.texto}</span><dl>${i.dados.map(d=>`<div><dt>${d[0]}</dt><dd>${d[1]}</dd></div>`).join('')}</dl>`))))
      else{(g.subgrupos||[{nome:g.nome,itens:g.itens}]).forEach(sg=>{const at=el('p',{class:'atual'}),gr=grupo('am',...sg.itens.map(i=>mk(i,amostra(i,cfg))));no.append(el('div',{style:sg===g.subgrupos?.[1]?'margin-top:22px':null},el('h3',{},sg.nome),at,gr));vivos.push(()=>{const i=sg.itens.find(i=>i.id===cfg[g.id]);at.hidden=!i;at.innerHTML=i?`<b>${i.nome}</b>`:''})})
        vivos.push(()=>radios.forEach(b=>b.setAttribute('style',amostra(b.it,cfg).style)))}
      if(g.medida){const inp=el('input',{type:'color','aria-label':'Escolher cor sob medida',value:/^[0-9a-f]{6}$/.test(cfg[g.id])?'#'+cfg[g.id]:'#2f6f7e',on:{input(e){mudar(g,e.target.value.slice(1),null,true)},change(){fila()}}}),sm=el('div',{class:'sm',html:`<i></i><span><b>${g.medida.nome}</b><small>${g.medida.texto}</small></span>`},inp);no.append(sm);vivos.push(()=>{const on=/^[0-9a-f]{6}$/.test(cfg[g.id]);sm.classList.toggle('on',on);sm.style.setProperty('--c',on?'#'+cfg[g.id]:'');sm.querySelector('small').textContent=on?'#'+cfg[g.id].toUpperCase():g.medida.texto})}
      vivos.push(()=>{const t=radios.some(b=>b.it.id===cfg[g.id]);radios.forEach((b,i)=>{const on=b.it.id===cfg[g.id];b.setAttribute('aria-checked',on);b.tabIndex=on||(!t&&!i)?0:-1})})}
    $('#secoes').append(s.no)}
  pintar()}
function pintar(){vivos.forEach(f=>f());const n=mudancas(cfg);$('#conta').textContent=n?`${n} ${n>1?'escolhas suas':'escolha sua'}`:'De série';$('#contasub').textContent=n?'em relação ao padrão':'Nenhuma alteração'}
function url(){const q=codificar(cfg);history.replaceState(null,'',q?'#'+q:location.pathname+location.search)}
let tf;const fila=()=>{clearTimeout(tf);tf=setTimeout(()=>miniaturas(),500)}
function refletir(chave){if(!E)return;aplicar(cfg,E.nos);E.pedir(3);if(chave)E.sombra();fila()}
let tu;function mudar(g,v,vista,leve){if(String(cfg[g.id])===String(v)&&!leve)return ver(vista||g.secao.vista);cfg={...cfg,[g.id]:v};pintar();clearTimeout(tu);tu=setTimeout(url,150);if(!leve)ver(vista||g.secao.vista);refletir(g.forma==='chave')}
function trocar(n){cfg=validar(n);pintar();url();refletir(true)}
// ---------- câmera e cena
let volta=null
function ver(id){if(!E||!id)return;if(id==='fundo'&&E.cenario!=='estudio'){volta=E.cenario;cena('estudio',E.hora)}else if(id!=='fundo'&&volta){cena(volta,E.hora);volta=null}
  if(E.vista!==id||E.mexeu)E.ir(id);E.mexeu=false;marcar()}
function marcar(){document.querySelectorAll('#mini button').forEach(b=>{const on=b.dataset.v===E.vista&&!E.mexeu;b.setAttribute('aria-pressed',on);if(on){const m=$('#mini'),x=b.offsetLeft-m.offsetLeft;if(x<m.scrollLeft||x+b.offsetWidth>m.scrollLeft+m.clientWidth-40)m.scrollLeft=x-m.clientWidth/2}})}
const CENAS=[['enseada','Enseada'],['mar','Mar aberto'],['estudio','Estúdio']],HORAS=[['dia','Dia'],['tarde','Poente'],['noite','Noite']]
function cena(c,h){E.clima(c,h);document.querySelectorAll('#cenas button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));document.querySelectorAll('#horas button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.h===h));$('#blocohora').hidden=c==='estudio';fila()}
function miniaturas(){E?.miniaturas([...document.querySelectorAll('#mini button')])}
function comparar(v){$('#corte').hidden=!v;$('#b-antes').setAttribute('aria-pressed',v);E.antes=v?{aplicarPadrao:()=>aplicar(PADRAO,E.nos),aplicarAtual:()=>aplicar(cfg,E.nos)}:null;E.pedir(3)}
function corte(x){x=Math.min(.98,Math.max(.02,x));E.corte=x;$('#corte').style.setProperty('--x',x*100+'%');$('#corte button').setAttribute('aria-valuenow',Math.round(x*100));E.pedir()}
// ---------- folhas
const aviso=t=>{const a=$('#aviso');a.textContent=t;a.classList.add('on');clearTimeout(aviso.t);aviso.t=setTimeout(()=>a.classList.remove('on'),2600)}
function folha(html,pq){const d=$('#folha');d.classList.toggle('pq',!!pq);d.firstElementChild.innerHTML=`<button class="fx" aria-label="Fechar">${ic('x')}</button>`+html;d.querySelector('.fx').onclick=()=>d.close();if(!d.open)d.showModal();d.firstElementChild.scrollTop=0;return d}
$('#folha').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()})
const tabela=l=>`<table class="dt">${l.map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`
const motor=c=>{const m=itemDe(GRUPOS.find(g=>g.id==='motor'),c.motor);return[['Motores',m.nome],['Potência',m.texto],['Velocidade máxima',m.dados[0][1]],['Cruzeiro',m.dados[1][1]]]}
const FONTE='<p class="fonte">Dados de azimutyachts.com, consultados em 23/12/2026. Velocidades na condição de teste do estaleiro.</p>'
async function copiar(t){try{await navigator.clipboard.writeText(t);return true}catch{return false}}
function compartilhar(){url();const l=location.href;copiar(l).then(ok=>{if(ok)aviso('Link da configuração copiado');else{const d=folha(`<h2>Compartilhar</h2><p>Copie o link abaixo.</p><div class="cod"><input readonly aria-label="Link" value="${l.replace(/"/g,'&quot;')}"></div>`,true);d.querySelector('input').select()}})}
const nomearq=()=>'fly-62-'+(itemDe(GRUPOS[0],cfg.casco).nome.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-'))+'.jpg'
function baixar(id){E.foto(2400,1350,id).toBlob(b=>{const u=URL.createObjectURL(b),a=el('a',{href:u,download:nomearq()});a.click();setTimeout(()=>URL.revokeObjectURL(u),4000);aviso('Imagem baixada')},'image/jpeg',.93)}
function resumo(){const img=E.foto(1600,800,E.cenario==='estudio'?'popa3':'heroi').toDataURL('image/jpeg',.88)
  const lin=GRUPOS.filter(g=>g.forma!=='chave'&&g.id!=='motor').map(g=>{const i=itemDe(g,cfg[g.id]),m=String(cfg[g.id])!==String(PADRAO[g.id]),a=i.s&&g.forma!=='texto'?amostra(i,cfg):null;return`<div class="it"><div ${a?`class="${a.class}" style="${a.style}"`:''}></div><p><span>${g.id==='casco'?'Casco':g.id==='tipo'?'Estofados externos, material':g.id==='tecido'?'Estofados externos, cor':g.id==='teca'?'Piso do convés':g.id==='madeira'?'Madeira do interior':g.nome}</span><br>${i.nome}</p><em>${m?'Sua escolha':''}</em></div>`}).join('')
  const eq=GRUPOS.filter(g=>g.forma==='chave').map(g=>[g.nome,cfg[g.id]?'Sim':'Não'])
  const d=folha(`<h2>Sua Fly 62</h2><img class="capa" src="${img}" alt="Sua configuração da Fly 62"><div class="cols"><div><h3>Cores e materiais</h3>${lin}</div><div><h3>Motorização</h3>${tabela(motor(cfg))}<h3 style="margin-top:28px">Equipamentos</h3>${tabela(eq)}<h3 style="margin-top:28px">Dados técnicos</h3>${tabela(FICHA)}${FONTE}</div></div><div class="pe"><button class="bt escuro" data-a="c">Compartilhar</button><button class="bt claro" data-a="p">Imprimir ou salvar em PDF</button><button class="bt claro" data-a="b">Baixar imagem</button></div>`)
  d.querySelector('.pe').onclick=e=>({c:compartilhar,p:()=>window.print(),b:()=>baixar(E.cenario==='estudio'?'popa3':'heroi')})[e.target.dataset.a]?.()}
const salvas=()=>{try{return JSON.parse(localStorage.getItem(CH))||[]}catch{return[]}}
const guardar=l=>{try{localStorage.setItem(CH,JSON.stringify(l));return true}catch{return false}}
function salvar(){const l=salvas(),q=codificar(cfg);if(l.some(x=>x.q===q))return aviso('Esta configuração já está salva');l.unshift({q,d:Date.now(),n:itemDe(GRUPOS[0],cfg.casco).nome,i:E.foto(264,150,'popa3').toDataURL('image/jpeg',.8)});aviso(guardar(l.slice(0,30))?'Configuração salva neste navegador':'O navegador não deixou salvar. Use Compartilhar para guardar o link')}
function abrir(){const l=salvas();const d=folha(`<h2>Abrir configuração</h2><div class="sv">${l.length?'':'<p>Nenhuma configuração salva ainda. Use “Salvar configuração” para guardar a atual.</p>'}</div><form class="cod"><input aria-label="Link da configuração" placeholder="Ou cole um link compartilhado"><button class="bt escuro">Abrir</button></form>`,true),v=d.querySelector('.sv')
  l.forEach(x=>{const im=el('img',{alt:''});if(/^data:image\/jpeg/.test(x.i))im.src=x.i;const b=el('button',{class:'ab',on:{click(){trocar(decodificar(x.q));d.close()}}}),t=el('b');t.textContent='Casco '+x.n;const n=mudancas(decodificar(x.q)),sm=el('small');sm.textContent=`${new Date(x.d).toLocaleDateString('pt-BR')} · ${n===1?'1 escolha':n+' escolhas'}`;b.append(t,sm);v.append(el('div',{},im,b,el('button',{class:'link','aria-label':'Apagar configuração',html:ic('x'),on:{click(){guardar(salvas().filter(y=>y.q!==x.q));abrir()}}})))})
  d.querySelector('form').onsubmit=e=>{e.preventDefault();const t=d.querySelector('.cod input').value.trim();const c=decodificar(t);if(!t||!mudancas(c))return aviso('Esse link não tem uma configuração');trocar(c);d.close()}}
// ---------- ligações
montar()
$('#resumo').onclick=()=>E&&resumo();$('#compartilhar').onclick=compartilhar;$('#salvar').onclick=()=>E&&salvar();$('#abrir').onclick=abrir
$('#zerar').onclick=()=>{const a=cfg;if(!mudancas(a))return aviso('Já está na configuração de série');trocar(PADRAO);aviso('Configuração de série restaurada')}
$('#ficha').onclick=()=>folha(`<h2>Dados técnicos</h2>${tabela([...FICHA,...motor(cfg)])}${FONTE}`,true)
const nu=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
$('#busca').oninput=e=>{const q=nu(e.target.value.trim());let n=0;for(const s of SECOES){let ns=0;const tudo=nu(s.nome).includes(q);for(const g of s.grupos){const ok=!q||tudo||nu([g.nome,g.texto,g.medida?.nome,...(g.subgrupos||[]).map(x=>x.nome),...(g.lista||[]).map(i=>i.nome)].join(' ')).includes(q);g.no.hidden=!ok;ns+=ok;g.no.querySelectorAll('.a').forEach(b=>b.style.opacity=!q||tudo||nu(g.nome).includes(q)||nu(b.it.nome).includes(q)?'':'.22')}s.no.hidden=!ns;n+=ns;if(q&&ns){s.bt.setAttribute('aria-expanded',true);s.corpo.hidden=false}}$('#nada').hidden=!!n}
// a câmera acompanha a seção que está sendo lida
let ult='casco',ts;addEventListener('scroll',()=>{clearTimeout(ts);ts=setTimeout(()=>{if(!E||Date.now()<rolando||$('#busca').value||$('#folha').open)return;const lim=innerWidth<=860?$('.palco-col').getBoundingClientRect().bottom+140:innerHeight*.42;const a=[...SECOES].reverse().find(s=>s.no.getBoundingClientRect().top<lim)||SECOES[0];if(a.id!==ult){ult=a.id;ver(a.vista)}},180)},{passive:true})
$('#b-cena').onclick=e=>{const b=e.currentTarget,a=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',a);$('#ajuste').hidden=!a}
$('#b-antes').onclick=()=>{if(!E)return;const v=!E.antes;if(v&&!mudancas(cfg))return aviso('Mude alguma opção para comparar com a de série');comparar(v)}
$('#b-girar').onclick=()=>E&&E.girar(!E.ctl.autoRotate)&&0;$('#b-foto').onclick=()=>E&&baixar(E.mexeu?null:E.vista)
$('#b-cheia').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('#palco').requestFullscreen?.().catch(()=>aviso('O navegador não abriu a tela cheia'))
$('#mais').onclick=()=>{const m=$('#mini');m.scrollLeft=m.scrollLeft+m.clientWidth>=m.scrollWidth-8?0:m.scrollLeft+m.clientWidth*.8}
{const b=$('#corte button');b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);const p=$('#palco').getBoundingClientRect();b.onpointermove=m=>corte((m.clientX-p.left)/p.width);b.onpointerup=()=>b.onpointermove=null};b.onkeydown=e=>{const d={ArrowLeft:-.04,ArrowRight:.04}[e.key];if(d){e.preventDefault();corte(E.corte+d)}}}
$('#tela').addEventListener('keydown',e=>{const d={ArrowLeft:-.12,ArrowRight:.12}[e.key];if(!d||!E)return;e.preventDefault();const p=E.cam.position.clone().sub(E.ctl.target);p.applyAxisAngle(E.cam.up,d);E.cam.position.copy(E.ctl.target).add(p);E.mexeu=true;marcar();E.pedir()})
const barra=$('#carga b')
criarCena($('#tela'),k=>{if(k>1)barra.style.transition='transform 5s cubic-bezier(.2,.6,.3,1)';barra.style.transform=`scaleX(${k>1?.96:Math.max(.04,k*.4)})`}).then(e=>{E=e;
  CENAS.forEach(([c,n])=>$('#cenas').append(el('button',{'data-c':c,'aria-label':n,title:n,on:{click(){volta=null;cena(c,E.hora)}}})));HORAS.forEach(([h,n])=>$('#horas').append(el('button',{'data-h':h,html:n,on:{click(){cena(E.cenario,h)}}})))
  const fundos={enseada:'linear-gradient(#5f9ad0 0,#bcd6ea 38%,#5d7466 39%,#8f9d86 52%,#1d5a68 53%,#0d3a48)',mar:'linear-gradient(#4d8bcb,#c5dced 52%,#16505f 53%,#0a2f3c)',estudio:'linear-gradient(#f2f3f4,#dfe1e4 60%,#c9ccd0)'};document.querySelectorAll('#cenas button').forEach(b=>b.style.background=fundos[b.dataset.c])
  VISTAS.filter(v=>!v.escondida).forEach(v=>$('#mini').append(el('button',{'data-v':v.id,'aria-label':v.nome,title:v.nome,on:{click(){volta&&(cena(volta,E.hora),volta=null);E.ir(v.id);E.mexeu=false;marcar()}}},el('canvas'))))
  E.aoGirar=v=>{$('#b-girar').setAttribute('aria-pressed',v);if(v)E.mexeu=true};const g0=E.girar;E.girar=v=>{g0(v);E.aoGirar(v)};E.ctl.addEventListener('start',()=>{E.mexeu=true;marcar()})
  aplicar(cfg,E.nos);cena('enseada','dia');marcar();if(!import.meta.env.PROD||est.has('teste'))window.E=E,window.cfgAtual=()=>cfg
  barra.style.transform='';setTimeout(()=>$('#carga').classList.add('fim'),60);setTimeout(()=>$('#carga').remove(),900)
}).catch(e=>{console.error(e);$('#carga').innerHTML='<span>Não consegui carregar o modelo 3D. Recarregue a página ou use um navegador com WebGL.</span>'})
