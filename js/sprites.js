// ============================================
// SPRITES.JS - Pixel Art Sprite System
// All sprites drawn programmatically via Canvas
// ============================================

const TILE_SIZE = 32;

const COLORS = {
    // Player
    playerSkin: '#f5c6a0',
    playerHair: '#8b4513',
    playerShirt: '#2196F3',
    playerPants: '#1565C0',
    playerSword: '#c0c0c0',
    playerSwordHandle: '#8B4513',

    // Environment
    wallDark: '#3a3a5c',
    wallLight: '#4a4a6c',
    wallHighlight: '#5a5a7c',
    floorDark: '#6b5b4f',
    floorLight: '#7d6b5f',
    floorAccent: '#5c4b3f',
    doorWood: '#8B6914',
    doorMetal: '#a0a0a0',
    doorOpen: '#2a2a3c',

    // Items
    keyGold: '#FFD700',
    keyShaft: '#DAA520',
    coinGold: '#FFD700',
    coinShine: '#FFFACD',
    potionRed: '#FF4444',
    potionGreen: '#44FF44',
    potionBlue: '#4444FF',
    potionBottle: '#a0d0e0',
    gemRed: '#FF1744',
    gemBlue: '#2979FF',
    gemGreen: '#00E676',
    gemPurple: '#AA00FF',

    // Chest
    chestWood: '#8B6914',
    chestDark: '#6B4914',
    chestMetal: '#DAA520',
    chestOpen: '#5B3904',

    // Enemies
    skeletonBone: '#e0d8c8',
    skeletonDark: '#b0a898',
    skeletonEye: '#FF0000',
    slimeGreen: '#4CAF50',
    slimeDark: '#2E7D32',
    slimeShine: '#81C784',
    batPurple: '#7B1FA2',
    batWing: '#9C27B0',
    batEye: '#FF5722',

    // Traps
    spikeMetal: '#808080',
    spikeSharp: '#c0c0c0',
    arrowWood: '#8B6914',
    arrowHead: '#c0c0c0',

    // UI
    heartRed: '#FF1744',
    heartDark: '#B71C1C',
    stairDown: '#555577',
    stairLight: '#666688',

    // Map
    mapFragment: '#DEB887',
    mapDark: '#C9A870',

    // NPC
    npcRobe: '#9C27B0',
    npcSkin: '#f5c6a0',
    npcHat: '#7B1FA2',

    // Torch
    torchWood: '#8B6914',
    torchFlame1: '#FF9800',
    torchFlame2: '#FF5722',
    torchFlame3: '#FFEB3B',
};

// ==================
// PLAYER CUSTOMIZATION
// ==================
const PlayerCustomization = {
    hairIndex: 0,
    shirtIndex: 0,
    skinIndex: 0,

    hairColors: [
        { name: 'Nâu', color: '#8b4513', highlight: '#a0522d' },
        { name: 'Đen', color: '#1a1a2e', highlight: '#333' },
        { name: 'Vàng', color: '#DAA520', highlight: '#FFD700' },
        { name: 'Đỏ', color: '#B22222', highlight: '#DC143C' },
        { name: 'Trắng', color: '#C0C0C0', highlight: '#E8E8E8' },
        { name: 'Xanh', color: '#1565C0', highlight: '#2196F3' },
        { name: 'Tím', color: '#6A1B9A', highlight: '#9C27B0' },
        { name: 'Hồng', color: '#E91E63', highlight: '#F48FB1' },
    ],
    shirtColors: [
        { name: 'Xanh Dương', color: '#2196F3', dark: '#1565C0' },
        { name: 'Đỏ', color: '#F44336', dark: '#C62828' },
        { name: 'Xanh Lá', color: '#4CAF50', dark: '#2E7D32' },
        { name: 'Tím', color: '#9C27B0', dark: '#6A1B9A' },
        { name: 'Cam', color: '#FF9800', dark: '#E65100' },
        { name: 'Hồng', color: '#E91E63', dark: '#AD1457' },
        { name: 'Trắng', color: '#E0E0E0', dark: '#BDBDBD' },
        { name: 'Đen', color: '#424242', dark: '#212121' },
    ],
    skinColors: [
        { name: 'Sáng', color: '#f5c6a0', dark: '#e0a080' },
        { name: 'Trung bình', color: '#d4a373', dark: '#b8885c' },
        { name: 'Nâu', color: '#a0724a', dark: '#8b5e3c' },
        { name: 'Đậm', color: '#6b4423', dark: '#55361b' },
    ],

    get hair() { return this.hairColors[this.hairIndex].color; },
    get shirt() { return this.shirtColors[this.shirtIndex].color; },
    get shirtDark() { return this.shirtColors[this.shirtIndex].dark; },
    get skin() { return this.skinColors[this.skinIndex].color; },
    get skinDark() { return this.skinColors[this.skinIndex].dark; },

    nextHair() { this.hairIndex = (this.hairIndex + 1) % this.hairColors.length; SpriteCache.clearAll(); },
    prevHair() { this.hairIndex = (this.hairIndex - 1 + this.hairColors.length) % this.hairColors.length; SpriteCache.clearAll(); },
    nextShirt() { this.shirtIndex = (this.shirtIndex + 1) % this.shirtColors.length; SpriteCache.clearAll(); },
    prevShirt() { this.shirtIndex = (this.shirtIndex - 1 + this.shirtColors.length) % this.shirtColors.length; SpriteCache.clearAll(); },
    nextSkin() { this.skinIndex = (this.skinIndex + 1) % this.skinColors.length; SpriteCache.clearAll(); },
    prevSkin() { this.skinIndex = (this.skinIndex - 1 + this.skinColors.length) % this.skinColors.length; SpriteCache.clearAll(); },
};

