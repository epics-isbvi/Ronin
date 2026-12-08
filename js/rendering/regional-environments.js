const regionalTrailTiles = Object.fromEntries(
    Object.entries(regionalEnvironments).map(([scene, environment]) => {
        const tiles = new Set();
        environment.trails.forEach(([x1, y1, x2, y2]) => {
            for (let row = Math.min(y1, y2); row <= Math.max(y1, y2); row++) {
                for (let column = Math.min(x1, x2); column <= Math.max(x1, x2); column++) {
                    tiles.add(row * REGION_MAP_WIDTH + column);
                }
            }
        });
        return [scene, tiles];
    })
);

function drawRegionalEnvironment() {

    const environment = regionalEnvironments[currentScene];
    if (!environment) return;

    const tiles = regionalMaps[currentScene];
    const trails = regionalTrailTiles[currentScene];
    const phase = Math.floor(performance.now() / 450);
    const startColumn = Math.max(0, Math.floor(camera.x / TILE_SIZE));
    const endColumn = Math.min(REGION_MAP_WIDTH - 1, Math.ceil((camera.x + GAME_WIDTH) / TILE_SIZE));
    const startRow = Math.max(0, Math.floor(camera.y / TILE_SIZE));
    const endRow = Math.min(REGION_MAP_HEIGHT - 1, Math.ceil((camera.y + GAME_HEIGHT) / TILE_SIZE));
    const trailColors = {
        hakodate: "#a99c7e", aomori: "#778063", sakata: "#a78c69",
        kanazawa: "#c5b895", busan: "#bca27d", nagasaki: "#b6a58a", kagoshima: "#806e60"
    };

    ctx.save();
    for (let row = startRow; row <= endRow; row++) {
        for (let column = startColumn; column <= endColumn; column++) {
            const tile = tiles[row][column];
            const x = column * TILE_SIZE;
            const y = row * TILE_SIZE;
            const seed = (column * 17 + row * 31) % 13;

            if ((tile === 0 || tile === 2) && trails.has(row * REGION_MAP_WIDTH + column)) {
                ctx.fillStyle = trailColors[currentScene];
                ctx.globalAlpha = 0.62;
                ctx.fillRect(x + 2, y + 2, 12, 12);
                ctx.globalAlpha = 1;
                ctx.fillStyle = currentScene === "kagoshima" ? "#504941" : "#6f6958";
                if (currentScene === "kanazawa" || currentScene === "nagasaki") {
                    ctx.fillRect(x + 4, y + 4, 7, 5);
                    ctx.fillRect(x + 7, y + 10, 5, 2);
                } else if (currentScene === "busan" || currentScene === "sakata") {
                    ctx.fillRect(x + 2, y + 7, 12, 1);
                    ctx.fillRect(x + 7, y + 3, 1, 4);
                    ctx.fillRect(x + 4, y + 8, 1, 5);
                } else {
                    ctx.fillRect(x + 4 + seed % 4, y + 5, 3, 2);
                    ctx.fillRect(x + 9, y + 10, 2, 1);
                }
            }

            if (tile === 5 && seed % 4 === 0) {
                ctx.fillStyle = "rgba(220, 239, 230, 0.48)";
                ctx.fillRect(x + 3 + (phase + seed) % 5, y + 7, 5, 1);
                ctx.fillRect(x + 8 - (phase + seed) % 3, y + 11, 3, 1);
            }

            if (tile === 0 && currentScene === "aomori" && seed < 4) {
                ctx.fillStyle = "#4d684b";
                ctx.fillRect(x + 7, y + 6, 2, 7);
                ctx.fillRect(x + 4, y + 8, 8, 2);
                ctx.fillRect(x + 5, y + 5, 2, 2);
                ctx.fillRect(x + 9, y + 4, 2, 2);
            } else if (tile === 0 && currentScene === "nagasaki" && seed < 3) {
                ctx.fillStyle = "#9ca88f";
                ctx.fillRect(x + 2, y + 10, 12, 1);
                ctx.fillStyle = "#c5b99d";
                ctx.fillRect(x + 3, y + 8, 10, 1);
            } else if (tile === 0 && seed === 2) {
                if (currentScene === "aomori") {
                    ctx.fillStyle = "#bf9360";
                    ctx.fillRect(x + 4, y + 7, 3, 2);
                    ctx.fillRect(x + 10, y + 10, 2, 2);
                } else if (currentScene === "kanazawa") {
                    ctx.fillStyle = "#ded4b6";
                    ctx.fillRect(x + 3, y + 5, 9, 1);
                    ctx.fillRect(x + 4, y + 8, 9, 1);
                    ctx.fillRect(x + 3, y + 11, 9, 1);
                } else if (currentScene === "kagoshima") {
                    ctx.fillStyle = "#4d4743";
                    ctx.fillRect(x + 4, y + 7, 5, 3);
                    ctx.fillRect(x + 10, y + 11, 2, 2);
                } else if (currentScene === "nagasaki") {
                    ctx.fillStyle = "#d5b9a2";
                    ctx.fillRect(x + 4, y + 5, 2, 2);
                    ctx.fillRect(x + 10, y + 9, 2, 2);
                } else {
                    ctx.fillStyle = "#a58b68";
                    ctx.fillRect(x + 4, y + 7, 6, 2);
                    ctx.fillRect(x + 5, y + 10, 7, 1);
                }
            }

            if (currentScene === "hakodate" && tile === 2 && column >= 28 && (row === 10 || row === 11)) {
                ctx.fillStyle = "#8c6748";
                ctx.fillRect(x, y, 16, 16);
                ctx.fillStyle = "#b08a61";
                for (let plank = 2; plank < 16; plank += 5) ctx.fillRect(x, y + plank, 16, 1);
                ctx.fillStyle = "#604833";
                ctx.fillRect(x + 1, y, 1, 16);
            }
        }
    }

    drawRegionalWatercraft();
    drawRegionalDiscovery(environment.discovery);
    ctx.restore();
}

