function bossOnKey(key) {

    if (key === "arrowleft" || key === "a") {
        bossInput = "dodge-left";
    } else if (key === "arrowright" || key === "d") {
        bossInput = "dodge-right";
    } else if (key === "arrowdown" || key === "s") {
        bossInput = "block";
    } else if (key === " " || key === "enter") {
        bossInput = "attack";
    } else if (key === "r") {
        bossInput = "retry";
    }

    if (gameMode === "boss-result") {
        if (key === "r") {
            bossResultInput = "retry";
        } else if (key === " " || key === "enter") {
            bossResultInput = "continue";
        }
    }
}

function getBossPhase(combat) {

    const healthRatio = combat.bossHealth / combat.definition.maxHealth;
    let phaseIndex = 0;

    combat.definition.phases.forEach((phase, index) => {
        if (healthRatio <= phase.healthAtMost) {
            phaseIndex = index;
        }
    });

    return phaseIndex;
}

function setBossMessage(message) {
    const promptMode = bossCombat.definition.combatPromptMode || "full";
    const allowed = promptMode === "full" ||
        (promptMode === "opening" && message === "OPEN!");

    bossCombat.message = allowed ? message : "";
    bossCombat.messageTimer = allowed ? 45 : 0;
}

function startBossFight(bossId) {

    const definition = bossDefinitions[bossId];
    player.health = player.maxHealth;

    bossCombat = {
        bossId,
        definition,
        bossHealth: definition.maxHealth,
        playerHealth: player.health,
        phase: 0,
        patternIndex: 0,
        state: "idle",
        timer: 0,
        response: null,
        openingQuality: null,
        playerAction: null,
        actionTimer: 0,
        openingUsed: false,
        animationTime: 0,
        hitFlash: 0,
        bossHitFlash: 0,
        message: "",
        messageTimer: 90
    };

    gameMode = "boss";
    setCombatControlsVisible(true);
    beginBossPattern();
}

// A pattern attack is either "left"/"right"/"overhead" or { attack, shiftTo }:
// a shifting cut telegraphs one direction, then switches late in the tell.
function normalizeBossAttack(item) {

    return typeof item === "string"
        ? { attack: item, shiftTo: null }
        : { attack: item.attack, shiftTo: item.shiftTo || null };
}

function getBossOpeningFrames(blocked) {

    const definition = bossCombat.definition;
    const scale = (definition.openingScale || [])[bossCombat.phase] || 1;

    return Math.round(
        (blocked ? definition.blockOpeningFrames : definition.openingFrames) * scale
    );
}

const BOSS_RIPOSTE_ORDER = ["right", "overhead", "left", "left", "overhead", "right"];

function beginBossRiposte() {

    const riposte = bossCombat.definition.riposte;

    bossCombat.riposteCount = (bossCombat.riposteCount || 0) + 1;
    bossCombat.attack = {
        attack: BOSS_RIPOSTE_ORDER[bossCombat.riposteCount % BOSS_RIPOSTE_ORDER.length],
        shiftTo: null,
        feint: false
    };
    bossCombat.riposte = true;
    bossCombat.comboQueue = [];
    bossCombat.comboStep = 0;
    bossCombat.comboClean = true;
    bossCombat.state = "idle";
    bossCombat.timer = riposte.idleFrames;
    bossCombat.tellOverride = riposte.tellFrames;
    bossCombat.response = null;
    bossCombat.playerAction = null;
    bossCombat.openingQuality = null;
    bossCombat.openingUsed = false;
    bossCombat.actionTimer = 0;
}

