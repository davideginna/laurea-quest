// Che cosa si vede per ogni evento di gioco: scoppi di particelle, onde e scritte volanti.

import { hasUpgrade } from '../core/run.js';
import { HUG, SCORE, UPGRADE_EFFECTS, UPGRADE_IDS } from '../data/constants.js';

const CONFETTI = ['#ff5f7e', '#ffd84a', '#5ad1ff', '#7be36b', '#c88bff', '#ffffff'];

// count: particelle; speed: velocità massima; life: secondi; lift: spinta verso l'alto;
// spread: distanza iniziale dal centro; low: partono dai piedi invece che dal centro;
// shape 'heart': cuoricini invece di quadretti.
export const BURSTS = {
  jump: { count: 7, colours: ['#ffffff', '#d8d2c4'], speed: 70, life: 0.35, size: 5, gravity: 40, low: true },
  doubleJump: { count: 18, colours: ['#bdf0ff', '#6fd0ff', '#ffffff'], speed: 170, life: 0.5, size: 5, gravity: 120, low: true },
  throw: { count: 5, colours: ['#ffb3d0', '#ffe37a'], speed: 90, life: 0.3, size: 4 },
  coin: { count: 9, colours: ['#fff3a0', '#ffd21f', '#ffffff'], speed: 130, life: 0.45, size: 4, gravity: 150 },
  flower: { count: 12, colours: ['#ff8fb8', '#ffd0e0', '#7fd15a'], speed: 140, life: 0.6, size: 5 },
  heart: { count: 18, colours: ['#ff4b4b', '#ff9a9a', '#ffffff'], speed: 170, life: 0.8, size: 6, gravity: -40 },
  glass: { count: 16, colours: ['#ffe37a', '#fff6c8', '#ffb52e'], speed: 170, life: 0.7, size: 5 },
  extraLife: { count: 26, colours: ['#ff4b4b', '#ffd84a', '#ffffff'], speed: 220, life: 0.9, size: 6, gravity: 80 },
  enemyDefeated: { count: 20, colours: ['#5a3a2c', '#c98d5a', '#ffffff', '#ffd84a'], speed: 220, life: 0.6, size: 6, lift: 60 },
  hurt: { count: 18, colours: ['#ff3b3b', '#ffffff', '#ff9a4a'], speed: 230, life: 0.55, size: 6 },
  shieldBreak: { count: 28, colours: ['#bdf0ff', '#5ab8ff', '#ffffff'], speed: 260, life: 0.7, size: 6, spread: 30 },
  checkpoint: { count: 26, colours: ['#7be36b', '#ffd84a', '#ffffff'], speed: 200, life: 0.9, size: 5, lift: 120 },
  levelComplete: { count: 110, colours: CONFETTI, speed: 380, life: 2.2, size: 7, lift: 260, gravity: 260, spread: 40 },
  gameOver: { count: 40, colours: ['#ffffff', '#b8bfe8', '#6f78b8'], speed: 200, life: 1.2, size: 6, gravity: -60 },
  piece: { count: 40, colours: ['#fff6c8', '#ffd84a', '#ffffff', '#c88bff'], speed: 240, life: 1.1, size: 6, lift: 60, gravity: 60 },
  npcMet: { count: 14, colours: ['#ffb3d0', '#ffffff'], speed: 120, life: 0.8, size: 5, gravity: -60 },
  buttonDown: { count: 8, colours: ['#a6f58c', '#ffffff'], speed: 110, life: 0.35, size: 4 },
  doorOpen: { count: 26, colours: ['#ffd84a', '#c9a26a', '#ffffff'], speed: 190, life: 0.7, size: 6, spread: 26 },
  spring: { count: 12, colours: ['#ffffff', '#ffe37a', '#ff8fb8'], speed: 170, life: 0.4, size: 5, lift: 80 },
  pipe: { count: 16, colours: ['#a6f58c', '#5ac86a', '#ffffff'], speed: 150, life: 0.5, size: 6, lift: 60 },
  blockPush: { count: 6, colours: ['#d8c8a8', '#a08868'], speed: 60, life: 0.35, size: 5, spread: 22, low: true },
  blocksReset: { count: 24, colours: ['#c88bff', '#8fd0ff', '#ffffff'], speed: 200, life: 0.6, size: 5, gravity: 0 },
  cloudFade: { count: 16, colours: ['#ffffff', '#d3e2fa', '#a5bbe8'], speed: 90, life: 0.7, size: 8, spread: 22, gravity: -30 },
  laserOn: { count: 6, colours: ['#ff5a78', '#ffc0cc'], speed: 90, life: 0.25, size: 3 },
  enemyShot: { count: 6, colours: ['#ff7a4a', '#ffe37a'], speed: 90, life: 0.3, size: 4 },
  armorBlocked: { count: 12, colours: ['#ffffff', '#c5cadd', '#ffe37a'], speed: 240, life: 0.3, size: 4 },
  bossHit: { count: 34, colours: ['#ffffff', '#ffd84a', '#ff7a4a'], speed: 300, life: 0.6, size: 7, spread: 30 },
  bossAttack: { count: 14, colours: ['#ff5a4a', '#ffb070'], speed: 160, life: 0.4, size: 5, spread: 40 },
  bossDefeated: { count: 130, colours: CONFETTI, speed: 420, life: 1.8, size: 8, lift: 160, gravity: 300, spread: 60 },
  cannon: { count: 34, colours: ['#ffffff', '#ffd84a', '#ff8a3a', '#8a8494'], speed: 280, life: 0.6, size: 8, spread: 16, gravity: -40 },
  lever: { count: 14, colours: ['#a0dcff', '#ffc0a0', '#ffffff'], speed: 160, life: 0.45, size: 5 },
  key: { count: 20, colours: ['#fff3a0', '#ffd21f', '#ffffff'], speed: 180, life: 0.7, size: 5, gravity: 80 },
  lockOpen: { count: 34, colours: ['#ffd84a', '#c9a26a', '#ffffff'], speed: 230, life: 0.8, size: 7, spread: 26 },
  blockSlide: { count: 14, colours: ['#d8f4ff', '#ffffff', '#9ad4f0'], speed: 150, life: 0.45, size: 5, spread: 20, low: true },
  fragileBreak: { count: 34, colours: ['#c98d5a', '#8a5a38', '#f0c890', '#ffffff'], speed: 280, life: 0.8, size: 9, lift: 90, spread: 22 },
  dash: { count: 16, colours: ['#ffffff', '#8ff0ff', '#5ab8ff'], speed: 130, life: 0.4, size: 5, gravity: 0, spread: 18 },
  slam: { count: 34, colours: ['#ffffff', '#ffd84a', '#d8c8a8'], speed: 300, life: 0.55, size: 7, lift: 60, spread: 24, low: true },
  wallJump: { count: 12, colours: ['#ffffff', '#d8d2c4', '#bdf0ff'], speed: 150, life: 0.4, size: 5, gravity: 80 },
  hug: { count: 46, colours: ['#ff4b7a', '#ff9ab8', '#ffffff'], speed: 280, life: 1.4, size: 15, gravity: -90, spread: 30, shape: 'heart' },
  enemyFrozen: { count: 22, colours: ['#ffffff', '#a8e4ff', '#58b8ff'], speed: 170, life: 0.6, size: 6, spread: 20, gravity: 60 },
  shieldReturn: { count: 24, colours: ['#bdf0ff', '#5ab8ff', '#ffffff'], speed: 150, life: 0.7, size: 5, spread: 44, gravity: -40 },
  secondChance: { count: 44, colours: ['#ff4b7a', '#ffd84a', '#ffffff'], speed: 260, life: 1.2, size: 13, gravity: -60, shape: 'heart' },
  calmStart: { count: 22, colours: ['#d8ecff', '#9ac0ff', '#ffffff'], speed: 200, life: 0.9, size: 5, gravity: 0 },
  calmEnd: { count: 10, colours: ['#d8ecff', '#ffffff'], speed: 120, life: 0.4, size: 4, gravity: 0 },
  delivery: { count: 90, colours: CONFETTI, speed: 270, life: 1.9, size: 7, lift: 90, gravity: 190, spread: 40 },
};

