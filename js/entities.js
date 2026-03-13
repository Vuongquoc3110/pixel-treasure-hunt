// ============================================
// ENTITIES.JS - Game Entities
// Player, Enemies, Chests, Items on map
// ============================================

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.targetX = x;
        this.targetY = y;
        this.pixelX = x * TILE_SIZE;
        this.pixelY = y * TILE_SIZE;
        this.direction = 'down';
        this.animFrame = 0;
        this.animTimer = 0;
        this.moving = false;
        this.moveTimer = 0;
        this.moveCooldown = 8;
        this.health = 5;
        this.maxHealth = 5;
        this.inventory = new Inventory();
        this.score = 0;
        this.speedBoost = 0;
        this.speedTimer = 0;
        this.shieldTimer = 0;
        this.hurtTimer = 0;
        this.attackTimer = 0;
        this.attackDir = null;
        this.dead = false;
        this.skillSystem = new SkillSystem();
        this.attackDamage = 1;
        this.defense = 0;
    }

    applyClassStats() {
        if (!this.skillSystem.classType) return;
        const stats = CLASS_INFO[this.skillSystem.classType].baseStats;
        this.maxHealth = 5 + stats.health;
        this.health = this.maxHealth;
        this.attackDamage = 1 + stats.attack;
        this.defense = stats.defense;
        if (stats.speed > 0) {
            this.moveCooldown = Math.max(3, 8 - stats.speed);
        }
    }

    update(map, gameTime) {
        if (this.speedTimer > 0) {
            this.speedTimer--;
            if (this.speedTimer <= 0) this.speedBoost = 0;
        }
        if (this.shieldTimer > 0) this.shieldTimer--;
        if (this.hurtTimer > 0) this.hurtTimer--;
        if (this.attackTimer > 0) this.attackTimer--;
        if (this.moveTimer > 0) this.moveTimer--;

        // Update skill cooldowns
        this.skillSystem.updateCooldowns();

        const speed = 4 + (this.speedBoost > 0 ? 2 : 0);
        const targetPX = this.x * TILE_SIZE;
        const targetPY = this.y * TILE_SIZE;
        if (this.pixelX < targetPX) this.pixelX = Math.min(this.pixelX + speed, targetPX);
        else if (this.pixelX > targetPX) this.pixelX = Math.max(this.pixelX - speed, targetPX);
        if (this.pixelY < targetPY) this.pixelY = Math.min(this.pixelY + speed, targetPY);
        else if (this.pixelY > targetPY) this.pixelY = Math.max(this.pixelY - speed, targetPY);

        this.moving = (this.pixelX !== targetPX || this.pixelY !== targetPY);

        this.animTimer++;
        if (this.animTimer > 10) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 2;
        }

        if (map.isTrapActive(this.x, this.y, gameTime) && this.hurtTimer === 0 && this.shieldTimer === 0) {
            this.takeDamage(1);
        }
    }

    tryMove(dx, dy, map) {
        if (this.moveTimer > 0 || this.moving) return false;

        // Set direction regardless
        if (dx < 0) this.direction = 'left';
        else if (dx > 0) this.direction = 'right';
        else if (dy < 0) this.direction = 'up';
        else if (dy > 0) this.direction = 'down';

        const newX = this.x + dx;
        const newY = this.y + dy;

        if (map.isWalkable(newX, newY)) {
            this.x = newX;
            this.y = newY;
            this.moveTimer = this.moveCooldown - (this.speedBoost > 0 ? 3 : 0);
            return true;
        }
        return false;
    }

    tryUnlockDoor(map) {
        let dx = 0, dy = 0;
        switch (this.direction) {
            case 'up': dy = -1; break;
            case 'down': dy = 1; break;
            case 'left': dx = -1; break;
            case 'right': dx = 1; break;
        }
        const doorX = this.x + dx;
        const doorY = this.y + dy;

        if (map.getTile(doorX, doorY) === TILE.DOOR_LOCKED) {
            if (this.inventory.hasItem(ITEM_TYPES.KEY)) {
                this.inventory.removeItem(ITEM_TYPES.KEY);
                map.unlockDoor(doorX, doorY);
                return true;
            }
            return 'no_key';
        }
        return false;
    }

    attack() {
        if (this.attackTimer > 0) return;
        this.attackTimer = 15;
        this.attackDir = this.direction;
    }

    getAttackTarget() {
        if (this.attackTimer <= 0) return null;
        let dx = 0, dy = 0;
        switch (this.attackDir) {
            case 'up': dy = -1; break;
            case 'down': dy = 1; break;
            case 'left': dx = -1; break;
            case 'right': dx = 1; break;
        }
        return { x: this.x + dx, y: this.y + dy };
    }

    takeDamage(amount) {
        if (this.hurtTimer > 0 || this.shieldTimer > 0) return;
        this.health -= amount;
        this.hurtTimer = 60; // 1 second invincibility
        if (this.health <= 0) {
            this.health = 0;
            this.dead = true;
        }
    }

    getSpriteName() {
        return `player_${this.direction}`;
    }
}

