const DRAGON_DANCE_ROUNDS = [
    {
        name: "The Sea Breeze",
        beat: 90,
        notes: ["left", "up", "right", "down", "left", "up", "right", "down", "left", "right", "up", "down"]
    },
    {
        name: "The Dragon's Tail",
        beat: 60,
        notes: ["left", "up", "right", "up", "left", "down", "right", "down", "up", "left", "down", "right", "up", "right", "down", "left"]
    },
    {
        name: "The Nine-Tailed Dragon",
        beat: 36,
        notes: ["up", "left", "down", "right", "up", "right", "down", "left", "up", "left", "down", "right", "right", "up", "left", "down", "up", "right", "left", "down"]
    }
];

const AGENT_K_DANCE_ROUNDS = [
    { name: "Operation: Perfect Beat", beat: 60, notes: ["left", "up", "right", "down", "left", "right", "up", "down", "right", "left", "down", "up", "right", "down", "left", "up"] },
    { name: "Operation: Perfect Beat", beat: 45, notes: ["up", "right", "down", "left", "up", "down", "right", "left", "down", "up", "left", "right", "up", "left", "down", "right", "up", "down"] },
    { name: "Operation: Perfect Beat", beat: 28, notes: ["right", "left", "up", "down", "right", "up", "left", "down", "up", "right", "down", "left", "up", "left", "right", "down", "left", "up", "down", "right"] }
];

function getDragonDanceRounds(run = danceRun) {

    return run?.secret ? AGENT_K_DANCE_ROUNDS : DRAGON_DANCE_ROUNDS;
}

const DRAGON_DANCE_INTERLUDES = [
    [
        { speaker: "Choreographer", text: "You found the pulse! The fan club is awake now. Try not to frighten them with your feet." },
        { speaker: "Taro", text: "I thought I was doing rather well." },
        { speaker: "Choreographer", text: "That was the warm-up. The Dragon's Tail is quicker." }
    ],
    [
        { speaker: "Elder Master", text: "A dragon does not fight the current. It listens, then turns with it." },
        { speaker: "Choreographer", text: "Beautifully said. Now, everyone, prepare the nine-tailed finale!" },
        { speaker: "Taro", text: "How many tails does that mean for me to dodge?" }
    ]
];

const DANCE_PERFECT_WINDOW = 4;
const DANCE_GOOD_WINDOW = 9;
const DANCE_REQUIRED_ACCURACY = 0.8;

function beginDragonDanceRound(roundIndex) {

    danceRun.round = roundIndex;
    danceRun.state = "playing";
    danceRun.tick = 0;
    danceRun.step = 0;
    danceRun.roundHits = 0;
    danceRun.roundScore = 0;
    danceRun.pendingCompletion = false;
    danceRun.feedback = "Find the beat!";
    danceRun.feedbackKind = "neutral";
    danceRun.feedbackTimer = 60;
}

function startDragonDance(secret = false) {

    danceRun = {
        secret,
        state: "ready",
        round: 0,
        tick: 0,
        step: 0,
        score: 0,
        combo: 0,
        bestCombo: 0,
        hits: 0,
        misses: 0,
        roundHits: 0,
        roundScore: 0,
        feedback: "The choreographer is watching...",
        feedbackKind: "neutral",
        feedbackTimer: 120,
        move: "down",
        moveTimer: 0
    };
    danceInput = null;
    gameMode = "dragon-dance";
    setDanceControlsVisible(true);
}

function leaveDragonDance() {

    const secretWon = danceRun?.secret && danceRun.secretWon;
    danceRun = null;
    danceInput = null;
    gameMode = "explore";
    setDanceControlsVisible(false);
    releaseAllKeys();

    if (secretWon) {
        activeInteraction = {
            id: "agent-k-busan-meeting",
            x: player.x + 24,
            y: player.y,
            width: 16,
            height: 24,
            speaker: "Agent K",
            agentKAppearance: true,
            dialogue: [
                "Well. I have to admit, I didn't expect anyone to make it through that.",
                "The Order has spent centuries perfecting its surveillance techniques, its secret codes, and its methods of controlling information. Apparently, nobody thought to prepare for a K-pop emergency.",
                "I may have underestimated you. But seriously, there's something important I need you to know.",
                "I've recovered documents about the Order's structure and the people who helped suppress Taro's history. I used to be one of those people.",
                "I genuinely believed I was doing the right thing. The Order gave me a purpose, access to its archives, and taught me that questioning its decisions was dangerous.",
                "Victoria changed that. She didn't just show me that the Order was lying. She showed me why the truth mattered.",
                "I think I'm starting to understand why she trusts you. And please, let's never speak of that dance routine again. — K"
            ],
            setsFlag: "agent-k-busan-song-complete"
        };
        interactionDialogueIndex = 0;
    }
}

