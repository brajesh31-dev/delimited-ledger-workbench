import {samples,parse,report} from "./model.mjs";
const $=id=>document.getElementById(id);
const source=$("source"),table=$("table"),body=$("rows"),head=$("columns");
const initial=samples.inventory;
let applied=initial,history=[];
function render(){
  const r=parse(applied);
  $("undo").disabled=!history.length;
  head.replaceChildren();body.replaceChildren();
  table.hidden=!r.ok||!r.rows.length;
  $("error").textContent=r.ok?"":r.reason+" at offset "+r.at;
  $("widths").textContent="—";$("shape").textContent="—";
  $("preview").textContent="";
  if(!r.ok){$("receipt").textContent="No parsed records — correct the draft";return}
  const q=report(r.rows);
  $("receipt").textContent=q.records+" records / "+q.cells+" fields / "+q.width+" max columns";
  $("widths").textContent=q.widths.join(", ")||"No rows";
  $("shape").textContent=q.ragged?"Unequal record widths":q.records?"Uniform record widths":"Empty input";
  const maxRows=Math.min(q.records,100),maxCols=Math.min(q.width,40);
  $("preview").textContent="Preview "+maxRows+" of "+q.records+" records, "+maxCols+" of "+q.width+" columns";
  const tr=document.createElement("tr");
  const index=document.createElement("th");index.scope="col";index.textContent="Row";tr.append(index);
  for(let i=0;i<maxCols;i++){
    const th=document.createElement("th");th.scope="col";th.textContent=String(i+1);tr.append(th);
  }
  head.append(tr);
  for(const [i,row] of r.rows.slice(0,maxRows).entries()){
    const line=document.createElement("tr");
    const th=document.createElement("th");th.scope="row";th.textContent=String(i+1);line.append(th);
    for(let j=0;j<maxCols;j++){
      const td=document.createElement("td");
      td.textContent=j<row.length?row[j]:"—";
      td.dataset.kind=j>=row.length?"missing":row[j]===""?"empty":"text";
      line.append(td);
    }
    body.append(line);
  }
}
function sync(){source.value=applied;$("status").textContent="Applied source";render()}
source.addEventListener("input",()=>$("status").textContent="Draft not parsed");
$("sample").addEventListener("change",e=>{
  source.value=samples[e.target.value];$("status").textContent="Draft not parsed";
});
$("apply").addEventListener("click",()=>{
  if(source.value!==applied){history.push(applied);if(history.length>20)history.shift();applied=source.value}
  sync();
});
$("undo").addEventListener("click",()=>{if(history.length){applied=history.pop();sync()}});
$("reset").addEventListener("click",()=>{history=[];applied=initial;$("sample").value="inventory";sync()});
const preset=new URLSearchParams(location.search).get("sample");
if(Object.hasOwn(samples,preset)){applied=samples[preset];$("sample").value=preset}
sync();