function beginBossPattern() {

    const phase = bossCombat.definition.phases[bossCombat.phase];
    const pattern = phase.pattern;
    const entry = pattern[bossCombat.patternIndex % pattern.length];
    const attacks = entry.attacks || [entry.attack];
    const first = normalizeBossAttack(attacks[0]);

    bossCombat.attack = {
        attack: first.attack,
        shiftTo: first.shiftTo,
        feint: entry.feint === true,
        foldedCut: entry.foldedCut === true
    };
    bossCombat.riposte = false;
    bossCombat.comboQueue = attacks.slice(1);
    bossCombat.comboStep = 0;
    bossCombat.comboClean = true;
    bossCombat.state = "idle";
    bossCombat.timer = bossCombat.definition.idleFrames;
    bossCombat.response = null;
    bossCombat.playerAction = null;
    bossCombat.openingQuality = null;
    bossCombat.openingUsed = false;
}

function advanceBossPattern() {

    bossCombat.phase = getBossPhase(bossCombat);
    bossCombat.patternIndex++;
    beginBossPattern();
}

function beginNextComboAttack() {

    const next = normalizeBossAttack(bossCombat.comboQueue.shift());

    bossCombat.attack = { attack: next.attack, shiftTo: next.shiftTo };
    bossCombat.comboStep++;
    bossCombat.state = "idle";
    bossCombat.timer = bossCombat.definition.comboGapFrames || 14;
    bossCombat.response = null;
    bossCombat.playerAction = null;
}

function vibrateDevice(pattern) {
    if (navigator.vibrate) {
        navigator.vibrate(pattern);
    }
}

function damagePlayer(amount, message) {

    const reducedDamage = Math.max(0, amount - getPlayerArmorReduction());

    bossCombat.playerHealth = Math.max(
        0,
        bossCombat.playerHealth - reducedDamage
    );
    player.health = bossCombat.playerHealth;
    setBossMessage(message);
    bossCombat.hitFlash = 12;
    vibrateDevice(reducedDamage > 0 ? 80 : 0);

    if (bossCombat.playerHealth <= 0) {
        gameMode = "boss-result";
        bossCombat.result = "defeat";
        setCombatControlsVisible(true);
        vibrateDevice([80, 60, 80, 60, 160]);
    }
}

function beginPlayerAction(action) {

    if (bossCombat.state === "player-attack" || bossCombat.state === "player-hit") {
        return;
    }

    bossCombat.playerAction = action;
    bossCombat.actionTimer = action === "attack" ? 14 : 10;

    if (action === "attack") {
        bossCombat.state = "player-attack";
        setBossMessage("Taro strikes!");
    } else {
        bossCombat.response = action;
        setBossMessage(action === "block" ? "Guard!" : "Move!");
    }
}

function beginBossRecovery() {

    bossCombat.state = "recover";
    bossCombat.timer = bossCombat.definition.recoveryFrames;
    bossCombat.response = null;
    bossCombat.playerAction = null;
}

function easeOutCubic(value) {

    return 1 - Math.pow(1 - Math.max(0, Math.min(1, value)), 3);
}

function getBossAnimationProgress(combat) {

    if (combat.state === "tell") {
        return easeOutCubic(
            1 - combat.timer / (combat.tellDuration || combat.definition.tellFrames)
        );
    }

    if (combat.state === "strike") {
        return easeOutCubic(
            1 - combat.timer / combat.definition.reactionFrames
        );
    }

    if (combat.state === "player-attack") {
        return easeOutCubic(1 - combat.actionTimer / 14);
    }

    if (combat.state === "player-hit") {
        return easeOutCubic(
            1 - combat.timer / combat.definition.playerHitFrames
        );
    }

    return (Math.sin(combat.animationTime / 5) + 1) / 2;
}

function resolveBossDefense() {

    resolveBossDefenseCore();

    // A defended riposte is only a parry; it never opens the boss up again.
    if (bossCombat.riposte && bossCombat.state === "opening") {
        setBossMessage("Parried!");
        beginBossRecovery();
    }
}

