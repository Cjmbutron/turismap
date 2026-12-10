// Ejecutar: BASE_URL=http://localhost:3000 node qa/teclado.js  (ver qa/README.md)
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
await p.goto(BASE+'/es',{waitUntil:'networkidle'});await p.waitForSelector('.tm-pin');
const el=p.locator('.leaflet-marker-icon[title="DEMO Bar ficticio"]');
await el.focus();await p.keyboard.press('Enter');await p.waitForTimeout(500);
console.log('Enter abre vista previa:',await p.getByRole('heading',{name:'DEMO Bar ficticio'}).isVisible());
console.log('foco pasó a la vista previa:',await p.evaluate(()=>document.activeElement?.getAttribute('role')==='region'));
await p.screenshot({path:'preview.png'});
await p.keyboard.press('Tab');console.log('siguiente Tab:',await p.evaluate(()=>document.activeElement.getAttribute('aria-label')||document.activeElement.textContent.trim().slice(0,20)));
await p.keyboard.press('Escape');await p.waitForTimeout(400);
console.log('Escape cierra:',await p.getByRole('heading',{name:'DEMO Bar ficticio'}).count()===0);
await el.focus();await p.keyboard.press('Space');await p.waitForTimeout(400);
console.log('Espacio abre:',await p.getByRole('heading',{name:'DEMO Bar ficticio'}).isVisible());
await p.getByRole('button',{name:'Cerrar vista previa'}).click();await p.waitForTimeout(300);
console.log('botón cerrar:',await p.getByRole('heading',{name:'DEMO Bar ficticio'}).count()===0);
await b.close();})();
