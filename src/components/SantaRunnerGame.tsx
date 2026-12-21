import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Flag,
  Pause,
  Play,
} from 'lucide-react';
import { formatScore } from '../data/festiveData';
import type { EndReason, GameState, RunnerStats } from '../types';
import { festiveAudio } from '../utils/sound';

type ObstacleKind = 'snowman' | 'pine' | 'chimney' | 'cloud-bell';
type CollectibleKind = 'gift' | 'candy' | 'star';

interface Obstacle {
  id: number;
  kind: ObstacleKind;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Collectible {
  id: number;
  kind: CollectibleKind;
  x: number;
  y: number;
  size: number;
  points: number;
  bobPhase: number;
}

interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface BgStar {
  x: number;
  y: number;
  r: number;
  phase: number;
}

interface SantaRunnerGameProps {
  recipientName: string;
  gameState: GameState;
  bestScore: number;
  runKey: number;
  onPauseToggle: () => void;
  onFinishRun: (stats: RunnerStats, reason: EndReason) => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Crisp, detailed plush-3D styled Santa Claus riding a crimson sleigh
 * overflowing with a gift sack, pulled by a joyful smiling Rudolph reindeer.
 */
function drawSantaReindeer(
  ctx: CanvasRenderingContext2D,
  x: number,
  bottomY: number,
  ducking: boolean,
  runPhase: number
) {
  ctx.save();
  ctx.translate(x, bottomY);

  // When ducking, smoothly crouch Santa & lower Rudolph slightly
  const crouchY = ducking ? 12 : 0;
  const legSwing = Math.sin(runPhase) * 11;
  const gallopBob = Math.abs(Math.sin(runPhase)) * -3.5;

  // Ground shadow under whole sleigh + reindeer assembly
  ctx.fillStyle = 'rgba(12, 16, 32, 0.24)';
  ctx.beginPath();
  ctx.ellipse(58, 3, 76, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // ================= SLEIGH & OVERFLOWING GIFT SACK =================
  ctx.save();
  ctx.translate(0, gallopBob * 0.4);

  // Gold curved sleigh runner
  ctx.strokeStyle = '#D99E26';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-36, -3);
  ctx.lineTo(30, -3);
  ctx.bezierCurveTo(44, -3, 50, -14, 44, -22);
  ctx.stroke();

  // Runner highlight
  ctx.strokeStyle = '#FFF0B8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-33, -4.5);
  ctx.lineTo(29, -4.5);
  ctx.stroke();

  // Sleigh runner struts
  ctx.strokeStyle = '#C98A1A';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-22, -16);
  ctx.lineTo(-22, -3);
  ctx.moveTo(16, -16);
  ctx.lineTo(16, -3);
  ctx.stroke();

  // --- Bulging gift sack behind Santa ---
  ctx.save();
  ctx.translate(-18, -42 + crouchY * 0.45);
  // Gift boxes poking out of the top of the sack
  ctx.save();
  ctx.rotate(-0.22);
  drawRoundedRect(ctx, -14, -26, 16, 15, 3);
  ctx.fillStyle = '#539E48';
  ctx.fill();
  ctx.fillStyle = '#F7C948';
  ctx.fillRect(-7.5, -26, 3.2, 15);
  ctx.fillRect(-14, -20, 16, 3.2);
  ctx.restore();

  ctx.save();
  ctx.rotate(0.18);
  drawRoundedRect(ctx, -4, -28, 17, 16, 3);
  ctx.fillStyle = '#A7E8E8';
  ctx.fill();
  ctx.fillStyle = '#E84D43';
  ctx.fillRect(3, -28, 3.2, 16);
  ctx.fillRect(-4, -21.5, 17, 3.2);
  ctx.restore();

  // Plush brown velvet sack body
  const sackGrad = ctx.createRadialGradient(-4, -4, 3, 0, 0, 22);
  sackGrad.addColorStop(0, '#B87C52');
  sackGrad.addColorStop(0.65, '#8A5434');
  sackGrad.addColorStop(1, '#5D3520');
  ctx.fillStyle = sackGrad;
  ctx.beginPath();
  ctx.ellipse(0, 4, 21, 18, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Tied neck & golden rope
  ctx.fillStyle = '#9E643D';
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(8, -10);
  ctx.lineTo(12, -16);
  ctx.lineTo(-14, -15);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#FCE7B2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(9, -10);
  ctx.stroke();

  // Small sewn snowflake mark on sack
  ctx.strokeStyle = 'rgba(255, 248, 240, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-4, 2);
  ctx.lineTo(6, 2);
  ctx.moveTo(1, -3);
  ctx.lineTo(1, 7);
  ctx.stroke();
  ctx.restore();

  // --- Santa Claus (clearly visible in front of sack) ---
  ctx.save();
  ctx.translate(10, -40 + crouchY * 0.72);

  // Fluttering cream scarf tail
  const scarfWave = Math.sin(runPhase * 1.4) * 3.5;
  ctx.strokeStyle = '#FCE7B2';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -6);
  ctx.quadraticCurveTo(-16, -5 + scarfWave, -28, 1 + scarfWave);
  ctx.stroke();