function resolveBossDefenseCore() {

    const attack = bossCombat.attack.attack;
    const response = bossCombat.response;

    if (bossCombat.attack.feint) {
        if (response) {
            bossCombat.comboClean = false;
            damagePlayer(
                bossCombat.definition.feintCounterDamage || bossCombat.definition.attackDamage,
                "Taro bites on the feint!"
            );

            if (gameMode !== "boss-result") {
                bossCombat.state = "player-hit";
                bossCombat.timer = bossCombat.definition.playerHitFrames;
            }
        } else {
            bossCombat.state = "opening";
            bossCombat.timer = getBossOpeningFrames(false);
            bossCombat.openingQuality = "dodge";
            setBossMessage("OPEN!");
        }

        return;
    }

    const correctResponse = {
        left: "dodge-right",
        right: "dodge-left",
        overhead: "block"
    }[attack];

    if (response === correctResponse) {
        if (bossCombat.comboQueue.length > 0) {
            beginNextComboAttack();
            return;
        }

        if (!bossCombat.comboClean) {
            setBossMessage("No opening!");
            beginBossRecovery();
            return;
        }

        bossCombat.state = "opening";
        bossCombat.timer = getBossOpeningFrames(false);
        bossCombat.openingQuality = "dodge";
        setBossMessage("OPEN!");
        return;
    }

    if (attack === "overhead" && response === "block") {
        bossCombat.state = "opening";
        bossCombat.timer = getBossOpeningFrames(true);
        bossCombat.openingQuality = "block";
        setBossMessage("OPEN!");
        return;
    }

    bossCombat.comboClean = false;

    damagePlayer(
        bossCombat.definition.attackDamage,
        "Taro is hit!"
    );

    if (gameMode !== "boss-result") {
        bossCombat.state = "player-hit";
        bossCombat.timer = bossCombat.definition.playerHitFrames;
        setBossMessage("MISS!");
    }
}

function attackBoss() {

    if (bossCombat.state !== "opening" || bossCombat.openingUsed) {
        if (
            bossCombat.definition.counterAttackOnEarlyAttack &&
            ["idle", "tell", "strike"].includes(bossCombat.state)
        ) {
            bossCombat.comboClean = false;
            damagePlayer(
                bossCombat.definition.counterDamage || bossCombat.definition.attackDamage,
                `${bossCombat.definition.name} turns the premature strike aside!`
            );

            if (gameMode !== "boss-result") {
                bossCombat.state = "player-hit";
                bossCombat.timer = bossCombat.definition.playerHitFrames;
            }
        } else {
            setBossMessage("Wait for OPEN!");
        }

        return;
    }

    bossCombat.openingUsed = true;
    beginPlayerAction("attack");
}

function resolvePlayerAttack() {

    if (bossCombat.state === "player-hit") {
        beginBossRecovery();
        return;
    }

    const playerDamage = getPlayerWeaponDamage();

    bossCombat.bossHealth = Math.max(
        0,
        bossCombat.bossHealth - playerDamage
    );
    bossCombat.state = "recover";
    bossCombat.playerAction = null;
    bossCombat.timer = bossCombat.definition.recoveryFrames;
    bossCombat.bossHitFlash = 18;
    setBossMessage("A clean hit!");

    const riposte = bossCombat.definition.riposte;

    if (
        riposte && bossCombat.bossHealth > 0 &&
        bossCombat.phase >= riposte.fromPhase
    ) {
        beginBossRiposte();
        setBossMessage("Counter!");
    }
    if (bossCombat.bossHealth <= 0) {
        worldState.flags[bossCombat.definition.victoryFlag] = true;

        if (bossCombat.definition.rewardFlag) {
            worldState.flags[bossCombat.definition.rewardFlag] = true;
        }

        for (const rewardItem of bossCombat.definition.rewards || []) {
            if (!worldState.inventory.includes(rewardItem)) {
                worldState.inventory.push(rewardItem);
                applyPlayerProgressionForItem(rewardItem);
            }
        }

        bossCombat.result = "victory";
        gameMode = "boss-result";
        setCombatControlsVisible(true);
    }
}

