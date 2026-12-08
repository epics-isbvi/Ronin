const JOURNAL_LANDS = [
    { id: "tokyo", name: "Tokyo" },
    { id: "hakodate", name: "Hakodate" },
    { id: "aomori", name: "Aomori" },
    { id: "sakata", name: "Sakata" },
    { id: "kanazawa", name: "Kanazawa" },
    { id: "busan", name: "Busan" },
    { id: "nagasaki", name: "Nagasaki" },
    { id: "kagoshima", name: "Kagoshima" },
    { id: "tokyo-return", name: "Tokyo, Returned" }
];

const JOURNAL_ENTRIES = [
    { land: "tokyo", title: "Father's Sword", flag: "fathers-sword-found", art: "sword", text: "The sword is the only thing Father left me. I thought restoring our name would make me worthy to carry it." },
    { land: "tokyo", title: "A Shared Watch", flag: "former-comrade-mentioned", art: "order", text: "An old patrol order names Sakuma Jubei beside Father. His note says Jubei kept his word, even when it cost him." },
    { land: "hakodate", title: "The Whale's Gift", flag: "hakodate-quest-given", art: "whale", text: "The villagers tell of a warrior swallowed by a whale. Their stories are strange, but kindness travels farther than a name." },
    { land: "hakodate", title: "Armor from the Bay", flag: "legend-armor-found", art: "armor", text: "The armor was pulled from the water. A village legend can carry a real memory beneath its wonder." },
    { land: "hakodate", title: "Jubei's Manifest", flag: "former-comrade-record-found", art: "manifest", text: "Sakuma Jubei survived the rising and entered new service. His name remained in the records when Father's disappeared." },
    { land: "aomori", title: "The Red Gates", flag: "takayama-complete", art: "torii", text: "One gate leads to another. The climb taught me to watch the path ahead, not only the fall behind." },
    { land: "aomori", title: "Water Finds a Way", flag: "oirase-falls-open", art: "waterfall", text: "The sluices opened when their links were understood. A blocked course is not always a lost one." },
    { land: "sakata", title: "The Pagoda's Five Stories", flag: "pagoda-complete", art: "pagoda", text: "The climb was harder than it looked from the street. Each floor asked for attention before courage." },
    { land: "sakata", title: "A New Stipend", flag: "former-comrade-aftermath-discovered", art: "ledger", text: "Jubei found respected service after Yamazaki. The account records a new appointment, not a crime." },
    { land: "kanazawa", title: "The Way of Tea", flag: "tea-ceremony-complete", art: "tea", text: "Each movement had its place. Careful attention can be a kind of strength." },
    { land: "kanazawa", title: "The Folded Cut", flag: "former-comrade-sword-style-discovered", art: "sword-style", text: "The swordsmith described Jubei's cut: a strike that folds back along the line of its guard. Watch the shoulder." },
    { land: "kanazawa", title: "The Castle Duel", flag: "kanazawa-daimyo-defeated", art: "castle", text: "The daimyo wore his brother's armor and carried his own certainty. Neither was enough to decide what honor means." },
    { land: "busan", title: "The Crane House", flag: "busan-father-letter-read", art: "house", text: "A family remembers Father leading children away from smoke. They remembered what he did, not what the records called him." },
    { land: "busan", title: "The Dragon King's Dance", flag: "dragon-dance-completed", art: "drums", text: "Father could not dance, the old master said. But he understood the drums. Rhythm is not the same as obedience." },
    { land: "busan", title: "Across the Water", flag: "former-comrade-busan-perspective-discovered", art: "harbor", text: "The same war reaches different shores as different memories. No single ledger can contain every cost." },
    { land: "nagasaki", title: "A Patient Hand", flag: "nagasaki-bonsai-complete", art: "bonsai", text: "The keeper remembers Father saying a warrior should know when not to draw his sword." },
    { land: "nagasaki", title: "The Quiet Garden", flag: "nagasaki-gravel-complete", art: "gravel", text: "Father knew people might call him traitor. He seemed more troubled by whether he had chosen rightly." },
    { land: "nagasaki", title: "Water Returns", flag: "nagasaki-water-complete", art: "pond", text: "He helped ordinary families escape danger, though they could offer him nothing in return." },
    { land: "nagasaki", title: "A Common Remark", flag: "nagasaki-lantern-complete", art: "lantern", text: "He would rather be remembered poorly for doing right than praised for doing what he thought wrong." },
    { land: "nagasaki", title: "The Wind's Measure", flag: "nagasaki-bells-complete", art: "bells", text: "The bell maker heard Father speak of Mitsuhide. He chose a cause, knowing disgrace might follow." },
    { land: "nagasaki", title: "Two Comrades", flag: "former-comrade-relationship-revealed", art: "two-swords", text: "Father and Sakuma Jubei were close companions. They saw the same suffering and chose different duties." },
    { land: "nagasaki", title: "The Truth", flag: "nagasaki-truth-learned", art: "scroll", text: "Father knowingly joined Mitsuhide in 1582, believing Nobunaga had to be stopped. He expected failure and accepted the disgrace. He never asked for praise." },
    { land: "kagoshima", title: "The Runaway Cart", flag: "sakurajima-run-completed", art: "volcano", text: "The mountain tested my reactions. The Old Warrior reminded me that strength also means knowing when to wait." },
    { land: "kagoshima", title: "Watch the Shoulder", flag: "former-comrade-style-prepared", art: "stance", text: "Jubei waits for an opponent's intent before drawing. Patience may be the first defense." },
    { land: "tokyo-return", title: "The Final Duel", flag: "final-duel-won", art: "duel", text: "Jubei still believes loyalty was his duty. He did not ask me to agree, only to understand his choice." },
    { land: "tokyo-return", title: "Nothing Left to Prove", flag: "final-ending-completed", art: "sheath", text: "I no longer need the world to remember Father kindly. I know what he chose, and why." },
    { land: "tokyo-return", title: "Agent K's Password", flag: "agent-k-final-met", art: "scroll", text: "Password for the Order's internal records: TARO WAS RIGHT." }
];

