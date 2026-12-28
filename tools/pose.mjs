// Canonical VRM-compatible humanoid skeleton, quaternion FK, sagittal mirror, and B/W capsule SVG projector.
// Zero dependencies. Coordinate convention: metres, Y up, right-handed (+Z forward, +X performer's left).

export const POSE_VERSION = 'pose/0';

/** Canonical VRM 1.0 humanoid bone names accepted in .pose.json files (body + 30 finger bones). */
export const VRM_FINGER_BONES = [
  'leftThumbMetacarpal', 'leftThumbProximal', 'leftThumbDistal',
  'leftIndexProximal', 'leftIndexIntermediate', 'leftIndexDistal',
  'leftMiddleProximal', 'leftMiddleIntermediate', 'leftMiddleDistal',
  'leftRingProximal', 'leftRingIntermediate', 'leftRingDistal',
  'leftLittleProximal', 'leftLittleIntermediate', 'leftLittleDistal',
  'rightThumbMetacarpal', 'rightThumbProximal', 'rightThumbDistal',
  'rightIndexProximal', 'rightIndexIntermediate', 'rightIndexDistal',
  'rightMiddleProximal', 'rightMiddleIntermediate', 'rightMiddleDistal',
  'rightRingProximal', 'rightRingIntermediate', 'rightRingDistal',
  'rightLittleProximal', 'rightLittleIntermediate', 'rightLittleDistal',
];

export const VRM_BONES = [
  'hips', 'spine', 'chest', 'upperChest', 'neck', 'head',
  'leftShoulder', 'leftUpperArm', 'leftLowerArm', 'leftHand',
  'rightShoulder', 'rightUpperArm', 'rightLowerArm', 'rightHand',
  'leftUpperLeg', 'leftLowerLeg', 'leftFoot', 'leftToes',
  'rightUpperLeg', 'rightLowerLeg', 'rightFoot', 'rightToes',
  ...VRM_FINGER_BONES,
];

export const VRM_BONE_SET = new Set(VRM_BONES);

