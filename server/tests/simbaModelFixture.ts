import { readFile } from 'node:fs/promises';
import { Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function readSimbaGLB() {
  return readFile(new URL('../../src/assets/pets/simba.glb', import.meta.url));
}

export async function loadSimbaModel() {
  const bytes = await readSimbaGLB();
  // Node has no image decoder. Keep the actual mesh, morphs, skin and UVs.
  const loader = new GLTFLoader().register(() => ({
    name: 'HeadlessTexture',
    loadTexture: async () => new Texture(),
  }));
  return (await loader.parseAsync(Uint8Array.from(bytes).buffer, '')).scene;
}
