const fs=require('fs');const {C:K,w}=require('/home/claude/'+process.argv[2]);const A=require('/tmp/a.js');const V={};let a=0,b=0;
for(const n in K)for(const d of K[n])if(/Saga/.test(d.t))for(const t of A.trigs({...d,v:0}))if(t.c.startsWith('cap ')){const q=w[n]||1;a+=q;if(A.plan(t.e)||A.modal(t.e)&&A.modal(t.e).l.every(x=>A.plan(x)))b+=q;else V[t.e]=(V[t.e]||0)+q}
console.log('capitulos',b,'/',a);console.log(Object.entries(V).sort((x,y)=>y[1]-x[1]).slice(0,+process.argv[3]).map(([k,v])=>v+' '+k.slice(0,260)).join('\n'))
