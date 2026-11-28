import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createElement, Fragment, act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { Box3, Vector3, Texture } from 'three';
import { create as createScene } from '@react-three/test-renderer';
import { useThree } from '@react-three/fiber';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let server,
  App,
  Experience,
  SceneContents,
  sceneSettings,
  resolveQuality,
  supportsWebGL2,
  avatarTexture,
  hatsAsset;
const palette = {
  background: '#0b1018',
  surface: '#111d2b',
  text: '#f1f5f9',
  muted: '#a8b7c8',
  accent: '#6edbea',
  line: '#2d3d50',
};

before(async () => {
  const hatBytes = readFileSync(
    new URL('../public/models/avatar-hats.glb', import.meta.url),
  );
  ({ scene: hatsAsset } = await new GLTFLoader().parseAsync(
    hatBytes.buffer.slice(hatBytes.byteOffset, hatBytes.byteOffset + hatBytes.byteLength),
    '',
  ));
  const portraitBytes = readFileSync(
    new URL('../public/images/avatar-referencia.png', import.meta.url),
  );
  avatarTexture = new Texture({
    width: portraitBytes.readUInt32BE(16),
    height: portraitBytes.readUInt32BE(20),
  });
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  ({ App } = await server.ssrLoadModule('/src/app/App.tsx'));
  ({ Experience } = await server.ssrLoadModule('/src/experience/Experience.tsx'));
  ({ SceneContents } = await server.ssrLoadModule('/src/experience/SceneCanvas.tsx'));
  ({ sceneSettings, resolveQuality } = await server.ssrLoadModule('/src/data/scene.ts'));
  ({ supportsWebGL2 } = await server.ssrLoadModule('/src/experience/webgl.ts'));
});

after(async () => {
  await server?.close();
});

test('HTML remains complete before any graphics are initialized', () => {
  const html = renderToStaticMarkup(createElement(App));
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const id of ['inicio', 'sobre-mi', 'tecnologias', 'proyecto'])
    assert.ok(ids.includes(id));
  for (const link of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(link[1]));
  assert.equal((html.match(/<article\b/g) || []).length, 1);
  assert.ok(html.includes('Punto Drinks'));
  assert.ok(html.includes('Supabase'));
  assert.ok(!html.includes('<canvas'));
});

test('unsupported, throwing and lost contexts fall back; probe context is released', () => {
  assert.equal(supportsWebGL2(), false);
  assert.equal(
    supportsWebGL2(() => ({ getContext: () => null })),
    false,
  );
  assert.equal(
    supportsWebGL2(() => ({
      getContext: () => {
        throw new Error('GPU blocked');
      },
    })),
    false,
  );
  let released = 0;
  const probe = (lost) => ({
    getContext: () => ({
      isContextLost: () => lost,
      getExtension: () => ({
        loseContext: () => {
          released += 1;
        },
      }),
    }),
  });
  assert.equal(
    supportsWebGL2(() => probe(false)),
    true,
  );
  assert.equal(
    supportsWebGL2(() => probe(true)),
    false,
  );
  assert.equal(released, 2);
});

test('portrait keeps the reference aspect and adds only shallow depth', async () => {
  const { createPortraitGeometry } = await server.ssrLoadModule(
    '/src/experience/MascotObjects.tsx',
  );
  const aspect = 1280 / 1222;
  const geometry = createPortraitGeometry(aspect);
  geometry.computeBoundingBox();
  const size = geometry.boundingBox.getSize(new Vector3());
  assert.ok(Math.abs(size.x / size.y - aspect) < 0.001);
  assert.ok(size.z > 0.1 && size.z < 0.15);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const uv = geometry.attributes.uv;
    const expectedX = (uv.getX(i) - 0.5) * 2.58;
    assert.ok(
      Math.abs(positions.getX(i) / (1 - positions.getZ(i) / 7) - expectedX) < 0.00001,
    );
  }
  geometry.dispose();
});