function getJournalEntriesForLand(landId) {

    return JOURNAL_ENTRIES.filter((entry) =>
        entry.land === landId && worldState.flags[entry.flag] === true
    );
}

function drawJournal() {

    const land = JOURNAL_LANDS[journalLandIndex];
    const entries = getJournalEntriesForLand(land.id);

    if (journalEntryIndex >= entries.length) {
        journalEntryIndex = Math.max(0, entries.length - 1);
    }

    ctx.fillStyle = "rgba(18, 19, 17, 0.96)";
    ctx.fillRect(8, 8, 304, 224);
    ctx.strokeStyle = "#d6b56c";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, 304, 224);

    ctx.fillStyle = "#d6b56c";
    ctx.font = "bold 13px Georgia";
    ctx.textAlign = "left";
    ctx.fillText("Journey Journal", 18, 27);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px Georgia";
    ctx.textAlign = "center";
    ctx.fillText(land.name, 210, 27);

    ctx.fillStyle = "#f0c76b";
    ctx.font = "bold 13px Arial";
    ctx.fillText("<", 113, 28);
    ctx.fillText(">", 297, 28);

    ctx.fillStyle = "#766b56";
    ctx.fillRect(16, 36, 90, 174);
    ctx.fillStyle = "#c2b696";
    ctx.fillRect(110, 36, 192, 174);

    if (entries.length === 0) {
        ctx.fillStyle = "#5a5142";
        ctx.font = "10px Arial";
        ctx.textAlign = "left";
        ctx.fillText("No notes yet.", 25, 55);
        ctx.fillStyle = "#3e5041";
        ctx.fillRect(124, 54, 164, 136);
        drawJournalIllustration("blank", 158, 83, 96, 78);
        ctx.fillStyle = "#28372d";
        ctx.font = "9px Arial";
        ctx.textAlign = "center";
        ctx.fillText("The page is waiting for a memory.", 206, 178);
    } else {
        entries.forEach((entry, index) => {
            const y = 44 + index * 23;
            const selected = index === journalEntryIndex;

            if (selected) {
                ctx.fillStyle = "#394238";
                ctx.fillRect(19, y, 84, 20);
                ctx.fillStyle = "#f0c76b";
            } else {
                ctx.fillStyle = "#eee5cf";
            }

            ctx.font = "7px Arial";
            ctx.textAlign = "left";
            const title = entry.title.length > 18
                ? `${entry.title.slice(0, 17)}...`
                : entry.title;
            ctx.fillText(`${selected ? ">" : " "} ${title}`, 22, y + 13);
        });

        const entry = entries[journalEntryIndex];

        ctx.fillStyle = "#1c211d";
        ctx.fillRect(118, 43, 176, 76);
        ctx.strokeStyle = "#82785f";
        ctx.lineWidth = 1;
        ctx.strokeRect(118, 43, 176, 76);
        drawJournalIllustration(entry.art, 179, 49, 54, 62);

        ctx.fillStyle = "#342d24";
        ctx.fillRect(118, 125, 176, 78);
        ctx.fillStyle = "#f0e6c8";
        ctx.font = "bold 8px Georgia";
        ctx.textAlign = "left";
        ctx.fillText(entry.title, 126, 139);
        ctx.font = "8px Arial";
        wrapTextLines(entry.text, 160).slice(0, 5).forEach((line, index) => {
            ctx.fillText(line, 126, 153 + index * 10);
        });
    }

    ctx.fillStyle = "#c7c0ad";
    ctx.font = "7px Arial";
    ctx.textAlign = "left";
    ctx.fillText("Left/Right: land   Up/Down: note", 18, 222);
    ctx.textAlign = "right";
    ctx.fillText("J / Esc / B: close", 301, 222);
    ctx.textAlign = "left";
}

