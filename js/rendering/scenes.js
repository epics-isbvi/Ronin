function drawIndoorScene() {

    ctx.fillStyle = "#b99b75";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.fillStyle = "#d4bd91";
    ctx.fillRect(16, 16, GAME_WIDTH - 32, GAME_HEIGHT - 32);

    ctx.fillStyle = "#76533b";
    ctx.fillRect(0, 0, GAME_WIDTH, 16);
    ctx.fillRect(0, GAME_HEIGHT - 16, GAME_WIDTH, 16);
    ctx.fillRect(0, 0, 16, GAME_HEIGHT);
    ctx.fillRect(GAME_WIDTH - 16, 0, 16, GAME_HEIGHT);

    // Bed
    ctx.fillStyle = "#573b32";
    ctx.fillRect(64, 48, 64, 24);
    ctx.fillStyle = "#e6d9b8";
    ctx.fillRect(72, 52, 52, 16);
    ctx.fillStyle = "#9e5c52";
    ctx.fillRect(64, 48, 12, 24);

    // Chest
    ctx.fillStyle = worldState.flags["fathers-sword-found"]
        ? "#5c4933"
        : "#8c5c32";
    ctx.fillRect(208, 48, 48, 32);
    ctx.fillStyle = "#c28b45";
    ctx.fillRect(208, 60, 48, 4);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(230, 60, 4, 6);

    // Table and chairs
    ctx.fillStyle = "#68462d";
    ctx.fillRect(96, 128, 64, 32);
    ctx.fillRect(88, 136, 8, 20);
    ctx.fillRect(160, 136, 8, 20);
    ctx.fillStyle = "#8c5c38";
    ctx.fillRect(104, 136, 48, 16);

    ctx.fillStyle = "#68462d";
    ctx.fillRect(192, 128, 32, 32);
    ctx.fillStyle = "#8c5c38";
    ctx.fillRect(196, 132, 24, 8);

    if (!worldState.flags["former-comrade-mentioned"]) {
        ctx.fillStyle = "#e4d7b8";
        ctx.fillRect(150, 88, 18, 12);
        ctx.fillStyle = "#8c5c38";
        ctx.fillRect(152, 91, 13, 1);
        ctx.fillRect(152, 94, 10, 1);
        ctx.fillStyle = "#c2a15c";
        ctx.fillRect(164, 87, 5, 2);
    }

    // Exit door
    ctx.fillStyle = "#2b1c1a";
    ctx.fillRect(144, 192, 32, 16);
}

function drawPickupAnimation() {

    if (!pickupAnimation) {
        return;
    }

    const bob = Math.sin(pickupAnimation.timer / 6) * 2;
    const worldX = player.x + player.width / 2;
    const worldY = player.y - 26 + bob;
    const scrolls = regionalMaps[currentScene] || scrollingScenes[currentScene];
    const x = Math.round(
        worldX - (scrolls ? camera.x : 0)
    );
    const itemY = Math.round(
        worldY - (scrolls ? camera.y : 0)
    );

    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(x - 2, itemY - 5, 4, 10);

    if (pickupAnimation.item === "fathers-sword") {
        ctx.fillStyle = "#e7edf0";
        ctx.fillRect(x - 2, itemY - 18, 4, 14);
        ctx.fillStyle = "#6b3f2a";
        ctx.fillRect(x - 5, itemY - 5, 10, 3);
    } else {
        ctx.fillStyle = "#f0c76b";
        ctx.fillRect(x - 7, itemY - 15, 14, 7);
        ctx.fillStyle = "#8a542f";
        ctx.fillRect(x - 5, itemY - 13, 10, 3);
        ctx.fillStyle = "#f0c76b";
        ctx.fillRect(x + 2, itemY - 12, 5, 3);
    }

    ctx.fillStyle = "rgba(23, 23, 23, 0.92)";
    ctx.fillRect(56, 24, 208, 28);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 1;
    ctx.strokeRect(56, 24, 208, 28);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";
    ctx.fillText(`Obtained: ${getItemName(pickupAnimation.item)}`, 160, 42);
    ctx.textAlign = "left";
}

