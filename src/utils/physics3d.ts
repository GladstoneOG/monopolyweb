// src/utils/physics3d.ts
import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export interface RigidBodyFrame {
  pos: [number, number, number];
  quat: [number, number, number, number];
}

export interface DiceThrowSimulation {
  die1Frames: RigidBodyFrame[];
  die2Frames: RigidBodyFrame[];
  firstImpactFrame: number;
  settleFrame: number;
}

export interface CoinFlipSimulation {
  frames: RigidBodyFrame[];
  firstBounceFrame: number;
  settleFrame: number;
}

/**
 * Local face normals matching Three.js BoxGeometry material indices:
 * 0:+X -> 3, 1:-X -> 4, 2:+Y -> 1, 3:-Y -> 6, 4:+Z -> 2, 5:-Z -> 5
 */
export const LOCAL_FACE_NORMALS: Readonly<Record<number, THREE.Vector3>> = {
  1: new THREE.Vector3(0, 1, 0),
  2: new THREE.Vector3(0, 0, 1),
  3: new THREE.Vector3(1, 0, 0),
  4: new THREE.Vector3(-1, 0, 0),
  5: new THREE.Vector3(0, 0, -1),
  6: new THREE.Vector3(0, -1, 0),
};

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const DIE_HALF_EXTENT = 0.54;
const COIN_HALF_HEIGHT = 0.08;

/**
 * Precompute all 24 proper rotation quaternions (det = +1) of the cube symmetry group O.
 */
function buildCubeGroupRotations(): THREE.Quaternion[] {
  const axes = [
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(-1, 0, 0),
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(0, -1, 0),
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(0, 0, -1),
  ];

  const rotations: THREE.Quaternion[] = [];
  const zAxis = new THREE.Vector3();
  const mat = new THREE.Matrix4();

  for (const xAxis of axes) {
    for (const yAxis of axes) {
      if (Math.abs(xAxis.dot(yAxis)) > 0.01) continue;
      zAxis.crossVectors(xAxis, yAxis);
      mat.makeBasis(xAxis, yAxis, zAxis);
      rotations.push(new THREE.Quaternion().setFromRotationMatrix(mat).normalize());
    }
  }
  return rotations;
}

const CUBE_ROTATIONS_24 = buildCubeGroupRotations();