function finishDragonDance() {

    danceRun.state = "results";

    if (danceRun.secret) {
        const total = AGENT_K_DANCE_ROUNDS.reduce(
            (sum, round) => sum + round.notes.length,
            0
        );
        const accuracy = danceRun.hits / total;
        danceRun.rating = accuracy >= 0.9 ? "Perfect Beat" : "Stage Survivor";
        danceRun.secretWon = true;
        danceRun.feedback = "Somebody backstage applauds.";
        return;
    }

    if (!worldState.flags["dragon-dance-completed"]) {
        worldState.flags["dragon-dance-completed"] = true;

        if (!worldState.inventory.includes("dragon-dance-token")) {
            worldState.inventory.push("dragon-dance-token");
            pickupAnimation = { item: "dragon-dance-token", timer: 60 };
        }
    }

    const total = DRAGON_DANCE_ROUNDS.reduce(
        (sum, round) => sum + round.notes.length,
        0
    );
    const accuracy = danceRun.hits / total;

    danceRun.rating = accuracy >= 0.9
        ? "Dragon's Grace"
        : accuracy >= 0.7 ? "Harbor Star" : "Enthusiastic Newcomer";
    danceRun.feedback = "The troupe is impressed!";
}

function resolveDragonDanceInput(direction) {

    const run = danceRun;
    const rounds = getDragonDanceRounds(run);
    const chart = rounds[run.round];
    const expected = chart.notes[run.step];
    const beat = (run.step + 1) * chart.beat;
    const delta = run.tick - beat;

    run.move = direction;
    run.moveTimer = 30;

    if (Math.abs(delta) > DANCE_GOOD_WINDOW || direction !== expected) {
        run.misses++;
        run.combo = 0;
        run.feedbackKind = "miss";
        run.feedback = direction !== expected
            ? `Wrong step. Needed ${expected.toUpperCase()}.`
            : delta < 0 ? "Too early! Missed the beat." : "Too late! Missed the beat.";
    } else {
        run.roundHits++;
        run.combo++;
        run.bestCombo = Math.max(run.bestCombo, run.combo);
        run.feedbackKind = "hit";

        if (Math.abs(delta) <= DANCE_PERFECT_WINDOW) {
            run.roundScore += 100;
            run.feedback = "PERFECT!";
        } else {
            run.roundScore += 70;
            run.feedback = "Good!";
        }
    }

    run.feedbackTimer = 54;
    run.step++;

    if (run.step >= chart.notes.length) {
        if (run.tick < beat) {
            run.pendingCompletion = true;
        } else {
            settleDragonDanceRound();
        }
    }
}

function settleDragonDanceRound() {

    const run = danceRun;
    const rounds = getDragonDanceRounds(run);
    const chart = rounds[run.round];
    const requiredHits = Math.ceil(chart.notes.length * DANCE_REQUIRED_ACCURACY);

    if (run.roundHits < requiredHits) {
        run.state = "round-failed";
        run.feedbackKind = "miss";
        run.feedback = `The choreographer stops the band: ${run.roundHits}/${chart.notes.length} clean steps. Need ${requiredHits}.`;
        run.timer = 0;
        return;
    }

    run.hits += run.roundHits;
    run.score += run.roundScore;
    run.state = "round-clear";
    run.timer = 75;
    run.feedbackKind = "hit";
    run.feedback = run.round === rounds.length - 1
        ? "The final pose! Hold it!"
        : "The troupe lands the pose in perfect unison!";
}

