// Сонный Барашек - медитативная игра
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Размеры экрана
let W, H;
function resize() {
    W = canvas.width = window.innerWidth * devicePixelRatio;
    H = canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
}
resize();
window.addEventListener('resize', resize);

// Состояние игры
const state = {
    time: 0,
    sleepiness: 0, // 0 - бодр, 1 - спит
    dreamsCollected: 0,
    startTime: Date.now()
};

// Барашек
const sheep = {
    x: 0, y: 0,
    targetX: 0, targetY: 0,
    speed: 0.3,
    size: 30,
    wool: [],
    breathPhase: 0
};

// Генерация шерсти
for (let i = 0; i < 20; i++) {
    sheep.wool.push({
        angle: (i / 20) * Math.PI * 2,
        dist: 15 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2
    });
}

// Сны (светящиеся облачка)
const dreams = [];
for (let i = 0; i < 8; i++) {
    dreams.push({
        x: (Math.random() - 0.5) * 800,
        y: (Math.random() - 0.5) * 600,
        size: 20 + Math.random() * 15,
        phase: Math.random() * Math.PI * 2,
        collected: false
    });
}

// Снежинки
const snowflakes = [];
for (let i = 0; i < 100; i++) {
    snowflakes.push({
        x: Math.random() * 2000 - 1000,
        y: Math.random() * 2000 - 1000,
        size: 2 + Math.random() * 4,
        speed: 0.5 + Math.random() * 1,
        phase: Math.random() * Math.PI * 2
    });
}

// Елочки
const trees = [];
for (let i = 0; i < 15; i++) {
    trees.push({
        x: (Math.random() - 0.5) * 1000,
        y: (Math.random() - 0.5) * 800,
        size: 40 + Math.random() * 30
    });
}

// Управление
let touchX = 0, touchY = 0;
let isTouching = false;

canvas.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    touchX = (t.clientX - window.innerWidth/2) * devicePixelRatio;
    touchY = (t.clientY - window.innerHeight/2) * devicePixelRatio;
    isTouching = true;
    document.getElementById('ui').style.opacity = '0';
});

canvas.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    touchX = (t.clientX - window.innerWidth/2) * devicePixelRatio;
    touchY = (t.clientY - window.innerHeight/2) * devicePixelRatio;
});

canvas.addEventListener('touchend', () => {
    isTouching = false;
});

// Мышь для теста на ПК
canvas.addEventListener('mousemove', (e) => {
    touchX = (e.clientX - window.innerWidth/2) * devicePixelRatio;
    touchY = (e.clientY - window.innerHeight/2) * devicePixelRatio;
});

// Отрисовка барашка
function drawSheep(ctx, x, y, time) {
    const breath = Math.sin(time * 0.002) * 0.1 + 1;
    const s = sheep.size * breath;

    // Тело (пушистое облако)
    ctx.fillStyle = 'rgba(255, 250, 240, 0.9)';
    ctx.beginPath();

    for (let w of sheep.wool) {
        const wx = x + Math.cos(w.angle + time * 0.001) * w.dist * breath;
        const wy = y + Math.sin(w.angle + time * 0.001) * w.dist * breath;
        ctx.arc(wx, wy, s * 0.6, 0, Math.PI * 2);
    }
    ctx.fill();

    // Голова
    ctx.fillStyle = 'rgba(60, 50, 60, 0.9)';
    ctx.beginPath();
    ctx.ellipse(x + s * 0.3, y - s * 0.2, s * 0.4, s * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    // Глаза (закрытые, сонные)
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + s * 0.2, y - s * 0.25, s * 0.1, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + s * 0.45, y - s * 0.25, s * 0.1, 0, Math.PI);
    ctx.stroke();

    // Ножки
    ctx.fillStyle = 'rgba(60, 50, 60, 0.8)';
    const legOffset = Math.sin(time * 0.003) * 3;
    ctx.fillRect(x - s * 0.3, y + s * 0.5, 4, 10 + legOffset);
    ctx.fillRect(x + s * 0.2, y + s * 0.5, 4, 10 - legOffset);
}