// Draw a single pixel (scaled)
function drawPixel(ctx, x, y, color, scale = 2) {
    ctx.fillStyle = color;
    ctx.fillRect(x * scale, y * scale, scale, scale);
}

// Sprite drawing functions - each returns an offscreen canvas
function createSpriteCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
}

// ==================
// PLAYER SPRITES
// ==================
function drawPlayerDown(frame = 0) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;
    const pc = PlayerCustomization;

    // Hair
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 2, pc.hair, s);
    for (let x = 4; x <= 11; x++) drawPixel(ctx, x, 3, pc.hair, s);
    for (let x = 4; x <= 11; x++) drawPixel(ctx, x, 4, pc.hair, s);

    // Face
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 5, pc.skin, s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 6, pc.skin, s);
    drawPixel(ctx, 6, 5, '#333', s);
    drawPixel(ctx, 9, 5, '#333', s);
    drawPixel(ctx, 7, 6, pc.skinDark, s);
    drawPixel(ctx, 8, 6, pc.skinDark, s);

    // Body
    for (let x = 5; x <= 10; x++) {
        drawPixel(ctx, x, 7, pc.shirt, s);
        drawPixel(ctx, x, 8, pc.shirt, s);
        drawPixel(ctx, x, 9, pc.shirt, s);
    }
    drawPixel(ctx, 4, 7, pc.skin, s);
    drawPixel(ctx, 4, 8, pc.skin, s);
    drawPixel(ctx, 11, 7, pc.skin, s);
    drawPixel(ctx, 11, 8, pc.skin, s);

    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 10, '#8B6914', s);
    drawPixel(ctx, 7, 10, '#FFD700', s);
    drawPixel(ctx, 8, 10, '#FFD700', s);

    const legOffset = frame % 2 === 0 ? 0 : 1;
    for (let x = 5; x <= 7; x++) {
        drawPixel(ctx, x, 11, pc.shirtDark, s);
        drawPixel(ctx, x, 12, pc.shirtDark, s);
    }
    for (let x = 8; x <= 10; x++) {
        drawPixel(ctx, x, 11, pc.shirtDark, s);
        drawPixel(ctx, x, 12, pc.shirtDark, s);
    }
    for (let x = 5; x <= 7; x++) drawPixel(ctx, x, 13, '#4a3020', s);
    for (let x = 8; x <= 10; x++) drawPixel(ctx, x, 13, '#4a3020', s);

    return canvas;
}

function drawPlayerUp(frame = 0) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;
    const pc = PlayerCustomization;

    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 2, pc.hair, s);
    for (let x = 4; x <= 11; x++) drawPixel(ctx, x, 3, pc.hair, s);
    for (let x = 4; x <= 11; x++) drawPixel(ctx, x, 4, pc.hair, s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 5, pc.hair, s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 6, pc.hair, s);

    for (let x = 5; x <= 10; x++) {
        drawPixel(ctx, x, 7, pc.shirt, s);
        drawPixel(ctx, x, 8, pc.shirt, s);
        drawPixel(ctx, x, 9, pc.shirt, s);
    }
    drawPixel(ctx, 4, 7, pc.skin, s);
    drawPixel(ctx, 4, 8, pc.skin, s);
    drawPixel(ctx, 11, 7, pc.skin, s);
    drawPixel(ctx, 11, 8, pc.skin, s);

    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 10, '#8B6914', s);

    for (let x = 5; x <= 7; x++) {
        drawPixel(ctx, x, 11, pc.shirtDark, s);
        drawPixel(ctx, x, 12, pc.shirtDark, s);
    }
    for (let x = 8; x <= 10; x++) {
        drawPixel(ctx, x, 11, pc.shirtDark, s);
        drawPixel(ctx, x, 12, pc.shirtDark, s);
    }
    for (let x = 5; x <= 7; x++) drawPixel(ctx, x, 13, '#4a3020', s);
    for (let x = 8; x <= 10; x++) drawPixel(ctx, x, 13, '#4a3020', s);

    return canvas;
}

function drawPlayerLeft(frame = 0) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;
    const pc = PlayerCustomization;

    for (let x = 6; x <= 10; x++) drawPixel(ctx, x, 2, pc.hair, s);
    for (let x = 5; x <= 11; x++) drawPixel(ctx, x, 3, pc.hair, s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 4, pc.hair, s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 5, pc.skin, s);
    drawPixel(ctx, 6, 5, '#333', s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 6, pc.skin, s);

    for (let x = 5; x <= 10; x++) {
        drawPixel(ctx, x, 7, pc.shirt, s);
        drawPixel(ctx, x, 8, pc.shirt, s);
        drawPixel(ctx, x, 9, pc.shirt, s);
    }
    drawPixel(ctx, 4, 8, pc.skin, s);
    drawPixel(ctx, 4, 9, pc.skin, s);

    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 10, '#8B6914', s);
    drawPixel(ctx, 7, 10, '#FFD700', s);

    for (let x = 6; x <= 9; x++) {
        drawPixel(ctx, x, 11, pc.shirtDark, s);
        drawPixel(ctx, x, 12, pc.shirtDark, s);
    }
    for (let x = 6; x <= 9; x++) drawPixel(ctx, x, 13, '#4a3020', s);

    return canvas;
}

