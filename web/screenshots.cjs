// Set de 10 capturas para ronda de feedback (enviar a ChatGPT y documentar respuestas en brain).
// Uso: node screenshots.cjs -> rainlab-northsky/reports/screenshots/*.png
// Requiere el servidor en 127.0.0.1:4173 (npm run dev / python -m http.server 4173 -d .) y el check-viewer.cjs verde.
const {chromium}=require('@playwright/test');
const fs=require('fs');
(async()=>{
 fs.mkdirSync('../reports/screenshots',{recursive:true});
 const browser=await chromium.launch({headless:true,channel:'chromium',args:['--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 await page.waitForFunction(()=>document.body.dataset.status==='ready',{timeout:60000});
 const shot=async(name,wait=1200)=>{
  await page.waitForFunction(()=>!window.rainlab.state.transition);
  await page.waitForTimeout(wait);
  await page.screenshot({path:`../reports/screenshots/${name}.png`});
  console.log(name);
 };
 await shot('01-overview',1600);
 await page.evaluate(()=>window.rainlab.select(1));await shot('02-plant');
 await page.evaluate(()=>window.rainlab.select(2));await shot('03-drainage');
 await page.evaluate(()=>window.rainlab.select(3));await shot('04-tank');
 await page.evaluate(()=>window.rainlab.select(5));await shot('05-ec5-ghost');
 await page.evaluate(()=>window.rainlab.select(6));await shot('06-pls-ghost');
 await page.evaluate(()=>window.rainlab.select(4,{part:['Bomba de impulsión','Impulsa el agua a través del filtro y la válvula normalmente cerrada hacia el anillo de goteo.']}));await shot('07-part-focus');
 await page.keyboard.press('Escape');await page.waitForFunction(()=>!window.rainlab.state.transition);
 await page.locator('#nav-toggle').hover();await page.waitForTimeout(400);
 await page.screenshot({path:'../reports/screenshots/08-menu-open.png'});console.log('08-menu-open');
 await page.mouse.move(1200,900);
 await page.setViewportSize({width:390,height:844});
 await page.evaluate(()=>window.rainlab.select(3));await shot('09-mobile');
 await page.setViewportSize({width:1440,height:1000});
 await page.evaluate(()=>{window.rainlab.select(0);document.getElementById('documentation').scrollIntoView();});
 await page.waitForFunction(()=>!window.rainlab.state.transition);
 await page.waitForTimeout(1600);
 await page.screenshot({path:'../reports/screenshots/10-gallery.png'});console.log('10-gallery');
 console.log(JSON.stringify({errors}));
 await browser.close();if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
