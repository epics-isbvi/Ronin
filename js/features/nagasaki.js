const NAGASAKI_CHANNELS = [
    { column: 0, row: 0, ports: ["left", "right"], route: false },
    { column: 1, row: 0, ports: ["down", "right"], route: true },
    { column: 2, row: 0, ports: ["left", "down"], route: true },
    { column: 0, row: 1, ports: ["left", "right"], route: true },
    { column: 1, row: 1, ports: ["left", "up"], route: true },
    { column: 2, row: 1, ports: ["up", "down"], route: true }
];

const NAGASAKI_BELL_SEQUENCES = [
    [0, 3, 1],
    [2, 0, 4, 1],
    [4, 2, 1, 3, 0]
];

const NAGASAKI_LANTERN_PARTS = ["Base", "Shaft", "Platform", "Light chamber", "Roof"];

// Pruning rules: dead wood, drooping branches, strays outside the outline, and the weaker of two crossing branches.
const NAGASAKI_BONSAI_BRANCHES = [
    { x1: 126, y1: 112, x2: 78, y2: 98, width: 3, prune: false,
        look: "Green and upright, inside the outline.",
        reason: "It balances the left side. Keep it." },
    { x1: 126, y1: 126, x2: 172, y2: 108, width: 4, prune: false,
        look: "Thick and healthy. A thin shoot crosses it.",
        reason: "It's the stronger of the crossing pair. Keep it." },
    { x1: 127, y1: 100, x2: 168, y2: 124, width: 2, prune: true,
        look: "Thin and green. It crosses a thicker branch.",
        reason: "Two crossing branches rub each other; the thinner one goes." },
    { x1: 124, y1: 151, x2: 73, y2: 146, width: 3, prune: true, dead: true,
        look: "Grey, brittle and bare of needles.",
        reason: "Dead wood draws the eye and gives nothing back." },
    { x1: 123, y1: 160, x2: 82, y2: 183, width: 3, prune: true,
        look: "Green, but it points down toward the pot.",
        reason: "A drooping branch breaks the pine's rising line." },
    { x1: 126, y1: 92, x2: 212, y2: 84, width: 3, prune: true,
        look: "Healthy, but it reaches far past the dotted outline.",
        reason: "A stray branch throws the whole tree off balance." },
    { x1: 122, y1: 170, x2: 170, y2: 158, width: 3, prune: false,
        look: "Green, level, and inside the outline.",
        reason: "It fills the lower right. Keep it." }
];
const NAGASAKI_BONSAI_CUTS = NAGASAKI_BONSAI_BRANCHES.filter((branch) => branch.prune).length;

function getNagasakiSegmentDistance(x, y, branch) {

    const dx = branch.x2 - branch.x1;
    const dy = branch.y2 - branch.y1;
    const t = Math.max(0, Math.min(1,
        ((x - branch.x1) * dx + (y - branch.y1) * dy) / (dx * dx + dy * dy)
    ));

    return Math.hypot(x - (branch.x1 + dx * t), y - (branch.y1 + dy * t));
}

// Lantern parts, bottom to top. Sizes are in lantern units; rects are offsets from the part's top-left.
const NAGASAKI_LANTERN_SHAPES = [
    { w: 12, h: 4, rects: [[0, 0, 12, 4]] },
    { w: 6, h: 9, rects: [[0, 0, 6, 9]] },
    { w: 18, h: 4, rects: [[0, 0, 18, 4]] },
    { w: 12, h: 8, rects: [[0, 0, 12, 8]], window: [4, 2, 4, 4] },
    { w: 22, h: 7, rects: [[3, 0, 16, 4], [0, 4, 22, 3]] }
];
const NAGASAKI_LANTERN_TRAY = [2, 4, 0, 3, 1];
const NAGASAKI_LANTERN_STACK = { x: 96, y: 134, scale: 3 };
const NAGASAKI_LANTERN_STACK_TOPS = [10, 2, -1, -9, -16];
const NAGASAKI_LANTERN_MOSS = [
    { x: 150, y: 95 }, { x: 176, y: 98 }, { x: 138, y: 106 },
    { x: 156, y: 120 }, { x: 172, y: 126 }, { x: 134, y: 141 },
    { x: 186, y: 141 }, { x: 160, y: 158 }, { x: 150, y: 174 },
    { x: 176, y: 174 }
];

function scrubNagasakiLantern(run, point) {

    NAGASAKI_LANTERN_MOSS.forEach((moss, index) => {
        if (!run.mossCleared.includes(index) &&
            Math.hypot(moss.x - point.x, moss.y - point.y) < 12) {
            run.mossCleared.push(index);
        }
    });

    if (run.mossCleared.length >= NAGASAKI_LANTERN_MOSS.length && run.state === "cleaning") {
        run.state = "assembling";
        run.cursor = 0;
        run.message = "The stone is clean. Now rebuild it from the base up.";
    }
}

