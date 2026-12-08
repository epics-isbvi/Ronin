function fishingOnKey(key) {

    if (key === " " || key === "enter") {
        fishingInput = "action";
    } else if (key === "escape") {
        fishingInput = "cancel";
    }
}

function isNearWater() {

    if (currentScene === "kenrokuen") {
        return ((player.x + 12 - 160) / 82) ** 2 + ((player.y + 18 - 108) / 44) ** 2 <= 1;
    }

    const waterMap = currentScene === "tokyo" ? map : regionalMaps[currentScene] || scrollingScenes[currentScene]?.map;
    if (!waterMap) {
        return false;
    }
    const margin = 4;
    const left = Math.floor((player.x + 5 - margin) / TILE_SIZE);
    const right = Math.floor((player.x + 19 + margin) / TILE_SIZE);
    const top = Math.floor((player.y + 12 - margin) / TILE_SIZE);
    const bottom = Math.floor((player.y + 23 + margin) / TILE_SIZE);

    for (let row = top; row <= bottom; row++) {
        for (let column = left; column <= right; column++) {
            if (waterMap[row] && waterMap[row][column] === 5) {
                return true;
            }
        }
    }

    return false;
}

function getFishingSpot() {

    return hasInventoryItem("fishing-rod") && isNearWater() ? fishingSpot : undefined;
}

function startFishing() {

    fishing = {
        tokyo: currentScene === "tokyo" && !worldState.flags["agent-k-pond-note"],
        hakodate: currentScene === "hakodate" &&
            ["fishing-line", "fishing-hook"].every(hasInventoryItem) &&
            !worldState.flags["legend-armor-found"],
        state: "ready",
        timer: 0,
        message: "",
        animationTime: 0,
        final: false
    };
    gameMode = "fishing";
}

function endFishing() {

    const foundNote = fishing.tokyo && fishing.foundNote;
    if (fishing.final) {
        pickupAnimation = { item: "warrior-armor", timer: 60 };
    }

    fishing = null;
    gameMode = "explore";
    if (foundNote) {
        activeInteraction = {
            id: "agent-k-pond-note",
            speaker: "Agent K's note",
            dialogue: [
                "Well, well. Someone knows how to be patient.",
                "If you're reading this, you've found something I rather hoped someone would eventually discover.",
                "My name is Agent K. I work for the Order, or at least I did. These days, that description is becoming increasingly inaccurate.",
                "I've been removing certain documents from the Order's archives. Documents that explain things the Order would very much prefer remained forgotten.",
                "I've hidden pieces of this evidence throughout the places you'll visit. Victoria has helped me arrange things so that a sufficiently curious player might find them.",
                "I can't explain everything yet. The Order has eyes and ears everywhere, and I would prefer to keep my head attached to my shoulders.",
                "For now, just remember this: not everything you've been told about history is true.",
                "Keep looking. There is considerably more beneath the surface than you might expect. — K"
            ],
            setsFlag: "agent-k-pond-note"
        };
        interactionDialogueIndex = 0;
    }
}

