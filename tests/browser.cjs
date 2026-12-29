const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/basis-shift-register/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  assert.equal((await p.goto(url)).status(),200);
  const read=id=>p.locator("#"+id).textContent();
  const value=id=>p.locator("#"+id).inputValue();
  const click=async id=>{
    if(width<=390)await p.locator("#"+id).tap();
    else await p.locator("#"+id).click();
  };
  await p.waitForFunction(()=>document.querySelector("#image .shape"));
  const shape=id=>p.locator("#"+id+" .shape").getAttribute("points");
  const basis=async(id,i)=>p.locator("#"+id+" [data-basis=\""+i+"\"]").evaluate(el=>
    [el.getAttribute("x2"),el.getAttribute("y2")]);
  const probe=async id=>p.locator("#"+id+" .probe").evaluate(el=>
    [el.getAttribute("cx"),el.getAttribute("cy")]);
  const initial=await shape("image");
  assert.equal(initial,"120,120 132,120 144,108 132,108");
  assert.deepEqual(await basis("image",1),["132","108"]);
  assert.deepEqual(await probe("image"),["132","132"]);
  assert.equal(await read("applied-receipt"),"Determinant 1 · rank 2 · orientation preserved · area 1");
  await click("preset-1");assert.equal(await shape("image"),initial);
  assert.deepEqual(await basis("draft-image",0),["108","120"]);
  assert.match(await read("draft-receipt"),/Determinant -1 · rank 2 · orientation reversed/);
  await click("apply");assert.equal(await read("history"),"1");
  assert.deepEqual(await basis("image",0),["108","120"]);
  await click("undo");assert.equal(await shape("image"),initial);
  await click("preset-2");await click("apply");
  assert.equal(await shape("image"),"120,120 132,120 156,120 144,120");
  assert.match(await read("applied-receipt"),/rank 1 · orientation collapsed · area 0/);
  assert.deepEqual(await probe("image"),["180","120"]);
  await click("preset-3");await click("apply");
  assert.match(await read("applied-receipt"),/Determinant 4 · rank 2/);
  assert.deepEqual(await probe("image"),["168","72"]);
  await click("preset-4");await click("apply");
  assert.equal(await shape("image"),"120,120 120,120 120,120 120,120");
  assert.match(await read("applied-receipt"),/rank 0 · orientation collapsed/);
  await p.locator("#a").focus();await p.keyboard.press("ArrowUp");
  assert.equal(await value("a"),"1");
  assert.match(await read("draft-receipt"),/rank 1/);
  await p.locator("#a").fill("3");assert.equal(await read("draft-receipt"),"Invalid draft");
  assert.ok(await p.locator("#apply").isDisabled());
  await click("reset");assert.equal(await read("history"),"0");
  assert.equal(await shape("image"),initial);
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth,
    table:document.querySelector(".tablewrap").clientWidth,
    tableScroll:document.querySelector(".tablewrap").scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  if(width===320)assert.ok(layout.tableScroll>layout.table);
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
