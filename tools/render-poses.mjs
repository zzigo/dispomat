// Generates flat B/W SVGs from .pose.json files (and mirrored instances), plus original GLB geometry for 00-props/.
// Usage: node tools/render-poses.mjs [--init]
import {readFileSync, writeFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {POSE_VERSION, quatFromEulerDeg, mirrorPose, renderPoseSvg, renderHandSvg} from './pose.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

/** Build a minimal valid glTF 2.0 binary (.glb) from an array of axis-aligned/tilted boxes. */
function buildBoxGlb(boxes) {
  const positions = [];
  const normals = [];
  const indices = [];
  let vertexOffset = 0;

  // Unit cube faces (CCW outward)
  const faceNormals = [
    [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0],
  ];
  const faceVerts = [
    [[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]],
    [[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5]],
    [[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5]],
    [[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]],
    [[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5]],
    [[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]],
  ];

  for (const {size: [sx, sy, sz], center: [cx, cy, cz], tiltX = 0} of boxes) {
    const rad = (tiltX * Math.PI) / 180, c = Math.cos(rad), s = Math.sin(rad);
    const rot = ([x, y, z]) => [x, y * c - z * s, y * s + z * c];
    for (let f = 0; f < 6; f++) {
      const n = rot(faceNormals[f]);
      for (const v of faceVerts[f]) {
        const p = rot([v[0] * sx, v[1] * sy, v[2] * sz]);
        positions.push(p[0] + cx, p[1] + cy, p[2] + cz);
        normals.push(n[0], n[1], n[2]);
      }
      indices.push(
        vertexOffset, vertexOffset + 1, vertexOffset + 2,
        vertexOffset, vertexOffset + 2, vertexOffset + 3,
      );
      vertexOffset += 4;
    }
  }

  let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], positions[i + k]);
      max[k] = Math.max(max[k], positions[i + k]);
    }
  }

  const posBuf = Buffer.from(new Float32Array(positions).buffer);
  const normBuf = Buffer.from(new Float32Array(normals).buffer);
  const idxBuf = Buffer.from(new Uint16Array(indices).buffer);
  const pad4 = b => (b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4))]) : b);
  const bin = pad4(Buffer.concat([posBuf, normBuf, idxBuf]));

  const gltf = {
    asset: { version: '2.0', generator: 'dispomat/tools/render-poses.mjs' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ name: 'pedal', mesh: 0 }],
    meshes: [{
      name: 'pedal',
      primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2 }],
    }],
    buffers: [{ byteLength: bin.length }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: posBuf.length, target: 34962 },
      { buffer: 0, byteOffset: posBuf.length, byteLength: normBuf.length, target: 34962 },
      { buffer: 0, byteOffset: posBuf.length + normBuf.length, byteLength: idxBuf.length, target: 34963 },
    ],
    accessors: [
      { bufferView: 0, componentType: 5126, count: positions.length / 3, type: 'VEC3', min, max },
      { bufferView: 1, componentType: 5126, count: normals.length / 3, type: 'VEC3' },
      { bufferView: 2, componentType: 5123, count: indices.length, type: 'SCALAR' },
    ],
  };

  let jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8');
  if (jsonBuf.length % 4) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(4 - (jsonBuf.length % 4), 0x20)]);

  const totalLen = 12 + 8 + jsonBuf.length + 8 + bin.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // "glTF"
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLen, 8);

  const jsonHdr = Buffer.alloc(8);
  jsonHdr.writeUInt32LE(jsonBuf.length, 0);
  jsonHdr.writeUInt32LE(0x4e4f534a, 4); // "JSON"

  const binHdr = Buffer.alloc(8);
  binHdr.writeUInt32LE(bin.length, 0);
  binHdr.writeUInt32LE(0x004e4942, 4); // "BIN\0"

  return Buffer.concat([header, jsonHdr, jsonBuf, binHdr, bin]);
}

