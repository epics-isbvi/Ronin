// ========================================
// OBJECTIVES
// ========================================

// Each key opens the gate into the next land.
const OUTBOUND_KEYS = [
    "east-key", "aomori-key", "sakata-key", "kanazawa-key",
    "busan-key", "nagasaki-key", "kagoshima-key", "tokyo-key"
];

function getSceneLand(scene) {

    return scene === "indoor" ? "tokyo" :
        scene === "agent-k-hideout" ? (agentKRoomReturnScene === "oirase-gorge" ? "aomori" : "hakodate") :
        scene === "agent-k-mine" ? "kagoshima" :
        scene === "goryokaku" ? "hakodate" :
        scene === "inari-hall" || scene === "oirase-gorge" ? "aomori" :
        scene === "warehouse" || scene === "yakuza-room" ? "sakata" :
        scene === "kanazawa-castle" || scene === "kenrokuen" ? "kanazawa" :
        scene === "busan-home" || scene === "ship" ? "busan" :
        scene;
}

function getLandName(land) {

    return land === "tokyo" ? "Tokyo" : (locationDefinitions[land] || {}).name || land;
}

function hasOutboundKey(index) {

    return worldState.inventory.includes(OUTBOUND_KEYS[index]);
}

function getCompletedObjectives() {

    const flags = worldState.flags;
    const completed = [];
    const addFlag = (flag, text) => {
        if (flags[flag] === true) {
            completed.push(text);
        }
    };
    const addKey = (key, text) => {
        if (hasInventoryItem(key)) {
            completed.push(text);
        }
    };

    addFlag("traveler-spoken", "Speak with the Old Traveler in Tokyo.");
    addFlag("hut-key-found", "Find the cabin key near the hut.");
    addFlag("wood-sword-found", "Unlock the cabin and take the wooden sword.");
    addFlag("fathers-sword-found", "Train with the Sensei and earn Father's Sword.");
    addKey("east-key", "Receive the key to Hakodate.");
    addFlag("daimyo-defeated", "Defeat the Daimyo in Goryokaku.");
    addKey("aomori-key", "Receive the key to Aomori.");
    addFlag("inari-daimyo-defeated", "Defeat the Lady Daimyo in Aomori.");
    addKey("sakata-key", "Receive the key to Sakata.");
    addFlag("yakuza-boss-defeated", "Defeat the Yakuza Boss in Sakata.");
    addKey("kanazawa-key", "Receive the key to Kanazawa.");
    addFlag("kanazawa-daimyo-defeated", "Defeat the Lord of Kanazawa.");
    addKey("busan-key", "Receive the key to Busan.");
    addKey("nagasaki-key", "Receive the key to Nagasaki.");
    addFlag("nagasaki-truth-learned", "Learn the truth about Father's past in Nagasaki.");
    addKey("kagoshima-key", "Receive the key to Kagoshima.");
    addKey("tokyo-key", "Receive the key back to Tokyo.");
    addFlag("returned-to-tokyo", "Return to Tokyo.");
    addFlag("final-duel-won", "Confront Sakuma Jubei in Tokyo.");
    addFlag("final-ending-completed", "Resolve the final confrontation.");
    return completed;
}

function getCurrentObjective() {

    const flags = worldState.flags;

    if (flags["final-ending-completed"]) {
        return "Your journey is complete. Explore freely, or begin New Game+ from the Save slots menu.";
    }

    if (flags["final-duel-won"]) {
        return "Approach Sakuma Jubei in Tokyo.";
    }

    if (flags["returned-to-tokyo"]) {
        return "Find Sakuma Jubei in Tokyo and confront him.";
    }

    let stage = 0;

    while (stage < OUTBOUND_KEYS.length && hasOutboundKey(stage)) {
        stage++;
    }

    if (stage === 0) {
        if (!flags["traveler-spoken"]) {
            return "Speak with the Old Traveler in Tokyo.";
        }

        if (!flags["hut-key-found"]) {
            return "Search the trees near the hut for the cabin key.";
        }

        if (!flags["wood-sword-found"]) {
            return "Unlock the cabin and take the wooden sword from the chest.";
        }

        if (!flags["fathers-sword-found"]) {
            return "Train with the Sensei and earn Father's Sword.";
        }

        if (!flags["east-key-found"]) {
            return "Show Father's Sword to the Old Traveler to receive the key to Hakodate.";
        }

        return "Take the east gate out of Tokyo toward Hakodate.";
    }

    if (stage === OUTBOUND_KEYS.length) {
        return "Take the gate in Kagoshima back home to Tokyo.";
    }

    const land = itinerary[stage];
    const landName = getLandName(land);

    if (getSceneLand(currentScene) !== land) {
        return `Travel on to ${landName} through the eastern gates.`;
    }

    if (land === "hakodate") {
        if (flags["daimyo-defeated"]) {
            return "Hakodate: speak with the Road Storyteller to receive the gate key.";
        }

        return "Hakodate: enter Goryokaku and defeat the Daimyo, then see the Road Storyteller for the gate key.";
    }

    const region = regionDefinitions[land];

    if (!region) {
        return `Explore ${landName}.`;
    }

    const unmet = (region.requires || []).some((flag) => flags[flag] !== true);

    return unmet
        ? `${landName}: finish the local trials, then speak with the ${region.npc.name}.`
        : `${landName}: speak with the ${region.npc.name} for the key to ${getLandName(region.nextLand)}.`;
}
