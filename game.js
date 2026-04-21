const canvas = document.getElementById("arena");
const ctx = canvas.getContext("2d");
const hp1El = document.getElementById("hp1");
const hp2El = document.getElementById("hp2");
const statusEl = document.getElementById("status");
const restartButton = document.getElementById("restart");
const demoButton = document.getElementById("demo");

const gravity = 0.62;
const floorY = 420;
const keys = new Set();
let winner = null;
let screenShake = 0;
let frame = 0;
let demoMode = false;
let winnerFrame = 0;

function makeFighter(config) {
  return {
    name: config.name,
    x: config.x,
    y: floorY - 110,
    vx: 0,
    vy: 0,
    width: 62,
    height: 110,
    color: config.color,
    accent: config.accent,
    facing: config.facing,
    hp: 100,
    speed: 4.8,
    jumpStrength: 14,
    attackTimer: 0,
    cooldownTimer: 0,
    hurtTimer: 0,
    controls: config.controls,
  };
}

function buildPlayers() {
  return [
    makeFighter({
      name: "劍豪・蒼牙",
      x: 170,
      color: "#3f96ff",
      accent: "#81ecff",
      facing: 1,
      controls: { left: "a", right: "d", jump: "w", attack: "f" },
    }),
    makeFighter({
      name: "巫刃・紅月",
      x: 725,
      color: "#ff4f78",
      accent: "#ffc4df",
      facing: -1,
      controls: { left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", attack: "/" },
    }),
  ];
}

let [p1, p2] = buildPlayers();

function resetGame() {
  [p1, p2] = buildPlayers();
  winner = null;
  screenShake = 0;
  winnerFrame = 0;
  statusEl.textContent = demoMode ? "DEMO READY" : "READY";
  updateHpDisplay();
}

function keyPressed(keyName) {
  return keys.has(keyName);
}

function updatePlayer(player, intent = null) {
  if (winner) return;

  const leftPressed = intent ? intent.left : keyPressed(player.controls.left);
  const rightPressed = intent ? intent.right : keyPressed(player.controls.right);
  const jumpPressed = intent ? intent.jump : keyPressed(player.controls.jump);
  const attackPressed = intent ? intent.attack : keyPressed(player.controls.attack);

  player.vx = 0;
  if (leftPressed) {
    player.vx = -player.speed;
    player.facing = -1;
  }
  if (rightPressed) {
    player.vx = player.speed;
    player.facing = 1;
  }

  if (jumpPressed && player.y + player.height >= floorY) {
    player.vy = -player.jumpStrength;
  }

  if (attackPressed && player.cooldownTimer <= 0) {
    player.attackTimer = 12;
    player.cooldownTimer = 26;
  }

  player.x += player.vx;
  player.vy += gravity;
  player.y += player.vy;

  if (player.y + player.height >= floorY) {
    player.y = floorY - player.height;
    player.vy = 0;
  }

  player.x = Math.max(20, Math.min(canvas.width - player.width - 20, player.x));

  if (player.attackTimer > 0) player.attackTimer -= 1;
  if (player.cooldownTimer > 0) player.cooldownTimer -= 1;
  if (player.hurtTimer > 0) player.hurtTimer -= 1;
}

function hitbox(player) {
  const attackLength = 42;
  const x = player.facing > 0 ? player.x + player.width - 8 : player.x - attackLength + 8;
  return { x, y: player.y + 28, width: attackLength, height: player.height - 40 };
}

function bodyBox(player) {
  return { x: player.x + 8, y: player.y + 6, width: player.width - 16, height: player.height - 8 };
}

function intersects(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function applyAttack(attacker, defender) {
  if (attacker.attackTimer !== 10) return;

  if (intersects(hitbox(attacker), bodyBox(defender))) {
    defender.hp = Math.max(0, defender.hp - 10);
    defender.x += attacker.facing * 20;
    defender.hurtTimer = 8;
    screenShake = 8;

    if (defender.hp <= 0) {
      winner = attacker.name;
      winnerFrame = frame;
      statusEl.textContent = `🏆 ${attacker.name} WIN`;
    } else {
      statusEl.textContent = `${attacker.name} HIT!`;
    }

    updateHpDisplay();
  }
}

function updateHpDisplay() {
  hp1El.style.width = `${p1.hp}%`;
  hp2El.style.width = `${p2.hp}%`;
}

function getDemoIntent(player, target) {
  const distance = target.x - player.x;
  const absDistance = Math.abs(distance);
  const inRange = absDistance < 95;

  return {
    left: distance < -22,
    right: distance > 22,
    jump: Math.random() < 0.012 && player.y + player.height >= floorY,
    attack: inRange && Math.random() < 0.45,
  };
}

function drawBackground() {
  const horizon = floorY - 42;

  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#1d1b52");
  sky.addColorStop(0.45, "#4c2b78");
  sky.addColorStop(0.8, "#8e355f");
  sky.addColorStop(1, "#ba6b6f");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, floorY);

  const moonGlow = ctx.createRadialGradient(canvas.width / 2, 102, 10, canvas.width / 2, 102, 90);
  moonGlow.addColorStop(0, "#ffe4a0cc");
  moonGlow.addColorStop(1, "#ffe4a000");
  ctx.fillStyle = moonGlow;
  ctx.fillRect(canvas.width / 2 - 90, 12, 180, 180);

  ctx.fillStyle = "#ffd08f";
  ctx.beginPath();
  ctx.arc(canvas.width / 2, 104, 45, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#f28f8a66";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const y = 92 + i * 8;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 34, y);
    ctx.lineTo(canvas.width / 2 + 34, y);
    ctx.stroke();
  }

  ctx.fillStyle = "#0f1230d6";
  for (let i = 0; i < 24; i += 1) {
    const x = i * 44 + (frame * 0.16) % 44;
    const w = 24 + (i % 3) * 16;
    const h = 42 + ((i * 13) % 90);
    ctx.fillRect(x, horizon - h, w, h);

    const lit = (i * 7 + Math.floor(frame / 14)) % 5 === 0;
    if (lit) {
      ctx.fillStyle = "#8ad6ff99";
      ctx.fillRect(x + 4, horizon - h + 8, 4, 4);
      ctx.fillRect(x + 12, horizon - h + 16, 4, 4);
      ctx.fillStyle = "#0f1230d6";
    }
  }

  const floorGrad = ctx.createLinearGradient(0, horizon, 0, canvas.height);
  floorGrad.addColorStop(0, "#1a2347");
  floorGrad.addColorStop(1, "#060911");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, horizon, canvas.width, canvas.height - horizon);

  ctx.strokeStyle = "#57f5ff55";
  ctx.lineWidth = 1;
  for (let y = horizon + 12; y <= canvas.height; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "#57f5ff33";
  for (let x = canvas.width / 2; x <= canvas.width + 60; x += 48) {
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, horizon + 6);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let x = canvas.width / 2; x >= -60; x -= 48) {
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, horizon + 6);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
}


