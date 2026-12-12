'use client';

import { Component, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from '@/components/scene/Scene';

class CanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Nur im Browser geladen (next/dynamic, ssr: false): three.js greift beim Start auf window zu. */
export default function SceneCanvas({ running, onError, onReady }: { running: boolean; onReady: () => void; onError: () => void }) {
  return (
    <CanvasBoundary onError={onError}>
      <Canvas
        frameloop={running ? 'always' : 'never'}
        camera={{ fov: 48, near: 0.1, far: 100 }}
        dpr={[1, matchMedia('(pointer: coarse)').matches ? 1.4 : 1.75]}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', onError, { once: true });
          onReady();
        }}
      >
        <Scene onError={onError} />
      </Canvas>
    </CanvasBoundary>
  );
}