function dragonDanceOnKey(key) {

    const directions = {
        arrowup: "up",
        w: "up",
        arrowdown: "down",
        s: "down",
        arrowleft: "left",
        a: "left",
        arrowright: "right",
        d: "right"
    };

    if (directions[key]) {
        danceInput = directions[key];
    } else if (key === " " || key === "enter") {
        danceInput = "start";
    } else if (key === "escape") {
        danceInput = "leave";
    }
}

function updateDragonDance() {

    const run = danceRun;
    const input = danceInput;
    danceInput = null;

    if (!run) {
        leaveDragonDance();
        return;
    }

    if (input === "leave") {
        leaveDragonDance();
        return;
    }

    if (run.moveTimer > 0) {
        run.moveTimer--;
    }

    if (run.feedbackTimer > 0) {
        run.feedbackTimer--;
    }

    if (run.state === "ready") {
        if (input === "start" || ["up", "down", "left", "right"].includes(input)) {
            beginDragonDanceRound(0);
        }

        return;
    }

    if (run.state === "results") {
        if (input === "start" || ["up", "down", "left", "right"].includes(input)) {
            leaveDragonDance();
        }

        return;
    }

    if (run.state === "round-clear") {
        run.timer--;

        if (run.timer <= 0) {
            const rounds = getDragonDanceRounds(run);
            if (run.round + 1 >= rounds.length) {
                finishDragonDance();
            } else if (run.secret) {
                beginDragonDanceRound(run.round + 1);
            } else {
                run.state = "interlude";
                run.interludeIndex = 0;
            }
        }

        return;
    }

    if (run.state === "interlude") {
        if (input === "start" || ["up", "down", "left", "right"].includes(input)) {
            run.interludeIndex++;

            if (run.interludeIndex >= DRAGON_DANCE_INTERLUDES[run.round].length) {
                beginDragonDanceRound(run.round + 1);
            }
        }

        return;
    }

    if (run.state === "round-failed") {
        if (input === "start" || ["up", "down", "left", "right"].includes(input)) {
            beginDragonDanceRound(run.round);
        }

        return;
    }

    run.tick++;
    const chart = getDragonDanceRounds(run)[run.round];
    const phase = run.tick % chart.beat;
    const subdivision = [0, Math.round(chart.beat / 4), Math.round(chart.beat / 2), Math.round(chart.beat * 3 / 4)].indexOf(phase);
    if (subdivision !== -1) {
        RoninAudio.playDanceStep(run.round, run.secret, Math.floor((run.tick - 1) / chart.beat), subdivision, chart.beat);
    }
    if (run.pendingCompletion) {
        if (run.tick >= chart.notes.length * chart.beat) {
            settleDragonDanceRound();
        }
        return;
    }
    const beat = (run.step + 1) * chart.beat;

    if (run.step < chart.notes.length && run.tick > beat + DANCE_GOOD_WINDOW) {
        run.misses++;
        run.combo = 0;
        run.feedbackKind = "miss";
        run.feedback = `Missed ${chart.notes[run.step].toUpperCase()}!`;
        run.feedbackTimer = 54;
        run.step++;

        if (run.step >= chart.notes.length) {
            settleDragonDanceRound();
        }
    }

    if (input && input !== "start" && run.state === "playing") {
        resolveDragonDanceInput(input);
    }
}

function drawDanceArrow(direction, centerX, centerY, size, color) {

    const vectors = {
        up: [0, -1],
        down: [0, 1],
        left: [-1, 0],
        right: [1, 0]
    };
    const [dx, dy] = vectors[direction];
    const length = size * 0.34;
    const head = size * 0.28;
    const endX = centerX + dx * length;
    const endY = centerY + dy * length;

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(2, size * 0.12);
    ctx.beginPath();
    ctx.moveTo(centerX - dx * length * 0.65, centerY - dy * length * 0.65);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(endX - dx * head - dy * head, endY - dy * head + dx * head);
    ctx.lineTo(endX - dx * head + dy * head, endY - dy * head - dx * head);
    ctx.closePath();
    ctx.fill();
}

