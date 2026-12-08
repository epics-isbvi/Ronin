// Weak connections often hang instead of failing; give up so play can continue from local saves.
function withTimeout(promise, ms = CLOUD_TIMEOUT_MS) {

    if (!navigator.onLine) {
        return Promise.reject(new Error("The device is offline."));
    }

    return Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error("Network timed out.")), ms))
    ]);
}

function readRememberedUser() {

    try {
        const user = JSON.parse(localStorage.getItem(REMEMBERED_USER_KEY));

        return user && typeof user.id === "string" ? user : null;
    } catch (error) {
        return null;
    }
}

function setLoginMessage(text) {

    loginMessage.textContent = text;
}

function readCloudSaveCache(userId, slot = currentSlot) {

    try {
        let raw = localStorage.getItem(`${CLOUD_SAVE_CACHE_PREFIX}${userId}:${slot}`);

        // Saves from before slots existed live under the bare user id and belong to slot 1.
        if (!raw && slot === 1) {
            raw = localStorage.getItem(CLOUD_SAVE_CACHE_PREFIX + userId);
        }

        return raw ? JSON.parse(raw) : null;
    } catch (error) {
        return null;
    }
}

function writeCloudSaveCache(userId, saveData, slot = currentSlot) {

    try {
        localStorage.setItem(
            `${CLOUD_SAVE_CACHE_PREFIX}${userId}:${slot}`,
            JSON.stringify({ savedAt: Date.now(), saveData })
        );
    } catch (error) {
        console.warn("Ronin could not update its offline save cache.", error);
    }
}

function clearCloudSaveCache(userId, slot) {

    try {
        localStorage.removeItem(`${CLOUD_SAVE_CACHE_PREFIX}${userId}:${slot}`);

        if (slot === 1) {
            localStorage.removeItem(CLOUD_SAVE_CACHE_PREFIX + userId);
        }
    } catch (error) {
        console.warn("Ronin could not clear its offline save cache.", error);
    }
}

function getSaveData() {

    return {
        version: SAVE_VERSION,
        scene: currentScene,
        position: { x: player.x, y: player.y, direction: player.direction },
        playSeconds: Math.floor(playSeconds),
        newGamePlus,
        player: {
            level: player.level,
            weaponLevel: player.weaponLevel,
            armorLevel: player.armorLevel,
            maxHealth: player.maxHealth,
            health: player.health
        },
        flags: worldState.flags,
        inventory: worldState.inventory,
        equippedTool,
        puzzles: {
            sluiceStates: [...sluiceStates],
            dugTiles: [...dugTiles],
            fishingCatches,
            bales: warehouse.bales.map((bale) => ({ column: bale.column, row: bale.row })),
            nagasakiWaterRotations: [...nagasakiWaterRotations],
            agentKMazeWrongTurns,
            agentKRoomReturnScene
        }
    };
}

function saveGame() {

    if (!currentUser || !currentUser.id) {
        return;
    }

    const snapshot = getSaveData();
    writeCloudSaveCache(currentUser.id, snapshot);
    cloudSaveDirty = true;

    if (cloudSaveTimer !== null) {
        clearTimeout(cloudSaveTimer);
    }

    cloudSaveTimer = setTimeout(() => {
        cloudSaveTimer = null;
        flushCloudSave();
    }, 700);
}

async function flushCloudSave() {

    if (!supabaseClient || !currentUser || !currentUser.id || !cloudSaveDirty) {
        return;
    }

    if (cloudSaveInFlight) {
        return;
    }

    const userId = currentUser.id;
    const slot = currentSlot;
    const snapshot = getSaveData();
    cloudSaveDirty = false;
    cloudSaveInFlight = true;

    try {
        const { error } = await supabaseClient
            .from("player_saves")
            .upsert({
                user_id: userId,
                slot,
                save_data: snapshot,
                updated_at: new Date().toISOString()
            }, { onConflict: "user_id,slot" });

        if (error) {
            cloudSaveDirty = true;
            cloudSaveFailures++;
            console.warn("Ronin cloud save failed; the local cache is preserved.", error);
        } else {
            cloudSaveFailures = 0;
            writeCloudSaveCache(userId, snapshot, slot);
        }
    } catch (error) {
        cloudSaveDirty = true;
        cloudSaveFailures++;
        console.warn("Ronin cloud save failed; the local cache is preserved.", error);
    } finally {
        cloudSaveInFlight = false;

        if (cloudSaveDirty && currentUser && currentUser.id === userId && navigator.onLine) {
            // Back off so a missing table or outage does not hammer the server.
            const delay = Math.min(60000, 2500 * Math.pow(2, Math.min(cloudSaveFailures, 5)));

            cloudSaveTimer = setTimeout(() => {
                cloudSaveTimer = null;
                flushCloudSave();
            }, delay);
        }
    }
}

