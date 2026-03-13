// ============================================
// MAP.JS - Tile-based Map System
// 3 dungeon levels with increasing difficulty
// ============================================

// Tile types
const TILE = {
    EMPTY: 0,
    WALL: 1,
    FLOOR: 2,
    DOOR_LOCKED: 3,
    DOOR_OPEN: 4,
    STAIRS: 5,
    TRAP: 6,
    TORCH: 7,
};

// Entity types placed on map
const ENTITY = {
    NONE: 0,
    PLAYER_START: 10,
    CHEST: 11,
    KEY: 12,
    COIN: 13,
    POTION_HEALTH: 14,
    POTION_SPEED: 15,
    POTION_SHIELD: 16,
    GEM_RED: 17,
    GEM_BLUE: 18,
    GEM_GREEN: 19,
    GEM_PURPLE: 20,
    MAP_FRAGMENT: 21,
    SKELETON: 30,
    SLIME: 31,
    BAT: 32,
    NPC: 40,
    TREASURE: 50,
};

// W=Wall, .=Floor, D=LockedDoor, O=OpenDoor, S=Stairs, T=Trap, L=Torch
const LEVEL_MAPS = [
    // ==================
    // LEVEL 1 - Catacombs (Easy)
    // ==================
    {
        name: 'Hầm Mộ Cổ',
        description: 'Tầng hầm tối tăm phía dưới tàn tích cổ đại...',
        width: 25,
        height: 20,
        tiles: [
            'WWWWWWWWWWWWWWWWWWWWWWWWW',
            'WL...W.....W.....WL....W',
            'W....W.....D.....W.....W',
            'W....W.....W.....W.....W',
            'W....WWWDWWW.....WWWWW.W',
            'W..........W...........W',
            'WWWWWW.....W.....WWWWW.W',
            'W....W.....WWWWWW.....DW',
            'W....D...........L....WW',
            'W....W.....W......WWWWWW',
            'WWWWWW..W..WWDWW.W....WW',
            'WL.......W.W....DW....WW',
            'W........W.W....WW..L.WW',
            'W....WWWWW.WWWWWW.....WW',
            'W....W...........W....WW',
            'WWWDWW.....W.....WWWDWWW',
            'W....WL....W....LW....WW',
            'W..........W..........WW',
            'W....W.....S.....W....WW',
            'WWWWWWWWWWWWWWWWWWWWWWWWW',
        ],
        entities: [
            { type: ENTITY.PLAYER_START, x: 2, y: 2 },
            // Keys - fixed: (22,8) was inside a wall, moved to floor tile
            { type: ENTITY.KEY, x: 2, y: 12 },
            { type: ENTITY.KEY, x: 16, y: 1 },
            { type: ENTITY.KEY, x: 21, y: 8 },
            { type: ENTITY.KEY, x: 8, y: 3 },
            { type: ENTITY.KEY, x: 18, y: 17 },
            // Coins
            { type: ENTITY.COIN, x: 3, y: 1 },
            { type: ENTITY.COIN, x: 8, y: 5 },
            { type: ENTITY.COIN, x: 14, y: 5 },
            { type: ENTITY.COIN, x: 7, y: 11 },
            { type: ENTITY.COIN, x: 3, y: 17 },
            { type: ENTITY.COIN, x: 10, y: 17 },
            // Potions
            { type: ENTITY.POTION_HEALTH, x: 22, y: 12 },
            { type: ENTITY.POTION_HEALTH, x: 2, y: 8 },
            // Chests
            { type: ENTITY.CHEST, x: 2, y: 16, contents: ITEM_TYPES.GEM_RED },
            { type: ENTITY.CHEST, x: 22, y: 7, contents: ITEM_TYPES.MAP_FRAGMENT },
            // Enemies
            { type: ENTITY.SLIME, x: 8, y: 2 },
            { type: ENTITY.SLIME, x: 14, y: 8 },
            { type: ENTITY.SLIME, x: 7, y: 14 },
            { type: ENTITY.BAT, x: 18, y: 5 },
            // NPC
            { type: ENTITY.NPC, x: 16, y: 16, dialog: 'Hãy cẩn thận! Phía dưới có nhiều bẫy hơn. Thu thập đủ chìa khóa để mở cửa!' },
            // Traps
            { type: ENTITY.NONE, trap: true, x: 8, y: 8 },
            { type: ENTITY.NONE, trap: true, x: 14, y: 14 },
        ],
        trapPositions: [[8, 8], [14, 14], [10, 5]],
    },

    // ==================
    // LEVEL 2 - Crystal Caves (Medium)
    // ==================
    {
        name: 'Hang Pha Lê',
        description: 'Hang động lấp lánh ánh pha lê huyền bí...',
        width: 28,
        height: 22,
        tiles: [
            'WWWWWWWWWWWWWWWWWWWWWWWWWWWW',
            'WL.....W......W......W...LW',
            'W......W......D......W....W',
            'W......WWWWWWWW......WWWW.W',
            'WWWDWW.......W.......W....W',
            'W....W.......W...........DW',
            'W....WL......WWWWWDWWW...WW',
            'W....WWWWDWW.W.....W.....WW',
            'W..........W.D.....WL....WW',
            'WWWWWW.....W.W.....WWWWWWWW',
            'W....WL....W.WWWWWW......WW',
            'W....W.....D..........L..WW',
            'W....W.....W.....WWWWWWW.WW',
            'WWWWWW.....W.....W......DWW',
            'WL.........WWDWWWW.......WW',
            'W..........W.....WL......WW',
            'W......WWWWW.....W.......WW',
            'WWWDWW.....W.....WWWWWWWWWW',
            'W..........D..........L..WW',
            'W..........W.............WW',
            'WL.....W...S...W......L..WW',
            'WWWWWWWWWWWWWWWWWWWWWWWWWWWW',
        ],
        entities: [
            { type: ENTITY.PLAYER_START, x: 2, y: 1 },
            // Keys
            { type: ENTITY.KEY, x: 2, y: 6 },
            { type: ENTITY.KEY, x: 2, y: 10 },
            { type: ENTITY.KEY, x: 14, y: 8 },
            { type: ENTITY.KEY, x: 25, y: 15 },
            { type: ENTITY.KEY, x: 22, y: 1 },
            // Coins
            { type: ENTITY.COIN, x: 4, y: 1 },
            { type: ENTITY.COIN, x: 10, y: 5 },
            { type: ENTITY.COIN, x: 18, y: 2 },
            { type: ENTITY.COIN, x: 8, y: 14 },
            { type: ENTITY.COIN, x: 14, y: 18 },
            { type: ENTITY.COIN, x: 22, y: 11 },
            { type: ENTITY.COIN, x: 5, y: 19 },
            { type: ENTITY.COIN, x: 20, y: 18 },
            // Potions
            { type: ENTITY.POTION_HEALTH, x: 2, y: 14 },
            { type: ENTITY.POTION_SPEED, x: 25, y: 8 },
            { type: ENTITY.POTION_HEALTH, x: 15, y: 15 },
            // Gems
            { type: ENTITY.GEM_BLUE, x: 25, y: 5 },
            // Chests
            { type: ENTITY.CHEST, x: 2, y: 17, contents: ITEM_TYPES.GEM_GREEN },
            { type: ENTITY.CHEST, x: 25, y: 13, contents: ITEM_TYPES.MAP_FRAGMENT },
            { type: ENTITY.CHEST, x: 15, y: 7, contents: ITEM_TYPES.POTION_SHIELD },
            // Enemies
            { type: ENTITY.SLIME, x: 10, y: 2 },
            { type: ENTITY.SKELETON, x: 10, y: 8 },
            { type: ENTITY.SKELETON, x: 20, y: 6 },
            { type: ENTITY.BAT, x: 8, y: 11 },
            { type: ENTITY.BAT, x: 20, y: 14 },
            { type: ENTITY.SLIME, x: 5, y: 17 },
            { type: ENTITY.SKELETON, x: 18, y: 18 },
            // NPC
            { type: ENTITY.NPC, x: 25, y: 20, dialog: 'Bạn gần kho báu rồi! Tầng cuối cùng rất nguy hiểm. Hãy tìm đủ mảnh bản đồ!' },
        ],
        trapPositions: [[10, 14], [18, 8], [6, 8], [22, 18], [14, 4]],
    },

    // ==================
    // LEVEL 3 - Dragon's Vault (Hard)
    // ==================
    {
        name: 'Kho Rồng',
        description: 'Căn phòng cuối cùng... nơi cất giấu kho báu huyền thoại!',
        width: 30,
        height: 24,
        tiles: [
            'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
            'WL......W.........W.......L.W',
            'W.......W.........D.........W',
            'W.......WWWWW.WWWWW.........W',
            'WWWWDWW.....W.W.....WWWDWWWWW',
            'W.....W.....D.D.....W......WW',
            'W..L..W.....W.W.....WL.....WW',
            'W.....WWWWWWW.WWWWWWW......WW',
            'W...........W.W...........DWW',
            'WWWWWWWW....W.W....WWWWWWWWWW',
            'W......WL...W.W...LW.......WW',
            'W......W....D.D....W.......WW',
            'W......W....W.W....W.......WW',
            'WWWDWWWW....W.W....WWWWDWW.WW',
            'W..........LW.WL..........DWW',
            'W...........W.W............WW',
            'W.......WWWWW.WWWWW........WW',
            'WWWWDWW.....D.D.....WWWDWWWWW',
            'W.....WL....W.W....LW.....WWW',
            'W.....W.....W.W.....W.....WWW',
            'W.....W.....W.W.....W.....WWW',
            'WL....WWWWWWW.WWWWWWW....LWWW',
            'W.............T.............WW',
            'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
        ],
        entities: [
            { type: ENTITY.PLAYER_START, x: 2, y: 1 },
            // Keys
            { type: ENTITY.KEY, x: 3, y: 6 },
            { type: ENTITY.KEY, x: 3, y: 14 },
            { type: ENTITY.KEY, x: 26, y: 10 },
            { type: ENTITY.KEY, x: 26, y: 1 },
            { type: ENTITY.KEY, x: 3, y: 20 },
            { type: ENTITY.KEY, x: 26, y: 18 },
            // Coins
            { type: ENTITY.COIN, x: 5, y: 1 },
            { type: ENTITY.COIN, x: 11, y: 5 },
            { type: ENTITY.COIN, x: 18, y: 5 },
            { type: ENTITY.COIN, x: 5, y: 8 },
            { type: ENTITY.COIN, x: 24, y: 8 },
            { type: ENTITY.COIN, x: 10, y: 14 },
            { type: ENTITY.COIN, x: 19, y: 14 },
            { type: ENTITY.COIN, x: 5, y: 22 },
            { type: ENTITY.COIN, x: 24, y: 22 },
            { type: ENTITY.COIN, x: 14, y: 15 },
            // Potions
            { type: ENTITY.POTION_HEALTH, x: 3, y: 10 },
            { type: ENTITY.POTION_HEALTH, x: 26, y: 5 },
            { type: ENTITY.POTION_SHIELD, x: 14, y: 8 },
            { type: ENTITY.POTION_SPEED, x: 3, y: 18 },
            // Gems
            { type: ENTITY.GEM_RED, x: 26, y: 14 },
            { type: ENTITY.GEM_PURPLE, x: 3, y: 4 },
            // Chests
            { type: ENTITY.CHEST, x: 2, y: 22, contents: ITEM_TYPES.GEM_BLUE },
            { type: ENTITY.CHEST, x: 27, y: 22, contents: ITEM_TYPES.GEM_GREEN },
            { type: ENTITY.CHEST, x: 26, y: 20, contents: ITEM_TYPES.MAP_FRAGMENT },
            // Enemies
            { type: ENTITY.SKELETON, x: 11, y: 2 },
            { type: ENTITY.SKELETON, x: 18, y: 2 },
            { type: ENTITY.SKELETON, x: 11, y: 10 },
            { type: ENTITY.SKELETON, x: 18, y: 10 },
            { type: ENTITY.BAT, x: 8, y: 5 },
            { type: ENTITY.BAT, x: 21, y: 5 },
            { type: ENTITY.BAT, x: 8, y: 14 },
            { type: ENTITY.BAT, x: 21, y: 14 },
            { type: ENTITY.SLIME, x: 5, y: 15 },
            { type: ENTITY.SLIME, x: 24, y: 15 },
            { type: ENTITY.SKELETON, x: 11, y: 18 },
            { type: ENTITY.SKELETON, x: 18, y: 18 },
            // The Final Treasure!
            { type: ENTITY.TREASURE, x: 14, y: 22 },
            // NPC
            { type: ENTITY.NPC, x: 26, y: 22, dialog: 'Vương Miện Hoàng Gia ở ngay trước mặt! Hãy cẩn thận với bẫy cuối cùng!' },
        ],
        trapPositions: [
            [8, 8], [21, 8], [8, 15], [21, 15],
            [11, 14], [18, 14], [14, 5], [14, 17],
            [6, 5], [23, 5],
        ],
    },
];

