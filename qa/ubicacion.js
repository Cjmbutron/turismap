// Ejecutar: BASE_URL=http://localhost:3000 node qa/ubicacion.js  (ver qa/README.md)
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
async function run(name,opts){
  const ctx=await b.newContext({viewport:{width:390,height:844},...opts});const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(BASE+'/es',{waitUntil:'networkidle'});await p.waitForSelector('.tm-pin, .marker-cluster');
  await p.getByRole('button',{name:'Mi ubicación'}).click();await p.waitForTimeout(2200);
  const banner=await p.locator('[role=status] >> text=/ubicación|lejos/').first().innerText().catch(()=>null);
  const paths=await p.locator('.leaflet-overlay-pane path').count();
  console.log(name.padEnd(12),'| aviso:',banner?banner.slice(0,70):'ninguno','| trazos de ubicación:',paths,'| errores:',errs.join()||'ninguno');
  if(banner){await p.getByRole('button',{name:'Cerrar aviso'}).click();console.log(' '.repeat(12),'| cerrar aviso ->',await p.getByRole('button',{name:'Cerrar aviso'}).count()===0?'ok':'sigue visible');}
  await p.screenshot({path:`loc-${name}.png`});await ctx.close();}
await run('en-la-paz',{geolocation:{latitude:-16.4955,longitude:-68.1336,accuracy:40},permissions:['geolocation']});
await run('lejos',{geolocation:{latitude:40.4168,longitude:-3.7038,accuracy:40},permissions:['geolocation']});
await run('denegado',{});
await b.close();})();