test('automatic quality conserves resources on modest devices and honors selection', () => {
  assert.equal(resolveQuality('auto', true), 'low');
  assert.equal(resolveQuality('auto', false), 'high');
  assert.equal(resolveQuality('high', true), 'high');
  assert.equal(resolveQuality('low', false), 'low');
  assert.ok(sceneSettings.quality.low.dpr < sceneSettings.quality.high.dpr);
  assert.equal(sceneSettings.quality.low.shadows, false);
});

test('mascot mounts, camera stays bounded and pause/hidden states stop movement', async () => {
  let state;
  function Capture() {
    state = useThree();
    return null;
  }
  let readyCount = 0;
  const props = {
    palette,
    portraitTexture: avatarTexture,
    hatsModel: hatsAsset,
    quality: 'high',
    animate: true,
    active: true,
    loading: true,
    pointer: { current: { x: 1, y: -1 } },
    onReady: () => {
      readyCount += 1;
    },
    onFailure: () => {},
  };
  const tree = () =>
    createElement(
      Fragment,
      null,
      createElement(SceneContents, props),
      createElement(Capture),
    );
  const renderer = await createScene(tree(), {
    width: 560,
    height: 460,
    camera: { position: sceneSettings.camera.position, fov: sceneSettings.camera.fov },
  });
  try {
    for (const name of ['mascot', 'portrait-surface']) {
      const world = renderer.scene.findByProps({ name: 'mascot-world' }).instance;
      assert.ok(world.getObjectByName(name), `Missing avatar part: ${name}`);
    }
    assert.equal(
      renderer.scene.findByProps({ name: 'key-light' }).instance.castShadow,
      true,
    );
    const initialPosition = state.camera.position.clone();
    await renderer.advanceFrames(120, 1 / 60);
    assert.equal(readyCount, 1);
    assert.ok(Math.abs(state.camera.position.x - initialPosition.x) <= 0.33);
    assert.ok(Math.abs(state.camera.position.y - initialPosition.y) <= 0.19);
    const desk = renderer.scene.findByProps({ name: 'mascot-world' }).instance;
    const held = {
      rotation: desk.rotation.y,
      floatY: desk.position.y,
      position: state.camera.position.clone(),
    };
    props.animate = false;
    await renderer.update(tree());
    await renderer.advanceFrames(60, 1 / 60);
    assert.equal(desk.rotation.y, held.rotation);
    assert.equal(desk.position.y, held.floatY);
    assert.ok(state.camera.position.equals(held.position));
    props.animate = true;
    props.active = false;
    await renderer.update(tree());
    await renderer.advanceFrames(60, 1 / 60);
    assert.equal(desk.rotation.y, held.rotation);
    assert.equal(desk.position.y, held.floatY);
    assert.ok(state.camera.position.equals(held.position));
  } finally {
    await renderer.unmount();
  }
});

test('desktop and narrow camera projections fit the mascot; low quality has no shadows', async () => {
  for (const [width, height, quality, appearance] of [
    [1100, 620, 'high', 0],
    [350, 480, 'low', 0],
    [1100, 620, 'high', 1],
    [350, 480, 'low', 1],
    [1100, 620, 'high', 2],
    [350, 480, 'low', 2],
    [1100, 620, 'high', 3],
    [350, 480, 'low', 3],
  ]) {
    let state;
    function Capture() {
      state = useThree();
      return null;
    }
    const props = {
      palette,
      portraitTexture: avatarTexture,
      hatsModel: hatsAsset,
      quality,
      appearance,
      animate: false,
      active: true,
      loading: false,
      pointer: { current: { x: 0, y: 0 } },
      onReady: () => {},
      onFailure: () => {},
    };
    const renderer = await createScene(
      createElement(
        Fragment,
        null,
        createElement(SceneContents, props),
        createElement(Capture),
      ),
      {
        width,
        height,
        camera: {
          position: sceneSettings.camera.position,
          fov: sceneSettings.camera.fov,
        },
      },
    );
    try {
      const world = renderer.scene.findByProps({ name: 'mascot-world' }).instance;
      world.updateWorldMatrix(true, true);
      state.camera.updateMatrixWorld();
      state.camera.updateProjectionMatrix();
      const bounds = new Box3().setFromObject(world);
      for (const x of [bounds.min.x, bounds.max.x])
        for (const y of [bounds.min.y, bounds.max.y])
          for (const z of [bounds.min.z, bounds.max.z]) {
            const projected = new Vector3(x, y, z).project(state.camera);
            assert.ok(
              Math.abs(projected.x) < 1 && Math.abs(projected.y) < 1,
              `Mascot ${appearance} clips at ${width}x${height}: ${projected.toArray()}`,
            );
          }
      assert.equal(
        renderer.scene.findByProps({ name: 'key-light' }).instance.castShadow,
        quality === 'high',
      );
    } finally {
      await renderer.unmount();
    }
  }
});

