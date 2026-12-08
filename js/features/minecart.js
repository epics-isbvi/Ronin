const SAKURA_RUN_DURATION = 4200;
const SAKURA_SECTION_LENGTH = SAKURA_RUN_DURATION / 3;
const SAKURA_APPROACH_FRAMES = 100;
const SAKURA_COINS_PER_LIFE = 10;
const SAKURA_MAX_HEARTS = 5;
const SAKURA_JUMP_FRAMES = 40;
const SAKURA_DUCK_FRAMES = 36;

// Fixed seed so every run is the same course, with hazards getting denser by section.
function buildSakurajimaEvents() {

    let seed = 20260;
    const rand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
    };
    const pools = [
        ["timber", "overhang", "boulder", "gap"],
        ["timber", "overhang", "boulder", "gap", "vent", "falling"],
        ["timber", "overhang", "boulder", "gap", "vent", "falling", "falling"]
    ];
    const doubleChance = [0.05, 0.3, 0.5];
    const events = [];
    const coinPlans = [];
    const addHazard = (at, lane, pool) => {
        const type = pool[Math.floor(rand() * pool.length)];
        const event = { at, lane, type };

        if (type === "vent") {
            event.phase = Math.floor(rand() * 84);
        }

        events.push(event);
    };

    for (let at = 240; at < 4050;) {
        const section = Math.min(2, Math.floor(at / SAKURA_SECTION_LENGTH));
        const pool = pools[section];
        const lane = Math.floor(rand() * 3);

        addHazard(at, lane, pool);

        if (rand() < doubleChance[section]) {
            addHazard(at, (lane + 1 + Math.floor(rand() * 2)) % 3, pool);
        }

        if (rand() < 0.45) {
            coinPlans.push({ at, lane: Math.floor(rand() * 3) });
        }

        at += [82, 74, 68][section] + Math.floor(rand() * 12);
    }

    // Keep the projected coin sprites clear of hazards and each other.
    const clearance = 36;
    const spacing = 14;
    let previousCoinLane = -1;
    let coinGroup = 0;
    coinPlans.forEach((plan) => {
        const nextHazard = events.find((event) => event.type !== "coin" && event.at > plan.at);
        const nextAt = nextHazard ? nextHazard.at : SAKURA_RUN_DURATION;
        const gap = nextAt - plan.at;

        if (gap >= clearance * 2) {
            const count = Math.min(3, 1 + Math.floor((gap - clearance * 2) / spacing));
            const first = Math.floor((plan.at + nextAt - (count - 1) * spacing) / 2);
            const lane = plan.at >= SAKURA_SECTION_LENGTH && plan.lane === previousCoinLane
                ? (plan.lane + 1 + coinGroup % 2) % 3 : plan.lane;
            for (let index = 0; index < count; index++) {
                events.push({
                    at: first + index * spacing,
                    lane,
                    type: "coin",
                    elevated: plan.at >= 600 && coinGroup % 2 === 0 && index === count - 1
                });
            }
            previousCoinLane = lane;
            coinGroup++;
        }
    });

    return events.sort((first, second) => first.at - second.at);
}

const SAKURA_RUN_EVENTS = buildSakurajimaEvents();
const SAKURA_COIN_INDEXES = SAKURA_RUN_EVENTS.flatMap((event, index) => event.type === "coin" ? [index] : []);
const SAKURA_TOTAL_COINS = SAKURA_COIN_INDEXES.length;

const SAKURA_SECTION_NAMES = ["Lower Slopes", "The Ash Field", "Final Descent"];
function startSakurajimaRun() {

    sakurajimaRun = {
        state: "intro",
        elapsed: 0,
        lane: 1,
        laneVisual: 1,
        jumpFrames: 0,
        jumpCooldown: 0,
        duckFrames: 0,
        duckCooldown: 0,
        hearts: 3,
        hits: 0,
        invulnerable: 0,
        hitFlash: 0,
        cartWobble: 0,
        ash: 0.12,
        coins: 0,
        collectedCoins: new Set(),
        coinFlash: 0,
        lifeFlash: 0,
        resolved: new Set(),
        section: 0,
        sectionNotice: 0,
        message: "",
        resultTimer: 0
    };
    sakurajimaInput = [];
    setSakurajimaControlsVisible(true);
    gameMode = "sakurajima-run";
}