function placeNagasakiLanternPiece(run, part) {

    if (run.assembly.includes(part)) {
        return;
    }

    const expected = run.assembly.length;

    if (part === expected) {
        run.assembly.push(part);
        run.message = `${NAGASAKI_LANTERN_PARTS[part]} set in place.`;

        if (run.assembly.length >= NAGASAKI_LANTERN_PARTS.length) {
            finishNagasakiActivity("lantern");
        }

        return;
    }

    const want = NAGASAKI_LANTERN_SHAPES[expected];
    const got = NAGASAKI_LANTERN_SHAPES[part];

    run.message = got.w !== want.w
        ? `That piece is ${got.w > want.w ? "wider" : "narrower"} than the gap.`
        : `That piece is ${got.h > want.h ? "taller" : "shorter"} than the gap.`;
}

// Dotted ripple lines the player rakes over; each sample is one spot to cover.
const NAGASAKI_GRAVEL_GUIDE = [[40, 14], [66, 24], [92, 34]].flatMap(([rx, ry]) =>
    Array.from({ length: 20 }, (_, index) => {
        const angle = 0.15 + (index / 19) * Math.PI * 1.5;

        return { x: 158 + Math.cos(angle) * rx, y: 157 + Math.sin(angle) * ry };
    })
);

function coverNagasakiGravel(run, from, to) {

    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 4));

    for (let step = 0; step <= steps; step++) {
        const x = from.x + (to.x - from.x) * (step / steps);
        const y = from.y + (to.y - from.y) * (step / steps);

        NAGASAKI_GRAVEL_GUIDE.forEach((sample, index) => {
            if (!run.gravelCovered.includes(index) &&
                Math.hypot(sample.x - x, sample.y - y) < 9) {
                run.gravelCovered.push(index);
            }
        });
    }

    if (run.gravelCovered.length >= NAGASAKI_GRAVEL_GUIDE.length * 0.8 &&
        run.state === "raking") {
        finishNagasakiActivity("gravel");
    }
}

function countNagasakiWaterSet(run) {

    return NAGASAKI_CHANNELS.filter((channel, index) =>
        channel.route && run.waterRotations[index] === 0
    ).length;
}

function getNagasakiHint(run) {

    if (run.type === "bonsai") {
        return {
            goal: `Prune what doesn't belong (${run.trimmed.length}/${NAGASAKI_BONSAI_CUTS}).`,
            how: "Tap a branch to look closely, tap it again to cut."
        };
    }

    if (run.type === "gravel") {
        const percent = Math.min(100, Math.floor(
            run.gravelCovered.length / (NAGASAKI_GRAVEL_GUIDE.length * 0.8) * 100
        ));

        return {
            goal: `Rake along the dotted ripples (${percent}%).`,
            how: "Drag across the sand, or hold the arrows / stick to glide."
        };
    }

    if (run.type === "water") {
        return {
            goal: `Join spring to pond: ${countNagasakiWaterSet(run)}/5 pieces set.`,
            how: "Tap a piece to turn it. Blue pieces fit."
        };
    }

    if (run.type === "lantern") {
        if (run.state === "cleaning") {
            return {
                goal: `Step 1 of 2: brush off the moss (${run.mossCleared.length}/${NAGASAKI_LANTERN_MOSS.length}).`,
                how: "Drag over the green moss, or hold the arrows to glide the brush."
            };
        }

        return {
            goal: `Step 2 of 2: rebuild it, base first (${run.assembly.length}/5).`,
            how: "Tap the piece that fits the glowing gap."
        };
    }

    if (run.state === "hanging") {
        return {
            goal: `Step 1 of 2: hang all 5 bells (${run.bellsHung.length}/5).`,
            how: "Tap each bell, or arrows + Space."
        };
    }

    if (run.state === "listening") {
        return {
            goal: `Step 2 of 2: watch the lights (round ${run.bellRound + 1}/3).`,
            how: "Remember the order they glow."
        };
    }

    return {
        goal: "Your turn: ring the bells in the same order.",
        how: "Tap bells in order, or arrows + Space."
    };
}

const NAGASAKI_READY_TEXT = {
    bonsai: ["Study the pine and prune what doesn't belong.", "Tap a branch to look closely, tap again to cut."],
    gravel: ["Rake the sand along the dotted ripple lines.", "Drag across the sand, or hold the arrows to glide."],
    water: ["Turn the channels to join the spring to the pond.", "Tap a piece to turn it. Pieces that fit turn blue."],
    lantern: ["Restore the lantern in two steps: brush off the moss,", "then rebuild it from the base up, matching each piece to its gap."],
    bells: ["Hang five bells, then watch them glow in order.", "Ring the bells in the same order to finish."]
};

function startNagasakiActivity(type) {

    nagasakiActivity = {
        type,
        state: "ready",
        message: "",
        mossCleared: [],
        inspected: -1,
        gravelCovered: [],
        cursor: 0,
        trimmed: [],
        rakePoints: [],
        rakeLength: 0,
        rakeDragging: false,
        rakeCursor: { x: 76, y: 174 },
        waterRotations: [...nagasakiWaterRotations],
        cleanCount: 0,
        foundPieces: [],
        assembly: [],
        bellPhase: "hang",
        bellsHung: [],
        bellRound: 0,
        bellStep: 0,
        bellTimer: 30,
        bellLit: -1
    };
    nagasakiInput = null;
    if (type === "lantern") {
        nagasakiActivity.rakeCursor = { x: 160, y: 132 };
    }
    gameMode = "nagasaki-activity";
}