function drawGoryokaku() {

    const { x: centerX, y: centerY } = goryokaku;

    const tracePolygon = (polygon, offsetX = 0, offsetY = 0) => {
        ctx.beginPath();
        polygon.forEach((point, index) => {
            if (index === 0) {
                ctx.moveTo(point.x + offsetX, point.y + offsetY);
            } else {
                ctx.lineTo(point.x + offsetX, point.y + offsetY);
            }
        });
        ctx.closePath();
    };

    const scaledStar = (scale) => buildStarPolygon(
        centerX,
        centerY,
        goryokaku.outerRadius * scale,
        goryokaku.innerRadius * scale
    );

    ctx.fillStyle = "rgba(25, 22, 18, 0.35)";
    tracePolygon(goryokakuStar, 3, 4);
    ctx.fill();

    // Earthen ramparts
    ctx.fillStyle = "#6f8a58";
    tracePolygon(goryokakuStar);
    ctx.fill();
    ctx.strokeStyle = "#3f5237";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Stone wall line
    ctx.strokeStyle = "#b9b6aa";
    ctx.lineWidth = 1;
    tracePolygon(scaledStar(0.82));
    ctx.stroke();

    // Inner courtyard
    ctx.fillStyle = "#9a9588";
    tracePolygon(scaledStar(0.55));
    ctx.fill();

    // Central keep
    ctx.fillStyle = "#5c4938";
    ctx.fillRect(centerX - 12, centerY - 10, 24, 16);
    ctx.fillStyle = "#7d6650";
    ctx.fillRect(centerX - 10, centerY - 8, 20, 3);
    ctx.fillStyle = "#b38c60";
    ctx.fillRect(centerX - 8, centerY + 2, 16, 4);

    // Gate in the south wall
    ctx.fillStyle = "#c9c4b4";
    ctx.fillRect(199, 117, 18, 14);
    ctx.fillStyle = "#2b1c1a";
    ctx.fillRect(202, 121, 12, 10);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(211, 126, 2, 2);
}

function drawLabyrinth() {

    const firstColumn = Math.max(0, Math.floor(camera.x / TILE_SIZE));
    const lastColumn = Math.min(
        LABYRINTH_WIDTH - 1,
        Math.ceil((camera.x + GAME_WIDTH) / TILE_SIZE)
    );
    const firstRow = Math.max(0, Math.floor(camera.y / TILE_SIZE));
    const lastRow = Math.min(
        LABYRINTH_HEIGHT - 1,
        Math.ceil((camera.y + GAME_HEIGHT) / TILE_SIZE)
    );

    for (let row = firstRow; row <= lastRow; row++) {
        for (let column = firstColumn; column <= lastColumn; column++) {

            const x = column * TILE_SIZE;
            const y = row * TILE_SIZE;

            if (labyrinthMap[row][column] === 1) {
                ctx.fillStyle = "#2c2832";
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = "#3b3642";
                ctx.fillRect(x + 1, y + 1, 14, 6);
                ctx.fillRect(x + 1, y + 9, 14, 6);
                continue;
            }

            const inHall = row <= LABYRINTH_HALL_BOTTOM;

            ctx.fillStyle = inHall ? "#9b9f62" : "#8a6a4a";
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = inHall ? "#7f834d" : "#6f5339";

            if (inHall) {
                ctx.fillRect(x, y + 15, TILE_SIZE, 1);
                ctx.fillRect(x + 15, y, 1, TILE_SIZE);
            } else {
                ctx.fillRect(x, y + 7 + Math.floor(pseudoRandom(x, y) * 3), TILE_SIZE, 1);
            }

            if (inHall && (column === 11 || column === 12)) {
                ctx.fillStyle = "#7a2f2f";
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = "#d6b56c";
                ctx.fillRect(column === 11 ? x : x + 15, y, 1, TILE_SIZE);
            }
        }
    }

    // Exit door set into the south wall
    ctx.fillStyle = "#4a3326";
    ctx.fillRect(LABYRINTH_EXIT.x, LABYRINTH_EXIT.y + TILE_SIZE, LABYRINTH_EXIT.width, TILE_SIZE);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(LABYRINTH_EXIT.x + 14, LABYRINTH_EXIT.y + TILE_SIZE + 6, 4, 3);

    if (worldState.flags["agent-k-maze-chamber-open"]) {
        ctx.fillStyle = "#18191a";
        ctx.fillRect(168, LABYRINTH_START.y - 8, 32, 24);
        ctx.fillStyle = "#8b806b";
        ctx.fillRect(166, LABYRINTH_START.y - 10, 36, 3);
        ctx.fillStyle = "#d6b56c";
        ctx.fillRect(168, LABYRINTH_START.y + 14, 32, 2);
    }

    drawDaimyo();
}

function drawFormerComradeRecord(x, y) {

    ctx.fillStyle = "#46382b";
    ctx.fillRect(x - 1, y + 2, 17, 12);
    ctx.fillStyle = "#e5d7b5";
    ctx.fillRect(x, y, 14, 11);
    ctx.fillStyle = "#8d5848";
    ctx.fillRect(x + 2, y + 2, 4, 1);
    ctx.fillStyle = "#827663";
    ctx.fillRect(x + 2, y + 5, 9, 1);
    ctx.fillRect(x + 2, y + 8, 6, 1);
}

