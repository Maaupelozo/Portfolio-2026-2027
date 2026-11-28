import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { MathUtils, Vector3 } from 'three';
import type { Group, Texture } from 'three';
import { sceneCopy, sceneSettings } from '../data/scene';
import type { QualityLevel, ScenePalette } from '../data/scene';
import { MascotObjects } from './MascotObjects';

export interface SceneProps {
  hatsModel?: Group;
  portraitTexture?: Texture;
  appearance?: number;
  styleRevision?: number;
  dancing?: boolean;
  palette: ScenePalette;
  quality: QualityLevel;
  animate: boolean;
  active: boolean;
  loading: boolean;
  pointer: RefObject<{ x: number; y: number }>;
  onReady: () => void;
  onFailure: () => void;
  onAppearanceChange?: () => void;
}

export function SceneContents({
  hatsModel,
  portraitTexture,
  appearance = 0,
  styleRevision = 0,
  dancing = false,
  palette,
  quality,
  animate,
  active,
  pointer,
  onReady,
  onFailure,
  onAppearanceChange,
}: SceneProps) {
  const { camera, size, gl, invalidate } = useThree();
  const character = useRef<Group>(null);
  const elapsed = useRef(0);
  const firstFrame = useRef(true);
  const impact = useRef(2);
  const revision = useRef(styleRevision);
  const base = useRef(new Vector3(...sceneSettings.camera.position));
  const target = useRef(new Vector3(...sceneSettings.camera.target));

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const factor = Math.max(1, 0.9 / Math.max(aspect, 0.4));
    base.current
      .set(...sceneSettings.camera.position)
      .sub(target.current)
      .multiplyScalar(factor)
      .add(target.current);
    camera.position.copy(base.current);
    camera.lookAt(target.current);
    invalidate();
  }, [camera, size.width, size.height, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [gl, onFailure]);

  useEffect(() => {
    if (active) invalidate();
  }, [active, animate, appearance, styleRevision, invalidate]);

  useEffect(() => {
    if (revision.current !== styleRevision) {
      impact.current = 0;
      revision.current = styleRevision;
    }
    if (!animate && character.current) {
      character.current.scale.setScalar(1);
    }
  }, [styleRevision, animate]);

  useFrame((_, delta) => {
    if (firstFrame.current) {
      firstFrame.current = false;
      onReady();
    }
    if (!animate || !active) return;
    const dt = Math.min(delta, 0.05);
    elapsed.current += dt;
    impact.current = Math.min(2, impact.current + dt);
    camera.position.x = MathUtils.damp(
      camera.position.x,
      base.current.x + pointer.current.x * 0.12,
      3,
      dt,
    );
    camera.position.y = MathUtils.damp(
      camera.position.y,
      base.current.y + pointer.current.y * 0.05,
      3,
      dt,
    );
    camera.lookAt(target.current);
    if (character.current) {
      character.current.rotation.y = MathUtils.damp(
        character.current.rotation.y,
        pointer.current.x * 0.17,
        6,
        dt,
      );
      const kick = Math.sin(impact.current * Math.PI * 3) * Math.exp(-impact.current * 5);
      character.current.rotation.x = MathUtils.damp(
        character.current.rotation.x,
        -pointer.current.y * 0.1 - kick * 0.12,
        8,
        dt,
      );
      character.current.scale.setScalar(1 - kick * 0.14);
      character.current.position.y =
        Math.sin(elapsed.current * 1.2) * 0.045 - kick * 0.09;
      character.current.rotation.z = dancing
        ? Math.sin(elapsed.current * 5) * 0.1
        : -pointer.current.x * 0.025 + Math.sin(elapsed.current * 0.8) * 0.014;
    }
  });

  return (
    <>
      <ambientLight intensity={0.8} />
      <hemisphereLight args={[palette.text, palette.background, 1.6]} />
      <directionalLight
        name="key-light"
        position={[3, 7, 5]}
        intensity={3.2}
        castShadow={quality === 'high'}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-4, 3, -3]} color={palette.accent} intensity={1.8} />
      {quality === 'high' && (
        <mesh
          name="shadow-ground"
          position={[0, -1.99, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[6, 6]} />
          <shadowMaterial opacity={0.12} />
        </mesh>
      )}
      <group ref={character} name="mascot-world">
        <MascotObjects
          appearance={appearance}
          hatsModel={hatsModel}
          texture={portraitTexture}
          onChangeStyle={onAppearanceChange}
        />
      </group>
    </>
  );
}

export default function SceneCanvas(props: SceneProps) {
  const settings = sceneSettings.quality[props.quality];
  return (
    <Canvas
      key={props.quality}
      camera={{
        position: sceneSettings.camera.position,
        fov: sceneSettings.camera.fov,
        near: 0.1,
        far: 60,
      }}
      dpr={settings.dpr}
      shadows={settings.shadows}
      gl={{
        antialias: settings.antialias,
        alpha: true,
        powerPreference: props.quality === 'low' ? 'low-power' : 'default',
      }}
      frameloop={
        props.loading
          ? 'demand'
          : !props.active
            ? 'never'
            : props.animate
              ? 'always'
              : 'demand'
      }
      fallback={sceneCopy.statuses.unavailable}
    >
      <SceneContents {...props} />
    </Canvas>
  );
}
