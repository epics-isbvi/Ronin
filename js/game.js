// ========================================
// KEYBOARD INPUT
// ========================================

const keys = {};


window.addEventListener("keyup", (event) => {

    const key = RoninSettings.translateKey(event.key.toLowerCase());

    if (key !== null) {
        keys[key] = false;
    }
});

let interactPressed = false;
let inventoryOpen = false;
let journalOpen = false;
let journalLandIndex = 0;
let journalEntryIndex = 0;

let gamePaused = false;
let gameStarted = false;
let agentKMazeWrongTurns = 0;
let labyrinthWrongTurnInside = false;
let agentKRoomReturnScene = null;
let agentKNagasakiWaitFrames = 0;

function removeInventoryItem(item) {

    const index = worldState.inventory.indexOf(item);

    if (index !== -1) {
        worldState.inventory.splice(index, 1);
    }
}

function startFinalRestraint() {

    finalRestraint = {
        state: "choose",
        choice: 1,
        message: ""
    };
    finalRestraintInput = null;
    gameMode = "final-restraint";
}

function finalRestraintOnKey(key) {

    if (finalRestraint.state === "resolve") {
        if (key === " " || key === "enter") {
            finalRestraintInput = "select";
        } else if (key === "escape") {
            finalRestraintInput = "leave";
        }

        return;
    }

    if (key === "arrowleft" || key === "a") {
        finalRestraint.choice = 0;
    } else if (key === "arrowright" || key === "d") {
        finalRestraint.choice = 1;
    } else if (key === " " || key === "enter") {
        finalRestraint.state = "resolve";
        finalRestraint.message = finalRestraint.choice === 0
            ? "Taro raises his sword. At the last moment, he lowers it."
            : "Taro lowers his sword before Jubei has to ask."
    } else if (key === "escape") {
        finalRestraint.choice = 1;
        finalRestraint.state = "resolve";
        finalRestraint.message = "Taro lowers his sword before Jubei has to ask.";
    }
}

function updateFinalRestraint() {

    const input = finalRestraintInput;
    finalRestraintInput = null;

    if (!finalRestraint) {
        gameMode = "explore";
        return;
    }

    if (finalRestraint.state === "resolve") {
        worldState.flags["final-ending-completed"] = true;

        if (input === "select" || input === "leave") {
            finalRestraint = null;
            gameMode = "explore";
            showEndingScreen();
        }
    }
}

function drawFinalRestraint() {

    drawMap();
    drawNPC();
    drawSpecialTree();
    drawHut();
    drawGates();
    drawFormerComrade();
    drawTaro();

    ctx.fillStyle = "rgba(18, 19, 20, 0.96)";
    ctx.fillRect(22, 64, 276, 116);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 64, 276, 116);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f0c76b";
    ctx.font = "bold 11px Georgia";
    ctx.fillText("JUBEI WAITS", 160, 88);
    ctx.fillStyle = "#ffffff";
    ctx.font = "9px Arial";

    if (finalRestraint.state === "choose") {
        ctx.fillText("His sword is down. He expects you to strike.", 160, 108);
        ctx.fillStyle = finalRestraint.choice === 0 ? "#f0c76b" : "#ffffff";
        ctx.fillText(`${finalRestraint.choice === 0 ? "> " : "  "}Strike`, 98, 137);
        ctx.fillStyle = finalRestraint.choice === 1 ? "#f0c76b" : "#ffffff";
        ctx.fillText(`${finalRestraint.choice === 1 ? "> " : "  "}Lower your sword`, 215, 137);
        ctx.fillStyle = "#c2c0b7";
        ctx.font = "8px Arial";
        ctx.fillText("Left / Right, then Space. On touch, move the stick and press A.", 160, 161);
    } else {
        ctx.fillText(finalRestraint.message, 160, 111);
        ctx.fillText("Sakuma: Why do you hesitate?", 160, 132);
        ctx.fillStyle = "#f0e6c8";
        ctx.fillText("Taro: Because I have nothing left to prove.", 160, 149);
        ctx.fillStyle = "#c2c0b7";
        ctx.font = "8px Arial";
        ctx.fillText("Space to return to Tokyo", 160, 166);
    }

    ctx.textAlign = "left";
}

// Every minigame registers its update, draw and key handler here.
const gameModeHandlers = {
    boss: { update: updateBossCombat, draw: drawBossCombat, onKey: bossOnKey },
    "boss-result": { update: updateBossCombat, draw: drawBossCombat, onKey: bossOnKey },
    fishing: { update: updateFishing, onKey: fishingOnKey },
    shrine: { update: updateShrineRun, draw: drawShrineRun, onKey: shrineOnKey },
    pagoda: { update: updatePagoda, draw: drawPagodaClimb, onKey: pagodaOnKey },
    tea: { update: updateTea, draw: drawTea, onKey: teaOnKey },
    "dragon-dance": { update: updateDragonDance, draw: drawDragonDance, onKey: dragonDanceOnKey },
    "nagasaki-activity": { update: updateNagasakiActivity, draw: drawNagasakiActivity, onKey: nagasakiActivityOnKey },
    "sakurajima-run": { update: updateSakurajimaRun, draw: drawSakurajimaRun, onKey: sakurajimaRunOnKey },
    "final-restraint": { update: updateFinalRestraint, draw: drawFinalRestraint, onKey: finalRestraintOnKey }
};

// Keyboard and touch buttons both come through here.
function handleKeyPress(key) {

    if (journalOpen) {
        if (key === "escape" || key === "j") {
            journalOpen = false;
        } else if (key === "i") {
            journalOpen = false;
            inventoryOpen = true;
        } else if (key === "arrowleft" || key === "a") {
            journalLandIndex = (journalLandIndex + JOURNAL_LANDS.length - 1) % JOURNAL_LANDS.length;
            journalEntryIndex = 0;
        } else if (key === "arrowright" || key === "d") {
            journalLandIndex = (journalLandIndex + 1) % JOURNAL_LANDS.length;
            journalEntryIndex = 0;
        } else if (key === "arrowup" || key === "w") {
            journalEntryIndex = Math.max(0, journalEntryIndex - 1);
        } else if (key === "arrowdown" || key === "s") {
            journalEntryIndex++;
        }

        return;
    }

    const modeHandler = gameModeHandlers[gameMode];

    if (inventoryOpen && gameMode === "explore") {
        const shift = key === "arrowleft" || key === "a" ? -1
            : key === "arrowright" || key === "d" ? 1 : 0;
        const scroll = key === "arrowup" || key === "w" ? -1
            : key === "arrowdown" || key === "s" ? 1 : 0;

        if (scroll) {
            const count = worldState.inventory.filter((item) => getInventoryCategory(item) === inventoryTab).length;
            inventorySelection = Math.max(0, Math.min(count - 1, inventorySelection + scroll));
            inventoryScroll = Math.max(0, Math.min(inventorySelection, Math.max(inventoryScroll, inventorySelection - INVENTORY_VISIBLE_ROWS + 1)));
            return;
        }

        if (shift) {
            inventoryTab = (inventoryTab + INVENTORY_TABS.length + shift) % INVENTORY_TABS.length;
            inventoryScroll = 0;
            inventorySelection = 0;
            return;
        }
        if (key === " " || key === "enter") {
            const items = worldState.inventory.filter((item) => getInventoryCategory(item) === inventoryTab);
            toggleEquippedTool(items[inventorySelection]);
            return;
        }
    }

    if (modeHandler) {
        modeHandler.onKey(key);
    }

    if (key === "j" && gameMode === "explore") {
        const sceneLand = getSceneLand(currentScene);
        const landId = sceneLand === "tokyo" && worldState.flags["returned-to-tokyo"]
            ? "tokyo-return"
            : sceneLand;
        const pageIndex = JOURNAL_LANDS.findIndex((land) => land.id === landId);

        journalLandIndex = pageIndex >= 0 ? pageIndex : 0;
        journalEntryIndex = 0;
        inventoryOpen = false;
        journalOpen = true;
        return;
    }

    if (key === "i") {
        journalOpen = false;
        inventoryOpen = !inventoryOpen;
    }

    if (key === "escape") {
        if (gameMode === "boss" || gameMode === "boss-result") {
            bossFleeRequested = true;
        } else {
            inventoryOpen = false;
        }
    }

    if (key === " ") {
        interactPressed = true;
    }
}

function pressKey(rawKey) {

    const key = rawKey.toLowerCase();

    keys[key] = true;
    handleKeyPress(key);
}

function releaseKey(rawKey) {

    keys[rawKey.toLowerCase()] = false;
}

function releaseAllKeys() {

    Object.keys(keys).forEach((key) => {
        keys[key] = false;
    });
}

function isTypingTarget(target) {

    return target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
}

