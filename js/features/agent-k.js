function advanceAgentKSakataSequence(door) {

    const required = [1, 4, 2, 1];
    const progressFlags = [
        "agent-k-sakata-sequence-1",
        "agent-k-sakata-sequence-2",
        "agent-k-sakata-sequence-3"
    ];
    const currentStep = progressFlags.reduce(
        (completed, flag, index) => worldState.flags[flag] ? index + 1 : completed,
        0
    );
    progressFlags.forEach((flag) => delete worldState.flags[flag]);

    if (door !== required[currentStep]) {
        if (door === required[0]) {
            worldState.flags[progressFlags[0]] = true;
        }
        return;
    }

    if (currentStep === required.length - 1) {
        if (!worldState.inventory.includes("agent-k-hut-key")) {
            worldState.inventory.push("agent-k-hut-key");
            pickupAnimation = { item: "agent-k-hut-key", timer: 60 };
        }
        worldState.flags["agent-k-sakata-key-found"] = true;
    } else {
        worldState.flags[progressFlags[currentStep]] = true;
    }
}

function getAgentKEvidenceFlags() {

    return [
        "agent-k-pond-note",
        "agent-k-maze-letter-found",
        "agent-k-gorge-meeting",
        "agent-k-sakata-letter-found",
        "agent-k-garden-note-found",
        "agent-k-busan-song-complete",
        "agent-k-nagasaki-meeting",
        "agent-k-mine-cache-found"
    ];
}

function createAgentKFinalInteraction() {

    const evidence = getAgentKEvidenceFlags();
    const recoveredAll = evidence.every((flag) => worldState.flags[flag] === true);
    const recoveredSome = evidence.some((flag) => worldState.flags[flag] === true);
    const dialogue = [
        "Well, here we are. I suppose I owe you a proper introduction.",
        "I'm Agent K. Depending on which hidden corners you explored, we may have crossed paths before. If this is our first meeting, that's fine.",
        "I was an agent of the Order. I believed in its mission, trusted its records, and followed its instructions.",
        "Then Victoria uncovered a connection between my family's history and Taro. She found records the Order had spent generations concealing, and helped me understand what they meant.",
        "I couldn't go back after that. Together, we began recovering documents and exposing the lies. Victoria helped arrange places where evidence could be kept safely.",
        recoveredAll
            ? "You've recovered every evidence cache I hid. That took more patience than I had any right to expect."
            : recoveredSome
                ? "You found some of the evidence I hid. The other caches can wait; none of them is needed for what comes next."
                : "I hid evidence in places the Order would never think to look. You didn't need to find any of it to reach this conversation.",
        "The Order eventually discovered what we were doing. They captured Victoria. I've been trying to get her out ever since.",
        "I need your help accessing the Order's internal system. The password is the key to its records.",
        "Remember this carefully: TARO WAS RIGHT",
        "That's the password for the Order's internal records. I've also recorded it in your journal so you can refer to it later.",
        "We're almost there. I couldn't have done this without you. Now let's go get Victoria."
    ];

    return {
        id: "agent-k-final-reveal",
        x: npc.x,
        y: npc.y,
        width: npc.width,
        height: npc.height,
        prompt: "Talk",
        speaker: "Old Traveler",
        dialogueSpeakers: dialogue.map((_, index) =>
            index < 2 ? "Old Traveler" : "Agent K"
        ),
        dialogue,
        agentKReveal: true,
        setsFlag: "agent-k-final-met",
        scene: "tokyo"
    };
}

function updateAgentKNagasakiWait() {

    const playerCenterX = player.x + player.width / 2;
    const playerCenterY = player.y + player.height / 2;
    const behindPond = currentScene === "nagasaki" &&
        !player.moving &&
        playerCenterX >= 356 && playerCenterX <= 396 &&
        playerCenterY >= 72 && playerCenterY <= 104;

    if (
        !behindPond ||
        !hasInventoryItem("kagoshima-key") ||
        worldState.flags["agent-k-nagasaki-meeting"]
    ) {
        agentKNagasakiWaitFrames = 0;
        return;
    }

    agentKNagasakiWaitFrames++;

    if (agentKNagasakiWaitFrames < 600 || activeInteraction || pickupAnimation) {
        return;
    }

    activeInteraction = createAgentKNagasakiMeeting();
    interactionDialogueIndex = 0;
    agentKNagasakiWaitFrames = 0;
}