function drawDancePerformer(x, y, color, move, isTaro = false, stumble = false) {

    const sway = stumble ? 8 : move === "left" ? -5 : move === "right" ? 5 : 0;
    const lift = stumble ? 2 : move === "up" ? -4 : move === "down" ? 3 : 0;

    ctx.fillStyle = "rgba(20, 16, 12, 0.35)";
    ctx.fillRect(x - 10, y + 23, 20, 4);
    ctx.fillStyle = color;
    ctx.fillRect(x - 8 + (stumble ? 3 : 0), y - 3 + lift, 16, 19);
    ctx.fillStyle = isTaro ? "#e5c15a" : "#e8d5a4";
    ctx.fillRect(x - 10 + sway, y + (stumble ? -5 : 1) + lift, 7, 3);
    ctx.fillRect(x + 4 + sway, y + (stumble ? 6 : 1) + lift, 7, 3);
    ctx.fillRect(x - 5 + (stumble ? 4 : 0), y + 15, 4, 9);
    ctx.fillRect(x + 1 + (stumble ? -3 : 0), y + 15, 4, 9);
    ctx.fillStyle = "#d6a981";
    ctx.fillRect(x - 5 + (stumble ? 3 : 0), y - 12 + lift, 10, 9);
    ctx.fillStyle = isTaro ? "#2c2525" : "#263d3d";
    ctx.fillRect(x - 7 + (stumble ? 3 : 0), y - 15 + lift, 14, 5);
    ctx.fillStyle = "#26202a";
    ctx.fillRect(x - 3 + (stumble ? 3 : 0), y - 7 + lift, 2, 2);
    ctx.fillRect(x + 2 + (stumble ? 3 : 0), y - 7 + lift, 2, 2);
}

