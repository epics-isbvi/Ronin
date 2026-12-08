// ========================================
// DRAW MAP
// ========================================

function drawMap(tileMap = map, palette = {}) {

    const colors = {
        grass: "#567d46",
        grassShadow: "#4a6e3d",
        grassAccent: "#639150",
        grassTuft: "#4d713f",
        flowerColors: ["#e6c15c", "#d97a9c", "#eaeaea"],
        buildingRoof: "#874f3a",
        buildingWall: "#b38c60",
        wall: "#29402a",
        wallHighlight: "#45683d",
        wallDetail: "#33522f",
        path: "#b58a58",
        pathDetail: "#a77d4f",
        pathPebble: "#8f6c42",
        treeTrunk: "#68462d",
        treeLeaves: "#254b2b",
        treeHighlight: "#3c6a38",
        rock: "#77746b",
        rockHighlight: "#99958a",
        water: "#466f82",
        waterHighlight: "#6d98a5",
        ...palette
    };

    for (let row = 0; row < tileMap.length; row++) {

        for (let column = 0; column < tileMap[row].length; column++) {

            const tile = tileMap[row][column];

            const x = column * TILE_SIZE;
            const y = row * TILE_SIZE;


            // =================================
            // GRASS
            // =================================

            if (tile === 0) {

                ctx.fillStyle = colors.grass;

                ctx.fillRect(
                    x,
                    y,
                    TILE_SIZE,
                    TILE_SIZE
                );

                // A soft patch of lighter or darker grass breaks up the tile.
                const patchRoll = pseudoRandom(x, y);

                if (patchRoll < 0.22) {
                    ctx.fillStyle = patchRoll < 0.1
                        ? colors.grassShadow
                        : colors.grassAccent;
                    ctx.fillRect(
                        x + 2 + Math.floor(pseudoRandom(x + 3, y) * 4),
                        y + 2 + Math.floor(pseudoRandom(x, y + 3) * 4),
                        7,
                        6
                    );
                }

                // One to three tufts, scattered differently per tile.
                ctx.fillStyle = colors.grassTuft;
                const tuftCount = 1 + Math.floor(pseudoRandom(x + 17, y + 5) * 3);

                for (let i = 0; i < tuftCount; i++) {
                    const tx = x + 2 + Math.floor(pseudoRandom(x + i, y) * (TILE_SIZE - 4));
                    const ty = y + 2 + Math.floor(pseudoRandom(x, y + i) * (TILE_SIZE - 4));
                    ctx.fillRect(tx, ty, 2, 2);
                }

                // A rare wildflower adds a splash of color and charm.
                if (pseudoRandom(x + 41, y + 29) < 0.06) {
                    const colorIndex = Math.floor(
                        pseudoRandom(x, y + 41) * colors.flowerColors.length
                    );
                    ctx.fillStyle = colors.flowerColors[colorIndex];
                    ctx.fillRect(x + 7, y + 6, 2, 2);
                }
            }

            if (tile === 6) {
                ctx.fillStyle = "rgba(25, 22, 18, 0.35)";
                ctx.fillRect(x + 2, y + 8, 13, 8);

                ctx.fillStyle = colors.buildingWall;
                ctx.fillRect(x + 3, y + 7, 10, 8);
                ctx.fillStyle = colors.buildingRoof;
                ctx.fillRect(x + 1, y + 4, 14, 5);
                ctx.fillRect(x + 3, y + 2, 10, 3);
                ctx.fillStyle = shadeColor(colors.buildingRoof, 18);
                ctx.fillRect(x + 4, y + 3, 6, 1);
                ctx.fillStyle = "#49352a";
                ctx.fillRect(x + 7, y + 10, 3, 5);
            }


            // =================================
            // WALL
            // =================================

            if (tile === 1) {

                ctx.fillStyle = colors.wall;

                ctx.fillRect(
                    x,
                    y,
                    TILE_SIZE,
                    TILE_SIZE
                );

                ctx.fillStyle = colors.wallHighlight;

                ctx.fillRect(
                    x + 2,
                    y + 2,
                    12,
                    3
                );

                // Leafy texture so the hedge border doesn't read as flat.
                ctx.fillStyle = colors.wallDetail;
                if (pseudoRandom(x, y) < 0.5) {
                    ctx.fillRect(x + 3, y + 8, 3, 3);
                    ctx.fillRect(x + 9, y + 10, 3, 3);
                } else {
                    ctx.fillRect(x + 6, y + 7, 3, 3);
                    ctx.fillRect(x + 11, y + 5, 3, 3);
                }
            }


            // =================================
            // DIRT PATH
            // =================================

            if (tile === 2) {

                ctx.fillStyle = colors.path;

                ctx.fillRect(
                    x,
                    y,
                    TILE_SIZE,
                    TILE_SIZE
                );

                // Small variation, scattered differently per tile.
                ctx.fillStyle = colors.pathDetail;

                ctx.fillRect(
                    x + 2 + Math.floor(pseudoRandom(x, y) * 8),
                    y + 2 + Math.floor(pseudoRandom(x + 6, y) * 8),
                    2,
                    2
                );

                ctx.fillRect(
                    x + 2 + Math.floor(pseudoRandom(x, y + 6) * 8),
                    y + 2 + Math.floor(pseudoRandom(x + 9, y + 3) * 8),
                    2,
                    2
                );

                // The occasional pebble keeps the worn path from repeating.
                if (pseudoRandom(x + 51, y + 13) < 0.3) {
                    ctx.fillStyle = colors.pathPebble;
                    ctx.fillRect(x + 7, y + 9, 3, 2);
                }
            }


            // =================================
            // TREE
            // =================================

            if (tile === 3) {

                // Grass underneath
                ctx.fillStyle = colors.grass;

                ctx.fillRect(
                    x,
                    y,
                    TILE_SIZE,
                    TILE_SIZE
                );

                // Trunk
                ctx.fillStyle = colors.treeTrunk;

                ctx.fillRect(
                    x + 6,
                    y + 8,
                    5,
                    7
                );

                // Leaves
                ctx.fillStyle = colors.treeLeaves;

                ctx.fillRect(
                    x + 3,
                    y + 3,
                    10,
                    8
                );

                ctx.fillRect(
                    x + 5,
                    y + 1,
                    6,
                    11
                );

                // Highlight
                ctx.fillStyle = colors.treeHighlight;

                ctx.fillRect(
                    x + 5,
                    y + 3,
                    4,
                    3
                );
            }


            // =================================
            // ROCK
            // =================================

            if (tile === 4) {

                ctx.fillStyle = colors.grass;

                ctx.fillRect(
                    x,
                    y,
                    TILE_SIZE,
                    TILE_SIZE
                );

                ctx.fillStyle = colors.rock;

                ctx.fillRect(
                    x + 3,
                    y + 7,
                    10,
                    6
                );

                ctx.fillRect(
                    x + 5,
                    y + 5,
                    6,
                    2
                );

                ctx.fillStyle = colors.rockHighlight;

                ctx.fillRect(
                    x + 5,
                    y + 6,
                    4,
                    2
                );
            }


            // =================================
            // WATER
            // =================================

            if (tile === 5) {

                ctx.fillStyle = colors.water;

                ctx.fillRect(
                    x,
                    y,
                    TILE_SIZE,
                    TILE_SIZE
                );

                // Water lines
                ctx.fillStyle = colors.waterHighlight;

                ctx.fillRect(
                    x + 2,
                    y + 5,
                    7,
                    1
                );

                ctx.fillRect(
                    x + 8,
                    y + 11,
                    6,
                    1
                );
            }
        }
    }
}


// ========================================
// DRAW
// ========================================
function drawSpecialTree() {

    ctx.fillStyle = "#654321";
    ctx.fillRect(
        specialTree.x + 6,
        specialTree.y + 12,
        5,
        12
    );

    ctx.fillStyle = "#245c2a";
    ctx.fillRect(
        specialTree.x,
        specialTree.y,
        16,
        16
    );

    // Small red ribbon
    ctx.fillStyle = "#b33a3a";
    ctx.fillRect(
        specialTree.x + 2,
        specialTree.y + 12,
        12,
        3
    );

    if (
        worldState.flags["traveler-spoken"] &&
        !hasInventoryItem("hut-key")
    ) {
        ctx.fillStyle = "#d6b56c";
        ctx.fillRect(specialTree.x + 5, specialTree.y + 24, 6, 3);
        ctx.fillRect(specialTree.x + 7, specialTree.y + 22, 2, 7);
    }
}

function drawHut() {

    const doorUnlocked = hasInventoryItem("hut-key") || DEBUG_UNLOCK_GATES;

    ctx.fillStyle = "#6b3f2a";
    ctx.fillRect(hut.x, hut.y + 8, hut.width, hut.height - 8);

    ctx.fillStyle = "#402a26";
    ctx.fillRect(hut.x - 4, hut.y, hut.width + 8, 12);

    ctx.fillStyle = "#8c5534";
    ctx.fillRect(hut.x + 4, hut.y + 12, hut.width - 8, 4);

    ctx.fillStyle = doorUnlocked ? "#71513b" : "#2b1c1a";
    ctx.fillRect(hutDoor.x, hutDoor.y, hutDoor.width, hutDoor.height);

    ctx.fillStyle = doorUnlocked ? "#d6b56c" : "#8a5a3d";
    ctx.fillRect(hutDoor.x + 3, hutDoor.y + 7, 2, 2);

    if (!doorUnlocked) {
        ctx.fillStyle = "#8a2f2f";
        ctx.fillRect(hutDoor.x + 1, hutDoor.y + 1, 6, 2);
    }
}