function hashSeed(seedStr: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createPrng(seedStr: string): () => number {
  let state = hashSeed(seedStr) || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randRange(rng: () => number, min: number, max: number): number {
  return min + (max - min) * rng();
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Finds the nearest flat resting orientation (keeping current yaw around world Y)
 * where one of the 6 local cube axes points straight up (0, 1, 0).
 */
function computeNearestFlatQuaternion(q: THREE.Quaternion): THREE.Quaternion {
  const localAxes = [
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(-1, 0, 0),
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(0, -1, 0),
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(0, 0, -1),
  ];

  let bestWorldNormal = new THREE.Vector3(0, 1, 0);
  let bestDot = -Infinity;

  for (const axis of localAxes) {
    const worldNormal = axis.clone().applyQuaternion(q);
    if (worldNormal.y > bestDot) {
      bestDot = worldNormal.y;
      bestWorldNormal = worldNormal;
    }
  }

  bestWorldNormal.normalize();
  const align = new THREE.Quaternion();
  if (bestWorldNormal.dot(WORLD_UP) < -0.9999) {
    align.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);
  } else {
    align.setFromUnitVectors(bestWorldNormal, WORLD_UP);
  }

  return align.multiply(q).normalize();
}

/**
 * Finds a proper cube rotation R among the 24 group elements so that
 * (qEnd * R) * LOCAL_FACE_NORMALS[targetValue] === (0, 1, 0).
 */
function findRemapRotation(qEnd: THREE.Quaternion, targetValue: number): THREE.Quaternion {
  const localNormal = LOCAL_FACE_NORMALS[targetValue] ?? LOCAL_FACE_NORMALS[1];
  const candidate = new THREE.Quaternion();
  const transformed = new THREE.Vector3();

  let bestRot = CUBE_ROTATIONS_24[0];
  let bestDot = -Infinity;

  for (const r of CUBE_ROTATIONS_24) {
    candidate.copy(qEnd).multiply(r);
    transformed.copy(localNormal).applyQuaternion(candidate);
    if (transformed.y > bestDot) {
      bestDot = transformed.y;
      bestRot = r;
    }
  }
  return bestRot.clone();
}

export function simulateDiceThrow(
  seedStr: string,
  targetDie1: number,
  targetDie2: number
): DiceThrowSimulation {
  const rng = createPrng(seedStr);
  const world = new CANNON.World();
  world.gravity.set(0, -42, 0);
  world.broadphase = new CANNON.SAPBroadphase(world);
  world.allowSleep = false;

  const groundMat = new CANNON.Material('ground');
  const wallMat = new CANNON.Material('wall');
  const diceMat = new CANNON.Material('dice');

  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, groundMat, {
      restitution: 0.42,
      friction: 0.38,
    })
  );
  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, wallMat, {
      restitution: 0.55,
      friction: 0.14,
    })
  );
  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, diceMat, {
      restitution: 0.48,
      friction: 0.32,
    })
  );

  // Ground plane at y = 0
  const groundBody = new CANNON.Body({ mass: 0, material: groundMat });
  groundBody.addShape(new CANNON.Plane());
  groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  world.addBody(groundBody);

  // 4 invisible vertical containment walls at x = ±2.6, z = ±2.6
  const wallSpecs: Array<{ pos: [number, number, number]; euler: [number, number, number] }> = [
    { pos: [2.6, 0, 0], euler: [0, -Math.PI / 2, 0] },
    { pos: [-2.6, 0, 0], euler: [0, Math.PI / 2, 0] },
    { pos: [0, 0, 2.6], euler: [0, Math.PI, 0] },
    { pos: [0, 0, -2.6], euler: [0, 0, 0] },
  ];
  for (const spec of wallSpecs) {
    const wall = new CANNON.Body({ mass: 0, material: wallMat });
    wall.addShape(new CANNON.Plane());
    wall.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    wall.quaternion.setFromEuler(spec.euler[0], spec.euler[1], spec.euler[2]);
    world.addBody(wall);
  }

  const createDieBody = (
    pos: [number, number, number],
    vel: [number, number, number],
    angVel: [number, number, number]
  ): CANNON.Body => {
    const body = new CANNON.Body({
      mass: 1,
      material: diceMat,
      linearDamping: 0.18,
      angularDamping: 0.18,
    });
    body.addShape(new CANNON.Box(new CANNON.Vec3(DIE_HALF_EXTENT, DIE_HALF_EXTENT, DIE_HALF_EXTENT)));
    body.position.set(pos[0], pos[1], pos[2]);
    body.velocity.set(vel[0], vel[1], vel[2]);
    body.angularVelocity.set(angVel[0], angVel[1], angVel[2]);
    body.quaternion.setFromEuler(
      randRange(rng, 0, Math.PI * 2),
      randRange(rng, 0, Math.PI * 2),
      randRange(rng, 0, Math.PI * 2)
    );
    world.addBody(body);
    return body;
  };

  const randSpin = () => (rng() < 0.5 ? -1 : 1) * randRange(rng, 11, 19);

  const die1 = createDieBody(
    [-1.85 + randRange(rng, -0.15, 0.15), 3.2 + randRange(rng, -0.15, 0.2), 1.35 + randRange(rng, -0.2, 0.2)],
    [randRange(rng, 3.2, 5.2), randRange(rng, 1.5, 3.5), randRange(rng, -3.6, -1.8)],
    [randSpin(), randSpin(), randSpin()]
  );

  const die2 = createDieBody(
    [-0.95 + randRange(rng, -0.15, 0.2), 3.6 + randRange(rng, -0.15, 0.2), 2.05 + randRange(rng, -0.15, 0.15)],
    [randRange(rng, 2.0, 4.2), randRange(rng, 1.6, 3.5), randRange(rng, -4.8, -2.8)],
    [randSpin(), randSpin(), randSpin()]
  );

  const totalFrames = 90;
  const settleFrame = 75;
  let firstImpactFrame = 30;
  let impactFound = false;

  const rawPos1: THREE.Vector3[] = [];
  const rawQuat1: THREE.Quaternion[] = [];
  const rawPos2: THREE.Vector3[] = [];
  const rawQuat2: THREE.Quaternion[] = [];

  for (let f = 0; f < totalFrames; f++) {
    if (f >= 60) {
      const t = (f - 59) / 30;
      const damp = 0.18 + t * 0.72;
      die1.linearDamping = damp;
      die1.angularDamping = damp;
      die2.linearDamping = damp;
      die2.angularDamping = damp;
    }

    world.step(1 / 60);

    if (!impactFound && (die1.position.y <= 0.68 || die2.position.y <= 0.68)) {
      firstImpactFrame = f;
      impactFound = true;
    }

    rawPos1.push(
      new THREE.Vector3(die1.position.x, Math.max(DIE_HALF_EXTENT, die1.position.y), die1.position.z)
    );
    rawQuat1.push(
      new THREE.Quaternion(die1.quaternion.x, die1.quaternion.y, die1.quaternion.z, die1.quaternion.w).normalize()
    );

    rawPos2.push(
      new THREE.Vector3(die2.position.x, Math.max(DIE_HALF_EXTENT, die2.position.y), die2.position.z)
    );
    rawQuat2.push(
      new THREE.Quaternion(die2.quaternion.x, die2.quaternion.y, die2.quaternion.z, die2.quaternion.w).normalize()
    );
  }

  // Smoothly settle frames 60..75 onto exact flat resting orientation at y = 0.54
  const settleTrack = (positions: THREE.Vector3[], quats: THREE.Quaternion[]) => {
    const qFlat = computeNearestFlatQuaternion(quats[60]);
    const restX = positions[settleFrame].x;
    const restZ = positions[settleFrame].z;

    for (let f = 60; f < totalFrames; f++) {
      const alpha = smoothstep(60, settleFrame, f);
      positions[f].x = THREE.MathUtils.lerp(positions[f].x, restX, alpha);
      positions[f].z = THREE.MathUtils.lerp(positions[f].z, restZ, alpha);
      positions[f].y = THREE.MathUtils.lerp(positions[f].y, DIE_HALF_EXTENT, alpha);
      quats[f].slerp(qFlat, alpha).normalize();
    }
    return qFlat;
  };

  const qEnd1 = settleTrack(rawPos1, rawQuat1);
  const qEnd2 = settleTrack(rawPos2, rawQuat2);

  // Remap body faces with the 24-rotation cube symmetry group so target faces land straight up (+Y)
  const remap1 = findRemapRotation(qEnd1, targetDie1);
  const remap2 = findRemapRotation(qEnd2, targetDie2);

  const die1Frames: RigidBodyFrame[] = rawPos1.map((p, i) => {
    const q = rawQuat1[i].clone().multiply(remap1).normalize();
    return {
      pos: [p.x, p.y, p.z],
      quat: [q.x, q.y, q.z, q.w],
    };
  });

  const die2Frames: RigidBodyFrame[] = rawPos2.map((p, i) => {
    const q = rawQuat2[i].clone().multiply(remap2).normalize();
    return {
      pos: [p.x, p.y, p.z],
      quat: [q.x, q.y, q.z, q.w],
    };
  });

  return {
    die1Frames,
    die2Frames,
    firstImpactFrame,
    settleFrame,
  };
}

