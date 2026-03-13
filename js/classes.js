// ============================================
// CLASSES.JS - Class System & Skills
// 3 classes, 3 skills each, XP/Level/Skill Points
// ============================================

const CLASS_TYPES = {
    WARRIOR: 'warrior',
    MAGE: 'mage',
    ARCHER: 'archer',
};

const CLASS_INFO = {
    [CLASS_TYPES.WARRIOR]: {
        name: 'Chiến Binh',
        description: 'Sát thương gần mạnh, giáp cao',
        icon: '⚔️',
        color: '#FF5722',
        colorDark: '#BF360C',
        baseStats: { health: 7, attack: 2, defense: 2, speed: 0 },
        skills: ['power_strike', 'shield_wall', 'sword_spin'],
    },
    [CLASS_TYPES.MAGE]: {
        name: 'Pháp Sư',
        description: 'Phép thuật mạnh, tầm xa, hồi máu',
        icon: '🔮',
        color: '#7C4DFF',
        colorDark: '#4A148C',
        baseStats: { health: 4, attack: 1, defense: 0, speed: 0 },
        skills: ['fireball', 'heal', 'ice_nova'],
    },
    [CLASS_TYPES.ARCHER]: {
        name: 'Cung Thủ',
        description: 'Tốc độ cao, bắn xa, né giỏi',
        icon: '🏹',
        color: '#4CAF50',
        colorDark: '#1B5E20',
        baseStats: { health: 5, attack: 1, defense: 1, speed: 2 },
        skills: ['arrow_shot', 'rain_of_arrows', 'quick_dash'],
    },
};

const SKILL_DATA = {
    // === WARRIOR SKILLS ===
    power_strike: {
        name: 'Chém Mạnh',
        icon: '⚔️',
        description: [
            'Gây 2 sát thương cho 1 kẻ địch',
            'Gây 3 sát thương cho 1 kẻ địch',
            'Gây 5 sát thương cho 1 kẻ địch, xuyên giáp',
        ],
        cooldown: [90, 70, 50],
        manaCost: 0,
        damage: [2, 3, 5],
        type: 'melee',
        range: 1,
        color: '#FF5722',
    },
    shield_wall: {
        name: 'Lá Chắn',
        icon: '🛡️',
        description: [
            'Bất tử 3 giây',
            'Bất tử 5 giây',
            'Bất tử 5 giây + hồi 1 máu',
        ],
        cooldown: [180, 150, 120],
        manaCost: 0,
        duration: [180, 300, 300],
        healOnUse: [0, 0, 1],
        type: 'self',
        color: '#2196F3',
    },
    sword_spin: {
        name: 'Xoáy Kiếm',
        icon: '🌀',
        description: [
            'Gây 1 dmg xung quanh (1 ô)',
            'Gây 2 dmg xung quanh (1 ô)',
            'Gây 3 dmg xung quanh (2 ô)',
        ],
        cooldown: [120, 100, 80],
        manaCost: 0,
        damage: [1, 2, 3],
        radius: [1, 1, 2],
        type: 'aoe',
        color: '#FF9800',
    },

    // === MAGE SKILLS ===
    fireball: {
        name: 'Cầu Lửa',
        icon: '🔥',
        description: [
            'Bắn cầu lửa gây 2 dmg (3 ô)',
            'Bắn cầu lửa gây 3 dmg (4 ô)',
            'Cầu lửa nổ gây 4 dmg AoE',
        ],
        cooldown: [60, 50, 40],
        manaCost: 0,
        damage: [2, 3, 4],
        range: [3, 4, 4],
        type: 'ranged',
        color: '#FF5722',
    },
    heal: {
        name: 'Hồi Máu',
        icon: '💚',
        description: [
            'Hồi 2 máu',
            'Hồi 3 máu',
            'Hồi toàn bộ máu',
        ],
        cooldown: [240, 200, 180],
        manaCost: 0,
        healAmount: [2, 3, 99],
        type: 'self',
        color: '#4CAF50',
    },
    ice_nova: {
        name: 'Đóng Băng',
        icon: '❄️',
        description: [
            'Làm chậm quái 3s (2 ô)',
            'Làm chậm quái 5s (3 ô), gây 1 dmg',
            'Đóng băng quái 5s (3 ô), gây 2 dmg',
        ],
        cooldown: [150, 120, 100],
        manaCost: 0,
        damage: [0, 1, 2],
        radius: [2, 3, 3],
        slowDuration: [180, 300, 300],
        type: 'aoe',
        color: '#00BCD4',
    },

    // === ARCHER SKILLS ===
    arrow_shot: {
        name: 'Bắn Tên',
        icon: '🏹',
        description: [
            'Bắn tên gây 2 dmg (4 ô)',
            'Bắn tên gây 3 dmg (5 ô)',
            'Mũi tên xuyên gây 3 dmg đến hết tầm',
        ],
        cooldown: [45, 35, 25],
        manaCost: 0,
        damage: [2, 3, 3],
        range: [4, 5, 6],
        type: 'ranged',
        color: '#8BC34A',
    },
    rain_of_arrows: {
        name: 'Mưa Tên',
        icon: '🌧️',
        description: [
            'Mưa tên gây 1 dmg (2 ô)',
            'Mưa tên gây 2 dmg (3 ô)',
            'Mưa tên gây 3 dmg (3 ô), làm chậm',
        ],
        cooldown: [150, 120, 100],
        manaCost: 0,
        damage: [1, 2, 3],
        radius: [2, 3, 3],
        slowDuration: [0, 0, 180],
        type: 'aoe_ranged',
        color: '#FFC107',
    },
    quick_dash: {
        name: 'Lướt Nhanh',
        icon: '💨',
        description: [
            'Lướt 3 ô, né mọi sát thương',
            'Lướt 4 ô, tăng tốc 3s',
            'Lướt 5 ô, tăng tốc 5s, bất tử 1s',
        ],
        cooldown: [90, 70, 50],
        manaCost: 0,
        dashDistance: [3, 4, 5],
        speedDuration: [0, 180, 300],
        shieldDuration: [0, 0, 60],
        type: 'movement',
        color: '#00BCD4',
    },
};