window.addEventListener("keydown", (event) => {

    if (isTypingTarget(event.target)) {
        return;
    }

    const rawKey = event.key.toLowerCase();
    const key = RoninSettings.translateKey(rawKey);

    if (!objectivesScreen.hidden) {
        if (key === "escape" || key === "o") {
            event.preventDefault();
            if (!event.repeat) {
                closeObjectives();
            }
        }
        return;
    }

    // Full-screen panels (slots, settings, help, ending) own the keyboard.
    if (document.querySelector(".overlayScreen:not([hidden])")) {
        return;
    }

    if (event.ctrlKey && rawKey === "d") {
        event.preventDefault();

        if (gameStarted) {
            toggleDebugMode();
        }

        return;
    }

    if (key === null) {
        return;
    }

    if (
        key === "arrowup" ||
        key === "arrowdown" ||
        key === "arrowleft" ||
        key === "arrowright" ||
        key === " " ||
        key === "j" ||
        key === "o" ||
        key === "i" ||
        key === "escape"
    ) {
        event.preventDefault();
    }

    if (!gameStarted) {
        return;
    }

    if (gamePaused) {
        if (key === "escape") {
            closePauseMenu();
        } else if (key === "o" && !pauseMenu.hidden && !event.repeat) {
            openObjectives();
        }

        return;
    }

    if (key === "o") {
        if (!event.repeat) {
            openObjectives();
        }
        return;
    }

    keys[key] = true;

    if (!event.repeat) {
        handleKeyPress(key);
    }
});

// ========================================
// VIRTUAL JOYSTICK
// ========================================

const joystick = document.getElementById("joystick");
const joystickKnob = document.getElementById("joystickKnob");
const combatControls = document.getElementById("combatControls");
const danceControls = document.getElementById("danceControls");
const cartControls = document.getElementById("cartControls");

function setDanceControlsVisible(visible) {
    danceControls.hidden = !visible;
    document.body.classList.toggle("dance-active", visible);
}

function setSakurajimaControlsVisible(visible) {
    cartControls.hidden = !visible;
    document.body.classList.toggle("cart-active", visible);
}

function setCombatControlsVisible(visible) {
    combatControls.hidden = !visible;
    document.body.classList.toggle("combat-active", visible);

    if (!visible) {
        setCombatAttackReady(false);
    }
}

function setCombatAttackReady(ready) {
    const attackButton = combatControls.querySelector(
        '[data-combat-action="attack"]'
    );

    attackButton.disabled = !ready;
    attackButton.classList.toggle("ready", ready);
}

combatControls.querySelectorAll("[data-combat-action]").forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
        const action = button.dataset.combatAction;
        if (gameMode === "boss-result") {
            bossResultInput = action === "attack" ? "continue" : action;
        } else {
            bossInput = action;
        }
        event.preventDefault();
    });
});

setCombatControlsVisible(false);
setCombatAttackReady(false);
setSakurajimaControlsVisible(false);

cartControls.querySelectorAll("[data-cart-action]").forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
        event.preventDefault();

        if (gameStarted && !gamePaused && gameMode === "sakurajima-run") {
            queueSakurajimaInput(button.dataset.cartAction);
        }
    });
});

let joystickActive = false;

let joystickX = 0;
let joystickY = 0;

const joystickCenter = {
    x: 45,
    y: 45
};

const joystickRadius = 28;


// ----------------------------------------
// Start touching joystick
// ----------------------------------------

joystick.addEventListener("pointerdown", (event) => {

    joystickActive = true;

    joystick.setPointerCapture(event.pointerId);

    updateJoystick(event);
});


// ----------------------------------------
// Move joystick
// ----------------------------------------

joystick.addEventListener("pointermove", (event) => {

    if (!joystickActive) {
        return;
    }

    updateJoystick(event);
});


// ----------------------------------------
// Release joystick
// ----------------------------------------

joystick.addEventListener("pointerup", () => {

    syncJoystickKeys(true);
    joystickActive = false;

    joystickX = 0;
    joystickY = 0;

    joystickKnob.style.left = "26px";
    joystickKnob.style.top = "26px";
});


joystick.addEventListener("pointercancel", () => {

    syncJoystickKeys(true);
    joystickActive = false;

    joystickX = 0;
    joystickY = 0;

    joystickKnob.style.left = "26px";
    joystickKnob.style.top = "26px";
});


// ----------------------------------------
// Calculate joystick direction
// ----------------------------------------

function updateJoystick(event) {

    const rect = joystick.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    let dx = x - joystickCenter.x;
    let dy = y - joystickCenter.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > joystickRadius) {
        dx = (dx / distance) * joystickRadius;
        dy = (dy / distance) * joystickRadius;
    }

    joystickX = dx / joystickRadius;
    joystickY = dy / joystickRadius;

    joystickKnob.style.left = `${26 + dx}px`;
    joystickKnob.style.top = `${26 + dy}px`;

    syncJoystickKeys();
}

// The stick also presses arrow keys, so every minigame works with touch.
const joystickKeyState = {
    arrowleft: false,
    arrowright: false,
    arrowup: false,
    arrowdown: false
};

function syncJoystickKeys(forceRelease = false) {

    const x = forceRelease ? 0 : joystickX;
    const y = forceRelease ? 0 : joystickY;
    const wanted = {
        arrowleft: x < -0.45,
        arrowright: x > 0.45,
        arrowup: y < -0.45,
        arrowdown: y > 0.45
    };

    Object.keys(wanted).forEach((key) => {
        if (wanted[key] && !joystickKeyState[key]) {
            joystickKeyState[key] = true;

            if (gameStarted && !gamePaused) {
                pressKey(key);
            }
        } else if (!wanted[key] && joystickKeyState[key]) {
            joystickKeyState[key] = false;
            releaseKey(key);
        }
    });
}

// ========================================
// COLLISION
// ========================================

function isSolidTile(tileX, tileY) {

    const regionalMap = regionalMaps[currentScene];
    const scrolling = scrollingScenes[currentScene];
    const activeMap = currentScene === "indoor" ||
        currentScene === "inari-hall" ||
        currentScene === "yakuza-room" ||
        currentScene === "kanazawa-castle" ||
        currentScene === "kenrokuen" ||
        currentScene === "busan-home" ||
        currentScene === "agent-k-hideout" ||
        currentScene === "agent-k-mine"
        ? indoorMap
        : scrolling
            ? scrolling.map
            : regionalMap || map;
    const mapWidth = regionalMap
        ? REGION_MAP_WIDTH
        : scrolling ? scrolling.width : MAP_WIDTH;
    const mapHeight = regionalMap
        ? REGION_MAP_HEIGHT
        : scrolling ? scrolling.height : MAP_HEIGHT;

    if (
        tileX < 0 ||
        tileX >= mapWidth ||
        tileY < 0 ||
        tileY >= mapHeight
    ) {
        return true;
    }

    const tile = activeMap[tileY][tileX];

    // Tile 7 is the waterfall curtain, passable once the sluice puzzle is solved.
    return tile === 1 || tile === 3 || tile === 4 || tile === 5 || tile === 6 ||
        (tile === 7 && !worldState.flags["oirase-falls-open"]);
}

function canMoveTo(x, y) {

    const playerBounds = {
        x: x + 5,
        y: y + 12,
        width: 14,
        height: 11
    };

    const left =
        Math.floor(playerBounds.x / TILE_SIZE);

    const right =
        Math.floor(
            (playerBounds.x + playerBounds.width - 1) / TILE_SIZE
        );

    const top =
        Math.floor(playerBounds.y / TILE_SIZE);

    const bottom =
        Math.floor(
            (playerBounds.y + playerBounds.height - 1) / TILE_SIZE
        );


    if (isSolidTile(left, top)) {
        return false;
    }

    if (isSolidTile(right, top)) {
        return false;
    }

    if (isSolidTile(left, bottom)) {
        return false;
    }

    if (isSolidTile(right, bottom)) {
        return false;
    }

    if (getSceneObstacles().some((obstacle) =>
        rectanglesOverlap(playerBounds, obstacle)
    )) {
        return false;
    }

    if (currentScene === "hakodate" && [
        [playerBounds.x, playerBounds.y],
        [playerBounds.x + playerBounds.width, playerBounds.y],
        [playerBounds.x, playerBounds.y + playerBounds.height],
        [playerBounds.x + playerBounds.width, playerBounds.y + playerBounds.height]
    ].some(([pointX, pointY]) => isPointInPolygon(pointX, pointY, goryokakuStar))) {
        return false;
    }

    return true;
}

function rectanglesOverlap(first, second) {

    return (
        first.x < second.x + second.width &&
        first.x + first.width > second.x &&
        first.y < second.y + second.height &&
        first.y + first.height > second.y
    );
}

