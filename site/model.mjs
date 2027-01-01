export const samples={
  inventory:'plate,ink,count\nFern,Green,4\n"Arc, twin",Blue,2\n"Line ""A""",Rust,',
  multiline:'card,note\nA,"first\nsecond"\nB,"a ""quote"""',
  ragged:'plate,ink,count\nSilver,Blue\nFern,Green,4,Extra',
  malformed:'plate,ink\n"Fern,Green'
};
export function parse(text){
  const fail=(at,reason)=>({ok:false,at,reason,rows:[]});
  if(typeof text!=="string"||text.length>4096)return fail(0,"Input exceeds 4096 code units");
  if(text==="")return {ok:true,rows:[]};
  let rows=[],row=[],field="",mode="start",ended=false;
  const cell=()=>{row.push(field);field="";mode="start"};
  const record=()=>{cell();rows.push(row);row=[]};
  for(let i=0;i<text.length;i++){
    const c=text[i];ended=false;
    if(c==="\0")return fail(i,"NUL is unsupported");
    if(mode==="quote"){
      if(c==='"'){
        if(text[i+1]==='"'){field+='"';i++}
        else mode="closed";
      }else field+=c;
      continue;
    }
    if(c===","){cell();continue}
    if(c==="\r"||c==="\n"){
      if(c==="\r"){if(text[i+1]!=="\n")return fail(i,"Bare CR outside quotes");i++}
      record();ended=true;continue;
    }
    if(mode==="closed")return fail(i,"Expected comma or record ending");
    if(c==='"'){
      if(mode!=="start")return fail(i,"Unexpected quote in unquoted field");
      mode="quote";continue;
    }
    field+=c;mode="plain";
  }
  if(mode==="quote")return fail(text.length,"Unterminated quoted field");
  if(!ended)record();
  return {ok:true,rows};
}
export function report(rows){
  const widths=rows.map(row=>row.length),width=Math.max(0,...widths);
  return {records:rows.length,width,cells:widths.reduce((a,b)=>a+b,0),
    ragged:widths.some(n=>n!==widths[0]),widths};
}