// ==================
// SKILL SYSTEM (attached to Player)
// ==================
class SkillSystem {
    constructor() {
        this.classType = null;
        this.level = 1;
        this.xp = 0;
        this.xpToNext = 100;
        this.skillPoints = 0;
        this.skills = []; // { id, level(0-2), cooldown }
        this.skillCooldowns = [0, 0, 0];
        this.projectiles = []; // active projectiles/effects
        this.activeEffects = []; // visual effects
    }

    selectClass(classType) {
        this.classType = classType;
        const info = CLASS_INFO[classType];
        this.skills = info.skills.map(id => ({
            id,
            level: 0, // 0 = level 1, 1 = level 2, 2 = level 3
            unlocked: false,
        }));
        // First skill starts unlocked
        this.skills[0].unlocked = true;
        this.skillCooldowns = [0, 0, 0];
    }

    getClassInfo() {
        return CLASS_INFO[this.classType];
    }

    addXP(amount) {
        this.xp += amount;
        let leveled = false;
        while (this.xp >= this.xpToNext) {
            this.xp -= this.xpToNext;
            this.level++;
            this.skillPoints++;
            this.xpToNext = Math.floor(this.xpToNext * 1.5);
            leveled = true;

            // Auto-unlock skills at certain levels
            if (this.level >= 2 && this.skills[1]) this.skills[1].unlocked = true;
            if (this.level >= 4 && this.skills[2]) this.skills[2].unlocked = true;
        }
        return leveled;
    }

    upgradeSkill(index) {
        if (this.skillPoints <= 0) return false;
        const skill = this.skills[index];
        if (!skill || !skill.unlocked) return false;
        if (skill.level >= 2) return false; // max level 3 (index 2)
        skill.level++;
        this.skillPoints--;
        return true;
    }

    canUseSkill(index) {
        const skill = this.skills[index];
        if (!skill || !skill.unlocked) return false;
        if (this.skillCooldowns[index] > 0) return false;
        return true;
    }