test('theme changes preserve the reference portrait and trigger a settling bounce', async () => {
  const props = {
    palette,
    portraitTexture: avatarTexture,
    hatsModel: hatsAsset,
    quality: 'low',
    animate: true,
    active: true,
    loading: false,
    appearance: 0,
    styleRevision: 0,
    pointer: { current: { x: 0.5, y: 0.2 } },
    onReady: () => {},
    onFailure: () => {},
  };
  const renderer = await createScene(createElement(SceneContents, props), {
    width: 1100,
    height: 620,
    camera: { position: sceneSettings.camera.position, fov: sceneSettings.camera.fov },
  });
  try {
    await renderer.advanceFrames(20, 1 / 60);
    const world = renderer.scene.findByProps({ name: 'mascot-world' }).instance;
    assert.ok(world.rotation.y > 0.04, 'head follows the horizontal pointer');
    await renderer.update(
      createElement(SceneContents, { ...props, appearance: 1, styleRevision: 1 }),
    );
    assert.ok(world.getObjectByName('hat-ears'));
    assert.equal(world.getObjectByName('hat-octopus'), undefined);
    assert.equal(
      renderer.scene.findByProps({ name: 'portrait-surface' }).instance.material.map,
      avatarTexture,
      'theme changes must preserve the reference face and hairstyle',
    );
    await renderer.advanceFrames(5, 1 / 60);
    assert.ok(world.scale.x < 0.97, 'a click compresses the mascot');
    await renderer.advanceFrames(100, 1 / 60);
    assert.ok(
      Math.abs(world.scale.x - 1) < 0.005,
      'bounce settles without accumulating scale',
    );
    await renderer.update(
      createElement(SceneContents, {
        ...props,
        appearance: 2,
        styleRevision: 2,
        animate: false,
      }),
    );
    await renderer.advanceFrames(20, 1 / 60);
    assert.ok(world.getObjectByName('hat-octopus'));
    assert.equal(world.getObjectByName('hat-ears'), undefined);
    assert.equal(world.scale.x, 1, 'reduced motion skips the bounce');
  } finally {
    await renderer.unmount();
  }
});

test('mascot pointer interaction activates the same style action as the HTML control', async () => {
  let changes = 0;
  const renderer = await createScene(
    createElement(SceneContents, {
      palette,
      portraitTexture: avatarTexture,
      hatsModel: hatsAsset,
      quality: 'low',
      animate: false,
      active: true,
      loading: false,
      pointer: { current: { x: 0, y: 0 } },
      onReady: () => {},
      onFailure: () => {},
      onAppearanceChange: () => {
        changes += 1;
      },
    }),
  );
  try {
    await renderer.fireEvent(renderer.scene.findByProps({ name: 'mascot' }), 'click');
    assert.equal(changes, 1);
  } finally {
    await renderer.unmount();
  }
});