class Enemy {
    constructor(type, x, y) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.pixelX = x * TILE_SIZE;
        this.pixelY = y * TILE_SIZE;
        this.startX = x;
        this.startY = y;
        this.direction = 'down';
        this.animFrame = 0;
        this.animTimer = 0;
        this.moveTimer = 0;
        this.alive = true;
        this.hurtTimer = 0;
        this.health = this.getMaxHealth();
        this.patrolDir = 1;
        this.patrolAxis = Math.random() > 0.5 ? 'x' : 'y';
        this.aggroRange = this.getAggroRange();
        this.damage = this.getDamage();
        this.moveSpeed = this.getMoveSpeed();
        this.slowTimer = 0;
    }

    getMaxHealth() {
        switch (this.type) {
            case ENTITY.SLIME: return 2;
            case ENTITY.SKELETON: return 3;
            case ENTITY.BAT: return 1;
            default: return 2;
        }
    }

    getAggroRange() {
        switch (this.type) {
            case ENTITY.SLIME: return 4;
            case ENTITY.SKELETON: return 5;
            case ENTITY.BAT: return 6;
            default: return 4;
        }
    }

    getDamage() {
        switch (this.type) {
            case ENTITY.SLIME: return 1;
            case ENTITY.SKELETON: return 1;
            case ENTITY.BAT: return 1;
            default: return 1;
        }
    }

    getMoveSpeed() {
        switch (this.type) {
            case ENTITY.SLIME: return 30;
            case ENTITY.SKELETON: return 20;
            case ENTITY.BAT: return 15;
            default: return 25;
        }
    }

    update(map, player, gameTime) {
        if (!this.alive) return;

        if (this.hurtTimer > 0) this.hurtTimer--;
        if (this.slowTimer > 0) this.slowTimer--;

        // Smooth pixel movement
        const targetPX = this.x * TILE_SIZE;
        const targetPY = this.y * TILE_SIZE;
        const speed = this.slowTimer > 0 ? 1 : 3;
        if (this.pixelX < targetPX) this.pixelX = Math.min(this.pixelX + speed, targetPX);
        else if (this.pixelX > targetPX) this.pixelX = Math.max(this.pixelX - speed, targetPX);
        if (this.pixelY < targetPY) this.pixelY = Math.min(this.pixelY + speed, targetPY);
        else if (this.pixelY > targetPY) this.pixelY = Math.max(this.pixelY - speed, targetPY);

        this.animTimer++;
        if (this.animTimer > 15) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 2;
        }

        // Movement - slower if slowed
        this.moveTimer++;
        const effectiveSpeed = this.slowTimer > 0 ? this.moveSpeed * 3 : this.moveSpeed;
        if (this.moveTimer < effectiveSpeed) return;
        this.moveTimer = 0;

        const distToPlayer = Math.abs(player.x - this.x) + Math.abs(player.y - this.y);

        if (distToPlayer <= this.aggroRange && !player.dead) {
            // Chase player
            this.chasePlayer(map, player);
        } else {
            // Patrol
            this.patrol(map);
        }

        // Collision with player
        if (this.x === player.x && this.y === player.y) {
            player.takeDamage(this.damage);
        }
    }

    chasePlayer(map, player) {
        const dx = Math.sign(player.x - this.x);
        const dy = Math.sign(player.y - this.y);

        // Try to move towards player
        if (Math.abs(player.x - this.x) > Math.abs(player.y - this.y)) {
            if (dx !== 0 && map.isWalkable(this.x + dx, this.y) && map.getTile(this.x + dx, this.y) !== TILE.TRAP) {
                this.x += dx;
            } else if (dy !== 0 && map.isWalkable(this.x, this.y + dy) && map.getTile(this.x, this.y + dy) !== TILE.TRAP) {
                this.y += dy;
            }
        } else {
            if (dy !== 0 && map.isWalkable(this.x, this.y + dy) && map.getTile(this.x, this.y + dy) !== TILE.TRAP) {
                this.y += dy;
            } else if (dx !== 0 && map.isWalkable(this.x + dx, this.y) && map.getTile(this.x + dx, this.y) !== TILE.TRAP) {
                this.x += dx;
            }
        }
    }

    patrol(map) {
        const range = 3;
        if (this.patrolAxis === 'x') {
            const newX = this.x + this.patrolDir;
            if (map.isWalkable(newX, this.y) && Math.abs(newX - this.startX) <= range) {
                this.x = newX;
            } else {
                this.patrolDir *= -1;
            }
        } else {
            const newY = this.y + this.patrolDir;
            if (map.isWalkable(this.x, newY) && Math.abs(newY - this.startY) <= range) {
                this.y = newY;
            } else {
                this.patrolDir *= -1;
            }
        }
    }

    takeDamage(amount) {
        if (this.hurtTimer > 0) return;
        this.health -= amount;
        this.hurtTimer = 30;
        if (this.health <= 0) {
            this.alive = false;
        }
    }

    getSpriteName() {
        switch (this.type) {
            case ENTITY.SLIME: return 'slime';
            case ENTITY.SKELETON: return 'skeleton';
            case ENTITY.BAT: return 'bat';
            default: return 'slime';
        }
    }
}