function drawPlayerRight(frame = 0) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;
    const pc = PlayerCustomization;

    for (let x = 5; x <= 9; x++) drawPixel(ctx, x, 2, pc.hair, s);
    for (let x = 4; x <= 10; x++) drawPixel(ctx, x, 3, pc.hair, s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 4, pc.hair, s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 5, pc.skin, s);
    drawPixel(ctx, 9, 5, '#333', s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 6, pc.skin, s);

    for (let x = 5; x <= 10; x++) {
        drawPixel(ctx, x, 7, pc.shirt, s);
        drawPixel(ctx, x, 8, pc.shirt, s);
        drawPixel(ctx, x, 9, pc.shirt, s);
    }
    drawPixel(ctx, 11, 8, pc.skin, s);
    drawPixel(ctx, 11, 9, pc.skin, s);

    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 10, '#8B6914', s);
    drawPixel(ctx, 8, 10, '#FFD700', s);

    for (let x = 6; x <= 9; x++) {
        drawPixel(ctx, x, 11, pc.shirtDark, s);
        drawPixel(ctx, x, 12, pc.shirtDark, s);
    }
    for (let x = 6; x <= 9; x++) drawPixel(ctx, x, 13, '#4a3020', s);

    return canvas;
}

// ==================
// TILE SPRITES
// ==================
function drawWallTile() {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    // Stone wall pattern
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            let color = COLORS.wallDark;
            // Brick pattern
            const row = Math.floor(y / 4);
            const offset = row % 2 === 0 ? 0 : 4;
            const brickX = (x + offset) % 8;
            const brickY = y % 4;

            if (brickY === 0 || brickX === 0) {
                color = '#2a2a4c';
            } else if (brickX === 1 || brickY === 1) {
                color = COLORS.wallHighlight;
            } else {
                color = COLORS.wallLight;
            }
            drawPixel(ctx, x, y, color, s);
        }
    }
    return canvas;
}

function drawFloorTile(variant = 0) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            let color = COLORS.floorLight;
            if ((x + y) % 7 === 0) color = COLORS.floorAccent;
            if ((x * 3 + y * 7) % 13 === 0) color = COLORS.floorDark;
            drawPixel(ctx, x, y, color, s);
        }
    }
    // Small cracks for variety
    if (variant === 1) {
        drawPixel(ctx, 5, 5, '#5a4a3e', s);
        drawPixel(ctx, 6, 6, '#5a4a3e', s);
        drawPixel(ctx, 7, 6, '#5a4a3e', s);
    } else if (variant === 2) {
        drawPixel(ctx, 10, 10, '#5a4a3e', s);
        drawPixel(ctx, 11, 11, '#5a4a3e', s);
    }
    return canvas;
}

function drawDoorTile(locked = true) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    // Door frame
    for (let y = 0; y < 16; y++) {
        drawPixel(ctx, 0, y, COLORS.wallDark, s);
        drawPixel(ctx, 1, y, COLORS.wallLight, s);
        drawPixel(ctx, 14, y, COLORS.wallLight, s);
        drawPixel(ctx, 15, y, COLORS.wallDark, s);
    }
    for (let x = 0; x < 16; x++) {
        drawPixel(ctx, x, 0, COLORS.wallDark, s);
        drawPixel(ctx, x, 1, COLORS.wallLight, s);
    }

    if (locked) {
        // Wooden door
        for (let y = 2; y < 16; y++) {
            for (let x = 2; x < 14; x++) {
                drawPixel(ctx, x, y, COLORS.doorWood, s);
            }
        }
        // Planks
        for (let y = 2; y < 16; y++) {
            drawPixel(ctx, 5, y, '#7a5a10', s);
            drawPixel(ctx, 10, y, '#7a5a10', s);
        }
        // Handle
        drawPixel(ctx, 11, 8, COLORS.doorMetal, s);
        drawPixel(ctx, 11, 9, COLORS.doorMetal, s);
        // Lock
        drawPixel(ctx, 11, 10, '#FFD700', s);
    } else {
        // Open door
        for (let y = 2; y < 16; y++) {
            for (let x = 2; x < 14; x++) {
                drawPixel(ctx, x, y, COLORS.doorOpen, s);
            }
        }
    }
    return canvas;
}

function drawStairTile() {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    // Background
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            drawPixel(ctx, x, y, '#2a2a3c', s);
        }
    }
    // Stairs going down
    for (let i = 0; i < 5; i++) {
        const y = 3 + i * 2;
        const xStart = 2 + i;
        const xEnd = 13 - i;
        for (let x = xStart; x <= xEnd; x++) {
            drawPixel(ctx, x, y, COLORS.stairLight, s);
            drawPixel(ctx, x, y + 1, COLORS.stairDown, s);
        }
    }
    // Arrow indicator
    drawPixel(ctx, 7, 14, '#aaa', s);
    drawPixel(ctx, 8, 14, '#aaa', s);
    drawPixel(ctx, 6, 13, '#aaa', s);
    drawPixel(ctx, 9, 13, '#aaa', s);

    return canvas;
}