test('context loss is handled and the scene listener is removed on unmount', async () => {
  const listeners = new Map();
  let failures = 0;
  const renderer = await createScene(
    createElement(SceneContents, {
      palette,
      portraitTexture: avatarTexture,
      hatsModel: hatsAsset,
      quality: 'low',
      animate: false,
      active: true,
      loading: false,
      pointer: { current: { x: 0, y: 0 } },
      onReady: () => {},
      onFailure: () => {
        failures += 1;
      },
    }),
    {
      beforeReturn: (canvas) => {
        canvas.addEventListener = (type, callback) => {
          if (!listeners.has(type)) listeners.set(type, new Set());
          listeners.get(type).add(callback);
        };
        canvas.removeEventListener = (type, callback) =>
          listeners.get(type)?.delete(callback);
      },
    },
  );
  const callback = [...listeners.get('webglcontextlost')].at(-1);
  let prevented = false;
  callback({
    preventDefault() {
      prevented = true;
    },
  });
  assert.equal(failures, 1);
  assert.ok(prevented);
  await renderer.unmount();
  assert.ok(!listeners.get('webglcontextlost').has(callback));
});

async function withDOM(url, context, run) {
  const { Window } = await import('happy-dom');
  const window = new Window({ url });
  const names = [
    'window',
    'document',
    'navigator',
    'screen',
    'HTMLElement',
    'HTMLCanvasElement',
    'Audio',
    'getComputedStyle',
    'ResizeObserver',
    'requestAnimationFrame',
    'cancelAnimationFrame',
  ];
  const previous = new Map(
    names.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]),
  );
  for (const name of names) {
    const value =
      typeof window[name] === 'function' &&
      ['getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame'].includes(name)
        ? window[name].bind(window)
        : window[name];
    Object.defineProperty(globalThis, name, {
      configurable: true,
      writable: true,
      value,
    });
  }
  window.HTMLCanvasElement.prototype.getContext = context;
  const { createRoot } = await import('react-dom/client');
  const host = window.document.createElement('div');
  window.document.body.append(host);
  const root = createRoot(host);
  try {
    await run({ window, root, host });
  } finally {
    await act(async () => root.unmount());
    await window.happyDOM.close();
    for (const [name, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
}

test('home audio loads only on request, toggles off, and reports playback failure', async () => {
  await withDOM(
    'http://localhost/?view=2d',
    () => null,
    async ({ root, host, window }) => {
      const instances = [];
      let rejectPlayback = false;
      globalThis.Audio = class {
        constructor(src) {
          this.src = src;
          this.paused = true;
          instances.push(this);
        }
        play() {
          this.paused = false;
          return rejectPlayback
            ? Promise.reject(new Error('blocked'))
            : Promise.resolve();
        }
        pause() {
          this.paused = true;
        }
      };
      await act(async () => root.render(createElement(App)));
      assert.equal(instances.length, 0, 'music must not load before a deliberate click');
      const button = host.querySelector('.home-sound');
      await act(async () =>
        button.dispatchEvent(new window.MouseEvent('click', { bubbles: true })),
      );
      assert.equal(instances.length, 1);
      assert.equal(button.getAttribute('aria-pressed'), 'true');
      assert.equal(instances[0].loop, true);
      await act(async () =>
        button.dispatchEvent(new window.MouseEvent('click', { bubbles: true })),
      );
      assert.equal(instances[0].paused, true);
      assert.equal(button.getAttribute('aria-pressed'), 'false');
      rejectPlayback = true;
      await act(async () =>
        button.dispatchEvent(new window.MouseEvent('click', { bubbles: true })),
      );
      assert.equal(button.getAttribute('aria-pressed'), 'false');
      assert.ok(host.textContent.includes('No se pudo reproducir el audio'));
    },
  );
});

test('explicit motion preference animates icons even with Windows reduced motion enabled', async () => {
  await withDOM(
    'http://localhost/?view=2d',
    () => null,
    async ({ root, host, window }) => {
      const instances = [];
      let plays = 0;
      globalThis.Audio = class {
        constructor(src) {
          this.src = src;
          instances.push(this);
        }
        play() {
          plays++;
          return Promise.resolve();
        }
        pause() {}
      };
      window.matchMedia = () => ({
        matches: true,
        addEventListener() {},
        removeEventListener() {},
      });
      await act(async () => root.render(createElement(App)));
      assert.equal(
        host.querySelector('.portfolio-experience').dataset.motionPreference,
        'full',
      );
      const github = host.querySelector('[aria-label="GitHub"]');
      const linkedin = host.querySelector('[aria-label="LinkedIn"]');
      const contact = host.querySelector('.home-contact-icon');
      const cv = host.querySelector('.home-cv-icon');
      for (const [link, left] of [
        [github, 100],
        [linkedin, 180],
        [contact, 20],
      ]) {
        link.getBoundingClientRect = () => ({
          left,
          top: 100,
          width: 48,
          height: 48,
          right: left + 48,
          bottom: 148,
        });
      }
      const move = (x, y) =>
        window.dispatchEvent(
          new window.PointerEvent('pointermove', {
            clientX: x,
            clientY: y,
            pointerType: 'mouse',
          }),
        );
      await act(async () => move(130, 115));
      assert.equal(github.dataset.magnetic, 'active');
      assert.equal(plays, 1);
      assert.equal(instances[0].src, '/audio/elastic.mp3');
      assert.equal(instances[0].volume, 0.06);
      await act(async () => {
        move(131, 116);
        await new Promise((resolve) => setTimeout(resolve, 100));
      });
      assert.equal(plays, 1, 'continuous movement must not repeatedly play the effect');
      assert.ok(
        Number(github.querySelector('img').style.transform.match(/scale\(([^)]+)\)/)[1]) >
          1.1,
      );
      await act(async () => {
        move(500, 500);
        await new Promise((resolve) => setTimeout(resolve, 900));
      });
      assert.equal(github.dataset.magnetic, 'idle');
      assert.ok(
        Math.abs(
          Number(
            github.querySelector('img').style.transform.match(/scale\(([^)]+)\)/)[1],
          ) - 1,
        ) < 0.03,
      );
      await act(async () => linkedin.focus());
      assert.equal(linkedin.dataset.magnetic, 'active');
      assert.equal(plays, 2);
      await act(async () => contact.focus());
      assert.equal(contact.dataset.magnetic, 'active');
      assert.equal(plays, 3);
      await act(async () => cv.focus());
      assert.equal(cv.dataset.magnetic, 'active');
      assert.equal(plays, 4);
      assert.equal(
        host.querySelector('.mascot-speech').textContent.trim(),
        'Conocé mi perfil y trayectoria profesional.',
      );
      assert.ok(cv.href.endsWith('/documents/CV-Mauricio-Pelozo-Lezcano.pdf'));
      assert.equal(cv.target, '_blank');
      assert.equal(
        instances.length,
        1,
        'all three controls share the effect without loading music',
      );
    },
  );
});