function leaveNagasakiActivity() {

    nagasakiActivity = null;
    nagasakiInput = null;
    gameMode = "explore";
    activeInteraction = null;
    releaseAllKeys();
}

function finishNagasakiActivity(type) {

    worldState.flags[`nagasaki-${type}-complete`] = true;
    nagasakiActivity.state = "complete";
    nagasakiActivity.message = "The garden is a little more peaceful.";
    nagasakiActivity.rakeDragging = false;
}

function nagasakiGardenOnKey(key) {

    if (key === "escape" || key === "b") {
        nagasakiInput = "leave";
    } else if (key === "arrowleft" || key === "a") {
        nagasakiInput = "left";
    } else if (key === "arrowright" || key === "d") {
        nagasakiInput = "right";
    } else if (key === "arrowup" || key === "w") {
        nagasakiInput = "up";
    } else if (key === "arrowdown" || key === "s") {
        nagasakiInput = "down";
    } else if (key === " " || key === "enter") {
        nagasakiInput = "select";
    }
}

function updateNagasakiActivity() {

    const run = nagasakiActivity;
    const input = nagasakiInput;
    nagasakiInput = null;

    if (!run) {
        leaveNagasakiActivity();
        return;
    }

    if (input === "leave") {
        leaveNagasakiActivity();
        return;
    }

    if (run.state === "complete") {
        if (input === "select") {
            leaveNagasakiActivity();
        }

        return;
    }

    if (run.state === "ready") {
        if (input === "select") {
            run.state = run.type === "bonsai" ? "trimming" :
                run.type === "gravel" ? "raking" :
                run.type === "water" ? "routing" :
                run.type === "lantern" ? "cleaning" : "hanging";
        }

        return;
    }

    if (run.type === "bonsai") {
        const count = NAGASAKI_BONSAI_BRANCHES.length;

        if (input === "left") {
            run.cursor = (run.cursor + count - 1) % count;
        } else if (input === "right") {
            run.cursor = (run.cursor + 1) % count;
        } else if (input === "select") {
            const branch = NAGASAKI_BONSAI_BRANCHES[run.cursor];

            if (run.trimmed.includes(run.cursor)) {
                run.message = "That branch is already pruned.";
            } else if (run.inspected !== run.cursor) {
                run.inspected = run.cursor;
                run.message = `${run.cursor + 1}: ${branch.look}`;
            } else if (branch.prune) {
                run.trimmed.push(run.cursor);
                run.inspected = -1;
                run.message = `A clean cut. ${branch.reason}`;

                if (run.trimmed.length >= NAGASAKI_BONSAI_CUTS) {
                    finishNagasakiActivity("bonsai");
                }
            } else {
                run.inspected = -1;
                run.message = `You hold back the shears. ${branch.reason}`;
            }
        }
    } else if (run.type === "gravel") {
        // Held arrows glide the rake smoothly, so keyboard and stick users can follow the dots.
        const dx = ((keys["arrowright"] || keys["d"]) ? 1 : 0) - ((keys["arrowleft"] || keys["a"]) ? 1 : 0);
        const dy = ((keys["arrowdown"] || keys["s"]) ? 1 : 0) - ((keys["arrowup"] || keys["w"]) ? 1 : 0);

        if (dx || dy) {
            const speed = 1.4 / Math.hypot(dx, dy);
            const next = {
                x: Math.max(32, Math.min(288, run.rakeCursor.x + dx * speed)),
                y: Math.max(112, Math.min(202, run.rakeCursor.y + dy * speed))
            };

            run.rakeLength += Math.hypot(next.x - run.rakeCursor.x, next.y - run.rakeCursor.y);
            coverNagasakiGravel(run, run.rakeCursor, next);
            run.rakeCursor = next;
            run.rakePoints.push(next);
        }
    } else if (run.type === "water") {
        if (input === "left" || input === "up") {
            run.cursor = (run.cursor + NAGASAKI_CHANNELS.length - 1) % NAGASAKI_CHANNELS.length;
        } else if (input === "right" || input === "down") {
            run.cursor = (run.cursor + 1) % NAGASAKI_CHANNELS.length;
        } else if (input === "select") {
            run.waterRotations[run.cursor] = (run.waterRotations[run.cursor] + 1) % 4;
            nagasakiWaterRotations = [...run.waterRotations];

            const routeAligned = NAGASAKI_CHANNELS.every((channel, index) =>
                !channel.route || run.waterRotations[index] === 0
            );

            run.message = routeAligned
                ? "Water reaches the pond. The fish return."
                : "The channel turns. Blue pieces are in the right place.";

            if (routeAligned) {
                finishNagasakiActivity("water");
            }
        }
    } else if (run.type === "lantern") {
        if (run.state === "cleaning") {
            const dx = ((keys["arrowright"] || keys["d"]) ? 1 : 0) - ((keys["arrowleft"] || keys["a"]) ? 1 : 0);
            const dy = ((keys["arrowdown"] || keys["s"]) ? 1 : 0) - ((keys["arrowup"] || keys["w"]) ? 1 : 0);

            if (dx || dy) {
                const speed = 1.4 / Math.hypot(dx, dy);

                run.rakeCursor = {
                    x: Math.max(100, Math.min(220, run.rakeCursor.x + dx * speed)),
                    y: Math.max(80, Math.min(184, run.rakeCursor.y + dy * speed))
                };
                scrubNagasakiLantern(run, run.rakeCursor);
            }
        } else if (run.state === "assembling") {
            if (input === "left" || input === "up") {
                run.cursor = (run.cursor + 4) % 5;
            } else if (input === "right" || input === "down") {
                run.cursor = (run.cursor + 1) % 5;
            } else if (input === "select") {
                placeNagasakiLanternPiece(run, NAGASAKI_LANTERN_TRAY[run.cursor]);
            }
        }
    } else if (run.type === "bells") {
        if (run.state === "hanging") {
            if (input === "left") {
                run.cursor = (run.cursor + 4) % 5;
            } else if (input === "right") {
                run.cursor = (run.cursor + 1) % 5;
            } else if (input === "select" && !run.bellsHung.includes(run.cursor)) {
                run.bellsHung.push(run.cursor);

                if (run.bellsHung.length >= 5) {
                    run.state = "listening";
                    run.bellRound = 0;
                    run.bellStep = 0;
                    run.bellTimer = 30;
                    run.bellLit = -1;
                }
            }
        } else if (run.state === "listening") {
            if (input === "select") {
                run.bellStep = 0;
                run.bellTimer = 30;
                run.bellLit = -1;
            }

            run.bellTimer--;

            if (run.bellTimer <= 0) {
                const pattern = NAGASAKI_BELL_SEQUENCES[run.bellRound];

                if (run.bellLit === -1) {
                    run.bellLit = pattern[0];
                    run.bellStep = 1;
                    run.bellTimer = 24;
                } else if (run.bellStep < pattern.length) {
                    run.bellLit = pattern[run.bellStep];
                    run.bellStep++;
                    run.bellTimer = 24;
                } else {
                    run.bellLit = -1;
                    run.state = "ringing";
                    run.bellStep = 0;
                    run.cursor = 0;
                }
            }
        } else if (run.state === "ringing") {
            if (input === "left") {
                run.cursor = (run.cursor + 4) % 5;
            } else if (input === "right") {
                run.cursor = (run.cursor + 1) % 5;
            } else if (input === "select") {
                const pattern = NAGASAKI_BELL_SEQUENCES[run.bellRound];

                if (run.cursor === pattern[run.bellStep]) {
                    run.bellStep++;

                    if (run.bellStep >= pattern.length) {
                        run.bellRound++;

                        if (run.bellRound >= NAGASAKI_BELL_SEQUENCES.length) {
                            finishNagasakiActivity("bells");
                        } else {
                            run.state = "listening";
                            run.bellStep = 0;
                            run.bellTimer = 30;
                            run.bellLit = -1;
                        }
                    }
                } else {
                    run.bellStep = 0;
                    run.bellTimer = 30;
                    run.bellLit = -1;
                    run.state = "listening";
                    run.message = "The pattern repeats. Listen for the lights.";
                }
            }
        }
    }
}