function updateBossCombat() {

    if (!bossCombat) {
        return;
    }

    if (bossFleeRequested) {
        bossFleeRequested = false;
        gameMode = "explore";
        bossCombat = null;
        setCombatControlsVisible(false);
        return;
    }

    bossCombat.animationTime++;

    const input = bossInput;
    bossInput = null;

    if (gameMode === "boss-result") {
        const resultInput = bossResultInput || input;
        bossResultInput = null;

        if (resultInput === "retry" || resultInput === "attack" || resultInput === "continue") {
            if (bossCombat.result === "defeat") {
                startBossFight(bossCombat.bossId);
            } else {
                const { victoryAction, rewards } = bossCombat.definition;

                gameMode = "explore";
                bossCombat = null;
                setCombatControlsVisible(false);

                if (victoryAction) {
                    runInteractionAction(victoryAction);
                }

                if (rewards && rewards.length > 0) {
                    pickupAnimation = {
                        item: rewards[rewards.length - 1],
                        timer: 60
                    };
                }
            }
        }
        return;
    }

    if (
        input === "dodge-left" ||
        input === "dodge-right" ||
        input === "block"
    ) {
        if (bossCombat.state === "strike") {
            bossCombat.response = input;
            bossCombat.playerAction = input;
            setBossMessage(input === "block" ? "GUARD!" : "DODGE!");
        }
    }

    if (input === "attack") {
        attackBoss();
    }

    if (gameMode === "boss-result") {
        return;
    }

    if (bossCombat.messageTimer > 0) {
        bossCombat.messageTimer--;
    }

    if (bossCombat.hitFlash > 0) {
        bossCombat.hitFlash--;
    }

    if (bossCombat.bossHitFlash > 0) {
        bossCombat.bossHitFlash--;
    }

    if (bossCombat.actionTimer > 0) {
        bossCombat.actionTimer--;

        if (bossCombat.actionTimer === 0) {
            if (
                bossCombat.state === "player-attack" ||
                bossCombat.state === "player-hit"
            ) {
                resolvePlayerAttack();
            }
        }
    }

    if (bossCombat.state === "player-attack") {
        return;
    }

    bossCombat.timer--;

    if (
        bossCombat.state === "tell" && bossCombat.attack.shiftTo &&
        bossCombat.timer <= bossCombat.tellDuration * 0.4
    ) {
        bossCombat.attack.attack = bossCombat.attack.shiftTo;
        bossCombat.attack.shiftTo = null;
    }

    if (bossCombat.timer > 0) {
        return;
    }

    if (bossCombat.state === "idle") {
        const tellFrames = bossCombat.riposte && bossCombat.tellOverride
            ? bossCombat.tellOverride
            : bossCombat.comboStep > 0 &&
            bossCombat.definition.comboTellFrames
            ? bossCombat.definition.comboTellFrames
            : bossCombat.definition.tellFrames;

        bossCombat.state = "tell";
        bossCombat.tellDuration = tellFrames;
        bossCombat.timer = tellFrames;

        if (!bossCombat.definition.hideAttackCallouts) {
            setBossMessage(`${bossCombat.attack.attack.toUpperCase()}!`);
        }
    } else if (bossCombat.state === "tell") {
        bossCombat.state = "strike";
        bossCombat.timer = bossCombat.definition.reactionFrames;
        setBossMessage("DEFEND!");
    } else if (bossCombat.state === "strike") {
        resolveBossDefense();
    } else if (bossCombat.state === "opening") {
        beginBossRecovery();
    } else if (bossCombat.state === "player-hit") {
        if (bossCombat.comboQueue.length > 0) {
            beginNextComboAttack();
        } else {
            beginBossRecovery();
        }
    } else if (bossCombat.state === "recover") {
        advanceBossPattern();
    } else {
        beginBossRecovery();
    }
}