function drawTrapTile(active = false) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    // Floor base
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            drawPixel(ctx, x, y, COLORS.floorDark, s);
        }
    }

    if (active) {
        // Spikes up
        const spikePositions = [3, 6, 9, 12];
        spikePositions.forEach(sx => {
            drawPixel(ctx, sx, 4, COLORS.spikeSharp, s);
            drawPixel(ctx, sx, 5, COLORS.spikeSharp, s);
            drawPixel(ctx, sx - 1, 6, COLORS.spikeMetal, s);
            drawPixel(ctx, sx, 6, COLORS.spikeSharp, s);
            drawPixel(ctx, sx + 1, 6, COLORS.spikeMetal, s);
            for (let y = 7; y < 12; y++) {
                drawPixel(ctx, sx - 1, y, COLORS.spikeMetal, s);
                drawPixel(ctx, sx, y, COLORS.spikeSharp, s);
                drawPixel(ctx, sx + 1, y, COLORS.spikeMetal, s);
            }
        });
    } else {
        // Holes in floor (spikes down)
        const spikePositions = [3, 6, 9, 12];
        spikePositions.forEach(sx => {
            drawPixel(ctx, sx - 1, 10, '#4a3a2e', s);
            drawPixel(ctx, sx, 10, '#3a2a1e', s);
            drawPixel(ctx, sx + 1, 10, '#4a3a2e', s);
            drawPixel(ctx, sx, 11, '#3a2a1e', s);
        });
    }
    return canvas;
}

// ==================
// ITEM SPRITES
// ==================
function drawKeySprite() {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    // Key head (circle)
    const headPixels = [
        [6, 4], [7, 4], [8, 4], [9, 4],
        [5, 5], [6, 5], [9, 5], [10, 5],
        [5, 6], [6, 6], [9, 6], [10, 6],
        [6, 7], [7, 7], [8, 7], [9, 7],
    ];
    headPixels.forEach(([x, y]) => drawPixel(ctx, x, y, COLORS.keyGold, s));
    drawPixel(ctx, 7, 5, COLORS.keyGold, s);
    drawPixel(ctx, 8, 5, COLORS.keyGold, s);
    drawPixel(ctx, 7, 6, '#333', s);
    drawPixel(ctx, 8, 6, '#333', s);

    // Key shaft
    for (let y = 8; y <= 12; y++) {
        drawPixel(ctx, 7, y, COLORS.keyShaft, s);
        drawPixel(ctx, 8, y, COLORS.keyGold, s);
    }
    // Key teeth
    drawPixel(ctx, 9, 10, COLORS.keyGold, s);
    drawPixel(ctx, 10, 10, COLORS.keyGold, s);
    drawPixel(ctx, 9, 12, COLORS.keyGold, s);
    drawPixel(ctx, 10, 12, COLORS.keyShaft, s);

    return canvas;
}

function drawCoinSprite(frame = 0) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    const coinPixels = [
        [6, 4], [7, 4], [8, 4], [9, 4],
        [5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [10, 5],
        [5, 6], [6, 6], [7, 6], [8, 6], [9, 6], [10, 6],
        [5, 7], [6, 7], [7, 7], [8, 7], [9, 7], [10, 7],
        [5, 8], [6, 8], [7, 8], [8, 8], [9, 8], [10, 8],
        [5, 9], [6, 9], [7, 9], [8, 9], [9, 9], [10, 9],
        [5, 10], [6, 10], [7, 10], [8, 10], [9, 10], [10, 10],
        [6, 11], [7, 11], [8, 11], [9, 11],
    ];
    coinPixels.forEach(([x, y]) => drawPixel(ctx, x, y, COLORS.coinGold, s));

    // Dollar sign
    drawPixel(ctx, 7, 5, COLORS.coinShine, s);
    drawPixel(ctx, 8, 5, COLORS.coinShine, s);
    drawPixel(ctx, 7, 6, '#DAA520', s);
    drawPixel(ctx, 8, 7, '#DAA520', s);
    drawPixel(ctx, 7, 8, '#DAA520', s);
    drawPixel(ctx, 8, 8, '#DAA520', s);
    drawPixel(ctx, 7, 9, '#DAA520', s);
    drawPixel(ctx, 8, 10, COLORS.coinShine, s);
    drawPixel(ctx, 7, 10, COLORS.coinShine, s);

    // Shine
    drawPixel(ctx, 6, 5, COLORS.coinShine, s);
    drawPixel(ctx, 6, 6, COLORS.coinShine, s);

    return canvas;
}

function drawPotionSprite(type = 'health') {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    let liquidColor = COLORS.potionRed;
    if (type === 'speed') liquidColor = COLORS.potionGreen;
    if (type === 'shield') liquidColor = COLORS.potionBlue;

    // Bottle neck
    drawPixel(ctx, 7, 3, COLORS.potionBottle, s);
    drawPixel(ctx, 8, 3, COLORS.potionBottle, s);
    // Cork
    drawPixel(ctx, 7, 2, '#8B6914', s);
    drawPixel(ctx, 8, 2, '#8B6914', s);
    // Bottle body
    for (let y = 4; y <= 5; y++) {
        drawPixel(ctx, 6, y, COLORS.potionBottle, s);
        drawPixel(ctx, 7, y, COLORS.potionBottle, s);
        drawPixel(ctx, 8, y, COLORS.potionBottle, s);
        drawPixel(ctx, 9, y, COLORS.potionBottle, s);
    }
    for (let y = 6; y <= 12; y++) {
        drawPixel(ctx, 5, y, COLORS.potionBottle, s);
        for (let x = 6; x <= 9; x++) {
            drawPixel(ctx, x, y, liquidColor, s);
        }
        drawPixel(ctx, 10, y, COLORS.potionBottle, s);
    }
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 13, COLORS.potionBottle, s);

    // Shine on bottle
    drawPixel(ctx, 6, 7, '#ffffff80', s);
    drawPixel(ctx, 6, 8, '#ffffff60', s);

    return canvas;
}