export function simulateCoinFlip(
  seedStr: string,
  result: 'win' | 'lose'
): CoinFlipSimulation {
  const rng = createPrng(seedStr);
  const world = new CANNON.World();
  world.gravity.set(0, -34, 0);

  const groundMat = new CANNON.Material('coinGround');
  const coinMat = new CANNON.Material('coin');
  world.addContactMaterial(
    new CANNON.ContactMaterial(coinMat, groundMat, {
      restitution: 0.38,
      friction: 0.5,
    })
  );

  const groundBody = new CANNON.Body({ mass: 0, material: groundMat });
  groundBody.addShape(new CANNON.Plane());
  groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  world.addBody(groundBody);

  const coinBody = new CANNON.Body({
    mass: 1,
    material: coinMat,
    linearDamping: 0,
    angularDamping: 0,
  });
  coinBody.addShape(new CANNON.Cylinder(1.12, 1.12, COIN_HALF_HEIGHT * 2, 24));
  coinBody.position.set(0, 0.35, 0);
  coinBody.velocity.set(
    randRange(rng, -0.14, 0.14),
    13.8,
    randRange(rng, -0.14, 0.14)
  );
  coinBody.angularVelocity.set(26, randRange(rng, -0.8, 0.8), 3.2);
  world.addBody(coinBody);

  const totalFrames = 96;
  const settleFrame = 88;
  let firstBounceFrame = 48;
  let bounced = false;

  const rawPos: THREE.Vector3[] = [];
  const rawQuat: THREE.Quaternion[] = [];

  for (let f = 0; f < totalFrames; f++) {
    if (f > 10 && coinBody.position.y <= 0.18) {
      if (!bounced) {
        firstBounceFrame = f;
        bounced = true;
      }
      coinBody.linearDamping = 0.55;
      coinBody.angularDamping = 0.72;
    } else if (coinBody.position.y > 0.28 && !bounced) {
      // Constant angular velocity while airborne (natural free-fall physics)
      coinBody.linearDamping = 0;
      coinBody.angularDamping = 0;
    }

    world.step(1 / 60);

    rawPos.push(
      new THREE.Vector3(
        THREE.MathUtils.clamp(coinBody.position.x, -0.45, 0.45),
        Math.max(COIN_HALF_HEIGHT, coinBody.position.y),
        THREE.MathUtils.clamp(coinBody.position.z, -0.45, 0.45)
      )
    );
    rawQuat.push(
      new THREE.Quaternion(
        coinBody.quaternion.x,
        coinBody.quaternion.y,
        coinBody.quaternion.z,
        coinBody.quaternion.w
      ).normalize()
    );
  }

  // Determine nearest flat orientation (+Y up or -Y up) from late bounce frame
  const sampleQuat = rawQuat[Math.min(76, totalFrames - 1)];
  const topNormal = new THREE.Vector3(0, 1, 0).applyQuaternion(sampleQuat);
  const landedWin = topNormal.y >= 0;

  const alignFlat = new THREE.Quaternion().setFromUnitVectors(
    topNormal.clone().normalize(),
    landedWin ? WORLD_UP : new THREE.Vector3(0, -1, 0)
  );
  const qFlat = alignFlat.multiply(sampleQuat).normalize();
  const restX = rawPos[Math.min(76, totalFrames - 1)].x * 0.4;
  const restZ = rawPos[Math.min(76, totalFrames - 1)].z * 0.4;

  for (let f = 74; f < totalFrames; f++) {
    const alpha = smoothstep(74, settleFrame, f);
    rawPos[f].x = THREE.MathUtils.lerp(rawPos[f].x, restX, alpha);
    rawPos[f].z = THREE.MathUtils.lerp(rawPos[f].z, restZ, alpha);
    rawPos[f].y = THREE.MathUtils.lerp(rawPos[f].y, COIN_HALF_HEIGHT, alpha);
    rawQuat[f].slerp(qFlat, alpha).normalize();
  }

  // Flip 180 deg around local X on every frame if landed face doesn't match server result
  const wantsWin = result === 'win';
  const needsFlip = landedWin !== wantsWin;
  const flipX180 = new THREE.Quaternion(1, 0, 0, 0);

  const frames: RigidBodyFrame[] = rawPos.map((p, i) => {
    const q = needsFlip ? rawQuat[i].clone().multiply(flipX180).normalize() : rawQuat[i];
    return {
      pos: [p.x, p.y, p.z],
      quat: [q.x, q.y, q.z, q.w],
    };
  });

  return {
    frames,
    firstBounceFrame,
    settleFrame,
  };
}