  // Red plush coat torso
  const coatGrad = ctx.createRadialGradient(-2, -4, 3, 2, 4, 20);
  coatGrad.addColorStop(0, '#F26357');
  coatGrad.addColorStop(0.65, '#CE362C');
  coatGrad.addColorStop(1, '#96221A');
  ctx.fillStyle = coatGrad;
  drawRoundedRect(ctx, -12, -10, 26, 26, 9);
  ctx.fill();

  // Belt & gold buckle
  ctx.fillStyle = '#3D271E';
  ctx.fillRect(-12, 3, 26, 5.5);
  drawRoundedRect(ctx, 2, 2, 8, 7.5, 1.5);
  ctx.fillStyle = '#F7C948';
  ctx.fill();
  ctx.fillStyle = '#3D271E';
  ctx.fillRect(4.2, 4, 3.6, 3.5);

  // Coat white fur trim
  ctx.fillStyle = '#FFF8F0';
  drawRoundedRect(ctx, -13, 12, 28, 5.5, 2.8);
  ctx.fill();

  // Santa arm reaching forward holding reins
  ctx.strokeStyle = '#D93E33';
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -2);
  ctx.lineTo(22, -4);
  ctx.stroke();
  // White cuff + brown mitten
  ctx.fillStyle = '#FFF8F0';
  ctx.beginPath();
  ctx.arc(19, -4, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5D3520';
  ctx.beginPath();
  ctx.arc(24, -4, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Santa head
  ctx.fillStyle = '#FFE0C9';
  ctx.beginPath();
  ctx.arc(2, -19, 12, 0, Math.PI * 2);
  ctx.fill();

  // Cute rosy cheek
  ctx.fillStyle = 'rgba(244, 140, 155, 0.55)';
  ctx.beginPath();
  ctx.ellipse(6.5, -16, 3.2, 2.1, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy plush white beard
  const beardGrad = ctx.createRadialGradient(5, -10, 2, 5, -10, 14);
  beardGrad.addColorStop(0, '#FFFFFF');
  beardGrad.addColorStop(1, '#E8DFD3');
  ctx.fillStyle = beardGrad;
  ctx.beginPath();
  ctx.arc(4, -10, 10.5, -0.2, Math.PI + 0.25);
  ctx.fill();
  // Mustache
  ctx.beginPath();
  ctx.ellipse(3, -13.5, 5.2, 3, -0.15, 0, Math.PI * 2);
  ctx.ellipse(10, -13.5, 4.8, 2.8, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Round warm nose
  ctx.fillStyle = '#F2B89B';
  ctx.beginPath();
  ctx.arc(7.5, -16.5, 3.1, 0, Math.PI * 2);
  ctx.fill();

  // Happy smiling curved eye
  ctx.strokeStyle = '#3B2820';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(5, -20.5, 2.5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // Classic Santa red hat with big white pom-pom
  ctx.fillStyle = '#E84D43';
  ctx.beginPath();
  ctx.moveTo(-10, -25);
  ctx.quadraticCurveTo(-2, -46, 12, -26);
  ctx.quadraticCurveTo(-12, -39, -20, -28);
  ctx.closePath();
  ctx.fill();

  // Hat soft fur brim
  drawRoundedRect(ctx, -11.5, -28.5, 25, 6.5, 3.2);
  ctx.fillStyle = '#FFF8F0';
  ctx.fill();

  // Hat pom-pom
  ctx.fillStyle = '#FFF8F0';
  ctx.beginPath();
  ctx.arc(-20, -28, 4.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // end Santa

  // --- Crimson wooden sleigh body (foreground side so Santa & sack sit snugly inside) ---
  const sleighGrad = ctx.createLinearGradient(0, -40, 0, -12);
  sleighGrad.addColorStop(0, '#E84D43');
  sleighGrad.addColorStop(0.55, '#BD3028');
  sleighGrad.addColorStop(1, '#851C16');
  ctx.fillStyle = sleighGrad;
  ctx.beginPath();
  ctx.moveTo(-34, -36);
  ctx.quadraticCurveTo(-26, -24, -14, -24);
  ctx.lineTo(18, -24);
  ctx.quadraticCurveTo(32, -24, 38, -36);
  ctx.quadraticCurveTo(40, -16, 26, -13);
  ctx.lineTo(-28, -13);
  ctx.quadraticCurveTo(-39, -15, -34, -36);
  ctx.closePath();
  ctx.fill();

  // Ornate gold rim along top of sleigh
  ctx.strokeStyle = '#FCE7B2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-34, -36);
  ctx.quadraticCurveTo(-26, -24, -14, -24);
  ctx.lineTo(18, -24);
  ctx.quadraticCurveTo(32, -24, 38, -36);
  ctx.stroke();

  // Tiny gold decorative stripe on sleigh panel
  ctx.fillStyle = '#F7C948';
  ctx.beginPath();
  ctx.arc(0, -18.5, 3, 0, Math.PI * 2);
  ctx.arc(-14, -18.5, 2, 0, Math.PI * 2);
  ctx.arc(14, -18.5, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // end Sleigh

  // ================= REINS & HARNESS =================
  ctx.strokeStyle = '#FCE7B2';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(34, -44 + crouchY * 0.7);
  ctx.quadraticCurveTo(60, -28 + crouchY * 0.4, 96, -34 + crouchY * 0.55);
  ctx.stroke();

  ctx.strokeStyle = '#C98A1A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(34, -26);
  ctx.quadraticCurveTo(58, -18, 88, -24 + gallopBob);
  ctx.stroke();

  // ================= PLUSH SMILING RUDOLPH REINDEER =================
  const rx = 98;
  const ry = -28 + gallopBob + crouchY * 0.5;

  // Back legs
  ctx.strokeStyle = '#9A633C';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(rx - 14, ry + 7);
  ctx.lineTo(rx - 16 - legSwing, -3);
  ctx.moveTo(rx + 12, ry + 7);
  ctx.lineTo(rx + 14 + legSwing, -3);
  ctx.stroke();
  // Back hooves
  ctx.fillStyle = '#4E2F1E';
  ctx.beginPath();
  ctx.arc(rx - 16 - legSwing, -3, 3.6, 0, Math.PI * 2);
  ctx.arc(rx + 14 + legSwing, -3, 3.6, 0, Math.PI * 2);
  ctx.fill();

  // Front legs (brighter caramel)
  ctx.strokeStyle = '#C98653';
  ctx.beginPath();
  ctx.moveTo(rx - 8, ry + 8);
  ctx.lineTo(rx - 10 + legSwing, -3);
  ctx.moveTo(rx + 16, ry + 8);
  ctx.lineTo(rx + 18 - legSwing, -3);
  ctx.stroke();
  // Front hooves
  ctx.fillStyle = '#4E2F1E';
  ctx.beginPath();
  ctx.arc(rx - 10 + legSwing, -3, 3.6, 0, Math.PI * 2);
  ctx.arc(rx + 18 - legSwing, -3, 3.6, 0, Math.PI * 2);
  ctx.fill();

  // Cute fluffy tail
  ctx.fillStyle = '#FFF0DC';
  ctx.beginPath();
  ctx.arc(rx - 22, ry - 4, 5.2, 0, Math.PI * 2);
  ctx.fill();

  // Rounded reindeer torso with soft 3D radial shading
  const deerGrad = ctx.createRadialGradient(rx - 2, ry - 4, 4, rx, ry, 26);
  deerGrad.addColorStop(0, '#DC9A66');
  deerGrad.addColorStop(0.7, '#B87646');
  deerGrad.addColorStop(1, '#8C532D');
  ctx.fillStyle = deerGrad;
  ctx.beginPath();
  ctx.ellipse(rx, ry, 24, 14, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Soft cream tummy patch
  ctx.fillStyle = '#F5DFC2';
  ctx.beginPath();
  ctx.ellipse(rx + 2, ry + 6.5, 14, 6.2, 0, 0, Math.PI);
  ctx.fill();

  // Neck reaching forward
  ctx.fillStyle = '#C98653';
  ctx.beginPath();
  ctx.moveTo(rx + 11, ry - 6);
  ctx.lineTo(rx + 23, ry - 26 + crouchY * 0.4);
  ctx.lineTo(rx + 36, ry - 21 + crouchY * 0.4);
  ctx.lineTo(rx + 22, ry + 2);
  ctx.closePath();
  ctx.fill();

  // Festive red collar & gleaming golden jingle bell
  ctx.strokeStyle = '#E84D43';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(rx + 12, ry - 9);
  ctx.lineTo(rx + 25, ry - 3);
  ctx.stroke();

  ctx.fillStyle = '#F7C948';
  ctx.beginPath();
  ctx.arc(rx + 26, ry - 1, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF4BE';
  ctx.beginPath();
  ctx.arc(rx + 24.5, ry - 2.5, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Reindeer head (cute plush style matching attachment!)
  const hx = rx + 31;
  const hy = ry - 26 + crouchY * 0.4;

  // Back ear
  ctx.fillStyle = '#A86B3E';
  ctx.beginPath();
  ctx.ellipse(hx - 10, hy - 7, 7, 4, -0.55, 0, Math.PI * 2);
  ctx.fill();

  // Antlers
  ctx.strokeStyle = '#6E4528';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hx - 5, hy - 9);
  ctx.lineTo(hx - 10, hy - 25);
  ctx.moveTo(hx - 8, hy - 18);
  ctx.lineTo(hx - 16, hy - 21);
  ctx.moveTo(hx + 2, hy - 10);
  ctx.lineTo(hx + 6, hy - 27);
  ctx.moveTo(hx + 4, hy - 19);
  ctx.lineTo(hx + 12, hy - 22);
  ctx.stroke();

  // Head oval
  const headGrad = ctx.createRadialGradient(hx - 2, hy - 4, 2, hx, hy, 16);
  headGrad.addColorStop(0, '#E0A16D');
  headGrad.addColorStop(0.7, '#BE7A49');
  headGrad.addColorStop(1, '#8F562E');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 13.5, 11, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Front ear with cream inner patch
  ctx.fillStyle = '#C98653';
  ctx.beginPath();
  ctx.ellipse(hx - 9, hy - 2, 7.5, 4.2, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F5DFC2';
  ctx.beginPath();
  ctx.ellipse(hx - 9.5, hy - 2, 4.4, 2.2, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Soft cream snout muzzle
  ctx.fillStyle = '#F5DFC2';
  ctx.beginPath();
  ctx.ellipse(hx + 8, hy + 2.5, 8.5, 6.2, 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Happy curved smiling eye
  ctx.strokeStyle = '#3B2418';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(hx + 2.5, hy - 2.5, 2.6, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // Rosy smile line
  ctx.strokeStyle = '#6E4528';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(hx + 8, hy + 3.5, 3.8, 0.15, Math.PI * 0.85);
  ctx.stroke();

  // Glowing bright red Rudolph nose!
  const nx = hx + 15.5;
  const ny = hy + 0.5;
  const noseGlow = ctx.createRadialGradient(nx, ny, 1, nx, ny, 16);
  noseGlow.addColorStop(0, 'rgba(255, 85, 85, 0.92)');
  noseGlow.addColorStop(1, 'rgba(255, 85, 85, 0)');
  ctx.fillStyle = noseGlow;
  ctx.beginPath();
  ctx.arc(nx, ny, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E84343';
  ctx.beginPath();
  ctx.arc(nx, ny, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(nx - 1.6, ny - 1.6, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.restore();
}

function drawObstacle(ctx: CanvasRenderingContext2D, obs: Obstacle, t: number) {
  ctx.save();
  if (obs.kind === 'snowman') {
    const cx = obs.x + obs.w / 2;
    const base = obs.y;
    ctx.fillStyle = '#FFF8F0';
    ctx.beginPath();
    ctx.arc(cx, base - 16, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, base - 38, 12.5, 0, Math.PI * 2);
    ctx.fill();
    // Red knit scarf
    ctx.strokeStyle = '#E84D43';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 11, base - 27);
    ctx.lineTo(cx + 11, base - 27);
    ctx.stroke();
    // Carrot nose
    ctx.fillStyle = '#E86E34';
    ctx.beginPath();
    ctx.moveTo(cx - 2, base - 38);
    ctx.lineTo(cx - 12, base - 36);
    ctx.lineTo(cx - 2, base - 34);
    ctx.closePath();
    ctx.fill();
    // Eyes
    ctx.fillStyle = '#2A2422';
    ctx.beginPath();
    ctx.arc(cx - 4, base - 41, 1.8, 0, Math.PI * 2);
    ctx.arc(cx + 3, base - 41, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // Red Santa cap
    ctx.fillStyle = '#E84D43';
    ctx.beginPath();
    ctx.moveTo(cx - 11, base - 45);
    ctx.quadraticCurveTo(cx, base - 63, cx + 12, base - 45);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFF8F0';
    drawRoundedRect(ctx, cx - 12, base - 47, 24, 4.5, 2.2);
    ctx.fill();
  } else if (obs.kind === 'pine') {
    const cx = obs.x + obs.w / 2;
    const base = obs.y;
    ctx.fillStyle = '#7D4E3B';
    ctx.fillRect(cx - 5, base - 12, 10, 12);
    // Soft plump green tiers matching tree style
    ctx.fillStyle = '#387A3A';
    ctx.beginPath();
    ctx.ellipse(cx, base - 22, obs.w * 0.5, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4B9446';
    ctx.beginPath();
    ctx.ellipse(cx, base - 36, obs.w * 0.4, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5CA852';
    ctx.beginPath();
    ctx.ellipse(cx, base - 49, obs.w * 0.28, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E84D43';
    ctx.beginPath();
    ctx.arc(cx - 7, base - 22, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F7C948';
    ctx.beginPath();
    ctx.arc(cx + 6, base - 36, 3, 0, Math.PI * 2);
    ctx.arc(cx, base - 61, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (obs.kind === 'chimney') {
    const base = obs.y;
    drawRoundedRect(ctx, obs.x, base - obs.h, obs.w, obs.h, 4);
    ctx.fillStyle = '#8F5062';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 248, 240, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(obs.x, base - obs.h * 0.5);
    ctx.lineTo(obs.x + obs.w, base - obs.h * 0.5);
    ctx.moveTo(obs.x + obs.w * 0.5, base - obs.h * 0.5);
    ctx.lineTo(obs.x + obs.w * 0.5, base);
    ctx.stroke();
    drawRoundedRect(ctx, obs.x - 4, base - obs.h - 4, obs.w + 8, 12, 5);
    ctx.fillStyle = '#FFF8F0';
    ctx.fill();
  } else {
    // Low-flying frosty cloud bell (duck underneath!)
    const cx = obs.x + obs.w / 2;
    const cy = obs.y + obs.h / 2 + Math.sin(t * 4.5 + obs.id) * 4;
    ctx.fillStyle = '#C2F2F0';
    ctx.beginPath();
    ctx.arc(cx - 14, cy, 13, 0, Math.PI * 2);
    ctx.arc(cx, cy - 8, 16, 0, Math.PI * 2);
    ctx.arc(cx + 15, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FCE7B2';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 4);
    ctx.lineTo(cx - 9, cy + 20);
    ctx.lineTo(cx + 9, cy + 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F4A9B8';
    ctx.beginPath();
    ctx.arc(cx, cy + 21, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCollectible(ctx: CanvasRenderingContext2D, c: Collectible, t: number) {
  const cy = c.y + Math.sin(t * 4.5 + c.bobPhase) * 6;
  const s = c.size;
  ctx.save();
  ctx.translate(c.x, cy);

  if (c.kind === 'gift') {
    drawRoundedRect(ctx, -s * 0.45, -s * 0.35, s * 0.9, s * 0.78, 4);
    ctx.fillStyle = '#F4A9B8';
    ctx.fill();
    ctx.fillStyle = '#FCE7B2';
    ctx.fillRect(-s * 0.08, -s * 0.35, s * 0.16, s * 0.78);
    ctx.fillRect(-s * 0.45, -s * 0.02, s * 0.9, s * 0.16);
    ctx.strokeStyle = '#FCE7B2';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-s * 0.12, -s * 0.42, 4, 0, Math.PI * 2);
    ctx.arc(s * 0.12, -s * 0.42, 4, 0, Math.PI * 2);
    ctx.stroke();
  } else if (c.kind === 'candy') {
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s * 0.12, s * 0.42);
    ctx.lineTo(s * 0.12, -s * 0.12);
    ctx.arc(-s * 0.08, -s * 0.12, s * 0.2, 0, Math.PI, true);
    ctx.strokeStyle = '#FFF8F0';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = '#E84D43';
    ctx.lineWidth = 5;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.shadowColor = 'rgba(252, 231, 178, 0.9)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#FCE7B2';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s * 0.56 : s * 0.25;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function SantaRunnerGame({
  recipientName,
  gameState,
  bestScore,
  runKey,
  onPauseToggle,
  onFinishRun,
}: SantaRunnerGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [hud, setHud] = useState<RunnerStats>({
    score: 0,
    bestScore,
    giftsCollected: 0,
    speedLevel: 1,
  });

  const stateRef = useRef<GameState>(gameState);
  const finishRef = useRef(onFinishRun);
  const controlsRef = useRef({
    jump: () => {},
    setDuck: (_active: boolean) => {},
    stopAndOpenCard: () => {},
  });

  stateRef.current = gameState;
  finishRef.current = onFinishRun;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 860;
    let height = 390;
    let groundY = height - 62;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth || 860;
      height = window.innerWidth < 640 ? 315 : 395;
      groundY = height - (window.innerWidth < 640 ? 52 : 62);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const bgStars: BgStar[] = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.62,
      r: 0.9 + Math.random() * 1.7,
      phase: Math.random() * Math.PI * 2,
    }));

    // Smooth comfortable speed — difficulty comes from MUCH LOWER point rewards!
    const playerX = window.innerWidth < 640 ? 52 : 96;
    let playerY = 0;
    let playerVy = 0;
    let isDucking = false;
    let runPhase = 0;

    let score = 0;
    let giftsCollected = 0;
    let localBest = bestScore;
    let speed = 340;
    let bgOffset = 0;
    let obstacleTimer = 1.25;
    let giftTimer = 0.85;
    let puffTimer = 0;
    let nextId = 1;
    let ended = false;
    let shakeTimer = 0;

    const obstacles: Obstacle[] = [];
    const collectibles: Collectible[] = [];
    const puffs: Puff[] = [];
    const popups: FloatingPopup[] = [];

    const syncHud = () => {
      setHud({
        score: Math.floor(score),
        bestScore: Math.max(localBest, Math.floor(score)),
        giftsCollected,
        speedLevel: Math.max(1, Math.floor((speed - 340) / 70) + 1),
      });
    };

    syncHud();

    const triggerJump = () => {
      if (stateRef.current !== 'PLAYING' || ended) return;
      festiveAudio.unlockAndStartBgm();
      if (playerY <= 2) {
        playerVy = 710;
        isDucking = false;
        festiveAudio.playJump();
        for (let i = 0; i < 6; i++) {
          puffs.push({
            x: playerX + 64 + (Math.random() - 0.5) * 44,
            y: groundY - 4,
            vx: -40 - Math.random() * 60,
            vy: -30 - Math.random() * 55,
            r: 3 + Math.random() * 3,
            color: '#FFF8F0',
            life: 0.35,
            maxLife: 0.35,
          });
        }
      }
    };

    const setDuck = (active: boolean) => {
      if (stateRef.current !== 'PLAYING' || ended) return;
      if (active && !isDucking) {
        festiveAudio.unlockAndStartBgm();
        festiveAudio.playDuck();
        if (playerY > 4) {
          playerVy = Math.min(playerVy, -460);
        }
      }
      isDucking = active;
    };

    const finishGame = (reason: EndReason) => {
      if (ended) return;
      ended = true;
      const finalScore = Math.floor(score);
      localBest = Math.max(localBest, finalScore);
      if (reason === 'crash') {
        shakeTimer = 0.28;
        festiveAudio.playCrash();
      } else {
        festiveAudio.playOpenCard();
      }
      syncHud();
      const delay = reason === 'crash' ? 320 : 40;
      window.setTimeout(() => {
        finishRef.current(
          {
            score: finalScore,
            bestScore: localBest,
            giftsCollected,
            speedLevel: Math.max(1, Math.floor((speed - 340) / 70) + 1),
          },
          reason
        );
      }, delay);
    };

    controlsRef.current = {
      jump: triggerJump,
      setDuck,
      stopAndOpenCard: () => finishGame('stopped'),
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        triggerJump();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        setDuck(true);
      } else if (e.code === 'KeyP') {
        onPauseToggle();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        setDuck(false);
      }
    };

    const onCanvasPointerDown = () => {
      triggerJump();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onCanvasPointerDown);

    const spawnObstacle = () => {
      const allowAerial = score >= 120;
      const roll = Math.random();
      if (allowAerial && roll < 0.28) {
        obstacles.push({
          id: nextId++,
          kind: 'cloud-bell',
          x: width + 40,
          y: groundY - (window.innerWidth < 640 ? 104 : 118),
          w: 58,
          h: 40,
        });
      } else if (roll < 0.56) {
        obstacles.push({
          id: nextId++,
          kind: 'snowman',
          x: width + 30,
          y: groundY,
          w: 38,
          h: 56,
        });
      } else if (roll < 0.82) {
        obstacles.push({
          id: nextId++,
          kind: 'pine',
          x: width + 30,
          y: groundY,
          w: 44,
          h: 62,
        });
      } else {
        obstacles.push({
          id: nextId++,
          kind: 'chimney',
          x: width + 30,
          y: groundY,
          w: 38,
          h: 46 + Math.random() * 10,
        });
      }
    };

    const spawnCollectible = () => {
      const roll = Math.random();
      const kind: CollectibleKind =
        roll < 0.16 ? 'star' : roll < 0.5 ? 'candy' : 'gift';
      // Hard mode via LOW point rewards!
      const points = kind === 'star' ? 25 : kind === 'candy' ? 15 : 10;
      const heightTier = Math.random() < 0.45 ? 116 : 52;
      collectibles.push({
        id: nextId++,
        kind,
        x: width + 50,
        y: groundY - heightTier,
        size: kind === 'star' ? 28 : 26,
        points,
        bobPhase: Math.random() * Math.PI * 2,
      });
    };

    const drawBackdrop = (t: number) => {
      const sky = ctx.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, '#11172A');
      sky.addColorStop(0.55, '#1D274A');
      sky.addColorStop(1, '#312E59');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      const glow = ctx.createRadialGradient(
        width * 0.72,
        height * 0.28,
        10,
        width * 0.72,
        height * 0.28,
        width * 0.42
      );
      glow.addColorStop(0, 'rgba(244, 169, 184, 0.16)');
      glow.addColorStop(0.55, 'rgba(167, 232, 232, 0.08)');
      glow.addColorStop(1, 'rgba(17, 23, 42, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, groundY);

      for (const s of bgStars) {
        const twinkle = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.4 + s.phase));
        ctx.fillStyle = `rgba(255, 248, 240, ${twinkle})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const moonX = width * 0.82;
      const moonY = height * 0.21;
      const moonGlow = ctx.createRadialGradient(moonX, moonY, 14, moonX, moonY, 74);
      moonGlow.addColorStop(0, 'rgba(252, 231, 178, 0.32)');
      moonGlow.addColorStop(1, 'rgba(252, 231, 178, 0)');
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF0C4';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#252E52';
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      const hillStep = 220;
      const offsetFar = (bgOffset * 0.16) % hillStep;
      for (let hx = -hillStep; hx <= width + hillStep; hx += hillStep) {
        const px = hx - offsetFar;
        ctx.quadraticCurveTo(px + hillStep * 0.5, groundY - 76, px + hillStep, groundY);
      }
      ctx.lineTo(width, groundY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FFF8F0';
      ctx.fillRect(0, groundY, width, height - groundY);
      ctx.fillStyle = '#F5E9DF';
      ctx.fillRect(0, groundY + 14, width, height - groundY - 14);

      ctx.fillStyle = 'rgba(27, 35, 64, 0.14)';
      const dashGap = 54;
      const dashOffset = bgOffset % dashGap;
      for (let dx = -dashGap; dx <= width + dashGap; dx += dashGap) {
        drawRoundedRect(ctx, dx - dashOffset, groundY + 8, 18, 3, 1.5);
        ctx.fill();
        drawRoundedRect(ctx, dx - dashOffset + 26, groundY + 24, 9, 2.5, 1.2);
        ctx.fill();
      }
    };

    let lastTime = performance.now();
    let rafId = 0;
    let hudTimer = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.045, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now / 1000;

      if (stateRef.current === 'PLAYING' && !ended) {
        // Comfortable gradual speed ramp — difficulty is from low points earned!
        speed = Math.min(640, 340 + score * 0.14);
        score += dt * 14; // Hard-won slow passive score gain!
        bgOffset += speed * dt;
        runPhase += dt * (11 + speed * 0.012);

        const gravity = 1860;
        playerVy -= gravity * dt;
        playerY += playerVy * dt;
        if (playerY <= 0) {
          playerY = 0;
          playerVy = 0;
        }

        puffTimer -= dt;
        if (playerY <= 2 && puffTimer <= 0) {
          puffTimer = 0.085;
          puffs.push({
            x: playerX - 24,
            y: groundY - 2,
            vx: -speed * 0.25,
            vy: -12 - Math.random() * 24,
            r: 2.2 + Math.random() * 2.5,
            color: 'rgba(255, 248, 240, 0.85)',
            life: 0.34,
            maxLife: 0.34,
          });
        }

        obstacleTimer -= dt;
        if (obstacleTimer <= 0) {
          spawnObstacle();
          const pace = Math.max(0.95, 1.62 - score * 0.0005);
          obstacleTimer = pace + Math.random() * 0.55;
        }

        giftTimer -= dt;
        if (giftTimer <= 0) {
          spawnCollectible();
          giftTimer = 1.4 + Math.random() * 1.1;
        }

        // Forgiving hitbox tuned to new bigger Santa + Sleigh + Reindeer
        const pLeft = playerX - 16;
        const pRight = playerX + 124;
        const pBottom = groundY - playerY - 2;
        const pTop = pBottom - (isDucking ? 38 : 64);

        for (let i = obstacles.length - 1; i >= 0; i--) {
          const obs = obstacles[i];
          obs.x -= speed * dt;

          const oLeft = obs.x + 8;
          const oRight = obs.x + obs.w - 8;
          const oTop = obs.kind === 'cloud-bell' ? obs.y + 4 : obs.y - obs.h + 10;
          const oBottom = obs.kind === 'cloud-bell' ? obs.y + obs.h - 2 : obs.y - 2;

          if (pRight > oLeft && pLeft < oRight && pBottom > oTop && pTop < oBottom) {
            finishGame('crash');
            break;
          }

          if (obs.x + obs.w < -40) {
            obstacles.splice(i, 1);
          }
        }

        for (let i = collectibles.length - 1; i >= 0; i--) {
          const c = collectibles[i];
          c.x -= speed * dt;
          const hit =
            pRight + 10 > c.x - c.size * 0.5 &&
            pLeft - 10 < c.x + c.size * 0.5 &&
            pBottom + 6 > c.y - c.size * 0.5 &&
            pTop - 10 < c.y + c.size * 0.5;

          if (hit) {
            score += c.points;
            giftsCollected += 1;
            if (c.kind === 'star') festiveAudio.playCollectStar();
            else festiveAudio.playCollectGift();

            popups.push({
              x: c.x,
              y: c.y - 14,
              text: `+${c.points}`,
              color: c.kind === 'star' ? '#FCE7B2' : '#FBD3DC',
              life: 0.72,
              maxLife: 0.72,
            });
            for (let k = 0; k < 8; k++) {
              const a = (Math.PI * 2 * k) / 8;
              puffs.push({
                x: c.x,
                y: c.y,
                vx: Math.cos(a) * 90,
                vy: Math.sin(a) * 90 - 20,
                r: 2.5,
                color: c.kind === 'star' ? '#FCE7B2' : '#F4A9B8',
                life: 0.36,
                maxLife: 0.36,
              });
            }
            collectibles.splice(i, 1);
            syncHud();
            continue;
          }

          if (c.x < -40) {
            collectibles.splice(i, 1);
          }
        }

        hudTimer += dt;
        if (hudTimer >= 0.1) {
          hudTimer = 0;
          syncHud();
        }
      }

      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life <= 0) puffs.splice(i, 1);
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        const ft = popups[i];
        ft.life -= dt;
        ft.y -= 42 * dt;
        if (ft.life <= 0) popups.splice(i, 1);
      }
      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

      ctx.save();
      if (shakeTimer > 0) {
        const mag = (shakeTimer / 0.28) * 7;
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag);
      }

      drawBackdrop(t);

      for (const c of collectibles) drawCollectible(ctx, c, t);
      for (const obs of obstacles) drawObstacle(ctx, obs, t);

      drawSantaReindeer(ctx, playerX, groundY - playerY, isDucking, runPhase);

      for (const p of puffs) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.textAlign = 'center';
      ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
      for (const ft of popups) {
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onCanvasPointerDown);
    };
  }, [runKey, bestScore, onPauseToggle]);

  return (
    <div className="mx-auto w-full max-w-4xl animate-gentle-reveal">
      {/* Compact HUD Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FCE7B2]/20 bg-[#1B2340]/75 px-4 py-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 tabular-nums">
          <div>
            <p className="text-[11px] text-[#FFF8F0]/65">Điểm số</p>
            <p className="text-lg font-bold text-[#FCE7B2]">
              {formatScore(hud.score)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#FFF8F0]/65">Kỷ lục</p>
            <p className="text-base font-semibold text-[#FFF8F0]">
              {formatScore(hud.bestScore)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#FFF8F0]/65">Quà nhặt</p>
            <p className="text-base font-semibold text-[#F4A9B8]">
              {hud.giftsCollected}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#FFF8F0]/65">Điểm thưởng</p>
            <p className="text-sm font-semibold text-[#A7E8E8]">
              +10 · +15 · +25
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPauseToggle}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#FCE7B2]/25 bg-[#11172A]/70 px-3.5 text-sm font-medium text-[#FFF8F0] hover:bg-[#273258] transition-colors whitespace-nowrap cursor-pointer"
          >
            {gameState === 'PAUSED' ? (
              <>
                <Play className="h-4 w-4" />
                Tiếp tục
              </>
            ) : (
              <>
                <Pause className="h-4 w-4" />
                Tạm dừng
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => controlsRef.current.stopAndOpenCard()}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#F4A9B8] px-3.5 text-sm font-semibold text-[#11172A] hover:bg-[#FBD3DC] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Flag className="h-4 w-4" />
            Dừng & mở thiệp
          </button>
        </div>
      </div>

      {/* Canvas Arena */}
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-2xl border border-[#FCE7B2]/25 shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
      >
        <canvas
          ref={canvasRef}
          className="block w-full select-none cursor-pointer"
          style={{ touchAction: 'manipulation' }}
          aria-label={`Trò chơi ông già Noel cưỡi tuần lộc của ${recipientName}`}
        />

        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#11172A]/80 px-6 text-center backdrop-blur-[2px]">
            <h3 className="font-display text-3xl font-semibold text-[#FFF8F0]">
              Đang tạm dừng
            </h3>
            <p className="mt-2 text-sm text-[#FFF8F0]/75 tabular-nums">
              Điểm hiện tại: {formatScore(hud.score)}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onPauseToggle}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F4A9B8] px-6 py-2.5 text-sm font-semibold text-[#11172A] hover:bg-[#FBD3DC] transition-colors cursor-pointer"
              >
                <Play className="h-4 w-4" />
                Chạy tiếp
              </button>
              <button
                type="button"
                onClick={() => controlsRef.current.stopAndOpenCard()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#FCE7B2]/40 bg-[#1B2340] px-5 py-2.5 text-sm font-medium text-[#FCE7B2] hover:bg-[#273258] transition-colors cursor-pointer"
              >
                <Flag className="h-4 w-4" />
                Dừng & mở thiệp
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Touch controls & concise key hint */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="hidden sm:block text-xs text-[#FFF8F0]/65">
          Space / ↑ hoặc bấm khung game để nhảy · ↓ để cúi tránh chuông mây
        </p>

        <div className="grid w-full grid-cols-2 gap-3 sm:hidden">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              controlsRef.current.setDuck(true);
            }}
            onPointerUp={() => controlsRef.current.setDuck(false)}
            onPointerLeave={() => controlsRef.current.setDuck(false)}
            onPointerCancel={() => controlsRef.current.setDuck(false)}
            className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-[#A7E8E8]/35 bg-[#1B2340]/85 text-sm font-semibold text-[#C2F2F0] active:bg-[#273258] select-none"
          >
            <ArrowDown className="h-4 w-4" />
            Cúi xuống
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              controlsRef.current.jump();
            }}
            className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#F4A9B8] text-sm font-semibold text-[#11172A] active:bg-[#FBD3DC] select-none"
          >
            <ArrowUp className="h-4 w-4" />
            Nhảy lên
          </button>
        </div>
      </div>
    </div>
  );
}