class Chest {
    constructor(x, y, contents) {
        this.x = x;
        this.y = y;
        this.contents = contents || ITEM_TYPES.COIN;
        this.opened = false;
    }

    open(player) {
        if (this.opened) return null;
        // Need key to open
        if (!player.inventory.hasItem(ITEM_TYPES.KEY)) return 'no_key';
        player.inventory.removeItem(ITEM_TYPES.KEY);
        this.opened = true;
        player.inventory.addItem(this.contents);
        return this.contents;
    }
}

class ItemPickup {
    constructor(type, x, y) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.collected = false;
        this.bobOffset = Math.random() * Math.PI * 2;
    }

    getItemType() {
        switch (this.type) {
            case ENTITY.KEY: return ITEM_TYPES.KEY;
            case ENTITY.COIN: return ITEM_TYPES.COIN;
            case ENTITY.POTION_HEALTH: return ITEM_TYPES.POTION_HEALTH;
            case ENTITY.POTION_SPEED: return ITEM_TYPES.POTION_SPEED;
            case ENTITY.POTION_SHIELD: return ITEM_TYPES.POTION_SHIELD;
            case ENTITY.GEM_RED: return ITEM_TYPES.GEM_RED;
            case ENTITY.GEM_BLUE: return ITEM_TYPES.GEM_BLUE;
            case ENTITY.GEM_GREEN: return ITEM_TYPES.GEM_GREEN;
            case ENTITY.GEM_PURPLE: return ITEM_TYPES.GEM_PURPLE;
            case ENTITY.MAP_FRAGMENT: return ITEM_TYPES.MAP_FRAGMENT;
            case ENTITY.TREASURE: return ITEM_TYPES.TREASURE;
            default: return ITEM_TYPES.COIN;
        }
    }

    getSpriteName() {
        switch (this.type) {
            case ENTITY.KEY: return 'key';
            case ENTITY.COIN: return 'coin';
            case ENTITY.POTION_HEALTH: return ['potion', 'health'];
            case ENTITY.POTION_SPEED: return ['potion', 'speed'];
            case ENTITY.POTION_SHIELD: return ['potion', 'shield'];
            case ENTITY.GEM_RED: return ['gem', 'red'];
            case ENTITY.GEM_BLUE: return ['gem', 'blue'];
            case ENTITY.GEM_GREEN: return ['gem', 'green'];
            case ENTITY.GEM_PURPLE: return ['gem', 'purple'];
            case ENTITY.MAP_FRAGMENT: return 'map_fragment';
            case ENTITY.TREASURE: return 'treasure';
            default: return 'coin';
        }
    }

    collect(player) {
        if (this.collected) return false;
        const itemType = this.getItemType();
        player.inventory.addItem(itemType);
        if (itemType === ITEM_TYPES.COIN) player.score += 10;
        this.collected = true;
        return true;
    }
}

class NPC {
    constructor(x, y, dialog) {
        this.x = x;
        this.y = y;
        this.dialog = dialog || 'Xin chào, người phiêu lưu!';
        this.talked = false;
    }
}
