// Elasticità dell'eroe: respiro da fermo, allungo in salto, schiacciata all'atterraggio.
//
// Ricorda com'era l'eroe al disegno precedente; il mondo si legge soltanto.

const LANDING_SECONDS = 0.14;
const LANDING_MIN_FALL_SPEED = 250; // i gradini e i sobbalzi non contano
const LANDING_SQUASH = 0.16;
const STRETCH_PER_SPEED = 0.00012;
const MAX_STRETCH = 0.09;
const BREATH = { speed: 2.6, amount: 0.012 };

export function createHeroMotion() {
  const memory = new WeakMap(); // eroe → { onGround, fallSpeed, landedAt }

  /** squash > 1 schiaccia, < 1 allunga; hasLanded è vero solo nel fotogramma dell'atterraggio. */
  return function read({ player, time }) {
    const before = memory.get(player) ?? { onGround: player.onGround, fallSpeed: 0, landedAt: -Infinity };
    const hasLanded = player.onGround && !before.onGround && before.fallSpeed > LANDING_MIN_FALL_SPEED;
    const now = {
      onGround: player.onGround,
      fallSpeed: player.onGround ? 0 : player.vy,
      landedAt: hasLanded ? time : before.landedAt,
    };
    memory.set(player, now);
    return { squash: squashOf(player, time, now.landedAt), hasLanded };
  };
}

function squashOf(player, time, landedAt) {
  if (player.isSlamming) return 0.9;
  const sinceLanding = time - landedAt;
  if (sinceLanding >= 0 && sinceLanding < LANDING_SECONDS) {
    return 1 + LANDING_SQUASH * (1 - sinceLanding / LANDING_SECONDS);
  }
  if (!player.onGround) return 1 - Math.min(MAX_STRETCH, Math.abs(player.vy) * STRETCH_PER_SPEED);
  if (player.pose === 'idle') return 1 + Math.sin(time * BREATH.speed) * BREATH.amount;
  return 1;
}