function drawDragonDance() {

    const run = danceRun;
    const rounds = getDragonDanceRounds(run);
    const round = rounds[run.round];
    const tick = run.tick || 0;
    const nextBeat = Math.min(run.step + 1, round.notes.length) * round.beat;
    const beatProgress = Math.max(0, Math.min(1, 1 - (nextBeat - tick) / round.beat));
    const requiredHits = Math.ceil(round.notes.length * DANCE_REQUIRED_ACCURACY);

    ctx.fillStyle = "#153b50";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = "#265a6d";
    ctx.fillRect(0, 0, GAME_WIDTH, 112);
    ctx.fillStyle = "#e8b56b";
    ctx.beginPath();
    ctx.arc(274, 42, 18, 0, Math.PI * 2);
    ctx.fill();

    for (let wave = 0; wave < 9; wave++) {
        ctx.strokeStyle = wave % 2 ? "#4c8693" : "#377384";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 82 + wave * 4);
        ctx.quadraticCurveTo(80, 72 + wave * 4, 160, 82 + wave * 4);
        ctx.quadraticCurveTo(240, 92 + wave * 4, 320, 82 + wave * 4);
        ctx.stroke();
    }

    ctx.fillStyle = "#49362e";
    ctx.fillRect(0, 112, GAME_WIDTH, 128);
    ctx.fillStyle = "#956a46";
    ctx.fillRect(0, 132, GAME_WIDTH, 108);
    for (let plankY = 138; plankY < 240; plankY += 18) {
        ctx.fillStyle = "#bb8854";
        ctx.fillRect(0, plankY, GAME_WIDTH, 1);
    }

    ctx.fillStyle = "#243b36";
    ctx.fillRect(16, 100, 8, 40);
    ctx.fillRect(296, 100, 8, 40);
    ctx.fillStyle = "#b34239";
    ctx.fillRect(10, 96, 20, 5);
    ctx.fillRect(290, 96, 20, 5);

    drawDancePerformer(74, 148, "#c64c63", run.move);
    drawDancePerformer(246, 148, "#397c8b", run.move);
    drawDancePerformer(
        160,
        136,
        "#302c46",
        run.move,
        true,
        run.feedbackKind === "miss" && run.moveTimer > 0
    );

    ctx.fillStyle = "#20202b";
    ctx.fillRect(274, 112, 28, 32);
    ctx.fillStyle = "#e7d8b7";
    ctx.fillRect(281, 103, 14, 12);
    ctx.fillStyle = "#b3261e";
    ctx.fillRect(279, 100, 18, 5);

    ctx.fillStyle = "#171717";
    ctx.fillRect(8, 6, 304, 102);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 6, 304, 102);

    ctx.fillStyle = "#f0c76b";
    ctx.font = "bold 11px Georgia";
    ctx.textAlign = "center";
    ctx.fillText(run.secret ? "OPERATION: PERFECT BEAT" : "THE DRAGON KING'S DANCE", 160, 21);
    ctx.fillStyle = "#ffffff";
    ctx.font = "9px Arial";
    ctx.fillText(`Round ${run.round + 1}/${rounds.length}: ${round.name}`, 160, 34);
    ctx.font = "8px Arial";
    ctx.fillText(`Pass: ${requiredHits}/${round.notes.length} correct (80%)`, 160, 45);
    ctx.textAlign = "left";
    ctx.fillText(`Score ${run.score + run.roundScore}   Hits ${run.roundHits}/${round.notes.length}`, 16, 59);
    ctx.fillText(`Combo ${run.combo}   Best ${run.bestCombo}`, 16, 71);
    ctx.textAlign = "right";
    ctx.fillText(`Misses ${run.misses}`, 302, 59);
    ctx.textAlign = "left";

    if (run.state === "playing") {
        const visibleCount = Math.min(7, round.notes.length - run.step);
        const trackWidth = 32;
        const startX = 160 - (visibleCount * trackWidth) / 2 + trackWidth / 2;

        for (let index = 0; index < visibleCount; index++) {
            const noteIndex = run.step + index;
            const x = startX + index * trackWidth;
            const isExpected = index === 0;
            const beatDistance = round.notes.length > run.step && isExpected
                ? Math.max(-DANCE_GOOD_WINDOW, Math.min(DANCE_GOOD_WINDOW, tick - nextBeat))
                : 0;
            const alpha = isExpected
                ? Math.max(0.35, 1 - Math.abs(beatDistance) / (DANCE_GOOD_WINDOW * 1.5))
                : 0.65;

            ctx.fillStyle = isExpected ? `rgba(240, 199, 107, ${alpha})` : "rgba(255,255,255,0.12)";
            ctx.fillRect(x - 13, 78, 26, 23);
            ctx.strokeStyle = isExpected ? "#f0c76b" : "#77858a";
            ctx.strokeRect(x - 13, 78, 26, 23);
            drawDanceArrow(round.notes[noteIndex], x, 89, 16, isExpected ? "#ffffff" : "#c6d0d2");
        }

        const markerX = 44 + 232 * beatProgress;
        ctx.fillStyle = "rgba(18, 21, 28, 0.9)";
        ctx.fillRect(26, 110, 268, 34);
        ctx.fillStyle = "#ffffff";
        ctx.font = "8px Arial";
        ctx.textAlign = "center";
        ctx.fillText("PRESS WHEN THE MARKER REACHES GREEN", 160, 120);
        ctx.fillStyle = "rgba(255,255,255,0.24)";
        ctx.fillRect(44, 130, 232, 4);
        ctx.fillStyle = "#69d69b";
        ctx.fillRect(276 - 232 * DANCE_GOOD_WINDOW / round.beat, 126, 232 * DANCE_GOOD_WINDOW / round.beat, 12);
        ctx.fillStyle = "#f0c76b";
        ctx.fillRect(markerX - 2, 123, 4, 18);
    }

    ctx.textAlign = "center";
    ctx.font = "bold 10px Arial";

    if (run.state === "ready") {
        ctx.fillStyle = "rgba(18, 21, 28, 0.94)";
        ctx.fillRect(26, 72, 268, 92);
        ctx.strokeStyle = "#f0c76b";
        ctx.strokeRect(26, 72, 268, 92);
        ctx.fillStyle = "#f0c76b";
        ctx.fillText("The choreographer is watching...", 160, 94);
        ctx.fillStyle = "#ffffff";
        ctx.font = "9px Arial";
        ctx.fillText("Press the first arrow when the marker reaches green.", 160, 112);
        ctx.fillText("Tap with the drum. 80% to pass; it speeds up!", 160, 127);
        ctx.fillText("Space or tap any arrow to begin. B leaves.", 160, 148);
    } else if (run.state === "round-clear") {
        ctx.fillStyle = "rgba(18, 21, 28, 0.88)";
        ctx.fillRect(42, 86, 236, 48);
        ctx.fillStyle = "#f0c76b";
        ctx.fillText(run.feedback, 160, 108);
        ctx.fillStyle = "#ffffff";
        ctx.font = "9px Arial";
        ctx.fillText(`Clean steps: ${run.roundHits}/${round.notes.length}`, 160, 124);
    } else if (run.state === "interlude") {
        const line = DRAGON_DANCE_INTERLUDES[run.round][run.interludeIndex];

        ctx.fillStyle = "rgba(18, 21, 28, 0.94)";
        ctx.fillRect(26, 78, 268, 92);
        ctx.strokeStyle = "#f0c76b";
        ctx.lineWidth = 1;
        ctx.strokeRect(26, 78, 268, 92);
        ctx.fillStyle = "#f0c76b";
        ctx.font = "bold 10px Georgia";
        ctx.fillText(line.speaker, 160, 98);
        ctx.fillStyle = "#ffffff";
        ctx.font = "9px Arial";
        wrapTextLines(line.text, 236).forEach((textLine, index) => {
            ctx.fillText(textLine, 160, 119 + index * 13);
        });
        ctx.fillStyle = "#aaaaaa";
        ctx.font = "8px Arial";
        ctx.fillText("Space or tap an arrow to continue", 160, 157);
    } else if (run.state === "round-failed") {
        ctx.fillStyle = "rgba(56, 20, 24, 0.96)";
        ctx.fillRect(26, 76, 268, 94);
        ctx.strokeStyle = "#e0554b";
        ctx.lineWidth = 2;
        ctx.strokeRect(26, 76, 268, 94);
        ctx.fillStyle = "#ff8b7b";
        ctx.font = "bold 11px Georgia";
        ctx.fillText("The choreographer stops the band", 160, 98);
        ctx.fillStyle = "#ffffff";
        ctx.font = "9px Arial";
        ctx.fillText(`${run.roundHits}/${round.notes.length} clean steps; ${requiredHits} needed.`, 160, 119);
        ctx.fillText("The troupe resets this round. The rhythm is yours to learn.", 160, 136);
        ctx.fillStyle = "#f0c76b";
        ctx.fillText("Space or tap any arrow to retry. B leaves.", 160, 155);
    } else if (run.state === "results") {
        ctx.fillStyle = "rgba(18, 21, 28, 0.95)";
        ctx.fillRect(34, 56, 252, 126);
        ctx.strokeStyle = "#f0c76b";
        ctx.lineWidth = 2;
        ctx.strokeRect(34, 56, 252, 126);
        ctx.fillStyle = "#f0c76b";
        ctx.font = "bold 13px Georgia";
        ctx.fillText("THE TROUPE IS IMPRESSED!", 160, 80);
        ctx.fillStyle = "#ffffff";
        ctx.font = "10px Arial";
        ctx.fillText(`Performance: ${run.rating}`, 160, 102);
        const total = rounds.reduce((sum, item) => sum + item.notes.length, 0);
        ctx.fillText(`Accuracy ${Math.round(run.hits / total * 100)}%`, 160, 118);
        ctx.fillText(`Score ${run.score}   Best combo ${run.bestCombo}`, 160, 134);
        ctx.fillStyle = "#d6b56c";
        ctx.fillText(run.secret ? "The hidden rhythm is complete." : "Received: Dragon Dance Token", 160, 150);
        ctx.fillStyle = "#aaaaaa";
        ctx.font = "9px Arial";
        ctx.fillText("Press Space or B to return", 160, 169);
    } else if (run.feedbackTimer > 0) {
        ctx.fillStyle = "rgba(18, 21, 28, 0.9)";
        ctx.fillRect(42, 156, 236, 20);
        ctx.strokeStyle = run.feedbackKind === "miss" ? "#e0554b" : "#d6b56c";
        ctx.strokeRect(42, 156, 236, 20);
        ctx.fillStyle = run.feedbackKind === "miss" ? "#ffffff" : "#f0c76b";
        ctx.fillText(run.feedback, 160, 169);
    }

    ctx.textAlign = "left";
}
