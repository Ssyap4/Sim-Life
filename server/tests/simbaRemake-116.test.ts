import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { Euler, Group, SkinnedMesh } from 'three';
import { SimbaRig } from '../../src/game/SimbaRig';
import { loadSimbaModel, readSimbaGLB } from './simbaModelFixture';

const sha256 = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');

test('Simba keeps the approved joint hierarchy, transforms and inverse bind matrices', async () => {
  const bytes = await readSimbaGLB();
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
  assert.equal(bytes.readUInt32LE(4), 2);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  const jsonEnd = 20 + bytes.readUInt32LE(12);
  const gltf = JSON.parse(bytes.toString('utf8', 20, jsonEnd));
  assert.equal(gltf.skins.length, 1);
  const skin = gltf.skins[0];
  const joints = new Set<number>(skin.joints);
  assert.equal(joints.size, 29);

  const contract = Array.from(joints, index => {
    const { name, translation, rotation, scale, matrix, children = [] } = gltf.nodes[index];
    return { name, translation, rotation, scale, matrix,
      children: children.filter((child: number) => joints.has(child)).map((child: number) => gltf.nodes[child].name) };
  });
  const matrix = gltf.accessors[skin.inverseBindMatrices];
  const view = gltf.bufferViews[matrix.bufferView];
  assert.equal(matrix.count, joints.size);
  assert.equal(matrix.type, 'MAT4');
  assert.equal(matrix.componentType, 5126);
  const start = jsonEnd + 8 + (view.byteOffset ?? 0) + (matrix.byteOffset ?? 0);
  // Fingerprints of the exact 0a93abce asset. Geometry and texture ordering
  // can change independently of this animation contract.
  assert.equal(sha256(JSON.stringify(contract)), 'c8c7fb867ad2c9e15e50be70df0232b90d1ca4825477db44f0f02533e8753d9b');
  assert.equal(sha256(bytes.subarray(start, start + matrix.count * 64)), 'd52a16492fa420c08986fe7ffee269c4fd0b74d2bdd1d1ff681081fc76f6112f');
  assert.equal(gltf.materials.length, 2);
  assert.equal(gltf.images.length, 2);
  assert.ok(gltf.images.every((image: { mimeType: string; bufferView?: number }) =>
    image.mimeType === 'image/jpeg' && image.bufferView !== undefined));
  assert.ok(bytes.length < 850_000);
});

test('both skinned surfaces follow one lid signal per eye and contain finite normalized skin weights', async () => {
  const model = await loadSimbaModel();
  const surfaces: SkinnedMesh[] = [];
  model.traverse(object => { if (object instanceof SkinnedMesh) surfaces.push(object); });
  assert.equal(surfaces.length, 2);
  let tailTipVertices = 0;
  for (const surface of surfaces) {
    const weights = surface.geometry.getAttribute('skinWeight');
    const indices = surface.geometry.getAttribute('skinIndex');
    const position = surface.geometry.getAttribute('position');
    const tailTip = surface.skeleton.bones.findIndex(bone => bone.name === 'Tail5');
    for (let i = 0; i < weights.count; i++) {
      const row = [weights.getX(i), weights.getY(i), weights.getZ(i), weights.getW(i)];
      const bones = [indices.getX(i), indices.getY(i), indices.getZ(i), indices.getW(i)];
      assert.ok(row.every((value, j) => value >= 0 && value <= 1 && bones[j] < 29));
      assert.ok(Math.abs(row.reduce((total, value) => total + value, 0) - 1) < .001);
      if (position.getZ(i) < -1.27 && row.some((value, j) => value > .75 && bones[j] === tailTip)) tailTipVertices++;
    }
    assert.equal(surface.geometry.morphAttributes.position?.length, 2);
  }
  assert.ok(tailTipVertices > 20, 'the visible tail tip follows its last joint');

  const rig = new SimbaRig(model);
  const head = new Euler();
  const ears = [new Group(), new Group()];
  const eyes = [new Group(), new Group()];
  const apply = () => rig.pose(0, 0, 0, 0, 0, 0, 0, 0, 0, head, ears, eyes, 0, 0);
  eyes[0].scale.y = .05;
  eyes[1].scale.y = .525;
  apply();
  for (const surface of surfaces) {
    const { BlinkL, BlinkR } = surface.morphTargetDictionary!;
    assert.equal(surface.morphTargetInfluences![BlinkL], 1);
    assert.ok(Math.abs(surface.morphTargetInfluences![BlinkR] - .5) < .000001);
  }
  eyes.forEach(eye => { eye.scale.y = 1; });
  apply();
  for (const surface of surfaces) assert.deepEqual(surface.morphTargetInfluences, [0, 0]);
});