function drawGemSprite(color = 'red') {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    let mainColor, darkColor, lightColor;
    switch (color) {
        case 'red': mainColor = COLORS.gemRed; darkColor = '#B71C1C'; lightColor = '#FF8A80'; break;
        case 'blue': mainColor = COLORS.gemBlue; darkColor = '#1565C0'; lightColor = '#82B1FF'; break;
        case 'green': mainColor = COLORS.gemGreen; darkColor = '#2E7D32'; lightColor = '#B9F6CA'; break;
        case 'purple': mainColor = COLORS.gemPurple; darkColor = '#6A1B9A'; lightColor = '#EA80FC'; break;
    }

    // Diamond shape
    drawPixel(ctx, 7, 3, lightColor, s);
    drawPixel(ctx, 8, 3, lightColor, s);
    drawPixel(ctx, 6, 4, lightColor, s);
    drawPixel(ctx, 7, 4, mainColor, s);
    drawPixel(ctx, 8, 4, mainColor, s);
    drawPixel(ctx, 9, 4, mainColor, s);
    drawPixel(ctx, 5, 5, lightColor, s);
    drawPixel(ctx, 6, 5, mainColor, s);
    drawPixel(ctx, 7, 5, mainColor, s);
    drawPixel(ctx, 8, 5, mainColor, s);
    drawPixel(ctx, 9, 5, mainColor, s);
    drawPixel(ctx, 10, 5, darkColor, s);

    // Middle
    for (let x = 4; x <= 11; x++) {
        drawPixel(ctx, x, 6, x < 7 ? lightColor : (x > 9 ? darkColor : mainColor), s);
        drawPixel(ctx, x, 7, x < 7 ? mainColor : (x > 9 ? darkColor : mainColor), s);
        drawPixel(ctx, x, 8, x < 7 ? mainColor : (x > 9 ? darkColor : mainColor), s);
    }
    // Bottom
    drawPixel(ctx, 5, 9, mainColor, s);
    drawPixel(ctx, 6, 9, mainColor, s);
    drawPixel(ctx, 7, 9, darkColor, s);
    drawPixel(ctx, 8, 9, darkColor, s);
    drawPixel(ctx, 9, 9, darkColor, s);
    drawPixel(ctx, 10, 9, darkColor, s);
    drawPixel(ctx, 6, 10, darkColor, s);
    drawPixel(ctx, 7, 10, darkColor, s);
    drawPixel(ctx, 8, 10, darkColor, s);
    drawPixel(ctx, 9, 10, darkColor, s);
    drawPixel(ctx, 7, 11, darkColor, s);
    drawPixel(ctx, 8, 11, darkColor, s);

    return canvas;
}

// ==================
// CHEST SPRITE
// ==================
function drawChestSprite(open = false) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    if (open) {
        // Open lid
        for (let x = 3; x <= 12; x++) {
            drawPixel(ctx, x, 2, COLORS.chestDark, s);
            drawPixel(ctx, x, 3, COLORS.chestWood, s);
        }
        // Sparkle from inside
        drawPixel(ctx, 7, 4, '#FFD700', s);
        drawPixel(ctx, 8, 3, '#FFEB3B', s);
        drawPixel(ctx, 6, 3, '#FFD700', s);
        // Body
        for (let y = 5; y <= 12; y++) {
            for (let x = 3; x <= 12; x++) {
                drawPixel(ctx, x, y, y === 5 ? COLORS.chestMetal : COLORS.chestWood, s);
            }
        }
        // Inside (dark)
        for (let y = 5; y <= 7; y++) {
            for (let x = 4; x <= 11; x++) {
                drawPixel(ctx, x, y, '#FFD70040', s);
            }
        }
    } else {
        // Closed chest
        // Lid
        for (let x = 3; x <= 12; x++) {
            drawPixel(ctx, x, 4, COLORS.chestDark, s);
            drawPixel(ctx, x, 5, COLORS.chestWood, s);
            drawPixel(ctx, x, 6, COLORS.chestWood, s);
        }
        // Metal band
        for (let x = 3; x <= 12; x++) drawPixel(ctx, x, 7, COLORS.chestMetal, s);
        // Lock
        drawPixel(ctx, 7, 6, COLORS.chestMetal, s);
        drawPixel(ctx, 8, 6, COLORS.chestMetal, s);
        drawPixel(ctx, 7, 7, '#FFD700', s);
        drawPixel(ctx, 8, 7, '#FFD700', s);
        // Body
        for (let y = 8; y <= 12; y++) {
            for (let x = 3; x <= 12; x++) {
                drawPixel(ctx, x, y, COLORS.chestWood, s);
            }
        }
        // Wood grain
        for (let y = 8; y <= 12; y++) {
            drawPixel(ctx, 5, y, COLORS.chestDark, s);
            drawPixel(ctx, 10, y, COLORS.chestDark, s);
        }
    }

    // Metal corners
    drawPixel(ctx, 3, 4, COLORS.chestMetal, s);
    drawPixel(ctx, 12, 4, COLORS.chestMetal, s);
    drawPixel(ctx, 3, 12, COLORS.chestMetal, s);
    drawPixel(ctx, 12, 12, COLORS.chestMetal, s);

    return canvas;
}

