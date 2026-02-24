// ===============================
// Balloon System (Stable Version)
// ===============================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let balloons = [];
let particles = [];

// -------------------------------
// 初期化
// -------------------------------
function createBalloons(count) {
    balloons = [];
    const cols = 10;
    const rows = Math.ceil(count / cols);
    const spacingX = canvas.width / (cols + 1);
    const spacingY = canvas.height / (rows + 1);

    let index = 0;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (index >= count) break;

            balloons.push({
                x: spacingX * (c + 1),
                y: spacingY * (r + 1),
                w: 50,
                h: 70,
                color: getRandomColor(),
                alive: true,
                popping: false,
                popProgress: 0,
                popStartTime: null
            });

            index++;
        }
    }
}

// -------------------------------
// 描画ループ
// -------------------------------
function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    balloons.forEach(b => {
        if (!b.alive && !b.popping) return;

        if (b.popping) {
            drawPoppingBalloon(b, time);
        } else {
            drawBalloon(b.x, b.y, b.w, b.h, b.color, 1);
        }
    });

    updateParticles();

    requestAnimationFrame(draw);
}

// -------------------------------
// 通常風船描画
// -------------------------------
function drawBalloon(x, y, w, h, color, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;

    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.restore();
}

// -------------------------------
// ポップアニメーション
// -------------------------------
function drawPoppingBalloon(b, time) {
    if (b.popStartTime == null) {
        b.popStartTime = time;
    }

    b.popProgress = Math.min(1, (time - b.popStartTime) / 300);

    if (b.popProgress >= 1) {
        b.popping = false;
        b.alive = false;
        b.popStartTime = null;
        b.popProgress = 0;
        return;
    }

    const scale = 1 + b.popProgress * 1.5;
    const alpha = 1 - b.popProgress;

    drawBalloon(b.x, b.y, b.w * scale, b.h * scale, b.color, alpha);
}

// -------------------------------
// パーティクル
// -------------------------------
function spawnParticles(x, y, color) {
    const MAX_PARTICLES = 1200;

    if (particles.length > MAX_PARTICLES) {
        particles.splice(0, particles.length - MAX_PARTICLES);
    }

    const rgb = color.startsWith("#") ? hexToRgb(color) : color;

    for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 / 8) * i + Math.random() * 0.5;

        particles.push({
            x,
            y,
            vx: Math.cos(angle) * (2 + Math.random() * 3),
            vy: Math.sin(angle) * (2 + Math.random() * 3) - 2,
            size: 2 + Math.random() * 3,
            color: rgb,
            life: 1
        });
    }
}

function updateParticles() {
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1;
        p.life -= 0.03;
    });

    particles = particles.filter(p => p.life > 0);

    particles.forEach(p => {
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });
}

// -------------------------------
// 安定版ポップ処理（rAF同期）
// -------------------------------
function waitMs(ms) {
    return new Promise(resolve => {
        const start = performance.now();
        function tick(now) {
            if (now - start >= ms) {
                resolve();
            } else {
                requestAnimationFrame(tick);
            }
        }
        requestAnimationFrame(tick);
    });
}

async function popBalloons(count, onEachPop) {
    const alive = balloons.filter(b => b.alive);

    // シャッフル
    for (let i = alive.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [alive[i], alive[j]] = [alive[j], alive[i]];
    }

    const targets = alive.slice(0, Math.min(count, alive.length));

    if (targets.length === 0) return;

    const delay = Math.max(30, Math.min(200, Math.floor(2000 / targets.length)));

    for (let i = 0; i < targets.length; i++) {
        const b = targets[i];

        b.popping = true;
        b.popProgress = 0;
        b.popStartTime = null;

        spawnParticles(b.x, b.y, b.color);

        try {
            SoundManager.playPop();
        } catch (e) { }

        if (onEachPop) {
            onEachPop(targets.length - i - 1);
        }

        await waitMs(delay);
    }
}

// -------------------------------
// ユーティリティ
// -------------------------------
function hexToRgb(hex) {
    if (hex.length === 4) {
        hex = "#" + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
    }

    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    return `rgb(${r},${g},${b})`;
}

function getRandomColor() {
    const colors = ["#ff4d4d", "#4da6ff", "#66ff66", "#ffff66", "#ff66ff"];
    return colors[Math.floor(Math.random() * colors.length)];
}

// -------------------------------
// スタート
// -------------------------------
createBalloons(100);
requestAnimationFrame(draw);
