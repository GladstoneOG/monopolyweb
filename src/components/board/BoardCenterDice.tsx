// src/components/board/BoardCenterDice.tsx
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { sfx } from '../../utils/audio';
import { simulateDiceThrow } from '../../utils/physics3d';
import { DicesIcon, ZapIcon } from '../shared/GameIcons';

interface BoardCenterDiceProps {
  rollId: string | null;
  die1: number;
  die2: number;
  activePlayerColor: string;
  activePlayerName: string;
  onAnimationChange: (isRolling: boolean) => void;
}

const CANVAS_WIDTH = 360;
const CANVAS_HEIGHT = 320;

const PIP_COORDS: Record<number, Array<[number, number]>> = {
  1: [[0.5, 0.5]],
  2: [
    [0.27, 0.27],
    [0.73, 0.73],
  ],
  3: [
    [0.27, 0.27],
    [0.5, 0.5],
    [0.73, 0.73],
  ],
  4: [
    [0.27, 0.27],
    [0.73, 0.27],
    [0.27, 0.73],
    [0.73, 0.73],
  ],
  5: [
    [0.27, 0.27],
    [0.73, 0.27],
    [0.5, 0.5],
    [0.27, 0.73],
    [0.73, 0.73],
  ],
  6: [
    [0.27, 0.25],
    [0.27, 0.5],
    [0.27, 0.75],
    [0.73, 0.25],
    [0.73, 0.5],
    [0.73, 0.75],
  ],
};

function createRoundedDieGeometry(size = 1.08, radius = 0.11, segments = 8): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(size, size, size, segments, segments, segments);
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const half = size * 0.5;
  const inner = half - radius;
  const v = new THREE.Vector3();
  const c = new THREE.Vector3();
  const d = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    c.set(
      THREE.MathUtils.clamp(v.x, -inner, inner),
      THREE.MathUtils.clamp(v.y, -inner, inner),
      THREE.MathUtils.clamp(v.z, -inner, inner)
    );
    d.subVectors(v, c);
    if (d.lengthSq() > 1e-8) {
      d.normalize();
      pos.setXYZ(i, c.x + d.x * radius, c.y + d.y * radius, c.z + d.z * radius);
      norm.setXYZ(i, d.x, d.y, d.z);
    }
  }
  pos.needsUpdate = true;
  norm.needsUpdate = true;
  return geo;
}

