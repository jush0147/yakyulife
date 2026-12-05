import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const url=process.env.YAKYOLIFE_URL||'http://127.0.0.1:8124/';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',args:['--disable-gpu']});
try{
 const page=await browser.newPage();
 await page.goto(url+'?seed=bulk-alloc',{waitUntil:'domcontentloaded'});
 const r=await page.evaluate(async()=>{
  const state=await import('./src/core/state.js?v=2.1.7');
  const ab=await import('./src/engine/ability.js?v=2.1.7');
  const alloc=await import('./src/ui/alloc.js?v=2.1.7');
  const s=state.newState('Bulk',1,'IF',null,1000000);
  Object.assign(s,{stage:'PRO',lv:'CPBL1',org:'CPBL',orgTeam:'X',dpos:'SS',age:24});
  s.teamName=()=> 'X';state.setS(s);
  Object.keys(s.ab).forEach(k=>s.ab[k]=100);
  let done=0;
  alloc.allocUI({pool:800000},'能力點',()=>done++);
  document.querySelector('#al-auto-pool').click();
  const after=Object.values(s.ab),empty=document.querySelector('#al-top').textContent.includes('剩餘可分配點數：0 點');
  document.querySelector('#al-btm button').click();
  const undone=document.querySelector('#al-top').textContent.includes('剩餘可分配點數：100000 點');
  document.querySelector('#al-auto-pool').click();
  const confirm=[...document.querySelectorAll('#al-btm button')].find(b=>b.textContent.includes('確認'));
  confirm.click();
  alloc.allocUI({pool:10000000},'能力點',()=>done++);
  document.querySelector('#al-skip-pool').click();
  const capped=state.newState('Cap',1,'P',null,1000000);state.setS(capped);
  capped.ab.vel=20;capped.pot.vel=80;
  ab.addAb('vel',100000000);
  return {after,empty,undone,done,capped:capped.ab.vel,overflow:capped.lastOverflow};
 });
 assert.ok(r.after.every(v=>v===33433),JSON.stringify(r));
 assert.ok(r.empty&&r.undone&&r.done===2&&r.capped===1000000&&r.overflow>0,JSON.stringify(r));
 console.log(r);
}finally{await browser.close();}