function drawBossEntrance() {

    ctx.fillStyle = "#493027";
    ctx.fillRect(172, 48, 24, 16);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(176, 44, 16, 4);
    ctx.fillRect(180, 40, 8, 4);
    ctx.fillStyle = "#b34a4a";
    ctx.fillRect(182, 52, 4, 8);
}

function drawGateGraphic(gate) {
    const isUnlocked = !gate.requiresItems || DEBUG_UNLOCK_GATES ||
        gate.requiresItems.every((item) => worldState.inventory.includes(item));

    ctx.fillStyle = isUnlocked ? "#5a4438" : "#2f1b18";
    ctx.fillRect(gate.x, gate.y, gate.width, gate.height);

    ctx.fillStyle = isUnlocked ? "#d6b56c" : "#8a4d3c";
    ctx.fillRect(gate.x + 3, gate.y + 3, 3, gate.height - 6);
    ctx.fillRect(gate.x + 10, gate.y + 3, 3, gate.height - 6);

    ctx.fillStyle = isUnlocked ? "#f1d897" : "#d9b3a4";
    ctx.fillRect(gate.x + 7, gate.y + 7, 2, 2);

    if (!isUnlocked && gate.prompt === "Locked") {
        ctx.fillStyle = "#b33a3a";
        ctx.fillRect(gate.x + 2, gate.y + 2, gate.width - 4, 2);
    }
}

function drawGates() {
    gates.filter(isInteractionVisible).forEach(drawGateGraphic);
}

function drawRegionGates() {
    interactables
        .filter((interaction) =>
            interaction.scene === currentScene &&
            (interaction.id.endsWith("-forward-gate") ||
                interaction.id.endsWith("-return-gate"))
        )
        .forEach(drawGateGraphic);
}

// Deterministic per-coordinate "randomness" so decorative texture stays
// stable across frames without needing to store any generated pattern.
function pseudoRandom(seedX, seedY) {
    const value = Math.sin(seedX * 127.1 + seedY * 311.7) * 43758.5453;
    return value - Math.floor(value);
}