// Waits for any in-flight upload, then uploads the latest state. Used before
// switching slots or accounts so progress is never written to the wrong slot.
async function flushCloudSaveNow() {

    if (cloudSaveTimer !== null) {
        clearTimeout(cloudSaveTimer);
        cloudSaveTimer = null;
    }

    while (cloudSaveInFlight) {
        await new Promise((resolve) => setTimeout(resolve, 50));
    }

    await flushCloudSave();
}

async function fetchCloudSave(userId, slot) {

    if (!supabaseClient) {
        throw new Error("Supabase client library did not load.");
    }

    const { data, error } = await withTimeout(supabaseClient
        .from("player_saves")
        .select("save_data, updated_at")
        .eq("user_id", userId)
        .eq("slot", slot)
        .maybeSingle());

    if (error) {
        throw error;
    }

    return data;
}

function resetGameState() {

    Object.keys(worldState.flags).forEach((flag) => {
        delete worldState.flags[flag];
    });
    worldState.inventory.length = 0;
    equippedTool = null;

    Object.assign(player, NEW_PLAYER_STATS, {
        x: NEW_GAME_START.x,
        y: NEW_GAME_START.y,
        direction: NEW_GAME_START.direction,
        moving: false,
        animationFrame: 0,
        animationTimer: 0
    });
    currentScene = NEW_GAME_START.scene;

    INITIAL_SLUICE_STATES.forEach((open, index) => {
        sluiceStates[index] = open;
    });
    dugTiles.clear();
    fishingCatches = 0;
    agentKMazeWrongTurns = 0;
    labyrinthWrongTurnInside = false;
    agentKRoomReturnScene = null;
    agentKNagasakiWaitFrames = 0;
    resetWarehousePieces();

    gameMode = "explore";
    bossCombat = null;
    fishing = null;
    shrineRun = null;
    pagodaRun = null;
    teaRun = null;
    danceRun = null;
    danceInput = null;
    nagasakiActivity = null;
    nagasakiInput = null;
    nagasakiWaterRotations = [0, 2, 1, 1, 2, 1];
    sakurajimaRun = null;
    sakurajimaInput = [];
    finalRestraint = null;
    finalRestraintInput = null;
    guardCatch = null;
    pickupAnimation = null;
    activeInteraction = null;
    interactionDialogueIndex = 0;
    inventoryOpen = false;
    journalOpen = false;
    gorgeMessage = null;
    warehouseMessage = null;
    setCombatControlsVisible(false);
    setDanceControlsVisible(false);
    setSakurajimaControlsVisible(false);
    updateCamera();
}

