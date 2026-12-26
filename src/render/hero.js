// Eroe: pose, ombra, bordo chiaro, scie dei poteri, scudo e barra per rimettere a posto i blocchi.
//
// La figura è più grande della hitbox ed è sempre appoggiata al suo fondo.

import { tileAt } from '../core/world.js';
import { HERO, TILE_SIZE } from '../data/constants.js';
import { drawCape, hasCape } from './cape.js';
import { getSprite, silhouette } from './spriteLookup.js';
import { drawGlow, drawStanding } from './view.js';

const HERO_IDLE_HEIGHT = 96;
export const RUN_FRAME_SECONDS = 0.075;
const RUN_FRAMES = 6;
// Filo di luce attorno alla figura: i completi scuri si perdevano negli sfondi scuri.
const RIM = { colour: '#fff1cf', size: 1.6, alpha: 0.55 };
const SHADOW = { width: 25, height: 6, fadeDistance: 220 };
const SOLID_TILES = new Set(['#', '=', 'C', '<', '>']);
const BLINK_SECONDS = 0.09;
const SHIELD_RADIUS = 56;
const TRAIL_COLOURS = { dash: '#7fe8ff', slam: '#ffd84a' };
const TRAIL_STEPS = 4;
const RESET_BAR = { width: 60, height: 8 };

export function drawHero(ctx, sprites, world, run, squash = 1) {
  const { player } = world;
  if (world.status === 'gameOver') return;
  // Durante l'abbraccio l'eroe è protetto, ma non lampeggia: la scena si deve vedere.
  const isBlinkedOff = !world.friend && player.invulnerable > 0 && Math.floor(player.invulnerable / BLINK_SECONDS) % 2 === 1;
  if (player.cannonTimeLeft > 0) return; // è dentro al cannone
  drawShadow(ctx, world);
  if (player.shield) drawShield(ctx, player, world.time);
  if (isBlinkedOff) return;

  const image = getSprite(sprites, `hero-${run.heroId}-${heroFrame(player)}`);
  const centreX = player.x + player.w / 2;
  const bottomY = player.y + player.h;
  const width = image.width * heroHeightScale(sprites, run.heroId);
  const options = { mirrored: isMirrored(player), tilt: bodyTilt(world), squash };
  drawPowerTrail(ctx, image, player, centreX, bottomY, width, options);
  if (hasCape(run.heroId, player.pose)) {
    const lift = Math.max(-1.6, Math.min(1.6, -player.vy / 450));
    drawCape(ctx, centreX, bottomY, options, world.time, lift);
  }
  drawOutlined(ctx, image, centreX, bottomY, width, options);
  if (world.resetProgress > 0) drawResetBar(ctx, player, world.resetProgress);
}

/** Le pose hanno altezze diverse: la scala comune si ricava da quella in piedi. */
export function heroHeightScale(sprites, heroId) {
  return HERO_IDLE_HEIGHT / getSprite(sprites, `hero-${heroId}-idle`).height;
}

/** Aggrappato a un muro guarda dalla parte opposta, quella in cui salterà. */
function isMirrored({ wallSide, facing }) {
  return wallSide ? wallSide > 0 : facing < 0;
}

function bodyTilt(world) {
  const { player } = world;
  if (player.isCannonFlight) return Math.atan2(player.vy, Math.abs(player.vx)) * 0.6 * Math.sign(player.vx || 1);
  if (player.dashTime > 0) return player.facing * 0.28;
  if (player.wallSide) return player.wallSide * -0.12;
  return world.level.water ? swimmingTilt(world) : 0;
}