function finishSakurajimaRun(success) {

    const run = sakurajimaRun;
    run.rewardGranted = false;
    run.secretReward = success && SAKURA_TOTAL_COINS > 0 &&
        run.coins === SAKURA_TOTAL_COINS &&
        SAKURA_COIN_INDEXES.every((index) => run.collectedCoins.has(index)) &&
        !worldState.flags["agent-k-mine-cache-found"];
    if (run.secretReward) {
        worldState.flags["agent-k-mine-route-found"] = true;
    }

    if (success && !worldState.flags["sakurajima-run-completed"]) {
        worldState.flags["sakurajima-run-completed"] = true;

        if (!worldState.inventory.includes("volcanic-stone-charm")) {
            worldState.inventory.push("volcanic-stone-charm");
            pickupAnimation = { item: "volcanic-stone-charm", timer: 60 };
            run.rewardGranted = true;
        }
    }

    run.state = success ? "won" : "failed";
    run.resultTimer = 60;
    run.message = success
        ? run.secretReward
            ? "Every coin! A hidden cache awaits."
            : "Taro escapes the ash and reaches the safe trail."
        : run.hearts <= 0
            ? "The cart is overwhelmed by the falling debris."
            : "The ash cloud catches the cart. Try the trail again.";
}

function leaveSakurajimaRun() {

    const foundSecretReward = sakurajimaRun?.secretReward &&
        !worldState.flags["agent-k-mine-cache-found"];
    sakurajimaRun = null;
    sakurajimaInput = [];
    gameMode = "explore";
    setSakurajimaControlsVisible(false);
    currentScene = foundSecretReward ? "agent-k-mine" : "kagoshima";
    player.x = foundSecretReward ? 144 : 448;
    player.y = foundSecretReward ? 176 : 144;
    player.direction = "down";
    updateCamera();
    releaseAllKeys();
}

function hitSakurajimaObstacle(run, event) {

    if (run.invulnerable > 0) {
        return;
    }

    run.hearts--;
    run.hits++;
    run.invulnerable = 75;
    run.hitFlash = 16;
    run.cartWobble = 28;
    RoninAudio.play("hurt");
    run.message = event.type === "vent"
        ? "Steam bursts across the track!"
        : event.type === "falling"
            ? "A falling rock clips the cart!"
            : "The cart slams against the hazard!";

    if (run.hearts <= 0) {
        finishSakurajimaRun(false);
    }
}

function sakurajimaVentActive(run, event) {

    return ((run.elapsed + event.phase) % 84) < 44;
}

function sakurajimaEventIsAvoidable(run, event) {

    if (Math.round(run.laneVisual) !== event.lane) {
        return true;
    }

    if (event.type === "timber") {
        return getSakurajimaJumpHeight(run) >= 8;
    }

    if (event.type === "overhang") {
        return run.duckFrames > 0;
    }

    if (event.type === "vent") {
        return !sakurajimaVentActive(run, event);
    }

    return false;
}

function getSakurajimaJumpHeight(run) {

    return run.jumpFrames > 0
        ? Math.sin((SAKURA_JUMP_FRAMES - run.jumpFrames) / SAKURA_JUMP_FRAMES * Math.PI) * 28
        : 0;
}

function queueSakurajimaInput(action) {

    sakurajimaInput.push(action);
}

function sakurajimaRunOnKey(key) {

    if (key === "escape" || key === "b") {
        queueSakurajimaInput("leave");
    } else if (key === "arrowleft" || key === "a") {
        queueSakurajimaInput("left");
    } else if (key === "arrowright" || key === "d") {
        queueSakurajimaInput("right");
    } else if (key === "arrowup" || key === "w" || key === " ") {
        queueSakurajimaInput("jump");
    } else if (key === "arrowdown" || key === "s") {
        queueSakurajimaInput("duck");
    }
}

