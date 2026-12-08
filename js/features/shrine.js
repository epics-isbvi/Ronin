function shrineOnKey(key) {

    if (key === " " || key === "enter" || key === "arrowup" || key === "w") {
        shrineInput = "jump";
    } else if (key === "escape") {
        shrineInput = "cancel";
    }
}

const SHRINE_SPEED = 2.2;
const SHRINE_SURFACE_Y = 146;
const SHRINE_PLAYER_X = 90;
const SHRINE_JUMP_SPEED = -5.6;
const SHRINE_GRAVITY = 0.28;

// Each gate's top beam is a platform; the gaps are sized for one full jump.
const SHRINE_SEQUENCES = [
    {
        name: "The First Gates",
        hint: "Hold Right to run, Left to step back. Space to jump.",
        jumps: [[40, 72], [46, 64], [52, 60], [42, 48], [58, 66], [48, 44]]
    },
    {
        name: "Tengu Pass",
        hint: "Hold Right to run, Left to step back. Space to jump.",
        tengu: { amplitude: 42, period: 96 },
        jumps: [[56, 72], [60, 64], [56, 70], [62, 64], [58, 70]]
    },
    {
        name: "Mountain Shrine",
        hint: "Hold Right to run, Left to step back. Space to jump.",
        tengu: { amplitude: 48, period: 72 },
        jumps: [[60, 56], [64, 52], [60, 56], [64, 50], [62, 56], [64, 56]]
    }
];

const SHRINE_MIN_X = -70;
const shrineGates = [{ start: -80, end: 90 }];
const shrineTengu = [];
const SHRINE_CHECKPOINTS = [0];

SHRINE_SEQUENCES.forEach((sequence, sequenceIndex) => {
    if (sequenceIndex > 0) {
        const restStart = shrineGates[shrineGates.length - 1].end + 48;

        shrineGates.push({ start: restStart, end: restStart + 150 });
        SHRINE_CHECKPOINTS.push(restStart + 40);
    }

    sequence.jumps.forEach(([gap, width], jumpIndex) => {
        const previousEnd = shrineGates[shrineGates.length - 1].end;

        shrineGates.push({
            start: previousEnd + gap,
            end: previousEnd + gap + width
        });

        if (sequence.tengu) {
            shrineTengu.push({
                ...sequence.tengu,
                x: previousEnd + gap / 2,
                phase: jumpIndex * 1.7
            });
        }
    });
});

const shrineHallStart = shrineGates[shrineGates.length - 1].end + 52;

shrineGates.push({ start: shrineHallStart, end: shrineHallStart + 220 });

const SHRINE_FINISH_X = shrineHallStart + 80;

function getShrineTenguY(tengu, time) {
    return -34 + tengu.amplitude * Math.sin(time * 2 * Math.PI / tengu.period + tengu.phase);
}

function resetShrineRun() {

    const sequence = shrineRun ? shrineRun.sequence : 0;

    shrineRun = {
        state: "ready",
        x: SHRINE_CHECKPOINTS[sequence],
        y: 0,
        vy: 0,
        onGround: true,
        moving: false,
        jumpBuffer: 0,
        timer: 0,
        attempts: shrineRun ? shrineRun.attempts : 0,
        sequence,
        message: "",
        bannerTimer: 150,
        animationTime: 0
    };
}

function startShrineRun() {

    shrineRun = null;
    resetShrineRun();
    gameMode = "shrine";
}

function endShrineRun() {

    shrineRun = null;
    gameMode = "explore";
}

function enterInariHall() {

    endShrineRun();
    currentScene = "inari-hall";
    player.x = 148;
    player.y = 160;
    player.direction = "up";
}

