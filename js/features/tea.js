const TEA_STEPS = [
    { label: "Purify your hands at the stone basin", done: "You rinse your fingers and lips at the basin." },
    { label: "Admire the scroll in the alcove", done: "You study the scroll and bow to it." },
    { label: "Kneel and bow to the host", done: "You settle onto the cushion and bow." },
    { label: "Eat the sweet", done: "The sweet is delicate and bright." },
    { label: "Receive the bowl in both hands", done: "You take the warm bowl with thanks." },
    { label: "Turn the bowl twice, clockwise", done: "You turn the bowl so its face points away." },
    { label: "Drink, ending with a slurp", done: "You drain the last sip with a polite slurp." },
    { label: "Wipe the rim, admire and return the bowl", done: "You wipe the rim, admire the bowl and return it." }
];

function shuffleTeaOptions() {

    const options = TEA_STEPS.map((_, index) => index);

    do {
        for (let i = options.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            [options[i], options[j]] = [options[j], options[i]];
        }
    } while (options.every((value, index) => value === index));

    return options;
}

function startTea() {

    teaRun = {
        state: "choosing",
        step: 0,
        options: shuffleTeaOptions(),
        cursor: 0,
        message: "",
        timer: 0,
        lastStep: -1,
        actionTimer: 0
    };
    gameMode = "tea";
}

function endTea() {

    teaRun = null;
    gameMode = "explore";
}

function updateTea() {

    const run = teaRun;
    const input = teaInput;
    teaInput = null;

    if (run.actionTimer > 0) {
        run.actionTimer--;
    }

    if (input === "cancel") {
        endTea();
        return;
    }

    if (run.state === "choosing") {
        if (input === "up") {
            run.cursor = (run.cursor - 1 + run.options.length) % run.options.length;
        } else if (input === "down") {
            run.cursor = (run.cursor + 1) % run.options.length;
        } else if (input === "select") {
            const chosen = run.options[run.cursor];

            if (chosen === run.step) {
                run.message = TEA_STEPS[chosen].done;
                run.lastStep = chosen;
                run.actionTimer = 60;
                run.options.splice(run.cursor, 1);
                run.cursor = 0;
                run.step++;
                run.timer = 60;

                if (run.step >= TEA_STEPS.length) {
                    run.state = "won";
                    run.timer = 40;
                    worldState.flags["tea-ceremony-complete"] = true;
                } else {
                    run.state = "feedback";
                }
            } else {
                run.state = "failed";
                run.timer = 100;
                run.message = "The tea master winces. That is not the next step. Begin again.";
            }
        }
    } else if (run.state === "feedback") {
        run.timer--;

        if (run.timer <= 0 || (input === "select" && run.timer < 40)) {
            run.state = "choosing";
        }
    } else if (run.state === "failed") {
        run.timer--;

        if (run.timer <= 0) {
            run.step = 0;
            run.options = shuffleTeaOptions();
            run.cursor = 0;
            run.lastStep = -1;
            run.actionTimer = 0;
            run.state = "choosing";
        }
    } else if (run.state === "won") {
        run.timer--;

        if (run.timer <= 0 && input === "select") {
            endTea();
        }
    }
}

function teaOnKey(key) {

    if (key === " " || key === "enter") {
        teaInput = "select";
    } else if (key === "arrowup" || key === "w") {
        teaInput = "up";
    } else if (key === "arrowdown" || key === "s") {
        teaInput = "down";
    } else if (key === "escape") {
        teaInput = "cancel";
    }
}

function drawTea() {

    const run = teaRun;

    drawKanazawaTeaRoom();
    drawTeaCeremonyVignette(run);

    for (let step = 0; step < TEA_STEPS.length; step++) {
        ctx.fillStyle = step < run.step ? "#f0c76b" : "rgba(23, 23, 23, 0.7)";
        ctx.fillRect(104 + step * 14, 6, 10, 6);
    }

    ctx.fillStyle = "rgba(23, 23, 23, 0.94)";
    ctx.fillRect(8, 112, 304, 120);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 112, 304, 120);

    if (run.state === "choosing") {
        ctx.fillStyle = "#d6b56c";
        ctx.font = "bold 10px Arial";
        ctx.fillText(`Step ${run.step + 1} of ${TEA_STEPS.length}: what comes next?`, 16, 128);
        ctx.font = "10px Arial";

        run.options.forEach((optionIndex, index) => {
            const lineY = 144 + index * 11;
            const selected = index === run.cursor;

            if (selected) {
                ctx.fillStyle = "#3a3224";
                ctx.fillRect(12, lineY - 9, 296, 11);
            }

            ctx.fillStyle = selected ? "#f0c76b" : "#ffffff";
            ctx.fillText(`${selected ? "> " : "  "}${TEA_STEPS[optionIndex].label}`, 18, lineY);
        });

        return;
    }

    ctx.font = "11px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = run.state === "failed" ? "#f0c76b" : "#ffffff";

    const lines = run.state === "won"
        ? ["The ceremony is complete.", "The tea master bows deeply."]
        : wrapTextLines(run.message, 270);

    lines.forEach((line, index) => {
        ctx.fillText(line, 160, 156 + index * 14);
    });

    if (run.state === "won") {
        ctx.fillStyle = "#aaaaaa";
        ctx.font = "9px Arial";
        ctx.fillText("Press Space to continue", 160, 210);
    }

    ctx.textAlign = "left";
}