function nagasakiActivityOnKey(key) {

    if (key === "escape" || key === "b") {
        nagasakiInput = "leave";
    } else if (key === "arrowleft" || key === "a") {
        nagasakiInput = "left";
    } else if (key === "arrowright" || key === "d") {
        nagasakiInput = "right";
    } else if (key === "arrowup" || key === "w") {
        nagasakiInput = "up";
    } else if (key === "arrowdown" || key === "s") {
        nagasakiInput = "down";
    } else if (key === " " || key === "enter") {
        nagasakiInput = "select";
    }
}

function nagasakiActivityPointerDown(x, y) {

    const run = nagasakiActivity;

    if (!run) {
        return;
    }

    if (run.state === "ready" || run.state === "complete") {
        nagasakiInput = "select";
        return;
    }

    if (run.type === "bonsai" && run.state === "trimming") {
        let branch = -1;

        if (y >= 190) {
            const slot = Math.floor((x - 28) / 38);

            branch = slot >= 0 && slot < NAGASAKI_BONSAI_BRANCHES.length ? slot : -1;
        } else {
            let nearest = 12;

            NAGASAKI_BONSAI_BRANCHES.forEach((candidate, index) => {
                const distance = getNagasakiSegmentDistance(x, y, candidate);

                if (distance < nearest) {
                    nearest = distance;
                    branch = index;
                }
            });
        }

        if (branch >= 0) {
            run.cursor = branch;
            nagasakiInput = "select";
        }
    } else if (run.type === "gravel" && run.state === "raking") {
        if (x >= 32 && x <= 288 && y >= 112 && y <= 202) {
            run.rakeDragging = true;
            run.rakeCursor = { x, y };
            run.rakePoints.push({ x, y });
            coverNagasakiGravel(run, { x, y }, { x, y });
        }
    } else if (run.type === "water" && run.state === "routing") {
        const column = Math.floor((x - 64) / 64);
        const row = Math.floor((y - 82) / 52);

        if (column >= 0 && column < 3 && row >= 0 && row < 2) {
            run.cursor = row * 3 + column;
            nagasakiInput = "select";
        }
    } else if (run.type === "lantern") {
        if (run.state === "cleaning" && x >= 100 && x <= 220 && y >= 80 && y <= 184) {
            run.rakeDragging = true;
            run.rakeCursor = { x, y };
            scrubNagasakiLantern(run, { x, y });
        } else if (run.state === "assembling") {
            const column = Math.floor((x - 160) / 44);
            const row = Math.floor((y - 72) / 52);
            const cell = row * 3 + column;

            if (column >= 0 && column < 3 && row >= 0 && row < 2 && cell < 5) {
                run.cursor = cell;
                nagasakiInput = "select";
            }
        }
    } else if (run.type === "bells") {
        const bell = Math.round((x - 60) / 50);

        if (
            bell >= 0 && bell < 5 &&
            x >= 42 && x <= 278 &&
            ((run.state === "hanging" && y >= 70 && y <= 168) ||
                (run.state === "ringing" && y >= 90 && y <= 180))
        ) {
            run.cursor = bell;
            nagasakiInput = "select";
        } else if (run.state === "listening") {
            nagasakiInput = "select";
        }
    }
}