function drawCombatHealthBar(x, y, width, health, maxHealth, color, label) {

    ctx.fillStyle = "#171717";
    ctx.fillRect(x, y, width, 12);
    ctx.fillStyle = color;
    ctx.fillRect(x + 2, y + 2, (width - 4) * health / maxHealth, 8);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, width, 12);
    ctx.fillStyle = "#ffffff";
    ctx.font = "9px Arial";
    ctx.fillText(label, x, y - 4);
}

function drawCombatFighter(x, y, isBoss, lean, state, attack, progress, scale = 1, style = {}) {

    const armorColor = isBoss ? (style.armorColor || "#6b3030") : getPlayerArmorColor();
    const weaponColor = isBoss ? "#d6b56c" : getPlayerWeaponColor();

    // Player is viewed from behind (foreground), so their weapon swings up toward the boss in the background.
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    let bodyX = 0;
    let bodyY = 0;
    let weaponX = isBoss ? -22 : 24;
    let weaponY = 4;
    let weaponHeight = 58;

    if (!isBoss && state === "dodge-left") {
        const dodgeProgress = easeOutCubic(progress);
        bodyX -= 38 * dodgeProgress;
        weaponX -= 38 * dodgeProgress;
        bodyY += 8 * dodgeProgress;
    }

    if (!isBoss && state === "dodge-right") {
        const dodgeProgress = easeOutCubic(progress);
        bodyX += 38 * dodgeProgress;
        weaponX += 38 * dodgeProgress;
        bodyY += 8 * dodgeProgress;
    }

    if (!isBoss && state === "block") {
        weaponX = 24 - 22 * easeOutCubic(progress);
        weaponY = 4 - 30 * easeOutCubic(progress);
        weaponHeight = 68;
    }

    if (!isBoss && state === "attack") {
        const attackProgress = easeOutCubic(progress);
        bodyY -= 22 * attackProgress;
        weaponX = 24 - 10 * attackProgress;
        weaponY = 4 - 64 * attackProgress;
        weaponHeight = 82;
    }

    if (!isBoss && state === "hit") {
        const recoilProgress = easeOutCubic(progress);
        bodyY += 20 * recoilProgress;
        weaponX -= 12 * recoilProgress;
        weaponY += 16 * recoilProgress;
    }

    if (isBoss && state === "strike") {
        const strikeProgress = easeOutCubic(progress);
        if (attack === "left") {
            weaponX = -42 - 40 * strikeProgress;
            weaponY = 18 - 14 * strikeProgress;
        } else if (attack === "right") {
            weaponX = 34 - 10 * strikeProgress;
            weaponY = 18 - 14 * strikeProgress;
        } else {
            weaponX = -4 + 18 * strikeProgress;
            weaponY = -48 + 52 * strikeProgress;
        }
        weaponHeight = attack === "overhead" ? 92 : 66;
    }

    if (isBoss && state === "tell" && attack === "overhead") {
        weaponX = -4;
        weaponY = 4 - 52 * easeOutCubic(progress);
        weaponHeight = 86;
    }

    if (isBoss && state === "tell" && attack === "left") {
        const tellProgress = easeOutCubic(progress);
        weaponX = -22 - 20 * tellProgress;
        weaponY = 4 + 14 * tellProgress;
    }

    if (isBoss && state === "tell" && attack === "right") {
        const tellProgress = easeOutCubic(progress);
        weaponX = -22 + 56 * tellProgress;
        weaponY = 4 + 14 * tellProgress;
    }

    if (isBoss && state === "opening") {
        const stagger = Math.sin(progress * Math.PI * 2) * 5;
        bodyX += stagger;
        bodyY += 6 + Math.abs(stagger);
        weaponY += 10 + Math.abs(stagger);
    }

    ctx.fillStyle = "#171717";
    ctx.fillRect(bodyX - 22, bodyY + 68, 56, 8);

    ctx.fillStyle = armorColor;
    ctx.fillRect(bodyX - 16, bodyY + 28, 36, 40);
    ctx.fillStyle = isBoss ? "#b77758" : "#d99b72";
    ctx.fillRect(bodyX - 11 + lean, bodyY + 4, 28, 24);

    if (isBoss) {
        ctx.fillStyle = "#211b18";
        ctx.fillRect(bodyX - 14 + lean, bodyY, 34, 10);
        ctx.fillStyle = "#d6d1c4";
        ctx.fillRect(bodyX - 6 + lean, bodyY + 12, 6, 4);
        ctx.fillRect(bodyX + 8 + lean, bodyY + 12, 6, 4);

        if (style.crestColor) {
            ctx.fillStyle = style.crestColor;
            ctx.fillRect(bodyX - 14 + lean, bodyY - 10, 4, 12);
            ctx.fillRect(bodyX + 16 + lean, bodyY - 10, 4, 12);
        }

        if (style.hairColor) {
            ctx.fillStyle = style.hairColor;
            ctx.fillRect(bodyX - 16 + lean, bodyY + 2, 5, 34);
            ctx.fillRect(bodyX + 17 + lean, bodyY + 2, 5, 34);
        }
    } else {
        // Back of the head, no face, since the player is seen from behind.
        ctx.fillStyle = "#211b18";
        ctx.fillRect(bodyX - 10 + lean, bodyY, 28, 9);
        ctx.fillStyle = "#170f0c";
        ctx.fillRect(bodyX - 3 + lean, bodyY + 9, 14, 15);
    }

    ctx.fillStyle = weaponColor;
    ctx.fillRect(weaponX, weaponY, 7, weaponHeight);
    ctx.fillStyle = "#5b3925";
    ctx.fillRect(bodyX - 14, bodyY + 68, 12, 7);
    ctx.fillRect(bodyX + 8, bodyY + 68, 12, 7);

    if (isBoss && state === "strike") {
        ctx.strokeStyle = "#f0c76b";
        ctx.lineWidth = 3 + 5 * progress;
        ctx.beginPath();
        ctx.moveTo(-26, 20);
        ctx.lineTo(
            attack === "left"
                ? -26 - 68 * progress
                : 12 + 46 * progress,
            20 + 40 * progress
        );
        ctx.stroke();
    }

    ctx.restore();
}

