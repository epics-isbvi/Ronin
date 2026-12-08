function pagodaOnKey(key) {

    if (key === " " || key === "enter") {
        pagodaInput = "jump";
    } else if (key === "escape") {
        pagodaInput = "cancel";
    }
}

// Platforms are sloped beams; kegs roll downhill (dir) and drop off the lower end.
const PAGODA_PLATFORMS = [
    { x1: 8, y1: 212, x2: 312, y2: 212, dir: -1 },
    { x1: 24, y1: 176, x2: 312, y2: 168, dir: -1 },
    { x1: 8, y1: 128, x2: 296, y2: 136, dir: 1 },
    { x1: 24, y1: 96, x2: 312, y2: 88, dir: -1 },
    { x1: 8, y1: 48, x2: 296, y2: 56, dir: 1 }
];

// ladders[gap] joins platform gap to platform gap + 1.
const PAGODA_FLOORS = [
    { ladders: [[260], [60], [260], [60]], spawn: 150, speed: 1.1, ladderChance: 0, double: false },
    { ladders: [[260], [60, 200], [260], [60]], spawn: 135, speed: 1.2, ladderChance: 0.15, double: false },
    { ladders: [[40, 210], [130, 290], [50, 200], [120, 280]], spawn: 120, speed: 1.3, ladderChance: 0.14, double: false },
    { ladders: [[270, 120], [50, 200], [180, 40], [90, 260]], spawn: 90, speed: 1.55, ladderChance: 0.3, double: false },
    { ladders: [[140, 250], [80, 260], [60, 220], [140, 250]], spawn: 110, speed: 1.5, ladderChance: 0.2, double: true, doubleGap: 38 }
];

const PAGODA_WALK = 1.4;
const PAGODA_CLIMB = 1.2;
const PAGODA_JUMP = -4;
const PAGODA_GRAVITY = 0.3;
const PAGODA_GOAL_X = 252;

function pagodaSurfaceY(index, x) {

    const platform = PAGODA_PLATFORMS[index];

    return platform.y1 +
        (platform.y2 - platform.y1) * (x - platform.x1) / (platform.x2 - platform.x1);
}

function startPagodaFloor(floor) {

    pagodaRun = {
        floor,
        state: "ready",
        timer: 0,
        hits: pagodaRun ? pagodaRun.hits : 0,
        x: 32,
        y: pagodaSurfaceY(0, 32),
        vy: 0,
        platform: 0,
        ladder: null,
        airborne: false,
        facing: 1,
        moving: false,
        kegs: [],
        spawnTimer: 60,
        pendingKeg: 0,
        animationTime: 0
    };
}

function startPagoda() {

    pagodaRun = null;
    startPagodaFloor(0);
    gameMode = "pagoda";
}

function endPagoda(won) {

    pagodaRun = null;
    gameMode = "explore";

    if (won) {
        worldState.flags["pagoda-complete"] = true;

        if (!worldState.inventory.includes("temple-relic")) {
            worldState.inventory.push("temple-relic");
            pickupAnimation = { item: "temple-relic", timer: 60 };
        }
    }
}

function spawnPagodaKeg(run) {

    run.kegs.push({
        x: 44,
        y: pagodaSurfaceY(4, 44),
        platform: 4,
        dir: 1,
        mode: "roll",
        vy: 0,
        angle: 0,
        lastLadder: null
    });
}