/** Sagome colorate dietro all'eroe: di lato per lo scatto, sopra per lo schianto. */
function drawPowerTrail(ctx, image, player, centreX, bottomY, width, options) {
  const isDashing = player.dashTime > 0;
  if (!isDashing && !player.isSlamming) return;
  const colour = isDashing ? TRAIL_COLOURS.dash : TRAIL_COLOURS.slam;
  const stepX = isDashing ? -player.facing * 24 : 0;
  const stepY = isDashing ? 0 : -22;
  ctx.save();
  for (let step = TRAIL_STEPS; step > 0; step -= 1) {
    ctx.globalAlpha = 0.85 * (1 - step / (TRAIL_STEPS + 1));
    drawStanding(ctx, silhouette(image, colour), centreX + stepX * step, bottomY + stepY * step, width, options);
  }
  ctx.restore();
}

function heroFrame(player) {
  return player.pose === 'run' ? runFrame(player.animTime) : player.pose;
}

export function runFrame(seconds) {
  return `corsa${(Math.floor(seconds / RUN_FRAME_SECONDS) % RUN_FRAMES) + 1}`;
}

export function drawOutlined(ctx, image, centreX, bottomY, width, options) {
  const rim = silhouette(image, RIM.colour);
  ctx.save();
  ctx.globalAlpha *= RIM.alpha;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    drawStanding(ctx, rim, centreX + dx * RIM.size, bottomY + dy * RIM.size, width, options);
  }
  ctx.restore();
  drawStanding(ctx, image, centreX, bottomY, width, options);
}

/** Ombra sul primo terreno sotto i piedi: più l'eroe è in alto, più è piccola e tenue. */
function drawShadow(ctx, world) {
  const { player } = world;
  const x = player.x + player.w / 2;
  const groundY = player.onGround ? player.y + player.h : groundBelow(world, x, player.y + player.h);
  if (groundY === null) return;
  const nearness = 1 - (groundY - player.y - player.h) / SHADOW.fadeDistance;
  if (nearness <= 0) return;
  ctx.save();
  ctx.fillStyle = `rgba(10, 8, 30, ${0.4 * nearness})`;
  ctx.beginPath();
  ctx.ellipse(x, groundY + 1, SHADOW.width * (0.5 + nearness / 2), SHADOW.height * nearness, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function groundBelow(world, x, feetY) {
  const col = Math.floor(x / TILE_SIZE);
  for (let row = Math.max(0, Math.ceil(feetY / TILE_SIZE)); row < world.level.rows.length; row += 1) {
    if (SOLID_TILES.has(tileAt(world, col, row))) return row * TILE_SIZE;
  }
  return null;
}

/** In acqua, staccato dal fondo, l'eroe si inclina in avanti e dondola. */
function swimmingTilt({ player, time }) {
  if (player.onGround) return 0;
  const lean = Math.min(1, Math.abs(player.vx) / HERO.maxSpeed) * 0.35;
  return player.facing * lean + Math.sin(time * 3) * 0.06;
}

/** Quanto manca al ritorno dei blocchi, mentre si tiene premuto Giù. */
function drawResetBar(ctx, player, progress) {
  const x = Math.round(player.x + player.w / 2 - RESET_BAR.width / 2);
  const y = Math.round(player.y - 34);
  ctx.fillStyle = '#1a1730';
  ctx.fillRect(x - 3, y - 3, RESET_BAR.width + 6, RESET_BAR.height + 6);
  ctx.fillStyle = '#4a4670';
  ctx.fillRect(x, y, RESET_BAR.width, RESET_BAR.height);
  ctx.fillStyle = '#ffd84a';
  ctx.fillRect(x, y, RESET_BAR.width * progress, RESET_BAR.height);
}

function drawShield(ctx, player, time) {
  const x = player.x + player.w / 2;
  const y = player.y + player.h / 2;
  const radius = SHIELD_RADIUS + Math.sin(time * 4) * 2;
  drawGlow(ctx, x, y, radius * 1.3, 'rgba(90, 200, 255, 0.7)', 0.6);
  ctx.save();
  ctx.strokeStyle = 'rgba(190, 240, 255, 0.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([26, 8]);
  ctx.lineDashOffset = -time * 40;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
