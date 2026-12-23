// Catálogo do configurador. Os nomes de cor e acabamento são descritivos (o site oficial não publica a cartela da Fly 62).
// Motorização e dados técnicos: https://azimutyachts.com/en/yachts/fly/fly-62/ (lido em 23/12/2026)
import {U,C,lin} from './materiais.js'
const L=(...c)=>lin(...c)
const set=(u,c)=>u.value.copy(c)
const casco=(id,nome,cor,metal=0,s)=>({id,nome,s:s||'#'+cor.getHexString(),metal:metal>0,aplicar(){set(U.casco,cor);U.cascoMetal.value=metal}})
const liso=(u,id,nome,cor,tipo='liso',extra)=>({id,nome,s:'#'+cor.getHexString(),tipo,aplicar(c){set(u,cor);extra&&extra(c)}})
export const BRANCO=L(.86,.87,.88)
const teca=(id,nome,a,b)=>({id,nome,tipo:'teca',s:'#'+b.getHexString(),s2:'#'+a.getHexString(),aplicar(){set(U.teca0,a);set(U.teca1,b)}})
const mad=(id,nome,a,b)=>({id,nome,tipo:'madeira',s:'#'+b.getHexString(),s2:'#'+a.getHexString(),aplicar(){set(U.mad0,a);set(U.mad1,b)}})
export const SECOES=[
 {id:'casco',nome:'Cor do casco',vista:'heroi',grupos:[
  {id:'casco',nome:'Clássicas',subgrupos:[
    {nome:'Clássicas',itens:[casco('branco','Branco',BRANCO),casco('perola','Pérola',C('#e4ddcf')),casco('nevoa','Cinza névoa',C('#a9b0b4')),casco('preto','Preto',C('#0b0c0e'))]},
    {nome:'Metálicas',itens:[casco('prata','Prata',C('#b9bec2'),.62),casco('grafite','Grafite',C('#4b5157'),.6),casco('champanhe','Champanhe',C('#b7a58a'),.6),casco('azul','Azul profundo',C('#123a6b'),.55),casco('petroleo','Azul-petróleo',C('#1d5661'),.55),casco('verde','Verde abissal',C('#1d4034'),.5),casco('bordo','Bordô',C('#5a1420'),.5),casco('cobre','Cobre',C('#8d5238'),.62)]}],
   medida:{nome:'Cor sob medida',texto:'Escolha qualquer tom na paleta'}},
  {id:'acabamento',nome:'Acabamento',forma:'texto',itens:[{id:'brilho',nome:'Brilhante',aplicar(){U.cascoAsp.value=.2}},{id:'acetinado',nome:'Acetinado',aplicar(){U.cascoAsp.value=.42}}]},
  {id:'super',nome:'Superestrutura',itens:[liso(U.super,'branco','Branco',BRANCO,'pintura'),liso(U.super,'perola','Pérola',C('#e4ddcf'),'pintura'),liso(U.super,'cinza','Cinza claro',C('#b4babd'),'pintura'),{id:'igual',nome:'Igual ao casco',s:'casco',tipo:'pintura',aplicar(){set(U.super,U.casco.value)}}]}]},
 {id:'fundo',nome:'Fundo e linha d’água',vista:'fundo',grupos:[
  {id:'fundo',nome:'Pintura do fundo',itens:[liso(U.fundo,'marinho','Azul-marinho',L(.006,.012,.045),'fosco'),liso(U.fundo,'preto','Preto',C('#111214'),'fosco'),liso(U.fundo,'cinza','Cinza',C('#6d7478'),'fosco'),liso(U.fundo,'vermelho','Vermelho óxido',C('#7a241b'),'fosco'),liso(U.fundo,'azul','Azul',C('#1c4f8c'),'fosco')]},
  {id:'faixa',nome:'Faixa da linha d’água',itens:[liso(U.faixa,'preta','Preta',L(.008,.009,.012)),liso(U.faixa,'grafite','Grafite',C('#4b5157')),liso(U.faixa,'prata','Prata',C('#b9bec2')),liso(U.faixa,'azul','Azul',C('#1b4a86')),liso(U.faixa,'vermelha','Vermelha',C('#8f1d1d'))]}]},
 {id:'detalhes',nome:'Frisos e vidros',vista:'vigias',grupos:[
  {id:'detalhe',nome:'Frisos, arco e mastro',itens:[['grafite','Grafite',L(.055,.062,.075),.6,.3],['preto','Preto brilhante',C('#0c0d0f'),0,.12],['inox','Inox polido',L(.74,.745,.75),1,.14],['champanhe','Champanhe',C('#b59b75'),.9,.28],['branco','Branco',BRANCO,0,.28]].map(([id,nome,c,m,a])=>({id,nome,tipo:m>.3?'metal':'pintura',s:'#'+c.getHexString(),aplicar(){set(U.detalhe,c);U.detMetal.value=m;U.detAsp.value=a}}))},
  {id:'vidro',nome:'Vidros',itens:[['fume','Fumê azulado',L(.012,.020,.024),.80],['escuro','Privativo',C('#050607'),.95],['bronze','Bronze',C('#2a1c12'),.78],['verde','Verde-água',C('#12302e'),.66],['claro','Claro',C('#33434a'),.42]].map(([id,nome,c,o])=>({id,nome,tipo:'vidro',s:'#'+c.getHexString(),aplicar(){set(U.vidro,c);U.vidroOp.value=o}}))}]},
 {id:'conves',nome:'Convés',vista:'popaalto',grupos:[
  {id:'teca',nome:'Piso',itens:[teca('natural','Teca lavada',L(.43,.365,.31),L(.61,.54,.47)),teca('mel','Teca mel',C('#a8733f'),C('#cf9a5f')),teca('escura','Teca escura',C('#5e3f28'),C('#83593a')),teca('cinza','Sintético cinza',C('#9a9c9b'),C('#b1b3b1')),teca('grafite','Sintético grafite',C('#43474a'),C('#565b5e')),teca('areia','Sintético areia',C('#c9b99c'),C('#dccdb2'))]},
  {id:'calafeto',nome:'Junta entre as réguas',itens:[liso(U.calafeto,'preta','Preta',L(.018,.017,.016)),liso(U.calafeto,'cinza','Cinza',C('#7b7f81')),liso(U.calafeto,'branca','Branca',C('#e6e6e2'))]}]},
 {id:'estofados',nome:'Estofados externos',vista:'lounge',grupos:[
  {id:'tipo',nome:'Material',forma:'texto',itens:[{id:'trama',nome:'Trama',aplicar(){U.tipo.value=0}},{id:'couro',nome:'Couro náutico',aplicar(){U.tipo.value=1}},{id:'boucle',nome:'Bouclé',aplicar(){U.tipo.value=2}}]},
  {id:'tecido',nome:'Cor',itens:[['areia','Areia',L(.65,.60,.545)],['gelo','Gelo',C('#e6e4de')],['cinza','Cinza',C('#9fa3a4')],['grafite','Grafite',C('#4a4e52')],['camelo','Camelo',C('#a9774c')],['oliva','Oliva',C('#7d8066')],['marinho','Marinho',C('#26364f')],['terracota','Terracota',C('#a4563a')]].map(([i,n,c])=>liso(U.tecido,i,n,c,'tecido'))},
  {id:'tira',nome:'Tiras de couro',itens:[['caramelo','Caramelo',L(.27,.12,.055)],['preto','Preto',C('#17181a')],['taupe','Taupe',C('#81756a')],['marinho','Marinho',C('#1f2c42')]].map(([i,n,c])=>liso(U.tira,i,n,c,'couro'))}]},
 {id:'interior',nome:'Interior',vista:'salao',grupos:[
  {id:'madeira',nome:'Madeira',itens:[mad('carvalho','Carvalho',L(.36,.22,.12),L(.53,.36,.21)),mad('claro','Carvalho claro',C('#c3a57f'),C('#dcc5a4')),mad('nogueira','Nogueira',C('#4c3122'),C('#74503a')),mad('cinza','Carvalho cinza',C('#7f7a72'),C('#a19b91')),mad('wenge','Wengué',C('#2a201b'),C('#43342b'))]},
  {id:'sofa',nome:'Sofás do salão',itens:[['gelo','Gelo',L(.68,.66,.62)],['areia','Areia',C('#c9b79f')],['cinza','Cinza',C('#8f9496')],['azul','Azul-petróleo',C('#355965')],['ferrugem','Ferrugem',C('#96553a')]].map(([i,n,c])=>liso(U.sofa,i,n,c,'tecido'))},
  {id:'couro',nome:'Couro do comando e da sala de jantar',itens:[['claro','Marfim',L(.78,.75,.69)],['caramelo','Caramelo',C('#94603a')],['cafe','Café',C('#4a352a')],['preto','Preto',C('#1b1c1e')],['cinza','Cinza',C('#868a8c')]].map(([i,n,c])=>liso(U.couro,i,n,c,'couro'))},
  {id:'almofada',nome:'Almofadas',itens:[['salvia','Sálvia',L(.33,.4,.38)],['areia','Areia',C('#cdbb9f')],['terracota','Terracota',C('#ab5b3d')],['marinho','Marinho',C('#27374f')],['mostarda','Mostarda',C('#b58a3a')]].map(([i,n,c])=>liso(U.almofada,i,n,c,'tecido'))}]},
 {id:'motor',nome:'Motorização',vista:'popa',grupos:[
  {id:'motor',nome:'',forma:'ficha',itens:[
   {id:'ips1050',nome:'2 × Volvo Penta IPS 1050',texto:'2 × 800 hp',dados:[['Máxima','até 27 nós'],['Cruzeiro','até 23 nós']],marca:'De série',aplicar(){}},
   {id:'ips1200',nome:'2 × Volvo Penta IPS 1200',texto:'2 × 900 hp',dados:[['Máxima','até 30 nós'],['Cruzeiro','até 25 nós']],marca:'Opcional',aplicar(){}}]}]},
 {id:'equip',nome:'Equipamentos',vista:'fly',grupos:[
  {id:'toldo',nome:'Toldo do teto rígido',texto:'Fecha a abertura sobre a flybridge',forma:'chave',padrao:1,vista:'fly'},
  {id:'cortina',nome:'Toldo enrolado de popa',texto:'Sombra extra para o lounge da flybridge',forma:'chave',padrao:1,vista:'fly'},
  {id:'grelha',nome:'Grelha no bar',texto:'Tampo da churrasqueira na flybridge',forma:'chave',padrao:1,vista:'bar'},
  {id:'satelite',nome:'Antenas de satélite',texto:'Domo e painel sobre o teto rígido',forma:'chave',padrao:1,vista:'heroi'},
  {id:'holofote',nome:'Holofote de proa',texto:'Sobre o para-brisa',forma:'chave',padrao:1,vista:'lounge'},
  {id:'cadeiras',nome:'Cadeiras do cockpit',texto:'Par de cadeiras de diretor',forma:'chave',padrao:1,vista:'cockpit'},
  {id:'almofadas',nome:'Almofadas do salão',texto:'Conjunto decorativo',forma:'chave',padrao:1,vista:'salao'}]}]
