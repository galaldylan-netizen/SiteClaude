// node rendre.js config.json sortie [t1,t2 aperçu]
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
(async () => {
  const [cfgPath, out, shots] = process.argv.slice(2); const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); page.on('pageerror', e => console.error('ERR', e.message)); page.on('console', m => m.type() === 'error' && console.error('CONSOLE', m.text()));
  await page.goto('file://' + path.resolve(__dirname, cfg.page || 'ep01.html')); await page.evaluate(() => window.ready); await page.evaluate(c => window.setup(c.tl), cfg);
  if (shots) { for (const t of shots.split(',')) fs.writeFileSync(`${out}_${t}.jpg`, Buffer.from((await page.evaluate(t => window.frame(+t, .85), t)).split(',')[1], 'base64')); await browser.close(); return; }
  const total = await page.evaluate(() => window.DUREE), n = Math.round(total * 30);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', '30', out + '.muet.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) { const url = await page.evaluate(t => window.frame(t, .96), i / 30); if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if (i % 150 === 0) console.log('frame', i, '/', n); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
})();