function getSceneObstacles() {

    if (currentScene === "indoor") {
        return indoorObstacles;
    }

    if (currentScene === "tokyo") {
        return outdoorObstacles.concat(rockObstacles);
    }

    if (currentScene === "ship") {
        return SHIP_OBSTACLES;
    }

    if (currentScene === "busan") {
        return BUSAN_HOUSES.map((house) => ({
            x: house.x,
            y: house.y,
            width: house.width,
            height: house.height
        })).concat([{ x: 464, y: 76, width: 112, height: 52 }]);
    }

    if (currentScene === "busan-home") {
        return [
            { x: 32, y: 28, width: 72, height: 52 },
            { x: 184, y: 108, width: 48, height: 36 },
            { x: 64, y: 128, width: 64, height: 48 }
        ];
    }

    if (currentScene === "goryokaku") {
        return [{ x: 178, y: 72, width: 28, height: 22 }];
    }

    if (currentScene === "kanazawa") {
        return [KANAZAWA_CASTLE];
    }

    if (currentScene === "kanazawa-castle") {
        return [
            { x: 136, y: 78, width: 48, height: 36 },
            { x: 40, y: 150, width: 24, height: 20 }
        ];
    }

    if (currentScene === "kenrokuen") {
        return [
            { x: 96, y: 80, width: 128, height: 56 },
            { x: 230, y: 116, width: 16, height: 26 },
            { x: 40, y: 88, width: 16, height: 30 }
        ];
    }
    if (currentScene === "nagasaki") {
        return [
            { x: 336, y: 112, width: 80, height: 64 },
            { x: 264, y: 176, width: 32, height: 32 },
            { x: 472, y: 48, width: 80, height: 48 }
        ];
    }

    if (currentScene === "sakata") {
        const obstacles = [...SAKATA_WAREHOUSES, ...sakataPagodaObstacles].concat(
            worldState.flags["sakata-pagoda-cleared"] || DEBUG_UNLOCK_GATES ? [] : [sakataBarricade]
        );
        if (worldState.flags["agent-k-sakata-key-found"]) {
            obstacles.push(
                { x: 80, y: 320, width: 64, height: 32 },
                { x: 80, y: 352, width: 24, height: 16 },
                { x: 120, y: 352, width: 24, height: 16 }
            );
        }
        return obstacles;
    }

    if (currentScene === "warehouse") {
        return warehouse.bales.map((bale) => ({
            x: bale.column * TILE_SIZE,
            y: bale.row * TILE_SIZE,
            width: TILE_SIZE,
            height: TILE_SIZE
        }));
    }

    if (currentScene === "yakuza-room") {
        return [
            { x: 136, y: 60, width: 48, height: 32 },
            { x: 104, y: 64, width: 16, height: 24 },
            { x: 200, y: 64, width: 16, height: 24 }
        ];
    }

    if (currentScene === "inari-hall") {
        return [{ x: 148, y: 62, width: 24, height: 24 }];
    }

    return [];
}

function updateCamera() {

    const scrolling = scrollingScenes[currentScene];

    if (!regionalMaps[currentScene] && !scrolling) {
        camera.x = 0;
        camera.y = 0;
        return;
    }

    const worldWidth = (scrolling ? scrolling.width : REGION_MAP_WIDTH) * TILE_SIZE;
    const worldHeight = (scrolling ? scrolling.height : REGION_MAP_HEIGHT) * TILE_SIZE;

    camera.x = Math.max(
        0,
        Math.min(
            player.x + player.width / 2 - GAME_WIDTH / 2,
            worldWidth - GAME_WIDTH
        )
    );
    camera.y = Math.max(
        0,
        Math.min(
            player.y + player.height / 2 - GAME_HEIGHT / 2,
            worldHeight - GAME_HEIGHT
        )
    );
}

// ========================================
// NPC INTERACTION
// ========================================
let activeInteraction = null;
let interactionDialogueIndex = 0;
let pickupAnimation = null;

function startJubeiEncounter() {

    if (activeInteraction || worldState.flags["returned-to-tokyo"]) {
        return false;
    }

    const encounter = jubeiEncounters.find((entry) =>
        entry.scene === currentScene &&
        worldState.flags[entry.id] !== true &&
        (!entry.requires || entry.requires.every((flag) => worldState.flags[flag] === true))
    );

    if (!encounter) {
        return false;
    }

    updateCamera();
    activeInteraction = {
        ...encounter,
        x: Math.max(camera.x + 12, Math.min(camera.x + GAME_WIDTH - 30, player.x + 36)),
        y: Math.max(camera.y + 8, Math.min(camera.y + 100, player.y - 32)),
        speaker: "Sakuma Jubei",
        setsFlag: encounter.id,
        jubeiEncounter: true
    };
    interactionDialogueIndex = 0;
    player.moving = false;
    interactPressed = false;
    return true;
}

function isInteractionAvailable(interaction) {

    if (interaction.scene && interaction.scene !== currentScene) {
        return false;
    }

    const debugUnlocked = DEBUG_UNLOCK_GATES && /door|gate/.test(interaction.id);
    const requirementsMet = debugUnlocked || !interaction.requires ||
        interaction.requires.every(
            (flag) => worldState.flags[flag] === true
        );
    const itemsMet = debugUnlocked || !interaction.requiresItems ||
        interaction.requiresItems.every(
            (item) => worldState.inventory.includes(item)
        );
    const itemExclusionsMet = !interaction.excludesItems ||
        interaction.excludesItems.every(
            (item) => !worldState.inventory.includes(item)
        );
    const exclusionsMet = !interaction.excludes || interaction.excludes.every(
        (flag) => worldState.flags[flag] !== true
    );

    const cabinDoorUnlocked = interaction.id === "hut-door" &&
        hasInventoryItem("hut-key");

    return (requirementsMet && itemsMet && itemExclusionsMet && exclusionsMet) ||
        cabinDoorUnlocked;
}

function getFocusedSluice() {

    const nearby = getNearbyInteraction();

    return nearby && nearby.id && nearby.id.startsWith("oirase-sluice-")
        ? Number(nearby.id.replace("oirase-sluice-", ""))
        : -1;
}

function toggleSluice(index) {

    if (worldState.flags["oirase-falls-open"]) {
        gorgeMessage = { text: "The gates are fixed fast.", timer: 90 };
        return;
    }

    [index - 1, index, index + 1].forEach((gate) => {
        if (gate >= 0 && gate < sluiceStates.length) {
            sluiceStates[gate] = !sluiceStates[gate];
        }
    });

    if (sluiceStates.every((open) => !open)) {
        worldState.flags["oirase-falls-open"] = true;
        gorgeMessage = { text: "The falls part! A way opens behind them.", timer: 150 };
    } else {
        const moved = [index - 1, index, index + 1]
            .filter((gate) => gate >= 0 && gate < sluiceStates.length)
            .map((gate) => gate + 1)
            .join(", ");

        gorgeMessage = { text: `Wheel ${index + 1} turned gates ${moved}.`, timer: 120 };
    }
}

function getActiveDigQuests() {

    return hakodateFishermen.filter((fisherman) =>
        fisherman.dig &&
        worldState.flags[`hakodate-${fisherman.key}-quest`] &&
        !worldState.flags[`hakodate-${fisherman.key}-found`]
    );
}

function getDigTarget() {

    const offset = {
        left: [-1, 0],
        right: [1, 0],
        up: [0, -1],
        down: [0, 1]
    }[player.direction];
    const column = Math.floor((player.x + 12 + offset[0] * 14) / TILE_SIZE);
    const row = Math.floor((player.y + 18 + offset[1] * 14) / TILE_SIZE);
    const activeMap = currentScene === "kenrokuen" ? indoorMap
        : currentScene === "tokyo" ? map : regionalMaps[currentScene];

    if (!activeMap?.[row] || ![0, 2].includes(activeMap[row][column])) {
        return null;
    }

    if (currentScene === "kenrokuen" &&
        ((column * TILE_SIZE + 8 - 160) / 70) ** 2 +
        ((row * TILE_SIZE + 8 - 108) / 32) ** 2 <= 1) {
        return null;
    }

    if (
        currentScene === "hakodate" &&
        isPointInPolygon(column * TILE_SIZE + 8, row * TILE_SIZE + 8, goryokakuStar)
    ) {
        return null;
    }

    return { column, row };
}

function getDigTileKey(target) {

    return currentScene === "hakodate"
        ? `${target.column},${target.row}`
        : `${currentScene}:${target.column},${target.row}`;
}

function getDigSpot() {

    if (!hasInventoryItem("shovel")) {
        return undefined;
    }

    return getDigTarget() ? { ...digSpot, scene: currentScene } : undefined;
}