// Cerchi che si allargano. isFlat: schiacciati a terra come un'onda d'urto.
export const WAVES = {
  slam: { radius: 170, life: 0.4, colour: '#ffe9a0', isFlat: true },
  secondChance: { radius: 220, life: 0.6, colour: '#ffb3d0' },
  hug: { radius: HUG.radius, life: 0.7, colour: '#ff9ab8' },
  calmStart: { radius: 620, life: 0.8, colour: '#b8d8ff' },
  bossAttack: { radius: 150, life: 0.35, colour: '#ff5a4a' },
  cannon: { radius: 80, life: 0.3, colour: '#ffd84a' },
};

// Questi non nascono da un evento: li chiede il renderer a intervalli finché dura lo stato.
export const HERO_BUBBLES = { count: 2, colours: ['#c4f4ff', '#ffffff'], speed: 24, life: 1.1, size: 5, gravity: -130, spread: 12 };

export const STEP_DUST = { count: 2, colours: ['#ffffff', '#d8d2c4'], speed: 35, life: 0.35, size: 5, gravity: -30, spread: 6 };
export const LANDING_DUST = { count: 14, colours: ['#ffffff', '#d8d2c4'], speed: 120, life: 0.4, size: 6, gravity: 160, lift: 30, spread: 16 };
export const WALL_DUST = { count: 2, colours: ['#ffffff', '#d8d2c4'], speed: 40, life: 0.45, size: 5, gravity: -50, spread: 6 };
export const FRIEND_HEARTS = { count: 2, colours: ['#ff4b7a', '#ff9ab8'], speed: 60, life: 0.9, size: 12, gravity: -120, spread: 26, shape: 'heart' };
export const PARTY_FIREWORK = { count: 30, colours: CONFETTI, speed: 230, life: 1.3, size: 6, gravity: 130 };