function applySave(save) {

    if (!save || save.version !== SAVE_VERSION) {
        return;
    }

    playSeconds = Number.isFinite(save.playSeconds) ? Math.max(0, save.playSeconds) : 0;
    newGamePlus = Number.isInteger(save.newGamePlus) ? Math.max(0, save.newGamePlus) : 0;

    if (save.flags && typeof save.flags === "object") {
        Object.keys(save.flags).forEach((flag) => {
            if (save.flags[flag] === true) {
                worldState.flags[flag] = true;
            }
        });
    }

    if (Array.isArray(save.inventory)) {
        save.inventory.forEach((item) => {
            if (typeof item === "string" && !worldState.inventory.includes(item)) {
                worldState.inventory.push(item);
            }
            if (["shovel", "fishing-rod"].includes(save.equippedTool) && hasInventoryItem(save.equippedTool)) {
                equippedTool = save.equippedTool;
            }
        });
    }

    hakodateFishermen.forEach((fisherman) => {
        if (worldState.flags[`hakodate-${fisherman.key}-done`]) {
            removeInventoryItem(fisherman.found);
        }
    });

    const stats = save.player || {};

    ["level", "weaponLevel", "armorLevel", "maxHealth", "health"].forEach((field) => {
        if (Number.isFinite(stats[field])) {
            player[field] = stats[field];
        }
    });
    player.health = Math.min(player.health, player.maxHealth);

    const position = save.position || {};

    if (
        KNOWN_SCENES.has(save.scene) &&
        Number.isFinite(position.x) &&
        Number.isFinite(position.y)
    ) {
        currentScene = save.scene;
        player.x = position.x;
        player.y = position.y;
        player.direction = ["up", "down", "left", "right"].includes(position.direction)
            ? position.direction
            : "down";
    }

    const puzzles = save.puzzles || {};

    if (
        Array.isArray(puzzles.sluiceStates) &&
        puzzles.sluiceStates.length === sluiceStates.length
    ) {
        puzzles.sluiceStates.forEach((open, index) => {
            sluiceStates[index] = open === true;
        });
    }

    if (Array.isArray(puzzles.dugTiles)) {
        puzzles.dugTiles.forEach((key) => {
            if (
                typeof key === "string" &&
                /^(?:\d+,\d+|[a-z-]+:\d+,\d+)$/.test(key)
            ) {
                dugTiles.add(key);
            }
        });
    }

    agentKMazeWrongTurns = Number.isInteger(puzzles.agentKMazeWrongTurns)
        ? Math.max(0, Math.min(4, puzzles.agentKMazeWrongTurns))
        : 0;
    agentKRoomReturnScene = ["goryokaku", "oirase-gorge"].includes(
        puzzles.agentKRoomReturnScene
    ) ? puzzles.agentKRoomReturnScene : null;
    labyrinthWrongTurnInside = false;
    agentKNagasakiWaitFrames = 0;

    if (Number.isInteger(puzzles.fishingCatches)) {
        fishingCatches = Math.max(0, Math.min(2, puzzles.fishingCatches));
    }

    if (Array.isArray(puzzles.bales) && puzzles.bales.length === warehouse.bales.length) {
        puzzles.bales.forEach((saved, index) => {
            if (
                saved &&
                Number.isInteger(saved.column) &&
                Number.isInteger(saved.row) &&
                saved.column > 0 && saved.column < WAREHOUSE_WIDTH - 1 &&
                saved.row > 0 && saved.row < WAREHOUSE_HEIGHT - 1
            ) {
                const bale = warehouse.bales[index];

                bale.column = saved.column;
                bale.row = saved.row;
                bale.drawX = saved.column * TILE_SIZE;
                bale.drawY = saved.row * TILE_SIZE;
            }
        });
    }
    if (
        Array.isArray(puzzles.nagasakiWaterRotations) &&
        puzzles.nagasakiWaterRotations.length === NAGASAKI_CHANNELS.length &&
        puzzles.nagasakiWaterRotations.every((rotation) =>
            Number.isInteger(rotation) && rotation >= 0 && rotation <= 3
        )
    ) {
        nagasakiWaterRotations = [...puzzles.nagasakiWaterRotations];
    }

    updateCamera();
}

// Fullscreen needs a user gesture, so arm it for the next touch. iPhone Safari
// has no Fullscreen API; there the home-screen install is the way to go full screen.
function requestPhoneFullscreen() {

    const root = document.documentElement;

    if (
        !window.matchMedia("(pointer: coarse)").matches ||
        document.fullscreenElement ||
        !root.requestFullscreen
    ) {
        return;
    }

    document.addEventListener("pointerup", () => {
        root.requestFullscreen({ navigationUI: "hide" }).catch(() => {});

        if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock("landscape").catch(() => {});
        }
    }, { once: true });
}

async function startGameForUser(user, slot = null) {

    if (!user || !user.id) {
        return;
    }

    if (slot === null) {
        // Already signed in and either playing or choosing a slot.
        if (currentUser && currentUser.id === user.id && (gameStarted || !slotScreen.hidden)) {
            return;
        }

        if (startingUserId === user.id) {
            return;
        }
    }

    currentUser = user;

    try {
        localStorage.setItem(LAST_EMAIL_KEY, user.email || "");
        localStorage.setItem(REMEMBERED_USER_KEY, JSON.stringify({ id: user.id, email: user.email || "" }));
    } catch (error) {
        // The cloud session remains usable if local storage is unavailable.
    }

    if (slot === null) {
        startingUserId = user.id;

        try {
            await openSlotScreen();
        } finally {
            startingUserId = null;
        }

        return;
    }

    await beginSlot(slot, false);
}