/** Hierarchy and neutral local offsets (metres, Y up, +Z forward, +X performer's left). */
export const SKELETON = {
  hips:           { parent: null,             offset: [0, 0, 0] },
  spine:          { parent: 'hips',           offset: [0, 0.12, 0] },
  chest:          { parent: 'spine',          offset: [0, 0.16, 0] },
  upperChest:     { parent: 'chest',          offset: [0, 0.14, 0] },
  neck:           { parent: 'upperChest',     offset: [0, 0.10, 0] },
  head:           { parent: 'neck',           offset: [0, 0.12, 0] },
  leftShoulder:   { parent: 'upperChest',     offset: [0.07, 0.06, 0] },
  leftUpperArm:   { parent: 'leftShoulder',   offset: [0.11, -0.02, 0] },
  leftLowerArm:   { parent: 'leftUpperArm',   offset: [0, -0.28, 0] },
  leftHand:       { parent: 'leftLowerArm',   offset: [0, -0.26, 0] },
  rightShoulder:  { parent: 'upperChest',     offset: [-0.07, 0.06, 0] },
  rightUpperArm:  { parent: 'rightShoulder',  offset: [-0.11, -0.02, 0] },
  rightLowerArm:  { parent: 'rightUpperArm',  offset: [0, -0.28, 0] },
  rightHand:      { parent: 'rightLowerArm',  offset: [0, -0.26, 0] },
  leftUpperLeg:   { parent: 'hips',           offset: [0.095, -0.04, 0] },
  leftLowerLeg:   { parent: 'leftUpperLeg',   offset: [0, -0.42, 0] },
  leftFoot:       { parent: 'leftLowerLeg',   offset: [0, -0.40, 0] },
  leftToes:       { parent: 'leftFoot',       offset: [0, -0.04, 0.14] },
  rightUpperLeg:  { parent: 'hips',           offset: [-0.095, -0.04, 0] },
  rightLowerLeg:  { parent: 'rightUpperLeg',  offset: [0, -0.42, 0] },
  rightFoot:      { parent: 'rightLowerLeg',  offset: [0, -0.40, 0] },
  rightToes:      { parent: 'rightFoot',      offset: [0, -0.04, 0.14] },
  // Left hand local rig (metres, fingers pointing +Y when wrist is upright, palm facing +Z, thumb on -X for left / +X for right)
  leftThumbMetacarpal:    { parent: 'leftHand',               offset: [-0.036, 0.028, 0.012] },
  leftThumbProximal:      { parent: 'leftThumbMetacarpal',    offset: [-0.018, 0.032, 0.008] },
  leftThumbDistal:        { parent: 'leftThumbProximal',      offset: [-0.010, 0.026, 0.004] },
  leftIndexProximal:      { parent: 'leftHand',               offset: [-0.028, 0.088, 0.002] },
  leftIndexIntermediate:  { parent: 'leftIndexProximal',      offset: [0, 0.034, 0] },
  leftIndexDistal:        { parent: 'leftIndexIntermediate',  offset: [0, 0.024, 0] },
  leftMiddleProximal:     { parent: 'leftHand',               offset: [-0.009, 0.093, 0] },
  leftMiddleIntermediate: { parent: 'leftMiddleProximal',     offset: [0, 0.038, 0] },
  leftMiddleDistal:       { parent: 'leftMiddleIntermediate', offset: [0, 0.026, 0] },
  leftRingProximal:       { parent: 'leftHand',               offset: [0.011, 0.089, -0.002] },
  leftRingIntermediate:   { parent: 'leftRingProximal',       offset: [0, 0.034, 0] },
  leftRingDistal:         { parent: 'leftRingIntermediate',   offset: [0, 0.024, 0] },
  leftLittleProximal:     { parent: 'leftHand',               offset: [0.029, 0.080, -0.005] },
  leftLittleIntermediate: { parent: 'leftLittleProximal',     offset: [0, 0.027, 0] },
  leftLittleDistal:       { parent: 'leftLittleIntermediate', offset: [0, 0.020, 0] },
  // Right hand local rig (mirrored across X: thumb on +X)
  rightThumbMetacarpal:    { parent: 'rightHand',               offset: [0.036, 0.028, 0.012] },
  rightThumbProximal:      { parent: 'rightThumbMetacarpal',    offset: [0.018, 0.032, 0.008] },
  rightThumbDistal:        { parent: 'rightThumbProximal',      offset: [0.010, 0.026, 0.004] },
  rightIndexProximal:      { parent: 'rightHand',               offset: [0.028, 0.088, 0.002] },
  rightIndexIntermediate:  { parent: 'rightIndexProximal',      offset: [0, 0.034, 0] },
  rightIndexDistal:        { parent: 'rightIndexIntermediate',  offset: [0, 0.024, 0] },
  rightMiddleProximal:     { parent: 'rightHand',               offset: [0.009, 0.093, 0] },
  rightMiddleIntermediate: { parent: 'rightMiddleProximal',     offset: [0, 0.038, 0] },
  rightMiddleDistal:       { parent: 'rightMiddleIntermediate', offset: [0, 0.026, 0] },
  rightRingProximal:       { parent: 'rightHand',               offset: [-0.011, 0.089, -0.002] },
  rightRingIntermediate:   { parent: 'rightRingProximal',       offset: [0, 0.034, 0] },
  rightRingDistal:         { parent: 'rightRingIntermediate',   offset: [0, 0.024, 0] },
  rightLittleProximal:     { parent: 'rightHand',               offset: [-0.029, 0.080, -0.005] },
  rightLittleIntermediate: { parent: 'rightLittleProximal',     offset: [0, 0.027, 0] },
  rightLittleDistal:       { parent: 'rightLittleIntermediate', offset: [0, 0.020, 0] },
};