function createDieFaceTexture(value: number, accentColor: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Glossy ivory surface gradient
    const bgGrad = ctx.createRadialGradient(size * 0.34, size * 0.3, 18, size * 0.5, size * 0.5, size * 0.72);
    bgGrad.addColorStop(0, '#ffffff');
    bgGrad.addColorStop(0.68, '#f8fafc');
    bgGrad.addColorStop(1, '#dbe4ee');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle beveled outer edge shading
    const edgeGrad = ctx.createLinearGradient(0, 0, size, size);
    edgeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
    edgeGrad.addColorStop(0.5, 'rgba(148, 163, 184, 0.08)');
    edgeGrad.addColorStop(1, 'rgba(51, 65, 85, 0.22)');
    ctx.strokeStyle = edgeGrad;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, size - 14, size - 14);

    // Subtle active-player accent ring
    ctx.save();
    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = 0.24;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(22, 22, size - 44, size - 44, 28);
    ctx.stroke();
    ctx.restore();

    // Recessed pips
    const pips = PIP_COORDS[value] ?? PIP_COORDS[1];
    const pipRadius = value === 1 ? 30 : 21;
    for (const [px, py] of pips) {
      const cx = px * size;
      const cy = py * size;

      // Bottom highlight rim for recessed depth
      ctx.beginPath();
      ctx.arc(cx, cy + 2.5, pipRadius + 1.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();

      // Pip body
      const pipGrad = ctx.createRadialGradient(
        cx - pipRadius * 0.22,
        cy - pipRadius * 0.22,
        pipRadius * 0.12,
        cx,
        cy,
        pipRadius
      );
      if (value === 1) {
        pipGrad.addColorStop(0, '#ef4444');
        pipGrad.addColorStop(0.65, '#dc2626');
        pipGrad.addColorStop(1, '#7f1d1d');
      } else {
        pipGrad.addColorStop(0, '#334155');
        pipGrad.addColorStop(0.7, '#0f172a');
        pipGrad.addColorStop(1, '#020617');
      }

      ctx.beginPath();
      ctx.arc(cx, cy, pipRadius, 0, Math.PI * 2);
      ctx.fillStyle = pipGrad;
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Non-blocking 3D Three.js + cannon-es onboard dice stage rendered directly inside the board center.
 * Preserves exact rollId guard and 2150ms timing lifecycle.
 */
export const BoardCenterDice: React.FC<BoardCenterDiceProps> = React.memo(
  ({ rollId, die1, die2, activePlayerColor, activePlayerName, onAnimationChange }) => {
    const [visible, setVisible] = useState(false);
    const [settled, setSettled] = useState(false);
    const [activeRoll, setActiveRoll] = useState<{
      id: string;
      d1: number;
      d2: number;
      accent: string;
    } | null>(null);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const lastPlayedRollIdRef = useRef<string | null>(null);
    const onAnimRef = useRef(onAnimationChange);
    onAnimRef.current = onAnimationChange;

    const latestPropsRef = useRef<{ d1: number; d2: number; color: string }>({
      d1: die1,
      d2: die2,
      color: activePlayerColor,
    });
    latestPropsRef.current = { d1: die1, d2: die2, color: activePlayerColor };

    useEffect(() => {
      if (!rollId) {
        lastPlayedRollIdRef.current = null;
        setVisible(false);
        setSettled(false);
        onAnimRef.current(false);
        return;
      }

      if (rollId === lastPlayedRollIdRef.current) return;
      lastPlayedRollIdRef.current = rollId;

      const { d1, d2, color } = latestPropsRef.current;
      const sim = simulateDiceThrow(rollId, d1, d2);
      const impactMs = Math.max(320, Math.min(1020, Math.round((sim.firstImpactFrame / 60) * 1000)));
      const settleMs = Math.max(1150, Math.round((sim.settleFrame / 60) * 1000));

      setActiveRoll({ id: rollId, d1, d2, accent: color });
      setVisible(true);
      setSettled(false);
      onAnimRef.current(true);
      sfx.playDiceRoll();

      const bounceTimer = setTimeout(() => {
        sfx.playDiceLand();
      }, impactMs);

      const settleTimer = setTimeout(() => {
        setSettled(true);
        sfx.playTick();
      }, settleMs);

      const closeTimer = setTimeout(() => {
        setVisible(false);
        onAnimRef.current(false);
      }, 2150);

      return () => {
        clearTimeout(bounceTimer);
        clearTimeout(settleTimer);
        clearTimeout(closeTimer);
        onAnimRef.current(false);
      };
    }, [rollId]);

    useEffect(() => {
      if (!visible || !activeRoll || !canvasRef.current) return;

      const canvas = canvasRef.current;
      let renderer: THREE.WebGLRenderer | null = null;
      let rafId = 0;

      const disposables: Array<{ dispose: () => void }> = [];

      try {
        const sim = simulateDiceThrow(activeRoll.id, activeRoll.d1, activeRoll.d2);

        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(CANVAS_WIDTH, CANVAS_HEIGHT, false);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, CANVAS_WIDTH / CANVAS_HEIGHT, 0.1, 50);
        camera.position.set(0, 9.5, 8.8);
        camera.lookAt(0, 0.15, 0);

        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 1.08);
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.85);
        keyLight.position.set(4.5, 11, 5.5);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.left = -4.5;
        keyLight.shadow.camera.right = 4.5;
        keyLight.shadow.camera.top = 4.5;
        keyLight.shadow.camera.bottom = -4.5;
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 25;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.radius = 3;
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.55);
        rimLight.position.set(-5, 6, -4);
        scene.add(rimLight);

        // Shadow catcher plane at y = 0
        const floorGeo = new THREE.PlaneGeometry(14, 14);
        const floorMat = new THREE.ShadowMaterial({ opacity: 0.36 });
        disposables.push(floorGeo, floorMat);
        const floorMesh = new THREE.Mesh(floorGeo, floorMat);
        floorMesh.rotation.x = -Math.PI / 2;
        floorMesh.position.y = 0;
        floorMesh.receiveShadow = true;
        scene.add(floorMesh);

        // BoxGeometry material order: 0:+X(3), 1:-X(4), 2:+Y(1), 3:-Y(6), 4:+Z(2), 5:-Z(5)
        const faceOrder = [3, 4, 1, 6, 2, 5];
        const materials = faceOrder.map((val) => {
          const tex = createDieFaceTexture(val, activeRoll.accent);
          const mat = new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.24,
            metalness: 0.06,
          });
          disposables.push(tex, mat);
          return mat;
        });

        const dieGeo = createRoundedDieGeometry(1.08, 0.11, 8);
        disposables.push(dieGeo);

        const dieMesh1 = new THREE.Mesh(dieGeo, materials);
        dieMesh1.castShadow = true;
        scene.add(dieMesh1);

        const dieMesh2 = new THREE.Mesh(dieGeo, materials);
        dieMesh2.castShadow = true;
        scene.add(dieMesh2);

        let startTime: number | null = null;
        const totalFrames = sim.die1Frames.length;

        const applyFrame = (frameIdx: number) => {
          const f1 = sim.die1Frames[frameIdx];
          if (f1) {
            dieMesh1.position.set(f1.pos[0], f1.pos[1], f1.pos[2]);
            dieMesh1.quaternion.set(f1.quat[0], f1.quat[1], f1.quat[2], f1.quat[3]);
          }

          const f2 = sim.die2Frames[frameIdx];
          if (f2) {
            dieMesh2.position.set(f2.pos[0], f2.pos[1], f2.pos[2]);
            dieMesh2.quaternion.set(f2.quat[0], f2.quat[1], f2.quat[2], f2.quat[3]);
          }
        };

        // Render initial frame synchronously so the dice appear immediately on mount
        applyFrame(0);
        renderer.render(scene, camera);

        const renderFrame = (now: number) => {
          if (startTime === null) startTime = now;
          const elapsedSec = Math.max(0, (now - startTime) / 1000);
          const frameIdx = Math.max(0, Math.min(totalFrames - 1, Math.floor(elapsedSec * 60)));

          applyFrame(frameIdx);
          renderer?.render(scene, camera);

          if (frameIdx < totalFrames - 1) {
            rafId = requestAnimationFrame(renderFrame);
          }
        };

        rafId = requestAnimationFrame(renderFrame);
      } catch {
        // Fallback gracefully if WebGL context is unavailable
      }

      return () => {
        if (rafId) cancelAnimationFrame(rafId);
        for (const item of disposables) {
          item.dispose();
        }
        renderer?.dispose();
      };
    }, [visible, activeRoll]);

    if (!visible || !activeRoll) return null;

    const sum = activeRoll.d1 + activeRoll.d2;
    const isDoubles = activeRoll.d1 === activeRoll.d2;

    return (
      <>
        <div
          className="board-center-dice-stage"
          style={{
            ['--die-accent' as string]: activePlayerColor,
            pointerEvents: 'none',
          }}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="board-dice-webgl-canvas"
            style={{
              width: CANVAS_WIDTH,
              height: CANVAS_HEIGHT,
              top: '58%',
              left: '54%',
              transform:
                'translate(-50%, -50%) translateZ(0px) rotateZ(-45deg) rotateX(-42deg) translateZ(170px) scale(0.887)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {typeof document !== 'undefined' &&
          createPortal(
            <div
              className={`hud-dice-roll-pill ${settled ? 'settled' : 'rolling'} ${
                isDoubles ? 'doubles' : ''
              }`}
              style={{
                ['--die-accent' as string]: activePlayerColor,
                position: 'fixed',
                top: 94,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 640,
                pointerEvents: 'none',
              }}
            >
              <span className="hud-dice-player">
                <span
                  className="hud-dice-player-dot"
                  style={{ background: activePlayerColor }}
                />
                {activePlayerName}
              </span>
              {settled ? (
                <span className="hud-dice-result">
                  <DicesIcon size={16} />
                  <span className="hud-dice-sum">{sum}</span>
                  {isDoubles && (
                    <span className="hud-dice-doubles">
                      <ZapIcon size={13} /> DOUBLES
                    </span>
                  )}
                </span>
              ) : (
                <span className="hud-dice-rolling-label">
                  <DicesIcon size={16} /> Rolling...
                </span>
              )}
            </div>,
            document.body
          )}
      </>
    );
  }
);