    useSkill(index, player, enemies, map) {
        if (!this.canUseSkill(index)) return null;
        const skill = this.skills[index];
        const data = SKILL_DATA[skill.id];
        const level = skill.level;

        // Set cooldown
        this.skillCooldowns[index] = data.cooldown[level];

        // Execute skill effect
        return this.executeSkill(skill.id, level, player, enemies, map);
    }

    executeSkill(skillId, level, player, enemies, map) {
        const data = SKILL_DATA[skillId];
        const results = { hits: [], effects: [] };

        switch (data.type) {
            case 'melee': {
                // Hit enemy in front
                const target = player.getAttackTarget();
                if (target) {
                    enemies.forEach(e => {
                        if (e.alive && e.x === target.x && e.y === target.y) {
                            e.takeDamage(data.damage[level]);
                            results.hits.push(e);
                        }
                    });
                    results.effects.push({
                        type: 'slash',
                        x: target.x * TILE_SIZE + TILE_SIZE / 2,
                        y: target.y * TILE_SIZE + TILE_SIZE / 2,
                        color: data.color,
                        life: 20,
                        size: 24,
                    });
                }
                break;
            }

            case 'ranged': {
                // Fire projectile in player's direction
                let dx = 0, dy = 0;
                switch (player.direction) {
                    case 'up': dy = -1; break;
                    case 'down': dy = 1; break;
                    case 'left': dx = -1; break;
                    case 'right': dx = 1; break;
                }
                const range = data.range[level];
                for (let i = 1; i <= range; i++) {
                    const tx = player.x + dx * i;
                    const ty = player.y + dy * i;
                    if (!map.isWalkable(tx, ty)) break;

                    results.effects.push({
                        type: 'projectile',
                        x: tx * TILE_SIZE + TILE_SIZE / 2,
                        y: ty * TILE_SIZE + TILE_SIZE / 2,
                        color: data.color,
                        life: 5 + i * 3,
                        delay: i * 3,
                        size: 10,
                    });

                    for (const e of enemies) {
                        if (e.alive && e.x === tx && e.y === ty) {
                            e.takeDamage(data.damage[level]);
                            results.hits.push(e);
                            if (skillId !== 'arrow_shot' || level < 2) {
                                // Non-piercing: stop at first enemy
                                i = range + 1;
                            }
                            break;
                        }
                    }
                }
                break;
            }

            case 'aoe': {
                // Hit all enemies in radius
                const radius = data.radius[level];
                enemies.forEach(e => {
                    if (e.alive) {
                        const dist = Math.abs(e.x - player.x) + Math.abs(e.y - player.y);
                        if (dist <= radius) {
                            if (data.damage[level] > 0) e.takeDamage(data.damage[level]);
                            if (data.slowDuration) {
                                e.slowTimer = data.slowDuration[level];
                            }
                            results.hits.push(e);
                        }
                    }
                });
                // AoE visual effect
                for (let dy = -radius; dy <= radius; dy++) {
                    for (let dx = -radius; dx <= radius; dx++) {
                        if (Math.abs(dx) + Math.abs(dy) <= radius && (dx !== 0 || dy !== 0)) {
                            results.effects.push({
                                type: 'aoe',
                                x: (player.x + dx) * TILE_SIZE + TILE_SIZE / 2,
                                y: (player.y + dy) * TILE_SIZE + TILE_SIZE / 2,
                                color: data.color,
                                life: 25,
                                delay: (Math.abs(dx) + Math.abs(dy)) * 3,
                                size: 16,
                            });
                        }
                    }
                }
                break;
            }

            case 'aoe_ranged': {
                // AoE at target location (3 tiles in front)
                let dx = 0, dy = 0;
                switch (player.direction) {
                    case 'up': dy = -1; break;
                    case 'down': dy = 1; break;
                    case 'left': dx = -1; break;
                    case 'right': dx = 1; break;
                }
                const centerX = player.x + dx * 3;
                const centerY = player.y + dy * 3;
                const radius = data.radius[level];

                enemies.forEach(e => {
                    if (e.alive) {
                        const dist = Math.abs(e.x - centerX) + Math.abs(e.y - centerY);
                        if (dist <= radius) {
                            e.takeDamage(data.damage[level]);
                            if (data.slowDuration && data.slowDuration[level] > 0) {
                                e.slowTimer = data.slowDuration[level];
                            }
                            results.hits.push(e);
                        }
                    }
                });
                // Visual
                for (let ady = -radius; ady <= radius; ady++) {
                    for (let adx = -radius; adx <= radius; adx++) {
                        if (Math.abs(adx) + Math.abs(ady) <= radius) {
                            results.effects.push({
                                type: 'rain',
                                x: (centerX + adx) * TILE_SIZE + TILE_SIZE / 2,
                                y: (centerY + ady) * TILE_SIZE + TILE_SIZE / 2,
                                color: data.color,
                                life: 30,
                                delay: Math.random() * 15,
                                size: 8,
                            });
                        }
                    }
                }
                break;
            }

            case 'self': {
                // Self-buff
                if (data.healAmount) {
                    const heal = Math.min(data.healAmount[level], player.maxHealth - player.health);
                    player.health = Math.min(player.maxHealth, player.health + data.healAmount[level]);
                    results.effects.push({
                        type: 'heal',
                        x: player.pixelX + TILE_SIZE / 2,
                        y: player.pixelY + TILE_SIZE / 2,
                        color: '#4CAF50',
                        life: 30,
                        size: 20,
                    });
                }
                if (data.duration) {
                    player.shieldTimer = Math.max(player.shieldTimer, data.duration[level]);
                }
                if (data.healOnUse && data.healOnUse[level] > 0) {
                    player.health = Math.min(player.maxHealth, player.health + data.healOnUse[level]);
                }
                results.effects.push({
                    type: 'buff',
                    x: player.pixelX + TILE_SIZE / 2,
                    y: player.pixelY + TILE_SIZE / 2,
                    color: data.color,
                    life: 30,
                    size: 24,
                });
                break;
            }

            case 'movement': {
                // Dash in player's direction
                let dx = 0, dy = 0;
                switch (player.direction) {
                    case 'up': dy = -1; break;
                    case 'down': dy = 1; break;
                    case 'left': dx = -1; break;
                    case 'right': dx = 1; break;
                }
                const dist = data.dashDistance[level];
                let finalX = player.x, finalY = player.y;
                for (let i = 1; i <= dist; i++) {
                    const nx = player.x + dx * i;
                    const ny = player.y + dy * i;
                    if (map.isWalkable(nx, ny)) {
                        finalX = nx;
                        finalY = ny;
                        results.effects.push({
                            type: 'trail',
                            x: nx * TILE_SIZE + TILE_SIZE / 2,
                            y: ny * TILE_SIZE + TILE_SIZE / 2,
                            color: data.color,
                            life: 20,
                            delay: i * 2,
                            size: 12,
                        });
                    } else {
                        break;
                    }
                }
                player.x = finalX;
                player.y = finalY;
                player.pixelX = finalX * TILE_SIZE;
                player.pixelY = finalY * TILE_SIZE;

                if (data.speedDuration && data.speedDuration[level] > 0) {
                    player.speedBoost = 2;
                    player.speedTimer = data.speedDuration[level];
                }
                if (data.shieldDuration && data.shieldDuration[level] > 0) {
                    player.shieldTimer = Math.max(player.shieldTimer, data.shieldDuration[level]);
                }
                break;
            }
        }

        return results;
    }

    updateCooldowns() {
        for (let i = 0; i < this.skillCooldowns.length; i++) {
            if (this.skillCooldowns[i] > 0) this.skillCooldowns[i]--;
        }
    }

    // Save/load for localStorage
    toJSON() {
        return {
            classType: this.classType,
            level: this.level,
            xp: this.xp,
            xpToNext: this.xpToNext,
            skillPoints: this.skillPoints,
            skills: this.skills,
        };
    }

    fromJSON(data) {
        if (!data) return;
        this.classType = data.classType;
        this.level = data.level;
        this.xp = data.xp;
        this.xpToNext = data.xpToNext;
        this.skillPoints = data.skillPoints;
        this.skills = data.skills;
    }
}