function nagasakiActivityPointerMove(x, y) {

    const run = nagasakiActivity;

    const gravel = run && run.type === "gravel" && run.state === "raking";
    const lantern = run && run.type === "lantern" && run.state === "cleaning";

    if (!run || !(gravel || lantern) || !run.rakeDragging) {
        return;
    }

    if (lantern) {
        run.rakeCursor = {
            x: Math.max(100, Math.min(220, x)),
            y: Math.max(80, Math.min(184, y))
        };
        scrubNagasakiLantern(run, run.rakeCursor);
        return;
    }

    const point = {
        x: Math.max(32, Math.min(288, x)),
        y: Math.max(112, Math.min(202, y))
    };
    const previous = run.rakePoints[run.rakePoints.length - 1];

    if (previous) {
        const distance = Math.hypot(point.x - previous.x, point.y - previous.y);

        if (distance > 2) {
            run.rakeLength += distance;
            run.rakePoints.push(point);
            coverNagasakiGravel(run, previous, point);
            run.rakeCursor = point;
        }
    }
}

function nagasakiActivityPointerUp() {

    if (nagasakiActivity) {
        nagasakiActivity.rakeDragging = false;
    }
}

function drawNagasakiActivity() {

    const run = nagasakiActivity;
    const titles = {
        bonsai: "THE BONSAI KEEPER",
        gravel: "THE GRAVEL GARDEN",
        water: "THE WATER GARDEN",
        lantern: "THE STONE LANTERNS",
        bells: "THE WIND GARDEN"
    };

    ctx.fillStyle = "#263b34";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = "#768467";
    ctx.fillRect(0, 0, GAME_WIDTH, 56);
    ctx.fillStyle = "#171917";
    ctx.fillRect(8, 8, 304, 44);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 1;
    ctx.strokeRect(8, 8, 304, 44);
    ctx.fillStyle = "#f0e6c8";
    ctx.font = "bold 11px Georgia";
    ctx.textAlign = "center";
    ctx.fillText(titles[run.type], 160, 25);
    ctx.fillStyle = "#c7c5b6";
    ctx.font = "8px Arial";

    const hint = getNagasakiHint(run);
    const status = run.state === "ready"
        ? "Peaceful and untimed. Nothing here can go wrong."
        : hint.goal;

    ctx.fillText(status, 160, 42);
    ctx.textAlign = "left";

    if (run.state === "ready") {
        drawNagasakiActivityReady(run, titles[run.type]);
        return;
    }

    if (run.type === "bonsai") {
        drawNagasakiBonsaiActivity(run);
    } else if (run.type === "gravel") {
        drawNagasakiGravelActivity(run);
    } else if (run.type === "water") {
        drawNagasakiWaterActivity(run);
    } else if (run.type === "lantern") {
        drawNagasakiLanternActivity(run);
    } else if (run.type === "bells") {
        drawNagasakiBellActivity(run);
    }

    if (run.state === "complete") {
        ctx.fillStyle = "rgba(18, 24, 21, 0.94)";
        ctx.fillRect(36, 76, 248, 92);
        ctx.strokeStyle = "#d6b56c";
        ctx.strokeRect(36, 76, 248, 92);
        ctx.fillStyle = "#e3d5a4";
        ctx.font = "bold 13px Georgia";
        ctx.textAlign = "center";
        ctx.fillText("A quieter garden takes shape.", 160, 107);
        ctx.fillStyle = "#ffffff";
        ctx.font = "9px Arial";
        ctx.fillText("The keeper will remember this kindness.", 160, 128);
        ctx.fillStyle = "#b8c5a6";
        ctx.fillText("Space to return to the garden", 160, 150);
        ctx.textAlign = "left";
        return;
    }

    if (run.message) {
        ctx.fillStyle = "rgba(21, 25, 21, 0.9)";
        ctx.fillRect(22, 211, 276, 20);
        ctx.fillStyle = "#f0e6c8";
        ctx.font = run.message.length > 52 ? "7px Arial" : "8px Arial";
        ctx.textAlign = "center";
        ctx.fillText(run.message, 160, 224);
        ctx.textAlign = "left";
    }

    ctx.fillStyle = "#c9c3aa";
    ctx.font = "7px Arial";
    ctx.fillText(hint.how, 12, 237);
    ctx.textAlign = "right";
    ctx.fillText("B / Esc: leave", 308, 237);
    ctx.textAlign = "left";
}

