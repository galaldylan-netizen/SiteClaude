// Charge les polices locales (Montserrat 900 = « MS », Bangers = « BG ») AVANT toute construction (les enseignes 3D les utilisent).
import React, { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
export const usePolices = () => {
  const [pret, setPret] = useState(false); const [h] = useState(() => delayRender('polices'));
  useEffect(() => { const ff = [new FontFace('MS', `url(${staticFile('polices/montserrat900.woff2')})`, { weight: '900' }), new FontFace('BG', `url(${staticFile('polices/bangers.woff2')})`)];
    Promise.all(ff.map((f) => f.load())).then((l) => { l.forEach((f) => (document as any).fonts.add(f)); setPret(true); continueRender(h); }); }, []);
  return pret;
};