function drawBossCombat() {

    const combat = bossCombat;
    const definition = combat.definition;
    const animationProgress = getBossAnimationProgress(combat);

    setCombatAttackReady(combat.state === "opening");

    ctx.fillStyle = "#382b32";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = "#5b3a3b";
    ctx.fillRect(0, 80, GAME_WIDTH, 160);
    ctx.fillStyle = "#76533b";
    ctx.fillRect(0, 178, GAME_WIDTH, 62);
    ctx.fillStyle = "#a77d4f";
    for (let x = 0; x < GAME_WIDTH; x += 32) {
        ctx.fillRect(x, 184, 20, 3);
    }

    // Over-the-shoulder framing: boss looms large in the background, player anchors the foreground.
    const bossX = GAME_WIDTH / 2;
    const bossY = 6;
    const bossScale = 1.55;
    const playerX = GAME_WIDTH / 2;
    const playerY = 148;
    const playerScale = 1.25;

    drawCombatHealthBar(
        104,
        14,
        112,
        combat.bossHealth,
        definition.maxHealth,
        "#b34a4a",
        definition.name.toUpperCase()
    );
    drawCombatHealthBar(
        18,
        214,
        112,
        combat.playerHealth,
        player.maxHealth,
        "#4c9a63",
        "TARO"
    );

    let lean = 0;
    if (combat.state === "tell" || combat.state === "strike") {
        if (combat.attack.attack === "left") {
            lean = -18;
        } else if (combat.attack.attack === "right") {
            lean = 18;
        }
    }

    const playerPose =
        combat.state === "player-attack"
            ? "attack"
            : combat.state === "player-hit"
                ? "hit"
            : combat.state === "tell" || combat.state === "strike" ||
                combat.state === "opening"
                ? combat.response
                : null;

    drawCombatFighter(
        bossX,
        bossY,
        true,
        lean,
        combat.state,
        combat.attack.attack,
        animationProgress,
        bossScale,
        {
            armorColor: definition.armorColor,
            crestColor: definition.crestColor,
            hairColor: definition.hairColor
        }
    );
    drawCombatFighter(
        playerX,
        playerY,
        false,
        0,
        playerPose,
        combat.attack.attack,
        animationProgress,
        playerScale
    );

    const openingRectX = bossX - 34 * bossScale;
    const openingRectY = bossY - 8 * bossScale;
    const openingRectW = 68 * bossScale;
    const openingRectH = 74 * bossScale;

    if (combat.state === "tell") {
        ctx.strokeStyle = "rgba(240, 199, 107, 0.8)";
        ctx.lineWidth = 3;
        ctx.strokeRect(openingRectX, openingRectY, openingRectW, openingRectH);
    } else if (combat.state === "strike") {
        ctx.fillStyle = "rgba(220, 65, 55, 0.35)";
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    } else if (combat.state === "opening") {
        ctx.strokeStyle = "#f0c76b";
        ctx.lineWidth = 4;
        ctx.strokeRect(openingRectX, openingRectY, openingRectW, openingRectH);
        const rayCenterX = bossX;
        const rayCenterY = bossY + 46 * bossScale;
        for (let ray = 0; ray < 8; ray++) {
            const angle = ray * Math.PI / 4;
            ctx.beginPath();
            ctx.moveTo(
                rayCenterX + Math.cos(angle) * 42 * bossScale,
                rayCenterY + Math.sin(angle) * 42 * bossScale
            );
            ctx.lineTo(
                rayCenterX + Math.cos(angle) * 54 * bossScale,
                rayCenterY + Math.sin(angle) * 54 * bossScale
            );
            ctx.stroke();
        }
    }

    if (combat.messageTimer > 0) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "10px Arial";
        ctx.textAlign = "center";
        ctx.fillText(combat.message, 160, 118);
        ctx.textAlign = "left";
    }

    if (combat.hitFlash > 0) {
        ctx.fillStyle = "rgba(210, 70, 55, 0.35)";
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    if (combat.bossHitFlash > 0) {
        ctx.fillStyle = "#f0c76b";
        ctx.font = "bold 18px Georgia";
        ctx.textAlign = "center";
        ctx.fillText("HIT!", bossX, bossY - 12);
        ctx.textAlign = "left";
    }

    if (gameMode === "boss-result") {
        ctx.fillStyle = "rgba(23, 23, 23, 0.9)";
        ctx.fillRect(36, 76, 248, 104);
        ctx.strokeStyle = "#d6b56c";
        ctx.strokeRect(36, 76, 248, 104);
        ctx.fillStyle = "#f0c76b";
        ctx.font = "bold 16px Georgia";
        ctx.textAlign = "center";
        ctx.fillText(
            combat.result === "victory" ? "VICTORY" : "DEFEAT",
            160,
            105
        );
        ctx.fillStyle = "#ffffff";
        ctx.font = "10px Arial";
        const resultText = combat.result === "victory"
            ? definition.victory[0]
            : definition.defeat[0];
        const resultLines = wrapTextLines(resultText, 220);
        resultLines.forEach((resultLine, index) => {
            ctx.fillText(resultLine, 160, 122 + index * 13);
        });
        ctx.fillStyle = "#aaaaaa";
        ctx.fillText(
            combat.result === "victory"
                ? "Press Space to return"
                : "Press R or Space to retry",
            160,
            122 + resultLines.length * 13 + 12
        );
        ctx.textAlign = "left";
    }
}