test('client without WebGL keeps all sections and displays an honest 2D fallback', async () => {
  await withDOM(
    'http://localhost/',
    () => null,
    async ({ root, host }) => {
      await act(async () => root.render(createElement(App)));
      assert.ok(host.querySelector('[role="status"]').textContent.includes('2D'));
      for (const id of ['sobre-mi', 'tecnologias', 'proyecto', 'contacto'])
        assert.ok(host.querySelector(`#${id}`));
      assert.equal(host.querySelectorAll('canvas').length, 0);
      assert.ok(host.querySelector('h1').textContent.includes('Mauricio Pelozo'));
    },
  );
});

test('forced 2D does not probe WebGL and can attempt to enable 3D safely', async () => {
  let probes = 0;
  await withDOM(
    'http://localhost/?view=2d',
    () => {
      probes += 1;
      throw new Error('GPU denied');
    },
    async ({ window, root, host }) => {
      await act(async () => root.render(createElement(Experience)));
      assert.equal(probes, 0);
      assert.ok(host.querySelector('[role="status"]').textContent.startsWith('Vista 2D'));
      await act(async () =>
        host
          .querySelector('button')
          .dispatchEvent(new window.MouseEvent('click', { bubbles: true })),
      );
      assert.equal(probes, 1);
      assert.ok(host.querySelector('[role="status"]').textContent.includes('no est'));
    },
  );
});

