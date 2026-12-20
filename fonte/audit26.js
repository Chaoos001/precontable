const fs=require('fs');const {C:K,w}=require('/home/claude/corpus26.json');
const src=fs.readFileSync('/home/claude/trig.js','utf8')+require('fs').readFileSync('/home/claude/fx2.js','utf8');
const pre='const D=c=>c,has=()=>0,is=()=>0,pow=()=>0,tou=()=>0;let S;const DO={},P=()=>({});const C=()=>0;const $=()=>({addEventListener(){}});const LS={get(){},set(){}};';
fs.writeFileSync('/tmp/a.js',pre+src+'\nmodule.exports={clean,trigs,cond,plan:typeof plan==="undefined"?null:plan,modal,plan2,C2,amtOk,OB,setP,okF,fxText,addCost,acts:typeof acts==="undefined"?null:acts};');
const A=require('/tmp/a.js');const mode=process.argv[2];const top=(F,n=90)=>console.log(Object.entries(F).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>v+' '+k.slice(0,190)).join('\n'));
const IFX=e=>e.replace(/^if (you control (?:an?|another|\w+ or more(?: other)?) [^,]+|you're the monarch|an opponent (?:has|controls) more [^,]+ than you|you gained life this turn|a creature died this turn|you attacked this turn|you cast (?:it|~)|you have [^,]+|it's (?:not )?your turn|(?:it|that creature) (?:had|has) [^,]*counters? on it|~ is (?:un)?tapped), /,'');let T=0,ok=0,TW=0,okW=0,E=0,EW=0,e1=0,eW=0;const U={},V={};let sp=0,sok=0;const SP={};
for(const n in K)for(const d of K[n]){const q=w[n]||1;const c={...d,v:0};for(let t of A.trigs(c)){if(t.c.startsWith('cap ')){}else{T++;TW+=q;if(A.cond(t.c)){ok++;okW+=q}else U[t.c]=(U[t.c]||0)+q}
  E++;EW+=q;t={...t,e:IFX(t.e)};if(A.plan(t.e)||A.modal(t.e)){e1++;eW+=q}else{V[t.e]=(V[t.e]||0)+q}}
 if(/Instant|Sorcery/.test(d.t)){sp+=q;const x=A.fxText(c).replace(/\bX\b/g,y=>/where X is/.test(A.fxText(c))?y:'3');if(A.plan(x)||(A.modal(x)&&A.modal(x).l.every(y=>A.plan(y))))sok+=q;else SP[x]=(SP[x]||0)+q}}
console.log(`condicoes ${ok}/${T} (${(okW/TW*100).toFixed(1)}% ponderado)  efeitos ${e1}/${E} (${(eW/EW*100).toFixed(1)}%)  magicas ${(sok/sp*100).toFixed(1)}%`);
if(mode==='c')top(U,120);if(mode==='e')top(V,110);if(mode==='s')top(SP,110);