// Newest of the cloud row and the offline cache wins, so offline progress is never lost.
function chooseSave(cloudRow, cached) {

    const cloudUsable = cloudRow && isUsableSave(cloudRow.save_data);
    const cacheUsable = cached && isUsableSave(cached.saveData);
    const cloudUpdatedAt = cloudRow && cloudRow.updated_at
        ? Date.parse(cloudRow.updated_at)
        : 0;
    const cacheIsNewer = cacheUsable &&
        Number.isFinite(cached.savedAt) && cached.savedAt > cloudUpdatedAt;

    if (cloudUsable && !cacheIsNewer) {
        return { saveData: cloudRow.save_data, needsUpload: false };
    }

    if (cacheUsable) {
        return { saveData: cached.saveData, needsUpload: true };
    }

    return null;
}

function isUsableSave(save) {

    return Boolean(save) && typeof save === "object" && save.version === SAVE_VERSION;
}

async function beginSlot(slot, fresh) {

    if (startingSlot || !currentUser) {
        return;
    }

    startingSlot = true;

    try {
        const user = currentUser;

        currentSlot = slot;
        playSeconds = 0;
        newGamePlus = 0;
        resetGameState();
        cloudSaveDirty = false;
        cloudSaveFailures = 0;

        let chosen = null;

        if (fresh) {
            clearCloudSaveCache(user.id, slot);
            cloudSaveDirty = true;
        } else {
            let cloudRow = null;

            try {
                cloudRow = await fetchCloudSave(user.id, slot);
            } catch (error) {
                console.warn("Ronin could not load the cloud save; checking local copies.", error);
            }

            chosen = chooseSave(cloudRow, readCloudSaveCache(user.id, slot));

            if (chosen) {
                applySave(chosen.saveData);

                if (chosen.needsUpload) {
                    cloudSaveDirty = true;
                } else {
                    writeCloudSaveCache(user.id, chosen.saveData, slot);
                }
            }
        }

        if (!chosen && DEBUG) {
            worldState.inventory.push("fathers-sword");
            worldState.flags["wood-sword-found"] = true;
            applyPlayerProgressionForItem("fathers-sword");
        }

        loginPassword.value = "";
        loginScreen.hidden = true;
        slotScreen.hidden = true;
        document.body.classList.add("in-game");
        requestPhoneFullscreen();
        gamePaused = false;
        gameStarted = true;
        lastFrameTime = 0;
        stepAccumulator = 0;

        if (cloudSaveDirty) {
            saveGame();
        }
    } finally {
        startingSlot = false;
    }
}

// Stops the current game cleanly after making sure it is fully saved.
async function leaveCurrentSave() {

    if (gameStarted) {
        saveGame();
        await flushCloudSaveNow();
    }

    closePauseMenu();
    syncJoystickKeys(true);
    releaseAllKeys();
    gameStarted = false;
    document.body.classList.remove("in-game");
}

function setSlotMessage(text) {

    slotMessage.textContent = text;
}

function describeSlot(summary) {

    if (!summary.saveData) {
        return { title: `Slot ${summary.slot} - empty`, detail: "Start a new journey." };
    }

    const save = summary.saveData;
    const stats = save.player || {};
    const land = (JOURNAL_LANDS.find((entry) => entry.id === save.scene) || {}).name ||
        String(save.scene || "Tokyo");
    const hours = Math.floor((save.playSeconds || 0) / 3600);
    const minutes = Math.floor(((save.playSeconds || 0) % 3600) / 60);
    const plus = save.newGamePlus ? ` - NG+${save.newGamePlus}` : "";
    const done = save.flags && save.flags["final-ending-completed"] ? " - Journey complete" : "";
    const when = summary.updatedAt
        ? new Date(summary.updatedAt).toLocaleDateString()
        : "";

    return {
        title: `Slot ${summary.slot} - Level ${stats.level || 1}${plus}${done}`,
        detail: `${land} - ${hours}h ${minutes}m played${when ? ` - saved ${when}` : ""}`
    };
}

async function loadSlotSummaries() {

    const rows = {};
    let cloudFailed = false;

    try {
        const { data, error } = await withTimeout(supabaseClient
            .from("player_saves")
            .select("slot, save_data, updated_at")
            .eq("user_id", currentUser.id));

        if (error) {
            throw error;
        }

        (data || []).forEach((row) => {
            rows[row.slot] = row;
        });
    } catch (error) {
        cloudFailed = true;
        console.warn("Ronin could not list cloud saves; showing local copies.", error);
    }

    const summaries = [];

    for (let slot = 1; slot <= SLOT_COUNT; slot++) {
        const chosen = chooseSave(rows[slot], readCloudSaveCache(currentUser.id, slot));

        summaries.push({
            slot,
            saveData: chosen ? chosen.saveData : null,
            updatedAt: rows[slot] ? rows[slot].updated_at : null
        });
    }

    return { summaries, cloudFailed };
}