function drawWarehouse() {

    for (let row = 0; row < WAREHOUSE_HEIGHT; row++) {
        for (let column = 0; column < WAREHOUSE_WIDTH; column++) {

            const x = column * TILE_SIZE;
            const y = row * TILE_SIZE;

            if (warehouseMap[row][column] === 1) {
                const isBorder = row === 0 || row === WAREHOUSE_HEIGHT - 1 ||
                    column === 0 || column === WAREHOUSE_WIDTH - 1;

                if (isBorder) {
                    ctx.fillStyle = "#2a2224";
                    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                    ctx.fillStyle = "#3a2f32";
                    ctx.fillRect(x + 1, y + 1, 14, 6);
                    ctx.fillRect(x + 1, y + 9, 14, 6);
                } else {
                    ctx.fillStyle = "#6b4630";
                    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                    ctx.fillStyle = "#8c5c38";
                    ctx.fillRect(x, y + 2, TILE_SIZE, 2);
                    ctx.fillRect(x, y + 9, TILE_SIZE, 2);
                    ctx.fillStyle = "#c9a86a";
                    ctx.fillRect(x + 3, y + 4, 4, 4);
                    ctx.fillRect(x + 9, y + 11, 4, 4);
                }
            } else {
                ctx.fillStyle = "#9a7b55";
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = "#85683f";
                ctx.fillRect(x, y + 15, TILE_SIZE, 1);

                if (pseudoRandom(x, y) < 0.3) {
                    ctx.fillRect(x + 4, y + 6, 6, 1);
                }
            }
        }
    }

    WAREHOUSE_GOALS.forEach((goal) => {
        ctx.fillStyle = "rgba(214, 181, 108, 0.25)";
        ctx.fillRect(goal.column * TILE_SIZE, goal.row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = "#d6b56c";
        ctx.lineWidth = 2;
        ctx.strokeRect(goal.column * TILE_SIZE + 2, goal.row * TILE_SIZE + 2, 12, 12);
    });

    const solved = worldState.flags["warehouse-trapdoor-found"];

    if (solved) {
        ctx.fillStyle = "#6b4630";
        ctx.fillRect(144, 16, 32, 16);
        ctx.fillStyle = "#2b1c1a";
        ctx.fillRect(147, 19, 26, 10);
        ctx.fillStyle = "#d6b56c";
        ctx.fillRect(158, 22, 4, 4);
    } else {
        ctx.fillStyle = "#5a4438";
        ctx.fillRect(24, 192, 16, 16);
        ctx.fillStyle = "#8a4d3c";
        ctx.fillRect(30, 186, 4, 14);
    }

    ctx.fillStyle = "#2b1c1a";
    ctx.fillRect(144, 208, 32, 16);

    warehouse.bales.forEach((bale) => {
        const x = Math.round(bale.drawX);
        const y = Math.round(bale.drawY);

        ctx.fillStyle = "#c9a86a";
        ctx.fillRect(x + 1, y + 1, 14, 14);
        ctx.fillStyle = "#dcc48a";
        ctx.fillRect(x + 2, y + 2, 12, 2);
        ctx.fillStyle = "#8a6a3a";
        ctx.fillRect(x + 1, y + 6, 14, 1);
        ctx.fillRect(x + 1, y + 11, 14, 1);
    });

    if (!solved) {
        warehouse.thugs.forEach((thug) => {
            const centerX = thug.x + 8;
            const centerY = thug.y + 10;
            const length = getThugViewLength(thug);

            ctx.fillStyle = "rgba(255, 215, 90, 0.22)";
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(centerX + thug.dir * length, centerY - 16);
            ctx.lineTo(centerX + thug.dir * length, centerY + 16);
            ctx.closePath();
            ctx.fill();

            drawYakuzaSprite(Math.round(thug.x), Math.round(thug.y));
        });
    }
}

function drawWarehouseHud() {

    if (!warehouseMessage || warehouseMessage.timer <= 0) {
        return;
    }

    ctx.fillStyle = "rgba(23, 23, 23, 0.9)";
    ctx.fillRect(20, 196, 280, 24);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 196, 280, 24);
    ctx.fillStyle = "#ffffff";
    ctx.font = "10px Arial";
    ctx.textAlign = "center";
    ctx.fillText(warehouseMessage.text, 160, 212);
    ctx.textAlign = "left";
}

function drawYakuzaRoom() {

    ctx.fillStyle = "#241c1e";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = "#3a2f32";
    ctx.fillRect(16, 16, GAME_WIDTH - 32, GAME_HEIGHT - 32);

    ctx.fillStyle = "#6a7a48";
    ctx.fillRect(72, 40, 176, 150);
    ctx.fillStyle = "#58673a";
    for (let lineX = 72; lineX < 248; lineX += 44) {
        ctx.fillRect(lineX, 40, 1, 150);
    }
    for (let lineY = 40; lineY < 190; lineY += 30) {
        ctx.fillRect(72, lineY, 176, 1);
    }

    ctx.fillStyle = "#5c3a2a";
    ctx.fillRect(136, 76, 48, 14);
    ctx.fillStyle = "#e7edf0";
    ctx.fillRect(144, 72, 4, 6);
    ctx.fillRect(172, 72, 4, 6);

    drawYakuzaSprite(152, 64, "#4a2a5a");
    drawYakuzaSprite(104, 64);
    drawYakuzaSprite(200, 64);

    ctx.fillStyle = "#6b4630";
    ctx.fillRect(150, 192, 3, 16);
    ctx.fillRect(167, 192, 3, 16);
    for (let rung = 194; rung < 208; rung += 4) {
        ctx.fillRect(150, rung, 20, 2);
    }
}

