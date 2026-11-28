import { useEffect, useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { DoubleSide, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three';
import type { Group, Texture } from 'three';
import { avatarAssets } from '../data/scene';
import { AvatarHats } from './AvatarHats';

interface MascotProps {
  appearance?: number;
  hatsModel?: Group;
  onChangeStyle?: () => void;
  texture?: Texture;
}

export function createPortraitGeometry(aspect: number) {
  const width = 2.58;
  const geometry = new PlaneGeometry(width, width / aspect, 32, 32);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i);
    const depth =
      0.14 * Math.max(0, 1 - (x / (width / 2)) ** 2 - (y / (width / aspect / 2)) ** 2);
    // Keep the frontal image proportions while adding a shallow surface for parallax.
    const projection = (7 - depth) / 7;
    position.setXYZ(i, x * projection, y * projection, depth);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function PortraitSurface({ texture }: { texture: Texture }) {
  const image = texture.image as { width?: number; height?: number } | undefined;
  const aspect = (image?.width || 1280) / (image?.height || 1222);
  const geometry = useMemo(() => createPortraitGeometry(aspect), [aspect]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  texture.colorSpace = SRGBColorSpace;
  return (
    <mesh name="portrait-surface" geometry={geometry}>
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.01}
        depthWrite
        toneMapped={false}
        side={DoubleSide}
      />
    </mesh>
  );
}

function LoadedPortrait() {
  const texture = useLoader(TextureLoader, avatarAssets.portrait);
  return <PortraitSurface texture={texture} />;
}

export function MascotObjects({
  onChangeStyle,
  texture,
  appearance = 0,
  hatsModel,
}: MascotProps) {
  const changeStyle = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onChangeStyle?.();
  };
  return (
    <group
      name="mascot"
      onClick={changeStyle}
      onPointerOver={(event) => {
        (event.nativeEvent.target as HTMLElement).style.cursor = 'pointer';
      }}
      onPointerOut={(event) => {
        (event.nativeEvent.target as HTMLElement).style.cursor = '';
      }}
    >
      {texture ? <PortraitSurface texture={texture} /> : <LoadedPortrait />}
      <AvatarHats appearance={appearance} model={hatsModel} />
    </group>
  );
}