export const GRUPOS=SECOES.flatMap(s=>s.grupos.map(g=>{g.secao=s;g.lista=g.itens||g.subgrupos?.flatMap(x=>x.itens);return g}))
export const PADRAO=Object.fromEntries(GRUPOS.map(g=>[g.id,g.forma==='chave'?1:g.lista[0].id]))
export const itemDe=(g,v)=>g.forma==='chave'?null:(g.medida&&/^[0-9a-f]{6}$/.test(v))?{id:v,nome:'Sob medida #'+v.toUpperCase(),s:'#'+v,tipo:'pintura',aplicar(){set(U.casco,C('#'+v));U.cascoMetal.value=0}}:g.lista.find(i=>i.id===v)||g.lista[0]
export function aplicar(cfg,nos){
  for(const g of GRUPOS){if(g.forma==='chave'){nos[g.id]?.forEach(n=>n.visible=!!cfg[g.id])}else itemDe(g,cfg[g.id]).aplicar(cfg)}}
export function validar(o){const c={...PADRAO};for(const g of GRUPOS){const v=o?.[g.id];if(v==null)continue;if(g.forma==='chave')c[g.id]=+!!+v;else if(g.lista.some(i=>i.id===v)||(g.medida&&/^[0-9a-f]{6}$/.test(v)))c[g.id]=v}return c}
export const codificar=c=>new URLSearchParams(Object.entries(c).filter(([k,v])=>String(v)!==String(PADRAO[k]))).toString()
export const decodificar=s=>validar(Object.fromEntries(new URLSearchParams(String(s).split('#').pop())))
export const mudancas=c=>Object.keys(c).filter(k=>String(c[k])!==String(PADRAO[k])).length
export const FICHA=[['Comprimento total','19,22 m'],['Boca máxima','5,09 m'],['Calado','1,63 m'],['Deslocamento, carga total','39 t'],['Cabines','3 + 1 de tripulação'],['Leitos','6 + 2 de tripulação'],['Combustível','2.800 l'],['Água','750 l'],['Desenho externo','Alberto Mancini'],['Desenho interno','Fabio Fantolino']]
