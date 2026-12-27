const fs=require('fs'),P=require('./p.js');const figs=require('./figs.js')(P);
const J=a=>JSON.stringify(a.map(f=>({W:f.W,H:f.H,o:f.out()})));fs.writeFileSync('o.json',J(figs));const b=require('./figs.js').bench;fs.writeFileSync('b.json',J([b(0),b(1)]));