/** Neutral root height (hips in standing pose, metres above floor). */
export const NEUTRAL_ROOT = [0, 0.90, 0];

/** Camera presets: azimuth (deg around Y, 0 = looking from +Z toward performer front), elevation (deg). */
export const VIEW_PRESETS = {
  front:        { azimuth: 0,   elevation: 4 },
  side:         { azimuth: -90, elevation: 4 },
  threequarter: { azimuth: -35, elevation: 8 },
  top:          { azimuth: 0,   elevation: 82 },
};

export const VIEWS = Object.keys(VIEW_PRESETS);

const ID_Q = [0, 0, 0, 1];
const round4 = n => Math.round(n * 1e4) / 1e4;
const round2 = n => Math.round(n * 100) / 100;

export function quatNorm(q) {
  return Math.hypot(q[0], q[1], q[2], q[3]);
}

export function quatNormalize(q) {
  const n = quatNorm(q);
  return n > 1e-9 ? [q[0] / n, q[1] / n, q[2] / n, q[3] / n] : [0, 0, 0, 1];
}

export function quatMul(a, b) {
  const [ax, ay, az, aw] = a, [bx, by, bz, bw] = b;
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}

export function quatRotateVec(q, v) {
  const [qx, qy, qz, qw] = q, [vx, vy, vz] = v;
  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);
  return [
    vx + qw * tx + (qy * tz - qz * ty),
    vy + qw * ty + (qz * tx - qx * tz),
    vz + qw * tz + (qx * ty - qy * tx),
  ];
}

/** Build a unit quaternion from intrinsic XYZ Euler degrees (convenience helper for authoring). */
export function quatFromEulerDeg(rx = 0, ry = 0, rz = 0) {
  const d = Math.PI / 360;
  const cx = Math.cos(rx * d), sx = Math.sin(rx * d);
  const cy = Math.cos(ry * d), sy = Math.sin(ry * d);
  const cz = Math.cos(rz * d), sz = Math.sin(rz * d);
  return quatNormalize([
    sx * cy * cz + cx * sy * sz,
    cx * sy * cz - sx * cy * sz,
    cx * cy * sz + sx * sy * cz,
    cx * cy * cz - sx * sy * sz,
  ]).map(round4);
}

/** Swap left/right VRM bone names. */
export function mirrorBoneName(name) {
  if (name.startsWith('left')) return 'right' + name.slice(4);
  if (name.startsWith('right')) return 'left' + name.slice(5);
  return name;
}

/** Reflect a local quaternion across the sagittal YZ plane (x -> -x): (x, y, z, w) -> (x, -y, -z, w). */
export function mirrorQuat(q) {
  return [q[0], -q[1], -q[2], q[3]].map(v => (Object.is(v, -0) ? 0 : round4(v)));
}

/** Mirror a full pose object across the performer's sagittal plane (performer's left <-> right). */
export function mirrorPose(pose) {
  if (!pose) return pose;
  const joints = {};
  for (const [bone, q] of Object.entries(pose.joints ?? {})) {
    joints[mirrorBoneName(bone)] = mirrorQuat(q);
  }
  const root = pose.root ? [-pose.root[0], pose.root[1], pose.root[2]].map(v => (Object.is(v, -0) ? 0 : round4(v))) : undefined;
  const props = pose.props?.map(p => ({
    ...p,
    bone: mirrorBoneName(p.bone),
    position: p.position ? [-p.position[0], p.position[1], p.position[2]].map(v => (Object.is(v, -0) ? 0 : round4(v))) : undefined,
    rotation: p.rotation ? mirrorQuat(p.rotation) : undefined,
  }));
  const out = { version: pose.version ?? POSE_VERSION };
  if (pose.hand) out.hand = pose.hand === 'right' ? 'left' : 'right';
  if (pose.style) out.style = pose.style;
  if (pose.view) out.view = { ...pose.view };
  if (root) out.root = root;
  out.joints = joints;
  if (props?.length) out.props = props;
  return out;
}