function digAtTarget() {

    const target = getDigTarget();

    if (!target) {
        return;
    }

    dugTiles.add(getDigTileKey(target));

    if (
        currentScene === "kenrokuen" &&
        target.column === 3 &&
        target.row === 4 &&
        !worldState.flags["agent-k-garden-note-found"]
    ) {
        activeInteraction = {
            id: "agent-k-garden-note",
            speaker: "Agent K's letter",
            dialogue: [
                "You may be wondering why I'm leaving a message for someone exploring Taro's world. Fair question.",
                "The truth is that I need someone outside the Order. Someone who hasn't spent years being told what to think. Victoria believes you're the right person.",
                "I wasn't so sure at first. But you found this without even knowing what you were looking for.",
                "That takes a particular kind of curiosity. I've included evidence here. Read it carefully.",
                "It concerns the connection between Taro and the Order, and it may help explain why the historical records were changed.",
                "I wish I could be there to explain everything. But for now, I have to remain invisible. Keep going. — K"
            ],
            setsFlag: "agent-k-garden-note-found",
            scene: "kenrokuen"
        };
        interactionDialogueIndex = 0;
        return;
    }

    const quests = currentScene === "hakodate" ? getActiveDigQuests() : [];
    const buried = quests.find((fisherman) =>
        fisherman.dig.column === target.column && fisherman.dig.row === target.row
    );
    let dialogue = ["Nothing but dirt."];
    let items = null;
    let setsFlag = null;

    if (buried) {
        dialogue = [buried.foundText];
        items = [buried.found];
        setsFlag = `hakodate-${buried.key}-found`;
    } else if (quests.some((fisherman) =>
        Math.max(
            Math.abs(fisherman.dig.column - target.column),
            Math.abs(fisherman.dig.row - target.row)
        ) <= 2
    )) {
        dialogue = ["The soil here is loose. Something is buried nearby."];
    }

    activeInteraction = {
        id: "dig-result",
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        speaker: "Taro",
        dialogue,
        items,
        setsFlag,
        scene: currentScene
    };
    interactionDialogueIndex = 0;
}

function runInteractionAction(action) {

    activeInteraction = null;
    interactionDialogueIndex = 0;

    if (action === "dig") {
        digAtTarget();
        return;
    }

    if (action === "start-shrine-run") {
        startShrineRun();
        return;
    }

    if (action === "start-inari-boss") {
        startBossFight("inariDaimyo");
        return;
    }

    if (action === "start-yakuza-boss") {
        startBossFight("yakuzaBoss");
        return;
    }

    if (action === "start-kanazawa-daimyo") {
        startBossFight("kanazawaDaimyo");
        return;
    }

    if (action === "start-former-comrade-boss") {
        startBossFight("formerComrade");
        return;
    }

    if (action === "start-final-restraint") {
        startFinalRestraint();
        return;
    }

    if (action === "enter-kanazawa-castle") {
        currentScene = "kanazawa-castle";
        player.x = 148;
        player.y = 176;
        player.direction = "up";
        return;
    }

    if (action === "leave-kanazawa-castle") {
        currentScene = "kanazawa";
        player.x = 308;
        player.y = 148;
        player.direction = "down";
        return;
    }

    if (action === "start-tea") {
        startTea();
        return;
    }
    if (action && action.startsWith("start-nagasaki-")) {
        startNagasakiActivity(action.replace("start-nagasaki-", ""));
        return;
    }

    if (action === "start-sakurajima-run") {
        startSakurajimaRun();
        return;
    }

    if (action === "start-agent-k-dragon-dance") {
        startDragonDance(true);
        return;
    }

    if (action.startsWith("agent-k-sakata-door-")) {
        advanceAgentKSakataSequence(Number(action.slice("agent-k-sakata-door-".length)));
        return;
    }

    if (action === "enter-agent-k-hideout") {
        agentKRoomReturnScene = currentScene;
        worldState.flags["agent-k-hideout-entered"] = true;
        if (currentScene === "oirase-gorge") {
            worldState.flags["agent-k-gorge-meeting-active"] = true;
        }
        currentScene = "agent-k-hideout";
        player.x = 144;
        player.y = 176;
        player.direction = "up";
        return;
    }

    if (action === "leave-agent-k-hideout") {
        currentScene = agentKRoomReturnScene || "goryokaku";
        agentKRoomReturnScene = null;
        player.x = currentScene === "oirase-gorge" ? 88 : LABYRINTH_START.x;
        player.y = currentScene === "oirase-gorge" ? 64 : LABYRINTH_START.y;
        player.direction = "down";
        return;
    }

    if (action === "leave-agent-k-mine") {
        currentScene = "kagoshima";
        player.x = 448;
        player.y = 144;
        player.direction = "down";
        return;
    }

    if (action === "trade-kenrokuen-lotus") {
        removeInventoryItem("kenrokuen-lotus");

        if (!worldState.inventory.includes("shogun-armor")) {
            worldState.inventory.push("shogun-armor");
            applyPlayerProgressionForItem("shogun-armor");
            pickupAnimation = { item: "shogun-armor", timer: 60 };
        }

        return;
    }

    if (action === "enter-kenrokuen") {
        currentScene = "kenrokuen";
        player.x = 148;
        player.y = 176;
        player.direction = "up";
        return;
    }

    if (action === "leave-kenrokuen") {
        currentScene = "kanazawa-castle";
        player.x = 256;
        player.y = 110;
        player.direction = "left";
        return;
    }

    if (action === "start-pagoda") {
        startPagoda();
        return;
    }

    if (action === "enter-warehouse") {
        currentScene = "warehouse";
        player.x = WAREHOUSE_START.x;
        player.y = WAREHOUSE_START.y;
        player.direction = WAREHOUSE_START.direction;
        return;
    }

    if (action === "leave-warehouse") {
        currentScene = "sakata";
        player.x = 500;
        player.y = 108;
        player.direction = "down";
        return;
    }

    if (action === "reset-warehouse") {
        resetWarehousePieces();
        warehouseMessage = { text: "The bales are back where they started.", timer: 90 };
        return;
    }

    if (action === "enter-yakuza-room") {
        currentScene = "yakuza-room";
        player.x = 148;
        player.y = 160;
        player.direction = "up";
        return;
    }

    if (action === "leave-yakuza-room") {
        currentScene = "warehouse";
        player.x = 148;
        player.y = 40;
        player.direction = "down";
        return;
    }

    if (action === "enter-gorge") {
        currentScene = "oirase-gorge";
        player.x = GORGE_START.x;
        player.y = GORGE_START.y;
        player.direction = GORGE_START.direction;
        return;
    }

    if (action === "leave-gorge") {
        currentScene = "aomori";
        player.x = 70;
        player.y = 140;
        player.direction = "down";
        return;
    }

    if (action && action.startsWith("toggle-sluice-")) {
        toggleSluice(Number(action.replace("toggle-sluice-", "")));
        return;
    }

    if (action === "leave-inari-hall") {
        currentScene = "aomori";
        player.x = 452;
        player.y = 150;
        player.direction = "down";
        return;
    }

    if (action === "start-fishing") {
        startFishing();
        return;
    }

    if (action === "start-test-boss") {
        startBossFight("testSwordsman");
        return;
    }

    if (action === "start-daimyo-boss") {
        startBossFight("daimyo");
        return;
    }

    if (action === "enter-goryokaku") {
        currentScene = "goryokaku";
        player.x = LABYRINTH_START.x;
        player.y = LABYRINTH_START.y;
        player.direction = LABYRINTH_START.direction;
        return;
    }

    if (action === "leave-goryokaku") {
        currentScene = "hakodate";
        player.x = GORYOKAKU_EXIT_ARRIVAL.x;
        player.y = GORYOKAKU_EXIT_ARRIVAL.y;
        player.direction = GORYOKAKU_EXIT_ARRIVAL.direction;
        agentKMazeWrongTurns = 0;
        labyrinthWrongTurnInside = false;
        return;
    }

    if (action === "enter-hut") {
        currentScene = "indoor";
        player.x = 148;
        player.y = 160;
        player.direction = "down";
    }

    if (action === "leave-hut") {
        currentScene = "tokyo";
        player.x = 84;
        player.y = 188;
        player.direction = "up";
    }

    if (action === "enter-tokyo") {
        currentScene = "tokyo";
        player.x = TOKYO_ARRIVAL.x;
        player.y = TOKYO_ARRIVAL.y;
        player.direction = TOKYO_ARRIVAL.direction;
        return;
    }

    if (action === "return-to-tokyo-story") {
        worldState.flags["returned-to-tokyo"] = true;
        currentScene = "tokyo";
        player.x = TOKYO_WEST_ARRIVAL.x;
        player.y = TOKYO_WEST_ARRIVAL.y;
        player.direction = TOKYO_WEST_ARRIVAL.direction;
        updateCamera();
        return;
    }

    if (action === "board-busan-crossing") {
        currentScene = "ship";
        player.x = SHIP_START.x;
        player.y = SHIP_START.y;
        player.direction = SHIP_START.direction;
        updateCamera();
        return;
    }

    if (action === "land-in-busan") {
        currentScene = "busan";
        player.x = REGION_ENTRY.x;
        player.y = REGION_ENTRY.y;
        player.direction = REGION_ENTRY.direction;
        updateCamera();
        return;
    }

    if (action === "enter-busan-home") {
        currentScene = "busan-home";
        player.x = 148;
        player.y = 160;
        player.direction = "up";
        updateCamera();
        return;
    }

    if (action === "leave-busan-home") {
        currentScene = "busan";
        player.x = 128;
        player.y = 112;
        player.direction = "down";
        updateCamera();
        return;
    }

    if (action === "start-dragon-dance") {
        startDragonDance();
        return;
    }

    if (action && action.startsWith("advance-to-")) {
        currentScene = action.replace("advance-to-", "");
        player.x = REGION_ENTRY.x;
        player.y = REGION_ENTRY.y;
        player.direction = REGION_ENTRY.direction;
        return;
    }

    if (action && action.startsWith("retreat-to-")) {
        currentScene = action.replace("retreat-to-", "");
        player.x = REGION_RETURN_ARRIVAL.x;
        player.y = REGION_RETURN_ARRIVAL.y;
        player.direction = REGION_RETURN_ARRIVAL.direction;
        return;
    }
}