function updatePagodaKegs(run, floorData) {

    run.spawnTimer--;

    if (run.spawnTimer <= 0) {
        spawnPagodaKeg(run);
        run.spawnTimer = floorData.spawn;
        run.pendingKeg = floorData.double
            ? (floorData.doubleGap || 18)
            : 0;
    }

    if (run.pendingKeg > 0) {
        run.pendingKeg--;

        if (run.pendingKeg === 0) {
            spawnPagodaKeg(run);
        }
    }

    run.kegs.forEach((keg) => {
        if (keg.mode === "roll") {
            const platform = PAGODA_PLATFORMS[keg.platform];

            keg.x += keg.dir * floorData.speed;
            keg.angle += keg.dir * 0.2;

            if (keg.x < platform.x1 || keg.x > platform.x2) {
                keg.mode = "fall";
                keg.vy = 0;
            } else {
                keg.y = pagodaSurfaceY(keg.platform, keg.x);
            }

            if (keg.mode === "roll" && keg.platform > 0) {
                floorData.ladders[keg.platform - 1].forEach((ladderX) => {
                    if (
                        Math.abs(keg.x - ladderX) < floorData.speed &&
                        keg.lastLadder !== ladderX
                    ) {
                        keg.lastLadder = ladderX;

                        if (Math.random() < floorData.ladderChance) {
                            keg.mode = "ladder";
                            keg.x = ladderX;
                        }
                    }
                });
            }
        } else if (keg.mode === "ladder") {
            keg.y += 1.3;

            if (keg.y >= pagodaSurfaceY(keg.platform - 1, keg.x)) {
                keg.platform--;
                keg.mode = "roll";
                keg.dir = PAGODA_PLATFORMS[keg.platform].dir;
                keg.y = pagodaSurfaceY(keg.platform, keg.x);
            }
        } else {
            keg.vy += 0.3;
            keg.y += keg.vy;
            keg.x += keg.dir * floorData.speed * 0.5;

            const lower = PAGODA_PLATFORMS[keg.platform - 1];

            if (
                lower &&
                keg.x >= lower.x1 &&
                keg.x <= lower.x2 &&
                keg.y >= pagodaSurfaceY(keg.platform - 1, keg.x)
            ) {
                keg.platform--;
                keg.mode = "roll";
                keg.dir = PAGODA_PLATFORMS[keg.platform].dir;
                keg.y = pagodaSurfaceY(keg.platform, keg.x);
            }
        }
    });

    run.kegs = run.kegs.filter((keg) =>
        keg.y < 260 && !(keg.platform === 0 && keg.x < 10)
    );
}

function updatePagoda() {

    const run = pagodaRun;
    const input = pagodaInput;
    pagodaInput = null;
    run.animationTime++;

    if (input === "cancel") {
        endPagoda(false);
        return;
    }

    if (run.state === "ready") {
        if (input === "jump") {
            run.state = "playing";
        }

        return;
    }

    if (run.state === "hit") {
        run.timer--;

        if (run.timer <= 0) {
            startPagodaFloor(run.floor);
        }

        return;
    }

    if (run.state === "cleared") {
        run.timer--;

        if (run.timer <= 0) {
            if (run.floor + 1 >= PAGODA_FLOORS.length) {
                run.state = "won";
                run.timer = 40;
            } else {
                startPagodaFloor(run.floor + 1);
            }
        }

        return;
    }

    if (run.state === "won") {
        run.timer--;

        if (run.timer <= 0 && input === "jump") {
            endPagoda(true);
        }

        return;
    }

    const floorData = PAGODA_FLOORS[run.floor];
    const moveDir = ((keys["arrowright"] || keys["d"]) ? 1 : 0) -
        ((keys["arrowleft"] || keys["a"]) ? 1 : 0);
    const climbDir = ((keys["arrowdown"] || keys["s"]) ? 1 : 0) -
        ((keys["arrowup"] || keys["w"]) ? 1 : 0);

    run.moving = false;

    if (run.ladder) {
        const ladder = run.ladder;
        const topY = pagodaSurfaceY(ladder.lower + 1, ladder.x);
        const bottomY = pagodaSurfaceY(ladder.lower, ladder.x);

        run.y += climbDir * PAGODA_CLIMB;
        run.moving = climbDir !== 0;

        if (run.y <= topY) {
            run.y = topY;
            run.platform = ladder.lower + 1;
            run.ladder = null;
        } else if (run.y >= bottomY) {
            run.y = bottomY;
            run.platform = ladder.lower;
            run.ladder = null;
        }
    } else if (!run.airborne) {
        run.x = Math.max(10, Math.min(310, run.x + moveDir * PAGODA_WALK));
        run.moving = moveDir !== 0;

        if (moveDir) {
            run.facing = moveDir;
        }

        const platform = PAGODA_PLATFORMS[run.platform];

        if (run.x < platform.x1 || run.x > platform.x2) {
            run.airborne = true;
            run.vy = 0;
        } else {
            run.y = pagodaSurfaceY(run.platform, run.x);

            if (climbDir !== 0) {
                const gap = climbDir < 0 ? run.platform : run.platform - 1;
                const ladderX = gap >= 0 && gap < floorData.ladders.length
                    ? floorData.ladders[gap].find((x) => Math.abs(x - run.x) < 6)
                    : undefined;

                if (ladderX !== undefined) {
                    run.ladder = { x: ladderX, lower: gap };
                    run.x = ladderX;
                }
            } else if (input === "jump") {
                run.airborne = true;
                run.vy = PAGODA_JUMP;
            }
        }
    }

    if (run.airborne) {
        run.x = Math.max(10, Math.min(310, run.x + moveDir * PAGODA_WALK));

        if (moveDir) {
            run.facing = moveDir;
        }

        const previousY = run.y;
        let landing = null;

        run.vy += PAGODA_GRAVITY;
        run.y += run.vy;

        if (run.vy > 0) {
            PAGODA_PLATFORMS.forEach((platform, index) => {
                if (run.x < platform.x1 || run.x > platform.x2) {
                    return;
                }

                const surface = pagodaSurfaceY(index, run.x);

                if (
                    previousY <= surface + 0.5 &&
                    run.y >= surface &&
                    (!landing || surface < landing.surface)
                ) {
                    landing = { index, surface };
                }
            });
        }

        if (landing) {
            run.platform = landing.index;
            run.y = landing.surface;
            run.airborne = false;
            run.vy = 0;
        }
    }

    updatePagodaKegs(run, floorData);

    const struck = run.kegs.some((keg) =>
        Math.abs(keg.x - run.x) < 9 &&
        run.y > keg.y - 11 &&
        run.y - 20 < keg.y
    );

    if (struck) {
        run.state = "hit";
        run.timer = 50;
        run.hits++;
        return;
    }

    if (
        run.platform === 4 &&
        !run.airborne &&
        !run.ladder &&
        run.x >= PAGODA_GOAL_X
    ) {
        run.state = "cleared";
        run.timer = 50;
    }
}