function updateLabyrinthWrongTurn() {

    if (currentScene !== "goryokaku" || !labyrinthGuardZones[0]) {
        labyrinthWrongTurnInside = false;
        return;
    }

    const playerBounds = {
        x: player.x + 5,
        y: player.y + 12,
        width: 14,
        height: 11
    };
    const firstWrongTurn = labyrinthGuardZones[0];
    const insideWrongTurn = rectanglesOverlap(playerBounds, firstWrongTurn);

    if (insideWrongTurn && !labyrinthWrongTurnInside) {
        agentKMazeWrongTurns++;
        if (agentKMazeWrongTurns >= 4) {
            worldState.flags["agent-k-maze-chamber-open"] = true;
        }
    } else if (
        !insideWrongTurn &&
        agentKMazeWrongTurns > 0 &&
        player.y + player.height < firstWrongTurn.y - 16
    ) {
        agentKMazeWrongTurns = 0;
    }

    labyrinthWrongTurnInside = insideWrongTurn;
}

function createAgentKNagasakiMeeting() {

    return {
        id: "agent-k-nagasaki-meeting",
        x: player.x + 42,
        y: player.y - 2,
        width: 16,
        height: 24,
        prompt: "Talk",
        speaker: "Agent K",
        agentKAppearance: true,
        dialogue: [
            "I thought I'd catch you here.",
            "I need you to know that Victoria helped me uncover the connection between my family's history and Taro. She helped me understand what the Order had done and why it mattered.",
            "I owe her more than I can explain. But this is no longer just about recovering old documents.",
            "The Order has begun to suspect that someone inside its ranks has been removing records. They've been investigating, and I think they're getting close.",
            "Victoria took a considerable risk helping me. If the Order discovers what she's been doing, she'll be in serious trouble.",
            "I have a plan, but I need more evidence before I can act. A cache is hidden in Kagoshima.",
            "Find it, and we'll know more about what the Order is hiding. Then we can do something about it. — K"
        ],
        setsFlag: "agent-k-nagasaki-meeting",
        scene: "nagasaki"
    };
}

function drawAgentKHideout(mine) {

    ctx.fillStyle = mine ? "#211e1a" : "#292725";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = mine ? "#39302a" : "#403b34";
    ctx.fillRect(0, 0, GAME_WIDTH, 24);
    ctx.fillRect(0, 216, GAME_WIDTH, 24);
    ctx.fillRect(0, 0, 24, GAME_HEIGHT);
    ctx.fillRect(296, 0, 24, GAME_HEIGHT);
    ctx.fillStyle = mine ? "#56483b" : "#65533f";
    for (let x = 28; x < 296; x += 32) {
        ctx.fillRect(x, 24, 2, 192);
    }
    for (let y = 40; y < 216; y += 32) {
        ctx.fillStyle = mine ? "#39302a" : "#51483e";
        ctx.fillRect(24, y, 272, 2);
    }

    if (mine) {
        ctx.strokeStyle = "#8a7560";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(112, 36);
        ctx.lineTo(112, 192);
        ctx.moveTo(128, 36);
        ctx.lineTo(128, 192);
        ctx.stroke();
        ctx.fillStyle = "#332920";
        ctx.fillRect(136, 92, 40, 40);
        ctx.fillStyle = "#7a5940";
        ctx.fillRect(140, 96, 32, 32);
        ctx.fillStyle = "#f0c76b";
        ctx.fillRect(148, 106, 16, 3);
    } else {
        ctx.fillStyle = "#5b4634";
        ctx.fillRect(64, 72, 192, 8);
        ctx.fillStyle = "#d6b56c";
        ctx.fillRect(154, 56, 12, 16);
        ctx.fillStyle = "#e7dfca";
        ctx.fillRect(157, 59, 6, 10);
    }

    ctx.fillStyle = "#543a29";
    ctx.fillRect(128, 208, 64, 8);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(154, 210, 4, 2);
}

function drawAgentK(x, y) {

    ctx.fillStyle = "rgba(12, 10, 10, 0.4)";
    ctx.fillRect(x + 1, y + 20, 15, 3);
    ctx.fillStyle = "#20202b";
    ctx.fillRect(x + 1, y + 8, 15, 12);
    ctx.fillRect(x - 1, y + 10, 4, 8);
    ctx.fillRect(x + 14, y + 10, 4, 8);
    ctx.fillStyle = "#8b2635";
    ctx.fillRect(x + 7, y + 9, 4, 10);
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(x + 4, y + 3, 9, 8);
    ctx.fillStyle = "#17161c";
    ctx.fillRect(x + 2, y, 13, 5);
    ctx.fillRect(x + 4, y + 6, 2, 2);
    ctx.fillRect(x + 10, y + 6, 2, 2);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(x + 12, y + 13, 2, 2);
}