function updateSakurajimaRun() {

    const run = sakurajimaRun;
    const inputs = sakurajimaInput;
    sakurajimaInput = [];

    if (!run) {
        leaveSakurajimaRun();
        return;
    }

    if (inputs.includes("leave")) {
        leaveSakurajimaRun();
        return;
    }

    if (run.state === "intro") {
        if (inputs.includes("jump") || inputs.includes("duck")) {
            run.state = "running";
        }

        return;
    }

    if (run.state === "won" || run.state === "failed") {
        if (inputs.includes("jump")) {
            if (run.state === "failed") {
                startSakurajimaRun();
            } else {
                leaveSakurajimaRun();
            }
        }

        return;
    }

    if (run.invulnerable > 0) run.invulnerable--;
    if (run.hitFlash > 0) run.hitFlash--;
    if (run.lifeFlash > 0) run.lifeFlash--;
    if (run.coinFlash > 0) run.coinFlash--;
    if (run.cartWobble > 0) run.cartWobble--;
    if (run.jumpFrames > 0) run.jumpFrames--;
    if (run.jumpCooldown > 0) run.jumpCooldown--;
    if (run.duckFrames > 0) run.duckFrames--;
    if (run.duckCooldown > 0) run.duckCooldown--;

    let moved = false;
    let acted = false;
    inputs.forEach((input) => {
        if (input === "left" || input === "right") {
            if (moved) {
                queueSakurajimaInput(input);
            } else {
                run.lane = Math.max(0, Math.min(2, run.lane + (input === "left" ? -1 : 1)));
                moved = true;
            }
        } else if (input === "jump" || input === "duck") {
            if (acted) {
                queueSakurajimaInput(input);
                return;
            }
            const cooldown = input === "jump" ? run.jumpCooldown : run.duckCooldown;
            if (cooldown === 0) {
                if (input === "jump") {
                    run.jumpFrames = SAKURA_JUMP_FRAMES;
                    run.duckFrames = 0;
                    run.jumpCooldown = SAKURA_JUMP_FRAMES + 4;
                } else {
                    run.duckFrames = SAKURA_DUCK_FRAMES;
                    run.jumpFrames = 0;
                    run.duckCooldown = SAKURA_DUCK_FRAMES + 4;
                }
                acted = true;
            } else if (cooldown <= 6) {
                queueSakurajimaInput(input);
                acted = true;
            }
        }
    });

    run.laneVisual += (run.lane - run.laneVisual) * 0.45;
    run.elapsed++;

    const progress = run.elapsed / SAKURA_RUN_DURATION;
    run.section = Math.min(2, Math.floor(run.elapsed / SAKURA_SECTION_LENGTH));
    run.ash = 0.12 + 0.4 * progress + run.hits * 0.1;

    if (run.elapsed % SAKURA_SECTION_LENGTH === 1 && run.elapsed > 1) {
        run.sectionNotice = 105;
    }
    if (run.sectionNotice > 0) run.sectionNotice--;

    if (run.ash >= 1) {
        finishSakurajimaRun(false);
        return;
    }

    for (let index = 0; index < SAKURA_RUN_EVENTS.length; index++) {
        const event = SAKURA_RUN_EVENTS[index];

        if (run.resolved.has(index) || run.elapsed < event.at) {
            continue;
        }

        run.resolved.add(index);

        if (event.type === "coin") {
            if (Math.round(run.laneVisual) === event.lane &&
                (!event.elevated || getSakurajimaJumpHeight(run) >= 16)) {
                run.coins++;
                run.collectedCoins.add(index);
                run.coinFlash = 15;
                RoninAudio.play("blip");

                if (run.coins % SAKURA_COINS_PER_LIFE === 0 && run.hearts < SAKURA_MAX_HEARTS) {
                    run.hearts++;
                    run.lifeFlash = 70;
                }
            }

            continue;
        }

        if (!sakurajimaEventIsAvoidable(run, event)) {
            hitSakurajimaObstacle(run, event);

            if (run.state !== "running") {
                return;
            }
        }
    }

    if (run.elapsed >= SAKURA_RUN_DURATION) {
        finishSakurajimaRun(true);
    }
}

