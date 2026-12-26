// Punto d'ingresso del disegno: misura del canvas, telecamera e ordine dei livelli.
//
// Tutto il resto del gioco ragiona su una vista di 960×540 pixel logici; qui la si adatta
// alla risoluzione reale. Il renderer legge il mondo e non lo modifica mai.

import { VIEW_HEIGHT, VIEW_WIDTH } from '../data/constants.js';
import { createAmbience } from './ambience.js';
import { drawBackground } from './background.js';
import { drawBoss } from './boss.js';
import { drawCalm } from './calm.js';
import { createDarkness } from './darkness.js';
import { drawLamps, drawStartSign, findLampPositions } from './decorations.js';
import { drawDevices } from './devices.js';
import { FRIEND_HEARTS, HERO_BUBBLES, LANDING_DUST, PARTY_FIREWORK, STEP_DUST, WALL_DUST } from './effectCatalogue.js';
import { createEffects } from './effects.js';
import { drawEnemies, drawHazards } from './enemies.js';
import { drawFriend } from './friend.js';
import { drawHero } from './hero.js';
import { createHeroMotion } from './heroMotion.js';
import { drawCheckpoint, drawGoals } from './landmarks.js';
import { drawLava } from './lava.js';
import { drawNpc } from './npc.js';
import { drawPickups } from './pickups.js';
import { drawEnemyShots, drawProjectiles } from './projectiles.js';
import { drawSolids } from './solids.js';
import { drawTiles } from './tiles.js';
import { drawVillageHouses, drawVillageNpcs, isVillageParty } from './village.js';
import { drawWaterOverlay } from './water.js';

export { createDeliveryAnimation } from './delivery.js';
export { loadSprites } from './spriteLoader.js';

// Oltre 2x la differenza non si vede e i telefoni ad alta densità rallentano.
const MAX_PIXEL_RATIO = 2;
// Dopo una pausa le particelle riprendono da dove erano, invece di saltare avanti.
const MAX_FRAME_SECONDS = 0.05;
// Scoppi ripetuti finché dura uno stato del mondo, con l'intervallo in secondi.
const REPEATED_BURSTS = [
  { burst: STEP_DUST, interval: 0.16, isOn: isRunningOnGround, place: heelOf },
  { burst: HERO_BUBBLES, interval: 0.45, isOn: ({ level }) => level.water, place: mouthOf },
  { burst: WALL_DUST, interval: 0.07, isOn: ({ player }) => Boolean(player.wallSide), place: wallContactOf },
  { burst: FRIEND_HEARTS, interval: 0.09, isOn: ({ friend }) => Boolean(friend), place: friendHeadOf },
  { burst: PARTY_FIREWORK, interval: 0.8, isOn: isVillageParty, place: randomSkyPoint },
];