// ==================
// ENEMY SPRITES
// ==================
function drawSkeletonSprite(frame = 0) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    // Skull
    for (let x = 5; x <= 10; x++) {
        drawPixel(ctx, x, 2, COLORS.skeletonBone, s);
        drawPixel(ctx, x, 3, COLORS.skeletonBone, s);
    }
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 4, COLORS.skeletonBone, s);
    drawPixel(ctx, 6, 4, COLORS.skeletonEye, s);
    drawPixel(ctx, 9, 4, COLORS.skeletonEye, s);
    for (let x = 6; x <= 9; x++) drawPixel(ctx, x, 5, COLORS.skeletonBone, s);
    drawPixel(ctx, 7, 5, '#333', s);
    drawPixel(ctx, 8, 5, '#333', s); // nose
    drawPixel(ctx, 6, 6, COLORS.skeletonDark, s);
    drawPixel(ctx, 7, 6, COLORS.skeletonBone, s);
    drawPixel(ctx, 8, 6, COLORS.skeletonBone, s);
    drawPixel(ctx, 9, 6, COLORS.skeletonDark, s);

    // Spine and ribs
    drawPixel(ctx, 7, 7, COLORS.skeletonBone, s);
    drawPixel(ctx, 8, 7, COLORS.skeletonBone, s);
    for (let y = 8; y <= 10; y++) {
        drawPixel(ctx, 5, y, COLORS.skeletonDark, s);
        drawPixel(ctx, 6, y, COLORS.skeletonBone, s);
        drawPixel(ctx, 7, y, COLORS.skeletonDark, s);
        drawPixel(ctx, 8, y, COLORS.skeletonDark, s);
        drawPixel(ctx, 9, y, COLORS.skeletonBone, s);
        drawPixel(ctx, 10, y, COLORS.skeletonDark, s);
    }

    // Arms
    const armSwing = frame % 2;
    drawPixel(ctx, 4, 7 + armSwing, COLORS.skeletonBone, s);
    drawPixel(ctx, 3, 8 + armSwing, COLORS.skeletonBone, s);
    drawPixel(ctx, 11, 7 + (1 - armSwing), COLORS.skeletonBone, s);
    drawPixel(ctx, 12, 8 + (1 - armSwing), COLORS.skeletonBone, s);

    // Legs
    drawPixel(ctx, 6, 11, COLORS.skeletonBone, s);
    drawPixel(ctx, 6, 12, COLORS.skeletonBone, s);
    drawPixel(ctx, 6, 13, COLORS.skeletonDark, s);
    drawPixel(ctx, 9, 11, COLORS.skeletonBone, s);
    drawPixel(ctx, 9, 12, COLORS.skeletonBone, s);
    drawPixel(ctx, 9, 13, COLORS.skeletonDark, s);

    return canvas;
}

function drawSlimeSprite(frame = 0) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    const squish = frame % 2;
    const yOff = squish ? 1 : 0;

    // Body
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 5 + yOff, COLORS.slimeShine, s);
    for (let x = 4; x <= 11; x++) {
        drawPixel(ctx, x, 6 + yOff, COLORS.slimeGreen, s);
        drawPixel(ctx, x, 7 + yOff, COLORS.slimeGreen, s);
        drawPixel(ctx, x, 8 + yOff, COLORS.slimeGreen, s);
    }
    for (let x = 3; x <= 12; x++) {
        drawPixel(ctx, x, 9 + yOff, COLORS.slimeGreen, s);
        drawPixel(ctx, x, 10, COLORS.slimeDark, s);
    }
    for (let x = 4; x <= 11; x++) drawPixel(ctx, x, 11, COLORS.slimeDark, s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 12, COLORS.slimeDark, s);

    // Eyes
    drawPixel(ctx, 6, 7 + yOff, '#fff', s);
    drawPixel(ctx, 7, 7 + yOff, '#333', s);
    drawPixel(ctx, 9, 7 + yOff, '#fff', s);
    drawPixel(ctx, 10, 7 + yOff, '#333', s);

    // Shine
    drawPixel(ctx, 5, 6 + yOff, COLORS.slimeShine, s);
    drawPixel(ctx, 6, 6 + yOff, COLORS.slimeShine, s);

    return canvas;
}

function drawBatSprite(frame = 0) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    const wingUp = frame % 2 === 0;

    // Body
    for (let x = 6; x <= 9; x++) {
        drawPixel(ctx, x, 6, COLORS.batPurple, s);
        drawPixel(ctx, x, 7, COLORS.batPurple, s);
        drawPixel(ctx, x, 8, COLORS.batPurple, s);
    }
    // Eyes
    drawPixel(ctx, 7, 6, COLORS.batEye, s);
    drawPixel(ctx, 8, 6, COLORS.batEye, s);
    // Fangs
    drawPixel(ctx, 7, 9, '#fff', s);
    drawPixel(ctx, 8, 9, '#fff', s);

    // Wings
    if (wingUp) {
        // Wings up
        drawPixel(ctx, 5, 5, COLORS.batWing, s);
        drawPixel(ctx, 4, 4, COLORS.batWing, s);
        drawPixel(ctx, 3, 3, COLORS.batWing, s);
        drawPixel(ctx, 2, 4, COLORS.batWing, s);
        drawPixel(ctx, 5, 6, COLORS.batWing, s);
        drawPixel(ctx, 4, 5, COLORS.batWing, s);
        drawPixel(ctx, 3, 4, COLORS.batWing, s);

        drawPixel(ctx, 10, 5, COLORS.batWing, s);
        drawPixel(ctx, 11, 4, COLORS.batWing, s);
        drawPixel(ctx, 12, 3, COLORS.batWing, s);
        drawPixel(ctx, 13, 4, COLORS.batWing, s);
        drawPixel(ctx, 10, 6, COLORS.batWing, s);
        drawPixel(ctx, 11, 5, COLORS.batWing, s);
        drawPixel(ctx, 12, 4, COLORS.batWing, s);
    } else {
        // Wings down
        drawPixel(ctx, 5, 7, COLORS.batWing, s);
        drawPixel(ctx, 4, 8, COLORS.batWing, s);
        drawPixel(ctx, 3, 9, COLORS.batWing, s);
        drawPixel(ctx, 2, 8, COLORS.batWing, s);
        drawPixel(ctx, 5, 8, COLORS.batWing, s);
        drawPixel(ctx, 4, 9, COLORS.batWing, s);

        drawPixel(ctx, 10, 7, COLORS.batWing, s);
        drawPixel(ctx, 11, 8, COLORS.batWing, s);
        drawPixel(ctx, 12, 9, COLORS.batWing, s);
        drawPixel(ctx, 13, 8, COLORS.batWing, s);
        drawPixel(ctx, 10, 8, COLORS.batWing, s);
        drawPixel(ctx, 11, 9, COLORS.batWing, s);
    }

    return canvas;
}

