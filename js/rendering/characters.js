// ========================================
// DRAW NPC
// ========================================

function drawNPC() {

    const x = Math.round(npc.x);
    const y = Math.round(npc.y);

    // Shadow
    ctx.fillStyle = "#29402a";

    ctx.fillRect(
        x + 1,
        y + 17,
        14,
        3
    );

    // Body
    ctx.fillStyle = "#76533b";

    ctx.fillRect(
        x + 2,
        y + 8,
        12,
        10
    );

    // Head
    ctx.fillStyle = "#c98f6b";

    ctx.fillRect(
        x + 4,
        y + 3,
        8,
        7
    );

    // Hair
    ctx.fillStyle = "#30231d";

    ctx.fillRect(
        x + 3,
        y + 1,
        10,
        5
    );

    // Face
    ctx.fillStyle = "#211b18";
    ctx.fillRect(x + 5, y + 6, 2, 2);
    ctx.fillRect(x + 9, y + 6, 2, 2);
    ctx.fillStyle = "#ad6f52";
    ctx.fillRect(x + 8, y + 8, 2, 1);
    ctx.fillStyle = "#6b3b38";
    ctx.fillRect(x + 7, y + 10, 4, 1);

    // Walking stick
    ctx.fillStyle = "#68462d";

    ctx.fillRect(
        x + 14,
        y + 5,
        2,
        15
    );
}


// ========================================
// DRAW TARO
// ========================================

function drawTaro() {

    const x = Math.round(player.x);
    const y = Math.round(player.y);

    const frame = player.animationFrame;
    const armorColor = getPlayerArmorColor();
    const weaponColor = getPlayerWeaponColor();


    // ------------------------------------
    // Walking offset
    // ------------------------------------

    let legOffset = 0;

    if (frame === 1) {
        legOffset = -2;
    }

    if (frame === 2) {
        legOffset = 2;
    }


    // ------------------------------------
    // Shadow
    // ------------------------------------

    ctx.fillStyle = "#29402a";

    ctx.fillRect(
        x + 4,
        y + 20,
        16,
        3
    );


    // ------------------------------------
    // Hair
    // ------------------------------------

    ctx.fillStyle = "#211b18";

    ctx.fillRect(
        x + 7,
        y + 2,
        10,
        7
    );


    // ------------------------------------
    // Face
    // ------------------------------------

    ctx.fillStyle = "#d99b72";

    ctx.fillRect(
        x + 8,
        y + 6,
        8,
        7
    );


    // ------------------------------------
    // Body
    // ------------------------------------

    ctx.fillStyle = armorColor;

    ctx.fillRect(
        x + 6,
        y + 12,
        12,
        8
    );


    // ------------------------------------
    // Belt
    // ------------------------------------

    ctx.fillStyle = "#5b3925";

    ctx.fillRect(
        x + 6,
        y + 17,
        12,
        3
    );


    // ------------------------------------
    // Legs
    // ------------------------------------

    ctx.fillStyle = "#292d38";

    ctx.fillRect(
        x + 7,
        y + 20 + legOffset,
        4,
        3
    );

    ctx.fillRect(
        x + 13,
        y + 20 - legOffset,
        4,
        3
    );


    // ------------------------------------
    // Direction details
    // ------------------------------------

    if (player.direction === "down") {

        ctx.fillStyle = "#1d1715";

        ctx.fillRect(
            x + 9,
            y + 8,
            2,
            2
        );

        ctx.fillRect(
            x + 13,
            y + 8,
            2,
            2
        );
    }


    if (player.direction === "up") {

        ctx.fillStyle = "#211b18";

        ctx.fillRect(
            x + 6,
            y + 5,
            12,
            8
        );
    }


    if (player.direction === "left") {

        ctx.fillStyle = "#d99b72";

        ctx.fillRect(
            x + 6,
            y + 7,
            7,
            6
        );

        ctx.fillStyle = "#211b18";

        ctx.fillRect(
            x + 5,
            y + 3,
            9,
            5
        );
    }


    if (player.direction === "right") {

        ctx.fillStyle = "#d99b72";

        ctx.fillRect(
            x + 11,
            y + 7,
            7,
            6
        );

        ctx.fillStyle = "#211b18";

        ctx.fillRect(
            x + 10,
            y + 3,
            9,
            5
        );
    }


    // ------------------------------------
    // Sword
    // ------------------------------------

    ctx.fillStyle = weaponColor;

    if (player.direction === "left") {

        ctx.fillRect(
            x + 2,
            y + 11,
            3,
            12
        );

    } else if (player.direction === "right") {

        ctx.fillRect(
            x + 19,
            y + 11,
            3,
            12
        );

    } else {

        ctx.fillRect(
            x + 18,
            y + 12,
            3,
            9
        );
    }
}