/** Merge a child delta pose onto a resolved parent pose (optionally mirrored first). */
export function mergePose(parentPose, childPose, mirror = false) {
  const base = mirror && parentPose ? mirrorPose(parentPose) : parentPose;
  if (!base) return childPose;
  if (!childPose) return base;
  const out = {
    version: childPose.version ?? base.version ?? POSE_VERSION,
    ...(base.view || childPose.view ? { view: { ...(base.view ?? {}), ...(childPose.view ?? {}) } } : {}),
    ...(childPose.root || base.root ? { root: childPose.root ?? base.root } : {}),
    joints: { ...(base.joints ?? {}), ...(childPose.joints ?? {}) },
  };
  const props = childPose.props ?? base.props;
  if (props?.length) out.props = props;
  return out;
}

/** Forward kinematics: returns world position [x,y,z] and orientation [x,y,z,w] for every VRM bone. */
export function solveFK(pose) {
  const root = pose?.root ?? NEUTRAL_ROOT;
  const joints = pose?.joints ?? {};
  const world = {};
  for (const bone of VRM_BONES) {
    const def = SKELETON[bone];
    const localQ = joints[bone] ? quatNormalize(joints[bone]) : ID_Q;
    if (!def.parent) {
      world[bone] = { pos: [...root], rot: localQ };
    } else {
      const p = world[def.parent];
      const d = quatRotateVec(p.rot, def.offset);
      world[bone] = {
        pos: [p.pos[0] + d[0], p.pos[1] + d[1], p.pos[2] + d[2]],
        rot: quatMul(p.rot, localQ),
      };
    }
  }
  return world;
}

/** Capsule segments drawn in the B/W score figure (fromBone, toBone, radius in metres). */
const CAPSULES = [
  ['hips', 'upperChest', 0.085],
  ['leftUpperArm', 'leftLowerArm', 0.042],
  ['leftLowerArm', 'leftHand', 0.034],
  ['rightUpperArm', 'rightLowerArm', 0.042],
  ['rightLowerArm', 'rightHand', 0.034],
  ['leftUpperLeg', 'leftLowerLeg', 0.056],
  ['leftLowerLeg', 'leftFoot', 0.044],
  ['leftFoot', 'leftToes', 0.032],
  ['rightUpperLeg', 'rightLowerLeg', 0.056],
  ['rightLowerLeg', 'rightFoot', 0.044],
  ['rightFoot', 'rightToes', 0.032],
];

/** Orthographic projection of a 3D point onto camera (sx right, sy up, sz depth toward viewer). */
function projectPoint(p, azDeg, elDeg) {
  const az = (azDeg * Math.PI) / 180, el = (elDeg * Math.PI) / 180;
  // Performer faces +Z; camera at +Z looking toward origin sees -X on screen left and +X on screen right.
  // Rotate world by -az around Y, then +el around X.
  const ca = Math.cos(-az), sa = Math.sin(-az);
  const x1 = p[0] * ca + p[2] * sa;
  const y1 = p[1];
  const z1 = -p[0] * sa + p[2] * ca;
  const ce = Math.cos(el), se = Math.sin(el);
  const y2 = y1 * ce - z1 * se;
  const z2 = y1 * se + z1 * ce;
  // Flip screen X so performer's right (-X) is on viewer's left (-sx), matching front mirror view.
  return [-x1, y2, z2];
}