class GameMap {
    constructor(levelIndex) {
        this.levelIndex = levelIndex;
        const levelData = LEVEL_MAPS[levelIndex];
        this.name = levelData.name;
        this.description = levelData.description;
        this.width = levelData.width;
        this.height = levelData.height;
        this.tiles = [];
        this.trapPositions = levelData.trapPositions || [];
        this.trapTimers = {};

        // Parse tile strings
        for (let y = 0; y < levelData.tiles.length; y++) {
            this.tiles[y] = [];
            for (let x = 0; x < levelData.tiles[y].length; x++) {
                const ch = levelData.tiles[y][x];
                switch (ch) {
                    case 'W': this.tiles[y][x] = TILE.WALL; break;
                    case '.': this.tiles[y][x] = TILE.FLOOR; break;
                    case 'D': this.tiles[y][x] = TILE.DOOR_LOCKED; break;
                    case 'O': this.tiles[y][x] = TILE.DOOR_OPEN; break;
                    case 'S': this.tiles[y][x] = TILE.STAIRS; break;
                    case 'T': this.tiles[y][x] = TILE.FLOOR; break; // Treasure spot
                    case 'L': this.tiles[y][x] = TILE.TORCH; break;
                    default: this.tiles[y][x] = TILE.FLOOR;
                }
            }
        }

        // Set trap tiles
        this.trapPositions.forEach(([x, y]) => {
            if (this.tiles[y] && this.tiles[y][x] !== undefined) {
                this.tiles[y][x] = TILE.TRAP;
                this.trapTimers[`${x},${y}`] = Math.random() * 120;
            }
        });
    }

    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) return TILE.WALL;
        return this.tiles[y][x];
    }

    setTile(x, y, tile) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.tiles[y][x] = tile;
        }
    }

    isWalkable(x, y) {
        const tile = this.getTile(x, y);
        return tile === TILE.FLOOR || tile === TILE.STAIRS ||
            tile === TILE.DOOR_OPEN || tile === TILE.TRAP || tile === TILE.TORCH;
    }

    isTrapActive(x, y, gameTime) {
        const key = `${x},${y}`;
        if (this.getTile(x, y) !== TILE.TRAP) return false;
        const offset = this.trapTimers[key] || 0;
        // Traps cycle: 60 frames active, 90 frames inactive
        return ((gameTime + offset) % 150) < 60;
    }

    unlockDoor(x, y) {
        if (this.getTile(x, y) === TILE.DOOR_LOCKED) {
            this.setTile(x, y, TILE.DOOR_OPEN);
            return true;
        }
        return false;
    }
}
