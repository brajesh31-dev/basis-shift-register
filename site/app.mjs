import {initial,presets,square,valid,plot,inspect,commit,undo,equal} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied={...initial},draft={...initial},history=[];
const text=(id,s)=>{$(id).textContent=s};
const pair=p=>"("+p.join(", ")+")";
const ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
 const el=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
}
function draw(id,r){
 const svg=$(id);svg.replaceChildren();
 for(let i=-8;i<=8;i++){
  const [x,y]=plot([i,i]);
  svg.append(node("line",{x1:x,x2:x,y1:24,y2:216,class:i===0?"axis":"grid"}));
  svg.append(node("line",{x1:24,x2:216,y1:y,y2:y,class:i===0?"axis":"grid"}));
 }
 if(!r)return;
 svg.append(node("polygon",{class:"shape",points:r.polygon.map(p=>plot(p).join(",")).join(" ")}));
 r.basis.forEach((p,i)=>{
  const [x,y]=plot(p),cls="basis basis-"+i;
  svg.append(node("line",{class:cls,x1:120,y1:120,x2:x,y2:y,"data-basis":i}));
  const dx=x-120,dy=y-120,length=Math.hypot(dx,dy);
  if(length){
   const ux=dx/length,uy=dy/length;
   const points=[[x,y],[x-6*ux-3*uy,y-6*uy+3*ux],[x-6*ux+3*uy,y-6*uy-3*ux]];
   svg.append(node("polygon",{class:cls,points:points.map(q=>q.join(",")).join(" ")}));
  }else svg.append(node("circle",{class:cls,cx:120,cy:120,r:3}));
 });
 const [cx,cy]=plot(r.probe);
 svg.append(node("circle",{class:"probe",cx,cy,r:4}));
}
function receipt(r){
 return "Determinant "+r.det+" · rank "+r.rank+" · orientation "+r.orientation+" · area "+r.area;
}
function table(poly){
 $("rows").replaceChildren();
 square.forEach((p,i)=>{
  const tr=document.createElement("tr");
  for(const v of [String(i),pair(p),pair(poly[i])]){
   const td=document.createElement("td");td.textContent=v;tr.append(td);
  }
  $("rows").append(tr);
 });
}
function sync(){
 for(const k of ["a","b","c","d","x","y"])$(k).value=String(draft[k]);
}
function refresh(message){
 const a=inspect(applied);
 draw("source",{polygon:square,basis:[[1,0],[0,1]],probe:[applied.x,applied.y]});
 draw("image",a);table(a.polygon);
 text("applied-receipt",receipt(a));
 text("basis-receipt","Basis images: "+pair(a.basis[0])+" and "+pair(a.basis[1]));
 text("probe-receipt","Probe "+pair([applied.x,applied.y])+" → "+pair(a.probe));
 if(valid(draft)){
  const d=inspect(draft);draw("draft-image",d);
  text("draft-receipt",receipt(d)+" · probe "+pair(d.probe));
  $("apply").disabled=equal(applied,draft);text("status",message);
 }else{
  draw("draft-image",null);text("draft-receipt","Invalid draft");
  $("apply").disabled=true;text("status","Use bounded integer coefficients and coordinates");
 }
 $("undo").disabled=history.length===0;text("history",history.length);
}
for(const key of ["a","b","c","d","x","y"]){
 $(key).addEventListener("input",()=>{
  draft[key]=$(key).value===""?NaN:Number($(key).value);refresh("Draft changed");
 });
}
for(const [i,p] of presets.entries()){
 const b=document.createElement("button");b.id="preset-"+i;
 b.textContent=["Shear","Reflection","Line collapse","Stretch","Point collapse"][i];
 b.addEventListener("click",()=>{draft={...p};sync();refresh("Preset drafted");});
 $("presets").append(b);
}
$("apply").addEventListener("click",()=>{
 ({applied,history}=commit(applied,draft,history));refresh("Applied");
});
$("undo").addEventListener("click",()=>{
 ({applied,history}=undo(applied,history));draft={...applied};sync();refresh("Undone");
});
$("reset").addEventListener("click",()=>{
 applied={...initial};draft={...initial};history=[];sync();refresh("Reset");
});
sync();refresh("Ready");