function drawRegionalNPC() {

    const regionalNPC = regionalNPCs.find(
        (interaction) => interaction.scene === currentScene
    );

    if (!regionalNPC) {
        return;
    }

    const x = regionalNPC.x;
    const y = regionalNPC.y;

    ctx.fillStyle = "#29402a";
    ctx.fillRect(x + 1, y + 17, 14, 3);

    ctx.fillStyle = "#76533b";
    ctx.fillRect(x + 2, y + 8, 12, 10);

    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(x + 4, y + 3, 8, 7);

    ctx.fillStyle = "#30231d";
    ctx.fillRect(x + 3, y + 1, 10, 5);

    // Face
    ctx.fillStyle = "#211b18";
    ctx.fillRect(x + 5, y + 6, 2, 2);
    ctx.fillRect(x + 9, y + 6, 2, 2);
    ctx.fillStyle = "#ad6f52";
    ctx.fillRect(x + 8, y + 8, 2, 1);
    ctx.fillStyle = "#6b3b38";
    ctx.fillRect(x + 7, y + 10, 4, 1);

    if (currentScene === "hakodate") {
        ctx.fillStyle = "#d8c08a";
        ctx.fillRect(x + 1, y, 14, 3);
        ctx.fillRect(x + 4, y - 2, 8, 2);
    }

    if (currentScene === "aomori") {
        ctx.fillStyle = "#6b4b3a";
        ctx.fillRect(x + 2, y, 12, 3);
        ctx.fillRect(x + 4, y - 1, 8, 2);
    }

    if (currentScene === "sakata") {
        ctx.fillStyle = "#c49b4f";
        ctx.fillRect(x + 1, y, 14, 2);
        ctx.fillRect(x + 4, y - 2, 8, 2);
    }
}

function drawDaimyo() {

    const x = LABYRINTH_DAIMYO.x;
    const y = LABYRINTH_DAIMYO.y;

    ctx.fillStyle = "#29402a";
    ctx.fillRect(x - 2, y + 21, 20, 3);

    ctx.fillStyle = "#2b3f6b";
    ctx.fillRect(x, y + 10, 16, 12);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(x + 6, y + 10, 4, 12);

    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(x + 4, y + 4, 8, 7);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(x + 5, y + 7, 2, 2);
    ctx.fillRect(x + 9, y + 7, 2, 2);

    // Helmet with crest
    ctx.fillStyle = "#1f2a47";
    ctx.fillRect(x + 2, y + 1, 12, 5);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(x + 1, y - 3, 2, 5);
    ctx.fillRect(x + 13, y - 3, 2, 5);
}

function drawYakuzaSprite(x, y, suit = "#1f1f2b") {

    ctx.fillStyle = "rgba(25, 22, 18, 0.35)";
    ctx.fillRect(x + 1, y + 17, 14, 3);
    ctx.fillStyle = suit;
    ctx.fillRect(x + 2, y + 8, 12, 10);
    ctx.fillStyle = "#e7e7e7";
    ctx.fillRect(x + 6, y + 8, 4, 6);
    ctx.fillStyle = "#b3261e";
    ctx.fillRect(x + 7, y + 9, 2, 5);
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(x + 4, y + 3, 8, 7);
    ctx.fillStyle = "#141016";
    ctx.fillRect(x + 3, y, 10, 5);
    ctx.fillStyle = "#0a0a0e";
    ctx.fillRect(x + 4, y + 5, 8, 2);
}

function drawGardenPerson(x, y, tunic, hat) {

    ctx.fillStyle = "rgba(20, 16, 12, 0.3)";
    ctx.fillRect(x + 1, y + 17, 15, 3);
    ctx.fillStyle = tunic;
    ctx.fillRect(x + 2, y + 8, 12, 10);
    ctx.fillStyle = "#d2aa84";
    ctx.fillRect(x + 4, y + 3, 8, 7);
    ctx.fillStyle = hat;
    ctx.fillRect(x + 2, y, 12, 4);
    ctx.fillRect(x + 4, y - 2, 8, 3);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(x + 5, y + 6, 2, 2);
    ctx.fillRect(x + 9, y + 6, 2, 2);
}

function drawGorgeGuide() {

    const x = 104;
    const y = 136;

    ctx.fillStyle = "#29402a";
    ctx.fillRect(x + 1, y + 17, 14, 3);
    ctx.fillStyle = "#5c7a52";
    ctx.fillRect(x + 2, y + 8, 12, 10);
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(x + 4, y + 3, 8, 7);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(x + 5, y + 6, 2, 2);
    ctx.fillRect(x + 9, y + 6, 2, 2);
    ctx.fillStyle = "#6b4b3a";
    ctx.fillRect(x + 2, y, 12, 3);
    ctx.fillRect(x + 4, y - 1, 8, 2);
}