if (process.argv.includes('--init')) {
  // 1. Zazen pose (seated cross-legged, hands gathered at centre, front view)
  const zazen = {
    version: POSE_VERSION,
    view: { preset: 'front' },
    root: [0, 0.22, 0],
    joints: {
      leftUpperArm:  quatFromEulerDeg(25, 0, -24),
      leftLowerArm:  quatFromEulerDeg(-58, 0, -34),
      rightUpperArm: quatFromEulerDeg(25, 0, 24),
      rightLowerArm: quatFromEulerDeg(-58, 0, 34),
      leftUpperLeg:  quatFromEulerDeg(-82, 0, 42),
      leftLowerLeg:  quatFromEulerDeg(122, 0, -28),
      rightUpperLeg: quatFromEulerDeg(-82, 0, -42),
      rightLowerLeg: quatFromEulerDeg(122, 0, 28),
    },
  };
  writeFileSync(join(root, '00-body/zazen.pose.json'), JSON.stringify(zazen, null, 2) + '\n');

  // 2. Reach pose (seated, performer's right arm extended diagonally upward, three-quarter view)
  const reach = {
    version: POSE_VERSION,
    view: { preset: 'threequarter' },
    root: [0, 0.24, 0],
    joints: {
      spine:         quatFromEulerDeg(8, -12, 0),
      rightUpperArm: quatFromEulerDeg(-112, 0, -32),
      rightLowerArm: quatFromEulerDeg(-12, 0, 0),
      leftUpperArm:  quatFromEulerDeg(20, 0, -18),
      leftLowerArm:  quatFromEulerDeg(-65, 0, -30),
      leftUpperLeg:  quatFromEulerDeg(-80, 0, 38),
      leftLowerLeg:  quatFromEulerDeg(115, 0, -22),
      rightUpperLeg: quatFromEulerDeg(-80, 0, -38),
      rightLowerLeg: quatFromEulerDeg(115, 0, 22),
    },
  };
  writeFileSync(join(root, '00-body/reach.pose.json'), JSON.stringify(reach, null, 2) + '\n');

  // 3. Pedal prop GLB (metres, Y up, origin at floor contact point)
  const pedalGlb = buildBoxGlb([
    { size: [0.10, 0.018, 0.24], center: [0, 0.009, 0.04], tiltX: 0 },
    { size: [0.09, 0.014, 0.20], center: [0, 0.052, 0.06], tiltX: -18 },
  ]);
  writeFileSync(join(root, '00-props/pedal.glb'), pedalGlb);
  console.log(`wrote 00-props/pedal.glb (${pedalGlb.length} bytes)`);

  // 4. Articulated hand poses (wooden mannequin / clean anatomical contour)
  const handOpen = {
    version: POSE_VERSION,
    hand: 'right',
    view: { preset: 'front' },
    joints: {
      rightThumbMetacarpal: quatFromEulerDeg(0, 0, -28),
      rightThumbProximal:   quatFromEulerDeg(0, 0, -10),
      rightIndexProximal:   quatFromEulerDeg(0, 0, -10),
      rightRingProximal:    quatFromEulerDeg(0, 0, 8),
      rightLittleProximal:  quatFromEulerDeg(0, 0, 18),
    },
  };
  writeFileSync(join(root, '00-body/hand-open.pose.json'), JSON.stringify(handOpen, null, 2) + '\n');

  const handStop = {
    version: POSE_VERSION,
    hand: 'right',
    style: 'realistic',
    view: { preset: 'side', azimuth: -82, elevation: 3 },
    joints: {
      rightThumbMetacarpal: quatFromEulerDeg(10, 0, 14),
      rightThumbProximal:   quatFromEulerDeg(4, 0, 6),
      rightIndexProximal:   quatFromEulerDeg(-2, 0, 3),
      rightMiddleProximal:  quatFromEulerDeg(-3, 0, 0),
      rightRingProximal:    quatFromEulerDeg(-4, 0, -2),
      rightLittleProximal:  quatFromEulerDeg(-5, 0, -4),
    },
  };
  writeFileSync(join(root, '00-body/hand-stop.pose.json'), JSON.stringify(handStop, null, 2) + '\n');

  const handFist = {
    version: POSE_VERSION,
    hand: 'right',
    view: { preset: 'threequarter', azimuth: -30, elevation: 6 },
    joints: {
      rightThumbMetacarpal:    quatFromEulerDeg(32, -22, 34),
      rightThumbProximal:      quatFromEulerDeg(38, 0, 18),
      rightThumbDistal:        quatFromEulerDeg(32, 0, 0),
      rightIndexProximal:      quatFromEulerDeg(82, 0, 0),
      rightIndexIntermediate:  quatFromEulerDeg(88, 0, 0),
      rightIndexDistal:        quatFromEulerDeg(52, 0, 0),
      rightMiddleProximal:     quatFromEulerDeg(86, 0, 0),
      rightMiddleIntermediate: quatFromEulerDeg(90, 0, 0),
      rightMiddleDistal:       quatFromEulerDeg(54, 0, 0),
      rightRingProximal:       quatFromEulerDeg(86, 0, 0),
      rightRingIntermediate:   quatFromEulerDeg(88, 0, 0),
      rightRingDistal:         quatFromEulerDeg(52, 0, 0),
      rightLittleProximal:     quatFromEulerDeg(84, 0, 0),
      rightLittleIntermediate: quatFromEulerDeg(86, 0, 0),
      rightLittleDistal:       quatFromEulerDeg(50, 0, 0),
    },
  };
  writeFileSync(join(root, '00-body/hand-fist.pose.json'), JSON.stringify(handFist, null, 2) + '\n');
}

// Render flat B/W SVGs from poses
for (const key of ['neutral', 'zazen', 'reach']) {
  const pose = JSON.parse(readFileSync(join(root, `00-body/${key}.pose.json`), 'utf8'));
  writeFileSync(join(root, `00-body/${key}.svg`), renderPoseSvg(pose));
  console.log(`rendered 00-body/${key}.svg`);
}
const reachPose = JSON.parse(readFileSync(join(root, '00-body/reach.pose.json'), 'utf8'));
writeFileSync(join(root, '00-body/reach-left.svg'), renderPoseSvg(mirrorPose(reachPose)));
console.log('rendered 00-body/reach-left.svg (mirrored)');

// Render integrated B/W hand SVGs
for (const key of ['hand-open', 'hand-stop', 'hand-fist']) {
  const pose = JSON.parse(readFileSync(join(root, `00-body/${key}.pose.json`), 'utf8'));
  writeFileSync(join(root, `00-body/${key}.svg`), renderHandSvg(pose));
  console.log(`rendered 00-body/${key}.svg`);
}
const stopPose = JSON.parse(readFileSync(join(root, '00-body/hand-stop.pose.json'), 'utf8'));
writeFileSync(join(root, '00-body/hand-stop-left.svg'), renderHandSvg(mirrorPose(stopPose), { preset: 'side', azimuth: 82, elevation: 3 }));
console.log('rendered 00-body/hand-stop-left.svg (mirrored)');
