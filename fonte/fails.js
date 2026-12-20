// lista de textos não entendidos: node fails.js corpus26.json
const {C:K,w}=require('/home/claude/'+process.argv[2]);const A=require('/tmp/a.js');const V={};
const add=(t,q,n,k)=>{(V[t]??={q:0,n,k}).q+=q};
for(const n in K)for(const d of K[n]){const q=w[n]||1,c={...d,v:0};for(const t of A.trigs(c)){const cd=t.c.startsWith('cap ')||A.cond(t.c);const m=A.modal(t.e);const ok=A.plan(t.e)||m&&m.l.every(x=>A.plan(x));if(!cd)add('COND '+t.c,q,n,'C');if(!ok)add(t.e,q,n,'T')}
 if(/Instant|Sorcery/.test(d.t)){const x=A.fxText(c).replace(/\bX\b/g,y=>/where X is/.test(A.fxText(c))?y:'3');const m=A.modal(x);if(!(A.plan(x)||m&&m.l.every(y=>A.plan(y))))add(x,q,n,'S')}
 if(A.acts)for(const a of A.acts(c)){if(a.e&&!A.plan(a.e)&&!(A.modal(a.e)&&A.modal(a.e).l.every(y=>A.plan(y))))add(a.e,q,n,'A')}}
const L=Object.entries(V).sort((a,b)=>b[1].q-a[1].q);console.log(L.length);require('fs').writeFileSync('/tmp/f_'+process.argv[2]+'.txt',L.map(([t,v])=>`${v.k}${v.q} ${v.n}| ${t}`).join('\n'));
const z={};L.forEach(([t,v])=>z[v.k]=(z[v.k]||0)+1);console.log(z)
