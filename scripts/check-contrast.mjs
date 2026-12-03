// WCAG contrast checker for EchoTiles CSS tokens.
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../src/ui/style.css', import.meta.url), 'utf8');
const root = css.match(/:root\s*\{([^}]*)\}/)[1];
const vars = {};
for (const m of root.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{3,8})/g)) vars[m[1]] = m[2];
function hex(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);}
function lum([r,g,b]){const f=c=>c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b);}
function ratio(a,b){const [x,y]=[lum(hex(a)),lum(hex(b))].sort((p,q)=>q-p);return (x+0.05)/(y+0.05);}
const pairs = [
  ['text','bg'],['muted','bg'],['muted','panel'],['text','panel'],['accent','bg'],['accent','panel'],
  ['accent-2','bg'],['accent-2','panel'],['path','panel'],['revealed','panel'],['text','panel-2'],
];
let fail=0;
for(const [a,b] of pairs){
  const r=ratio(vars[a],vars[b]);
  const ok=r>=4.5;
  if(!ok) fail++;
  console.log(`${ok?'PASS':'FAIL'}  --${a} on --${b}: ${r.toFixed(2)}:1`);
}
process.exit(fail?1:0);
