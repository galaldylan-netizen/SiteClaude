// node render_pub.js sortie.mp4 [fps] [apercu: t1,t2,...]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const [out, fpsArg, shots] = process.argv.slice(2);
  const fps = +(fpsArg || 30);
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto('file://' + path.resolve(__dirname, 'pub.html'));
  await page.evaluate(() => window.ready);
  if (shots) {
    for (const t of shots.split(',')) {
      const url = await page.evaluate(t => window.frame(+t, .9), t);
      fs.writeFileSync(`${out}_${t}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
    }
    await browser.close(); return;
  }
  const total = await page.evaluate(() => window.DUREE);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(fps), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(total * fps);
  for (let i = 0; i < n; i++) {
    const url = await page.evaluate(t => window.frame(t, .93), i / fps);
    if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close(); console.log('OK', out, n);
})();
