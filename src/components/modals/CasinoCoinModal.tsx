// src/components/modals/CasinoCoinModal.tsx
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { CasinoState, MonopolyActionType, PlayerState } from '../../engine/types';
import { sfx } from '../../utils/audio';
import { simulateCoinFlip } from '../../utils/physics3d';
import {
  ArrowRightIcon,
  CasinoChipIcon,
  CoinsIcon,
  DicesIcon,
  SkullIcon,
  TrophyIcon,
} from '../shared/GameIcons';

interface CasinoCoinModalProps {
  casinoState: CasinoState | null;
  players: readonly PlayerState[];
  myPlayerId: string;
  isAnimatingBoard: boolean;
  onAction: (action: MonopolyActionType) => void;
}

const CASINO_LADDER = [
  { round: 1, label: 'R1', prize: '$200' },
  { round: 2, label: 'R2', prize: '$400' },
  { round: 3, label: 'R3', prize: '$800' },
] as const;

const SPARKLE_INDICES = [0, 1, 2, 3, 4, 5, 6, 7] as const;
const COIN_CANVAS_W = 260;
const COIN_CANVAS_H = 190;

function createCoinWinTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    // Radial minted gold plate
    const bg = ctx.createRadialGradient(cx * 0.72, cy * 0.65, 24, cx, cy, size * 0.5);
    bg.addColorStop(0, '#fef9c3');
    bg.addColorStop(0.45, '#facc15');
    bg.addColorStop(0.84, '#d97706');
    bg.addColorStop(1, '#92400e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Outer milled rim & dashed inner ring
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.37, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Rim stars
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const sx = cx + Math.cos(a) * (size * 0.405);
      const sy = cy + Math.sin(a) * (size * 0.405);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Royal geometric crown vector
    const crownGrad = ctx.createLinearGradient(cx, cy - 110, cx, cy + 15);
    crownGrad.addColorStop(0, '#ffffff');
    crownGrad.addColorStop(0.5, '#fef08a');
    crownGrad.addColorStop(1, '#b45309');

    ctx.beginPath();
    ctx.moveTo(cx - 86, cy + 16);
    ctx.lineTo(cx - 102, cy - 72);
    ctx.lineTo(cx - 42, cy - 32);
    ctx.lineTo(cx, cy - 98);
    ctx.lineTo(cx + 42, cy - 32);
    ctx.lineTo(cx + 102, cy - 72);
    ctx.lineTo(cx + 86, cy + 16);
    ctx.closePath();
    ctx.fillStyle = crownGrad;
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#78350f';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Crown base bar & ruby jewel
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(cx - 84, cy + 20, 168, 22, 8);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy - 20, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#ef4444';
    ctx.fill();

    // WIN text
    ctx.fillStyle = '#1e1b4b';
    ctx.font = '900 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('WIN', cx, cy + 88);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createCoinLoseTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    // Obsidian & crimson bronze finish
    const bg = ctx.createRadialGradient(cx * 0.72, cy * 0.65, 24, cx, cy, size * 0.5);
    bg.addColorStop(0, '#475569');
    bg.addColorStop(0.5, '#1e293b');
    bg.addColorStop(0.88, '#0f172a');
    bg.addColorStop(1, '#020617');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.37, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Sharp Skull / Spade crest
    ctx.beginPath();
    ctx.moveTo(cx, cy - 102);
    ctx.bezierCurveTo(cx - 56, cy - 52, cx - 96, cy - 16, cx - 96, cy + 16);
    ctx.bezierCurveTo(cx - 96, cy + 44, cx - 72, cy + 62, cx - 44, cy + 62);
    ctx.bezierCurveTo(cx - 26, cy + 62, cx - 14, cy + 52, cx - 8, cy + 42);
    ctx.lineTo(cx - 22, cy + 84);
    ctx.lineTo(cx + 22, cy + 84);
    ctx.lineTo(cx + 8, cy + 42);
    ctx.bezierCurveTo(cx + 14, cy + 52, cx + 26, cy + 62, cx + 44, cy + 62);
    ctx.bezierCurveTo(cx + 72, cy + 62, cx + 96, cy + 44, cx + 96, cy + 16);
    ctx.bezierCurveTo(cx + 96, cy - 16, cx + 56, cy - 52, cx, cy - 102);
    ctx.closePath();
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#94a3b8';
    ctx.stroke();

    // Glowing crimson eyes
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.arc(cx - 32, cy - 2, 14, 0, Math.PI * 2);
    ctx.arc(cx + 32, cy - 2, 14, 0, Math.PI * 2);
    ctx.fill();

    // LOSE text
    ctx.fillStyle = '#f87171';
    ctx.font = '900 58px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LOSE', cx, cy + 124);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createCoinRimTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 32;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 0, width, height);
    for (let x = 0; x < width; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? '#fde047' : '#92400e';
      ctx.fillRect(x, 0, 4, height);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

export const CasinoCoinModal: React.FC<CasinoCoinModalProps> = React.memo(
  ({ casinoState, players, myPlayerId, isAnimatingBoard, onAction }) => {
    const prevStatusRef = useRef<string | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
      if (!casinoState) {
        prevStatusRef.current = null;
        return;
      }
      const statusKey = `${casinoState.round}_${casinoState.status}`;
      if (statusKey !== prevStatusRef.current) {
        if (casinoState.status === 'flipping') sfx.playCoinFlip();
        else if (casinoState.status === 'won' || casinoState.status === 'jackpot') sfx.playJackpot();
        else if (casinoState.status === 'lost') sfx.playBankruptcy();
        prevStatusRef.current = statusKey;
      }
    }, [casinoState]);

    const status = casinoState?.status ?? null;
    const round = casinoState?.round ?? 1;
    const result = casinoState?.result ?? 'win';
    const playerId = casinoState?.playerId ?? '';

    useEffect(() => {
      if (isAnimatingBoard || !status || !canvasRef.current) return;

      const canvas = canvasRef.current;
      let renderer: THREE.WebGLRenderer | null = null;
      let rafId = 0;
      const disposables: Array<{ dispose: () => void }> = [];

      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(COIN_CANVAS_W, COIN_CANVAS_H, false);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, COIN_CANVAS_W / COIN_CANVAS_H, 0.1, 50);
        camera.position.set(0, 5.2, 6.4);
        camera.lookAt(0, 0.9, 0);

        scene.add(new THREE.HemisphereLight(0xfef9c3, 0x1e1b4b, 1.1));

        const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
        keyLight.position.set(3.2, 8.5, 4.2);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.left = -3.2;
        keyLight.shadow.camera.right = 3.2;
        keyLight.shadow.camera.top = 3.2;
        keyLight.shadow.camera.bottom = -3.2;
        keyLight.shadow.bias = -0.0005;
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xfde047, 1.15);
        rimLight.position.set(-4.5, 4.0, -3.5);
        scene.add(rimLight);

        const floorGeo = new THREE.PlaneGeometry(10, 10);
        const floorMat = new THREE.ShadowMaterial({ opacity: 0.44 });
        disposables.push(floorGeo, floorMat);
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0;
        floor.receiveShadow = true;
        scene.add(floor);

        const rimTex = createCoinRimTexture();
        const winTex = createCoinWinTexture();
        const loseTex = createCoinLoseTexture();

        const rimMat = new THREE.MeshStandardMaterial({
          map: rimTex,
          metalness: 0.78,
          roughness: 0.24,
        });
        const winTopMat = new THREE.MeshStandardMaterial({
          map: winTex,
          metalness: 0.64,
          roughness: 0.22,
        });
        const loseBottomMat = new THREE.MeshStandardMaterial({
          map: loseTex,
          metalness: 0.45,
          roughness: 0.34,
        });

        // CylinderGeometry material order: 0 = side wall, 1 = top cap (+Y), 2 = bottom cap (-Y)
        const coinGeo = new THREE.CylinderGeometry(1.15, 1.15, 0.16, 48);
        disposables.push(rimTex, winTex, loseTex, rimMat, winTopMat, loseBottomMat, coinGeo);

        const coinMesh = new THREE.Mesh(coinGeo, [rimMat, winTopMat, loseBottomMat]);
        coinMesh.castShadow = true;
        scene.add(coinMesh);

        let startTime: number | null = null;

        if (status === 'flipping') {
          const sim = simulateCoinFlip(`casino_${playerId}_r${round}_${result}`, result);
          const totalFrames = sim.frames.length;

          const f0 = sim.frames[0];
          if (f0) {
            coinMesh.position.set(f0.pos[0], f0.pos[1], f0.pos[2]);
            coinMesh.quaternion.set(f0.quat[0], f0.quat[1], f0.quat[2], f0.quat[3]);
            renderer.render(scene, camera);
          }

          const animateFlip = (now: number) => {
            if (startTime === null) startTime = now;
            const elapsedSec = Math.max(0, (now - startTime) / 1000);
            const frameIdx = Math.max(0, Math.min(totalFrames - 1, Math.floor(elapsedSec * 60)));
            const frame = sim.frames[frameIdx];
            if (frame) {
              coinMesh.position.set(frame.pos[0], frame.pos[1], frame.pos[2]);
              coinMesh.quaternion.set(frame.quat[0], frame.quat[1], frame.quat[2], frame.quat[3]);
            }
            renderer?.render(scene, camera);

            if (frameIdx < totalFrames - 1) {
              rafId = requestAnimationFrame(animateFlip);
            }
          };
          rafId = requestAnimationFrame(animateFlip);
        } else if (status === 'pending_flip') {
          const animateIdle = (now: number) => {
            if (startTime === null) startTime = now;
            const t = Math.max(0, (now - startTime) / 1000);
            coinMesh.position.set(0, 0.72 + Math.sin(t * 2.2) * 0.08, 0);
            coinMesh.rotation.set(0.45 + Math.sin(t * 1.4) * 0.16, t * 0.9, Math.cos(t * 1.1) * 0.12);
            renderer?.render(scene, camera);
            rafId = requestAnimationFrame(animateIdle);
          };
          rafId = requestAnimationFrame(animateIdle);
        } else {
          // Settled state: won, jackpot, or lost
          coinMesh.position.set(0, 0.08, 0);
          coinMesh.rotation.set(status === 'lost' ? Math.PI : 0, 0, 0);
          renderer.render(scene, camera);
        }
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
    }, [isAnimatingBoard, status, round, result, playerId]);

    if (isAnimatingBoard || !casinoState) return null;

    const flippingPlayer = players.find((p) => p.id === casinoState.playerId);
    const isMe = casinoState.playerId === myPlayerId;
    const isPending = casinoState.status === 'pending_flip';
    const isFlipping = casinoState.status === 'flipping';
    const isWon = casinoState.status === 'won';
    const isJackpot = casinoState.status === 'jackpot';
    const isLost = casinoState.status === 'lost';

    return (
      <div className="casino-modal-overlay">
        {(isWon || isJackpot) && <div className="confetti-shimmer" />}
        <div
          className={`casino-card vip-jackpot-stage ${isLost ? 'casino-lost-shake' : ''} ${
            isJackpot ? 'casino-jackpot-glow' : ''
          }`}
        >
          <div className="casino-vip-ribbon">WORLD TOUR VIP</div>
          <div className="casino-title">
            <CasinoChipIcon size={18} /> Get Rich Casino
          </div>
          <div className="casino-subtitle">
            <strong>{flippingPlayer?.name ?? 'Player'}</strong>
          </div>

          <div className="casino-prize-ladder" aria-label="Progressive Prize Ladder">
            {CASINO_LADDER.map((step, idx) => {
              const isActive = casinoState.round === step.round;
              const isCleared =
                casinoState.round > step.round || (isActive && (isWon || isJackpot));
              return (
                <React.Fragment key={step.round}>
                  {idx > 0 && (
                    <span className="casino-ladder-arrow">
                      <ArrowRightIcon size={12} />
                    </span>
                  )}
                  <div
                    className={`casino-ladder-step ${isActive ? 'active' : ''} ${
                      isCleared ? 'cleared' : ''
                    } ${step.round === 3 ? 'is-jackpot-step' : ''}`}
                  >
                    <span className="ladder-round">{step.label}</span>{' '}
                    <strong className="ladder-prize">
                      {step.round === 3 && <TrophyIcon size={11} />} {step.prize}
                    </strong>
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          <div className="casino-round-badge">
            Round {casinoState.round}/3 · <strong>${casinoState.payout}</strong>
          </div>

          <div className="coin-stage">
            <canvas
              ref={canvasRef}
              width={COIN_CANVAS_W}
              height={COIN_CANVAS_H}
              className="casino-coin-canvas"
              style={{ width: COIN_CANVAS_W, height: COIN_CANVAS_H }}
            />
            {(isWon || isJackpot) && (
              <>
                <div className="coin-impact-burst win" />
                <div className="casino-sparkle-burst" aria-hidden="true">
                  {SPARKLE_INDICES.map((i) => (
                    <span key={i} className={`casino-sparkle sparkle-${i}`} />
                  ))}
                </div>
              </>
            )}
            {isLost && <div className="coin-impact-burst lose" />}
          </div>

          <div className="casino-actions-box">
            {isPending &&
              (isMe ? (
                <button
                  type="button"
                  className="btn-gold roll-glow-animation casino-main-btn"
                  onClick={() => onAction('casino-flip')}
                >
                  <CoinsIcon size={16} /> Flip
                </button>
              ) : (
                <div className="casino-waiting">
                  Waiting for {flippingPlayer?.name ?? 'player'}...
                </div>
              ))}

            {isFlipping && (
              <div className="casino-flipping-text">
                <CoinsIcon size={15} /> Flipping...
              </div>
            )}

            {isWon && (
              <>
                <div className="win-text-effect">
                  <TrophyIcon size={16} /> Won +${casinoState.payout}
                </div>
                {isMe ? (
                  <div className="casino-btn-row">
                    <button
                      type="button"
                      className="btn-primary casino-arcade-btn"
                      onClick={() => onAction('casino-collect')}
                    >
                      <CoinsIcon size={15} /> Collect ${casinoState.payout}
                    </button>
                    {casinoState.round < 3 && (
                      <button
                        type="button"
                        className="btn-purple casino-arcade-btn"
                        onClick={() => onAction('casino-push')}
                      >
                        <DicesIcon size={15} /> Push (${casinoState.payout * 2})
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="casino-waiting">
                    {flippingPlayer?.name} is deciding...
                  </div>
                )}
              </>
            )}

            {isJackpot && (
              <div className="win-text-effect jackpot">
                <TrophyIcon size={18} /> Jackpot +${casinoState.payout}!
              </div>
            )}

            {isLost && (
              <div className="lose-shake-effect">
                <SkullIcon size={18} /> Lost -${casinoState.payout}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);