function drawKanazawaCastle() {

    const { x, y, width } = KANAZAWA_CASTLE;

    ctx.fillStyle = "rgba(25, 22, 18, 0.3)";
    ctx.fillRect(x + 4, y + 6, width, 56);

    ctx.fillStyle = "#8a8478";
    ctx.fillRect(x, y + 24, width, 32);
    ctx.fillStyle = "#757066";
    for (let stoneX = x; stoneX < x + width; stoneX += 16) {
        ctx.fillRect(stoneX, y + 24, 1, 32);
    }
    ctx.fillRect(x, y + 40, width, 1);

    ctx.fillStyle = "#ece8dc";
    ctx.fillRect(x, y, width, 24);
    ctx.fillStyle = "#5a5a62";
    for (let windowX = x + 8; windowX < x + width - 8; windowX += 24) {
        ctx.fillRect(windowX, y + 8, 8, 8);
    }

    ctx.fillStyle = "#9aa0a8";
    ctx.fillRect(x - 6, y - 12, width + 12, 14);
    ctx.fillStyle = "#b8bdc4";
    ctx.fillRect(x - 6, y - 12, width + 12, 2);

    ctx.fillStyle = "#ece8dc";
    ctx.fillRect(x + 80, y - 28, 64, 16);
    ctx.fillStyle = "#5a5a62";
    ctx.fillRect(x + 106, y - 24, 12, 8);
    ctx.fillStyle = "#9aa0a8";
    ctx.fillRect(x + 74, y - 40, 76, 14);
    ctx.fillStyle = "#b8bdc4";
    ctx.fillRect(x + 74, y - 40, 76, 2);

    ctx.fillStyle = "#4a3326";
    ctx.fillRect(304, 112, 32, 32);
    ctx.fillStyle = "#2b1c1a";
    ctx.fillRect(312, 122, 16, 22);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(310, 118, 20, 3);
}

function drawKanazawaTeaRoom() {

    ctx.fillStyle = "#4a3324";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Gold-leaf back wall with painted pines
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(16, 16, 288, 56);
    ctx.fillStyle = "#c19a4a";
    for (let panelX = 16; panelX < 304; panelX += 48) {
        ctx.fillRect(panelX, 16, 2, 56);

        if (panelX < 112 || panelX > 192) {
            ctx.fillStyle = "#3d5a3f";
            ctx.fillRect(panelX + 22, 44, 4, 22);
            ctx.beginPath();
            ctx.moveTo(panelX + 12, 48);
            ctx.lineTo(panelX + 24, 26);
            ctx.lineTo(panelX + 36, 48);
            ctx.fill();
            ctx.fillStyle = "#c19a4a";
        }
    }

    // Alcove with hanging scroll
    ctx.fillStyle = "#2b1c1a";
    ctx.fillRect(132, 20, 56, 48);
    ctx.fillStyle = "#e7e3d6";
    ctx.fillRect(148, 24, 24, 34);
    ctx.fillStyle = "#1a1214";
    ctx.fillRect(158, 28, 4, 22);
    ctx.fillRect(152, 36, 16, 2);
    ctx.fillStyle = "#6b4630";
    ctx.fillRect(146, 58, 28, 6);

    ctx.fillStyle = "#a8b070";
    ctx.fillRect(16, 72, 288, 152);
    ctx.fillStyle = "#8c9658";
    for (let lineY = 72; lineY < 224; lineY += 38) {
        ctx.fillRect(16, lineY, 288, 1);
    }
    for (let lineX = 16; lineX < 304; lineX += 72) {
        ctx.fillRect(lineX, 72, 1, 152);
    }

    // Tea master, hearth and kettle
    ctx.fillStyle = "rgba(25, 22, 18, 0.35)";
    ctx.fillRect(151, 97, 18, 3);
    ctx.fillStyle = "#7a4a6a";
    ctx.fillRect(152, 86, 16, 12);
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(156, 79, 8, 7);
    ctx.fillStyle = "#d8d8d8";
    ctx.fillRect(155, 76, 10, 5);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(157, 82, 2, 2);
    ctx.fillRect(161, 82, 2, 2);

    drawKanazawaDaimyo();

    ctx.fillStyle = "#5c3a2a";
    ctx.fillRect(136, 100, 48, 14);
    ctx.fillStyle = "#2b2b30";
    ctx.fillRect(144, 92, 12, 10);
    ctx.fillStyle = "#e7e3d6";
    ctx.fillRect(166, 96, 8, 5);

    // Stone basin
    ctx.fillStyle = "#8a8478";
    ctx.fillRect(40, 150, 24, 20);
    ctx.fillStyle = "#3f7f9a";
    ctx.fillRect(44, 154, 16, 10);
    ctx.fillStyle = "#b08a52";
    ctx.fillRect(58, 148, 10, 2);

    // Cushion
    ctx.fillStyle = "#6a3a5a";
    ctx.fillRect(146, 142, 28, 20);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(146, 142, 28, 2);
    ctx.fillRect(146, 160, 28, 2);

    // Shoji to the garden
    ctx.fillStyle = "#e7e3d6";
    ctx.fillRect(304, 96, 16, 48);
    ctx.fillStyle = "#8a7a5a";
    ctx.fillRect(304, 108, 16, 1);
    ctx.fillRect(304, 120, 16, 1);
    ctx.fillRect(304, 132, 16, 1);
    ctx.fillRect(311, 96, 1, 48);

    ctx.fillStyle = "#2b1c1a";
    ctx.fillRect(144, 208, 32, 16);
}

