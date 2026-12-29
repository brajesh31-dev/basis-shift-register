import test from "node:test";
import assert from "node:assert/strict";
import {initial,valid,transform,plot,inspect,commit,undo} from "../site/model.mjs";
function oracle(s,x,y){
 const X=BigInt(x),Y=BigInt(y);
 return [Number(BigInt(s.a)*X+BigInt(s.b)*Y),Number(BigInt(s.c)*X+BigInt(s.d)*Y)];
}
function signedArea(poly){
 let sum=0;
 for(let i=0;i<poly.length;i++){
  const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length];sum+=x*v-y*u;
 }
 return sum/2;
}
test("All 625 matrices and 25 points against BigInt and polygon-area oracle",()=>{
 let cases=0;
 for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
  for(let c=-2;c<=2;c++)for(let d=-2;d<=2;d++){
   for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++){
    const s={a,b,c,d,x,y},r=inspect(s);
    const poly=[[0,0],[1,0],[1,1],[0,1]].map(p=>oracle(s,...p));
    const area=signedArea(poly);
    assert.deepEqual(r.polygon,poly);
    assert.deepEqual(r.probe,oracle(s,x,y));
    assert.deepEqual(transform(s,[x,y]),oracle(s,x,y));
    assert.deepEqual(r.basis,[poly[1],poly[3]]);
    assert.equal(r.det,area);assert.equal(r.area,Math.abs(area));
    assert.equal(r.orientation,area>0?"preserved":area<0?"reversed":"collapsed");
    assert.equal(r.rank,area!==0?2:poly.some(p=>p.some(v=>v!==0))?1:0);
    assert.deepEqual(plot(r.probe),[120+12*r.probe[0],120-12*r.probe[1]]);
    cases++;
   }
  }
 }
 assert.equal(cases,15625);
});
test("Known maps, bounds and no fake area for singular cases",()=>{
 assert.deepEqual(inspect(initial).probe,[1,-1]);
 assert.equal(inspect({...initial,a:-1,b:0}).orientation,"reversed");
 assert.equal(inspect({...initial,a:1,b:2,c:0,d:0}).rank,1);
 assert.equal(inspect({...initial,a:0,b:0,c:0,d:0}).rank,0);
 assert.equal(valid({...initial,x:3}),false);
 assert.throws(()=>inspect({...initial,d:1.5}),RangeError);
});
test("Distinct applied snapshots and bounded history",()=>{
 let applied={...initial},history=[],draft={...initial,a:-1};
 ({applied,history}=commit(applied,draft,history));assert.equal(history.length,1);
 ({applied,history}=commit(applied,draft,history));assert.equal(history.length,1);
 ({applied,history}=undo(applied,history));assert.deepEqual(applied,initial);
 for(let i=0;i<40;i++)({applied,history}=commit(applied,{...initial,x:i%5-2},history));
 assert.equal(history.length,32);
});