function getNearbyInteraction() {

    if (activeInteraction) {
        return activeInteraction;
    }

    const playerCenterX = player.x + player.width / 2;
    const playerCenterY = player.y + player.height / 2;

    if (
        currentScene === "tokyo" &&
        worldState.flags["final-duel-won"] &&
        !worldState.flags["agent-k-final-met"] &&
        Math.hypot(playerCenterX - (npc.x + npc.width / 2), playerCenterY - (npc.y + npc.height / 2)) < 30
    ) {
        return createAgentKFinalInteraction();
    }

    if (
        currentScene === "goryokaku" &&
        agentKMazeWrongTurns >= 4 &&
        Math.hypot(playerCenterX - 184, playerCenterY - (LABYRINTH_START.y + 4)) < 30
    ) {
        return {
            id: "agent-k-maze-entry",
            x: 168,
            y: LABYRINTH_START.y - 8,
            width: 32,
            height: 24,
            prompt: "Inspect",
            speaker: "Stone wall",
            dialogue: ["A section of the wall shifts inward, revealing a narrow stair."],
            action: "enter-agent-k-hideout",
            scene: "goryokaku"
        };
    }

    if (
        currentScene === "oirase-gorge" &&
        worldState.flags["oirase-armor-found"] &&
        !worldState.flags["agent-k-gorge-meeting"] &&
        playerCenterX >= 80 && playerCenterX <= 112 &&
        playerCenterY <= 52 && player.direction === "up"
    ) {
        return {
            id: "agent-k-gorge-passage",
            x: 88,
            y: 32,
            width: 32,
            height: 24,
            prompt: "Inspect",
            speaker: "Stone wall",
            dialogue: ["A seam behind the chest gives way. A narrow passage opens in the rock."],
            action: "enter-agent-k-hideout",
            scene: "oirase-gorge"
        };
    }

    let nearest;
    let nearestDistance = 30;

    interactables.forEach((interaction) => {

        if (!isInteractionVisible(interaction)) {
            return;
        }

        const interactionCenterX =
            interaction.x + interaction.width / 2;
        const interactionCenterY =
            interaction.y + interaction.height / 2;

        const distance = Math.sqrt(
            (playerCenterX - interactionCenterX) ** 2 +
            (playerCenterY - interactionCenterY) ** 2
        );

        if (distance < nearestDistance) {
            nearest = interaction;
            nearestDistance = distance;
        }
    });

    return nearest;
}

function isInteractionVisible(interaction) {

    if (interaction.scene && interaction.scene !== currentScene) {
        return false;
    }

    if (interaction.excludes && interaction.excludes.some(
        (flag) => worldState.flags[flag] === true
    )) {
        return false;
    }

    return isInteractionAvailable(interaction) ||
        Boolean(interaction.blockedDialogue);
}

// ========================================
// INTERACTION PROMPT
// ========================================

function drawInteractionPrompt() {

    if (activeInteraction) {
        return;
    }

    const interaction = getNearbyInteraction();

    if (!interaction) {
        return;
    }

    const promptWidth = interaction.prompt === "Examine" ? 120 : 110;
    const promptX = (GAME_WIDTH - promptWidth) / 2;
    const promptText = interaction.prompt === "Locked" &&
        isInteractionAvailable(interaction)
        ? "Open"
        : interaction.prompt;

    ctx.fillStyle = "#171717";
    ctx.fillRect(promptX, 140, promptWidth, 20);

    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 1;
    ctx.strokeRect(promptX, 140, promptWidth, 20);

    ctx.fillStyle = "#ffffff";
    ctx.font = "9px Arial";
    ctx.fillText(
        `[ SPACE ] ${promptText}`,
        promptX + 15,
        153
    );
}

// ========================================
// DIALOGUE
// ========================================

function wrapTextLines(text, maxWidth) {

    const words = text.split(" ");

    let line = "";
    let lines = [];

    for (let i = 0; i < words.length; i++) {

        const testLine =
            line + words[i] + " ";

        if (
            ctx.measureText(testLine).width >
            maxWidth
        ) {

            lines.push(line);
            line = words[i] + " ";

        } else {

            line = testLine;
        }
    }

    lines.push(line);

    return lines;
}

function drawDialogue() {

    if (!activeInteraction) {
        return;
    }

    const speaker = activeInteraction.dialogueSpeakers?.[interactionDialogueIndex] ||
        activeInteraction.speaker;
    const text = activeInteraction.dialogue[interactionDialogueIndex];
    const shipDialogue = currentScene === "ship";
    ctx.font = shipDialogue ? "10px Arial" : "11px Arial";
    const lines = wrapTextLines(text, 270);
    const textOffset = shipDialogue ? 32 : 35;
    const lineHeight = shipDialogue ? 11 : 13;
    const boxBottom = shipDialogue ? 227 : 225;
    const boxHeight = Math.max(
        shipDialogue ? 82 : 70,
        textOffset + (lines.length - 1) * lineHeight + 18
    );
    const boxY = boxBottom - boxHeight;


    // ------------------------------------
    // Dialogue box
    // ------------------------------------

    ctx.fillStyle = "#171717";

    ctx.fillRect(
        12,
        boxY,
        296,
        boxHeight
    );

    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 2;

    ctx.strokeRect(
        12,
        boxY,
        296,
        boxHeight
    );


    // ------------------------------------
    // Speaker name
    // ------------------------------------

    ctx.font = shipDialogue ? "bold 10px Arial" : "bold 11px Arial";
    ctx.fillStyle = "#d6b56c";

    ctx.fillText(
        speaker,
        22,
        boxY + 16
    );


    // ------------------------------------
    // Dialogue text
    // ------------------------------------

    ctx.font = shipDialogue ? "10px Arial" : "11px Arial";
    ctx.fillStyle = "#ffffff";

    let y = boxY + textOffset;

    for (let i = 0; i < lines.length; i++) {

        ctx.fillText(
            lines[i],
            22,
            y
        );

        y += lineHeight;
    }


    // ------------------------------------
    // Continue prompt
    // ------------------------------------

    ctx.font = "9px Arial";
    ctx.fillStyle = "#aaaaaa";

    ctx.fillText(
        "SPACE to continue",
        22,
        boxBottom - 8
    );
}
// ========================================
// UPDATE GAME
// ========================================