async function refreshSlotList() {

    setSlotMessage("Loading saves...");

    const { summaries, cloudFailed } = await loadSlotSummaries();

    slotList.textContent = "";
    summaries.forEach((summary) => {
        const card = document.createElement("div");
        const info = document.createElement("div");
        const title = document.createElement("strong");
        const detail = document.createElement("span");
        const play = document.createElement("button");
        const description = describeSlot(summary);

        card.className = "slotCard";
        info.className = "slotInfo";
        title.textContent = description.title;
        detail.textContent = description.detail;
        info.append(title, detail);
        play.type = "button";
        play.textContent = summary.saveData ? "Continue" : "New game";
        play.addEventListener("click", () => chooseSlot(summary.slot, !summary.saveData));
        card.append(info, play);

        if (summary.saveData) {
            const restart = document.createElement("button");
            const remove = document.createElement("button");

            if (summary.saveData.flags && summary.saveData.flags["final-ending-completed"]) {
                const plus = document.createElement("button");

                plus.type = "button";
                plus.textContent = "New Game+";
                plus.addEventListener("click", async () => {
                    await chooseSlot(summary.slot, false);

                    if (gameStarted && confirm("Begin New Game+? You keep your level and gear; the story starts over.")) {
                        startNewGamePlus();
                    }
                });
                card.append(plus);
            }

            restart.type = "button";
            restart.textContent = "Restart";
            restart.addEventListener("click", () => {
                if (confirm(`Start over in slot ${summary.slot}? Its current progress will be replaced.`)) {
                    chooseSlot(summary.slot, true);
                }
            });
            remove.type = "button";
            remove.textContent = "Delete";
            remove.className = "dangerButton";
            remove.addEventListener("click", () => deleteSlot(summary.slot));
            card.append(restart, remove);
        }

        slotList.appendChild(card);
    });

    setSlotMessage(cloudFailed
        ? "Cloud saves are unavailable right now; showing saves stored on this device."
        : "");
}

async function openSlotScreen() {

    await leaveCurrentSave();
    loginScreen.hidden = true;
    slotScreen.hidden = false;
    slotAccount.textContent = currentUser && currentUser.email
        ? `Signed in as ${currentUser.email}`
        : "";
    await refreshSlotList();
}

async function chooseSlot(slot, fresh) {

    if (slotBusy) {
        return;
    }

    slotBusy = true;

    try {
        await beginSlot(slot, fresh);
    } finally {
        slotBusy = false;
    }
}

async function deleteSlot(slot) {

    if (slotBusy || !confirm(`Delete slot ${slot} permanently?`)) {
        return;
    }

    slotBusy = true;

    try {
        const { error } = await supabaseClient
            .from("player_saves")
            .delete()
            .eq("user_id", currentUser.id)
            .eq("slot", slot);

        if (error) {
            throw error;
        }

        clearCloudSaveCache(currentUser.id, slot);
        await refreshSlotList();
    } catch (error) {
        console.error(error);
        setSlotMessage(`Could not delete the save: ${error && error.message ? error.message : "unknown error"}`);
    } finally {
        slotBusy = false;
    }
}

async function deleteAccount() {

    if (slotBusy || !currentUser) {
        return;
    }

    const typed = prompt("This permanently deletes your account and every save. Type DELETE to confirm.");

    if (typed !== "DELETE") {
        return;
    }

    slotBusy = true;

    try {
        const { error } = await supabaseClient.rpc("delete_own_account");

        if (error) {
            throw error;
        }

        for (let slot = 1; slot <= SLOT_COUNT; slot++) {
            clearCloudSaveCache(currentUser.id, slot);
        }

        try {
            localStorage.removeItem(LAST_EMAIL_KEY);
            localStorage.removeItem(REMEMBERED_USER_KEY);
        } catch (storageError) {
            // Nothing else to clean up.
        }

        await supabaseClient.auth.signOut();
        showLoginScreen("Your account has been deleted.");
    } catch (error) {
        console.error(error);
        setSlotMessage(`Could not delete the account: ${error && error.message ? error.message : "unknown error"}`);
    } finally {
        slotBusy = false;
    }
}

function showLoginScreen(message) {

    currentUser = null;
    gameStarted = false;
    document.body.classList.remove("in-game");
    slotScreen.hidden = true;
    loginScreen.hidden = false;
    loginForm.hidden = false;
    recoveryForm.hidden = true;
    loginEmail.value = "";
    loginPassword.value = "";
    setLoginMessage(message || "");
    updateOfflineButton();
}