function updateFishing() {

    const input = fishingInput;
    fishingInput = null;
    fishing.animationTime++;

    if (input === "cancel") {
        endFishing();
        return;
    }

    if (fishing.state === "ready") {
        if (input === "action") {
            if (fishing.tokyo) {
                if (!worldState.flags["agent-k-pond-cast-one"]) {
                    worldState.flags["agent-k-pond-cast-one"] = true;
                } else if (!worldState.flags["agent-k-pond-cast-two"]) {
                    worldState.flags["agent-k-pond-cast-two"] = true;
                } else {
                    fishing.noteCast = true;
                }
            }
            fishing.state = "casting";
            fishing.timer = 30;
            fishing.message = "";
        }
    } else if (fishing.state === "casting") {
        fishing.timer--;

        if (fishing.timer <= 0) {
            fishing.state = "waiting";
            fishing.timer = 60 + Math.floor(Math.random() * 90);
        }
    } else if (fishing.state === "waiting") {
        if (input === "action") {
            fishing.state = "miss";
            fishing.timer = 60;
            fishing.message = "Too soon! Wait for a bite.";
            return;
        }

        fishing.timer--;

        if (fishing.timer <= 0) {
            fishing.state = "bite";
            fishing.timer = 40;
        }
    } else if (fishing.state === "bite") {
        if (input === "action") {
            if (fishing.tokyo) {
                fishing.state = "caught";
                fishing.timer = 90;
                fishing.foundNote = Boolean(fishing.noteCast);
                fishing.message = fishing.foundNote
                    ? "You reel in a sealed note."
                    : "You reel in a small fish and let it go.";
                return;
            }
            if (!fishing.hakodate) {
                fishing.state = "caught";
                fishing.timer = 90;
                fishing.message = "You reel in a small fish and let it go.";
                return;
            }
            fishingCatches++;
            fishing.state = "caught";
            fishing.timer = 90;

            if (fishingCatches >= 3) {
                fishing.final = true;
                fishing.message = "Something heavy! It is the warrior's armor!";
                worldState.flags["legend-armor-found"] = true;
                worldState.inventory.push("warrior-armor");
                applyPlayerProgressionForItem("warrior-armor");
            } else {
                fishing.message = fishingCatches === 1
                    ? "You reel in an old straw sandal."
                    : "You reel in a tangle of seaweed.";
            }

            return;
        }

        fishing.timer--;

        if (fishing.timer <= 0) {
            fishing.state = "miss";
            fishing.timer = 60;
            fishing.message = "It got away...";
        }
    } else if (fishing.state === "miss") {
        fishing.timer--;

        if (fishing.timer <= 0) {
            fishing.state = "ready";
            fishing.message = "";
        }
    } else if (fishing.state === "caught") {
        fishing.timer--;

        if (fishing.timer <= 0 || (input === "action" && fishing.timer < 60)) {
            if (fishing.final || fishing.foundNote) {
                endFishing();
            } else {
                fishing.noteCast = false;
                fishing.state = "ready";
                fishing.message = "";
            }
        }
    }
}

function drawFishing() {

    const state = fishing.state;
    const time = fishing.animationTime;

    ctx.fillStyle = "rgba(23, 23, 23, 0.95)";
    ctx.fillRect(16, 112, 288, 112);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 112, 288, 112);

    ctx.fillStyle = "#356b80";
    ctx.fillRect(24, 120, 272, 60);
    ctx.fillStyle = "#6d98a5";
    for (let i = 0; i < 6; i++) {
        ctx.fillRect(32 + i * 44 + (time % 24) / 2, 130 + (i % 3) * 16, 14, 1);
    }

    // Rod
    ctx.strokeStyle = "#8b5e3c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(28, 178);
    ctx.lineTo(56, 128);
    ctx.stroke();

    if (state === "casting" || state === "waiting" || state === "bite") {
        let bobberX = 220;
        let bobberY = 152 + Math.sin(time / 12) * 1.5;

        if (state === "casting") {
            const progress = 1 - fishing.timer / 30;
            bobberX = 56 + 164 * progress;
            bobberY = 150 - Math.sin(progress * Math.PI) * 30;
        } else if (state === "bite") {
            bobberY += 6 + Math.sin(time / 2) * 2;
        }

        ctx.strokeStyle = "#e7edf0";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(56, 128);
        ctx.lineTo(bobberX, bobberY);
        ctx.stroke();

        ctx.fillStyle = "#b33a3a";
        ctx.fillRect(bobberX - 3, bobberY - 3, 6, 4);
        ctx.fillStyle = "#e7edf0";
        ctx.fillRect(bobberX - 3, bobberY - 5, 6, 2);

        if (state === "bite") {
            ctx.fillStyle = "#f0c76b";
            ctx.font = "bold 18px Georgia";
            ctx.textAlign = "center";
            ctx.fillText("!", bobberX, bobberY - 12);
            ctx.textAlign = "left";
        }
    }

    const statusText = {
        ready: "Press Space to cast.",
        casting: "Casting...",
        waiting: "Wait for a bite...",
        bite: "A bite! Press Space to reel in!"
    }[state] || fishing.message;

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "11px Arial";
    ctx.fillText(statusText, 160, 198);
    ctx.fillStyle = "#aaaaaa";
    ctx.font = "9px Arial";
    ctx.fillText("Escape to stop fishing", 160, 215);
    ctx.textAlign = "left";
}