function update() {

    const modeHandler = gameModeHandlers[gameMode];

    if (modeHandler) {
        interactPressed = false;
        modeHandler.update();
        return;
    }

    if (journalOpen) {
        player.moving = false;
        interactPressed = false;
        return;
    }

    if (gorgeMessage && gorgeMessage.timer > 0) {
        gorgeMessage.timer--;
    }

    if (warehouseMessage && warehouseMessage.timer > 0) {
        warehouseMessage.timer--;
    }

    if (guardCatch) {
        guardCatch.timer--;
        player.moving = false;
        interactPressed = false;

        if (guardCatch.timer <= 0) {
            const caughtBy = guardCatch.kind;

            guardCatch = null;

            if (caughtBy === "thug") {
                resetWarehousePieces();
                player.x = WAREHOUSE_START.x;
                player.y = WAREHOUSE_START.y;
                player.direction = WAREHOUSE_START.direction;
            } else {
                player.x = LABYRINTH_START.x;
                player.y = LABYRINTH_START.y;
                player.direction = LABYRINTH_START.direction;
                labyrinthWrongTurnInside = false;
            }

            updateCamera();
        }

        return;
    }

    if (inventoryOpen) {
        player.moving = false;
        interactPressed = false;
        return;
    }

    if (pickupAnimation) {
        pickupAnimation.timer--;

        if (pickupAnimation.timer <= 0) {
            pickupAnimation = null;
        }

        player.moving = false;
        interactPressed = false;
        return;
    }

    if (startJubeiEncounter()) {
        return;
    }

    let moveX = 0;
    let moveY = 0;


    // ------------------------------------
    // Keyboard
    // ------------------------------------

    if (!activeInteraction?.jubeiEncounter && (keys["arrowleft"] || keys["a"])) {
        moveX -= 1;
    }

    if (!activeInteraction?.jubeiEncounter && (keys["arrowright"] || keys["d"])) {
        moveX += 1;
    }

    if (!activeInteraction?.jubeiEncounter && (keys["arrowup"] || keys["w"])) {
        moveY -= 1;
    }

    if (!activeInteraction?.jubeiEncounter && (keys["arrowdown"] || keys["s"])) {
        moveY += 1;
    }


    // ------------------------------------
    // Joystick
    // ------------------------------------

    if (joystickActive && !activeInteraction?.jubeiEncounter) {

        moveX = joystickX;
        moveY = joystickY;
    }


    // ------------------------------------
    // Is Taro moving?
    // ------------------------------------

    player.moving =
        moveX !== 0 ||
        moveY !== 0;


    // ------------------------------------
    // Facing direction
    // ------------------------------------

    if (player.moving) {

        if (Math.abs(moveX) > Math.abs(moveY)) {

            if (moveX < 0) {
                player.direction = "left";
            } else {
                player.direction = "right";
            }

        } else {

            if (moveY < 0) {
                player.direction = "up";
            } else {
                player.direction = "down";
            }
        }
    }


    // ------------------------------------
    // Normalize diagonal movement
    // ------------------------------------

    if (moveX !== 0 && moveY !== 0) {

        moveX *= 0.7071;
        moveY *= 0.7071;
    }


    // ------------------------------------
    // Horizontal movement
    // ------------------------------------

    const startX = player.x;
    const startY = player.y;

    const newX =
        player.x + moveX * player.speed;

    if (canMoveTo(newX, player.y)) {

        player.x = newX;
    }


    // ------------------------------------
    // Vertical movement
    // ------------------------------------

    const newY =
        player.y + moveY * player.speed;

    if (canMoveTo(player.x, newY)) {

        player.y = newY;
    }

    updateLabyrinthWrongTurn();

    if (
        currentScene === "goryokaku" &&
        labyrinthGuardZones.some((zone) => rectanglesOverlap(
            {
                x: player.x + 5,
                y: player.y + 12,
                width: 14,
                height: 11
            },
            zone
        ))
    ) {
        guardCatch = { timer: 120 };
    }

    if (currentScene === "warehouse") {
        updateWarehouse(startX, startY, moveX, moveY);
    }


        // ------------------------------------
    // Walking animation
    // ------------------------------------

    if (player.moving) {

        player.animationTimer++;

        if (player.animationTimer >= 8) {

            player.animationTimer = 0;

            player.animationFrame++;

            if (player.animationFrame > 2) {
                player.animationFrame = 0;
            }
        }

    } else {

        player.animationTimer = 0;
        player.animationFrame = 0;
    }


// ------------------------------------
// Interaction
// ------------------------------------

if (interactPressed) {

    if (activeInteraction) {

        interactionDialogueIndex++;

        if (
            interactionDialogueIndex >=
            activeInteraction.dialogue.length
        ) {

            if (activeInteraction.setsFlag) {
                worldState.flags[activeInteraction.setsFlag] = true;
            }

            if (activeInteraction.setsFlags) {
                activeInteraction.setsFlags.forEach((flag) => {
                    worldState.flags[flag] = true;
                });
            }

            if (activeInteraction.consumeItems) {
                activeInteraction.consumeItems.forEach(removeInventoryItem);
            }

            if (activeInteraction.items) {
                activeInteraction.items.forEach((item) => {
                    if (!worldState.inventory.includes(item)) {
                        worldState.inventory.push(item);
                        applyPlayerProgressionForItem(item);
                        pickupAnimation = {
                            item,
                            timer: 60
                        };
                    }
                });
            }

            const finishedInteractionId = activeInteraction.id;

            if (activeInteraction.action) {
                runInteractionAction(activeInteraction.action);
            }

            if (finishedInteractionId === "ribbon-tree") {
                activeInteraction = null;
                interactionDialogueIndex = 0;
                return;
            }

            activeInteraction = null;
            interactionDialogueIndex = 0;
        }

    } else {

        const interaction = getNearbyInteraction();

        if (interaction && interaction.instant) {
            runInteractionAction(interaction.action);
        } else if (interaction) {
            activeInteraction = isInteractionAvailable(interaction)
                ? interaction
                : {
                    ...interaction,
                    dialogue: interaction.blockedDialogue,
                    action: null,
                    setsFlag: null,
                    consumeItems: null,
                    items: null
                };
            interactionDialogueIndex = 0;
        } else if (equippedTool && hasInventoryItem(equippedTool)) {
            if (equippedTool === "shovel" && getDigSpot()) {
                digAtTarget();
            } else if (equippedTool === "fishing-rod" && getFishingSpot()) {
                startFishing();
            } else {
                activeInteraction = {
                    id: "tool-unusable",
                    speaker: "Taro",
                    dialogue: [equippedTool === "shovel" ? "I need soil to dig." : "I need to be near water to fish."]
                };
                interactionDialogueIndex = 0;
            }
        }
    }

    interactPressed = false;
}

updateAgentKNagasakiWait();
updateCamera();
}

function draw() {

    const modeHandler = gameModeHandlers[gameMode];

    if (modeHandler && modeHandler.draw) {
        modeHandler.draw();
        return;
    }

    if (currentScene === "tokyo") {
        drawMap();
        drawDugTiles();
        drawNPC();
        drawSpecialTree();
        drawHut();
        drawGates();
        drawBossEntrance();
        if (worldState.flags["returned-to-tokyo"]) {
            drawFormerComrade();
        }
        drawTaro();
    } else if (currentScene === "ship") {
        ctx.save();
        ctx.translate(-camera.x, -camera.y);
        drawShipScene();
        drawTaro();
        ctx.restore();
    } else if (currentScene === "busan-home") {
        drawBusanHome();
        drawTaro();
    } else if (currentScene === "indoor") {
        drawIndoorScene();
        drawTaro();
    } else if (currentScene === "agent-k-hideout") {
        drawAgentKHideout(false);
        drawTaro();
        if (
            activeInteraction?.agentKAppearance ||
            (activeInteraction?.agentKReveal && interactionDialogueIndex >= 1)
        ) {
                    drawAgentK(activeInteraction.x, activeInteraction.y);
                }
    } else if (currentScene === "agent-k-mine") {
        drawAgentKHideout(true);
        drawTaro();
    } else if (currentScene === "kanazawa-castle") {
        drawKanazawaTeaRoom();
        drawTaro();
    } else if (currentScene === "kenrokuen") {
        drawKenrokuen();
        drawTaro();
    } else if (currentScene === "warehouse") {
        drawWarehouse();
        drawTaro();
        drawWarehouseHud();
    } else if (currentScene === "yakuza-room") {
        drawYakuzaRoom();
        drawTaro();
    } else if (currentScene === "oirase-gorge") {
        ctx.save();
        ctx.translate(-camera.x, -camera.y);
        drawGorge();
        drawTaro();
        ctx.restore();
        drawGorgeHud();
    } else if (currentScene === "inari-hall") {
        drawInariHall();
        drawLadyDaimyo();
        drawTaro();
    } else if (currentScene === "goryokaku") {
        ctx.save();
        ctx.translate(-camera.x, -camera.y);
        drawLabyrinth();
        drawTaro();
        ctx.restore();
        drawLabyrinthDarkness();
    } else {
        ctx.save();
        ctx.translate(-camera.x, -camera.y);
        drawRegionScene();
        if (activeInteraction?.jubeiEncounter) {
            drawFormerComrade(activeInteraction.x, activeInteraction.y);
        }
        drawTaro();
        if (
            activeInteraction?.agentKAppearance ||
            (activeInteraction?.agentKReveal && interactionDialogueIndex >= 1)
        ) {
            drawAgentK(activeInteraction.x, activeInteraction.y);
        }
        ctx.restore();
    }

    drawGuardCatch();

    if (gameMode === "fishing") {
        drawFishing();
        return;
    }

    drawPickupAnimation();
    drawInventory();

    if (journalOpen) {
        drawJournal();
        return;
    }

    if (inventoryOpen) {
        return;
    }

    drawInteractionPrompt();
    drawDialogue();
}


// ========================================
// GAME LOOP
// ========================================

// ========================================
// ACCOUNTS AND SAVES
// Supabase owns authentication and cloud saves; localStorage is an offline cache.
// ========================================

const SUPABASE_URL = "https://nlmzhunatkxspgdymhfr.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_aRgrcWpEhVRdq5fDC5Kn6Q_A05Gc0vc";
const CLOUD_SAVE_CACHE_PREFIX = "ronin:cloud-save:";
const LAST_EMAIL_KEY = "ronin:lastEmail";
const REMEMBERED_USER_KEY = "ronin:lastUser";
const CLOUD_TIMEOUT_MS = 8000;
const SAVE_VERSION = 1;
// Captured before the Supabase client strips the auth tokens from the URL.
let passwordRecoveryPending = /(^|[#&?])type=recovery\b/.test(window.location.hash + window.location.search);
const supabaseClient = window.supabase?.createClient
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
        }
    })
    : null;

const NEW_GAME_START = { scene: "tokyo", x: 148, y: 108, direction: "down" };
const NEW_PLAYER_STATS = { level: 1, weaponLevel: 0, armorLevel: 0, maxHealth: 8, health: 8 };
const INITIAL_SLUICE_STATES = [true, false, false, false, true, true];
const KNOWN_SCENES = new Set([
    ...Object.keys(regionalMaps),
    ...Object.keys(scrollingScenes),
    "tokyo",
    "indoor",
    "inari-hall",
    "yakuza-room",
    "kanazawa-castle",
    "kenrokuen"
]);