function updateShrineRun() {

    const run = shrineRun;
    const input = shrineInput;
    shrineInput = null;
    run.animationTime++;

    if (input === "cancel") {
        endShrineRun();
        return;
    }

    if (run.state === "ready") {
        if (input === "jump") {
            run.state = "running";
        }

        return;
    }

    if (run.state === "won") {
        run.timer--;

        if (run.timer <= 0 && input === "jump") {
            enterInariHall();
        }

        return;
    }

    if (run.state === "slipped") {
        run.y += run.vy;
        run.vy += SHRINE_GRAVITY;
        run.timer--;

        if (run.timer <= 0) {
            resetShrineRun();
        }

        return;
    }

    if (input === "jump") {
        run.jumpBuffer = 8;
    }

    if (run.jumpBuffer > 0) {
        run.jumpBuffer--;
    }

    if (run.bannerTimer > 0) {
        run.bannerTimer--;
    }

    const moveX = ((keys["arrowright"] || keys["d"]) ? SHRINE_SPEED : 0) -
        ((keys["arrowleft"] || keys["a"]) ? SHRINE_SPEED : 0);

    run.moving = moveX !== 0;
    run.x = Math.max(SHRINE_MIN_X, run.x + moveX);

    while (
        run.sequence + 1 < SHRINE_SEQUENCES.length &&
        run.x >= SHRINE_CHECKPOINTS[run.sequence + 1]
    ) {
        run.sequence++;
        run.bannerTimer = 150;
    }

    const onPlatform = shrineGates.some(
        (gate) => run.x + 4 > gate.start && run.x - 4 < gate.end
    );

    if (run.onGround) {
        if (!onPlatform) {
            run.onGround = false;
            run.vy = 0;
        } else if (run.jumpBuffer > 0) {
            run.onGround = false;
            run.vy = SHRINE_JUMP_SPEED;
            run.jumpBuffer = 0;
        }
    }

    if (!run.onGround) {
        const previousY = run.y;

        run.y += run.vy;
        run.vy += SHRINE_GRAVITY;

        if (run.vy > 0 && previousY <= 0 && run.y >= 0 && onPlatform) {
            run.y = 0;
            run.vy = 0;
            run.onGround = true;
        } else if (run.y > 90) {
            run.state = "slipped";
            run.timer = 50;
            run.attempts++;
            run.message = "You slipped!";
        }
    }

    const hitTengu = shrineTengu.some((tengu) => {
        const tenguY = getShrineTenguY(tengu, run.animationTime);

        return Math.abs(run.x - tengu.x) < 14 &&
            run.y - 26 < tenguY + 9 &&
            run.y > tenguY - 9;
    });

    if (hitTengu && run.state === "running") {
        run.state = "slipped";
        run.timer = 50;
        run.attempts++;
        run.vy = -3;
        run.message = "A tengu struck you!";
    }

    if (run.state === "running" && run.onGround && run.x >= SHRINE_FINISH_X) {
        run.state = "won";
        run.timer = 40;
        worldState.flags["takayama-complete"] = true;
    }
}

function drawShrineGate() {

    const x = 448;
    const y = 100;

    ctx.fillStyle = "#c0392b";
    ctx.fillRect(x + 3, y + 10, 5, 38);
    ctx.fillRect(x + 24, y + 10, 5, 38);
    ctx.fillRect(x + 2, y + 20, 28, 4);
    ctx.fillRect(x, y + 9, 32, 4);

    ctx.fillStyle = "#1a1214";
    ctx.fillRect(x - 3, y + 5, 38, 5);
    ctx.fillRect(x + 2, y + 44, 7, 4);
    ctx.fillRect(x + 23, y + 44, 7, 4);
}

function drawTengu(x, y, time) {

    const flap = Math.sin(time / 4) * 4;

    ctx.fillStyle = "#2b2430";
    ctx.fillRect(x - 17, y - 6 + flap, 9, 5);
    ctx.fillRect(x + 8, y - 6 + flap, 9, 5);
    ctx.fillRect(x - 14, y - 1 + flap, 6, 4);
    ctx.fillRect(x + 8, y - 1 + flap, 6, 4);

    ctx.fillStyle = "#3b4a5a";
    ctx.fillRect(x - 5, y + 2, 10, 8);

    ctx.fillStyle = "#c0392b";
    ctx.fillRect(x - 6, y - 8, 12, 11);
    ctx.fillStyle = "#e0554b";
    ctx.fillRect(x - 14, y - 3, 9, 3);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 4, y - 5, 3, 2);
    ctx.fillRect(x + 1, y - 5, 3, 2);
    ctx.fillRect(x - 7, y - 4, 2, 6);
    ctx.fillRect(x + 5, y - 4, 2, 6);
    ctx.fillStyle = "#1a1214";
    ctx.fillRect(x - 3, y - 5, 1, 2);
    ctx.fillRect(x + 2, y - 5, 1, 2);
    ctx.fillRect(x - 2, y - 12, 5, 4);
}

