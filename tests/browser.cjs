const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/delimited-ledger-workbench/";
const known=new Set(fs.readdirSync(root,{recursive:true}).filter(p=>fs.statSync(path.join(root,p)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",".svg":"image/svg+xml"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":u.pathname.startsWith(prefix)?
    u.pathname.slice(prefix.length):"";
  const ok=known.has(file);if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function journey(browser,url,width,motion){
  const ctx=await browser.newContext({viewport:{width,height:850},
    hasTouch:width<=390,reducedMotion:motion});
  const page=await ctx.newPage(),errors=[],outside=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",route=>{
    const req=route.request();
    if(req.url().startsWith(url)&&req.method()==="GET")return route.continue();
    outside.push(req.url());return route.abort();
  });
  const l=id=>page.locator("#"+id),eq=async(id,v)=>assert.equal(await l(id).textContent(),v);
  async function fit(){
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  for(const p of ["","work.html","method.html","studio.html","privacy.html"]){
    assert.equal((await page.goto(url+p)).status(),200);await fit();
    for(const image of await page.locator("main img").all()){
      await image.evaluate(e=>e.decode());assert.ok(await image.evaluate(e=>e.naturalWidth>0));
    }
  }
  await page.goto(url+"bench.html");
  await eq("receipt","4 records / 12 fields / 3 max columns");
  const row=i=>l("rows").locator("tr").nth(i).locator("td");
  assert.deepEqual(await row(2).allTextContents(),["Arc, twin","Blue","2"]);
  assert.deepEqual(await row(3).allTextContents(),['Line "A"',"Rust",""]);
  await l("sample").selectOption("multiline");await eq("status","Draft not parsed");
  await eq("receipt","4 records / 12 fields / 3 max columns");
  if(width<=390)await l("apply").tap();else await l("apply").click();
  assert.deepEqual(await row(1).allTextContents(),["A","first\nsecond"]);
  await l("sample").selectOption("ragged");
  await l("apply").focus();await page.keyboard.press("Enter");
  await eq("widths","3, 2, 4");await eq("shape","Unequal record widths");
  assert.equal(await row(1).nth(2).getAttribute("data-kind"),"missing");
  assert.equal(await row(1).nth(3).textContent(),"—");await fit();
  await l("sample").selectOption("malformed");await l("apply").click();
  assert.ok((await l("error").textContent()).includes("Unterminated"));
  assert.equal(await l("table").isVisible(),false);
  await l("undo").click();await eq("widths","3, 2, 4");
  await l("source").fill('A,B\n"<tag>","=1+1"\n,""');
  await l("apply").click();
  assert.deepEqual(await row(1).allTextContents(),["<tag>","=1+1"]);
  assert.equal(await row(2).nth(0).getAttribute("data-kind"),"empty");
  assert.equal(await l("table").locator("tag").count(),0);
  await l("source").fill("");await l("apply").click();
  await eq("receipt","0 records / 0 fields / 0 max columns");
  await eq("shape","Empty input");assert.equal(await l("table").isVisible(),false);
  await l("source").fill(Array(51).fill("x").join(",")+"\n"+Array(101).fill("y").join("\n"));
  await l("apply").click();await eq("preview","Preview 100 of 102 records, 40 of 51 columns");
  assert.equal(await l("rows").locator("tr").count(),100);await fit();
  await l("reset").click();await eq("receipt","4 records / 12 fields / 3 max columns");
  await page.goto(url+"work.html");await page.locator('a[href="bench.html?sample=multiline"]').click();
  await page.waitForURL(url+"bench.html?sample=multiline");
  await page.waitForFunction(()=>document.getElementById("receipt")?.textContent===
    "3 records / 6 fields / 2 max columns");
  await row(1).first().waitFor({state:"attached"});
  await eq("receipt","3 records / 6 fields / 2 max columns");
  assert.deepEqual(await row(1).allTextContents(),["A","first\nsecond"]);
  assert.equal((await page.goto(url+"missing")).status(),404);await fit();
  assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,
    args:["--no-sandbox"]});
  try{const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1280])for(const motion of ["reduce","no-preference"])
      await journey(browser,url,width,motion);
    console.log("Eight local CSV workbench journeys passed");
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