function drawJournalIllustration(kind, x, y, width, height) {

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width / 64, height / 64);
    ctx.fillStyle = "#d7c8a9";
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = "#b3a488";
    ctx.fillRect(0, 48, 64, 16);

    if (["sword", "sword-style", "two-swords", "duel", "stance", "sheath"].includes(kind)) {
        ctx.strokeStyle = "#52483c";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(kind === "two-swords" ? 20 : 32, 52);
        ctx.lineTo(kind === "two-swords" ? 42 : 32, 10);
        ctx.stroke();
        ctx.fillStyle = "#eee8d8";
        ctx.fillRect(kind === "two-swords" ? 18 : 30, 8, 28, 4);
        ctx.fillStyle = "#b3261e";
        ctx.fillRect(24, 39, 18, 4);
        ctx.fillStyle = "#d6b56c";
        ctx.fillRect(29, 42, 8, 5);
        if (kind === "two-swords" || kind === "duel") {
            ctx.beginPath();
            ctx.moveTo(20, 12);
            ctx.lineTo(44, 49);
            ctx.stroke();
        }
    } else if (kind === "whale") {
        ctx.fillStyle = "#416d7d";
        ctx.beginPath();
        ctx.ellipse(32, 34, 24, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(9, 34);
        ctx.lineTo(1, 25);
        ctx.lineTo(3, 42);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#d6b56c";
        ctx.fillRect(44, 31, 3, 3);
        ctx.fillStyle = "#e6e2d5";
        ctx.fillRect(27, 21, 4, 5);
        ctx.fillRect(34, 18, 4, 7);
    } else if (["order", "manifest", "ledger", "scroll", "armor"].includes(kind)) {
        ctx.fillStyle = "#efe2c4";
        ctx.fillRect(12, 8, 40, 42);
        ctx.fillStyle = kind === "armor" ? "#746756" : "#8c5745";
        ctx.fillRect(17, 15, 30, 3);
        ctx.fillStyle = "#827661";
        for (let line = 0; line < 4; line++) {
            ctx.fillRect(17, 23 + line * 6, 25 - (line % 2) * 6, 2);
        }
        if (kind === "armor") {
            ctx.fillStyle = "#7b3440";
            ctx.fillRect(25, 34, 16, 10);
            ctx.fillStyle = "#d6b56c";
            ctx.fillRect(31, 35, 3, 9);
        }
    } else if (kind === "torii" || kind === "pagoda" || kind === "castle" || kind === "house") {
        ctx.fillStyle = kind === "torii" ? "#b33f32" : "#73533d";
        ctx.fillRect(17, 24, 5, 28);
        ctx.fillRect(42, 24, 5, 28);
        ctx.fillRect(12, 16, 40, 5);
        ctx.fillRect(17, 24, 30, 4);
        if (kind !== "torii") {
            ctx.fillStyle = "#4e473f";
            ctx.fillRect(12, 12, 40, 5);
            ctx.fillRect(20, 5, 24, 8);
            ctx.fillRect(27, 0, 10, 5);
            ctx.fillStyle = "#d7c8a9";
            ctx.fillRect(30, 33, 5, 19);
        }
    } else if (kind === "waterfall" || kind === "pond" || kind === "harbor") {
        ctx.fillStyle = "#426f82";
        ctx.fillRect(0, 37, 64, 27);
        ctx.fillStyle = "#7fb6c9";
        for (let line = 0; line < 4; line++) {
            ctx.fillRect(5 + line * 13, 42 + (line % 2) * 8, 10, 2);
        }
        if (kind === "waterfall") {
            ctx.fillStyle = "#719395";
            ctx.fillRect(25, 6, 15, 35);
            ctx.fillStyle = "#e7f3f7";
            ctx.fillRect(28, 13, 3, 24);
            ctx.fillRect(35, 20, 2, 18);
        } else if (kind === "pond") {
            ctx.fillStyle = "#d6b56c";
            ctx.fillRect(28, 50, 10, 3);
            ctx.fillRect(25, 51, 3, 2);
        } else {
            ctx.fillStyle = "#73533d";
            ctx.fillRect(8, 18, 5, 21);
            ctx.fillStyle = "#e7e1d3";
            ctx.fillRect(18, 8, 20, 20);
            ctx.fillStyle = "#b23f34";
            ctx.fillRect(17, 26, 22, 3);
        }
    } else if (kind === "bonsai") {
        ctx.fillStyle = "#5a3d27";
        ctx.fillRect(29, 25, 7, 28);
        ctx.fillStyle = "#315b3b";
        [[25, 15, 18], [39, 23, 16], [25, 33, 18]].forEach(([cx, cy, rx]) => {
            ctx.beginPath();
            ctx.ellipse(cx, cy, rx / 2, 7, 0, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.fillStyle = "#69452d";
        ctx.fillRect(12, 52, 40, 5);
    } else if (kind === "gravel") {
        ctx.fillStyle = "#c9c1ad";
        ctx.fillRect(5, 7, 54, 46);
        ctx.fillStyle = "#686860";
        ctx.beginPath();
        ctx.ellipse(22, 27, 8, 5, 0, 0, Math.PI * 2);
        ctx.ellipse(43, 37, 7, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#938d7f";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(34, 32, 15, 8, 0, 0.2, Math.PI * 1.8);
        ctx.stroke();
    } else if (kind === "lantern") {
        ctx.fillStyle = "#888b82";
        ctx.fillRect(27, 26, 10, 24);
        ctx.fillRect(17, 20, 30, 6);
        ctx.fillRect(21, 10, 22, 10);
        ctx.fillRect(14, 7, 36, 4);
        ctx.fillStyle = "#f0c76b";
        ctx.fillRect(27, 13, 10, 5);
        ctx.fillRect(22, 50, 20, 5);
    } else if (kind === "bells" || kind === "drums") {
        ctx.strokeStyle = "#73533d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(9, 12);
        ctx.lineTo(55, 12);
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
            const bx = 15 + i * 12;
            ctx.fillStyle = kind === "bells" ? "#d8c08a" : "#b34a4a";
            ctx.fillRect(bx, 25, 8, 12);
            ctx.fillStyle = "#594438";
            ctx.fillRect(bx + 3, 37, 2, 5);
        }
        if (kind === "drums") {
            ctx.fillStyle = "#e2c99a";
            ctx.fillRect(10, 45, 44, 5);
        }
    } else if (kind === "volcano") {
        ctx.fillStyle = "#363132";
        ctx.beginPath();
        ctx.moveTo(6, 53);
        ctx.lineTo(30, 7);
        ctx.lineTo(58, 53);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#d45a38";
        ctx.fillRect(27, 13, 8, 6);
        ctx.fillRect(20, 35, 4, 12);
        ctx.fillRect(42, 29, 4, 15);
        ctx.fillStyle = "#80766c";
        ctx.fillRect(34, 4, 15, 5);
    } else {
        ctx.fillStyle = "#8c5745";
        ctx.fillRect(13, 10, 38, 4);
        ctx.fillStyle = "#817663";
        for (let line = 0; line < 5; line++) {
            ctx.fillRect(16, 20 + line * 6, 30 - (line % 2) * 7, 2);
        }
    }

    ctx.restore();
}
