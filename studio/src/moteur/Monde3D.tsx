// Pont Remotion ↔ Three.js. Le monde est construit UNE fois, puis chaque image est calculée par une fonction du temps
// (rendu déterministe : l'image n de la vidéo est toujours identique) et dessinée immédiatement.
import * as T from 'three';
import React, { useLayoutEffect, useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type Image3D<W> = (monde: W, t: number, cam: T.PerspectiveCamera) => void;
const Pilote = <W,>({ construire, image }: { construire: (s: T.Scene) => W; image: Image3D<W> }) => {
  const { scene, gl, size } = useThree(); const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const cam = useMemo(() => new T.PerspectiveCamera(40, size.width / size.height, .05, 800), []);
  const monde = useMemo(() => construire(scene), [scene]);
  useLayoutEffect(() => { cam.aspect = size.width / size.height; image(monde, f / fps, cam); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); gl.render(scene, cam); }, [f, size.width]);
  return null;
};
export const Monde3D = <W,>(p: { construire: (s: T.Scene) => W; image: Image3D<W> }) => {
  const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height} frameloop="never" flat shadows={{ type: T.PCFSoftShadowMap }}
    gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: 'absolute', inset: 0 }}>
    <Pilote construire={p.construire} image={p.image} /></ThreeCanvas>;
};

// caméra : position, cible, focale (fov vertical). DEZOOM élargit tous les plans (retour Dylan : « trop zoomé »).
export const DEZOOM = 1.35;
export function camSet(cam: T.PerspectiveCamera, x: number, y: number, z: number, tx: number, ty: number, tz: number, fov = 40) {
  cam.position.set(x, y, z); cam.lookAt(tx, ty, tz); cam.fov = Math.min(80, 2 * Math.atan(Math.tan(fov * Math.PI / 360) * DEZOOM) * 180 / Math.PI); }