function drawShrineRun() {

    const run = shrineRun;
    const cameraX = run.x - SHRINE_PLAYER_X;

    const sky = ctx.createLinearGradient(0, 0, 0, 160);
    sky.addColorStop(0, "#1f2a44");
    sky.addColorStop(1, "#d98c5f");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.fillStyle = "#2c3350";
    const mountainOffset = -(cameraX * 0.2 % 120);

    for (let i = -1; i < 4; i++) {
        const mountainX = mountainOffset + i * 120;
        ctx.beginPath();
        ctx.moveTo(mountainX, 170);
        ctx.lineTo(mountainX + 60, 90);
        ctx.lineTo(mountainX + 120, 170);
        ctx.fill();
    }

    ctx.fillStyle = "#1d3a2f";
    const treeOffset = -(cameraX * 0.5 % 48);

    for (let i = -1; i < 8; i++) {
        const treeX = treeOffset + i * 48;
        ctx.fillRect(treeX + 20, 150, 6, 60);
        ctx.beginPath();
        ctx.moveTo(treeX + 8, 176);
        ctx.lineTo(treeX + 23, 110);
        ctx.lineTo(treeX + 38, 176);
        ctx.fill();
    }

    ctx.fillStyle = "#3a3238";
    ctx.fillRect(0, 210, GAME_WIDTH, 30);
    ctx.fillStyle = "#4a4048";
    const stepOffset = -(cameraX % 32);

    for (let stepX = stepOffset - 32; stepX < GAME_WIDTH; stepX += 32) {
        ctx.fillRect(stepX, 214, 28, 4);
        ctx.fillRect(stepX + 12, 226, 28, 4);
    }

    shrineGates.forEach((gate, index) => {
        const x = gate.start - cameraX;
        const width = gate.end - gate.start;

        if (x > GAME_WIDTH || x + width < 0) {
            return;
        }

        ctx.fillStyle = "#b3261e";
        ctx.fillRect(x + 6, SHRINE_SURFACE_Y + 11, 7, 53);
        ctx.fillRect(x + width - 13, SHRINE_SURFACE_Y + 11, 7, 53);
        ctx.fillRect(x + 2, SHRINE_SURFACE_Y + 26, width - 4, 6);
        ctx.fillRect(x, SHRINE_SURFACE_Y + 4, width, 7);

        ctx.fillStyle = "#1a1214";
        ctx.fillRect(x - 3, SHRINE_SURFACE_Y, width + 6, 4);
        ctx.fillRect(x + 4, SHRINE_SURFACE_Y + 58, 11, 6);
        ctx.fillRect(x + width - 15, SHRINE_SURFACE_Y + 58, 11, 6);

        if (index === shrineGates.length - 1) {
            ctx.fillStyle = "#6b3f2a";
            ctx.fillRect(x + 110, SHRINE_SURFACE_Y - 30, 56, 30);
            ctx.fillStyle = "#2b2430";
            ctx.fillRect(x + 104, SHRINE_SURFACE_Y - 40, 68, 12);
            ctx.fillStyle = "#d6b56c";
            ctx.fillRect(x + 134, SHRINE_SURFACE_Y - 22, 8, 12);
        }
    });

    const playerY = SHRINE_SURFACE_Y + run.y;
    const stride = Math.floor(run.animationTime / 6) % 2;

    shrineTengu.forEach((tengu) => {
        const tenguX = tengu.x - cameraX;

        if (tenguX < -30 || tenguX > GAME_WIDTH + 30) {
            return;
        }

        drawTengu(
            tenguX,
            SHRINE_SURFACE_Y + getShrineTenguY(tengu, run.animationTime),
            run.animationTime
        );
    });

    ctx.fillStyle = "#2d2a2a";

    if (run.onGround && run.state === "running" && run.moving) {
        ctx.fillRect(SHRINE_PLAYER_X - 5, playerY - 6, 4, stride ? 6 : 4);
        ctx.fillRect(SHRINE_PLAYER_X + 1, playerY - 6, 4, stride ? 4 : 6);
    } else if (run.onGround) {
        ctx.fillRect(SHRINE_PLAYER_X - 4, playerY - 6, 8, 6);
    } else {
        ctx.fillRect(SHRINE_PLAYER_X - 4, playerY - 6, 3, 4);
        ctx.fillRect(SHRINE_PLAYER_X + 1, playerY - 5, 3, 4);
    }

    ctx.fillStyle = getPlayerWeaponColor();
    ctx.fillRect(SHRINE_PLAYER_X - 9, playerY - 24, 2, 14);
    ctx.fillStyle = getPlayerArmorColor();
    ctx.fillRect(SHRINE_PLAYER_X - 6, playerY - 16, 12, 10);
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(SHRINE_PLAYER_X - 4, playerY - 24, 8, 8);
    ctx.fillStyle = "#30231d";
    ctx.fillRect(SHRINE_PLAYER_X - 5, playerY - 26, 10, 4);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(SHRINE_PLAYER_X + 1, playerY - 21, 2, 2);

    ctx.fillStyle = "rgba(23, 23, 23, 0.8)";
    ctx.fillRect(16, 10, 288, 8);
    ctx.fillStyle = "#c0392b";
    ctx.fillRect(17, 11, 286 * Math.min(1, Math.max(0, run.x / SHRINE_FINISH_X)), 6);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 1;
    ctx.strokeRect(16, 10, 288, 8);

    const sequence = SHRINE_SEQUENCES[run.sequence];

    ctx.fillStyle = "#ffffff";
    ctx.font = "9px Arial";
    ctx.fillText(`${run.sequence + 1}/${SHRINE_SEQUENCES.length}  ${sequence.name}`, 16, 32);
    ctx.textAlign = "right";
    ctx.fillText(`Slips: ${run.attempts}`, 304, 32);

    ctx.textAlign = "center";

    if (run.bannerTimer > 0 && run.state !== "won") {
        ctx.fillStyle = "rgba(23, 23, 23, 0.8)";
        ctx.fillRect(40, 40, 240, 34);
        ctx.fillStyle = "#f0c76b";
        ctx.font = "bold 11px Georgia";
        ctx.fillText(sequence.name, 160, 55);
        ctx.fillStyle = "#ffffff";
        ctx.font = "9px Arial";
        ctx.fillText(sequence.hint, 160, 68);
    }

    ctx.font = "bold 14px Georgia";

    if (run.state === "ready") {
        ctx.fillStyle = "#ffffff";
        ctx.font = "11px Arial";
        ctx.fillText("Press Space to begin.", 160, 96);
        ctx.fillStyle = "#cccccc";
        ctx.font = "9px Arial";
        ctx.fillText("Escape to leave", 160, 111);
    } else if (run.state === "slipped") {
        ctx.fillStyle = "#f0c76b";
        ctx.fillText(run.message, 160, 96);
    } else if (run.state === "won") {
        ctx.fillStyle = "rgba(23, 23, 23, 0.9)";
        ctx.fillRect(40, 56, 240, 52);
        ctx.strokeStyle = "#d6b56c";
        ctx.strokeRect(40, 56, 240, 52);
        ctx.fillStyle = "#f0c76b";
        ctx.fillText("You reach the shrine!", 160, 80);
        ctx.fillStyle = "#aaaaaa";
        ctx.font = "9px Arial";
        ctx.fillText("Press Space to enter the hall", 160, 98);
    }

    ctx.textAlign = "left";
}