function shadeColor(hex, percent) {
    const num = parseInt(hex.slice(1), 16);
    const amount = Math.round(2.55 * percent);
    const r = Math.min(255, Math.max(0, (num >> 16) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
    const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
    return `#${(0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1)}`;
}

// Fills an area with a hand-tiled looking dither instead of a flat color,
// scattering soft accent blotches and speckles instead of harsh blocks.
function drawTexturedGround(x0, y0, width, height, baseColor, accentColor) {

    ctx.fillStyle = baseColor;
    ctx.fillRect(x0, y0, width, height);

    const shadow = shadeColor(baseColor, -10);
    const highlight = shadeColor(accentColor, 14);

    for (let ty = y0; ty < y0 + height; ty += TILE_SIZE) {
        for (let tx = x0; tx < x0 + width; tx += TILE_SIZE) {

            const roll = pseudoRandom(tx, ty);

            // A soft blotch of shadow or accent breaks up the flat color.
            if (roll < 0.22) {
                const bx = tx + 3 + Math.floor(pseudoRandom(tx + 3, ty) * 6);
                const by = ty + 3 + Math.floor(pseudoRandom(tx, ty + 3) * 6);
                ctx.fillStyle = roll < 0.09 ? shadow : accentColor;
                ctx.fillRect(bx, by, 6, 5);
            }

            // A couple of tiny speckles read as gravel or grass tufts.
            if (pseudoRandom(tx + 91, ty + 17) < 0.5) {
                const sx = tx + 2 + Math.floor(pseudoRandom(tx, ty + 5) * (TILE_SIZE - 4));
                const sy = ty + 2 + Math.floor(pseudoRandom(tx + 5, ty) * (TILE_SIZE - 4));
                ctx.fillStyle = highlight;
                ctx.fillRect(sx, sy, 2, 2);
            }
        }
    }
}

// Elevated terrain drawn as a top-down rocky plateau with a cliff-shadow
// crescent, instead of a side-view mountain silhouette that would break
// the overhead perspective everything else in the scene uses.
function drawOverheadRidge(cx, cy, width, height, rockColor, cliffColor, highlightColor) {

    ctx.fillStyle = rockColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy, width / 2, height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = shadeColor(rockColor, -22);
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = cliffColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy + height * 0.22, width * 0.42, height * 0.28, 0, 0, Math.PI);
    ctx.fill();

    for (let i = 0; i < 6; i++) {
        const rx = cx + (pseudoRandom(cx + i, cy) - 0.5) * width * 0.7;
        const ry = cy + (pseudoRandom(cx, cy + i) - 0.5) * height * 0.5;
        ctx.fillStyle = highlightColor;
        ctx.fillRect(rx, ry, 3, 3);
    }
}

function drawRegionScene() {

    const region = regionDefinitions[currentScene] || regionDefinitions.aomori;
    const worldWidth = REGION_MAP_WIDTH * TILE_SIZE;
    const worldHeight = REGION_MAP_HEIGHT * TILE_SIZE;

    drawMap(regionalMaps[currentScene], {
        grass: region.ground,
        grassShadow: shadeColor(region.ground, -14),
        grassAccent: region.accent,
        grassTuft: shadeColor(region.ground, -18),
        buildingRoof: region.buildingRoof,
        buildingWall: region.buildingWall,
        wall: shadeColor(region.ground, -38),
        wallHighlight: shadeColor(region.ground, -18),
        wallDetail: shadeColor(region.ground, -30),
        path: region.path,
        pathDetail: region.pathDetail,
        pathPebble: shadeColor(region.pathDetail, -14),
        water: region.water || "#466f82",
        waterHighlight: region.waterHighlight || "#6d98a5"
    });

    drawRegionalEnvironment();
    drawDugTiles();
    if (currentScene === "hakodate") {
        drawGoryokaku();
        drawFishermen();

        if (!worldState.flags["former-comrade-record-found"]) {
            drawFormerComradeRecord(400, 128);
        }
    }

    if (currentScene === "aomori") {
        drawShrineGate();
        drawGorgeEntrance();
        drawGorgeGuide();
    }

    if (currentScene === "sakata") {
        drawSakataSetPieces();
    }

    if (currentScene === "kanazawa") {
        drawKanazawaCastle();
    }
    if (currentScene === "nagasaki") {
        drawNagasakiGarden();
    }

    if (currentScene === "kagoshima") {
        drawSakurajimaMineEntrance();
    }

    if (currentScene === "busan") {
        drawBusanLandmarks();
    }

    if (currentScene === "sakata" && !worldState.flags["former-comrade-aftermath-discovered"]) {
        drawFormerComradeRecord(384, 136);
    }

    drawRegionGates();
    drawRegionalNPC();
    return;

    if (currentScene === "hakodate") {
        // Steel-blue strait beyond the peninsula.
        ctx.fillStyle = "#356b80";
        ctx.fillRect(448, 0, worldWidth - 448, worldHeight);
        ctx.fillStyle = "#4d8699";
        for (let y = 16; y < worldHeight; y += 28) {
            ctx.fillRect(464 + (y % 56), y, 36, 3);
            ctx.fillRect(552 - (y % 40), y + 10, 44, 3);
        }
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < 6; i++) {
            const gx = 470 + i * 24 + Math.floor(pseudoRandom(i, 3) * 20);
            const gy = 20 + Math.floor(pseudoRandom(i, 9) * 200);
            ctx.fillRect(gx, gy, 4, 1);
            ctx.fillRect(gx + 1, gy - 1, 2, 1);
        }

        // Mt. Hakodate dominates the skyline behind the whole town.
        drawOverheadRidge(150, 56, 340, 128, "#5c6b57", "#3d473a", "#8a9a7c");
        drawOverheadRidge(70, 78, 190, 92, "#63715f", "#454f42", "#8fa085");

        // Wind-swept pines cling to the lower slopes.
        for (let x = 16; x < 420; x += 26) {
            const lean = pseudoRandom(x, 111) < 0.5 ? -3 : 3;
            const ph = 110 + Math.floor(pseudoRandom(x, 4) * 24);
            ctx.fillStyle = "#3a2a1e";
            ctx.fillRect(x, ph, 2, 8);
            ctx.fillStyle = "#2f4a30";
            ctx.beginPath();
            ctx.moveTo(x + 1, ph - 12);
            ctx.lineTo(x + lean - 4, ph);
            ctx.lineTo(x + lean + 6, ph);
            ctx.fill();
            ctx.fillStyle = "#456b45";
            ctx.fillRect(x - 1 + (lean > 0 ? 2 : -2), ph - 8, 3, 3);
        }

        // A row of weathered fishing cottages lines the waterfront street.
        for (let x = 40; x < 420; x += 72) {
            const roofColor = pseudoRandom(x, 200) < 0.5 ? "#7a3f31" : "#5c4a36";
            ctx.fillStyle = "rgba(20, 16, 12, 0.3)";
            ctx.fillRect(x + 3, 150, 46, 30);
            ctx.fillStyle = "#8a6a4c";
            ctx.fillRect(x, 146, 46, 30);
            ctx.strokeStyle = "#3f2f22";
            ctx.lineWidth = 1;
            ctx.strokeRect(x, 146, 46, 30);
            ctx.fillStyle = roofColor;
            ctx.fillRect(x - 4, 136, 54, 12);
            ctx.fillStyle = "#e0c46e";
            ctx.fillRect(x + 16, 158, 12, 14);
            ctx.fillStyle = "#4a3a2c";
            ctx.fillRect(x + 6, 154, 8, 8);
            ctx.fillRect(x + 32, 154, 8, 8);

            // A lantern post glows warm yellow beside each cottage.
            ctx.fillStyle = "#3f2f22";
            ctx.fillRect(x + 50, 148, 2, 32);
            ctx.fillStyle = "#f0c76b";
            ctx.beginPath();
            ctx.arc(x + 51, 146, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "rgba(240, 199, 107, 0.25)";
            ctx.beginPath();
            ctx.arc(x + 51, 146, 9, 0, Math.PI * 2);
            ctx.fill();
        }

        // Drying fishing nets and crates fill the gaps between cottages.
        ctx.strokeStyle = "#5a4632";
        ctx.lineWidth = 1;
        for (let x = 104; x < 400; x += 144) {
            ctx.beginPath();
            for (let i = 0; i <= 8; i++) {
                ctx.moveTo(x + i * 3, 150);
                ctx.lineTo(x + i * 3, 166);
            }
            for (let i = 0; i <= 5; i++) {
                ctx.moveTo(x, 150 + i * 3);
                ctx.lineTo(x + 24, 150 + i * 3);
            }
            ctx.stroke();
        }
        ctx.fillStyle = "#8a5a34";
        for (let x = 176; x < 360; x += 88) {
            ctx.fillRect(x, 168, 14, 12);
            ctx.fillRect(x + 16, 172, 14, 8);
            ctx.strokeStyle = "#5a3d24";
            ctx.strokeRect(x, 168, 14, 12);
            ctx.strokeRect(x + 16, 172, 14, 8);
        }

        // Rope fences mark the edge of the waterfront path.
        ctx.strokeStyle = "#8a6a4c";
        ctx.lineWidth = 2;
        for (let x = 16; x < 432; x += 32) {
            ctx.fillStyle = "#3f2f22";
            ctx.fillRect(x, 182, 3, 12);
        }
        ctx.beginPath();
        for (let x = 16; x < 400; x += 32) {
            ctx.moveTo(x + 1, 186);
            ctx.quadraticCurveTo(x + 17, 192, x + 33, 186);
        }
        ctx.stroke();

        // A stone breakwater holds back the harbor swell.
        ctx.fillStyle = "#7c8388";
        ctx.fillRect(0, 200, 448, 20);
        ctx.strokeStyle = "#5c6469";
        ctx.lineWidth = 1;
        for (let x = 4; x < 448; x += 18) {
            ctx.strokeRect(x, 202, 16, 16);
        }
        ctx.fillStyle = "#9aa0a3";
        for (let x = 8; x < 448; x += 18) {
            ctx.fillRect(x, 204, 6, 3);
        }

        // A small beach cove breaks up the stonework near the entry road.
        ctx.fillStyle = "#d9c48a";
        ctx.beginPath();
        ctx.ellipse(72, 216, 48, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#8a6a4c";
        ctx.fillRect(40, 214, 16, 4);
        ctx.fillRect(60, 222, 20, 4);
        ctx.fillStyle = "#77808a";
        ctx.fillRect(96, 208, 10, 8);
        ctx.fillRect(108, 214, 8, 6);

        // Wooden piers reach out from the breakwater into the strait.
        ctx.fillStyle = "#6e432d";
        ctx.fillRect(160, 208, 260, 14);
        ctx.fillStyle = "#c18b50";
        for (let x = 168; x < 412; x += 28) {
            ctx.fillRect(x, 210, 5, 12);
        }

        // Moored boats bob alongside the pier.
        ctx.fillStyle = "#7a3f31";
        ctx.fillRect(184, 222, 46, 10);
        ctx.fillRect(320, 222, 46, 10);
        ctx.fillStyle = "#c18b50";
        ctx.fillRect(202, 200, 4, 24);
        ctx.fillRect(338, 200, 4, 24);
        ctx.fillStyle = "#e7d3a0";
        ctx.beginPath();
        ctx.moveTo(206, 204);
        ctx.lineTo(206, 220);
        ctx.lineTo(224, 220);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(342, 204);
        ctx.lineTo(342, 220);
        ctx.lineTo(360, 220);
        ctx.fill();

        // A lantern-topped watchtower marks the harbor entrance.
        ctx.fillStyle = "#713d2e";
        ctx.fillRect(428, 178, 20, 40);
        ctx.fillStyle = "#5a2f24";
        ctx.fillRect(424, 170, 28, 10);
        ctx.fillStyle = "#f0c76b";
        ctx.beginPath();
        ctx.arc(438, 174, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(240, 199, 107, 0.3)";
        ctx.beginPath();
        ctx.arc(438, 174, 14, 0, Math.PI * 2);
        ctx.fill();

        // Crates and driftwood clutter the dockside for a lived-in feel.
        ctx.fillStyle = "#8a5a34";
        ctx.fillRect(272, 190, 16, 14);
        ctx.fillRect(292, 194, 14, 10);
        ctx.strokeStyle = "#5a3d24";
        ctx.strokeRect(272, 190, 16, 14);
        ctx.strokeRect(292, 194, 14, 10);
        ctx.fillStyle = "#6b4c34";
        ctx.fillRect(400, 214, 30, 5);
        ctx.fillRect(392, 220, 22, 4);

        // Seagulls wheel over the water.
        ctx.strokeStyle = "#f4f4f0";
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            const gx = 470 + i * 30;
            const gy = 40 + Math.floor(pseudoRandom(i, 21) * 60);
            ctx.beginPath();
            ctx.moveTo(gx - 4, gy);
            ctx.quadraticCurveTo(gx, gy - 4, gx + 4, gy);
            ctx.stroke();
        }

        // A fishing boat rides the swell offshore, clear of the bridge.
        ctx.fillStyle = "#7a3f31";
        ctx.fillRect(500, 94, 88, 8);
        ctx.fillRect(516, 102, 56, 6);
        ctx.fillStyle = "#c18b50";
        ctx.fillRect(540, 30, 5, 64);
        ctx.fillStyle = "#e7d3a0";
        ctx.beginPath();
        ctx.moveTo(545, 34);
        ctx.lineTo(545, 78);
        ctx.lineTo(580, 78);
        ctx.fill();

        // A wooden pier bridge, footed in breakwater stone, is the only
        // safe crossing over the strait.
        ctx.fillStyle = "#7c8388";
        ctx.fillRect(440, 154, 16, 44);
        ctx.fillStyle = "#8a5a34";
        ctx.fillRect(448, 160, worldWidth - 448 - 16, 32);
        ctx.fillStyle = "#6e432d";
        ctx.fillRect(448, 160, worldWidth - 448 - 16, 4);
        ctx.fillRect(448, 188, worldWidth - 448 - 16, 4);
        ctx.fillStyle = "#5a3d24";
        for (let x = 452; x < worldWidth - 16; x += 16) {
            ctx.fillRect(x, 164, 4, 24);
        }
        ctx.fillStyle = "#3f2f22";
        ctx.fillRect(456, 148, 3, 14);
        ctx.fillRect(600, 148, 3, 14);
        ctx.fillStyle = "#f0c76b";
        ctx.beginPath();
        ctx.arc(457, 146, 3, 0, Math.PI * 2);
        ctx.arc(601, 146, 3, 0, Math.PI * 2);
        ctx.fill();

        // A stone quay keeps the gate to Aomori out of the water.
        ctx.fillStyle = "#7c8388";
        ctx.fillRect(592, 150, 48, 60);
        ctx.strokeStyle = "#5c6469";
        for (let x = 596; x < 636; x += 16) {
            ctx.strokeRect(x, 154, 14, 14);
        }
    }

    if (currentScene === "aomori") {
        // The Hakkoda range broods in the distance, cold mountain gray
        // with a faint volcanic glow at its peaks.
        for (let x = 16; x < worldWidth; x += 168) {
            drawOverheadRidge(x, 88, 160, 84, "#6b7570", "#4a544e", "#c9cec4");
            ctx.fillStyle = "rgba(210, 90, 50, 0.35)";
            ctx.beginPath();
            ctx.arc(x, 66, 8, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = "rgba(240, 240, 235, 0.25)";
        for (let x = 0; x < worldWidth; x += 96) {
            ctx.fillRect(x, 128, 72, 16);
        }

        // Deep mossy forest floor beneath the canopy.
        drawTexturedGround(0, 144, worldWidth, worldHeight - 144, "#3d5a3d", "#4f6f4a");
        drawTexturedGround(0, 224, worldWidth, worldHeight - 224, "#38513a", "#496b47");

        // A steaming hot spring rests where the alpine pond once was.
        ctx.fillStyle = "#3f8a86";
        ctx.fillRect(160, 80, 80, 96);
        ctx.fillStyle = "#79c2ba";
        for (let y = 96; y < 168; y += 20) {
            ctx.fillRect(168, y, 24, 3);
            ctx.fillRect(208, y + 8, 20, 3);
        }
        ctx.strokeStyle = "#6b6058";
        ctx.lineWidth = 6;
        ctx.strokeRect(160, 80, 80, 96);
        ctx.fillStyle = "rgba(245, 245, 240, 0.5)";
        for (let i = 0; i < 5; i++) {
            const mx = 172 + i * 14 + Math.floor(pseudoRandom(i, 61) * 10);
            const my = 92 + Math.floor(pseudoRandom(i, 62) * 60);
            ctx.beginPath();
            ctx.ellipse(mx, my, 6, 10, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // A stone lantern keeps watch over the spring.
        ctx.fillStyle = "#8a8f86";
        ctx.fillRect(252, 140, 10, 14);
        ctx.fillRect(249, 150, 16, 6);
        ctx.fillStyle = "#f0972f";
        ctx.fillRect(252, 142, 10, 6);

        // A waterfall spills from the rocky mountain path above.
        ctx.fillStyle = "#dfefee";
        ctx.fillRect(292, 32, 16, 64);
        ctx.fillStyle = "#ffffff";
        for (let y = 36; y < 92; y += 10) {
            ctx.fillRect(294, y, 12, 3);
        }
        ctx.fillStyle = "rgba(245, 245, 240, 0.6)";
        ctx.beginPath();
        ctx.ellipse(300, 98, 20, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // A forest stream carries the runoff down past the spring.
        ctx.strokeStyle = "#3f8a86";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(300, 98);
        ctx.lineTo(300, 176);
        ctx.lineTo(280, 208);
        ctx.lineTo(280, 260);
        ctx.stroke();
        ctx.strokeStyle = "#79c2ba";
        ctx.lineWidth = 3;
        ctx.stroke();

        // A rocky mountain path winds through the forest to the shrine.
        ctx.strokeStyle = "#726a5e";
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(304, worldHeight);
        ctx.lineTo(304, 304);
        ctx.lineTo(272, 240);
        ctx.lineTo(272, 192);
        ctx.lineTo(256, 176);
        ctx.stroke();
        ctx.strokeStyle = "#918876";
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.fillStyle = "#5c554a";
        for (let y = 200; y < 380; y += 24) {
            ctx.fillRect(298, y, 12, 4);
        }

        // A bamboo bridge carries the path over the stream.
        ctx.fillStyle = "#c8b877";
        ctx.fillRect(258, 232, 40, 10);
        ctx.strokeStyle = "#8a7a3f";
        ctx.lineWidth = 1;
        for (let x = 260; x < 296; x += 6) {
            ctx.beginPath();
            ctx.moveTo(x, 232);
            ctx.lineTo(x, 242);
            ctx.stroke();
        }
        ctx.fillStyle = "#3f2f22";
        ctx.fillRect(256, 226, 3, 20);
        ctx.fillRect(296, 226, 3, 20);

        // A shrine gate marks the threshold of a hidden, sacred clearing.
        ctx.fillStyle = "#c0392b";
        ctx.fillRect(288, 296, 6, 32);
        ctx.fillRect(320, 296, 6, 32);
        ctx.fillRect(282, 292, 50, 8);
        ctx.fillRect(286, 304, 42, 6);
        ctx.fillStyle = "#8a2620";
        ctx.fillRect(282, 292, 50, 3);

        // A carved stone statue watches over the shrine path.
        ctx.fillStyle = "#8a8f86";
        ctx.fillRect(352, 300, 12, 18);
        ctx.fillStyle = "#75796f";
        ctx.beginPath();
        ctx.arc(358, 296, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#3d403a";
        ctx.fillRect(354, 294, 2, 2);
        ctx.fillRect(360, 294, 2, 2);

        // Fallen logs, mushrooms, and wildflowers dot the forest floor.
        ctx.fillStyle = "#5c4a34";
        ctx.fillRect(96, 320, 40, 10);
        ctx.fillStyle = "#8a7458";
        ctx.fillRect(96, 320, 6, 10);
        ctx.fillRect(130, 320, 6, 10);
        ctx.fillStyle = "#c0392b";
        for (let i = 0; i < 4; i++) {
            const mx = 200 + i * 40 + Math.floor(pseudoRandom(i, 71) * 16);
            const my = 330 + Math.floor(pseudoRandom(i, 72) * 30);
            ctx.beginPath();
            ctx.arc(mx, my, 4, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = "#f4ede0";
            ctx.fillRect(mx - 1, my, 2, 4);
            ctx.fillStyle = "#c0392b";
        }
        for (let i = 0; i < 8; i++) {
            const fx = 40 + i * 70 + Math.floor(pseudoRandom(i, 81) * 30);
            const fy = 300 + Math.floor(pseudoRandom(i, 82) * 70);
            const colors = ["#e6c15c", "#d97a9c", "#eaeaea", "#8fc0bc"];
            ctx.fillStyle = colors[Math.floor(pseudoRandom(i, 83) * colors.length)];
            ctx.fillRect(fx, fy, 3, 3);
        }

        // Cedar trees crowd the clearings without blocking the path.
        for (let ty = 152; ty < worldHeight - 24; ty += 32) {
            for (let tx = 16; tx < worldWidth - 16; tx += 32) {
                const clearTree =
                    (tx > 130 && tx < 380) ||
                    (tx > 140 && tx < 260 && ty < 200);

                if (clearTree || pseudoRandom(tx, ty) < 0.35) {
                    continue;
                }

                const jitterX = Math.floor(pseudoRandom(tx + 3, ty) * 10) - 5;
                const jitterY = Math.floor(pseudoRandom(tx, ty + 3) * 6) - 3;
                const cx = tx + jitterX;
                const cy = ty + jitterY;

                ctx.fillStyle = "#3a2a1e";
                ctx.fillRect(cx + 6, cy + 14, 4, 8);
                ctx.fillStyle = "#1f3d28";
                ctx.beginPath();
                ctx.moveTo(cx + 8, cy - 4);
                ctx.lineTo(cx, cy + 18);
                ctx.lineTo(cx + 16, cy + 18);
                ctx.fill();
                ctx.fillStyle = "#2f5a3a";
                ctx.beginPath();
                ctx.moveTo(cx + 8, cy + 2);
                ctx.lineTo(cx + 2, cy + 18);
                ctx.lineTo(cx + 14, cy + 18);
                ctx.fill();
                ctx.fillStyle = "#3f7048";
                ctx.fillRect(cx + 6, cy + 8, 4, 3);
            }
        }

        // A giant Nebuta lantern spirit glows deep within the clearing,
        // an old mountain spirit rather than a museum display.
        const glowPulse = 0.55 + Math.sin(Date.now() / 260) * 0.15;
        ctx.fillStyle = `rgba(240, 151, 47, ${glowPulse * 0.4})`;
        ctx.beginPath();
        ctx.ellipse(290, 250, 70, 54, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f0972f";
        ctx.beginPath();
        ctx.ellipse(290, 240, 34, 40, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#c0392b";
        ctx.lineWidth = 2;
        ctx.stroke();

        // A fox-spirit face glows from within the lantern body.
        ctx.fillStyle = "#c0392b";
        ctx.beginPath();
        ctx.moveTo(268, 214);
        ctx.lineTo(278, 198);
        ctx.lineTo(282, 218);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(312, 214);
        ctx.lineTo(302, 198);
        ctx.lineTo(298, 218);
        ctx.fill();
        ctx.fillStyle = "#fdf1d6";
        ctx.beginPath();
        ctx.ellipse(290, 246, 20, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#2c1a14";
        ctx.beginPath();
        ctx.arc(282, 240, 3, 0, Math.PI * 2);
        ctx.arc(298, 240, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#c0392b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(276, 254);
        ctx.lineTo(290, 260);
        ctx.lineTo(304, 254);
        ctx.stroke();
    }

    if (currentScene === "sakata") {
        // Terraced rice paddies step down toward the irrigation canals.
        const paddyRows = [48, 112, 176, 240, 304];

        paddyRows.forEach((y, index) => {
            drawTexturedGround(
                32,
                y - 24,
                worldWidth - 64,
                24,
                index % 2 === 0 ? "#c9a94f" : "#d5c47c",
                "#e2d089"
            );
        });

        ctx.fillStyle = "#4f9290";
        paddyRows.forEach((y) => {
            ctx.fillRect(32, y, worldWidth - 64, 24);
        });
        ctx.fillStyle = "#79bcb0";
        paddyRows.forEach((y) => {
            for (let x = 40; x < worldWidth - 40; x += 26) {
                ctx.fillRect(x, y + 6 + Math.floor(pseudoRandom(x, y) * 8), 12, 2);
            }
        });

        // Mud levees raise the stone footpaths above the flooded paddies.
        ctx.fillStyle = "#9a693f";
        ctx.fillRect(32, 176, worldWidth - 64, 16);
        ctx.fillRect(296, 32, 16, worldHeight - 64);
        ctx.fillStyle = "#8a8f86";
        for (let x = 36; x < worldWidth - 36; x += 20) {
            ctx.fillRect(x, 180, 12, 6);
        }
        for (let y = 36; y < worldHeight - 36; y += 20) {
            ctx.fillRect(300, y, 6, 12);
        }

        // Small wooden bridges carry the footpath over the canal crossing.
        ctx.fillStyle = "#8a5a34";
        for (let x = 60; x < worldWidth - 60; x += 160) {
            ctx.fillRect(x, 172, 36, 8);
            ctx.fillRect(x, 192, 36, 8);
            ctx.fillStyle = "#5a3d24";
            ctx.fillRect(x, 172, 3, 28);
            ctx.fillRect(x + 33, 172, 3, 28);
            ctx.fillStyle = "#8a5a34";
        }

        // Golden rice plants fill the paddies, swaying rows at a time.
        ctx.fillStyle = "#7a9a3f";
        paddyRows.forEach((y) => {
            for (let x = 64; x < worldWidth - 40; x += 20) {
                ctx.fillRect(x, y - 20, 3, 12);
                ctx.fillRect(x + 4, y - 16, 3, 10);
            }
        });
        ctx.fillStyle = "#e2c15c";
        paddyRows.forEach((y) => {
            for (let x = 68; x < worldWidth - 40; x += 40) {
                ctx.fillRect(x, y - 22, 2, 4);
            }
        });

        // A scarecrow watches over the fields near the entry road.
        ctx.fillStyle = "#8a5a34";
        ctx.fillRect(56, 60, 3, 22);
        ctx.fillRect(48, 66, 20, 3);
        ctx.fillStyle = "#d9c48a";
        ctx.fillRect(50, 52, 14, 12);
        ctx.fillStyle = "#c0392b";
        ctx.fillRect(52, 48, 10, 6);
        ctx.fillStyle = "#6b8a5f";
        ctx.fillRect(48, 64, 20, 4);

        // A water wheel turns beside the canal, feeding the paddies.
        const wheelAngle = Date.now() / 900;
        ctx.save();
        ctx.translate(452, 100);
        ctx.fillStyle = "#3f2f22";
        ctx.fillRect(-3, 20, 6, 24);
        ctx.rotate(wheelAngle % (Math.PI * 2));
        ctx.strokeStyle = "#8a5a34";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(angle) * 18, Math.sin(angle) * 18);
            ctx.stroke();
        }
        ctx.restore();

        // A stone lantern lights the footpath after dusk.
        ctx.fillStyle = "#8a8f86";
        ctx.fillRect(280, 152, 10, 14);
        ctx.fillRect(277, 162, 16, 6);
        ctx.fillStyle = "#f0972f";
        ctx.fillRect(280, 154, 10, 6);

        // Pilgrim markers line the road toward the sacred mountain.
        ctx.fillStyle = "#8a8f86";
        for (let x = 340; x < 560; x += 72) {
            ctx.fillRect(x, 156, 8, 16);
            ctx.fillStyle = "#c0392b";
            ctx.fillRect(x + 1, 156, 6, 3);
            ctx.fillStyle = "#8a8f86";
        }

        // A small shrine and storehouse serve the farming village.
        ctx.fillStyle = "#b58a58";
        ctx.fillRect(504, 72, 56, 40);
        ctx.fillStyle = "#8c5c38";
        ctx.fillRect(520, 56, 24, 16);
        ctx.fillStyle = "#d6b56c";
        ctx.fillRect(532, 32, 4, 32);
        ctx.fillRect(516, 44, 36, 4);
        ctx.fillStyle = "#c0392b";
        ctx.fillRect(556, 76, 6, 32);
        ctx.fillRect(580, 76, 6, 32);
        ctx.fillRect(550, 72, 42, 6);
        ctx.fillRect(554, 84, 34, 5);

        // Mt. Haguro, sacred and forested, rises in the distance.
        drawOverheadRidge(112, 172, 180, 132, "#4c6b4a", "#33482f", "#6b8a5f");

        // An ancient cedar grove hides the mountain's Five-Story Pagoda.
        for (let ty = 148; ty < 236; ty += 22) {
            for (let tx = 32; tx < 200; tx += 22) {
                if ((tx > 84 && tx < 132 && ty > 168) || pseudoRandom(tx, ty) < 0.3) {
                    continue;
                }

                const cx = tx + Math.floor(pseudoRandom(tx + 2, ty) * 8) - 4;
                const cy = ty + Math.floor(pseudoRandom(tx, ty + 2) * 6) - 3;

                ctx.fillStyle = "#3a2a1e";
                ctx.fillRect(cx + 6, cy + 12, 4, 8);
                ctx.fillStyle = "#2f4a30";
                ctx.beginPath();
                ctx.moveTo(cx + 8, cy - 4);
                ctx.lineTo(cx, cy + 16);
                ctx.lineTo(cx + 16, cy + 16);
                ctx.fill();
                ctx.fillStyle = "#3f7048";
                ctx.fillRect(cx + 6, cy + 4, 4, 3);
            }
        }

        // The red pagoda emerges from the canopy as a reward for exploring.
        ctx.fillStyle = "rgba(20, 14, 10, 0.3)";
        ctx.fillRect(96, 128, 32, 104);
        ctx.fillStyle = "#6b4c34";
        ctx.fillRect(100, 160, 24, 72);
        ctx.fillStyle = "#8c2a24";
        for (let y = 148, w = 44; y > 88; y -= 20, w -= 6) {
            ctx.fillRect(112 - w / 2, y, w, 8);
        }
        ctx.fillStyle = "#d6b56c";
        ctx.fillRect(110, 84, 4, 8);
    }

    if (currentScene === "kanazawa") {
        // Mountains of the Hokuriku interior, seen from above behind the city.
        drawOverheadRidge(worldWidth - 160, 60, 176, 88, "#6d7a63", "#4f5c48", "#98a687");

        // Kanazawa Castle's white walls and green-tiled roofline.
        ctx.fillStyle = "rgba(20, 16, 12, 0.3)";
        ctx.fillRect(worldWidth - 212, 68, 96, 40);
        ctx.fillStyle = "#e7e2d3";
        ctx.fillRect(worldWidth - 216, 64, 96, 40);
        ctx.strokeStyle = "#8a8272";
        ctx.lineWidth = 2;
        ctx.strokeRect(worldWidth - 216, 64, 96, 40);
        ctx.fillStyle = "#4c6b5a";
        ctx.fillRect(worldWidth - 224, 52, 112, 16);
        ctx.fillRect(worldWidth - 184, 24, 32, 16);
        ctx.fillStyle = "#e7e2d3";
        ctx.fillRect(worldWidth - 176, 32, 16, 24);

        // A craftsman's yard: forges, anvils, and drying racks for blades.
        drawTexturedGround(0, 176, worldWidth, worldHeight - 176, "#6b5c46", "#7d6d52");
        ctx.fillStyle = "#4a3d2e";
        for (let x = 96; x < worldWidth - 96; x += 160) {
            ctx.fillStyle = "rgba(20, 16, 12, 0.35)";
            ctx.fillRect(x + 4, 100, 72, 56);
            ctx.fillStyle = "#4a3d2e";
            ctx.fillRect(x, 96, 72, 56);
            ctx.strokeStyle = "#2c2318";
            ctx.lineWidth = 2;
            ctx.strokeRect(x, 96, 72, 56);
            ctx.fillStyle = "#b5502f";
            ctx.fillRect(x + 16, 112, 16, 16);
            ctx.fillStyle = "#e8b463";
            ctx.fillRect(x + 19, 115, 10, 10);
            ctx.fillStyle = "#4a3d2e";
        }
        ctx.fillStyle = "#9a978c";
        ctx.fillRect(280, 200, 80, 12);
        ctx.fillRect(280, 200, 12, 64);

        // Kenrokuen's garden pond, with a stone lantern on its bank.
        ctx.fillStyle = "#4b8190";
        ctx.fillRect(48, 208, 88, 56);
        ctx.strokeStyle = "#d0b77c";
        ctx.lineWidth = 5;
        ctx.strokeRect(48, 208, 88, 56);
        ctx.fillStyle = "#8a7c66";
        ctx.fillRect(148, 224, 10, 20);
        ctx.fillRect(145, 218, 16, 8);

        // Higashi Chaya's preserved teahouse row along the district edge.
        ctx.fillStyle = "#5a3d2c";
        for (let x = 320; x < 480; x += 48) {
            ctx.fillRect(x, 200, 36, 32);
            ctx.fillStyle = "#c9a66b";
            ctx.fillRect(x + 6, 210, 24, 14);
            ctx.fillStyle = "#5a3d2c";
        }
    }

    if (currentScene === "busan") {
        // A busy international harbor, distinct from Hakodate's quiet dock.
        ctx.fillStyle = "#33566f";
        ctx.fillRect(0, 0, worldWidth, 128);
        ctx.fillStyle = "#5b7a99";
        ctx.fillRect(0, 240, worldWidth, worldHeight - 240);
        ctx.fillStyle = "#7fa0b8";
        for (let y = 16; y < 120; y += 28) {
            ctx.fillRect(48, y, worldWidth - 96, 3);
        }
        for (let y = 248; y < worldHeight - 16; y += 28) {
            ctx.fillRect(48, y, worldWidth - 96, 3);
        }

        // A long boardwalk pier is the only dry crossing through the harbor.
        ctx.fillStyle = "#8a5a34";
        ctx.fillRect(0, 128, worldWidth, 112);
        ctx.fillStyle = "#6e432d";
        ctx.fillRect(0, 128, worldWidth, 4);
        ctx.fillRect(0, 236, worldWidth, 4);
        ctx.fillStyle = "#5a3d24";
        for (let x = 8; x < worldWidth; x += 16) {
            ctx.fillRect(x, 134, 4, 96);
        }

        ctx.fillStyle = "#4a3029";
        for (let x = 96; x < worldWidth - 96; x += 176) {
            ctx.fillRect(x, 176, 96, 10);
            ctx.fillRect(x + 24, 130, 6, 46);
            ctx.fillStyle = "#e2dccb";
            ctx.beginPath();
            ctx.moveTo(x + 24, 134);
            ctx.lineTo(x + 24, 168);
            ctx.lineTo(x + 60, 168);
            ctx.fill();
            ctx.fillStyle = "#4a3029";
        }
    }

    if (currentScene === "nagasaki") {
        // Steep hillsides, seen from above as a terraced rise along the top.
        drawTexturedGround(0, 0, worldWidth, 96, "#4a5a48", "#5a6957");
        ctx.fillStyle = "#2e3a2c";
        for (let x = 0; x < worldWidth; x += 16) {
            ctx.fillRect(x, 92 + (pseudoRandom(x, 0) < 0.5 ? 0 : 4), 16, 4);
        }

        // Terraced rooftops dot the hillside above the quarter.
        ctx.fillStyle = "#8c7454";
        for (let x = 24; x < worldWidth - 24; x += 64) {
            ctx.fillRect(x, 44, 20, 10);
            ctx.fillStyle = "#453a2f";
            ctx.fillRect(x + 2, 48, 16, 6);
            ctx.fillStyle = "#8c7454";
        }

        // The harbor bay narrows between the hills.
        ctx.fillStyle = "#356b80";
        ctx.fillRect(0, 200, worldWidth, worldHeight - 200);
        ctx.fillStyle = "#72a9b2";
        for (let y = 208; y < worldHeight; y += 20) {
            ctx.fillRect(32, y, 48, 3);
            ctx.fillRect(160, y + 8, 40, 3);
        }

        // Dejima, the small fan-shaped former Dutch trading enclave.
        ctx.fillStyle = "#c9a66b";
        ctx.beginPath();
        ctx.moveTo(280, 224);
        ctx.lineTo(360, 216);
        ctx.lineTo(376, 232);
        ctx.lineTo(360, 248);
        ctx.lineTo(280, 240);
        ctx.fill();
        ctx.fillStyle = "#453a2f";
        ctx.fillRect(296, 216, 24, 16);
        ctx.fillRect(332, 214, 20, 18);
        ctx.fillStyle = "#8c7454";
        ctx.fillRect(298, 220, 20, 6);
        ctx.fillRect(334, 218, 16, 6);

        // Warehouses along the trade quarter, terraced up the hillside.
        ctx.fillStyle = "#453a2f";
        for (let x = 64; x < worldWidth - 64; x += 140) {
            ctx.fillRect(x, 88, 104, 88);
            ctx.fillStyle = "#8c7454";
            ctx.fillRect(x + 8, 96, 88, 16);
            ctx.fillStyle = "#453a2f";
        }
    }

    if (currentScene === "kagoshima") {
        // Sakurajima, seen from above as a volcanic island across the bay,
        // with a crater and lava glow at its center instead of a peak profile.
        drawOverheadRidge(worldWidth / 2, 100, 260, 120, "#4a3833", "#382a26", "#8a6a5a");
        ctx.fillStyle = "#2b1f1c";
        ctx.beginPath();
        ctx.arc(worldWidth / 2, 96, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#c0392b";
        ctx.beginPath();
        ctx.arc(worldWidth / 2, 96, 10, 0, Math.PI * 2);
        ctx.fill();

        // Steam vents rise from the slopes.
        ctx.fillStyle = "rgba(220, 220, 210, 0.6)";
        ctx.beginPath();
        ctx.arc(worldWidth / 2 - 10, 96, 6, 0, Math.PI * 2);
        ctx.arc(worldWidth / 2 + 24, 132, 8, 0, Math.PI * 2);
        ctx.arc(worldWidth / 2 - 48, 156, 7, 0, Math.PI * 2);
        ctx.fill();

        // The sheltered bay separates the volcano from the training grounds.
        ctx.fillStyle = "#356b80";
        ctx.fillRect(0, 176, worldWidth, 72);
        ctx.fillStyle = "#72a9b2";
        for (let y = 184; y < 240; y += 20) {
            ctx.fillRect(64, y, 48, 3);
            ctx.fillRect(400, y + 8, 56, 3);
        }

        ctx.fillStyle = "#6b4f47";
        drawTexturedGround(0, 248, worldWidth, worldHeight - 248, "#6b4f47", "#7d5f52");
        ctx.fillStyle = "#8a7060";
        ctx.fillRect(160, 296, 320, 12);
        ctx.fillStyle = "#4a3833";
        for (let x = 40; x < worldWidth - 40; x += 96) {
            ctx.fillRect(x, 300, 8, 6);
            ctx.fillRect(x + 32, 312, 8, 6);
        }
    }

    ctx.strokeStyle = "#3f5140";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, worldWidth - 8, worldHeight - 8);

    drawRegionGates();
    drawRegionalNPC();
}

function drawDugTiles() {

    dugTiles.forEach((key) => {
        const parts = key.split(":");
        const scene = parts.length === 2 ? parts[0] : "hakodate";
        if (scene !== currentScene) {
            return;
        }
        const [column, row] = parts[parts.length - 1].split(",").map(Number);
        const x = column * TILE_SIZE;
        const y = row * TILE_SIZE;

        ctx.fillStyle = "#5a3d27";
        ctx.fillRect(x + 1, y + 2, 14, 12);
        ctx.fillStyle = "#3f2a1a";
        ctx.fillRect(x + 2, y + 5, 12, 1);
        ctx.fillRect(x + 2, y + 9, 12, 1);
        ctx.fillStyle = "#7a5436";
        ctx.fillRect(x + 3, y + 3, 4, 2);
        ctx.fillRect(x + 9, y + 7, 4, 2);
        ctx.fillRect(x + 4, y + 11, 5, 2);
    });
}

function drawSakataSetPieces() {

    SAKATA_WAREHOUSES.forEach((warehouseBlock, index) => {
        const { x, y, width, height } = warehouseBlock;

        ctx.fillStyle = "rgba(25, 22, 18, 0.3)";
        ctx.fillRect(x + 3, y + 4, width, height);

        ctx.fillStyle = "#e8e4d8";
        ctx.fillRect(x, y + 14, width, height - 14);
        ctx.fillStyle = "#c9c4b4";
        ctx.fillRect(x, y + 40, width, 8);
        ctx.fillStyle = "#5a4a3a";
        ctx.fillRect(x, y + 28, width, 2);

        ctx.fillStyle = "#3b3a42";
        ctx.fillRect(x - 2, y, width + 4, 18);
        ctx.fillStyle = "#555463";
        for (let tileX = x; tileX < x + width; tileX += 8) {
            ctx.fillRect(tileX, y + 2, 1, 14);
        }

        ctx.fillStyle = index === 2 ? "#4a3326" : "#6b4b3a";
        ctx.fillRect(x + 24, y + 26, 16, 22);
        ctx.fillStyle = "#e7e7e7";
        ctx.font = "bold 9px Arial";
        ctx.fillText(String(index + 1), x + 29, y + 40);

        if (index === 2) {
            ctx.fillStyle = "#d6b56c";
            ctx.fillRect(x + 36, y + 36, 2, 3);
        }
    });

    const centerX = 40;

    for (let story = 0; story < 5; story++) {
        const bottom = 128 - story * 17;
        const bodyWidth = 36 - story * 4;

        ctx.fillStyle = "#6b4a32";
        ctx.fillRect(centerX - bodyWidth / 2, bottom - 12, bodyWidth, 12);
        ctx.fillStyle = "#4a3324";
        ctx.fillRect(centerX - bodyWidth / 2, bottom - 12, 3, 12);
        ctx.fillRect(centerX + bodyWidth / 2 - 3, bottom - 12, 3, 12);

        ctx.fillStyle = "#3d4a3f";
        ctx.fillRect(centerX - bodyWidth / 2 - 6, bottom - 17, bodyWidth + 12, 5);
        ctx.fillStyle = "#566856";
        ctx.fillRect(centerX - bodyWidth / 2 - 6, bottom - 17, bodyWidth + 12, 1);
    }

    ctx.fillStyle = "#c9a85a";
    ctx.fillRect(centerX - 1, 28, 2, 16);
    ctx.fillRect(centerX - 3, 33, 6, 1);
    ctx.fillRect(centerX - 3, 37, 6, 1);
    ctx.fillStyle = "#2b1c1a";
    ctx.fillRect(centerX - 6, 118, 12, 10);
    ctx.fillStyle = "#a8a39a";
    ctx.fillRect(centerX - 14, 128, 28, 4);
    ctx.fillRect(centerX - 18, 132, 36, 4);

    if (!worldState.flags["sakata-pagoda-cleared"] && !DEBUG_UNLOCK_GATES) {
        ctx.fillStyle = "#6b4630";
        ctx.fillRect(16, 158, 48, 3);
        ctx.fillRect(16, 164, 48, 3);
        [16, 31, 46, 61].forEach((postX) => ctx.fillRect(postX, 154, 3, 16));
        drawYakuzaSprite(32, 174);
    }

    if (worldState.flags["agent-k-sakata-key-found"]) {
        ctx.fillStyle = "#4a3326";
        ctx.fillRect(80, 320, 64, 48);
        ctx.fillStyle = "#8b5e3c";
        ctx.fillRect(76, 316, 72, 10);
        ctx.fillStyle = "#6b4b36";
        ctx.fillRect(104, 344, 16, 24);
        ctx.fillStyle = "#d6b56c";
        ctx.fillRect(114, 356, 2, 3);
    }
}

function drawNagasakiLantern(x, y, restored) {

    ctx.fillStyle = "rgba(20, 16, 12, 0.3)";
    ctx.fillRect(x - 9, y + 17, 20, 4);
    ctx.fillStyle = restored ? "#9c9b8e" : "#6e6c62";
    ctx.fillRect(x - 5, y + 10, 12, 4);
    ctx.fillRect(x - 2, y + 2, 6, 9);
    ctx.fillRect(x - 8, y - 1, 18, 4);
    ctx.fillRect(x - 5, y - 9, 12, 8);
    ctx.fillRect(x - 10, y - 12, 22, 3);
    ctx.fillRect(x - 7, y - 16, 16, 4);

    if (restored) {
        ctx.fillStyle = "rgba(240, 199, 107, 0.22)";
        ctx.beginPath();
        ctx.arc(x + 1, y - 5, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f0c76b";
        ctx.fillRect(x - 2, y - 7, 5, 5);
    } else {
        ctx.fillStyle = "#546a4c";
        ctx.fillRect(x - 7, y - 12, 6, 3);
        ctx.fillRect(x + 3, y + 4, 5, 3);
    }
}

function drawNagasakiGarden() {

    const bonsaiDone = worldState.flags["nagasaki-bonsai-complete"];
    const gravelDone = worldState.flags["nagasaki-gravel-complete"];
    const waterDone = worldState.flags["nagasaki-water-complete"];
    const lanternDone = worldState.flags["nagasaki-lantern-complete"];
    const bellsDone = worldState.flags["nagasaki-bells-complete"];

    // Meandering stepping-stone paths.
    for (const [pathX, pathY] of [
        [32, 192], [80, 192], [128, 192], [176, 192], [224, 192], [272, 192],
        [320, 192], [368, 192], [416, 192], [464, 192], [512, 192], [560, 192],
        [128, 96], [128, 144], [288, 96], [288, 144], [480, 240], [480, 288]
    ]) {
        ctx.fillStyle = "#b8ad91";
        ctx.fillRect(pathX, pathY, 20, 9);
        ctx.fillStyle = "#d2c7a8";
        ctx.fillRect(pathX + 2, pathY + 1, 14, 2);
        ctx.fillStyle = "#8e8267";
        ctx.fillRect(pathX + 4, pathY + 6, 12, 1);
    }

    // Harbor view through the far garden trees.
    ctx.fillStyle = "#476e82";
    ctx.fillRect(512, 16, 112, 56);
    ctx.fillStyle = "#8aa9ad";
    ctx.fillRect(520, 28, 90, 2);
    ctx.fillRect(536, 44, 74, 1);
    ctx.fillStyle = "#d8c08a";
    ctx.fillRect(560, 18, 16, 5);

    for (let tree = 0; tree < 7; tree++) {
        const x = 28 + tree * 88;
        const y = tree % 2 === 0 ? 48 : 312;
        ctx.fillStyle = "#5a3d27";
        ctx.fillRect(x + 13, y + 18, 7, 28);
        ctx.fillStyle = tree % 2 === 0 ? "#315e43" : "#497344";
        ctx.beginPath();
        ctx.ellipse(x + 16, y + 14, 22, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#76935a";
        ctx.fillRect(x + 8, y + 7, 5, 3);

        if (tree % 3 === 0) {
            ctx.fillStyle = "#e4b7c4";
            ctx.fillRect(x + 4, y + 16, 3, 3);
            ctx.fillRect(x + 24, y + 8, 3, 3);
        }
    }

    // Central karesansui gravel bed and stones.
    ctx.fillStyle = "#b9b19c";
    ctx.fillRect(184, 72, 152, 88);
    ctx.fillStyle = "#d2cbb7";
    ctx.fillRect(188, 76, 144, 80);
    ctx.fillStyle = "#77766d";
    ctx.beginPath();
    ctx.ellipse(222, 108, 13, 9, -0.3, 0, Math.PI * 2);
    ctx.ellipse(280, 90, 11, 8, 0.4, 0, Math.PI * 2);
    ctx.ellipse(291, 134, 16, 10, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#97958a";
    ctx.fillRect(217, 101, 9, 3);
    ctx.fillRect(275, 84, 8, 3);
    ctx.fillRect(284, 127, 11, 4);

    if (gravelDone) {
        ctx.strokeStyle = "#8b887c";
        ctx.lineWidth = 1;
        for (const offset of [0, 7, 14, 21, 28]) {
            ctx.beginPath();
            ctx.ellipse(256, 116, 22 + offset, 11 + offset / 2, 0, 0.3, Math.PI * 1.8);
            ctx.stroke();
        }
    } else {
        ctx.fillStyle = "#9b9481";
        ctx.fillRect(193, 84, 35, 2);
        ctx.fillRect(245, 148, 48, 2);
        ctx.fillRect(304, 108, 22, 2);
    }

    // Pond, stream and fish return after the channels are aligned.
    ctx.fillStyle = "#335b67";
    ctx.beginPath();
    ctx.ellipse(376, 144, 52, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = waterDone ? "#4a91a0" : "#527b82";
    ctx.beginPath();
    ctx.ellipse(376, 141, 47, 31, 0, 0, Math.PI * 2);
    ctx.fill();

    if (waterDone) {
        ctx.strokeStyle = "#a5d6d4";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(500, 198);
        ctx.bezierCurveTo(470, 184, 452, 168, 425, 157);
        ctx.stroke();
        ctx.fillStyle = "#e7d17c";
        [[354, 136], [390, 151], [374, 125]].forEach(([fishX, fishY], index) => {
            const swim = Math.sin(performance.now() / 500 + index) * 2;
            ctx.fillRect(fishX + swim, fishY, 8, 3);
            ctx.fillRect(fishX - 2 + swim, fishY + 1, 2, 1);
        });
    } else {
        ctx.fillStyle = "#6b806e";
        ctx.fillRect(344, 126, 16, 5);
        ctx.fillRect(382, 151, 18, 4);
    }

    // Bonsai, shaped by the keeper's guidance.
    ctx.fillStyle = "#5a3d27";
    ctx.fillRect(106, 106, 9, 38);
    ctx.fillStyle = "#67513a";
    ctx.fillRect(108, 106, 18, 4);
    ctx.fillStyle = "#315b3b";
    if (bonsaiDone) {
        [[108, 84, 28], [88, 98, 22], [124, 101, 22], [103, 116, 25]].forEach(([bx, by, size]) => {
            ctx.beginPath();
            ctx.ellipse(bx, by, size / 2, 9, 0, 0, Math.PI * 2);
            ctx.fill();
        });
    } else {
        ctx.beginPath();
        ctx.ellipse(104, 85, 23, 12, -0.5, 0, Math.PI * 2);
        ctx.ellipse(131, 79, 19, 10, 0.3, 0, Math.PI * 2);
        ctx.ellipse(85, 105, 18, 10, 0.2, 0, Math.PI * 2);
        ctx.ellipse(132, 112, 21, 12, -0.2, 0, Math.PI * 2);
        ctx.fill();
    }

    // Pavilion looking over the harbor.
    ctx.fillStyle = "#68462d";
    ctx.fillRect(480, 64, 72, 40);
    ctx.fillStyle = "#e8dfcb";
    ctx.fillRect(486, 72, 60, 30);
    ctx.fillStyle = "#3f5048";
    ctx.fillRect(492, 78, 48, 24);
    ctx.fillStyle = "#293d39";
    ctx.beginPath();
    ctx.moveTo(470, 72);
    ctx.lineTo(488, 54);
    ctx.lineTo(544, 54);
    ctx.lineTo(562, 72);
    ctx.fill();
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(484, 72, 64, 3);

    drawNagasakiLantern(64, 246, lanternDone);
    drawNagasakiLantern(536, 280, lanternDone);

    // Wind bells are visible even before they are rehung.
    ctx.strokeStyle = "#7b6648";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(496, 224);
    ctx.lineTo(512, 246);
    ctx.stroke();
    for (let bell = 0; bell < 5; bell++) {
        const x = 500 + bell * 8;
        const y = bellsDone ? 242 + Math.sin(performance.now() / 260 + bell) * 2 : 252 + (bell % 2) * 7;
        ctx.strokeStyle = "#c2a15c";
        ctx.beginPath();
        ctx.moveTo(x, 236);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = bellsDone ? "#d8c08a" : "#77756d";
        ctx.fillRect(x - 3, y, 6, 7);
        ctx.fillStyle = bellsDone ? "#e6c875" : "#6b675e";
        ctx.fillRect(x - 2, y + 2, 4, 2);
    }

    drawGardenPerson(112, 128, "#466b4c", "#d6c69d");
    drawGardenPerson(240, 96, "#62765a", "#b89b6d");
    drawGardenPerson(448, 176, "#668c8a", "#d7c8a5");
    drawGardenPerson(168, 272, "#75625a", "#aeb4a3");
    drawGardenPerson(504, 240, "#5f7180", "#d3bd83");

    const allActivitiesComplete = ["bonsai", "gravel", "water", "lantern", "bells"].every(
        (activity) => worldState.flags[`nagasaki-${activity}-complete`]
    );

    if (allActivitiesComplete) {
        drawGardenPerson(320, 64, "#75614e", "#d0c4aa");
    }
}

function drawGorgeEntrance() {

    ctx.fillStyle = "#6d675c";
    ctx.fillRect(64, 104, 32, 32);
    ctx.fillStyle = "#4d6b3f";
    ctx.fillRect(64, 104, 32, 6);
    ctx.fillStyle = "#1d1a1a";
    ctx.fillRect(72, 114, 16, 22);
    ctx.fillStyle = "#4a8fb0";
    ctx.fillRect(78, 116, 4, 20);
}

function drawGorge() {

    const tick = Math.floor(performance.now() / 100);
    const falls = worldState.flags["oirase-falls-open"];
    const flow = sluiceStates.filter(Boolean).length;
    const firstColumn = Math.max(0, Math.floor(camera.x / TILE_SIZE));
    const lastColumn = Math.min(
        GORGE_WIDTH - 1,
        Math.ceil((camera.x + GAME_WIDTH) / TILE_SIZE)
    );
    const firstRow = Math.max(0, Math.floor(camera.y / TILE_SIZE));
    const lastRow = Math.min(
        GORGE_HEIGHT - 1,
        Math.ceil((camera.y + GAME_HEIGHT) / TILE_SIZE)
    );

    for (let row = firstRow; row <= lastRow; row++) {
        for (let column = firstColumn; column <= lastColumn; column++) {

            const tile = gorgeMap[row][column];
            const x = column * TILE_SIZE;
            const y = row * TILE_SIZE;

            if (tile === 1) {
                ctx.fillStyle = "#3d3a36";
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = "#4b4742";
                ctx.fillRect(x + 1, y + 1, 14, 5);
                ctx.fillStyle = "#2e2c29";
                ctx.fillRect(x + 2 + Math.floor(pseudoRandom(x, y) * 8), y + 9, 5, 4);
            } else if (tile === 0) {
                const inCave = row <= 5;

                ctx.fillStyle = inCave ? "#4a4338" : "#8a8274";
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = inCave ? "#3b352c" : "#776f62";
                ctx.fillRect(
                    x + 3 + Math.floor(pseudoRandom(x, y) * 8),
                    y + 4 + Math.floor(pseudoRandom(y, x) * 8),
                    3,
                    2
                );

                if (!inCave && pseudoRandom(x + 7, y + 3) < 0.12) {
                    ctx.fillStyle = "#5f7a4a";
                    ctx.fillRect(x + 5, y + 9, 6, 3);
                }
            } else if (tile === 7 && falls) {
                ctx.fillStyle = "#6a8a8a";
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

                if (column === 3 || column === 8) {
                    ctx.fillStyle = "#7fb6c9";
                    ctx.fillRect(x + (column === 3 ? 0 : 10), y, 6, TILE_SIZE);
                }
            } else {
                const isFall = tile === 7 || row <= 5;
                const speed = isFall ? 2 + flow : 1;
                const offset = (tick * speed + column * 5) % TILE_SIZE;

                ctx.fillStyle = isFall ? "#5aa0c0" : "#3f7f9a";
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = isFall ? "#e7f3f7" : "#7fb6c9";
                ctx.fillRect(x + 3, y + offset, 2, 5);
                ctx.fillRect(x + 10, y + (offset + 8) % TILE_SIZE, 2, 4);
            }
        }
    }

    const focus = getFocusedSluice();

    GORGE_GATE_ROWS.forEach((row, index) => {
        const y = row * TILE_SIZE;
        const isOpen = sluiceStates[index];

        ctx.fillStyle = "#5a4438";
        ctx.fillRect(144, y + 1, 16, 14);

        if (isOpen) {
            ctx.fillStyle = "#4d8fb0";
            ctx.fillRect(146, y + 5, 12, 9);
            ctx.fillStyle = "#e7f3f7";
            ctx.fillRect(147 + (tick % 8), y + 7, 2, 4);
            ctx.fillStyle = "#8c5c38";
            ctx.fillRect(146, y + 3, 12, 3);
        } else {
            ctx.fillStyle = "#8c5c38";
            ctx.fillRect(146, y + 3, 12, 11);
            ctx.fillStyle = "#6b4630";
            ctx.fillRect(146, y + 7, 12, 1);
            ctx.fillRect(146, y + 11, 12, 1);
        }

        ctx.fillStyle = isOpen ? "#d6b56c" : "#8a4d3c";
        ctx.fillRect(131, y + 4, 10, 8);
        ctx.fillStyle = "#2b1c1a";
        ctx.fillRect(135, y + 4, 2, 8);
        ctx.fillRect(131, y + 7, 10, 2);
        ctx.font = "bold 8px Arial";
        ctx.fillText(String(index + 1), 120, y + 11);

        if (focus >= 0 && Math.abs(index - focus) <= 1) {
            ctx.strokeStyle = index === focus ? "#f0c76b" : "#ffffff";
            ctx.lineWidth = 2;
            ctx.strokeRect(117, y + 1, 45, 14);
        }

        if (index < GORGE_GATE_ROWS.length - 1) {
            ctx.fillStyle = "#6b6b6b";

            for (
                let chainY = y - 3;
                chainY > GORGE_GATE_ROWS[index + 1] * TILE_SIZE + TILE_SIZE;
                chainY -= 4
            ) {
                ctx.fillRect(142, chainY, 2, 2);
            }
        }
    });

    const chestOpened = worldState.flags["oirase-armor-found"];

    ctx.fillStyle = "#6b3f2a";
    ctx.fillRect(88, 52, 16, 12);
    ctx.fillStyle = chestOpened ? "#2b1c1a" : "#8c5c38";
    ctx.fillRect(88, chestOpened ? 44 : 48, 16, 6);
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(95, 53, 2, 4);
}

function drawBusanHouse(house) {

    const { x, y, width, height, roof, symbol } = house;

    ctx.fillStyle = "rgba(20, 16, 12, 0.3)";
    ctx.fillRect(x + 3, y + 5, width, height);
    ctx.fillStyle = "#e4d7c1";
    ctx.fillRect(x + 4, y + 15, width - 8, height - 15);
    ctx.fillStyle = "#b99b77";
    ctx.fillRect(x + 7, y + 24, 8, 8);
    ctx.fillRect(x + width - 15, y + 24, 8, 8);
    ctx.fillStyle = "#5a4438";
    ctx.fillRect(x + width / 2 - 5, y + height - 14, 10, 14);

    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(x, y + 18);
    ctx.lineTo(x + 8, y + 3);
    ctx.lineTo(x + width - 8, y + 3);
    ctx.lineTo(x + width, y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#2e2b30";
    ctx.fillRect(x - 2, y + 17, width + 4, 3);

    ctx.fillStyle = "#f1e4c9";
    ctx.beginPath();
    ctx.arc(x + width / 2, y + 11, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#263b45";
    ctx.font = "bold 5px Arial";
    ctx.textAlign = "center";
    ctx.fillText(symbol.toUpperCase(), x + width / 2, y + 13);
    ctx.textAlign = "left";
}

function drawBusanEvidence(item) {

    const { x, y, id } = item;
    const found = worldState.flags[
        id === "busan-sun-sketch"
            ? "busan-sun-sketch-found"
            : id === "busan-sun-note"
                ? "busan-sun-note-found"
                : "busan-backdoor-clue-found"
    ];

    if (found) {
        return;
    }

    ctx.fillStyle = "#3b3028";
    ctx.fillRect(x + 1, y + 3, 14, 11);
    ctx.fillStyle = "#e7d8b7";
    ctx.fillRect(x, y, 14, 11);
    ctx.fillStyle = "#b3261e";
    ctx.fillRect(x + 2, y + 2, 4, 1);
    ctx.fillStyle = "#746e61";
    ctx.fillRect(x + 2, y + 5, 9, 1);
    ctx.fillRect(x + 2, y + 8, 6, 1);
    ctx.strokeStyle = "#f0c76b";
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 1, y - 1, 16, 13);
}

function drawBusanLandmarks() {

    for (const terraceY of [112, 176, 224]) {
        ctx.fillStyle = "#766c5b";
        ctx.fillRect(30, terraceY, 308, 3);
        ctx.fillStyle = "#92836b";
        for (let x = 34; x < 334; x += 16) {
            ctx.fillRect(x, terraceY + 3, 12, 2);
        }
    }

    BUSAN_HOUSES.forEach(drawBusanHouse);
    BUSAN_CLUES.forEach((clue) => {
        const id = clue.x === 40
            ? "busan-sun-sketch"
            : clue.x === 144 ? "busan-sun-note" : "busan-backdoor-letter";
        drawBusanEvidence({ ...clue, id });
    });

    // Ocean-facing stone platform and the temple roofs above the surf.
    ctx.save();
    ctx.translate(0, 32);

    ctx.fillStyle = "#5b5149";
    ctx.fillRect(444, 92, 152, 64);
    ctx.fillStyle = "#72665a";
    ctx.fillRect(452, 88, 140, 8);
    for (let x = 456; x < 588; x += 16) {
        ctx.fillStyle = "#8b7d6a";
        ctx.fillRect(x, 96, 10, 3);
    }

    ctx.fillStyle = "#e3d5bd";
    ctx.fillRect(472, 48, 96, 44);
    ctx.fillStyle = "#9b3e31";
    ctx.fillRect(480, 58, 80, 34);
    ctx.fillStyle = "#e2c99a";
    ctx.fillRect(488, 64, 64, 28);
    ctx.fillStyle = "#364a45";
    ctx.fillRect(502, 68, 36, 24);

    ctx.fillStyle = "#263d3d";
    ctx.beginPath();
    ctx.moveTo(462, 62);
    ctx.lineTo(480, 46);
    ctx.lineTo(560, 46);
    ctx.lineTo(578, 62);
    ctx.lineTo(570, 60);
    ctx.lineTo(560, 56);
    ctx.lineTo(480, 56);
    ctx.fill();
    ctx.fillStyle = "#b68d50";
    ctx.fillRect(475, 62, 90, 3);

    ctx.fillStyle = "#2d4d47";
    ctx.beginPath();
    ctx.moveTo(488, 46);
    ctx.lineTo(500, 35);
    ctx.lineTo(540, 35);
    ctx.lineTo(552, 46);
    ctx.fill();
    ctx.fillStyle = "#d6b56c";
    ctx.fillRect(518, 28, 2, 8);
    ctx.fillRect(514, 32, 10, 1);

    ctx.fillStyle = "#d6b56c";
    ctx.font = "bold 7px Arial";
    ctx.fillText("HAEDONG YONGGUNGSA", 462, 108);
    ctx.restore();

    drawBusanPerformer(472, 166, "#c64c63", "#e2bd5e");
    drawBusanPerformer(524, 162, "#397c8b", "#e5d5a5");
    drawBusanPerformer(552, 166, "#9454a1", "#d5a74f");
    drawBusanPerformer(496, 158, "#302c46", "#d6b56c");

    ctx.fillStyle = "#e7d8b7";
    ctx.fillRect(576, 174, 4, 12);
    ctx.fillRect(584, 170, 4, 16);
    ctx.fillStyle = "#b3261e";
    ctx.fillRect(574, 170, 8, 4);
    ctx.fillRect(582, 166, 8, 4);
}