function drawSakurajimaCart() {

    const run = sakurajimaRun;
    const laneX = 160 + (run.laneVisual - 1) * 72;
    const wobble = run.cartWobble > 0 ? Math.sin(run.cartWobble * 1.5) * 4 : 0;
    const jump = getSakurajimaJumpHeight(run);
    const duck = run.duckFrames > 0;
    const x = laneX + wobble;
    const y = 204 - jump + (duck ? 8 : 0);

    ctx.fillStyle = "rgba(12, 12, 12, 0.5)";
    ctx.fillRect(x - 34, 214, 68, 8);
    ctx.fillStyle = "#453025";
    ctx.fillRect(x - 34, y - 18, 68, 27);
    ctx.fillStyle = "#8a5a34";
    ctx.fillRect(x - 31, y - 17, 62, 4);
    ctx.fillRect(x - 29, y - 13, 5, 15);
    ctx.fillRect(x + 24, y - 13, 5, 15);
    ctx.fillStyle = "#b08a52";
    ctx.fillRect(x - 30, y - 2, 60, 3);
    ctx.fillStyle = "#211b18";
    ctx.beginPath();
    ctx.arc(x - 22, y + 13, 7, 0, Math.PI * 2);
    ctx.arc(x + 22, y + 13, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#a4937d";
    ctx.fillRect(x - 24, y + 11, 4, 4);
    ctx.fillRect(x + 20, y + 11, 4, 4);

    ctx.fillStyle = getPlayerArmorColor();
    ctx.fillRect(x - 13, y - (duck ? 25 : 42), 26, duck ? 12 : 22);
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(x - 8, y - (duck ? 32 : 53), 16, 13);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(x - 10, y - (duck ? 35 : 57), 20, 6);
    ctx.fillStyle = "#30231d";
    ctx.fillRect(x - 12, y - (duck ? 30 : 47), 24, 4);

    if (run.invulnerable > 0 && Math.floor(run.invulnerable / 5) % 2 === 0) {
        ctx.fillStyle = "rgba(255, 230, 180, 0.42)";
        ctx.fillRect(x - 38, y - 61, 76, 80);
    }
}

function drawSakurajimaRun() {

    const run = sakurajimaRun;
    const section = Math.min(2, Math.floor(run.elapsed / SAKURA_SECTION_LENGTH));
    const progress = Math.min(1, run.elapsed / SAKURA_RUN_DURATION);
    const background = ["#65747a", "#76655c", "#584b48"][section];

    ctx.fillStyle = background;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = "#dfaa70";
    ctx.beginPath();
    ctx.arc(254, 36, 16, 0, Math.PI * 2);
    ctx.fill();

    const peakOffset = (run.elapsed * 0.08) % 92;
    ctx.fillStyle = "#393536";
    for (let peak = -1; peak < 6; peak++) {
        const x = peak * 72 - peakOffset;
        ctx.beginPath();
        ctx.moveTo(x, 101);
        ctx.lineTo(x + 34, 35 + (peak % 2) * 16);
        ctx.lineTo(x + 74, 101);
        ctx.fill();
    }
    const cloudY = 22 + run.ash * 62;
    ctx.fillStyle = "rgba(48, 45, 43, 0.9)";
    ctx.beginPath();
    ctx.ellipse(70, cloudY, 42, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(103, cloudY + 3, 34, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(47, cloudY + 5, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#4a3930";
    ctx.beginPath();
    ctx.moveTo(150, 72);
    ctx.lineTo(170, 72);
    ctx.lineTo(284, 240);
    ctx.lineTo(36, 240);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#b7aaa0";
    ctx.lineWidth = 2;
    [[154, 52], [158, 124], [162, 196], [166, 268]].forEach(([far, near]) => {
        ctx.beginPath();
        ctx.moveTo(far, 72);
        ctx.lineTo(near, 240);
        ctx.stroke();
    });

    const sleeperPhase = (run.elapsed * 190 / SAKURA_APPROACH_FRAMES) % 22;
    for (let sleeper = 0; sleeper < 10; sleeper++) {
        const depth = ((sleeper * 22 + sleeperPhase) % 190) / 190;
        const y = 78 + depth * 160;
        const halfWidth = 8 + depth * 112;
        ctx.fillStyle = sleeper % 2 ? "#49382d" : "#614a36";
        ctx.fillRect(160 - halfWidth, y, halfWidth * 2, 2 + depth * 3);
    }

    for (let side = 0; side < 2; side++) {
        for (let crack = 0; crack < 4; crack++) {
            const x = side === 0 ? 8 + crack * 15 : 254 + crack * 15;
            const y = 110 + (crack % 2) * 34;
            ctx.fillStyle = "#42332d";
            ctx.fillRect(x, y, 11, 4);
            ctx.fillStyle = "#d45e31";
            ctx.fillRect(x + 2, y + 1, 6, 1);
        }
    }

    const sectionEvents = SAKURA_RUN_EVENTS.map((event, index) => ({ event, index }))
        .filter(({ event, index }) => !run.resolved.has(index) &&
            event.at - run.elapsed <= SAKURA_APPROACH_FRAMES && event.at - run.elapsed >= -2);

    sectionEvents.forEach(({ event }) => {
        const timeToImpact = event.at - run.elapsed;
        const depth = Math.max(0.06, Math.min(1, 1 - timeToImpact / SAKURA_APPROACH_FRAMES));
        const lane = 160 + (event.lane - 1) * (8 + depth * 64);
        const scale = 0.38 + depth * 0.92;
        const halfLane = 7 + depth * 22;
        const y = 54 + depth * 128;

        if (event.type === "timber") {
            ctx.fillStyle = "#4b2d1f";
            ctx.fillRect(lane - halfLane, y - 7 * scale, halfLane * 2, 13 * scale);
            ctx.fillStyle = "#9b6338";
            ctx.fillRect(lane - halfLane, y - 7 * scale, halfLane * 2, 3 * scale);
        } else if (event.type === "overhang") {
            ctx.fillStyle = "#302d2b";
            ctx.fillRect(lane - halfLane * 1.35, y - 29 * scale, halfLane * 2.7, 10 * scale);
            ctx.fillRect(lane - halfLane * 1.1, y - 23 * scale, halfLane * 2.2, 20 * scale);
            ctx.fillStyle = "#8b6a54";
            ctx.fillRect(lane - 2 * scale, y - 25 * scale, 4 * scale, 2 * scale);
        } else if (event.type === "boulder" || event.type === "falling") {
            const rockY = event.type === "falling" ? y - 18 * scale : y - 4 * scale;
            const radius = (event.type === "falling" ? 9 : 15) * scale;
            ctx.fillStyle = "#292828";
            ctx.beginPath();
            ctx.arc(lane, rockY, radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#655149";
            ctx.fillRect(lane - radius * 0.45, rockY - radius * 0.4, radius * 0.8, 2 * scale);
            if (event.type === "falling" && timeToImpact > 20) {
                ctx.fillStyle = "#fff0ba";
                ctx.font = `${Math.max(6, 9 * scale)}px Arial`;
                ctx.textAlign = "center";
                ctx.fillText("!", lane, rockY - radius - 3 * scale);
                ctx.textAlign = "left";
            }
        } else if (event.type === "gap") {
            ctx.fillStyle = "#111718";
            ctx.fillRect(lane - halfLane, y - 4 * scale, halfLane * 2, 6 * scale);
            ctx.fillStyle = "#d45e31";
            ctx.fillRect(lane - halfLane * 0.5, y - 2 * scale, halfLane, 1 * scale);
        } else if (event.type === "vent") {
            ctx.fillStyle = "#413a35";
            ctx.fillRect(lane - halfLane, y, halfLane * 2, 5 * scale);
            if (sakurajimaVentActive(run, event)) {
                ctx.fillStyle = "rgba(222, 214, 198, 0.75)";
                ctx.beginPath();
                ctx.ellipse(lane, y - 13 * scale, halfLane * 0.8, 11 * scale, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (event.type === "coin") {
            const coinY = y - (event.elevated ? 11 : 6) * scale;
            ctx.fillStyle = event.elevated ? "#276c83" : "#8a6a1c";
            ctx.beginPath();
            ctx.arc(lane, coinY, 6.5 * scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = event.elevated ? "#73d9ed" : "#f5cf55";
            ctx.beginPath();
            ctx.arc(lane, coinY, 5 * scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fff0a8";
            if (event.elevated) {
                ctx.fillRect(lane - 1 * scale, coinY - 3 * scale, 2 * scale, 6 * scale);
                ctx.fillRect(lane - 3 * scale, coinY - 2 * scale, 6 * scale, 2 * scale);
            } else {
                ctx.fillRect(lane - 2.5 * scale, coinY - 3 * scale, 2 * scale, 4 * scale);
            }
        }
    });

    drawSakurajimaCart();

    ctx.fillStyle = "rgba(18, 18, 18, 0.84)";
    ctx.fillRect(8, 6, 304, 36);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 1;
    ctx.strokeRect(8, 6, 304, 36);
    ctx.fillStyle = "#ffffff";
    ctx.font = "9px Arial";
    ctx.fillText(SAKURA_SECTION_NAMES[section], 15, 19);
    ctx.fillStyle = run.coinFlash > 0 ? "#ffffff" : "#e0ad5d";
    ctx.fillText(`Coins ${run.coins}/${SAKURA_TOTAL_COINS}`, 15, 33);

    for (let heart = 0; heart < SAKURA_MAX_HEARTS; heart++) {
        const x = 120 + heart * 23;
        ctx.fillStyle = heart < run.hearts ? "#d9534f" : "#524543";
        ctx.fillRect(x, 15, 6, 6);
        ctx.fillRect(x + 10, 15, 6, 6);
        ctx.fillRect(x + 4, 19, 14, 6);
        ctx.fillRect(x + 7, 24, 8, 4);
    }

    ctx.fillStyle = "#272424";
    ctx.fillRect(239, 15, 64, 9);
    ctx.fillStyle = "#b8a797";
    ctx.fillRect(241, 17, 60, 5);
    ctx.fillStyle = run.ash > 0.7 ? "#d45a38" : "#78716b";
    ctx.fillRect(241, 17, 60 * Math.min(1, run.ash), 5);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(16, 47, 288, 4);
    ctx.fillStyle = "#e0ad5d";
    ctx.fillRect(16, 47, 288 * progress, 4);

    if (run.state === "intro" || run.state === "won" || run.state === "failed") {
        ctx.fillStyle = "rgba(21, 21, 23, 0.95)";
        ctx.fillRect(28, 72, 264, 103);
        ctx.strokeStyle = run.state === "failed" ? "#b34a4a" : "#d6b56c";
        ctx.lineWidth = 2;
        ctx.strokeRect(28, 72, 264, 103);
        ctx.textAlign = "center";
        ctx.fillStyle = run.state === "won" ? "#f0c76b" : "#ffffff";
        ctx.font = "bold 11px Georgia";
        ctx.fillText(
            run.state === "intro" ? "SAKURAJIMA: RUNAWAY CART" :
                run.state === "won" ? "THE CART REACHES SAFETY" : "LOST IN THE ASH",
            160,
            94
        );
        ctx.fillStyle = "#ffffff";
        ctx.font = "8px Arial";
        if (run.state === "intro") {
            ctx.fillText("Escape the falling rocks and rising ash!", 160, 111);
            ctx.fillText("Left / Right: lanes   Up: jump   Down: duck", 160, 124);
            ctx.fillStyle = "#73d9ed";
            ctx.fillText("Jump to collect blue cross-marked coins.", 160, 137);
            ctx.fillStyle = "#f0c76b";
            ctx.fillText(`${SAKURA_COINS_PER_LIFE} coins: +1 life. Collect all for a secret!`, 160, 150);
            ctx.fillStyle = "#d6b56c";
            ctx.fillText("Space or Jump to start. B leaves.", 160, 166);
        } else {
            ctx.fillText(run.message, 160, 119);
            ctx.fillStyle = run.state === "won" ? "#d6b56c" : "#ffffff";
            ctx.fillText(run.state === "won"
                ? run.rewardGranted
                    ? "Volcanic Stone Charm received. Space to return."
                    : "You keep your charm. Space to return."
                : "Space: retry   B: return to Kagoshima", 160, 148);
        }
        ctx.textAlign = "left";
    } else if (run.sectionNotice > 0) {
        ctx.fillStyle = "rgba(21, 21, 23, 0.8)";
        ctx.fillRect(92, 63, 136, 22);
        ctx.fillStyle = "#f0c76b";
        ctx.font = "bold 10px Georgia";
        ctx.textAlign = "center";
        ctx.fillText(SAKURA_SECTION_NAMES[section], 160, 78);
        ctx.textAlign = "left";
    }

    if (run.lifeFlash > 0 && run.state === "running") {
        ctx.fillStyle = "rgba(60, 50, 12, 0.9)";
        ctx.fillRect(100, 88, 120, 18);
        ctx.fillStyle = "#f5cf55";
        ctx.font = "bold 9px Arial";
        ctx.textAlign = "center";
        ctx.fillText("+1 LIFE!", 160, 101);
        ctx.textAlign = "left";
    }

    if (run.hitFlash > 0 && run.state === "running") {
        ctx.fillStyle = "rgba(180, 45, 35, 0.18)";
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        ctx.fillStyle = "rgba(113, 44, 37, 0.9)";
        ctx.fillRect(57, 59, 206, 18);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 8px Arial";
        ctx.textAlign = "center";
        ctx.fillText(run.message, 160, 72);
        ctx.textAlign = "left";
    }
}

function drawSakurajimaMineEntrance() {

    ctx.fillStyle = "#242221";
    ctx.beginPath();
    ctx.moveTo(432, 144);
    ctx.lineTo(442, 122);
    ctx.lineTo(458, 109);
    ctx.lineTo(480, 109);
    ctx.lineTo(496, 124);
    ctx.lineTo(504, 144);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#131516";
    ctx.fillRect(444, 122, 48, 23);
    ctx.fillStyle = "#5b4130";
    ctx.fillRect(438, 143, 58, 5);
    ctx.fillStyle = "#d45a38";
    ctx.fillRect(446, 136, 7, 3);
    ctx.fillRect(482, 139, 6, 2);
    ctx.fillStyle = "#6e6257";
    ctx.fillRect(438, 116, 10, 4);
    ctx.fillRect(486, 117, 11, 4);
}