function updateOfflineButton() {

    const remembered = readRememberedUser();

    offlineButton.hidden = !remembered;
    offlineButton.textContent = remembered
        ? `Play offline as ${remembered.email || "last player"}`
        : "";
}

async function logOut() {

    await leaveCurrentSave();

    try {
        localStorage.removeItem(REMEMBERED_USER_KEY);
    } catch (error) {
        // Nothing else to clean up.
    }

    if (supabaseClient) {
        try {
            await supabaseClient.auth.signOut({ scope: "local" });
        } catch (error) {
            console.warn("Ronin could not clear the cloud session.", error);
        }
    }

    currentUser = null;
    showLoginScreen("");

    try {
        loginEmail.value = localStorage.getItem(LAST_EMAIL_KEY) || "";
    } catch (error) {
        loginEmail.value = "";
    }
}


async function submitLogin(createAccount) {

    if (loginBusy) {
        return;
    }

    if (!supabaseClient || !navigator.onLine) {
        setLoginMessage(navigator.onLine
            ? "Supabase client did not load. Check your connection and reload."
            : "You are offline. Logging in needs a connection; use the offline option below if you have played here before.");
        return;
    }

    const email = loginEmail.value.trim().toLowerCase();
    const password = loginPassword.value;

    if (!email || !loginEmail.checkValidity()) {
        setLoginMessage("Enter a valid email address.");
        return;
    }

    if (password.length < 8) {
        setLoginMessage("Passwords need at least 8 characters.");
        return;
    }

    loginBusy = true;
    setLoginMessage("");

    try {
        const signUpOptions = /^https?:$/.test(window.location.protocol)
            ? { emailRedirectTo: window.location.href }
            : undefined;
        const result = createAccount
            ? await supabaseClient.auth.signUp({
                email,
                password,
                options: signUpOptions ? { emailRedirectTo: signUpOptions.emailRedirectTo } : undefined
            })
            : await supabaseClient.auth.signInWithPassword({ email, password });

        if (result.error) {
            setLoginMessage(createAccount
                ? result.error.message
                : "Wrong email or password.");
            return;
        }

        if (result.data.session && result.data.user) {
            await startGameForUser(result.data.user);
        } else if (createAccount) {
            setLoginMessage("Account created. Check your email to confirm, then log in.");
        } else {
            setLoginMessage("Login succeeded, but no session was returned. Try again.");
        }
    } catch (error) {
        console.error(error);
        setLoginMessage(`Login failed: ${error && error.message ? error.message : "could not reach Supabase."}`);
    } finally {
        loginBusy = false;
    }
}

function showRecoveryForm() {

    passwordRecoveryPending = true;
    loginForm.hidden = true;
    recoveryForm.hidden = false;
    recoveryMessage.textContent = "";
    newPassword.focus();
}

function hideRecoveryForm() {

    passwordRecoveryPending = false;
    recoveryForm.hidden = true;
    loginForm.hidden = false;
    newPassword.value = "";
}

// With no connection, resume as the last player so travel never blocks play.
async function resumeOffline(reason) {

    const remembered = readRememberedUser();

    updateOfflineButton();

    if (!remembered) {
        setLoginMessage(reason);
        return;
    }

    setLoginMessage("You are offline. Playing from saves on this device.");
    await startGameForUser({ id: remembered.id, email: remembered.email });
}

async function restoreCloudSession() {

    if (!supabaseClient) {
        await resumeOffline("Supabase client did not load. Check your connection and reload.");
        return;
    }

    try {
        const { data, error } = await withTimeout(supabaseClient.auth.getSession(), 6000);

        if (error) {
            if (!navigator.onLine) {
                await resumeOffline("You are offline. Log in once while connected to play offline.");
            } else {
                setLoginMessage("Could not restore your cloud session. Please log in again.");
            }
        } else if (data.session && data.session.user && !passwordRecoveryPending) {
            await startGameForUser(data.session.user);
        } else if (!navigator.onLine && !passwordRecoveryPending) {
            await resumeOffline("You are offline. Log in once while connected to play offline.");
        }
    } catch (error) {
        console.error(error);

        if (!passwordRecoveryPending && readRememberedUser()) {
            await resumeOffline("Could not reach the server.");
        } else {
            setLoginMessage(`Could not restore your session: ${error && error.message ? error.message : "unknown error"}`);
        }
    }
}
