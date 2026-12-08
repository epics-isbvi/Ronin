// These discoveries are observational only: they do not add save flags or rewards.
const regionalEnvironments = {
    hakodate: {
        discovery: { x: 336, y: 288, kind: "net", speaker: "Fishing net",
            dialogue: ["A patched net dries beside a basket. Someone has mended it many times, ready for another morning on the water."] },
        trails: [[4, 18, 25, 18], [16, 12, 16, 18], [25, 13, 25, 18]]
    },
    aomori: {
        discovery: { x: 448, y: 288, kind: "shrine", speaker: "Wayside shrine",
            dialogue: ["A small stone shrine rests among the trees. Fresh leaves have been placed here by a passing traveler."] },
        trails: [[3, 17, 14, 17], [14, 17, 14, 18], [14, 18, 28, 18], [28, 13, 28, 18], [28, 16, 36, 16]]
    },
    sakata: {
        discovery: { x: 272, y: 288, kind: "ledger", speaker: "Shipping marker",
            dialogue: ["A weathered marker lists boatloads of rice and timber. The ink has faded, but the careful tally remains."] },
        trails: [[4, 18, 17, 18], [17, 13, 17, 18], [17, 16, 31, 16], [31, 12, 31, 16]]
    },
    kanazawa: {
        discovery: { x: 160, y: 288, kind: "garden", speaker: "Garden stone",
            dialogue: ["A single stone sits within a swept patch of gravel. Even this quiet corner has been tended with care."] },
        trails: [[4, 18, 10, 18], [10, 14, 10, 18], [10, 16, 22, 16], [22, 13, 22, 16], [22, 18, 35, 18]]
    },
    busan: {
        discovery: { x: 384, y: 216, kind: "basket", speaker: "Market basket",
            dialogue: ["An empty basket smells faintly of the sea. The day's catch has already found its way to the market."] },
        trails: [[3, 13, 24, 13], [24, 10, 24, 13], [24, 13, 36, 13], [9, 4, 9, 13]]
    },
    nagasaki: {
        discovery: { x: 560, y: 288, kind: "view", speaker: "Harbor view",
            dialogue: ["From this quiet corner, the garden paths lead the eye toward the harbor. Trade and gardens share the same hillside."] },
        trails: [[3, 18, 35, 18], [8, 13, 8, 18], [18, 12, 18, 18], [30, 12, 30, 18]]
    },
    kagoshima: {
        discovery: { x: 400, y: 224, kind: "stone", speaker: "Volcanic stone",
            dialogue: ["Dark volcanic stone is warm in the sun. Fine ash has settled in the cracks along the mountain road."] },
        trails: [[4, 14, 25, 14], [25, 13, 25, 14], [25, 13, 35, 13], [10, 12, 10, 14]]
    }
};

const regionalDiscoveries = Object.entries(regionalEnvironments).map(([scene, environment]) => ({
    id: `${scene}-environment-discovery`,
    scene,
    x: environment.discovery.x - 6,
    y: environment.discovery.y - 6,
    width: 12,
    height: 12,
    prompt: "Examine",
    speaker: environment.discovery.speaker,
    dialogue: environment.discovery.dialogue
}));

interactables.push(...regionalDiscoveries);