// Отрисовка сна
function drawDream(ctx, dream, time) {
    if (dream.collected) return;

    const float = Math.sin(time * 0.002 + dream.phase) * 10;
    const glow = Math.sin(time * 0.003 + dream.phase) * 0.3 + 0.7;

    // Свечение
    const grad = ctx.createRadialGradient(
        dream.x, dream.y + float, 0,
        dream.x, dream.y + float, dream.size * 2
    );
    grad.addColorStop(0, `rgba(200, 220, 255, ${0.4 * glow})`);
    grad.addColorStop(1, 'rgba(200, 220, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(dream.x, dream.y + float, dream.size * 2, 0, Math.PI * 2);
    ctx.fill();

    // Облачко
    ctx.fillStyle = `rgba(255, 255, 255, ${0.8 * glow})`;
    ctx.beginPath();
    ctx.arc(dream.x - dream.size * 0.3, dream.y + float, dream.size * 0.4, 0, Math.PI * 2);
    ctx.arc(dream.x + dream.size * 0.3, dream.y + float, dream.size * 0.4, 0, Math.PI * 2);
    ctx.arc(dream.x, dream.y + float - dream.size * 0.2, dream.size * 0.5, 0, Math.PI * 2);
    ctx.fill();
}

// Главный цикл
function animate(time) {
    state.time = time;

    // Затемнение со временем (сонность)
    const elapsed = (Date.now() - state.startTime) / 1000;
    state.sleepiness = Math.min(1, elapsed / 300); // 5 минут до полного сна

    // Фон - градиент ночи
    const darkness = 0.2 + state.sleepiness * 0.3;
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, `rgba(${30 - darkness*20}, ${20 - darkness*10}, ${50 - darkness*20}, 1)`);
    grad.addColorStop(1, `rgba(${60 - darkness*30}, ${40 - darkness*20}, ${90 - darkness*40}, 1)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Северное сияние
    ctx.save();
    ctx.globalAlpha = 0.1 + Math.sin(time * 0.0005) * 0.05;
    const aurora = ctx.createLinearGradient(0, 0, W, 0);
    aurora.addColorStop(0, 'rgba(100, 255, 200, 0)');
    aurora.addColorStop(0.5, 'rgba(100, 255, 200, 0.3)');
    aurora.addColorStop(1, 'rgba(100, 255, 200, 0)');
    ctx.fillStyle = aurora;
    ctx.fillRect(0, 0, W, H * 0.3);
    ctx.restore();

    // Смещение мира (камера следует за барашком)
    const camX = W/2 - sheep.x;
    const camY = H/2 - sheep.y;

    ctx.save();
    ctx.translate(camX, camY);

    // Снег (земля)
    ctx.fillStyle = 'rgba(240, 240, 250, 0.9)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 2000, 1500, 0, 0, Math.PI * 2);
    ctx.fill();

    // Елочки
    for (let tree of trees) {
        ctx.fillStyle = 'rgba(40, 60, 40, 0.8)';
        ctx.beginPath();
        ctx.moveTo(tree.x, tree.y - tree.size);
        ctx.lineTo(tree.x - tree.size * 0.4, tree.y);
        ctx.lineTo(tree.x + tree.size * 0.4, tree.y);
        ctx.fill();

        // Огоньки на елке
        ctx.fillStyle = `rgba(255, 200, 100, ${0.5 + Math.sin(time * 0.002 + tree.x) * 0.3})`;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(
                tree.x + (Math.random() - 0.5) * tree.size * 0.3,
                tree.y - tree.size * 0.3 - i * tree.size * 0.2,
                3, 0, Math.PI * 2
            );
            ctx.fill();
        }
    }

    // Снежинки
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    for (let flake of snowflakes) {
        flake.y += flake.speed;
        flake.x += Math.sin(time * 0.001 + flake.phase) * 0.5;

        if (flake.y > 1000) flake.y = -1000;

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
        ctx.fill();
    }

    // Сны
    for (let dream of dreams) {
        drawDream(ctx, dream, time);

        // Сбор сна
        const dist = Math.hypot(sheep.x - dream.x, sheep.y - dream.y);
        if (dist < 50 && !dream.collected) {
            dream.collected = true;
            state.dreamsCollected++;

            // Переместить в новое место через секунду
            setTimeout(() => {
                dream.x = sheep.x + (Math.random() - 0.5) * 600;
                dream.y = sheep.y + (Math.random() - 0.5) * 400;
                dream.collected = false;
            }, 1000);
        }
    }

    // Движение барашка
    if (isTouching) {
        const dx = touchX - sheep.x;
        const dy = touchY - sheep.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 10) {
            sheep.x += (dx / dist) * sheep.speed;
            sheep.y += (dy / dist) * sheep.speed;
        }
    }

    // Отрисовка барашка
    drawSheep(ctx, sheep.x, sheep.y, time);

    ctx.restore();

    // Если собрано много снов - показать сообщение о сне
    if (state.sleepiness > 0.8) {
        document.getElementById('sleep-msg').style.color = 'rgba(255,255,255,0.8)';
    }

    requestAnimationFrame(animate);
}

animate(0);
