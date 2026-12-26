// Mantello rosso del riccio, come in copertina. Si disegna dietro allo sprite, a colonnine
// larghe quanto i "pixel" della figura, e sventola quando l'eroe si muove.

const COLUMNS = 23;
const STEP = 3;
const SHOULDER = { x: -4, y: -57 }; // rispetto ai piedi, con la figura rivolta a destra
const OUTLINE = '#0a081c';
const CLOTH = '#c8372d';
const LINING = '#8e1f27';

/** Il mantello di chi lo porta: solo il riccio, e solo nelle pose in cui lo ha anche l'altro. */
export function hasCape(heroId, pose) {
  return heroId === 'ricci' && pose !== 'idle';
}

/** `lift` alza (negativo) o abbassa la coda, in pixel per colonna. */
export function drawCape(ctx, centreX, bottomY, { mirrored = false, tilt = 0, squash = 1 } = {}, time = 0, lift = 0) {
  ctx.save();
  ctx.translate(centreX, bottomY);
  if (tilt) ctx.rotate(tilt);
  ctx.scale(mirrored ? -squash : squash, 1 / squash);
  const columns = Array.from({ length: COLUMNS }, (_, index) => columnAt(index, time, lift));
  ctx.fillStyle = OUTLINE;
  for (const { x, y, height } of columns) ctx.fillRect(x - 2, y - 2, STEP + 4, height + 4);
  for (const { x, y, height } of columns) {
    ctx.fillStyle = CLOTH;
    ctx.fillRect(x, y, STEP, height);
    ctx.fillStyle = LINING;
    ctx.fillRect(x, y + Math.round(height * 0.62), STEP, height - Math.round(height * 0.62));
  }
  ctx.restore();
}

function columnAt(index, time, lift) {
  const far = index / (COLUMNS - 1);
  const wave = Math.sin(time * 11 - index * 0.45) * 5 * far;
  // Si allarga scendendo dalle spalle e finisce a punta.
  const height = Math.round(14 + Math.sin(far * Math.PI) * 17 - far * 9);
  return { x: SHOULDER.x - (index + 1) * STEP, y: Math.round(SHOULDER.y + index * (lift + 0.15) + wave), height };
}
