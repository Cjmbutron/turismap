// Ejecutar: BASE_URL=http://localhost:3000 node qa/accesibilidad.js  (ver qa/README.md)
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const { chromium } = require('playwright'); const fs=require('fs');
const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{const b=await chromium.launch();
const pages=[['/es','inicio ES'],['/en','inicio EN'],['/es/lugar/demo-cafe','ficha ES'],['/en/lugar/demo-restaurante','ficha EN'],['/es/lugar/no-existe','404'],['/admin/login','login']];
for(const [u,name] of pages){
 for(const vp of [{width:390,height:844},{width:1280,height:800}]){
  const p=await b.newPage({viewport:vp});await p.goto(BASE+u,{waitUntil:'networkidle'});
  if(u==='/es'||u==='/en'){await p.waitForSelector('.tm-pin, .marker-cluster').catch(()=>{});}
  await p.evaluate(axeSrc);
  const r=await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}));
  console.log(`${name} @${vp.width}: ${r.violations.length} problemas`);
  for(const v of r.violations)console.log(`   [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length}) ej: ${v.nodes[0].target.join(' ')} -> ${(v.nodes[0].failureSummary||'').split('\n')[1]||''}`);
  const sc=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
  if(sc)console.log('   ! scroll horizontal');
  await p.close();}}
await b.close();})();
