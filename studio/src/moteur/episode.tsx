// Ossature commune à tous les épisodes : charge la timeline audio, cale la durée, joue le mix, superpose l'habillage.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, CalculateMetadataFunction, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import * as T from 'three';
import { Monde3D } from './Monde3D';
import { usePolices } from '../habillage/Polices';
import { SousTitres, Timeline } from '../habillage/Habillage';

export const chargerTimeline = async (id: string): Promise<Timeline> => (await fetch(staticFile(`episodes/${id}/timeline.json`))).json();
export const metaEpisode = (id: string): CalculateMetadataFunction<any> => async () => { const tl = await chargerTimeline(id); return { durationInFrames: Math.ceil(tl.duree * tl.fps), fps: tl.fps }; };

// outils de mise en scène liés à la timeline
export function repere(tl: Timeline) {
  const R = Object.fromEntries(tl.repliques.map((r) => [r.id, r]));
  const deb = (id: string, d = 0) => R[id].debut + d, fin = (id: string, d = 0) => R[id].fin + d;
  const mot = (id: string, i: number) => R[id].debut + (R[id].mots[Math.min(i, R[id].mots.length - 1)]?.d ?? 0);
  // amplitude de la voix de « qui » à l'instant t (0 si personne ne parle) → synchro labiale
  const voix = (qui: string, t: number) => { const r = tl.repliques.find((r) => r.qui === qui && t >= r.debut && t < r.fin); if (!r) return 0; return r.env[Math.floor((t - r.debut) * tl.fps)] ?? 0; };
  return { R, deb, fin, mot, voix };
}

export type Plan<W> = { de: number; a: number; nom: string; image: (w: W, lt: number, t: number, cam: T.PerspectiveCamera, d: number) => void; habillage?: (lt: number, t: number, d: number) => React.ReactNode; sansSousTitres?: (lt: number) => boolean };
export const planA = <W,>(plans: Plan<W>[], t: number) => plans.find((p) => t >= p.de && t < p.a) || plans[plans.length - 1];

export function Episode<W>({ id, construire, plans, global, propre }: { id: string; construire: (s: T.Scene) => W; plans: (tl: Timeline) => Plan<W>[]; global?: (tl: Timeline, t: number) => React.ReactNode; propre?: boolean }) {
  const pol = usePolices(); const [tl, setTl] = useState<Timeline | null>(null); const [h] = useState(() => delayRender('timeline'));
  useEffect(() => { chargerTimeline(id).then((x) => { setTl(x); continueRender(h); }); }, []);
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const [P, setP] = useState<Plan<W>[] | null>(null); useEffect(() => { if (tl) setP(plans(tl)); }, [tl]);
  if (!pol || !tl || !P) return <AbsoluteFill style={{ background: '#000' }} />;
  const pl = planA(P, t);
  return <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
    <Monde3D propre={propre} construire={construire} image={(w, tt, cam) => { const q = planA(P, tt); q.image(w, tt - q.de, tt, cam, q.a - q.de); }} />
    <AbsoluteFill>{pl.habillage?.(t - pl.de, t, pl.a - pl.de)}</AbsoluteFill>
    <AbsoluteFill>{global?.(tl, t)}</AbsoluteFill>
    {!pl.sansSousTitres?.(t - pl.de) && <SousTitres tl={tl} t={t} />}
    <Audio src={staticFile(`episodes/${id}/mix.wav`)} />
  </AbsoluteFill>;
}
