// Pont Remotion ↔ Three.js. Le monde est construit UNE fois, puis chaque image est calculée par une fonction du temps
// (rendu déterministe : l'image n de la vidéo est toujours identique) et dessinée immédiatement.
import * as T from 'three';
import React, { useLayoutEffect, useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export type Image3D<W> = (monde: W, t: number, cam: T.PerspectiveCamera) => void;
// rendu « propre » (style des références) : occlusion ambiante, léger halo sur les lumières, tons filmiques. Aucun flou.
const Pilote = <W,>({ construire, image, propre }: { construire: (s: T.Scene) => W; image: Image3D<W>; propre?: boolean }) => {
  const { scene, gl, size } = useThree(); const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const cam = useMemo(() => new T.PerspectiveCamera(40, size.width / size.height, .05, 800), []);
  const monde = useMemo(() => construire(scene), [scene]);
  const comp = useMemo(() => { if (!propre) return null; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.shadowMap.type = T.PCFSoftShadowMap;
    const c = new EffectComposer(gl); c.setPixelRatio(1); c.setSize(size.width, size.height); c.addPass(new RenderPass(scene, cam));
    const ao = new GTAOPass(scene, cam, size.width, size.height); ao.updateGtaoMaterial({ radius: .5, distanceExponent: 1, thickness: 1, scale: 1.2, samples: 12 }); ao.blendIntensity = .85; c.addPass(ao);
    c.addPass(new UnrealBloomPass(new T.Vector2(size.width, size.height), .22, .5, .92)); c.addPass(new OutputPass()); return c; }, [propre]);
  useLayoutEffect(() => { cam.aspect = size.width / size.height; image(monde, f / fps, cam); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (comp) comp.render(); else gl.render(scene, cam); }, [f, size.width]);
  return null;
};
export const Monde3D = <W,>(p: { construire: (s: T.Scene) => W; image: Image3D<W>; propre?: boolean }) => {
  const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height} frameloop="never" flat shadows={{ type: T.PCFSoftShadowMap }}
    gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: 'absolute', inset: 0 }}>
    <Pilote construire={p.construire} image={p.image} propre={p.propre} /></ThreeCanvas>;
};

// caméra : position, cible, focale (fov vertical). DEZOOM élargit tous les plans (retour Dylan : « trop zoomé »).
export const DEZOOM = 1.35;
export function camSet(cam: T.PerspectiveCamera, x: number, y: number, z: number, tx: number, ty: number, tz: number, fov = 40) {
  cam.position.set(x, y, z); cam.lookAt(tx, ty, tz); cam.fov = Math.min(80, 2 * Math.atan(Math.tan(fov * Math.PI / 360) * DEZOOM) * 180 / Math.PI); }
