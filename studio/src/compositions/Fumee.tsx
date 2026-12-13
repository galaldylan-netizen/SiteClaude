// Test minimal : la 3D tourne bien dans Remotion.
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';
export const Fumee: React.FC = () => { const f = useCurrentFrame(); const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height} style={{ background: '#f3ead8' }} camera={{ fov: 40, position: [0, 0, 6] }}>
    <ambientLight intensity={0.6} /><directionalLight position={[3, 4, 5]} intensity={1.5} />
    <mesh rotation={[f * 0.03, f * 0.05, 0]}><boxGeometry args={[1.5, 1.5, 1.5]} /><meshStandardMaterial color="#c8714f" /></mesh></ThreeCanvas>; };