const loginScreen = document.getElementById("loginScreen");
const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const loginMessage = document.getElementById("loginMessage");
const createButton = document.getElementById("createButton");
const slotScreen = document.getElementById("slotScreen");
const slotList = document.getElementById("slotList");
const slotMessage = document.getElementById("slotMessage");
const slotAccount = document.getElementById("slotAccount");
const pauseMenu = document.getElementById("pauseMenu");
const menuButton = document.getElementById("menuButton");
const objectivesScreen = document.getElementById("objectivesScreen");
const currentObjective = document.getElementById("currentObjective");
const completedObjectives = document.getElementById("completedObjectives");
const noCompletedObjectives = document.getElementById("noCompletedObjectives");
let objectivesReturnToMenu = false;

let currentUser = null;
let currentSlot = 1;
let playSeconds = 0;
let newGamePlus = 0;
let loginBusy = false;
let startingUserId = null;
let cloudSaveTimer = null;
let cloudSaveInFlight = false;
let cloudSaveDirty = false;
let cloudSaveFailures = 0;
const SLOT_COUNT = 3;

let startingSlot = false;

let slotBusy = false;

const offlineButton = document.getElementById("offlineButton");

// Uses the saves already on this device; they sync once the connection and login are back.
offlineButton.addEventListener("click", () => {

    const remembered = readRememberedUser();

    if (remembered) {
        startGameForUser({ id: remembered.id, email: remembered.email });
    }
});

loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitLogin(false);
});

createButton.addEventListener("click", () => submitLogin(true));

document.getElementById("slotLogout").addEventListener("click", () => logOut());
document.getElementById("slotDeleteAccount").addEventListener("click", () => deleteAccount());

const forgotButton = document.getElementById("forgotButton");
const recoveryForm = document.getElementById("recoveryForm");
const newPassword = document.getElementById("newPassword");
const recoveryMessage = document.getElementById("recoveryMessage");

forgotButton.addEventListener("click", async () => {

    if (loginBusy) {
        return;
    }

    if (!supabaseClient) {
        setLoginMessage("Supabase client did not load. Check your connection and reload.");
        return;
    }

    const email = loginEmail.value.trim().toLowerCase();

    if (!email || !loginEmail.checkValidity()) {
        setLoginMessage("Enter your email address above, then click Forgot password.");
        return;
    }

    loginBusy = true;
    setLoginMessage("");

    try {
        const options = /^https?:$/.test(window.location.protocol)
            ? { redirectTo: window.location.origin + window.location.pathname }
            : undefined;
        const { error } = await supabaseClient.auth.resetPasswordForEmail(email, options);
        setLoginMessage(error
            ? error.message
            : "If that email has an account, a reset link is on its way.");
    } catch (error) {
        console.error(error);
        setLoginMessage(`Could not send reset email: ${error && error.message ? error.message : "unknown error"}`);
    } finally {
        loginBusy = false;
    }
});

recoveryForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (newPassword.value.length < 8) {
        recoveryMessage.textContent = "Passwords need at least 8 characters.";
        return;
    }

    try {
        const { data, error } = await supabaseClient.auth.updateUser({ password: newPassword.value });

        if (error) {
            recoveryMessage.textContent = error.message;
            return;
        }

        hideRecoveryForm();

        if (data && data.user) {
            await startGameForUser(data.user);
        }
    } catch (error) {
        console.error(error);
        recoveryMessage.textContent = `Could not update password: ${error && error.message ? error.message : "unknown error"}`;
    }
});

if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange((event) => {
        if (event === "PASSWORD_RECOVERY") {
            showRecoveryForm();
        }
    });
}

if (passwordRecoveryPending) {
    showRecoveryForm();
}

try {
    loginEmail.value = localStorage.getItem(LAST_EMAIL_KEY) || "";
} catch (error) {
    loginEmail.value = "";
}

updateOfflineButton();
restoreCloudSession();

window.addEventListener("online", async () => {
    if (!currentUser || !cloudSaveDirty) {
        return;
    }

    cloudSaveFailures = 0;

    if (cloudSaveTimer !== null) {
        clearTimeout(cloudSaveTimer);
        cloudSaveTimer = null;
    }

    flushCloudSave();
});


// ========================================
// TOUCH CONTROLS AND PAUSE MENU
// ========================================

function openPauseMenu() {

    if (!gameStarted) {
        return;
    }

    gamePaused = true;
    pauseMenu.hidden = false;
    syncJoystickKeys(true);
    releaseAllKeys();
}

function openObjectives() {

    if (!gameStarted) {
        return;
    }

    objectivesReturnToMenu = !pauseMenu.hidden;
    gamePaused = true;
    pauseMenu.hidden = true;
    syncJoystickKeys(true);
    releaseAllKeys();
    currentObjective.textContent = getCurrentObjective();
    const completed = getCompletedObjectives();
    completedObjectives.textContent = "";
    completed.forEach((text) => {
        const item = document.createElement("li");
        item.textContent = text;
        completedObjectives.appendChild(item);
    });
    noCompletedObjectives.hidden = completed.length > 0;
    objectivesScreen.hidden = false;
    document.getElementById("closeObjectives").focus();
}

function closeObjectives() {

    objectivesScreen.hidden = true;
    if (objectivesReturnToMenu) {
        pauseMenu.hidden = false;
        pauseMenu.querySelector('[data-menu="objectives"]').focus();
    } else {
        gamePaused = false;
    }
}

document.getElementById("closeObjectives").addEventListener("click", closeObjectives);

function closePauseMenu() {

    gamePaused = false;
    pauseMenu.hidden = true;
}

menuButton.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    openPauseMenu();
});

pauseMenu.querySelectorAll("[data-menu]").forEach((button) => {
    button.addEventListener("click", () => {
        const choice = button.dataset.menu;

        if (choice === "logout") {
            logOut();
            return;
        }

        if (choice === "slots") {
            openSlotScreen();
            return;
        }

        if (choice === "settings") {
            RoninSettings.openSettings();
            return;
        }

        if (choice === "help") {
            RoninSettings.openHelp();
            return;
        }

        if (choice === "objectives") {
            openObjectives();
            return;
        }

        closePauseMenu();

        if (choice === "inventory") {
            handleKeyPress("i");
        } else if (choice === "journal") {
            handleKeyPress("j");
        } else if (choice === "back") {
            handleKeyPress("escape");
        }
    });
});

document.querySelectorAll("[data-touch-key]").forEach((button) => {
    const key = button.dataset.touchKey;

    button.addEventListener("pointerdown", (event) => {
        event.preventDefault();

        if (gameStarted && !gamePaused) {
            pressKey(key);
        }
    });

    ["pointerup", "pointercancel", "pointerleave"].forEach((type) => {
        button.addEventListener(type, () => releaseKey(key));
    });
});

danceControls.querySelectorAll("[data-dance-direction]").forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
        event.preventDefault();

        if (gameStarted && !gamePaused && gameMode === "dragon-dance") {
            danceInput = button.dataset.danceDirection;
        }
    });
});

function getCanvasPoint(event) {

    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) / rect.width * GAME_WIDTH,
        y: (event.clientY - rect.top) / rect.height * GAME_HEIGHT
    };
}

canvas.addEventListener("pointerdown", (event) => {

    if (!gameStarted || gamePaused || !inventoryOpen || gameMode !== "explore") {
        return;
    }

    const { x, y } = getCanvasPoint(event);

    if (y >= 54 && y <= 70) {
        const tab = Math.floor((x - 34) / 62);

        if (tab >= 0 && tab < INVENTORY_TABS.length && (x - 34) % 62 < 58) {
            inventoryTab = tab;
            inventoryScroll = 0;
            inventorySelection = 0;
        }
    } else if (x > 270 && y >= 78 && y <= 190) {
        inventoryScroll = Math.max(0, inventoryScroll + (y < 134 ? -1 : 1));
    } else if (x >= 34 && x <= 270 && y >= 78 && y < 190 && inventoryTab === 3) {
        const items = worldState.inventory.filter((item) => getInventoryCategory(item) === inventoryTab);
        const index = inventoryScroll + Math.floor((y - 78) / 16);
        if (index < items.length) {
            inventorySelection = index;
            toggleEquippedTool(items[index]);
        }
    }

    event.preventDefault();
});

canvas.addEventListener("pointerdown", (event) => {

    if (!gameStarted || gamePaused || !journalOpen) {
        return;
    }

    const { x, y } = getCanvasPoint(event);
    const land = JOURNAL_LANDS[journalLandIndex];
    const entries = getJournalEntriesForLand(land.id);

    if (y < 36 && x < 145) {
        journalLandIndex = (journalLandIndex + JOURNAL_LANDS.length - 1) % JOURNAL_LANDS.length;
        journalEntryIndex = 0;
    } else if (y < 36 && x > 270) {
        journalLandIndex = (journalLandIndex + 1) % JOURNAL_LANDS.length;
        journalEntryIndex = 0;
    } else if (x < 108 && y >= 42 && y < 207) {
        const index = Math.floor((y - 44) / 23);

        if (index >= 0 && index < entries.length) {
            journalEntryIndex = index;
        }
    } else if (x > 248 && y > 207) {
        journalOpen = false;
    }

    event.preventDefault();
});

