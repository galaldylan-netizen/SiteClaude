import { Config } from '@remotion/cli/config';
// Rendu local : Chromium headless + WebGL logiciel (fonctionne sans carte graphique).
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(16);
Config.setConcurrency(2);
if (process.env.CHROME) Config.setBrowserExecutable(process.env.CHROME);