function drawNagasakiActivityReady(run, title) {

    ctx.fillStyle = "#1c211d";
    ctx.fillRect(28, 72, 264, 104);
    ctx.strokeStyle = "#d6b56c";
    ctx.strokeRect(28, 72, 264, 104);
    ctx.fillStyle = "#e3d5a4";
    ctx.font = "bold 11px Georgia";
    ctx.textAlign = "center";
    ctx.fillText(title, 160, 98);
    ctx.fillStyle = "#ffffff";
    ctx.font = "9px Arial";
    const [goalLine, howLine] = NAGASAKI_READY_TEXT[run.type];

    ctx.fillText("GOAL", 160, 118);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(goalLine, 160, 132);
    ctx.fillText(howLine, 160, 146);
    ctx.fillStyle = "#b9c5ae";
    ctx.fillText("No timer, no penalty. B leaves.", 160, 160);
    ctx.fillText("Press Space or tap to begin.", 160, 171);
    ctx.textAlign = "left";
}

function drawNagasakiBonsaiActivity(run) {

    const branches = NAGASAKI_BONSAI_BRANCHES;

    ctx.fillStyle = "#d6c9a8";
    ctx.fillRect(24, 64, 272, 142);

    // Dotted outline the finished tree should sit inside.
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = "rgba(67, 102, 69, 0.7)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(125, 130, 70, 58, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#5a3d27";
    ctx.fillRect(104, 178, 34, 7);
    ctx.fillStyle = "#785b38";
    ctx.fillRect(110, 181, 22, 3);
    ctx.strokeStyle = "#5a3d27";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(120, 180);
    ctx.lineTo(128, 83);
    ctx.stroke();
    ctx.fillStyle = "#315e3c";
    ctx.beginPath();
    ctx.ellipse(128, 86, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    branches.forEach((branch, index) => {
        const cut = run.trimmed.includes(index);
        const selected = run.cursor === index;

        if (cut) {
            ctx.strokeStyle = "#c8b995";
            ctx.lineWidth = branch.width;
            ctx.beginPath();
            ctx.moveTo(branch.x1, branch.y1);
            ctx.lineTo(branch.x1 + (branch.x2 - branch.x1) * 0.12, branch.y1 + (branch.y2 - branch.y1) * 0.12);
            ctx.stroke();
            return;
        }

        ctx.strokeStyle = branch.dead ? "#9a9588" : "#5a3d27";
        ctx.lineWidth = branch.width;
        ctx.beginPath();
        ctx.moveTo(branch.x1, branch.y1);
        ctx.lineTo(branch.x2, branch.y2);
        ctx.stroke();

        if (!branch.dead) {
            ctx.fillStyle = "#315e3c";
            ctx.beginPath();
            ctx.ellipse(branch.x2, branch.y2, 13, 6, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        if (selected) {
            ctx.strokeStyle = run.inspected === index ? "#f0c76b" : "#ffffff";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(branch.x2, branch.y2, 11, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.fillStyle = "#fff4bf";
        ctx.font = "bold 8px Arial";
        ctx.textAlign = "center";
        ctx.fillText(String(index + 1), branch.x2, branch.y2 + 3);
    });

    ctx.fillStyle = "#3e3228";
    ctx.fillRect(232, 70, 60, 116);
    ctx.fillStyle = "#f0e6c8";
    ctx.font = "bold 7px Arial";
    ctx.textAlign = "left";
    ctx.fillText("PRUNE", 237, 82);
    ctx.font = "7px Arial";
    [
        "- dead wood", "- drooping", "  branches", "- strays past", "  the outline",
        "- the thinner of", "  two crossing", "", "Keep the rest."
    ].forEach((line, index) => ctx.fillText(line, 237, 94 + index * 10));
    branches.forEach((branch, index) => {
        const x = 28 + index * 38;
        const cut = run.trimmed.includes(index);

        ctx.fillStyle = run.cursor === index ? "#d6b56c" : "#3e4d3e";
        ctx.fillRect(x, 192, 36, 14);
        ctx.fillStyle = run.cursor === index ? "#1c211d" : "#ffffff";
        ctx.font = "7px Arial";
        ctx.textAlign = "center";
        ctx.fillText(cut ? `${index + 1} cut` : String(index + 1), x + 18, 202);
    });
    ctx.textAlign = "left";
}

function drawNagasakiGravelActivity(run) {

    ctx.fillStyle = "#302c28";
    ctx.fillRect(32, 112, 256, 90);
    ctx.fillStyle = "#c8bea7";
    ctx.fillRect(36, 116, 248, 82);

    const stones = [[92, 151, 13], [157, 134, 11], [224, 161, 15]];
    stones.forEach(([x, y, radius]) => {
        ctx.fillStyle = "#696b64";
        ctx.beginPath();
        ctx.ellipse(x, y, radius, radius * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#85867d";
        ctx.fillRect(x - radius / 2, y - radius / 3, radius, 2);
    });

    if (run.rakePoints.length > 1) {
        ctx.strokeStyle = "#777365";
        ctx.lineWidth = 2;
        ctx.beginPath();
        run.rakePoints.forEach((point, index) => {
            if (index === 0) {
                ctx.moveTo(point.x, point.y);
            } else {
                ctx.lineTo(point.x, point.y);
            }
        });
        ctx.stroke();
    }

    NAGASAKI_GRAVEL_GUIDE.forEach((sample, index) => {
        const covered = run.gravelCovered.includes(index);

        ctx.fillStyle = covered ? "#4f8a5a" : "#33513a";
        ctx.fillRect(sample.x - 1.5, sample.y - 1.5, 3, 3);
    });

    if (!run.rakeDragging) {
        ctx.strokeStyle = "#f0c76b";
        ctx.lineWidth = 1;
        ctx.strokeRect(run.rakeCursor.x - 4, run.rakeCursor.y - 4, 8, 8);
    }

    ctx.fillStyle = "#f0e6c8";
    ctx.font = "8px Arial";
    ctx.fillText("Rake over the dots until they turn green.", 34, 99);
}

function drawNagasakiWaterActivity(run) {

    const originX = 64;
    const originY = 82;
    const cellW = 64;
    const cellH = 52;
    const dirs = ["up", "right", "down", "left"];

    ctx.fillStyle = "#304a47";
    ctx.fillRect(30, 70, 260, 118);

    NAGASAKI_CHANNELS.forEach((channel, index) => {
        const x = originX + channel.column * cellW;
        const y = originY + channel.row * cellH;
        const rotation = run.waterRotations[index];

        ctx.fillStyle = run.cursor === index ? "#60775b" : "#50664f";
        ctx.fillRect(x, y, cellW - 2, cellH - 2);
        ctx.strokeStyle = run.cursor === index ? "#f0c76b" : "#b7b49f";
        ctx.lineWidth = run.cursor === index ? 2 : 1;
        ctx.strokeRect(x + 2, y + 2, cellW - 6, cellH - 6);

        const cx = x + cellW / 2 - 1;
        const cy = y + cellH / 2 - 1;
        const ports = channel.ports.map((port) =>
            dirs[(dirs.indexOf(port) + rotation) % 4]
        );

        ctx.strokeStyle = channel.route && rotation === 0 ? "#5fb3d4" : "#b58a58";
        ctx.lineWidth = 6;
        ctx.lineCap = "square";
        ports.forEach((port) => {
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            if (port === "up") ctx.lineTo(cx, y + 5);
            if (port === "down") ctx.lineTo(cx, y + cellH - 8);
            if (port === "left") ctx.lineTo(x + 6, cy);
            if (port === "right") ctx.lineTo(x + cellW - 8, cy);
            ctx.stroke();
        });
        ctx.fillStyle = "#d7c59b";
        ctx.fillRect(cx - 3, cy - 3, 6, 6);
    });

    ctx.fillStyle = "#4a90b0";
    ctx.fillRect(32, 148, 30, 22);
    ctx.fillRect(194, 186, 58, 10);
    ctx.fillStyle = "#ffffff";
    ctx.font = "7px Arial";
    ctx.textAlign = "center";
    ctx.fillText("SPRING", 47, 162);
    ctx.fillText("POND", 223, 194);
    ctx.textAlign = "left";
    ctx.fillStyle = "#f0e6c8";
    ctx.font = "8px Arial";
    ctx.fillText("Water flows from the spring, through the pieces, to the pond.", 34, 206);
}

function drawNagasakiLanternPiece(shape, left, top, scale, fill) {

    ctx.fillStyle = fill;
    shape.rects.forEach(([x, y, w, h]) => {
        ctx.fillRect(left + x * scale, top + y * scale, w * scale, h * scale);
    });

    if (shape.window) {
        const [x, y, w, h] = shape.window;

        ctx.fillStyle = "#3e3b34";
        ctx.fillRect(left + x * scale, top + y * scale, w * scale, h * scale);
    }
}

function drawNagasakiLanternActivity(run) {

    ctx.fillStyle = "#c8bea7";
    ctx.fillRect(24, 64, 272, 142);
    ctx.fillStyle = "#75836c";
    ctx.fillRect(24, 178, 272, 28);

    if (run.state === "cleaning") {
        ctx.save();
        ctx.translate(160, 138);
        ctx.scale(3, 3);
        drawNagasakiLantern(0, 0, false);
        ctx.restore();

        NAGASAKI_LANTERN_MOSS.forEach((moss, index) => {
            if (!run.mossCleared.includes(index)) {
                ctx.fillStyle = "#4c7a45";
                ctx.beginPath();
                ctx.ellipse(moss.x, moss.y, 8, 5, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "#6a9a5c";
                ctx.fillRect(moss.x - 3, moss.y - 2, 3, 2);
            }
        });

        ctx.strokeStyle = "#f0c76b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(run.rakeCursor.x, run.rakeCursor.y, 7, 0, Math.PI * 2);
        ctx.stroke();
    } else {
        const stack = NAGASAKI_LANTERN_STACK;
        const next = run.assembly.length;
        const blink = Math.floor(performance.now() / 350) % 2 === 0;

        NAGASAKI_LANTERN_SHAPES.forEach((shape, index) => {
            const left = stack.x + (-shape.w / 2 + 1) * stack.scale;
            const top = stack.y + NAGASAKI_LANTERN_STACK_TOPS[index] * stack.scale;
            const placed = run.assembly.includes(index);

            drawNagasakiLanternPiece(
                shape, left, top, stack.scale, placed ? "#9c9b8e" : "rgba(60, 70, 58, 0.35)"
            );

            if (index === next) {
                ctx.strokeStyle = blink ? "#f0c76b" : "#b8923f";
                ctx.lineWidth = 2;
                ctx.strokeRect(
                    left - 2, top - 2, shape.w * stack.scale + 4, shape.h * stack.scale + 4
                );
            }
        });

        NAGASAKI_LANTERN_TRAY.forEach((part, cell) => {
            if (run.assembly.includes(part)) {
                return;
            }

            const shape = NAGASAKI_LANTERN_SHAPES[part];
            const scale = 1.6;
            const cx = 162 + (cell % 3) * 44 + 20;
            const cy = 76 + Math.floor(cell / 3) * 52 + 24;

            ctx.fillStyle = run.cursor === cell ? "#8e9b78" : "#a9a18a";
            ctx.fillRect(cx - 20, cy - 24, 40, 48);
            drawNagasakiLanternPiece(
                shape, cx - shape.w * scale / 2, cy - shape.h * scale / 2, scale, "#6e6c62"
            );

            if (run.cursor === cell) {
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 1;
                ctx.strokeRect(cx - 20, cy - 24, 40, 48);
            }
        });
    }
}

function drawNagasakiBellActivity(run) {

    ctx.fillStyle = "#d6c9a8";
    ctx.fillRect(24, 64, 272, 142);
    ctx.strokeStyle = "#68462d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(46, 90);
    ctx.lineTo(274, 90);
    ctx.stroke();

    for (let bell = 0; bell < 5; bell++) {
        const x = 60 + bell * 50;
        const hung = run.bellsHung.includes(bell);
        const lit = run.bellLit === bell;
        const readyForHang = run.state === "hanging" && !hung;

        ctx.strokeStyle = hung || lit || readyForHang ? "#68462d" : "#a39c86";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, 92);
        ctx.lineTo(x, 118);
        ctx.stroke();
        ctx.fillStyle = lit ? "#f0c76b" : hung ? "#b98c57" : "#85877b";
        ctx.beginPath();
        ctx.moveTo(x - 10, 118);
        ctx.lineTo(x - 7, 132);
        ctx.lineTo(x + 7, 132);
        ctx.lineTo(x + 10, 118);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#51463a";
        ctx.fillRect(x - 2, 130, 4, 9);
        ctx.fillStyle = "#fff4bf";
        ctx.font = "bold 8px Arial";
        ctx.textAlign = "center";
        ctx.fillText(String(bell + 1), x, 153);
        if (run.state === "hanging" && run.cursor === bell && !hung) {
            ctx.strokeStyle = "#f0c76b";
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 16, 82, 32, 76);
        }
        if (run.state === "ringing" && run.cursor === bell) {
            ctx.strokeStyle = "#476b54";
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 16, 110, 32, 48);
        }
    }

    ctx.fillStyle = "#1e2620";
    ctx.fillRect(32, 170, 256, 27);
    ctx.fillStyle = "#ffffff";
    ctx.font = "8px Arial";
    ctx.textAlign = "center";
    const message = run.state === "hanging"
        ? `Hang bells: ${run.bellsHung.length}/5`
        : run.state === "listening"
            ? `Listen to the pattern: ${run.bellRound + 1}/3`
            : run.state === "complete"
                ? "All three patterns repeated."
                : `Repeat the pattern: ${run.bellStep}/${NAGASAKI_BELL_SEQUENCES[run.bellRound].length}`;
    ctx.fillText(message, 160, 187);
    ctx.textAlign = "left";
}