function drawTeaCeremonyVignette(run) {

    const step = run.step;
    const progress = 60 - run.actionTimer;
    const actionActive = run.actionTimer > 0;

    ctx.fillStyle = "rgba(26, 21, 18, 0.96)";
    ctx.fillRect(22, 22, 276, 84);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 1;
    ctx.strokeRect(22, 22, 276, 84);

    ctx.fillStyle = "#76674a";
    ctx.fillRect(28, 28, 264, 42);
    ctx.fillStyle = "#b59a60";
    ctx.fillRect(28, 67, 264, 2);

    // Scroll alcove
    ctx.fillStyle = "#3b2920";
    ctx.fillRect(140, 27, 40, 39);
    ctx.fillStyle = "#e7e0ce";
    ctx.fillRect(151, 30, 18, 32);
    ctx.fillStyle = "#73453b";
    ctx.fillRect(159, 34, 3, 21);
    ctx.fillRect(155, 41, 11, 2);
    ctx.fillRect(156, 49, 9, 2);

    if (step > 1 || (run.lastStep === 1 && actionActive)) {
        ctx.strokeStyle = "#f0c76b";
        ctx.lineWidth = 2;
        ctx.strokeRect(147, 27, 26, 39);
    }

    // Basin and water
    ctx.fillStyle = "#9b9485";
    ctx.fillRect(37, 56, 32, 12);
    ctx.fillRect(41, 52, 24, 5);
    ctx.fillStyle = "#3f7f9a";
    ctx.fillRect(42, 56, 22, 5);
    ctx.fillStyle = "#9ed0d8";
    if (step > 0 || (run.lastStep === 0 && actionActive)) {
        ctx.fillRect(45 + progress % 12, 57, 5, 1);
        ctx.fillRect(54 - progress % 10, 59, 4, 1);
    }

    // Low tea table
    ctx.fillStyle = "#69452d";
    ctx.fillRect(78, 70, 190, 5);
    ctx.fillRect(85, 75, 5, 14);
    ctx.fillRect(256, 75, 5, 14);
    ctx.fillStyle = "#9c7047";
    ctx.fillRect(82, 71, 182, 2);

    // Sweet on its dish
    ctx.fillStyle = "#e8e0cb";
    ctx.fillRect(101, 65, 24, 5);
    if (step < 4) {
        ctx.fillStyle = "#d98482";
        ctx.beginPath();
        ctx.arc(113, 63, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f2c0a2";
        ctx.fillRect(111, 60, 3, 2);
    } else {
        ctx.fillStyle = "#8c7454";
        ctx.fillRect(109, 63, 8, 1);
    }

    // Kettle with a curl of steam
    ctx.fillStyle = "#313537";
    ctx.beginPath();
    ctx.ellipse(237, 61, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c6a45e";
    ctx.fillRect(229, 54, 16, 2);
    ctx.fillRect(234, 51, 6, 3);
    ctx.strokeStyle = "rgba(231, 237, 240, 0.75)";
    ctx.beginPath();
    ctx.moveTo(237, 50);
    ctx.quadraticCurveTo(232, 46, 238, 42);
    ctx.stroke();

    // Bowl travels from table to Taro's hands, turns, empties, then returns.
    let bowlX = 184;
    let bowlY = 62;
    let bowlRotation = 0;

    if (step >= 5 && step < 8) {
        bowlX = 160;
        bowlY = 61;
    }

    if (run.lastStep === 4 && actionActive) {
        const lift = Math.sin(progress / 60 * Math.PI) * 9;
        bowlX = 184 - progress * 0.4;
        bowlY = 62 - lift;
    }

    if (run.lastStep === 5 && actionActive) {
        bowlRotation = Math.sin(progress / 60 * Math.PI * 4) * 0.5;
    } else if (step >= 6 && step < 8) {
        bowlRotation = 0.3;
    }

    if (step >= 8) {
        bowlX = 184;
        bowlY = 62;
        bowlRotation = 0;
    }

    if (run.lastStep === 6 && actionActive) {
        bowlY -= Math.sin(progress / 60 * Math.PI) * 3;
    }

    if (run.state === "failed") {
        bowlRotation = -0.65;
    }

    if (step >= 5 && step < 8) {
        ctx.fillStyle = "#c98f6b";
        ctx.fillRect(145, 65, 12, 3);
        ctx.fillRect(163, 65, 12, 3);
    }

    ctx.save();
    ctx.translate(bowlX, bowlY);
    ctx.rotate(bowlRotation);
    ctx.fillStyle = "#e2d5b9";
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5c4938";
    ctx.beginPath();
    ctx.ellipse(0, -1, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    if (step < 7) {
        ctx.fillStyle = "#8caa75";
        ctx.beginPath();
        ctx.ellipse(0, -2, 5, 2, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();

    // Taro bows, receives the bowl, or wipes its rim.
    ctx.fillStyle = "#28333d";
    if (step >= 2 && step < 3 && actionActive) {
        ctx.fillRect(145, 75, 27, 7);
    } else if (run.lastStep === 7 && actionActive) {
        ctx.fillStyle = "#e7e0ce";
        ctx.fillRect(175 + progress % 5, 58, 12, 2);
    }

    const caption = run.state === "failed"
        ? "The bowl wobbles. The tea master asks you to begin again."
        : step === 0 ? "The ceremony is ready to begin."
        : step >= TEA_STEPS.length ? "The bowl is returned. The ceremony is complete."
        : `The ceremony: ${TEA_STEPS[Math.min(step - 1, TEA_STEPS.length - 1)].label}.`;

    ctx.fillStyle = "#f0e6c8";
    ctx.font = "8px Arial";
    ctx.textAlign = "center";
    ctx.fillText(caption, 160, 99);
    ctx.textAlign = "left";
}