function drawFishermen() {

    [...hakodateFishermen, { ...hakodateStoryteller, shirt: "#8a4a3a" }].forEach(({ x, y, shirt }) => {
        ctx.fillStyle = "#29402a";
        ctx.fillRect(x + 1, y + 17, 14, 3);

        ctx.fillStyle = shirt;
        ctx.fillRect(x + 2, y + 8, 12, 10);

        ctx.fillStyle = "#c98f6b";
        ctx.fillRect(x + 4, y + 3, 8, 7);

        ctx.fillStyle = "#211b18";
        ctx.fillRect(x + 5, y + 6, 2, 2);
        ctx.fillRect(x + 9, y + 6, 2, 2);

        ctx.fillStyle = "#d8c08a";
        ctx.fillRect(x + 1, y, 14, 3);
        ctx.fillRect(x + 4, y - 2, 8, 2);
    });

    const brotherX = 320;
    const brotherY = 80;

    ctx.fillStyle = "#29402a";
    ctx.fillRect(brotherX + 1, brotherY + 17, 14, 3);
    ctx.fillStyle = "#4a4650";
    ctx.fillRect(brotherX + 2, brotherY + 8, 12, 10);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(brotherX + 2, brotherY + 14, 12, 3);
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(brotherX + 4, brotherY + 3, 8, 7);
    ctx.fillStyle = "#30231d";
    ctx.fillRect(brotherX + 2, brotherY, 12, 4);
    ctx.fillRect(brotherX + 4, brotherY - 2, 8, 3);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(brotherX + 5, brotherY + 6, 2, 2);
    ctx.fillRect(brotherX + 9, brotherY + 6, 2, 2);
}

function drawLadyDaimyo() {

    const x = 152;
    const y = 64;

    ctx.fillStyle = "rgba(25, 22, 18, 0.35)";
    ctx.fillRect(x - 2, y + 21, 20, 3);

    ctx.fillStyle = "#1a1214";
    ctx.fillRect(x + 1, y + 4, 14, 20);

    ctx.fillStyle = "#8c2f39";
    ctx.fillRect(x, y + 10, 16, 12);
    ctx.fillStyle = "#e7edf0";
    ctx.fillRect(x + 6, y + 10, 4, 12);

    ctx.fillStyle = "#e0b090";
    ctx.fillRect(x + 4, y + 4, 8, 7);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(x + 5, y + 7, 2, 2);
    ctx.fillRect(x + 9, y + 7, 2, 2);

    ctx.fillStyle = "#c9ced4";
    ctx.fillRect(x + 2, y + 1, 12, 5);
    ctx.fillStyle = "#e7edf0";
    ctx.fillRect(x + 1, y - 3, 2, 5);
    ctx.fillRect(x + 13, y - 3, 2, 5);
}

function drawBusanPerformer(x, y, coat, trim) {

    ctx.fillStyle = "#342830";
    ctx.fillRect(x + 1, y + 17, 14, 3);
    ctx.fillStyle = coat;
    ctx.fillRect(x + 2, y + 8, 12, 10);
    ctx.fillStyle = trim;
    ctx.fillRect(x + 1, y + 8, 14, 2);
    ctx.fillRect(x + 6, y + 8, 3, 10);
    ctx.fillStyle = "#d6a981";
    ctx.fillRect(x + 4, y + 2, 8, 7);
    ctx.fillStyle = "#24202a";
    ctx.fillRect(x + 3, y, 10, 4);
    ctx.fillRect(x + 4, y + 5, 2, 1);
    ctx.fillRect(x + 10, y + 5, 2, 1);
}

function drawShipCrewMember(x, y, coatColor, hatColor) {

    ctx.fillStyle = "#47342a";
    ctx.fillRect(x + 1, y + 17, 14, 3);
    ctx.fillStyle = coatColor;
    ctx.fillRect(x + 2, y + 8, 12, 10);
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(x + 4, y + 3, 8, 7);
    ctx.fillStyle = hatColor;
    ctx.fillRect(x + 2, y + 1, 12, 4);
    ctx.fillRect(x + 4, y - 1, 8, 3);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(x + 5, y + 6, 2, 2);
    ctx.fillRect(x + 9, y + 6, 2, 2);
}

function drawFormerComrade(x = 232, y = 144) {

    ctx.fillStyle = "rgba(25, 22, 18, 0.35)";
    ctx.fillRect(x - 2, y + 21, 20, 3);
    ctx.fillStyle = "#343b47";
    ctx.fillRect(x, y + 9, 16, 13);
    ctx.fillStyle = "#a3453d";
    ctx.fillRect(x + 2, y + 11, 12, 4);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(x + 7, y + 9, 2, 13);
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(x + 4, y + 3, 8, 7);
    ctx.fillStyle = "#1e1a1b";
    ctx.fillRect(x + 3, y, 10, 5);
    ctx.fillRect(x + 6, y - 5, 5, 6);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(x + 5, y + 6, 2, 2);
    ctx.fillRect(x + 9, y + 6, 2, 2);
    ctx.fillStyle = "#777d83";
    ctx.fillRect(x + 15, y + 8, 2, 16);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(x + 14, y + 8, 4, 2);
}