/** SVG path for a 2D stadium/capsule between (x1,y1) and (x2,y2) with half-width r. */
function capsulePath(x1, y1, x2, y2, r) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
  if (len < 0.25) return null;
  const nx = (-dy / len) * r, ny = (dx / len) * r;
  const p1x = round2(x1 + nx), p1y = round2(y1 + ny);
  const p2x = round2(x2 + nx), p2y = round2(y2 + ny);
  const p3x = round2(x2 - nx), p3y = round2(y2 - ny);
  const p4x = round2(x1 - nx), p4y = round2(y1 - ny);
  const rr = round2(r);
  return `M${p1x} ${p1y} L${p2x} ${p2y} A${rr} ${rr} 0 0 0 ${p3x} ${p3y} L${p4x} ${p4y} A${rr} ${rr} 0 0 0 ${p1x} ${p1y} Z`;
}

/**
 * Render a pose as a clean, dispomat-compliant B/W flat SVG (plain shapes only, legible at 3 mm).
 * Style: white-filled capsules with black outline, painter-sorted by camera depth (bulle aesthetic).
 */
export function renderPoseSvg(pose, viewOverride) {
  const world = solveFK(pose);
  const ov = typeof viewOverride === 'string' ? { preset: viewOverride } : viewOverride;
  const presetName = ov?.preset ?? pose?.view?.preset ?? 'front';
  const preset = VIEW_PRESETS[presetName] ?? VIEW_PRESETS.front;
  const az = ov?.azimuth ?? pose?.view?.azimuth ?? preset.azimuth;
  const el = ov?.elevation ?? pose?.view?.elevation ?? preset.elevation;

  const proj = {};
  for (const bone of VRM_BONES) proj[bone] = projectPoint(world[bone].pos, az, el);

  const headRadiusM = 0.115;
  const headCenter = [proj.head[0], proj.head[1] + 0.05, proj.head[2]];

  // Compute bounding box in projected metres.
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const expand = (x, y, r) => {
    if (x - r < minX) minX = x - r;
    if (x + r > maxX) maxX = x + r;
    if (y - r < minY) minY = y - r;
    if (y + r > maxY) maxY = y + r;
  };
  expand(headCenter[0], headCenter[1], headRadiusM);
  for (const [a, b, r] of CAPSULES) {
    expand(proj[a][0], proj[a][1], r);
    expand(proj[b][0], proj[b][1], r);
  }

  const pad = 10;
  const w = Math.max(0.25, maxX - minX), h = Math.max(0.25, maxY - minY);
  const scale = (100 - 2 * pad) / Math.max(w, h);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const toX = x => round2(50 + (x - cx) * scale);
  const toY = y => round2(50 - (y - cy) * scale);

  // Collect drawable primitives with depth (back to front).
  const items = [];
  for (const [a, b, r] of CAPSULES) {
    const pa = proj[a], pb = proj[b];
    const z = (pa[2] + pb[2]) / 2;
    const x1 = toX(pa[0]), y1 = toY(pa[1]), x2 = toX(pb[0]), y2 = toY(pb[1]);
    const sr = Math.max(2.2, r * scale);
    const d = capsulePath(x1, y1, x2, y2, sr);
    if (d) {
      items.push({ z, svg: `<path d="${d}" fill="#fff" stroke="#000" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>` });
    } else {
      items.push({ z, svg: `<circle cx="${x1}" cy="${y1}" r="${round2(sr)}" fill="#fff" stroke="#000" stroke-width="3.2"/>` });
    }
  }
  items.push({
    z: headCenter[2] + 0.02,
    svg: `<circle cx="${toX(headCenter[0])}" cy="${toY(headCenter[1])}" r="${round2(Math.max(4.5, headRadiusM * scale))}" fill="#fff" stroke="#000" stroke-width="3.2"/>`,
  });

  items.sort((a, b) => a.z - b.z);
  const bottomY = round2(Math.min(96, 50 + ((cy - minY) * scale)));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-anchor-x="50" data-anchor-y="${bottomY}">\n${items.map(i => `  ${i.svg}`).join('\n')}\n</svg>\n`;
}

/**
 * Integrated articulated hand renderer (wooden mannequin / clean anatomical ink contour, B/W flat SVG).
 * Renders wrist + palm as one continuous silhouette and each finger as a smooth tapered envelope, painter-sorted.
 * Supports side ('right' | 'left'), fixed camera presets, and VRM finger quaternions.
 */
export function renderHandSvg(pose, viewOverride) {
  const joints = pose?.joints ?? {};
  const hasLeft = Object.keys(joints).some(b => b.startsWith('left'));
  const hasRight = Object.keys(joints).some(b => b.startsWith('right'));
  const side = pose?.hand ?? (hasLeft && !hasRight ? 'left' : 'right');
  const sgn = side === 'right' ? 1 : -1;
  const wristBone = side === 'right' ? 'rightHand' : 'leftHand';
  const wristQ = joints[wristBone] ? quatNormalize(joints[wristBone]) : ID_Q;

  const ov = typeof viewOverride === 'string' ? { preset: viewOverride } : viewOverride;
  const presetName = ov?.preset ?? pose?.view?.preset ?? 'front';
  const preset = VIEW_PRESETS[presetName] ?? VIEW_PRESETS.front;
  const az = ov?.azimuth ?? pose?.view?.azimuth ?? preset.azimuth;
  const el = ov?.elevation ?? pose?.view?.elevation ?? preset.elevation;

  // Solve local hand FK rooted at wrist = [0, 0, 0]
  const localPos = (p, rot, off) => {
    const d = quatRotateVec(rot, off);
    return [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
  };

  const fingerDefs = [
    { name: 'Little', bones: [`${side}LittleProximal`, `${side}LittleIntermediate`, `${side}LittleDistal`], tip: [0, 0.017, 0], r: [0.0085, 0.0075, 0.0065] },
    { name: 'Ring',   bones: [`${side}RingProximal`,   `${side}RingIntermediate`,   `${side}RingDistal`],   tip: [0, 0.020, 0], r: [0.0095, 0.0085, 0.007] },
    { name: 'Middle', bones: [`${side}MiddleProximal`, `${side}MiddleIntermediate`, `${side}MiddleDistal`], tip: [0, 0.022, 0], r: [0.010,  0.009,  0.0075] },
    { name: 'Index',  bones: [`${side}IndexProximal`,  `${side}IndexIntermediate`,  `${side}IndexDistal`],  tip: [0, 0.020, 0], r: [0.0098, 0.0088, 0.0072] },
    { name: 'Thumb',  bones: [`${side}ThumbMetacarpal`,`${side}ThumbProximal`,      `${side}ThumbDistal`],  tip: [sgn * 0.004, 0.022, 0.003], r: [0.0125, 0.0105, 0.0088] },
  ];

  // Solve wrist + palm outline points in 3D
  const wPos = [0, 0, 0];
  const palmPts3D = [
    [sgn * -0.026, -0.055, -0.004], // ulnar forearm
    [sgn * -0.024,  0.000, -0.004], // ulnar wrist
    [sgn * -0.036,  0.078, -0.005], // pinky base outer
    [sgn * -0.012,  0.094,  0.000], // ring/middle knuckle ridge
    [sgn *  0.034,  0.088,  0.002], // index knuckle outer
    [sgn *  0.042,  0.040,  0.010], // thumb web / thenar
    [sgn *  0.030, -0.002,  0.006], // radial wrist
    [sgn *  0.026, -0.055,  0.004], // radial forearm
  ].map(p => localPos(wPos, wristQ, p));

  const solvedFingers = fingerDefs.map(f => {
    const pts = [];
    let p = wPos, rot = wristQ;
    for (let i = 0; i < f.bones.length; i++) {
      const b = f.bones[i];
      p = localPos(p, rot, SKELETON[b].offset);
      rot = quatMul(rot, joints[b] ? quatNormalize(joints[b]) : ID_Q);
      pts.push(p);
    }
    pts.push(localPos(p, rot, f.tip));
    return { ...f, pts };
  });

  // Project everything
  const projPalm = palmPts3D.map(p => projectPoint(p, az, el));
  const projFingers = solvedFingers.map(f => ({ ...f, proj: f.pts.map(p => projectPoint(p, az, el)) }));

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const expand = (x, y, r = 0.01) => {
    if (x - r < minX) minX = x - r;
    if (x + r > maxX) maxX = x + r;
    if (y - r < minY) minY = y - r;
    if (y + r > maxY) maxY = y + r;
  };
  for (const p of projPalm) expand(p[0], p[1], 0.012);
  for (const f of projFingers) for (let i = 0; i < f.proj.length; i++) expand(f.proj[i][0], f.proj[i][1], f.r[Math.min(i, 2)]);

  const pad = 9;
  const w = Math.max(0.08, maxX - minX), h = Math.max(0.08, maxY - minY);
  const scale = (100 - 2 * pad) / Math.max(w, h);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const toX = x => round2(50 + (x - cx) * scale);
  const toY = y => round2(50 - (y - cy) * scale);

  // Build smooth closed contour path for a multi-segment finger (continuous wooden/anatomical silhouette)
  const fingerSilhouette = (pts2, radii) => {
    const leftSide = [], rightSide = [];
    for (let i = 0; i < pts2.length; i++) {
      const prev = pts2[Math.max(0, i - 1)], next = pts2[Math.min(pts2.length - 1, i + 1)];
      const dx = next[0] - prev[0], dy = next[1] - prev[1], len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const r = radii[i];
      leftSide.push([round2(pts2[i][0] + nx * r), round2(pts2[i][1] + ny * r)]);
      rightSide.push([round2(pts2[i][0] - nx * r), round2(pts2[i][1] - ny * r)]);
    }
    const tipR = round2(radii[radii.length - 1]);
    const baseR = round2(radii[0]);
    const l0 = leftSide[0], lLast = leftSide[leftSide.length - 1];
    const rLast = rightSide[rightSide.length - 1], r0 = rightSide[0];
    let d = `M${l0[0]} ${l0[1]}`;
    for (let i = 1; i < leftSide.length; i++) d += ` L${leftSide[i][0]} ${leftSide[i][1]}`;
    d += ` A${tipR} ${tipR} 0 0 0 ${rLast[0]} ${rLast[1]}`;
    for (let i = rightSide.length - 2; i >= 0; i--) d += ` L${rightSide[i][0]} ${rightSide[i][1]}`;
    d += ` A${baseR} ${baseR} 0 0 0 ${l0[0]} ${l0[1]} Z`;
    return d;
  };

  const items = [];
  const realistic = pose?.style === 'realistic';
  const outerW = realistic ? '1.35' : '2.8';
  const fingerW = realistic ? '1.25' : '2.6';
  const skinFill = realistic ? '#f4f2ee' : '#fff';

  // Palm silhouette (continuous smooth contour)
  const palmZ = projPalm.reduce((s, p) => s + p[2], 0) / projPalm.length;
  const p2 = projPalm.map(p => [toX(p[0]), toY(p[1])]);
  const palmD = `M${p2[0][0]} ${p2[0][1]} ` + p2.slice(1).map(pt => `L${pt[0]} ${pt[1]}`).join(' ') + ' Z';
  let palmSvg = `<path d="${palmD}" fill="${skinFill}" stroke="#000" stroke-width="${outerW}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (realistic) {
    // Subtle skin shading + expressive palm creases (thenar + distal palmar crease)
    const cxP = round2((p2[2][0] + p2[4][0] + p2[5][0] + p2[6][0]) / 4);
    const cyP = round2((p2[2][1] + p2[4][1] + p2[5][1] + p2[6][1]) / 4);
    palmSvg += `\n  <path d="M${p2[5][0]} ${p2[5][1]} Q${cxP} ${cyP} ${p2[6][0]} ${p2[6][1]}" fill="none" stroke="#000" stroke-width="0.65" stroke-dasharray="2.2 1.6" stroke-linecap="round" opacity="0.7"/>`;
    palmSvg += `\n  <path d="M${round2((p2[2][0] + p2[3][0]) / 2)} ${round2((p2[2][1] + p2[3][1]) / 2 + 4)} Q${cxP} ${round2(cyP - 2)} ${round2((p2[4][0] + p2[5][0]) / 2)} ${round2((p2[4][1] + p2[5][1]) / 2)}" fill="none" stroke="#000" stroke-width="0.6" stroke-dasharray="2 1.6" stroke-linecap="round" opacity="0.55"/>`;
  }
  items.push({ z: palmZ, svg: palmSvg });

  // Fingers: integrated silhouette + joint creases (+ fingernails and fine dashed lines in realistic mode)
  for (const f of projFingers) {
    const z = f.proj.reduce((s, p) => s + p[2], 0) / f.proj.length;
    const pts2 = f.proj.map(p => [toX(p[0]), toY(p[1])]);
    const radii = [f.r[0], f.r[1], f.r[2], f.r[2] * 0.82].map(r => Math.max(1.8, r * scale));
    const d = fingerSilhouette(pts2, radii);
    let inner = `<path d="${d}" fill="${skinFill}" stroke="#000" stroke-width="${fingerW}" stroke-linejoin="round" stroke-linecap="round"/>`;
    // Expressive knuckle / phalanx creases
    for (const j of [1, 2]) {
      const a = pts2[j - 1], b = pts2[j + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * radii[j] * 0.52, ny = (dx / len) * radii[j] * 0.52;
      if (realistic) {
        inner += `\n  <line x1="${round2(pts2[j][0] - nx)}" y1="${round2(pts2[j][1] - ny)}" x2="${round2(pts2[j][0] + nx)}" y2="${round2(pts2[j][1] + ny)}" stroke="#000" stroke-width="0.65" stroke-dasharray="1.8 1.3" stroke-linecap="round" opacity="0.75"/>`;
      } else {
        inner += `\n  <line x1="${round2(pts2[j][0] - nx)}" y1="${round2(pts2[j][1] - ny)}" x2="${round2(pts2[j][0] + nx)}" y2="${round2(pts2[j][1] + ny)}" stroke="#000" stroke-width="1.3" stroke-linecap="round"/>`;
      }
    }
    // Fingernail on distal phalanx in realistic mode
    if (realistic) {
      const tip = pts2[3], prev = pts2[2];
      const dx = tip[0] - prev[0], dy = tip[1] - prev[1], len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const nr = radii[3] * 0.62, nl = Math.min(len * 0.45, radii[3] * 1.15);
      const bx = tip[0] - ux * nl, by = tip[1] - uy * nl;
      const n1x = round2(bx + nx * nr), n1y = round2(by + ny * nr);
      const n2x = round2(tip[0] + nx * nr * 0.72), n2y = round2(tip[1] + ny * nr * 0.72);
      const n3x = round2(tip[0] - nx * nr * 0.72), n3y = round2(tip[1] - ny * nr * 0.72);
      const n4x = round2(bx - nx * nr), n4y = round2(by - ny * nr);
      inner += `\n  <path d="M${n1x} ${n1y} L${n2x} ${n2y} A${round2(nr * 0.8)} ${round2(nr * 0.8)} 0 0 0 ${n3x} ${n3y} L${n4x} ${n4y} Q${round2(bx)} ${round2(by)} ${n1x} ${n1y} Z" fill="#fff" stroke="#000" stroke-width="0.75" stroke-linejoin="round"/>`;
    }
    items.push({ z, svg: inner });
  }

  items.sort((a, b) => a.z - b.z);
  const bottomY = round2(Math.min(96, 50 + ((cy - minY) * scale)));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-anchor-x="50" data-anchor-y="${bottomY}">\n${items.map(i => `  ${i.svg}`).join('\n')}\n</svg>\n`;
}
