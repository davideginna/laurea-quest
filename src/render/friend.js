// "Abbraccio amico": l'altro eroe arriva di corsa, abbraccia chi gioca e se ne va.

import { HUG } from '../data/constants.js';
import { drawCape, hasCape } from './cape.js';
import { drawOutlined, heroHeightScale, runFrame } from './hero.js';
import { getSprite } from './spriteLookup.js';
import { drawGlow } from './view.js';

const EXTRA_DISTANCE = 12; // le figure sono più larghe delle hitbox: così si vedono entrambe
const FRIEND_OF = { occhiali: 'ricci', ricci: 'occhiali' };

export function drawFriend(ctx, sprites, world, run) {
  const { friend, player, time } = world;
  if (!friend) return;
  const friendId = FRIEND_OF[run.heroId];
  const heroX = player.x + player.w / 2;
  const x = friend.x + player.w / 2 + friend.side * EXTRA_DISTANCE;
  const isLeaving = friend.time > HUG.arriveTime + HUG.holdTime;
  const isHugging = friend.time >= HUG.arriveTime && !isLeaving;
  const image = getSprite(sprites, `hero-${friendId}-${isHugging ? 'throw' : runFrame(time)}`);
  const bottomY = friend.y + player.h;
  if (isHugging) drawGlow(ctx, (x + heroX) / 2, bottomY - 44, 130, 'rgba(255, 130, 170, 0.9)', 0.4);
  const options = { mirrored: isLeaving ? x < heroX : x > heroX };
  if (hasCape(friendId, isHugging ? 'throw' : 'run')) drawCape(ctx, x, bottomY, options, time);
  drawOutlined(ctx, image, x, bottomY, image.width * heroHeightScale(sprites, friendId), options);
}