export function createRenderer(canvas, sprites) {
  const ctx = canvas.getContext('2d');
  const effects = createEffects();
  const darkness = createDarkness();
  const readHeroMotion = createHeroMotion();
  let ambience = null;
  let currentWorld = null;
  let currentRun = null;
  let lampPositions = [];
  const secondsToBurst = REPEATED_BURSTS.map(() => 0);
  let previousDrawAt = performance.now();

  /** Adegua i pixel del canvas alla dimensione decisa dal CSS. */
  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    const width = Math.round((canvas.clientWidth || VIEW_WIDTH) * ratio);
    const height = Math.round((canvas.clientHeight || VIEW_HEIGHT) * ratio);
    // Riassegnare la misura cancella il canvas: lo si fa solo se è cambiata.
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
  }

  function enterWorld(world) {
    currentWorld = world;
    effects.clear();
    ambience = createAmbience(world.level.theme);
    lampPositions = findLampPositions(world);
  }

  function frameSeconds() {
    const now = performance.now();
    const elapsed = Math.min((now - previousDrawAt) / 1000, MAX_FRAME_SECONDS);
    previousDrawAt = now;
    return elapsed;
  }

  function draw(world, run) {
    if (world !== currentWorld) enterWorld(world);
    currentRun = run;
    const seconds = frameSeconds();
    effects.update(seconds);

    ctx.setTransform(canvas.width / VIEW_WIDTH, 0, 0, canvas.height / VIEW_HEIGHT, 0, 0);
    drawBackground(ctx, sprites, world);
    drawCalm(ctx, world);
    ctx.save();
    ctx.translate(-world.camera.x, 0);
    drawScenery(world);
    drawActors(world, run);
    addRepeatedBursts(world, seconds);
    ctx.restore();
    if (world.level.water) drawWaterOverlay(ctx, world);
    ambience.draw(ctx, seconds, world.camera.x);
    if (world.level.dark) darkness.draw(ctx, world);
    // Particelle e punteggi per ultimi: si devono leggere anche al buio.
    ctx.save();
    ctx.translate(-world.camera.x, 0);
    effects.draw(ctx, world.camera.x);
    ctx.restore();
  }

  /** Dal fondo verso l'alto: ciò che viene dopo copre ciò che viene prima. */
  function drawScenery(world) {
    drawLamps(ctx, sprites, world, lampPositions);
    drawStartSign(ctx, sprites, world);
    drawGoals(ctx, sprites, world);
    drawCheckpoint(ctx, world);
    drawVillageHouses(ctx, sprites, world);
    drawTiles(ctx, sprites, world);
    drawLava(ctx, world);
    drawDevices(ctx, sprites, world);
    drawSolids(ctx, sprites, world);
  }

  function drawActors(world, run) {
    drawHazards(ctx, sprites, world);
    drawNpc(ctx, sprites, world);
    drawVillageNpcs(ctx, sprites, world);
    drawPickups(ctx, sprites, world);
    drawEnemies(ctx, sprites, world);
    drawBoss(ctx, sprites, world);
    drawProjectiles(ctx, sprites, world);
    drawEnemyShots(ctx, sprites, world);
    drawFriend(ctx, sprites, world, run);
    const { squash, hasLanded } = readHeroMotion(world);
    if (hasLanded && !world.level.water) effects.addBurst(LANDING_DUST, feetOf(world));
    drawHero(ctx, sprites, world, run, squash);
  }

  function addRepeatedBursts(world, seconds) {
    if (world.status !== 'playing') return;
    REPEATED_BURSTS.forEach(({ burst, interval, isOn, place }, index) => {
      if (!isOn(world)) return;
      secondsToBurst[index] -= seconds;
      if (secondsToBurst[index] > 0) return;
      secondsToBurst[index] = interval;
      effects.addBurst(burst, place(world));
    });
  }

  /** Va chiamata dopo ogni passo di simulazione: un fotogramma può contenerne più d'uno. */
  function drawEvents(events) {
    events.forEach((event) => effects.addEvent(event, currentRun));
  }

  resize();
  return { draw, drawEvents, resize };
}

function isRunningOnGround({ level, player }) {
  return !level.water && player.onGround && player.pose === 'run';
}

function feetOf({ player }) {
  return { x: player.x + player.w / 2, y: player.y + player.h - 3 };
}

function heelOf({ player }) {
  return { x: player.x + player.w / 2 - player.facing * 18, y: player.y + player.h - 4 };
}

function mouthOf({ player }) {
  return { x: player.x + player.w / 2 + player.facing * 14, y: player.y + 12 };
}

function wallContactOf({ player }) {
  return { x: player.wallSide > 0 ? player.x + player.w : player.x, y: player.y + player.h - 14 };
}

function friendHeadOf({ friend, player }) {
  return { x: friend.x + player.w / 2, y: friend.y + 6 };
}

function randomSkyPoint({ camera }) {
  return { x: camera.x + Math.random() * VIEW_WIDTH, y: 60 + Math.random() * 150 };
}