test('brand opens the chat; social/contact/project links use the supplied destinations', async () => {
  await withDOM(
    'http://localhost/',
    () => ({ isContextLost: () => false, getExtension: () => null }),
    async ({ window, root, host }) => {
      await act(async () => root.render(createElement(App)));
      assert.equal(host.querySelector('.experience-settings'), null);
      assert.equal(host.querySelector('.home-coffee'), null);
      const github = host.querySelector('.navigation-list [aria-label="GitHub"]');
      const linkedin = host.querySelector('.navigation-list [aria-label="LinkedIn"]');
      assert.equal(github.href, 'https://github.com/Maaupelozo');
      assert.equal(
        linkedin.href,
        'https://www.linkedin.com/in/mauricio-pelozo-71337528b/',
      );
      assert.equal(host.querySelectorAll('.navigation-list a').length, 2);
      assert.equal(
        host.querySelector('.home-contact-icon').href,
        'https://wa.me/5493624941613',
      );
      assert.equal(
        host.querySelector('.home-contact-action').href,
        'https://wa.me/5493624941613',
      );
      assert.ok(
        host
          .querySelector('.home-ribbon-track')
          .textContent.includes('Mauricio Pelozo Desarrollador Frontend'),
      );
      const dialog = host.querySelector('dialog');
      await act(async () =>
        host
          .querySelector('.brand')
          .dispatchEvent(new window.MouseEvent('click', { bubbles: true })),
      );
      assert.ok(dialog.open);
      assert.ok(dialog.querySelector('.overview-introduction #sobre-mi'));
      assert.ok(dialog.querySelector('.chat-typing'));
      assert.equal(dialog.querySelector('.chat-controls button'), null);
      assert.equal(dialog.querySelector('.intro-signoff'), null);
      assert.equal(dialog.querySelector('#contacto'), null);
      assert.equal(
        dialog.querySelector('.work-direct-link').href,
        'https://puntodrinkrcia.netlify.app/',
      );
      assert.equal(dialog.querySelectorAll('article').length, 1);
      await act(async () => {
        window.location.hash = '#inicio';
        window.dispatchEvent(new window.HashChangeEvent('hashchange'));
      });
      assert.ok(!dialog.open);
      await act(async () =>
        host
          .querySelector('.brand')
          .dispatchEvent(new window.MouseEvent('click', { bubbles: true })),
      );
      assert.ok(dialog.open);
      assert.equal(
        [...dialog.querySelectorAll('.chat-message')].filter((m) => !m.hidden).length,
        0,
      );
      await act(async () =>
        host
          .querySelector('.panel-close')
          .dispatchEvent(new window.MouseEvent('click', { bubbles: true })),
      );
      assert.ok(!dialog.open);
      assert.equal(window.location.hash, '');
    },
  );
});

test('intro chat runs to completion automatically without skip controls and restarts after closing', async () => {
  const { IntroChat, introChatDelays } = await server.ssrLoadModule(
    '/src/components/IntroChat.tsx',
  );
  const original = [...introChatDelays];
  introChatDelays.fill(25);
  try {
    await withDOM(
      'http://localhost/',
      () => null,
      async ({ root, host, window }) => {
        window.matchMedia = () => ({
          matches: true,
          addEventListener() {},
          removeEventListener() {},
        });
        const tree = (active) => createElement(IntroChat, { active });
        const shown = () =>
          [...host.querySelectorAll('.chat-message')].filter((m) => !m.hidden);
        await act(async () => root.render(tree(true)));
        assert.equal(shown().length, 0);
        assert.equal(host.querySelector('.chat-controls button'), null);
        for (let count = 1; count <= introChatDelays.length; count++) {
          await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 45));
          });
          assert.equal(shown().length, count);
        }
        assert.equal(host.querySelector('.chat-typing'), null);
        assert.ok(shown().at(-1).textContent.includes('React'));
        assert.equal(host.textContent.includes('Hablemos.'), false);
        await act(async () => root.render(tree(false)));
        await act(async () => root.render(tree(true)));
        assert.equal(shown().length, 0);
        assert.ok(host.querySelector('.chat-typing'));
      },
    );
  } finally {
    introChatDelays.splice(0, introChatDelays.length, ...original);
  }
});

