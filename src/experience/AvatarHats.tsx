import { Suspense, useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { Group } from 'three';
import { avatarAssets, avatarLooks } from '../data/scene';

function HatInstance({ model, name }: { model: Group; name: string }) {
  const hat = useMemo(() => {
    const source = model.getObjectByName(name);
    if (!source) throw new Error(`Missing avatar accessory: ${name}`);
    return source.clone(true);
  }, [model, name]);
  return <primitive object={hat} dispose={null} />;
}

function LoadedHat({ name }: { name: string }) {
  const { scene } = useLoader(GLTFLoader, avatarAssets.hats);
  return <HatInstance model={scene} name={name} />;
}

export function AvatarHats({ appearance, model }: { appearance: number; model?: Group }) {
  const look = avatarLooks[appearance % avatarLooks.length];
  if (!look.hat) return null;
  return (
    <group name="look-accessory">
      <Suspense fallback={null}>
        {model ? (
          <HatInstance model={model} name={look.hat} />
        ) : (
          <LoadedHat name={look.hat} />
        )}
      </Suspense>
    </group>
  );
}