/** Un tubo sbuffa sia all'entrata sia all'uscita; tutto il resto accade in un punto solo. */
export function burstPositions(event) {
  if (event.type === 'pipe') return [event, { x: event.toX, y: event.toY }];
  return [event];
}

export function popupFor(event, run) {
  const has = (upgradeId) => run !== null && hasUpgrade(run, upgradeId);
  switch (event.type) {
    case 'coin':
      return { text: `+${SCORE.coin * (has(UPGRADE_IDS.doubleCoins) ? UPGRADE_EFFECTS.coinMultiplier : 1)}`, colour: '#ffe14a' };
    case 'glass':
      return { text: `+${SCORE.glass}`, colour: '#ffe9a0' };
    case 'enemyDefeated':
      return { text: `+${SCORE.enemy * (has(UPGRADE_IDS.chainToast) ? UPGRADE_EFFECTS.enemyScoreMultiplier : 1)}`, colour: '#ffffff' };
    case 'flower':
      return { text: 'Fiori!', colour: '#ffb3d0' };
    case 'heart':
      return { text: 'Cuore!', colour: '#ff8a8a' };
    case 'extraLife':
      return { text: 'Vita in più!', colour: '#ff8a8a', size: 24, raise: 26 };
    case 'checkpoint':
      return { text: 'Checkpoint!', colour: '#a6f58c', size: 22, raise: 50 };
    case 'shieldBreak':
      return { text: 'Scudo rotto!', colour: '#bdf0ff', size: 20, raise: 40 };
    case 'piece':
      return event.isGhost ? { text: 'Già tuo!', colour: '#c5cadd' } : { text: `Pezzo trovato! +${SCORE.piece}`, colour: '#fff0a0', size: 24, raise: 30 };
    case 'doorOpen':
      return { text: 'Porta aperta!', colour: '#ffe37a', raise: 34 };
    case 'blocksReset':
      return { text: 'Blocchi a posto!', colour: '#d9c0ff', raise: 44 };
    case 'key':
      return { text: 'Chiave!', colour: '#ffe14a', size: 24, raise: 26 };
    case 'lockOpen':
      return { text: 'Aperto!', colour: '#ffe37a', size: 24, raise: 30 };
    case 'enemyFrozen':
      return { text: 'Congelato!', colour: '#bdeaff', size: 22, raise: 34 };
    case 'shieldReturn':
      return { text: 'Scudo di riserva!', colour: '#bdf0ff', size: 22, raise: 44 };
    case 'secondChance':
      return { text: 'Seconda possibilità!', colour: '#ffb3d0', size: 28, raise: 60 };
    case 'hug':
      return { text: 'Abbraccio!', colour: '#ffb3d0', size: 30, raise: 60 };
    case 'calmStart':
      return { text: 'Calma...', colour: '#cfe4ff', size: 26, raise: 50 };
    case 'armorBlocked':
      return { text: 'Usa i fiori!', colour: '#c5cadd', raise: 30 };
    case 'bossHit':
      return { text: 'Colpito!', colour: '#ffb070', size: 24, raise: 60 };
    case 'bossDefeated':
      return { text: `+${SCORE.boss}`, colour: '#ffe14a', size: 34, raise: 40 };
    default:
      return null;
  }
}