// ==================
// NPC SPRITE
// ==================
function drawNPCSprite() {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    // Wizard hat
    drawPixel(ctx, 7, 0, COLORS.npcHat, s);
    drawPixel(ctx, 8, 0, COLORS.npcHat, s);
    drawPixel(ctx, 6, 1, COLORS.npcHat, s);
    drawPixel(ctx, 7, 1, COLORS.npcHat, s);
    drawPixel(ctx, 8, 1, COLORS.npcHat, s);
    drawPixel(ctx, 9, 1, COLORS.npcHat, s);
    for (let x = 4; x <= 11; x++) drawPixel(ctx, x, 2, COLORS.npcHat, s);
    // Star on hat
    drawPixel(ctx, 7, 1, '#FFD700', s);

    // Face
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 3, COLORS.npcSkin, s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 4, COLORS.npcSkin, s);
    drawPixel(ctx, 6, 3, '#333', s); // eyes
    drawPixel(ctx, 9, 3, '#333', s);
    // Beard
    for (let x = 6; x <= 9; x++) drawPixel(ctx, x, 5, '#ccc', s);
    for (let x = 7; x <= 8; x++) drawPixel(ctx, x, 6, '#ccc', s);

    // Robe
    for (let y = 6; y <= 13; y++) {
        const width = Math.min(y - 2, 7);
        const startX = 8 - Math.floor(width / 2);
        for (let x = startX; x < startX + width; x++) {
            drawPixel(ctx, x, y, COLORS.npcRobe, s);
        }
    }
    // Stars on robe
    drawPixel(ctx, 7, 9, '#FFD700', s);
    drawPixel(ctx, 8, 11, '#FFD700', s);

    return canvas;
}

// ==================
// TORCH SPRITE
// ==================
function drawTorchSprite(frame = 0) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    // Wall mount
    drawPixel(ctx, 7, 5, '#666', s);
    drawPixel(ctx, 8, 5, '#666', s);

    // Torch handle
    drawPixel(ctx, 7, 6, COLORS.torchWood, s);
    drawPixel(ctx, 8, 6, COLORS.torchWood, s);
    drawPixel(ctx, 7, 7, COLORS.torchWood, s);
    drawPixel(ctx, 8, 7, COLORS.torchWood, s);
    drawPixel(ctx, 7, 8, COLORS.torchWood, s);
    drawPixel(ctx, 8, 8, COLORS.torchWood, s);

    // Flame (animated)
    const flameOff = frame % 3;
    drawPixel(ctx, 7, 4, COLORS.torchFlame1, s);
    drawPixel(ctx, 8, 4, COLORS.torchFlame2, s);
    drawPixel(ctx, 7, 3, COLORS.torchFlame2, s);
    drawPixel(ctx, 8, 3, COLORS.torchFlame3, s);
    drawPixel(ctx, 7 + (flameOff === 1 ? -1 : 0), 2, COLORS.torchFlame3, s);
    drawPixel(ctx, 8 + (flameOff === 2 ? 1 : 0), 2, COLORS.torchFlame1, s);
    drawPixel(ctx, 7, 1, COLORS.torchFlame3, s);

    return canvas;
}

// ==================
// MAP FRAGMENT SPRITE
// ==================
function drawMapFragmentSprite() {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    // Parchment
    for (let y = 3; y <= 12; y++) {
        for (let x = 4; x <= 11; x++) {
            drawPixel(ctx, x, y, COLORS.mapFragment, s);
        }
    }
    // Torn edges
    drawPixel(ctx, 4, 3, 'transparent', s);
    drawPixel(ctx, 11, 12, 'transparent', s);
    drawPixel(ctx, 10, 12, 'transparent', s);

    // Map markings
    drawPixel(ctx, 6, 5, COLORS.mapDark, s);
    drawPixel(ctx, 7, 5, COLORS.mapDark, s);
    drawPixel(ctx, 7, 6, COLORS.mapDark, s);
    drawPixel(ctx, 8, 7, COLORS.mapDark, s);
    drawPixel(ctx, 9, 7, COLORS.mapDark, s);
    drawPixel(ctx, 9, 8, COLORS.mapDark, s);

    // X marks the spot
    drawPixel(ctx, 8, 9, '#FF0000', s);
    drawPixel(ctx, 9, 10, '#FF0000', s);
    drawPixel(ctx, 10, 9, '#FF0000', s);
    drawPixel(ctx, 9, 8, '#FF0000', s);

    return canvas;
}