test('style control cycles all four looks, including the matching 2D fallback previews', async () => {
  await withDOM(
    'http://localhost/?view=2d',
    () => null,
    async ({ window, root, host }) => {
      await act(async () => root.render(createElement(App)));
      const shell = host.querySelector('.portfolio-experience');
      assert.equal(shell.dataset.look, '0');
      assert.equal(shell.dataset.motion, 'paused');
      for (const expected of ['1', '2', '3', '0']) {
        await act(async () =>
          host
            .querySelector('.mascot-appearance')
            .dispatchEvent(new window.MouseEvent('click', { bubbles: true })),
        );
        assert.equal(shell.dataset.look, expected);
        const previews = [
          'look-none.png',
          'look-hat-ears.png',
          'look-hat-octopus.png',
          'look-hat-cowboy.png',
        ];
        assert.ok(
          host
            .querySelector('.experience-placeholder img')
            .src.includes(previews[Number(expected)]),
        );
        assert.equal(shell.dataset.motion, 'paused');
        assert.ok(host.querySelector('#proyecto'));
      }
    },
  );
});

test('returning from a flat section to home does not suspend a new 3D attempt', async () => {
  const timeout = sceneSettings.loadingTimeout;
  sceneSettings.loadingTimeout = 1000;
  try {
    await withDOM(
      'http://localhost/?view=2d',
      () => ({ isContextLost: () => false, getExtension: () => null }),
      async ({ window, root, host }) => {
        await act(async () => root.render(createElement(App)));
        await act(async () =>
          host
            .querySelector('.brand')
            .dispatchEvent(new window.MouseEvent('click', { bubbles: true })),
        );
        assert.equal(window.location.hash, '#proyecto');
        await act(async () => {
          window.location.hash = '#inicio';
          window.dispatchEvent(new window.HashChangeEvent('hashchange'));
        });
        await act(async () =>
          host
            .querySelector('.experience-control')
            .dispatchEvent(new window.MouseEvent('click', { bubbles: true })),
        );
        assert.ok(
          host.querySelector('[role="status"]').textContent.startsWith('Cargando'),
        );
        assert.ok(!host.querySelector('dialog').open);
        await act(async () => {
          await new Promise((resolve) => setTimeout(resolve, 1100));
        });
        assert.ok(
          host.querySelector('[role="status"]').textContent.startsWith('No se pudo'),
        );
        assert.ok(host.querySelector('.flat-content #proyecto'));
      },
    );
  } finally {
    sceneSettings.loadingTimeout = timeout;
  }
});

test('a stalled renderer times out without hiding the portfolio', async () => {
  const timeout = sceneSettings.loadingTimeout;
  sceneSettings.loadingTimeout = 1000;
  try {
    await withDOM(
      'http://localhost/',
      () => ({ isContextLost: () => false, getExtension: () => null }),
      async ({ root, host }) => {
        await act(async () => root.render(createElement(App)));
        assert.ok(
          host.querySelector('[role="status"]').textContent.startsWith('Cargando'),
        );
        await act(async () => {
          await new Promise((resolve) => setTimeout(resolve, 1100));
        });
        assert.ok(
          host.querySelector('[role="status"]').textContent.startsWith('No se pudo'),
        );
        assert.ok(host.querySelector('#proyecto'));
        assert.equal(host.querySelectorAll('canvas').length, 0);
      },
    );
  } finally {
    sceneSettings.loadingTimeout = timeout;
  }
});