function drawKanazawaDaimyo() {

    const x = 220;
    const y = 82;

    ctx.fillStyle = "rgba(25, 22, 18, 0.35)";
    ctx.fillRect(x - 2, y + 21, 20, 3);

    ctx.fillStyle = "#42364f";
    ctx.fillRect(x, y + 10, 16, 12);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(x + 6, y + 10, 4, 12);

    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(x + 4, y + 4, 8, 7);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(x + 5, y + 7, 2, 2);
    ctx.fillRect(x + 9, y + 7, 2, 2);

    ctx.fillStyle = "#27232d";
    ctx.fillRect(x + 2, y + 1, 12, 5);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(x + 7, y - 5, 2, 7);
    ctx.fillRect(x + 3, y - 1, 10, 2);

    ctx.fillStyle = "#5c4938";
    ctx.fillRect(x + 15, y + 8, 2, 16);
    ctx.fillStyle = "#dfe4ea";
    ctx.fillRect(x + 14, y + 7, 4, 2);
}

function drawKenrokuen() {

    ctx.fillStyle = "#6a8f4f";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = "#5d8244";
    for (let moss = 16; moss < 304; moss += 16) {
        for (let mossY = 16; mossY < 224; mossY += 16) {
            if (pseudoRandom(moss, mossY) < 0.25) {
                ctx.fillRect(moss + 4, mossY + 6, 4, 2);
            }
        }
    }

    ctx.fillStyle = "#8a8478";
    ctx.fillRect(0, 0, GAME_WIDTH, 16);
    ctx.fillRect(0, 224, GAME_WIDTH, 16);
    ctx.fillRect(0, 0, 16, GAME_HEIGHT);
    ctx.fillRect(304, 0, 16, GAME_HEIGHT);

    ctx.fillStyle = "#b9ad92";
    ctx.fillRect(136, 150, 48, 74);
    ctx.fillRect(40, 150, 240, 26);

    // Kasumigaike pond
    ctx.fillStyle = "#3f7f9a";
    ctx.beginPath();
    ctx.ellipse(160, 108, 70, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7fb6c9";
    ctx.fillRect(110, 100, 24, 1);
    ctx.fillRect(170, 118, 28, 1);
    ctx.fillStyle = "#4d7a4a";
    ctx.fillRect(130, 112, 8, 4);
    ctx.fillRect(186, 98, 8, 4);

    // Two-legged stone lantern
    ctx.fillStyle = "rgba(25, 22, 18, 0.3)";
    ctx.fillRect(231, 140, 16, 4);
    ctx.fillStyle = "#a8a39a";
    ctx.fillRect(232, 118, 12, 4);
    ctx.fillRect(234, 122, 8, 8);
    ctx.fillRect(232, 134, 3, 8);
    ctx.fillRect(241, 134, 3, 8);
    ctx.fillStyle = "#f0c76b";
    ctx.fillRect(236, 124, 4, 4);

    // Pine held up by ropes
    ctx.fillStyle = "#5a3d27";
    ctx.fillRect(44, 96, 8, 24);
    ctx.fillStyle = "#2f5a3a";
    ctx.beginPath();
    ctx.ellipse(48, 84, 28, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(48, 68, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d8c08a";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(48, 54);
    ctx.lineTo(24, 92);
    ctx.moveTo(48, 54);
    ctx.lineTo(72, 92);
    ctx.stroke();

    // Maples
    ctx.fillStyle = "#b3472f";
    ctx.beginPath();
    ctx.arc(266, 56, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(278, 190, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#a8a39a";
    ctx.fillRect(86, 192, 12, 14);
    ctx.fillStyle = "#e7e3d6";
    ctx.fillRect(88, 195, 8, 6);

    const lotusTaken = worldState.flags["kenrokuen-lotus-found"];

    if (!lotusTaken) {
        ctx.fillStyle = "#3f7f9a";
        ctx.fillRect(214, 154, 28, 4);
        ctx.fillStyle = "#38794f";
        ctx.fillRect(223, 150, 2, 8);
        ctx.fillStyle = "#e7e3d6";
        ctx.fillRect(218, 145, 12, 5);
        ctx.fillRect(221, 142, 6, 8);
        ctx.fillStyle = "#e7b6c8";
        ctx.fillRect(221, 144, 6, 4);
        ctx.fillStyle = "#d6b56c";
        ctx.fillRect(223, 145, 2, 2);
    }

    ctx.fillStyle = "#29402a";
    ctx.fillRect(57, 185, 14, 3);
    ctx.fillStyle = "#5c7a52";
    ctx.fillRect(58, 176, 12, 10);
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(60, 171, 8, 7);
    ctx.fillStyle = "#d8c08a";
    ctx.fillRect(57, 168, 14, 4);
    ctx.fillRect(60, 166, 8, 3);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(61, 174, 2, 2);
    ctx.fillRect(65, 174, 2, 2);

    ctx.fillStyle = "#2b1c1a";
    ctx.fillRect(144, 224, 32, 16);
    drawDugTiles();
}

function drawGorgeHud() {

    const focus = getFocusedSluice();

    ctx.fillStyle = "rgba(23, 23, 23, 0.8)";
    ctx.fillRect(8, 8, 84, 34);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 1;
    ctx.strokeRect(8, 8, 84, 34);
    ctx.fillStyle = "#ffffff";
    ctx.font = "8px Arial";
    ctx.fillText("Goal: shut every gate", 12, 18);

    sluiceStates.forEach((open, index) => {
        ctx.fillStyle = open ? "#4d8fb0" : "#5a4438";
        ctx.fillRect(12 + index * 13, 22, 10, 10);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(String(index + 1), 15 + index * 13, 39);

        if (focus >= 0 && Math.abs(index - focus) <= 1) {
            ctx.strokeStyle = index === focus ? "#f0c76b" : "#ffffff";
            ctx.strokeRect(11.5 + index * 13, 21.5, 11, 11);
        }
    });

    if (gorgeMessage && gorgeMessage.timer > 0) {
        ctx.fillStyle = "rgba(23, 23, 23, 0.9)";
        ctx.fillRect(20, 196, 280, 24);
        ctx.strokeStyle = "#d6b56c";
        ctx.strokeRect(20, 196, 280, 24);
        ctx.fillStyle = "#ffffff";
        ctx.font = "10px Arial";
        ctx.textAlign = "center";
        ctx.fillText(gorgeMessage.text, 160, 212);
        ctx.textAlign = "left";
    }
}

function drawInariHall() {

    ctx.fillStyle = "#3a2a2e";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.fillStyle = "#a67b52";
    ctx.fillRect(16, 16, GAME_WIDTH - 32, GAME_HEIGHT - 32);
    ctx.fillStyle = "#8a6540";
    for (let y = 32; y < GAME_HEIGHT - 16; y += 16) {
        ctx.fillRect(16, y, GAME_WIDTH - 32, 1);
    }

    ctx.fillStyle = "#8c2f39";
    ctx.fillRect(136, 16, 48, GAME_HEIGHT - 32);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(136, 16, 2, GAME_HEIGHT - 32);
    ctx.fillRect(182, 16, 2, GAME_HEIGHT - 32);

    ctx.fillStyle = "#b3261e";
    ctx.fillRect(24, 16, 10, GAME_HEIGHT - 32);
    ctx.fillRect(GAME_WIDTH - 34, 16, 10, GAME_HEIGHT - 32);

    // Altar with fox statues
    ctx.fillStyle = "#5c3a2a";
    ctx.fillRect(120, 20, 80, 22);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(152, 26, 16, 10);
    ctx.fillStyle = "#e7edf0";
    ctx.fillRect(104, 24, 10, 16);
    ctx.fillRect(206, 24, 10, 16);

    ctx.fillStyle = "#2b1c1a";
    ctx.fillRect(144, 192, 32, 16);
}

function drawLabyrinthDarkness() {

    // The daimyo's hall is lit; the passages below are not.
    if (player.y + player.height / 2 < (LABYRINTH_HALL_BOTTOM + 1) * TILE_SIZE) {
        return;
    }

    const centerX = player.x + player.width / 2 - camera.x;
    const centerY = player.y + player.height / 2 - camera.y;
    const gradient = ctx.createRadialGradient(centerX, centerY, 24, centerX, centerY, 64);

    gradient.addColorStop(0, "rgba(10, 8, 14, 0)");
    gradient.addColorStop(1, "rgba(10, 8, 14, 0.97)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
}

function drawGuardCatch() {

    if (!guardCatch) {
        return;
    }

    const isThug = guardCatch.kind === "thug";

    ctx.fillStyle = "rgba(10, 8, 12, 0.9)";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.save();
    ctx.translate(136, 24);
    ctx.scale(2, 2);
    ctx.fillStyle = "#6b4b3a";
    ctx.fillRect(25, 0, 2, 50);
    ctx.fillStyle = "#cfd3d8";
    ctx.fillRect(24, -6, 4, 8);
    ctx.fillStyle = isThug ? "#1f1f2b" : "#3b4a5a";
    ctx.fillRect(2, 22, 18, 26);
    ctx.fillStyle = "#c98f6b";
    ctx.fillRect(6, 10, 10, 11);
    ctx.fillStyle = "#2b2b30";
    ctx.fillRect(2, 5, 18, 7);
    ctx.fillStyle = "#211b18";
    ctx.fillRect(8, 15, 2, 2);
    ctx.fillRect(12, 15, 2, 2);
    ctx.restore();

    ctx.textAlign = "center";
    ctx.fillStyle = "#d6b56c";
    ctx.font = "bold 11px Arial";
    ctx.fillText(isThug ? "Yakuza" : "Guard", 160, 150);
    ctx.fillStyle = "#ffffff";
    ctx.font = "11px Arial";
    const catchLines = isThug
        ? ["Hey! Who let you in here?", "Get lost. Start over."]
        : ["Halt! No one passes this way.", "Out you go. Begin again."];

    ctx.fillText(
        guardCatch.timer > 60
            ? catchLines[0]
            : catchLines[1],
        160,
        168
    );
    ctx.textAlign = "left";
}

function drawBusanHome() {

    ctx.fillStyle = "#3d3029";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = "#d8c8a9";
    ctx.fillRect(16, 16, 288, 208);

    ctx.fillStyle = "#725941";
    for (let y = 16; y < 224; y += 16) {
        ctx.fillRect(16, y, 288, 1);
    }

    ctx.fillStyle = "#517378";
    ctx.fillRect(32, 32, 72, 48);
    ctx.fillStyle = "#e4d7c1";
    ctx.fillRect(36, 36, 64, 40);
    ctx.fillStyle = "#417b76";
    ctx.beginPath();
    ctx.moveTo(32, 40);
    ctx.lineTo(46, 28);
    ctx.lineTo(90, 28);
    ctx.lineTo(104, 40);
    ctx.fill();
    ctx.fillStyle = "#f1e4c9";
    ctx.font = "bold 7px Arial";
    ctx.fillText("CRANE", 53, 38);

    ctx.fillStyle = "#614b38";
    ctx.fillRect(184, 112, 48, 32);
    ctx.fillStyle = "#9a805d";
    ctx.fillRect(190, 108, 36, 8);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(205, 112, 6, 4);

    ctx.fillStyle = "#9b5b43";
    ctx.fillRect(64, 128, 64, 48);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(70, 134, 52, 4);
    ctx.fillStyle = "#4a3326";
    ctx.fillRect(144, 208, 32, 16);
}

function drawShipMast(x, y, sailColor) {

    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.fillRect(x - 8, y + 10, 36, 6);
    ctx.fillStyle = "#4a3326";
    ctx.fillRect(x, y, 24, 24);
    ctx.fillStyle = "#6b4b36";
    ctx.fillRect(x + 4, y + 4, 16, 16);
    ctx.fillStyle = "#c09a64";
    ctx.fillRect(x + 8, y + 8, 8, 8);

    // The sail hangs over the deck on a boom running the length of the ship.
    ctx.fillStyle = sailColor;
    ctx.fillRect(x - 40, y + 10, 104, 4);
    ctx.fillStyle = "#9a8d75";
    ctx.fillRect(x - 40, y + 14, 104, 1);
}

function drawShipCabin(x, y, width, height, roofColor) {

    ctx.fillStyle = "#3f3028";
    ctx.fillRect(x - 2, y - 2, width + 4, height + 4);
    ctx.fillStyle = roofColor;
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";

    for (let line = x + 8; line < x + width; line += 8) {
        ctx.fillRect(line, y, 1, height);
    }

    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(x, y + height - 6, width, 2);
}

function drawShipCrate(x, y, width, height) {

    ctx.fillStyle = "#68462d";
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = "#8a6240";
    ctx.fillRect(x + 2, y + 2, width - 4, height - 4);
    ctx.fillStyle = "#b08a52";
    ctx.fillRect(x + width / 2 - 1, y, 2, height);
    ctx.fillRect(x, y + height / 2 - 1, width, 2);
}

function drawShipScene() {

    const time = performance.now() / 1000;
    const worldWidth = SHIP_WIDTH * TILE_SIZE;
    const worldHeight = SHIP_HEIGHT * TILE_SIZE;

    // Open sea fills the whole world, with waves drifting past the ship.
    ctx.fillStyle = "#2f5f78";
    ctx.fillRect(0, 0, worldWidth, worldHeight);
    ctx.fillStyle = "#4f8399";

    for (let wave = 0; wave < 140; wave++) {
        const x = (wave * 83 + time * 14) % (worldWidth + 40) - 20;
        const y = (wave * 47) % worldHeight;
        ctx.fillRect(x, y, 14 + wave % 3 * 6, 1);
    }

    // Hull: the walkable deck is the 0 tiles; everything else is rail or sea.
    ctx.fillStyle = "#3f3028";

    for (let row = 0; row < SHIP_HEIGHT; row++) {
        for (let column = 0; column < SHIP_WIDTH; column++) {
            if (shipMap[row][column] !== 0) {
                continue;
            }

            ctx.fillRect(column * TILE_SIZE - 6, row * TILE_SIZE - 6, TILE_SIZE + 12, TILE_SIZE + 12);
        }
    }

    for (let row = 0; row < SHIP_HEIGHT; row++) {
        for (let column = 0; column < SHIP_WIDTH; column++) {
            if (shipMap[row][column] !== 0) {
                continue;
            }

            ctx.fillStyle = (row + column) % 2 === 0 ? "#79563a" : "#7f5c3f";
            ctx.fillRect(column * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#6b4b36";
            ctx.fillRect(column * TILE_SIZE, row * TILE_SIZE + TILE_SIZE - 1, TILE_SIZE, 1);
        }
    }

    // Rails along the deck edge.
    ctx.fillStyle = "#c09a64";

    for (let row = 0; row < SHIP_HEIGHT; row++) {
        for (let column = 0; column < SHIP_WIDTH; column++) {
            if (shipMap[row][column] !== 0) {
                continue;
            }

            const x = column * TILE_SIZE;
            const y = row * TILE_SIZE;

            if (shipMap[row - 1][column] !== 0) {
                ctx.fillRect(x, y, TILE_SIZE, 3);
            }

            if (shipMap[row + 1][column] !== 0) {
                ctx.fillRect(x, y + TILE_SIZE - 3, TILE_SIZE, 3);
            }

            if (shipMap[row][column - 1] !== 0) {
                ctx.fillRect(x, y, 3, TILE_SIZE);
            }

            if (shipMap[row][column + 1] !== 0 && column < 50) {
                ctx.fillRect(x + TILE_SIZE - 3, y, 3, TILE_SIZE);
            }
        }
    }

    // Stern and bow cabins.
    drawShipCabin(64, 84, 112, 60, "#8c5a3c");
    drawShipCabin(64, 216, 112, 60, "#6b4b36");
    ctx.fillStyle = "#f0e6c8";
    ctx.font = "bold 8px Arial";
    ctx.fillText("CAPTAIN", 94, 118);
    ctx.fillText("STORES", 98, 250);

    drawShipCrate(232, 76, 48, 36);
    drawShipCrate(440, 76, 56, 36);
    drawShipCrate(248, 268, 48, 36);
    drawShipCrate(468, 268, 56, 36);
    drawShipCrate(264, 84, 16, 16);

    // Rope coils and a capstan near the bow.
    ctx.strokeStyle = "#d2b776";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(520, 200, 9, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(120, 176, 7, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#4a3326";
    ctx.fillRect(700, 168, 16, 16);
    ctx.fillStyle = "#c09a64";
    ctx.fillRect(704, 172, 8, 8);

    // Hatch cover midship.
    ctx.fillStyle = "#4a3326";
    ctx.fillRect(400, 168, 48, 40);
    ctx.fillStyle = "#68462d";
    ctx.fillRect(404, 172, 40, 32);

    // Lowered gangplank at the bow.
    ctx.fillStyle = "#a07a4c";
    ctx.fillRect(768, 168, 56, 24);
    ctx.fillStyle = "#6b4b36";

    for (let board = 772; board < 824; board += 8) {
        ctx.fillRect(board, 168, 1, 24);
    }

    ctx.fillStyle = "#f0c76b";
    ctx.fillRect(812, 176, 6, 8);

    drawShipMast(328, 156, "#e4dfd0");
    drawShipMast(584, 164, "#d8cfb8");

    drawShipCrewMember(192, 172, "#465b68", "#30231d");
    drawShipCrewMember(410, 120, "#78654a", "#5c4938");
    drawShipCrewMember(400, 236, "#8c2f39", "#30231d");
}
