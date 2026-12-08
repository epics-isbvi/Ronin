const INVENTORY_TABS = ["Weapons", "Armor", "Keys", "Items"];
let inventoryTab = 0;
let inventoryScroll = 0;
let inventorySelection = 0;
let equippedTool = null;
const INVENTORY_VISIBLE_ROWS = 7;

function toggleEquippedTool(item) {

    if (item === "shovel" || item === "fishing-rod") {
        equippedTool = equippedTool === item ? null : item;
    }
}

function getInventoryCategory(item) {
    if (item === "warrior-token") {
        return -1;
    }

    if (equipmentDefinitions.weapon[item]) {
        return 0;
    }

    if (equipmentDefinitions.armor[item]) {
        return 1;
    }

    return item.endsWith("-key") ? 2 : 3;
}

function drawInventory() {

    if (!inventoryOpen) {
        return;
    }

    ctx.fillStyle = "rgba(15, 18, 17, 0.94)";
    ctx.fillRect(24, 24, 272, 192);

    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 272, 192);

    ctx.textAlign = "left";
    ctx.fillStyle = "#d6b56c";
    ctx.font = "bold 14px Georgia";
    ctx.fillText("Inventory", 40, 46);

    ctx.font = "9px Arial";
    ctx.fillStyle = "#aaaaaa";
    ctx.textAlign = "right";
    ctx.fillText(
        `Lv ${player.level}  HP ${player.maxHealth}  ATK ${getPlayerWeaponDamage()}  DEF ${getPlayerArmorReduction()}`,
        280,
        46
    );

    INVENTORY_TABS.forEach((label, index) => {
        const x = 34 + index * 62;
        const selected = index === inventoryTab;
        const count = worldState.inventory.filter((item) => getInventoryCategory(item) === index).length;

        ctx.fillStyle = selected ? "#d6b56c" : "#2c332f";
        ctx.fillRect(x, 54, 58, 16);
        ctx.fillStyle = selected ? "#171717" : "#cccccc";
        ctx.font = "bold 9px Arial";
        ctx.textAlign = "center";
        ctx.fillText(`${label} (${count})`, x + 29, 65);
    });

    ctx.textAlign = "left";

    const allItems = worldState.inventory.filter((item) => getInventoryCategory(item) === inventoryTab);
    const gear = inventoryTab === 0 ? equipmentDefinitions.weapon : equipmentDefinitions.armor;
    const equippedTier = inventoryTab === 0 ? player.weaponLevel : player.armorLevel;
    const statName = inventoryTab === 0 ? "Damage" : "Defense";

    if (inventoryTab <= 1) {
        allItems.sort((a, b) => gear[b].tier - gear[a].tier);
    }

    const maxScroll = Math.max(0, allItems.length - INVENTORY_VISIBLE_ROWS);
    inventoryScroll = Math.max(0, Math.min(maxScroll, inventoryScroll));
    const items = allItems.slice(inventoryScroll, inventoryScroll + INVENTORY_VISIBLE_ROWS);

    ctx.font = "11px Arial";

    if (allItems.length === 0) {
        ctx.fillStyle = "#aaaaaa";
        ctx.fillText(`No ${INVENTORY_TABS[inventoryTab].toLowerCase()} yet.`, 40, 92);
    } else if (inventoryTab <= 1) {
        items.forEach((item, index) => {
            const y = 90 + index * 16;
            const tier = gear[item].tier;
            const diff = tier - equippedTier;

            ctx.fillStyle = gear[item].color;
            ctx.fillRect(40, y - 8, 8, 8);
            ctx.fillStyle = "#ffffff";
            ctx.fillText(getItemName(item), 54, y);

            ctx.textAlign = "right";
            ctx.fillStyle = "#dddddd";
            ctx.fillText(`${statName} ${tier}`, 220, y);
            ctx.fillStyle = diff === 0 ? "#d6b56c" : diff > 0 ? "#7fd18b" : "#d98080";
            ctx.fillText(diff === 0 ? "Equipped" : (diff > 0 ? `+${diff}` : `${diff}`), 272, y);
            ctx.textAlign = "left";
        });
    } else {
        items.forEach((item, index) => {
            const selected = inventoryScroll + index === inventorySelection;
            ctx.fillStyle = selected ? "#f0c76b" : "#ffffff";
            ctx.fillText(`${selected ? ">" : "-"} ${getItemName(item)}`, 40, 90 + index * 16);
            if (item === equippedTool) {
                ctx.textAlign = "right";
                ctx.fillText("Equipped", 272, 90 + index * 16);
                ctx.textAlign = "left";
            }
        });
    }

    if (maxScroll > 0) {
        const trackTop = 78;
        const trackHeight = INVENTORY_VISIBLE_ROWS * 16;
        const thumbHeight = Math.max(12, trackHeight * INVENTORY_VISIBLE_ROWS / allItems.length);
        const thumbY = trackTop + (trackHeight - thumbHeight) * inventoryScroll / maxScroll;

        ctx.fillStyle = "#2c332f";
        ctx.fillRect(280, trackTop, 4, trackHeight);
        ctx.fillStyle = "#d6b56c";
        ctx.fillRect(280, thumbY, 4, thumbHeight);
    }

    ctx.fillStyle = "#aaaaaa";
    ctx.font = "9px Arial";
    ctx.fillText(
        "Left/Right: tab  Up/Down: select  Space: equip",
        40,
        206
    );
}

function getItemName(item) {

    const names = {
        "wood-sword": "Wood Sword",
        "fathers-sword": "Father's Sword",
        "samurai-sword": "Samurai Sword",
        "shogun-sword": "Shogun Sword",
        "oni-blade": "Oni Blade",
        "kaga-blade": "Kaga Blade",
        "oni-armor": "Oni Armor",
        "kaga-armor": "Kaga Armor",
        "leather-armor": "Leather Armor",
        "warrior-armor": "Warrior Armor",
        "samurai-armor": "Samurai Armor",
        "shogun-armor": "Shogun Armor",
        "fishing-rod": "Fishing Rod",
        "fishing-line": "Fishing Line",
        "fishing-hook": "Fishing Hook",
        "shovel": "Shovel",
        "straight-branch": "Straight Branch",
        "silk-spool": "Silk Spool",
        "whetstone": "Whetstone",
        "temple-relic": "Temple Relic",
        "dragon-dance-token": "Dragon Dance Token",
        "volcanic-stone-charm": "Volcanic Stone Charm",
        "kenrokuen-lotus": "Kenroku-en Lotus",
        "hut-key": "Cabin Key",
        "agent-k-hut-key": "Old Brass Key",
        "east-key": "Key to Hakodate",
        "aomori-key": "Key to Aomori",
        "sakata-key": "Key to Sakata",
        "kanazawa-key": "Key to Kanazawa",
        "busan-key": "Key to Busan",
        "nagasaki-key": "Key to Nagasaki",
        "kagoshima-key": "Key to Kagoshima",
        "tokyo-key": "Key to Tokyo"
    };

    return names[item] || item;
}