function drawRegionalWatercraft() {

    const boats = {
        hakodate: [[520, 80], [552, 288]],
        busan: [[112, 272], [432, 304]]
    }[currentScene] || [];
    const bob = Math.sin(performance.now() / 900) * 1.5;

    boats.forEach(([x, y]) => {
        if (x < camera.x - 30 || x > camera.x + GAME_WIDTH + 30 ||
            y < camera.y - 20 || y > camera.y + GAME_HEIGHT + 20) return;
        ctx.fillStyle = "rgba(25, 45, 50, 0.3)";
        ctx.fillRect(x - 15, y + 5, 30, 3);
        ctx.fillStyle = "#654638";
        ctx.fillRect(x - 15, y + bob, 30, 5);
        ctx.fillRect(x - 10, y + 5 + bob, 20, 3);
        ctx.fillStyle = "#af8860";
        ctx.fillRect(x - 8, y + 1 + bob, 16, 2);
        ctx.fillStyle = "#e0d0a6";
        ctx.fillRect(x - 1, y - 10 + bob, 2, 10);
        ctx.fillRect(x + 1, y - 9 + bob, 7, 6);
    });
}

function drawRegionalDiscovery(discovery) {

    const x = discovery.x;
    const y = discovery.y;
    if (x < camera.x - 16 || x > camera.x + GAME_WIDTH + 16 ||
        y < camera.y - 16 || y > camera.y + GAME_HEIGHT + 16) return;

    if (discovery.kind === "garden") {
        ctx.fillStyle = "#b9ad91";
        ctx.beginPath();
        ctx.ellipse(x, y, 22, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#e0d6bb";
        ctx.lineWidth = 1;
        for (let offset = -6; offset <= 6; offset += 4) {
            ctx.beginPath();
            ctx.moveTo(x - 15, y + offset);
            ctx.lineTo(x + 15, y + offset);
            ctx.stroke();
        }
    } else if (discovery.kind === "shrine") {
        ctx.fillStyle = "rgba(54, 91, 56, 0.65)";
        ctx.beginPath();
        ctx.ellipse(x, y + 2, 20, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#abb579";
        ctx.fillRect(x - 15, y + 4, 3, 2);
        ctx.fillRect(x + 11, y + 2, 4, 2);
    } else if (discovery.kind === "net" || discovery.kind === "basket") {
        ctx.fillStyle = "#9c805c";
        ctx.fillRect(x - 17, y - 8, 34, 17);
        ctx.fillStyle = "#6b503b";
        for (let line = -5; line <= 8; line += 5) ctx.fillRect(x - 17, y + line, 34, 1);
        ctx.fillStyle = "#d1b993";
        ctx.fillRect(x + 10, y - 5, 3, 3);
        ctx.fillRect(x - 14, y + 2, 3, 3);
    } else if (discovery.kind === "ledger" || discovery.kind === "view") {
        ctx.fillStyle = "#a99c83";
        ctx.fillRect(x - 16, y - 8, 32, 16);
        ctx.fillStyle = "#847c6a";
        ctx.fillRect(x - 16, y, 32, 1);
        ctx.fillRect(x - 6, y - 8, 1, 8);
        ctx.fillRect(x + 5, y + 1, 1, 7);
    } else {
        ctx.fillStyle = "#75645a";
        ctx.beginPath();
        ctx.ellipse(x, y, 18, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#b0a093";
        ctx.fillRect(x - 14, y - 1, 4, 1);
        ctx.fillRect(x + 9, y + 3, 3, 1);
    }

    ctx.fillStyle = "rgba(25, 28, 22, 0.28)";
    ctx.fillRect(x - 7, y + 4, 14, 3);
    if (discovery.kind === "net") {
        ctx.fillStyle = "#927a59";
        ctx.fillRect(x - 7, y - 4, 14, 8);
        ctx.strokeStyle = "#dbc99d";
        ctx.lineWidth = 1;
        for (let i = -5; i <= 5; i += 4) {
            ctx.beginPath();
            ctx.moveTo(x + i, y - 4);
            ctx.lineTo(x + i, y + 4);
            ctx.stroke();
        }
        ctx.fillRect(x - 7, y, 14, 1);
    } else if (discovery.kind === "shrine") {
        ctx.fillStyle = "#777b6c";
        ctx.fillRect(x - 5, y - 7, 10, 11);
        ctx.fillRect(x - 7, y - 9, 14, 3);
        ctx.fillStyle = "#464f40";
        ctx.fillRect(x - 2, y - 4, 4, 5);
        ctx.fillStyle = "#9eac75";
        ctx.fillRect(x - 6, y + 3, 4, 2);
    } else if (discovery.kind === "ledger") {
        ctx.fillStyle = "#6b4c34";
        ctx.fillRect(x - 2, y - 7, 4, 12);
        ctx.fillRect(x - 7, y - 7, 14, 6);
        ctx.fillStyle = "#d4bb8b";
        ctx.fillRect(x - 5, y - 5, 8, 1);
        ctx.fillRect(x - 5, y - 3, 6, 1);
    } else if (discovery.kind === "garden") {
        ctx.fillStyle = "#d6cbb0";
        ctx.fillRect(x - 8, y - 5, 16, 10);
        ctx.fillStyle = "#a49b88";
        ctx.fillRect(x - 6, y - 3, 12, 1);
        ctx.fillRect(x - 6, y + 2, 12, 1);
        ctx.fillStyle = "#6f756a";
        ctx.fillRect(x - 3, y - 2, 6, 4);
    } else if (discovery.kind === "basket") {
        ctx.fillStyle = "#886443";
        ctx.fillRect(x - 6, y - 4, 12, 8);
        ctx.fillStyle = "#c8a576";
        ctx.fillRect(x - 6, y - 4, 12, 2);
        ctx.fillRect(x - 4, y, 8, 1);
        ctx.fillRect(x - 2, y - 2, 1, 6);
        ctx.fillRect(x + 2, y - 2, 1, 6);
    } else if (discovery.kind === "view") {
        ctx.fillStyle = "#b9ad97";
        ctx.fillRect(x - 7, y - 3, 14, 8);
        ctx.fillStyle = "#706657";
        ctx.fillRect(x - 5, y - 1, 10, 1);
        ctx.fillRect(x - 3, y + 2, 6, 1);
    } else {
        ctx.fillStyle = "#504841";
        ctx.fillRect(x - 6, y - 4, 12, 8);
        ctx.fillStyle = "#8a7567";
        ctx.fillRect(x - 4, y - 3, 5, 2);
        ctx.fillRect(x + 2, y + 1, 2, 1);
    }
}
