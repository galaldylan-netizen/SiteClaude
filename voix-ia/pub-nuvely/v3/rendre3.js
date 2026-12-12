// node rendre.js config.json sortie.mp4 [t1,t2,... pour un aperçu]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const [cfgPath, out, shots] = process.argv.slice(2);
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto('file://' + path.resolve(__dirname, '../v3/moteur3.html'));
  await page.evaluate(c => window.setup(c.tl, c.bg), cfg);
  if (shots) {
    for (const t of shots.split(',')) fs.writeFileSync(`${out}_${t}.jpg`, Buffer.from((await page.evaluate(t => window.frame(+t, .9), t)).split(',')[1], 'base64'));
    await browser.close(); return;
  }
  const total = await page.evaluate(() => window.DUREE), fps = 30, n = Math.round(total * fps);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', out + '.muet.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) {
    const url = await page.evaluate(t => window.frame(t, .93), i / fps);
    if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
})();