canvas.addEventListener("pointerdown", (event) => {

    if (!gameStarted || gamePaused || gameMode !== "nagasaki-activity") {
        return;
    }

    const point = getCanvasPoint(event);
    nagasakiActivityPointerDown(point.x, point.y);
    canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
});

canvas.addEventListener("pointermove", (event) => {

    if (!gameStarted || gamePaused || gameMode !== "nagasaki-activity") {
        return;
    }

    const point = getCanvasPoint(event);
    nagasakiActivityPointerMove(point.x, point.y);
    event.preventDefault();
});

["pointerup", "pointercancel"].forEach((type) => {
    canvas.addEventListener(type, () => {
        if (gameMode === "nagasaki-activity") {
            nagasakiActivityPointerUp();
        }
    });
});

// Tapping a tea step picks it directly.
canvas.addEventListener("pointerdown", (event) => {

    if (
        !gameStarted ||
        gamePaused ||
        gameMode !== "tea" ||
        !teaRun ||
        teaRun.state !== "choosing"
    ) {
        return;
    }

    const rect = canvas.getBoundingClientRect();
    const tappedY = (event.clientY - rect.top) / rect.height * GAME_HEIGHT;
    const index = Math.floor((tappedY - 135) / 11);

    if (index >= 0 && index < teaRun.options.length) {
        teaRun.cursor = index;
        teaInput = "select";
    }

    event.preventDefault();
});

// Five quick taps in the top-left corner toggle debug mode on a touchscreen.
let debugTapCount = 0;
let debugTapStart = 0;

canvas.addEventListener("pointerdown", (event) => {

    if (!gameStarted || gameMode !== "explore" || journalOpen) {
        return;
    }

    const rect = canvas.getBoundingClientRect();
    const tappedX = (event.clientX - rect.left) / rect.width * GAME_WIDTH;
    const tappedY = (event.clientY - rect.top) / rect.height * GAME_HEIGHT;

    if (tappedX >= 40 || tappedY >= 40) {
        return;
    }

    const now = performance.now();

    if (now - debugTapStart > 3000) {
        debugTapStart = now;
        debugTapCount = 0;
    }

    debugTapCount++;

    if (debugTapCount >= 5) {
        debugTapCount = 0;
        toggleDebugMode();
    }
});

// Stop Safari from zooming or showing menus during play.
["gesturestart", "gesturechange", "gestureend"].forEach((type) => {
    document.addEventListener(type, (event) => event.preventDefault());
});
document.addEventListener("contextmenu", (event) => event.preventDefault());

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        saveGame();
        if (cloudSaveTimer !== null) {
            clearTimeout(cloudSaveTimer);
            cloudSaveTimer = null;
        }
        flushCloudSave();
    }
});
window.addEventListener("pagehide", () => {
    saveGame();
    if (cloudSaveTimer !== null) {
        clearTimeout(cloudSaveTimer);
        cloudSaveTimer = null;
    }
    flushCloudSave();
});


// ========================================
// GAME LOOP
// Logic runs in fixed 60 Hz steps so speed does not depend on the display's refresh rate.
// ========================================

const STEP_MS = 1000 / 60;
let lastFrameTime = 0;
let stepAccumulator = 0;
let lastAutosave = 0;
let debugBannerUntil = 0;

function toggleDebugMode() {

    DEBUG_UNLOCK_GATES = !DEBUG_UNLOCK_GATES;

    if (DEBUG_UNLOCK_GATES) {
        if (!worldState.inventory.includes("fathers-sword")) {
            worldState.inventory.push("fathers-sword");
            applyPlayerProgressionForItem("fathers-sword");
        }

        worldState.flags["wood-sword-found"] = true;
    }

    debugBannerUntil = performance.now() + 2500;
}

function drawDebugOverlay(now) {

    if (!DEBUG_UNLOCK_GATES && now > debugBannerUntil) {
        return;
    }

    ctx.save();
    ctx.font = "bold 8px Arial";
    ctx.textAlign = "left";

    if (DEBUG_UNLOCK_GATES) {
        ctx.fillStyle = "rgba(179, 38, 30, 0.85)";
        ctx.fillRect(4, 228, 34, 10);
        ctx.fillStyle = "#ffffff";
        ctx.fillText("DEBUG", 7, 236);
    }

    if (now < debugBannerUntil) {
        ctx.fillStyle = "rgba(23, 23, 23, 0.9)";
        ctx.fillRect(40, 4, 240, 16);
        ctx.fillStyle = "#f0c76b";
        ctx.textAlign = "center";
        ctx.fillText(
            DEBUG_UNLOCK_GATES
                ? "Debug on: doors unlocked, Father's Sword added"
                : "Debug off: doors locked again",
            160,
            15
        );
    }

    ctx.restore();
}

// ========================================
// ENDING AND NEW GAME+
// ========================================

const endingScreen = document.getElementById("endingScreen");
const endingStats = document.getElementById("endingStats");

function formatPlayTime(seconds) {

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    return `${hours}h ${minutes}m`;
}

function showEndingScreen() {

    if (worldState.flags["ending-card-shown"]) {
        return;
    }

    worldState.flags["ending-card-shown"] = true;

    const lore = JOURNAL_ENTRIES.filter((entry) => worldState.flags[entry.flag]).length;

    endingStats.textContent =
        `Time played: ${formatPlayTime(playSeconds)}. Journal entries found: ${lore} of ${JOURNAL_ENTRIES.length}.`;
    saveGame();
    gamePaused = true;
    syncJoystickKeys(true);
    releaseAllKeys();
    endingScreen.hidden = false;
}

function startNewGamePlus() {

    const kept = {
        level: player.level,
        weaponLevel: player.weaponLevel,
        armorLevel: player.armorLevel,
        maxHealth: player.maxHealth
    };
    const nextPlus = newGamePlus + 1;
    const seconds = playSeconds;

    resetGameState();
    Object.assign(player, kept, { health: kept.maxHealth });
    newGamePlus = nextPlus;
    playSeconds = seconds;
    gamePaused = false;
    endingScreen.hidden = true;
    saveGame();
}

document.getElementById("endingContinue").addEventListener("click", () => {
    endingScreen.hidden = true;
    gamePaused = false;
});

document.getElementById("endingNewGamePlus").addEventListener("click", () => {
    if (confirm("Begin New Game+? You keep your level and gear; the story starts over.")) {
        startNewGamePlus();
    }
});

function observeAudio() {

    RoninAudio.observe({
        started: gameStarted,
        scene: currentScene,
        land: getSceneLand(currentScene),
        mode: gameMode,
        items: worldState.inventory.length,
        health: player.health,
        bossHealth: bossCombat ? bossCombat.bossHealth : null,
        bossState: bossCombat ? bossCombat.state : null,
        bossAction: bossCombat ? bossCombat.playerAction : null,
        bossResult: bossCombat ? bossCombat.result : null,
        dialogue: activeInteraction ? interactionDialogueIndex + 1 : 0,
        menu: gamePaused || journalOpen || inventoryOpen,
        moving: player.moving,
        jumping: (gameMode === "shrine" && Boolean(shrineRun) && !shrineRun.onGround) ||
            (gameMode === "pagoda" && Boolean(pagodaRun) && pagodaRun.airborne),
        sub: gameMode === "fishing" && fishing ? `fish-${fishing.state}` :
            gameMode === "dragon-dance" && danceRun ? `dance-${danceRun.state}` :
            gameMode === "final-restraint" && finalRestraint ? `final-${finalRestraint.state}` : null,
        caught: Boolean(guardCatch),
        level: player.level,
        weaponLevel: player.weaponLevel,
        armorLevel: player.armorLevel,
        lore: Object.keys(worldState.flags).filter((key) => worldState.flags[key] === true).length,
        ending: Boolean(worldState.flags["final-ending-completed"])
    });
}

function gameLoop(now) {

    resizeCanvasForSharpness();

    if (!lastFrameTime) {
        lastFrameTime = now;
    }

    const frameMs = Math.min(now - lastFrameTime, 250);

    stepAccumulator += frameMs;
    lastFrameTime = now;

    if (gameStarted && !gamePaused) {
        playSeconds += frameMs / 1000;

        while (stepAccumulator >= STEP_MS - 1) {
            update();
            stepAccumulator -= STEP_MS;
        }

        draw();
        drawDebugOverlay(now);
        if (now - lastAutosave > 5000) {
            saveGame();
            lastAutosave = now;
        }
    } else {
        stepAccumulator = 0;
    }

    observeAudio();
    requestAnimationFrame(gameLoop);
}


// ========================================
// START GAME
// ========================================

requestAnimationFrame(gameLoop);