function drawAtmosphere() {
  // floating dust / glow particles
  for (let i = 0; i < 26; i += 1) {
    const t = frame * 0.012 + i * 0.71;
    const x = ((Math.sin(t * 0.7) + 1) * 0.5) * canvas.width;
    const y = 44 + ((Math.cos(t) + 1) * 0.5) * (floorY - 80);
    const r = 1 + (i % 3) * 0.8;
    ctx.fillStyle = `rgba(170, 220, 255, ${0.08 + (i % 4) * 0.03})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // vignette
  const v = ctx.createRadialGradient(canvas.width / 2, floorY / 2, 120, canvas.width / 2, floorY / 2, canvas.width * 0.72);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4,6,14,0.34)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawFighter(player) {
  const slash = player.attackTimer > 0 ? 18 : 0;
  const wobble = Math.sin(frame * 0.15 + player.x * 0.008) * 1.5;
  const centerX = player.x + player.width / 2;
  const armDir = player.facing;

  ctx.save();
  if (player.hurtTimer > 0) {
    ctx.globalAlpha = 0.65 + (player.hurtTimer % 2) * 0.25;
  }

  ctx.fillStyle = "#0000004d";
  ctx.beginPath();
  ctx.ellipse(centerX, floorY + 4, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const bodyGrad = ctx.createLinearGradient(player.x, player.y + 30, player.x, player.y + 108);
  bodyGrad.addColorStop(0, player.color);
  bodyGrad.addColorStop(1, "#1b2145");

  ctx.fillStyle = "#1a1936";
  ctx.beginPath();
  ctx.moveTo(player.x + 12, player.y + 76 + wobble);
  ctx.lineTo(player.x + player.width - 12, player.y + 76 + wobble);
  ctx.lineTo(player.x + player.width - 6, player.y + 108 + wobble);
  ctx.lineTo(player.x + 6, player.y + 108 + wobble);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(player.x + 10, player.y + 36 + wobble);
  ctx.lineTo(player.x + player.width - 10, player.y + 36 + wobble);
  ctx.lineTo(player.x + player.width - 15, player.y + 80 + wobble);
  ctx.lineTo(player.x + 15, player.y + 80 + wobble);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#ffffff2b";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(player.x + 14, player.y + 44 + wobble);
  ctx.lineTo(player.x + player.width - 14, player.y + 44 + wobble);
  ctx.stroke();

  ctx.fillStyle = player.accent;
  ctx.fillRect(player.x + 20, player.y + 58 + wobble, player.width - 40, 10);
  ctx.fillRect(player.x + 26, player.y + 44 + wobble, player.width - 52, 8);

  ctx.fillStyle = "#101020";
  ctx.fillRect(player.x + 16, player.y + 82 + wobble, 10, 4);
  ctx.fillRect(player.x + player.width - 26, player.y + 82 + wobble, 10, 4);

  ctx.fillStyle = "#ffe8cd";
  ctx.beginPath();
  ctx.arc(centerX, player.y + 18 + wobble, 13, 0, Math.PI * 2);
  ctx.fill();

  const hairGrad = ctx.createLinearGradient(centerX, player.y + 3 + wobble, centerX, player.y + 20 + wobble);
  hairGrad.addColorStop(0, "#3b2a50");
  hairGrad.addColorStop(1, "#1a1025");
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.arc(centerX - armDir * 2, player.y + 12 + wobble, 11, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = player.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - 10, player.y + 16 + wobble);
  ctx.lineTo(centerX + 10, player.y + 16 + wobble);
  ctx.stroke();

  ctx.fillStyle = "#120d16";
  ctx.fillRect(centerX + armDir * 3, player.y + 18 + wobble, 3, 3);
  ctx.fillRect(centerX + armDir * 1, player.y + 26 + wobble, 5, 2);

  ctx.strokeStyle = "#101020";
  ctx.lineWidth = 3;
  const armBaseY = player.y + 46 + wobble;

  ctx.beginPath();
  ctx.moveTo(centerX, armBaseY);
  ctx.lineTo(centerX + armDir * (20 + slash), armBaseY + 8);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(centerX - armDir * 4, armBaseY + 8);
  ctx.lineTo(centerX - armDir * 17, armBaseY + 20);
  ctx.stroke();

  const swordStartX = centerX + armDir * (22 + slash);
  const swordStartY = armBaseY + 8;
  const swordLen = 28;
  const bladeGrad = ctx.createLinearGradient(swordStartX, swordStartY, swordStartX + armDir * swordLen, swordStartY - 6);
  bladeGrad.addColorStop(0, "#f4f8ff");
  bladeGrad.addColorStop(1, "#9dc4ff");
  ctx.strokeStyle = bladeGrad;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(swordStartX, swordStartY);
  ctx.lineTo(swordStartX + armDir * swordLen, swordStartY - 6);
  ctx.stroke();

  ctx.strokeStyle = "#ffffff99";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(swordStartX + armDir * 2, swordStartY - 1);
  ctx.lineTo(swordStartX + armDir * (swordLen - 2), swordStartY - 6);
  ctx.stroke();

  ctx.strokeStyle = "#f9cc68";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(swordStartX + armDir * 2, swordStartY - 1);
  ctx.lineTo(swordStartX - armDir * 4, swordStartY + 3);
  ctx.stroke();

  ctx.strokeStyle = "#101020";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(centerX - 8, player.y + 84 + wobble);
  ctx.lineTo(centerX - 12, player.y + 109 + wobble);
  ctx.moveTo(centerX + 8, player.y + 84 + wobble);
  ctx.lineTo(centerX + 12, player.y + 109 + wobble);
  ctx.stroke();

  if (player.attackTimer > 0) {
    const hb = hitbox(player);
    const flash = 0.32 + Math.sin(frame * 0.7) * 0.22;
    const slashGrad = ctx.createRadialGradient(
      hb.x + hb.width / 2,
      hb.y + hb.height / 2,
      4,
      hb.x + hb.width / 2,
      hb.y + hb.height / 2,
      hb.width,
    );
    slashGrad.addColorStop(0, `rgba(255, 255, 255, ${flash})`);
    slashGrad.addColorStop(1, `rgba(134, 214, 255, ${flash * 0.15})`);
    ctx.fillStyle = slashGrad;
    ctx.beginPath();
    ctx.ellipse(
      hb.x + hb.width / 2,
      hb.y + hb.height / 2,
      hb.width * 0.8,
      hb.height * 0.45,
      player.facing * -0.45,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  ctx.restore();
}

function gameLoop() {
  frame += 1;

  const intent1 = demoMode ? getDemoIntent(p1, p2) : null;
  const intent2 = demoMode ? getDemoIntent(p2, p1) : null;

  updatePlayer(p1, intent1);
  updatePlayer(p2, intent2);
  applyAttack(p1, p2);
  applyAttack(p2, p1);

  if (!winner && frame % 120 === 0) {
    statusEl.textContent = demoMode ? "DEMO FIGHT" : "FIGHT";
  }

  if (demoMode && winner && frame - winnerFrame > 85) {
    resetGame();
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const shakeX = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;
  const shakeY = screenShake > 0 ? (Math.random() - 0.5) * (screenShake * 0.6) : 0;

  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawBackground();
  drawAtmosphere();
  drawFighter(p1);
  drawFighter(p2);
  drawAtmosphere();
  ctx.restore();

  if (screenShake > 0) screenShake -= 1;

  requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  keys.add(key);

  if (["ArrowUp", "ArrowLeft", "ArrowRight", "/"].includes(event.key)) {
    event.preventDefault();
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  keys.delete(key);
});

restartButton.addEventListener("click", resetGame);

demoButton.addEventListener("click", () => {
  demoMode = !demoMode;
  demoButton.textContent = `展示模式：${demoMode ? "開" : "關"}`;
  resetGame();
});

resetGame();
requestAnimationFrame(gameLoop);
