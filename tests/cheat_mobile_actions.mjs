import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const url=process.env.YAKYOLIFE_URL||'http://127.0.0.1:8124/';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',args:['--disable-gpu']});
try{
 for(const big of [false,true]){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'?seed=mobile-actions&maxstats=10000',{waitUntil:'domcontentloaded'});
  await page.evaluate(big=>{document.querySelector('#seg-big button[data-b="'+(big?'1':'0')+'"]').click();document.querySelector('#seg-pos button[data-v="TW"]').click();},big);
  await page.locator('#btn-start').click();
  const seen=await page.evaluate(()=>{
   let choices=0,allocations=0,quick=0;
   const visible=e=>e&&!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
   for(let i=0;i<40;i++){
    const full=document.querySelector('#alloc-full.show');
    const root=full||document.querySelector('#act');
    const auto=root.querySelector('#al-auto-pool,#al-auto-dice');
    const skip=root.querySelector('#al-skip-pool,#al-skip-dice');
    if(auto||skip){
      allocations++;const b=visible(auto)?auto:skip;
      if(!visible(b))throw Error('Quick allocation controls hidden');
      quick++;b.click();continue;
    }
    const confirm=[...root.querySelectorAll('#al-btm button')].find(b=>visible(b)&&/確認|捨棄/.test(b.textContent));
    if(confirm){confirm.click();continue;}
    const b=[...root.querySelectorAll('button.btn')].find(b=>visible(b)&&!b.id.includes('close')&&!b.textContent.includes('復原'));
    if(!b)throw Error('Action panel empty at step '+i+': '+root.textContent.slice(0,300));
    choices++;b.click();
   }
   return {choices,allocations,quick};
  });
  assert.equal(errors.length,0,errors.join('\n'));
  assert.ok(seen.choices>0&&seen.allocations>0&&seen.quick>0,JSON.stringify(seen));
  console.log({big,...seen});
  await page.close();
 }
}finally{await browser.close();}
