export const initial={a:1,b:1,c:0,d:1,x:2,y:-1};
export const presets=[initial,{a:-1,b:0,c:0,d:1,x:2,y:1},
 {a:1,b:2,c:0,d:0,x:1,y:2},{a:2,b:0,c:0,d:2,x:2,y:2},
 {a:0,b:0,c:0,d:0,x:1,y:1}];
export const square=[[0,0],[1,0],[1,1],[0,1]];
export const valid=s=>["a","b","c","d","x","y"].every(k=>
 Number.isInteger(s[k])&&s[k]>=-2&&s[k]<=2);
const canonicalZero=v=>v===0?0:v;
export function transform(s,p){
 const [x,y]=p;
 return [canonicalZero(s.a*x+s.b*y),canonicalZero(s.c*x+s.d*y)];
}
export const plot=p=>[120+12*p[0],120-12*p[1]];
export function inspect(s){
 if(!valid(s))throw new RangeError("Use integer coordinates and coefficients −2 to 2");
 const det=canonicalZero(s.a*s.d-s.b*s.c);
 const rank=det!==0?2:[s.a,s.b,s.c,s.d].some(v=>v!==0)?1:0;
 const orientation=det>0?"preserved":det<0?"reversed":"collapsed";
 return {det,rank,orientation,area:Math.abs(det),basis:[transform(s,[1,0]),transform(s,[0,1])],
  polygon:square.map(p=>transform(s,p)),probe:transform(s,[s.x,s.y])};
}
export const equal=(a,b)=>["a","b","c","d","x","y"].every(k=>a[k]===b[k]);
export function commit(applied,draft,history){
 inspect(draft);
 return equal(applied,draft)?{applied,history}:
  {applied:{...draft},history:[...history,applied].slice(-32)};
}
export function undo(applied,history){
 return history.length?{applied:history.at(-1),history:history.slice(0,-1)}:
  {applied,history};
}
