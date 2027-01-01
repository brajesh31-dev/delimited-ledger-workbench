import {test} from "node:test";
import assert from "node:assert/strict";
import {parse,report,samples} from "../site/model.mjs";
// Independent grammar oracle: field tokens via sticky regexp; separators separately.
function oracle(s){
  if(!s)return [];
  if(s.includes("\0"))return null;
  const fields=/"(?:[^"]|"")*"|[^",\r\n]*/y;
  let i=0,row=[],rows=[];
  while(true){
    fields.lastIndex=i;
    const match=fields.exec(s);
    if(!match)return null;
    const token=match[0];
    if(s[i]==='"'&&!token.startsWith('"'))return null;
    row.push(token.startsWith('"')?token.slice(1,-1).replaceAll('""','"'):token);
    i=fields.lastIndex;
    if(i===s.length){rows.push(row);return rows}
    if(s[i]===","){i++;continue}
    if(s[i]==="\n"||s.slice(i,i+2)==="\r\n"){
      i+=s[i]==="\n"?1:2;rows.push(row);row=[];
      if(i===s.length)return rows;
      continue;
    }
    return null;
  }
}
test("bounded independent grammar oracle",()=>{
  let n=0;
  function verify(s){
    const expected=oracle(s),actual=parse(s);
    assert.equal(actual.ok,expected!==null,JSON.stringify(s));
    if(actual.ok)assert.deepEqual(actual.rows,expected,JSON.stringify(s));
    n++;
    if(s.length<7)for(const c of ['a',',','"','\r','\n'])verify(s+c);
  }
  verify("");assert.equal(n,97656);
});
test("fixtures, exact receipts and limits",()=>{
  assert.deepEqual(parse(samples.inventory).rows[2],["Arc, twin","Blue","2"]);
  assert.deepEqual(parse(samples.inventory).rows[3],['Line "A"',"Rust",""]);
  assert.deepEqual(parse(samples.multiline).rows[1],["A","first\nsecond"]);
  assert.deepEqual(report(parse(samples.ragged).rows),
    {records:3,width:4,cells:9,ragged:true,widths:[3,2,4]});
  assert.equal(parse(samples.malformed).ok,false);
  assert.equal(parse("a".repeat(4097)).ok,false);
  assert.deepEqual(parse("α,😀").rows,[["α","😀"]]);
  assert.equal(parse('"a\0"').ok,false);
  assert.deepEqual(parse("\r\n\r\n").rows,[[""],[""]]);
  assert.deepEqual(parse("a,").rows,[["a",""]]);
  assert.deepEqual(parse('""').rows,[[""]]);
});
