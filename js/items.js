// ============================================
// ITEMS.JS - Item Definitions & Inventory
// ============================================

const ITEM_TYPES = {
    KEY: 'key',
    COIN: 'coin',
    POTION_HEALTH: 'potion_health',
    POTION_SPEED: 'potion_speed',
    POTION_SHIELD: 'potion_shield',
    GEM_RED: 'gem_red',
    GEM_BLUE: 'gem_blue',
    GEM_GREEN: 'gem_green',
    GEM_PURPLE: 'gem_purple',
    MAP_FRAGMENT: 'map_fragment',
    TREASURE: 'treasure',
};

const ITEM_INFO = {
    [ITEM_TYPES.KEY]: {
        name: 'Chìa Khóa Vàng',
        description: 'Mở được cửa bị khóa',
        sprite: 'key',
        stackable: true,
        value: 0,
    },
    [ITEM_TYPES.COIN]: {
        name: 'Đồng Vàng',
        description: 'Tiền tệ quý giá',
        sprite: 'coin',
        stackable: true,
        value: 10,
    },
    [ITEM_TYPES.POTION_HEALTH]: {
        name: 'Thuốc Hồi Máu',
        description: 'Hồi phục 2 trái tim',
        sprite: 'potion',
        spriteArgs: ['health'],
        stackable: true,
        value: 25,
        effect: (player) => {
            player.health = Math.min(player.maxHealth, player.health + 2);
        }
    },
    [ITEM_TYPES.POTION_SPEED]: {
        name: 'Thuốc Tăng Tốc',
        description: 'Tăng tốc trong 10 giây',
        sprite: 'potion',
        spriteArgs: ['speed'],
        stackable: true,
        value: 30,
        effect: (player) => {
            player.speedBoost = 10;
            player.speedTimer = 600; // 10 seconds at 60fps
        }
    },
    [ITEM_TYPES.POTION_SHIELD]: {
        name: 'Thuốc Bảo Vệ',
        description: 'Bất tử trong 5 giây',
        sprite: 'potion',
        spriteArgs: ['shield'],
        stackable: true,
        value: 50,
        effect: (player) => {
            player.shieldTimer = 300; // 5 seconds at 60fps
        }
    },
    [ITEM_TYPES.GEM_RED]: {
        name: 'Ngọc Đỏ',
        description: 'Viên ngọc quý hiếm',
        sprite: 'gem',
        spriteArgs: ['red'],
        stackable: true,
        value: 100,
    },
    [ITEM_TYPES.GEM_BLUE]: {
        name: 'Ngọc Xanh Dương',
        description: 'Viên ngọc quý hiếm',
        sprite: 'gem',
        spriteArgs: ['blue'],
        stackable: true,
        value: 100,
    },
    [ITEM_TYPES.GEM_GREEN]: {
        name: 'Ngọc Lục Bảo',
        description: 'Viên ngọc quý hiếm',
        sprite: 'gem',
        spriteArgs: ['green'],
        stackable: true,
        value: 100,
    },
    [ITEM_TYPES.GEM_PURPLE]: {
        name: 'Ngọc Tím',
        description: 'Viên ngọc quý hiếm',
        sprite: 'gem',
        spriteArgs: ['purple'],
        stackable: true,
        value: 100,
    },
    [ITEM_TYPES.MAP_FRAGMENT]: {
        name: 'Mảnh Bản Đồ',
        description: 'Mảnh ghép dẫn đến kho báu',
        sprite: 'map_fragment',
        stackable: true,
        value: 0,
    },
    [ITEM_TYPES.TREASURE]: {
        name: 'Vương Miện Hoàng Gia',
        description: 'Kho báu huyền thoại!',
        sprite: 'treasure',
        stackable: false,
        value: 10000,
    },
};

class Inventory {
    constructor(maxSlots = 20) {
        this.slots = [];
        this.maxSlots = maxSlots;
    }

    addItem(type, count = 1) {
        const info = ITEM_INFO[type];
        if (!info) return false;

        if (info.stackable) {
            const existing = this.slots.find(s => s.type === type);
            if (existing) {
                existing.count += count;
                return true;
            }
        }

        if (this.slots.length >= this.maxSlots) return false;

        this.slots.push({ type, count });
        return true;
    }

    removeItem(type, count = 1) {
        const idx = this.slots.findIndex(s => s.type === type);
        if (idx === -1) return false;

        this.slots[idx].count -= count;
        if (this.slots[idx].count <= 0) {
            this.slots.splice(idx, 1);
        }
        return true;
    }

    hasItem(type, count = 1) {
        const slot = this.slots.find(s => s.type === type);
        return slot && slot.count >= count;
    }

    getCount(type) {
        const slot = this.slots.find(s => s.type === type);
        return slot ? slot.count : 0;
    }

    useItem(type, player) {
        const info = ITEM_INFO[type];
        if (!info || !info.effect) return false;
        if (!this.hasItem(type)) return false;

        info.effect(player);
        this.removeItem(type);
        return true;
    }

    getTotalValue() {
        return this.slots.reduce((total, slot) => {
            return total + (ITEM_INFO[slot.type]?.value || 0) * slot.count;
        }, 0);
    }
}