function drawPagodaClimb() {

    const run = pagodaRun;
    const floorData = PAGODA_FLOORS[run.floor];

    ctx.fillStyle = "#2b2024";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = "#35282c";
    for (let plankX = 0; plankX < GAME_WIDTH; plankX += 20) {
        ctx.fillRect(plankX, 0, 2, GAME_HEIGHT);
    }

    // The pagoda's central pillar
    ctx.fillStyle = "#4a3324";
    ctx.fillRect(148, 0, 24, GAME_HEIGHT);
    ctx.fillStyle = "#5c4030";
    ctx.fillRect(148, 0, 3, GAME_HEIGHT);

    PAGODA_PLATFORMS.forEach((platform) => {
        ctx.fillStyle = "#6b4630";
        ctx.beginPath();
        ctx.moveTo(platform.x1, platform.y1);
        ctx.lineTo(platform.x2, platform.y2);
        ctx.lineTo(platform.x2, platform.y2 + 7);
        ctx.lineTo(platform.x1, platform.y1 + 7);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#b07a4a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(platform.x1, platform.y1 + 1);
        ctx.lineTo(platform.x2, platform.y2 + 1);
        ctx.stroke();
    });

    floorData.ladders.forEach((ladderXs, gap) => {
        ladderXs.forEach((ladderX) => {
            const top = pagodaSurfaceY(gap + 1, ladderX);
            const bottom = pagodaSurfaceY(gap, ladderX);

            ctx.fillStyle = "#b08a52";
            ctx.fillRect(ladderX - 4, top, 2, bottom - top);
            ctx.fillRect(ladderX + 2, top, 2, bottom - top);

            for (let rung = top + 4; rung < bottom; rung += 6) {
                ctx.fillRect(ladderX - 4, rung, 8, 2);
            }
        });
    });

    const goalY = pagodaSurfaceY(4, 270);

    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(258, goalY - 28, 24, 3);
    ctx.fillStyle = "#2b1c1a";
    ctx.fillRect(261, goalY - 25, 18, 25);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(267, goalY - 36, 6, 6);

    drawYakuzaSprite(14, pagodaSurfaceY(4, 24) - 20);
    ctx.fillStyle = "#8c5c38";
    ctx.fillRect(34, pagodaSurfaceY(4, 40) - 10, 10, 10);

    run.kegs.forEach((keg) => {
        const centerY = keg.y - 6;

        ctx.fillStyle = "#8c5c38";
        ctx.beginPath();
        ctx.arc(keg.x, centerY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#3a2418";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(keg.x - Math.cos(keg.angle) * 5, centerY - Math.sin(keg.angle) * 5);
        ctx.lineTo(keg.x + Math.cos(keg.angle) * 5, centerY + Math.sin(keg.angle) * 5);
        ctx.stroke();
        ctx.strokeStyle = "#d6b56c";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(keg.x, centerY, 5, 0, Math.PI * 2);
        ctx.stroke();
    });

    const px = Math.round(run.x);
    const py = Math.round(run.y);
    const stride = Math.floor(run.animationTime / 6) % 2;
    const stepping = run.moving && !run.airborne;

    ctx.fillStyle = "#2d2a2a";

    if (run.airborne) {
        ctx.fillRect(px - 4, py - 6, 3, 4);
        ctx.fillRect(px + 1, py - 5, 3, 4);
    } else if (stepping) {
        ctx.fillRect(px - 5, py - 6, 4, stride ? 6 : 4);
        ctx.fillRect(px + 1, py - 6, 4, stride ? 4 : 6);
    } else {
        ctx.fillRect(px - 4, py - 6, 8, 6);
    }

    ctx.fillStyle = getPlayerWeaponColor();
    ctx.fillRect(px - 9 * run.facing - 1, py - 24, 2, 14);
    ctx.fillStyle = getPlayerArmorColor();
    ctx.fillRect(px - 6, py - 16, 12, 10);
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(px - 4, py - 24, 8, 8);
    ctx.fillStyle = "#30231d";
    ctx.fillRect(px - 5, py - 26, 10, 4);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(px + (run.facing > 0 ? 1 : -3), py - 21, 2, 2);

    ctx.fillStyle = "#ffffff";
    ctx.font = "9px Arial";
    ctx.fillText(`Story ${run.floor + 1}/${PAGODA_FLOORS.length}`, 12, 12);
    ctx.textAlign = "right";
    ctx.fillText(`Hits: ${run.hits}`, 308, 12);
    ctx.textAlign = "center";

    if (run.state === "ready") {
        ctx.fillStyle = "rgba(23, 23, 23, 0.85)";
        ctx.fillRect(30, 100, 260, 44);
        ctx.fillStyle = "#ffffff";
        ctx.font = "10px Arial";
        ctx.fillText("Arrows: move and climb ladders. Space: jump the kegs.", 160, 118);
        ctx.fillStyle = "#cccccc";
        ctx.font = "9px Arial";
        ctx.fillText("Press Space to begin. Escape to leave.", 160, 134);
    } else if (run.state === "hit") {
        ctx.fillStyle = "rgba(210, 70, 55, 0.3)";
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        ctx.fillStyle = "#f0c76b";
        ctx.font = "bold 14px Georgia";
        ctx.fillText("A keg struck you!", 160, 120);
    } else if (run.state === "cleared") {
        ctx.fillStyle = "#f0c76b";
        ctx.font = "bold 14px Georgia";
        ctx.fillText(`Story ${run.floor + 1} cleared!`, 160, 120);
    } else if (run.state === "won") {
        ctx.fillStyle = "rgba(23, 23, 23, 0.92)";
        ctx.fillRect(40, 80, 240, 64);
        ctx.strokeStyle = "#d6b56c";
        ctx.lineWidth = 1;
        ctx.strokeRect(40, 80, 240, 64);
        ctx.fillStyle = "#f0c76b";
        ctx.font = "bold 13px Georgia";
        ctx.fillText("You reach the top of the pagoda!", 160, 106);
        ctx.fillStyle = "#ffffff";
        ctx.font = "10px Arial";
        ctx.fillText("You take the temple relic.", 160, 122);
        ctx.fillStyle = "#aaaaaa";
        ctx.font = "9px Arial";
        ctx.fillText("Press Space to return", 160, 136);
    }

    ctx.textAlign = "left";
}
