import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const url=process.env.YAKYOLIFE_URL||'http://127.0.0.1:8124/';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',args:['--disable-gpu']});
try{
  const page=await browser.newPage();
  await page.goto(url+'?seed=cheat-modes&maxstats=120',{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('#max-stats').inputValue(),'120');
  const results=await page.evaluate(async()=>{
    const state=await import('./src/core/state.js?v=2.1.7');
    const ab=await import('./src/engine/ability.js?v=2.1.7');
    const {POS_AB}=await import('./src/data/abilities.js?v=2.1.7');
    const season=await import('./src/engine/season.js?v=2.1.7');
    const out=[];
    for(const cap of [80,100,120,200])for(const pos of ['P','C','IF','OF','TW']){
      const s=state.newState('Test',1,pos,null,cap);state.setS(s);
      const keys=POS_AB[pos];
      const initial=keys.every(k=>s.ab[k]===cap&&s.pot[k]===cap);
      const k=keys[0];ab.normalizeAbCarry(k);const normalized=s.ab[k]===cap;
      ab.addAb(k,-1);const injured=s.ab[k]===cap-1;
      ab.addAb(k,1000);const recovered=s.ab[k]===cap;
      Object.assign(s,{stage:'PRO',lv:'MLB',role:'SP',seasonFactor:1,age:27});
      const st=season.simSeason('MLB');
      out.push({cap,pos,initial,normalized,injured,recovered,finite:Object.values(st).filter(v=>typeof v==='number').every(Number.isFinite)});
    }
    return out;
  });
  for(const r of results)assert.ok(r.initial&&r.normalized&&r.injured&&r.recovered&&r.finite,JSON.stringify(r));
  console.log('Verified four caps across five positions');
}finally{await browser.close();}