// ==================
// TREASURE SPRITE (final treasure)
// ==================
function drawTreasureSprite(frame = 0) {
    const canvas = createSpriteCanvas(TILE_SIZE, TILE_SIZE);
    const ctx = canvas.getContext('2d');
    const s = 2;

    // Glowing crown/treasure
    const glow = frame % 2;

    // Base pedestal
    for (let x = 4; x <= 11; x++) {
        drawPixel(ctx, x, 12, '#888', s);
        drawPixel(ctx, x, 13, '#666', s);
    }
    for (let x = 3; x <= 12; x++) drawPixel(ctx, x, 14, '#555', s);

    // Crown
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 9, '#FFD700', s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 10, '#DAA520', s);
    for (let x = 5; x <= 10; x++) drawPixel(ctx, x, 11, '#FFD700', s);
    // Crown points
    drawPixel(ctx, 5, 7, '#FFD700', s);
    drawPixel(ctx, 5, 8, '#FFD700', s);
    drawPixel(ctx, 7, 6, '#FFD700', s);
    drawPixel(ctx, 7, 7, '#FFD700', s);
    drawPixel(ctx, 7, 8, '#FFD700', s);
    drawPixel(ctx, 8, 6, '#FFD700', s);
    drawPixel(ctx, 8, 7, '#FFD700', s);
    drawPixel(ctx, 8, 8, '#FFD700', s);
    drawPixel(ctx, 10, 7, '#FFD700', s);
    drawPixel(ctx, 10, 8, '#FFD700', s);

    // Gems on crown
    drawPixel(ctx, 5, 8, COLORS.gemRed, s);
    drawPixel(ctx, 7, 7, COLORS.gemBlue, s);
    drawPixel(ctx, 10, 8, COLORS.gemGreen, s);

    // Glow effect
    if (glow) {
        drawPixel(ctx, 4, 6, '#FFD70040', s);
        drawPixel(ctx, 11, 6, '#FFD70040', s);
        drawPixel(ctx, 3, 9, '#FFD70040', s);
        drawPixel(ctx, 12, 9, '#FFD70040', s);
    }

    return canvas;
}

// ==================
// HEART SPRITE
// ==================
function drawHeartSprite(full = true) {
    const canvas = createSpriteCanvas(16, 16);
    const ctx = canvas.getContext('2d');

    const color = full ? COLORS.heartRed : '#555';
    const dark = full ? COLORS.heartDark : '#333';

    ctx.fillStyle = color;
    // Heart shape
    const heartPixels = [
        [2, 1], [3, 1], [5, 1], [6, 1],
        [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2],
        [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 3],
        [2, 4], [3, 4], [4, 4], [5, 4], [6, 4],
        [3, 5], [4, 5], [5, 5],
        [4, 6],
    ];
    heartPixels.forEach(([x, y]) => {
        ctx.fillStyle = (y <= 2 && x <= 3) ? color : dark;
        if (y <= 1) ctx.fillStyle = color;
        ctx.fillRect(x * 2, y * 2, 2, 2);
    });

    return canvas;
}

// ==================
// SPRITE CACHE
// ==================
const SpriteCache = {
    _cache: {},

    get(name, ...args) {
        const key = name + '_' + args.join('_');
        if (!this._cache[key]) {
            this._cache[key] = this._create(name, ...args);
        }
        return this._cache[key];
    },

    _create(name, ...args) {
        switch (name) {
            case 'player_down': return drawPlayerDown(args[0] || 0);
            case 'player_up': return drawPlayerUp(args[0] || 0);
            case 'player_left': return drawPlayerLeft(args[0] || 0);
            case 'player_right': return drawPlayerRight(args[0] || 0);
            case 'wall': return drawWallTile();
            case 'floor': return drawFloorTile(args[0] || 0);
            case 'door_locked': return drawDoorTile(true);
            case 'door_open': return drawDoorTile(false);
            case 'stairs': return drawStairTile();
            case 'trap_active': return drawTrapTile(true);
            case 'trap_inactive': return drawTrapTile(false);
            case 'key': return drawKeySprite();
            case 'coin': return drawCoinSprite(args[0] || 0);
            case 'potion': return drawPotionSprite(args[0] || 'health');
            case 'gem': return drawGemSprite(args[0] || 'red');
            case 'chest_closed': return drawChestSprite(false);
            case 'chest_open': return drawChestSprite(true);
            case 'skeleton': return drawSkeletonSprite(args[0] || 0);
            case 'slime': return drawSlimeSprite(args[0] || 0);
            case 'bat': return drawBatSprite(args[0] || 0);
            case 'npc': return drawNPCSprite();
            case 'torch': return drawTorchSprite(args[0] || 0);
            case 'map_fragment': return drawMapFragmentSprite();
            case 'treasure': return drawTreasureSprite(args[0] || 0);
            case 'heart_full': return drawHeartSprite(true);
            case 'heart_empty': return drawHeartSprite(false);
            default: return createSpriteCanvas(TILE_SIZE, TILE_SIZE);
        }
    },

    clearAnimated() {
        const animatedKeys = Object.keys(this._cache).filter(k =>
            k.startsWith('player_') || k.startsWith('skeleton_') ||
            k.startsWith('slime_') || k.startsWith('bat_') ||
            k.startsWith('torch_') || k.startsWith('treasure_')
        );
        animatedKeys.forEach(k => delete this._cache[k]);
    },

    clearAll() {
        this._cache = {};
    }
};
