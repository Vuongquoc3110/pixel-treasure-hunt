// ============================================
// GAME.JS - Main Game Loop & State
// Now with Main Menu, Customization, Level Select
// ============================================

const GAME_STATE = {
    TITLE: 'title',
    MAIN_MENU: 'main_menu',
    CUSTOMIZE: 'customize',
    CLASS_SELECT: 'class_select',
    LEVEL_SELECT: 'level_select',
    PLAYING: 'playing',
    GAME_OVER: 'game_over',
    VICTORY: 'victory',
    LEVEL_TRANSITION: 'level_transition',
    LEVEL_COMPLETE: 'level_complete',
    SKILL_TREE: 'skill_tree',
};

const Game = {
    state: GAME_STATE.TITLE,
    currentLevel: 0,
    gameTime: 0,
    map: null,
    player: null,
    enemies: [],
    items: [],
    chests: [],
    npcs: [],
    transitionProgress: 0,
    transitionDuration: 120,
    soundInitialized: false,

    // Menu state
    menuSelection: 0, // 0=Start, 1=Customize
    menuOptions: ['BẮT ĐẦU CHƠI', 'THAY ĐỔI NGOẠI HÌNH'],

    // Customize state
    customizeRow: 0, // 0=hair, 1=shirt, 2=skin
    customizePreviewFrame: 0,
    customizePreviewTimer: 0,
    customizePreviewDir: 0, // 0=down,1=left,2=up,3=right

    // Level select state
    levelSelection: 0,
    unlockedLevels: [true, false, false],

    // Class select
    classSelection: 0,
    selectedClass: null,

    // Skill tree
    skillTreeSelection: 0,

    // Active skill effects (visual)
    skillEffects: [],

    init() {
        Input.init();
        Renderer.init('gameCanvas');
        Sound.init();
        this.gameTime = 0;

        // Load progress from localStorage
        this.loadProgress();
    },

    saveProgress() {
        try {
            localStorage.setItem('pixelTreasureHunt', JSON.stringify({
                unlockedLevels: this.unlockedLevels,
                hair: PlayerCustomization.hairIndex,
                shirt: PlayerCustomization.shirtIndex,
                skin: PlayerCustomization.skinIndex,
            }));
        } catch (e) { }
    },

    loadProgress() {
        try {
            const data = JSON.parse(localStorage.getItem('pixelTreasureHunt'));
            if (data) {
                this.unlockedLevels = data.unlockedLevels || [true, false, false];
                PlayerCustomization.hairIndex = data.hair || 0;
                PlayerCustomization.shirtIndex = data.shirt || 0;
                PlayerCustomization.skinIndex = data.skin || 0;
            }
        } catch (e) { }
    },

    startLevel(levelIndex) {
        this.state = GAME_STATE.PLAYING;
        this.currentLevel = levelIndex;
        this.loadLevel(levelIndex);
        this.skillEffects = [];
        if (!this.soundInitialized) {
            Sound.resume();
            this.soundInitialized = true;
        }
    },

    loadLevel(levelIndex) {
        this.currentLevel = levelIndex;
        this.map = new GameMap(levelIndex);
        this.enemies = [];
        this.items = [];
        this.chests = [];
        this.npcs = [];

        const levelData = LEVEL_MAPS[levelIndex];

        levelData.entities.forEach(e => {
            switch (e.type) {
                case ENTITY.PLAYER_START:
                    this.player = new Player(e.x, e.y);
                    if (this.selectedClass) {
                        this.player.skillSystem.selectClass(this.selectedClass);
                        this.player.applyClassStats();
                    }
                    break;
                case ENTITY.SKELETON:
                case ENTITY.SLIME:
                case ENTITY.BAT:
                    this.enemies.push(new Enemy(e.type, e.x, e.y));
                    break;
                case ENTITY.CHEST:
                    this.chests.push(new Chest(e.x, e.y, e.contents));
                    break;
                case ENTITY.NPC:
                    this.npcs.push(new NPC(e.x, e.y, e.dialog));
                    break;
                case ENTITY.KEY:
                case ENTITY.COIN:
                case ENTITY.POTION_HEALTH:
                case ENTITY.POTION_SPEED:
                case ENTITY.POTION_SHIELD:
                case ENTITY.GEM_RED:
                case ENTITY.GEM_BLUE:
                case ENTITY.GEM_GREEN:
                case ENTITY.GEM_PURPLE:
                case ENTITY.MAP_FRAGMENT:
                case ENTITY.TREASURE:
                    this.items.push(new ItemPickup(e.type, e.x, e.y));
                    break;
            }
        });

        // Camera snap to player
        if (this.player) {
            Renderer.cameraX = this.player.pixelX - Renderer.width / 2;
            Renderer.cameraY = this.player.pixelY - Renderer.height / 2;
        }
    },

    nextLevel() {
        if (this.currentLevel < LEVEL_MAPS.length - 1) {
            // Unlock next level
            this.unlockedLevels[this.currentLevel + 1] = true;
            this.saveProgress();
            this.state = GAME_STATE.LEVEL_TRANSITION;
            this.transitionProgress = 0;
            Sound.play('stairs');
        }
    },

    completeLevel() {
        // Called when the last level treasure is found
        this.unlockedLevels[this.currentLevel] = true;
        if (this.currentLevel + 1 < LEVEL_MAPS.length) {
            this.unlockedLevels[this.currentLevel + 1] = true;
        }
        this.saveProgress();
    },

    update() {
        this.gameTime++;
        Input.update();

        if (this.gameTime % 10 === 0) {
            SpriteCache.clearAnimated();
        }

        switch (this.state) {
            case GAME_STATE.TITLE: this.updateTitle(); break;
            case GAME_STATE.MAIN_MENU: this.updateMainMenu(); break;
            case GAME_STATE.CUSTOMIZE: this.updateCustomize(); break;
            case GAME_STATE.CLASS_SELECT: this.updateClassSelect(); break;
            case GAME_STATE.LEVEL_SELECT: this.updateLevelSelect(); break;
            case GAME_STATE.PLAYING: this.updatePlaying(); break;
            case GAME_STATE.GAME_OVER: this.updateGameOver(); break;
            case GAME_STATE.VICTORY: this.updateVictory(); break;
            case GAME_STATE.LEVEL_TRANSITION: this.updateTransition(); break;
            case GAME_STATE.LEVEL_COMPLETE: this.updateLevelComplete(); break;
            case GAME_STATE.SKILL_TREE: this.updateSkillTree(); break;
        }
    },

    updateTitle() {
        if (Input.enter || Input.action || Input.mouseClicked) {
            this.state = GAME_STATE.MAIN_MENU;
            this.menuSelection = 0;
            Sound.play('pickup');
        }
    },

    updateMainMenu() {
        const w = Renderer.width;
        const h = Renderer.height;

        if (Input.isJustPressed('ArrowDown') || Input.isJustPressed('KeyS')) {
            this.menuSelection = (this.menuSelection + 1) % this.menuOptions.length;
            Sound.play('dialog');
        }
        if (Input.isJustPressed('ArrowUp') || Input.isJustPressed('KeyW')) {
            this.menuSelection = (this.menuSelection - 1 + this.menuOptions.length) % this.menuOptions.length;
            Sound.play('dialog');
        }

        // Mouse: hover over buttons to select, click to confirm
        const menuY = 250;
        const btnW = 350, btnH = 42;
        const btnX = w / 2 - btnW / 2;
        for (let i = 0; i < this.menuOptions.length; i++) {
            const y = menuY + i * 60;
            if (Input.isMouseInRect(btnX, y - btnH / 2, btnW, btnH)) {
                if (this.menuSelection !== i) {
                    this.menuSelection = i;
                }
                if (Input.mouseClicked) {
                    Input.mouseClicked = false;
                    this._activateMenuOption(this.menuSelection);
                    return;
                }
            }
        }

        if (Input.enter || Input.action) {
            this._activateMenuOption(this.menuSelection);
        }
        if (Input.escape) {
            this.state = GAME_STATE.TITLE;
        }
    },

    _activateMenuOption(sel) {
        Sound.play('pickup');
        if (sel === 0) {
            if (!this.selectedClass) {
                this.state = GAME_STATE.CLASS_SELECT;
                this.classSelection = 0;
            } else {
                this.state = GAME_STATE.LEVEL_SELECT;
                this.levelSelection = 0;
            }
        } else if (sel === 1) {
            this.state = GAME_STATE.CUSTOMIZE;
            this.customizeRow = 0;
        }
    },

    updateClassSelect() {
        const w = Renderer.width;
        const h = Renderer.height;
        const classes = Object.values(CLASS_TYPES);
        const cardW = 220, cardH = 380;
        const totalW = classes.length * cardW + (classes.length - 1) * 20;
        const startX = (w - totalW) / 2;

        if (Input.isJustPressed('ArrowRight') || Input.isJustPressed('KeyD')) {
            this.classSelection = (this.classSelection + 1) % classes.length;
            Sound.play('dialog');
        }
        if (Input.isJustPressed('ArrowLeft') || Input.isJustPressed('KeyA')) {
            this.classSelection = (this.classSelection - 1 + classes.length) % classes.length;
            Sound.play('dialog');
        }

        // Mouse: click class cards
        if (Input.mouseClicked) {
            for (let i = 0; i < classes.length; i++) {
                const cardX = startX + i * (cardW + 20);
                const cardY = (h - cardH) / 2;
                if (Input.isMouseInRect(cardX, cardY - 10, cardW, cardH + 10)) {
                    if (i === this.classSelection) {
                        // Double-click = confirm
                        this.selectedClass = classes[i];
                        Sound.play('chest');
                        this.state = GAME_STATE.LEVEL_SELECT;
                        this.levelSelection = 0;
                    } else {
                        this.classSelection = i;
                        Sound.play('dialog');
                    }
                    Input.mouseClicked = false;
                    return;
                }
            }
        }

        if (Input.enter || Input.action) {
            this.selectedClass = classes[this.classSelection];
            Sound.play('chest');
            this.state = GAME_STATE.LEVEL_SELECT;
            this.levelSelection = 0;
        }
        if (Input.escape) {
            this.state = GAME_STATE.MAIN_MENU;
            Sound.play('dialog');
        }
    },

    updateCustomize() {
        // Navigate rows
        if (Input.isJustPressed('ArrowDown') || Input.isJustPressed('KeyS')) {
            this.customizeRow = (this.customizeRow + 1) % 3;
            Sound.play('dialog');
        }
        if (Input.isJustPressed('ArrowUp') || Input.isJustPressed('KeyW')) {
            this.customizeRow = (this.customizeRow - 1 + 3) % 3;
            Sound.play('dialog');
        }
        // Change value
        if (Input.isJustPressed('ArrowRight') || Input.isJustPressed('KeyD')) {
            Sound.play('pickup');
            if (this.customizeRow === 0) PlayerCustomization.nextHair();
            else if (this.customizeRow === 1) PlayerCustomization.nextShirt();
            else PlayerCustomization.nextSkin();
        }
        if (Input.isJustPressed('ArrowLeft') || Input.isJustPressed('KeyA')) {
            Sound.play('pickup');
            if (this.customizeRow === 0) PlayerCustomization.prevHair();
            else if (this.customizeRow === 1) PlayerCustomization.prevShirt();
            else PlayerCustomization.prevSkin();
        }

        // Preview animation
        this.customizePreviewTimer++;
        if (this.customizePreviewTimer > 30) {
            this.customizePreviewTimer = 0;
            this.customizePreviewFrame = (this.customizePreviewFrame + 1) % 2;
            this.customizePreviewDir = (this.customizePreviewDir + 1) % 4;
        }

        // Back
        if (Input.escape || Input.enter) {
            this.saveProgress();
            this.state = GAME_STATE.MAIN_MENU;
            Sound.play('dialog');
        }
    },

    updateLevelSelect() {
        const w = Renderer.width;
        const h = Renderer.height;
        const cardW = 220, cardH = 320;
        const totalWidth = LEVEL_MAPS.length * cardW + (LEVEL_MAPS.length - 1) * 20;
        const startX = (w - totalWidth) / 2;

        if (Input.isJustPressed('ArrowRight') || Input.isJustPressed('KeyD')) {
            if (this.levelSelection < LEVEL_MAPS.length - 1) {
                this.levelSelection++;
                Sound.play('dialog');
            }
        }
        if (Input.isJustPressed('ArrowLeft') || Input.isJustPressed('KeyA')) {
            if (this.levelSelection > 0) {
                this.levelSelection--;
                Sound.play('dialog');
            }
        }

        // Mouse: click level cards
        if (Input.mouseClicked) {
            for (let i = 0; i < LEVEL_MAPS.length; i++) {
                const cardX = startX + i * (cardW + 20);
                const cardY = (h - cardH) / 2;
                if (Input.isMouseInRect(cardX, cardY - 10, cardW, cardH + 10)) {
                    if (i === this.levelSelection && this.unlockedLevels[i]) {
                        Sound.play('chest');
                        this.startLevel(i);
                        UI.showDialog(LEVEL_MAPS[i].description, 240);
                    } else if (i !== this.levelSelection) {
                        this.levelSelection = i;
                        Sound.play('dialog');
                    } else {
                        Sound.play('no_key');
                    }
                    Input.mouseClicked = false;
                    return;
                }
            }
        }

        if (Input.enter || Input.action) {
            if (this.unlockedLevels[this.levelSelection]) {
                Sound.play('chest');
                this.startLevel(this.levelSelection);
                UI.showDialog(LEVEL_MAPS[this.levelSelection].description, 240);
            } else {
                Sound.play('no_key');
            }
        }
        if (Input.escape) {
            this.state = GAME_STATE.MAIN_MENU;
            Sound.play('dialog');
        }
    },

    updatePlaying() {
        const player = this.player;
        if (!player) return;

        // Inventory toggle
        if (Input.inventory) {
            UI.showInventory = !UI.showInventory;
        }

        // Skill tree toggle
        if (Input.skillTree) {
            this.state = GAME_STATE.SKILL_TREE;
            this.skillTreeSelection = 0;
            return;
        }

        // ESC → back to level select
        if (Input.escape && !UI.showInventory && !UI.dialog) {
            this.state = GAME_STATE.LEVEL_SELECT;
            Sound.play('dialog');
            return;
        }

        if (UI.showInventory) {
            if (Input.escape) {
                UI.showInventory = false;
                return;
            }
            if (Input.isJustPressed('ArrowRight') || Input.isJustPressed('KeyD')) {
                UI.selectedSlot = Math.min(UI.selectedSlot + 1, player.inventory.slots.length - 1);
            }
            if (Input.isJustPressed('ArrowLeft') || Input.isJustPressed('KeyA')) {
                UI.selectedSlot = Math.max(0, UI.selectedSlot - 1);
            }
            if (Input.isJustPressed('ArrowDown') || Input.isJustPressed('KeyS')) {
                UI.selectedSlot = Math.min(UI.selectedSlot + 5, player.inventory.slots.length - 1);
            }
            if (Input.isJustPressed('ArrowUp') || Input.isJustPressed('KeyW')) {
                UI.selectedSlot = Math.max(0, UI.selectedSlot - 5);
            }
            if (Input.action && player.inventory.slots[UI.selectedSlot]) {
                const slot = player.inventory.slots[UI.selectedSlot];
                if (player.inventory.useItem(slot.type, player)) {
                    Sound.play('pickup');
                    UI.showNotification('Đã sử dụng ' + ITEM_INFO[slot.type].name);
                }
            }
            UI.update();
            return;
        }

        // Dismiss dialog (key or click)
        if (UI.dialog && (Input.action || Input.mouseClicked)) {
            UI.dialogTimer = 0;
            UI.dialog = null;
            Input.mouseClicked = false;
        }

        // Player movement
        if (!UI.dialog) {
            // Mouse click-to-move
            if (Input.mouseClicked && !UI.showInventory) {
                const tile = Input.getMouseTile(Renderer.cameraX, Renderer.cameraY);
                const dx = tile.x - player.x;
                const dy = tile.y - player.y;

                // Check if clicking on skill bar (bottom area)
                const w = Renderer.width, h = Renderer.height;
                const barW = 180, barH = 45;
                const barX = w / 2 - barW / 2;
                const barY = h - barH - 55;
                if (Input.isMouseInRect(barX - 5, barY - 5, barW + 10, barH + 10)) {
                    // Skill bar click
                    const ss = player.skillSystem;
                    if (ss.classType) {
                        const slotSize = 40, gap = 15;
                        for (let i = 0; i < 3; i++) {
                            const sx = barX + i * (slotSize + gap) + 10;
                            if (Input.isMouseInRect(sx, barY, slotSize, slotSize)) {
                                if (ss.canUseSkill(i)) {
                                    const result = ss.useSkill(i, player, this.enemies, this.map);
                                    if (result) {
                                        Sound.play('attack');
                                        result.effects.forEach(eff => {
                                            this.skillEffects.push({ ...eff, startLife: eff.life });
                                        });
                                        result.hits.forEach(e => {
                                            if (!e.alive) {
                                                const xp = e.type === ENTITY.BAT ? 20 : (e.type === ENTITY.SKELETON ? 40 : 30);
                                                const leveled = player.skillSystem.addXP(xp);
                                                player.score += 50;
                                                Sound.play('enemy_die');
                                                UI.showNotification(`+${xp} XP`);
                                                if (leveled) {
                                                    Sound.play('treasure');
                                                    UI.showNotification('⬆️ LEVEL UP!');
                                                }
                                            }
                                        });
                                    }
                                }
                                break;
                            }
                        }
                    }
                    Input.mouseClicked = false;
                } else if (Math.abs(dx) > 0 || Math.abs(dy) > 0) {
                    // Click-to-move: move one step toward clicked tile
                    if (Math.abs(dx) >= Math.abs(dy)) {
                        player.tryMove(Math.sign(dx), 0, this.map);
                    } else {
                        player.tryMove(0, Math.sign(dy), this.map);
                    }
                    Input.mouseClicked = false;
                }
            }

            // Right-click to attack
            if (Input.consumeRightClick()) {
                player.attack();
                Sound.play('attack');
            }

            if (Input.up) player.tryMove(0, -1, this.map);
            else if (Input.down) player.tryMove(0, 1, this.map);
            else if (Input.left) player.tryMove(-1, 0, this.map);
            else if (Input.right) player.tryMove(1, 0, this.map);

            if (Input.attack) {
                player.attack();
                Sound.play('attack');
            }

            // Skill usage
            for (let si = 0; si < 3; si++) {
                const skillPressed = si === 0 ? Input.skill1 : (si === 1 ? Input.skill2 : Input.skill3);
                if (skillPressed && player.skillSystem.canUseSkill(si)) {
                    const result = player.skillSystem.useSkill(si, player, this.enemies, this.map);
                    if (result) {
                        Sound.play('attack');
                        // Add visual effects
                        result.effects.forEach(eff => {
                            this.skillEffects.push({ ...eff, startLife: eff.life });
                        });
                        // Handle killed enemies giving XP
                        result.hits.forEach(e => {
                            if (!e.alive) {
                                const xp = e.type === ENTITY.BAT ? 20 : (e.type === ENTITY.SKELETON ? 40 : 30);
                                const leveled = player.skillSystem.addXP(xp);
                                player.score += 50;
                                Sound.play('enemy_die');
                                UI.showNotification(`+${xp} XP`);
                                if (leveled) {
                                    Sound.play('treasure');
                                    UI.showNotification('⬆️ LEVEL UP! Điểm kỹ năng +1');
                                }
                                UI.addParticle(e.pixelX + TILE_SIZE / 2, e.pixelY + TILE_SIZE / 2, '#FFD700', 12);
                            } else {
                                Sound.play('enemy_hit');
                                UI.addParticle(e.pixelX + TILE_SIZE / 2, e.pixelY + TILE_SIZE / 2, '#FF4444', 8);
                            }
                        });
                    }
                }
            }

            if (Input.action) {
                this.handleInteraction();
            }
        }

        // Update player
        const prevHealth = player.health;
        player.update(this.map, this.gameTime);
        if (player.health < prevHealth) {
            Sound.play('hurt');
            UI.shakeScreen(8);
        }

        // Check player attack hitting enemies
        const attackTarget = player.getAttackTarget();
        if (attackTarget) {
            this.enemies.forEach(enemy => {
                if (enemy.alive && enemy.x === attackTarget.x && enemy.y === attackTarget.y) {
                    enemy.takeDamage(player.attackDamage);
                    UI.addParticle(enemy.pixelX + TILE_SIZE / 2, enemy.pixelY + TILE_SIZE / 2, '#FF4444', 8);
                    if (!enemy.alive) {
                        const xp = enemy.type === ENTITY.BAT ? 20 : (enemy.type === ENTITY.SKELETON ? 40 : 30);
                        const leveled = player.skillSystem.addXP(xp);
                        Sound.play('enemy_die');
                        player.score += 50;
                        UI.showNotification(`+${xp} XP`);
                        if (leveled) {
                            Sound.play('treasure');
                            UI.showNotification('⬆️ LEVEL UP! Điểm kỹ năng +1');
                        }
                        UI.addParticle(enemy.pixelX + TILE_SIZE / 2, enemy.pixelY + TILE_SIZE / 2, '#FFD700', 12);
                    } else {
                        Sound.play('enemy_hit');
                    }
                }
            });
        }

        // Update enemies
        this.enemies.forEach(e => e.update(this.map, player, this.gameTime));

        // Handle enemy-player collision
        this.enemies.forEach(e => {
            if (e.alive && e.x === player.x && e.y === player.y) {
                player.takeDamage(e.damage);
            }
        });

        // Auto-pickup items
        this.items.forEach(item => {
            if (!item.collected && item.x === player.x && item.y === player.y) {
                if (item.collect(player)) {
                    if (item.type === ENTITY.TREASURE) {
                        Sound.play('treasure');
                        player.score += 10000;
                        this.completeLevel();
                        this.state = GAME_STATE.VICTORY;
                        return;
                    } else if (item.type === ENTITY.COIN) {
                        Sound.play('coin');
                        UI.showNotification('+10 💰');
                    } else if (item.type === ENTITY.KEY) {
                        Sound.play('key');
                        UI.showNotification('Nhận được Chìa Khóa! 🔑');
                    } else if (item.type === ENTITY.MAP_FRAGMENT) {
                        Sound.play('key');
                        UI.showNotification('Tìm được Mảnh Bản Đồ! 🗺️');
                    } else {
                        Sound.play('pickup');
                        const info = ITEM_INFO[item.getItemType()];
                        UI.showNotification('Nhận được ' + info.name);
                    }
                    UI.addParticle(item.x * TILE_SIZE + TILE_SIZE / 2, item.y * TILE_SIZE + TILE_SIZE / 2, '#FFD700', 6);
                }
            }
        });

        // Check stairs
        if (this.map.getTile(player.x, player.y) === TILE.STAIRS) {
            this.nextLevel();
        }

        // Game over
        if (player.dead) {
            this.state = GAME_STATE.GAME_OVER;
            Sound.play('gameover');
        }

        Renderer.updateCamera(player.pixelX, player.pixelY, this.map.width, this.map.height);

        // Update skill effects
        this.skillEffects = this.skillEffects.filter(e => {
            if (e.delay && e.delay > 0) { e.delay--; return true; }
            e.life--;
            return e.life > 0;
        });

        UI.update();
    },

    updateSkillTree() {
        if (Input.escape || Input.skillTree) {
            this.state = GAME_STATE.PLAYING;
            Sound.play('dialog');
            return;
        }
        if (Input.isJustPressed('ArrowRight') || Input.isJustPressed('KeyD')) {
            this.skillTreeSelection = Math.min(2, this.skillTreeSelection + 1);
            Sound.play('dialog');
        }
        if (Input.isJustPressed('ArrowLeft') || Input.isJustPressed('KeyA')) {
            this.skillTreeSelection = Math.max(0, this.skillTreeSelection - 1);
            Sound.play('dialog');
        }

        // Mouse: click skill cards
        if (Input.mouseClicked && this.player) {
            const w = Renderer.width;
            const cardW = 250, cardH = 300;
            const totalW = 3 * cardW + 2 * 15;
            const startX = (w - totalW) / 2;
            for (let i = 0; i < 3; i++) {
                const cardX = startX + i * (cardW + 15);
                if (Input.isMouseInRect(cardX, 85, cardW, cardH)) {
                    if (i === this.skillTreeSelection) {
                        // Click selected card = upgrade
                        if (this.player.skillSystem.upgradeSkill(i)) {
                            Sound.play('chest');
                            UI.showNotification('⬆️ Kỹ năng nâng cấp!');
                        } else {
                            Sound.play('no_key');
                        }
                    } else {
                        this.skillTreeSelection = i;
                        Sound.play('dialog');
                    }
                    Input.mouseClicked = false;
                    return;
                }
            }
        }

        if (Input.enter || Input.action) {
            if (this.player && this.player.skillSystem.upgradeSkill(this.skillTreeSelection)) {
                Sound.play('chest');
                UI.showNotification('⬆️ Kỹ năng nâng cấp!');
            } else {
                Sound.play('no_key');
            }
        }
    },

    handleInteraction() {
        const player = this.player;
        let dx = 0, dy = 0;
        switch (player.direction) {
            case 'up': dy = -1; break;
            case 'down': dy = 1; break;
            case 'left': dx = -1; break;
            case 'right': dx = 1; break;
        }
        const targetX = player.x + dx;
        const targetY = player.y + dy;

        const doorResult = player.tryUnlockDoor(this.map);
        if (doorResult === true) {
            Sound.play('door');
            UI.showNotification('Cửa đã mở! 🚪');
            return;
        } else if (doorResult === 'no_key') {
            Sound.play('no_key');
            UI.showNotification('Cần chìa khóa để mở! 🔒');
            return;
        }

        for (const chest of this.chests) {
            if (chest.x === targetX && chest.y === targetY && !chest.opened) {
                const result = chest.open(player);
                if (result === 'no_key') {
                    Sound.play('no_key');
                    UI.showNotification('Cần chìa khóa để mở rương! 🔒');
                } else if (result) {
                    Sound.play('chest');
                    const info = ITEM_INFO[result];
                    UI.showNotification('Tìm thấy ' + info.name + '! ✨');
                    UI.addParticle(chest.x * TILE_SIZE + TILE_SIZE / 2, chest.y * TILE_SIZE + TILE_SIZE / 2, '#FFD700', 15);
                    player.score += info.value;
                }
                return;
            }
        }

        for (const npc of this.npcs) {
            if (npc.x === targetX && npc.y === targetY) {
                Sound.play('dialog');
                UI.showDialog(npc.dialog, 300);
                npc.talked = true;
                return;
            }
            if (Math.abs(npc.x - player.x) <= 1 && Math.abs(npc.y - player.y) <= 1) {
                Sound.play('dialog');
                UI.showDialog(npc.dialog, 300);
                npc.talked = true;
                return;
            }
        }
    },

    updateGameOver() {
        if (Input.enter || Input.mouseClicked) {
            this.state = GAME_STATE.LEVEL_SELECT;
        }
    },

    updateVictory() {
        if (Input.enter || Input.mouseClicked) {
            this.state = GAME_STATE.LEVEL_SELECT;
        }
    },

    updateLevelComplete() {
        if (Input.enter || Input.mouseClicked) {
            this.state = GAME_STATE.LEVEL_SELECT;
        }
    },

    updateTransition() {
        this.transitionProgress += 1 / this.transitionDuration;
        if (this.transitionProgress >= 0.5 && this.transitionProgress < 0.52) {
            this.loadLevel(this.currentLevel + 1);
        }
        if (this.transitionProgress >= 1) {
            this.state = GAME_STATE.PLAYING;
            UI.showDialog(this.map.description, 240);
        }
    },

    render() {
        Renderer.clear();

        switch (this.state) {
            case GAME_STATE.TITLE:
                UI.drawTitleScreen(Renderer.ctx, Renderer.width, Renderer.height, this.gameTime);
                break;
            case GAME_STATE.MAIN_MENU:
                UI.drawMainMenu(Renderer.ctx, Renderer.width, Renderer.height, this.gameTime, this.menuSelection, this.menuOptions);
                break;
            case GAME_STATE.CUSTOMIZE:
                UI.drawCustomizeScreen(Renderer.ctx, Renderer.width, Renderer.height, this.gameTime, this.customizeRow, this.customizePreviewFrame, this.customizePreviewDir);
                break;
            case GAME_STATE.CLASS_SELECT:
                UI.drawClassSelect(Renderer.ctx, Renderer.width, Renderer.height, this.gameTime, this.classSelection);
                break;
            case GAME_STATE.LEVEL_SELECT:
                UI.drawLevelSelect(Renderer.ctx, Renderer.width, Renderer.height, this.gameTime, this.levelSelection, this.unlockedLevels);
                break;
            case GAME_STATE.PLAYING:
                this.renderGameplay();
                break;
            case GAME_STATE.GAME_OVER:
                this.renderGameplay();
                UI.drawGameOver(Renderer.ctx, Renderer.width, Renderer.height, this.player, this.gameTime);
                break;
            case GAME_STATE.VICTORY:
                this.renderGameplay();
                UI.drawVictory(Renderer.ctx, Renderer.width, Renderer.height, this.player, this.gameTime);
                break;
            case GAME_STATE.LEVEL_TRANSITION:
                if (this.transitionProgress < 0.5) {
                    this.renderGameplay();
                }
                UI.drawLevelTransition(
                    Renderer.ctx, Renderer.width, Renderer.height,
                    LEVEL_MAPS[this.currentLevel + (this.transitionProgress >= 0.5 ? 0 : 1)]?.name || this.map.name,
                    LEVEL_MAPS[this.currentLevel + (this.transitionProgress >= 0.5 ? 0 : 1)]?.description || this.map.description,
                    this.transitionProgress
                );
                break;
            case GAME_STATE.SKILL_TREE:
                this.renderGameplay();
                UI.drawSkillTree(Renderer.ctx, Renderer.width, Renderer.height, this.player, this.skillTreeSelection, this.gameTime);
                break;
        }
    },

    renderGameplay() {
        if (!this.map || !this.player) return;

        Renderer.drawMap(this.map, this.gameTime);
        this.chests.forEach(c => Renderer.drawChest(c));
        this.items.forEach(item => Renderer.drawItemPickup(item, this.gameTime));
        this.npcs.forEach(npc => Renderer.drawNPC(npc, this.gameTime));
        this.enemies.forEach(e => {
            if (e.alive) Renderer.drawEntity(e, e.getSpriteName(), e.animFrame);
        });
        Renderer.drawPlayer(this.player);
        UI.drawParticles(Renderer.ctx, Renderer.cameraX, Renderer.cameraY);
        Renderer.drawFogOfWar(this.map, this.player);
        this.drawInteractionHints();
        UI.drawHUD(Renderer.ctx, this.player, this.map.name, Renderer.width);
        UI.drawMinimap(Renderer.ctx, this.map, this.player, this.enemies, Renderer.width);
        UI.drawDialog(Renderer.ctx, Renderer.width, Renderer.height);
        UI.drawNotification(Renderer.ctx, Renderer.width);
        UI.drawInventoryPanel(Renderer.ctx, this.player, Renderer.width, Renderer.height);

        // Draw skill bar
        UI.drawSkillBar(Renderer.ctx, this.player, Renderer.width, Renderer.height, this.gameTime);

        // Draw skill effects
        this.skillEffects.forEach(e => {
            if (e.delay && e.delay > 0) return;
            const alpha = e.life / e.startLife;
            const sx = e.x - Renderer.cameraX;
            const sy = e.y - Renderer.cameraY;
            Renderer.ctx.globalAlpha = alpha;
            Renderer.ctx.fillStyle = e.color;
            if (e.type === 'projectile') {
                Renderer.ctx.beginPath();
                Renderer.ctx.arc(sx, sy, e.size * alpha, 0, Math.PI * 2);
                Renderer.ctx.fill();
            } else if (e.type === 'aoe' || e.type === 'rain') {
                Renderer.ctx.fillRect(sx - e.size / 2, sy - e.size / 2, e.size, e.size);
            } else if (e.type === 'slash') {
                Renderer.ctx.fillRect(sx - e.size / 2, sy - 2, e.size * alpha, 4);
                Renderer.ctx.fillRect(sx - 2, sy - e.size / 2, 4, e.size * alpha);
            } else if (e.type === 'heal' || e.type === 'buff') {
                Renderer.ctx.beginPath();
                Renderer.ctx.arc(sx, sy, e.size * (1 - alpha) + 5, 0, Math.PI * 2);
                Renderer.ctx.stroke();
            } else if (e.type === 'trail') {
                Renderer.ctx.globalAlpha = alpha * 0.5;
                Renderer.ctx.fillRect(sx - e.size / 2, sy - e.size / 2, e.size, e.size);
            }
            Renderer.ctx.globalAlpha = 1;
        });

        // Draw XP bar
        if (this.player && this.player.skillSystem.classType) {
            UI.drawXPBar(Renderer.ctx, this.player, Renderer.width, Renderer.height);
        }
    },

    drawInteractionHints() {
        const player = this.player;
        let dx = 0, dy = 0;
        switch (player.direction) {
            case 'up': dy = -1; break;
            case 'down': dy = 1; break;
            case 'left': dx = -1; break;
            case 'right': dx = 1; break;
        }
        const targetX = player.x + dx;
        const targetY = player.y + dy;

        if (this.map.getTile(targetX, targetY) === TILE.DOOR_LOCKED) {
            Renderer.drawInteractionHint(targetX, targetY, '[E] Mở cửa', this.gameTime);
        }

        this.chests.forEach(c => {
            if (c.x === targetX && c.y === targetY && !c.opened) {
                Renderer.drawInteractionHint(c.x, c.y, '[E] Mở rương', this.gameTime);
            }
        });

        this.npcs.forEach(npc => {
            if ((npc.x === targetX && npc.y === targetY) ||
                (Math.abs(npc.x - player.x) <= 1 && Math.abs(npc.y - player.y) <= 1)) {
                Renderer.drawInteractionHint(npc.x, npc.y, '[E] Nói chuyện', this.gameTime);
            }
        });
    },
};

// ============================================
// GAME LOOP
// ============================================
function gameLoop() {
    Game.update();
    Game.render();
    requestAnimationFrame(gameLoop);
}

window.addEventListener('load', () => {
    Game.init();
    gameLoop();
});

window.addEventListener('click', () => {
    Sound.resume();
}, { once: true });
