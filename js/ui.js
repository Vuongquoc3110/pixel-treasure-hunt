// ============================================
// UI.JS - HUD, Inventory Panel, Dialogs
// ============================================

const UI = {
    dialog: null,
    dialogTimer: 0,
    notification: null,
    notificationTimer: 0,
    showInventory: false,
    selectedSlot: 0,
    particles: [],
    screenShake: 0,

    showDialog(text, duration = 240) {
        this.dialog = text;
        this.dialogTimer = duration;
    },

    showNotification(text, duration = 120) {
        this.notification = text;
        this.notificationTimer = duration;
    },

    addParticle(x, y, color, count = 5) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4 - 2,
                life: 30 + Math.random() * 20,
                color,
                size: 2 + Math.random() * 3,
            });
        }
    },

    shakeScreen(amount = 5) {
        this.screenShake = amount;
    },

    update() {
        if (this.dialogTimer > 0) this.dialogTimer--;
        if (this.dialogTimer <= 0) this.dialog = null;

        if (this.notificationTimer > 0) this.notificationTimer--;
        if (this.notificationTimer <= 0) this.notification = null;

        if (this.screenShake > 0) this.screenShake *= 0.9;
        if (this.screenShake < 0.1) this.screenShake = 0;

        // Update particles
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.15;
            p.life--;
            p.size *= 0.97;
            return p.life > 0;
        });
    },

    drawHUD(ctx, player, levelName, canvasWidth) {
        // Background bar
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvasWidth, 44);

        // Hearts
        for (let i = 0; i < player.maxHealth; i++) {
            const sprite = SpriteCache.get(i < player.health ? 'heart_full' : 'heart_empty');
            ctx.drawImage(sprite, 10 + i * 20, 6, 16, 16);
        }

        // Key count
        const keySprite = SpriteCache.get('key');
        ctx.drawImage(keySprite, 10 + player.maxHealth * 20 + 10, -2, 28, 28);
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 14px "Press Start 2P", monospace';
        ctx.fillText('x' + player.inventory.getCount(ITEM_TYPES.KEY), 10 + player.maxHealth * 20 + 40, 19);

        // Coin count
        ctx.fillStyle = '#FFD700';
        ctx.fillText('💰 ' + player.score, 10 + player.maxHealth * 20 + 80, 19);

        // Level name
        ctx.fillStyle = '#aaa';
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(levelName, canvasWidth - 10, 18);
        ctx.textAlign = 'left';

        // Map fragments
        const mapCount = player.inventory.getCount(ITEM_TYPES.MAP_FRAGMENT);
        ctx.fillStyle = '#DEB887';
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillText('🗺️ ' + mapCount + '/3', canvasWidth - 10, 36);
        ctx.textAlign = 'left';

        // Shield/Speed indicators
        let statusX = 10;
        const statusY = 32;
        ctx.font = '8px "Press Start 2P", monospace';
        if (player.shieldTimer > 0) {
            ctx.fillStyle = '#4444FF';
            ctx.fillText('🛡️ SHIELD', statusX, statusY);
            statusX += 90;
        }
        if (player.speedTimer > 0) {
            ctx.fillStyle = '#44FF44';
            ctx.fillText('⚡ SPEED', statusX, statusY);
        }
    },

    drawDialog(ctx, canvasWidth, canvasHeight) {
        if (!this.dialog) return;

        const padding = 20;
        const boxHeight = 80;
        const boxY = canvasHeight - boxHeight - 20;
        const boxX = 20;
        const boxWidth = canvasWidth - 40;

        // Dialog box
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxWidth, boxHeight, 8);
        ctx.fill();
        ctx.stroke();

        // Text
        ctx.fillStyle = '#fff';
        ctx.font = '11px "Press Start 2P", monospace';

        // Word wrap
        const maxWidth = boxWidth - padding * 2;
        const words = this.dialog.split(' ');
        let line = '';
        let lineY = boxY + padding + 5;

        for (const word of words) {
            const testLine = line + word + ' ';
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && line !== '') {
                ctx.fillText(line, boxX + padding, lineY);
                line = word + ' ';
                lineY += 18;
            } else {
                line = testLine;
            }
        }
        ctx.fillText(line, boxX + padding, lineY);

        // Continue indicator
        if (this.dialogTimer > 30) {
            ctx.fillStyle = '#FFD700';
            ctx.font = '8px "Press Start 2P", monospace';
            ctx.fillText('▼ Nhấn E/Space', boxX + boxWidth - 140, boxY + boxHeight - 10);
        }
    },

    drawNotification(ctx, canvasWidth) {
        if (!this.notification) return;

        const alpha = Math.min(1, this.notificationTimer / 30);
        ctx.fillStyle = `rgba(0, 0, 0, ${0.7 * alpha})`;
        ctx.font = '11px "Press Start 2P", monospace';
        const textWidth = ctx.measureText(this.notification).width;
        const x = (canvasWidth - textWidth) / 2 - 10;

        ctx.beginPath();
        ctx.roundRect(x, 50, textWidth + 20, 30, 5);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
        ctx.fillText(this.notification, (canvasWidth - textWidth) / 2, 70);
    },

    drawInventoryPanel(ctx, player, canvasWidth, canvasHeight) {
        if (!this.showInventory) return;

        // Overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        const panelW = 400;
        const panelH = 350;
        const panelX = (canvasWidth - panelW) / 2;
        const panelY = (canvasHeight - panelH) / 2;

        // Panel background
        ctx.fillStyle = '#1a1a2e';
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(panelX, panelY, panelW, panelH, 10);
        ctx.fill();
        ctx.stroke();

        // Title
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 16px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('TÚI ĐỒ', panelX + panelW / 2, panelY + 30);
        ctx.textAlign = 'left';

        // Items grid
        const cols = 5;
        const slotSize = 50;
        const gridX = panelX + 30;
        const gridY = panelY + 50;

        player.inventory.slots.forEach((slot, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const sx = gridX + col * (slotSize + 10);
            const sy = gridY + row * (slotSize + 10);

            // Slot background
            ctx.fillStyle = i === this.selectedSlot ? '#3a3a5c' : '#2a2a4c';
            ctx.strokeStyle = i === this.selectedSlot ? '#FFD700' : '#555';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(sx, sy, slotSize, slotSize, 5);
            ctx.fill();
            ctx.stroke();

            // Item sprite
            const info = ITEM_INFO[slot.type];
            if (info) {
                const args = info.spriteArgs || [];
                const sprite = SpriteCache.get(info.sprite, ...args);
                ctx.drawImage(sprite, sx + 9, sy + 9, 32, 32);

                // Count
                if (slot.count > 1) {
                    ctx.fillStyle = '#fff';
                    ctx.font = '8px "Press Start 2P", monospace';
                    ctx.fillText('x' + slot.count, sx + slotSize - 20, sy + slotSize - 5);
                }
            }
        });

        // Selected item info
        if (player.inventory.slots[this.selectedSlot]) {
            const slot = player.inventory.slots[this.selectedSlot];
            const info = ITEM_INFO[slot.type];
            if (info) {
                ctx.fillStyle = '#fff';
                ctx.font = '11px "Press Start 2P", monospace';
                ctx.fillText(info.name, panelX + 30, panelY + panelH - 60);
                ctx.fillStyle = '#aaa';
                ctx.font = '9px "Press Start 2P", monospace';
                ctx.fillText(info.description, panelX + 30, panelY + panelH - 40);

                if (info.effect) {
                    ctx.fillStyle = '#4CAF50';
                    ctx.fillText('[E] Sử dụng', panelX + 30, panelY + panelH - 20);
                }
            }
        }

        // Close hint
        ctx.fillStyle = '#888';
        ctx.font = '8px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('[I] Đóng', panelX + panelW / 2, panelY + panelH - 5);
        ctx.textAlign = 'left';
    },

    drawParticles(ctx, cameraX, cameraY) {
        this.particles.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.life / 50;
            ctx.fillRect(p.x - cameraX, p.y - cameraY, p.size, p.size);
        });
        ctx.globalAlpha = 1;
    },

    drawMinimap(ctx, map, player, enemies, canvasWidth) {
        const scale = 4;
        const mapW = map.width * scale;
        const mapH = map.height * scale;
        const mapX = canvasWidth - mapW - 10;
        const mapY = 50;

        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(mapX - 2, mapY - 2, mapW + 4, mapH + 4);

        for (let y = 0; y < map.height; y++) {
            for (let x = 0; x < map.width; x++) {
                const tile = map.getTile(x, y);
                let color = null;
                switch (tile) {
                    case TILE.WALL: color = '#3a3a5c'; break;
                    case TILE.FLOOR: color = '#5a5a3c'; break;
                    case TILE.DOOR_LOCKED: color = '#FFD700'; break;
                    case TILE.DOOR_OPEN: color = '#5a5a3c'; break;
                    case TILE.STAIRS: color = '#00BCD4'; break;
                    case TILE.TRAP: color = '#FF5722'; break;
                    case TILE.TORCH: color = '#FF9800'; break;
                }
                if (color) {
                    ctx.fillStyle = color;
                    ctx.fillRect(mapX + x * scale, mapY + y * scale, scale, scale);
                }
            }
        }

        // Enemies on minimap
        enemies.forEach(e => {
            if (e.alive) {
                ctx.fillStyle = '#FF0000';
                ctx.fillRect(mapX + e.x * scale, mapY + e.y * scale, scale, scale);
            }
        });

        // Player on minimap
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(mapX + player.x * scale, mapY + player.y * scale, scale, scale);
    },

    // ==================
    // HELPER: draw starfield background
    // ==================
    _drawStarfield(ctx, w, h, gt) {
        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 60; i++) {
            const sx = (i * 137 + gt * 0.1) % w;
            const sy = (i * 97) % h;
            const brightness = Math.sin(gt * 0.02 + i) * 0.5 + 0.5;
            ctx.fillStyle = `rgba(255, 255, 255, ${brightness * 0.5})`;
            ctx.fillRect(sx, sy, 2, 2);
        }
    },

    // ==================
    // TITLE SCREEN (just logo + press enter)
    // ==================
    drawTitleScreen(ctx, w, h, gt) {
        this._drawStarfield(ctx, w, h, gt);

        const bounce = Math.sin(gt * 0.03) * 5;
        ctx.textAlign = 'center';

        // Title
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 28px "Press Start 2P", monospace';
        ctx.shadowColor = '#FF8C00';
        ctx.shadowBlur = 20;
        ctx.fillText('TRUY TÌM', w / 2, h / 2 - 80 + bounce);
        ctx.fillText('KHO BÁU', w / 2, h / 2 - 45 + bounce);
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#888';
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillText('Pixel Treasure Hunt', w / 2, h / 2 - 10);

        // Treasure
        const ts = SpriteCache.get('treasure', Math.floor(gt / 30) % 2);
        ctx.drawImage(ts, w / 2 - 32, h / 2 + 10, 64, 64);

        // Press Enter
        const alpha = Math.sin(gt * 0.05) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.font = '12px "Press Start 2P", monospace';
        ctx.fillText('Nhấn ENTER', w / 2, h / 2 + 110);

        ctx.textAlign = 'left';
    },

    // ==================
    // MAIN MENU
    // ==================
    drawMainMenu(ctx, w, h, gt, selection, options) {
        this._drawStarfield(ctx, w, h, gt);
        ctx.textAlign = 'center';

        // Small title at top
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 18px "Press Start 2P", monospace';
        ctx.shadowColor = '#FF8C00';
        ctx.shadowBlur = 10;
        ctx.fillText('TRUY TÌM KHO BÁU', w / 2, 80);
        ctx.shadowBlur = 0;

        // Player preview
        const dirs = ['player_down', 'player_right', 'player_up', 'player_left'];
        const dirIdx = Math.floor(gt / 40) % 4;
        const frame = Math.floor(gt / 15) % 2;
        const playerSprite = SpriteCache.get(dirs[dirIdx], frame);
        ctx.drawImage(playerSprite, w / 2 - 48, 110, 96, 96);

        // Menu options
        const menuY = 250;
        options.forEach((opt, i) => {
            const y = menuY + i * 60;
            const selected = i === selection;
            const hoverScale = selected ? Math.sin(gt * 0.08) * 3 : 0;

            // Button background
            const btnW = 350;
            const btnH = 42;
            const btnX = w / 2 - btnW / 2;

            if (selected) {
                // Glow
                ctx.shadowColor = '#FFD700';
                ctx.shadowBlur = 15;
            }

            ctx.fillStyle = selected ? 'rgba(255, 215, 0, 0.15)' : 'rgba(255, 255, 255, 0.05)';
            ctx.strokeStyle = selected ? '#FFD700' : '#555';
            ctx.lineWidth = selected ? 3 : 1;
            ctx.beginPath();
            ctx.roundRect(btnX, y - btnH / 2 + hoverScale, btnW, btnH, 8);
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Arrow indicator
            if (selected) {
                ctx.fillStyle = '#FFD700';
                ctx.font = '14px "Press Start 2P", monospace';
                ctx.fillText('▶', btnX + 20, y + 5 + hoverScale);
            }

            // Text
            ctx.fillStyle = selected ? '#FFD700' : '#888';
            ctx.font = `${selected ? 'bold ' : ''}12px "Press Start 2P", monospace`;
            ctx.fillText(opt, w / 2, y + 5 + hoverScale);
        });

        // Controls hint
        ctx.fillStyle = '#444';
        ctx.font = '8px "Press Start 2P", monospace';
        ctx.fillText('↑↓ Chọn | ENTER Xác nhận | ESC Quay lại', w / 2, h - 30);

        ctx.textAlign = 'left';
    },

    // ==================
    // CUSTOMIZE SCREEN
    // ==================
    drawCustomizeScreen(ctx, w, h, gt, activeRow, previewFrame, previewDir) {
        this._drawStarfield(ctx, w, h, gt);
        ctx.textAlign = 'center';

        // Title
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 16px "Press Start 2P", monospace';
        ctx.shadowColor = '#FF8C00';
        ctx.shadowBlur = 10;
        ctx.fillText('THAY ĐỔI NGOẠI HÌNH', w / 2, 50);
        ctx.shadowBlur = 0;

        // Player preview - large
        const dirs = ['player_down', 'player_left', 'player_up', 'player_right'];
        const previewSize = 128;
        const previewX = w / 2 - previewSize / 2;
        const previewY = 70;

        // Preview background
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(previewX - 20, previewY - 10, previewSize + 40, previewSize + 30, 10);
        ctx.fill();
        ctx.stroke();

        // Draw all 4 directions
        const smallSize = 48;
        for (let d = 0; d < 4; d++) {
            const sx = previewX + (d - 1.5) * (smallSize + 10) + previewSize / 2 - smallSize / 2;
            const sprite = SpriteCache.get(dirs[d], previewFrame);
            const isActive = d === previewDir;
            if (isActive) {
                ctx.strokeStyle = '#FFD700';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(sx - 4, previewY + 20 - 4, smallSize + 8, smallSize + 8, 5);
                ctx.stroke();
            }
            ctx.drawImage(sprite, sx, previewY + 20, smallSize, smallSize);
        }

        // Options
        const pc = PlayerCustomization;
        const rows = [
            { label: 'TÓC', value: pc.hairColors[pc.hairIndex].name, color: pc.hair },
            { label: 'ÁO', value: pc.shirtColors[pc.shirtIndex].name, color: pc.shirt },
            { label: 'DA', value: pc.skinColors[pc.skinIndex].name, color: pc.skin },
        ];

        const optY = previewY + previewSize + 40;
        rows.forEach((row, i) => {
            const y = optY + i * 55;
            const selected = i === activeRow;

            // Row background
            const rowW = 380;
            const rowH = 42;
            const rowX = w / 2 - rowW / 2;

            ctx.fillStyle = selected ? 'rgba(255, 215, 0, 0.1)' : 'rgba(255, 255, 255, 0.03)';
            ctx.strokeStyle = selected ? '#FFD700' : '#333';
            ctx.lineWidth = selected ? 2 : 1;
            ctx.beginPath();
            ctx.roundRect(rowX, y - rowH / 2, rowW, rowH, 6);
            ctx.fill();
            ctx.stroke();

            // Label
            ctx.fillStyle = '#aaa';
            ctx.font = '10px "Press Start 2P", monospace';
            ctx.textAlign = 'left';
            ctx.fillText(row.label, rowX + 15, y + 4);

            // Arrows
            if (selected) {
                ctx.fillStyle = '#FFD700';
                ctx.font = '14px "Press Start 2P", monospace';
                ctx.textAlign = 'center';
                ctx.fillText('◀', rowX + 150, y + 5);
                ctx.fillText('▶', rowX + rowW - 30, y + 5);
            }

            // Color swatch
            ctx.fillStyle = row.color;
            ctx.beginPath();
            ctx.roundRect(rowX + 180, y - 10, 24, 24, 4);
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Value name
            ctx.fillStyle = selected ? '#fff' : '#888';
            ctx.font = '10px "Press Start 2P", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(row.value, rowX + 270, y + 4);
        });

        // Instructions
        ctx.textAlign = 'center';
        ctx.fillStyle = '#555';
        ctx.font = '8px "Press Start 2P", monospace';
        ctx.fillText('↑↓ Chọn | ←→ Thay đổi | ENTER/ESC Quay lại', w / 2, h - 30);

        ctx.textAlign = 'left';
    },

    // ==================
    // LEVEL SELECT SCREEN
    // ==================
    drawLevelSelect(ctx, w, h, gt, selection, unlockedLevels) {
        this._drawStarfield(ctx, w, h, gt);
        ctx.textAlign = 'center';

        // Title
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 16px "Press Start 2P", monospace';
        ctx.shadowColor = '#FF8C00';
        ctx.shadowBlur = 10;
        ctx.fillText('CHỌN MÀN CHƠI', w / 2, 60);
        ctx.shadowBlur = 0;

        // Level cards
        const cardW = 220;
        const cardH = 320;
        const totalWidth = LEVEL_MAPS.length * cardW + (LEVEL_MAPS.length - 1) * 20;
        const startX = (w - totalWidth) / 2;

        LEVEL_MAPS.forEach((level, i) => {
            const isSelected = i === selection;
            const isUnlocked = unlockedLevels[i];
            const cardX = startX + i * (cardW + 20);
            const cardY = (h - cardH) / 2 + (isSelected ? -10 : 0);

            // Card glow
            if (isSelected && isUnlocked) {
                ctx.shadowColor = '#FFD700';
                ctx.shadowBlur = 20;
            }

            // Card background
            ctx.fillStyle = isSelected
                ? (isUnlocked ? 'rgba(255, 215, 0, 0.12)' : 'rgba(100, 100, 100, 0.12)')
                : 'rgba(30, 30, 50, 0.8)';
            ctx.strokeStyle = isSelected
                ? (isUnlocked ? '#FFD700' : '#666')
                : '#333';
            ctx.lineWidth = isSelected ? 3 : 1;
            ctx.beginPath();
            ctx.roundRect(cardX, cardY, cardW, cardH, 12);
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Level number
            ctx.fillStyle = isUnlocked ? '#FFD700' : '#555';
            ctx.font = 'bold 36px "Press Start 2P", monospace';
            ctx.fillText(i + 1, cardX + cardW / 2, cardY + 55);

            // Level name
            ctx.fillStyle = isUnlocked ? '#fff' : '#555';
            ctx.font = '10px "Press Start 2P", monospace';
            ctx.fillText(level.name, cardX + cardW / 2, cardY + 80);

            // Divider
            ctx.strokeStyle = isUnlocked ? '#FFD70040' : '#33333380';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(cardX + 20, cardY + 95);
            ctx.lineTo(cardX + cardW - 20, cardY + 95);
            ctx.stroke();

            if (isUnlocked) {
                // Description
                ctx.fillStyle = '#aaa';
                ctx.font = '8px "Press Start 2P", monospace';
                // Word wrap description
                const words = level.description.split(' ');
                let line = '';
                let ty = cardY + 120;
                for (const word of words) {
                    const test = line + word + ' ';
                    if (ctx.measureText(test).width > cardW - 30 && line !== '') {
                        ctx.fillText(line.trim(), cardX + cardW / 2, ty);
                        line = word + ' ';
                        ty += 15;
                    } else {
                        line = test;
                    }
                }
                ctx.fillText(line.trim(), cardX + cardW / 2, ty);

                // Preview items
                const previewY = cardY + 180;
                // Show themed icons
                if (i === 0) {
                    const s1 = SpriteCache.get('slime', Math.floor(gt / 20) % 2);
                    ctx.drawImage(s1, cardX + cardW / 2 - 40, previewY, 32, 32);
                    const s2 = SpriteCache.get('key');
                    ctx.drawImage(s2, cardX + cardW / 2 - 5, previewY, 32, 32);
                    const s3 = SpriteCache.get('chest_closed');
                    ctx.drawImage(s3, cardX + cardW / 2 + 25, previewY, 32, 32);
                } else if (i === 1) {
                    const s1 = SpriteCache.get('skeleton', Math.floor(gt / 20) % 2);
                    ctx.drawImage(s1, cardX + cardW / 2 - 40, previewY, 32, 32);
                    const s2 = SpriteCache.get('gem', 'blue');
                    ctx.drawImage(s2, cardX + cardW / 2 - 5, previewY, 32, 32);
                    const s3 = SpriteCache.get('potion', 'speed');
                    ctx.drawImage(s3, cardX + cardW / 2 + 25, previewY, 32, 32);
                } else {
                    const s1 = SpriteCache.get('bat', Math.floor(gt / 20) % 2);
                    ctx.drawImage(s1, cardX + cardW / 2 - 40, previewY, 32, 32);
                    const s2 = SpriteCache.get('treasure', Math.floor(gt / 30) % 2);
                    ctx.drawImage(s2, cardX + cardW / 2 - 5, previewY, 32, 32);
                    const s3 = SpriteCache.get('gem', 'purple');
                    ctx.drawImage(s3, cardX + cardW / 2 + 25, previewY, 32, 32);
                }

                // Difficulty
                ctx.fillStyle = '#888';
                ctx.font = '8px "Press Start 2P", monospace';
                const difficulty = ['Dễ ⭐', 'Trung bình ⭐⭐', 'Khó ⭐⭐⭐'];
                ctx.fillText(difficulty[i], cardX + cardW / 2, previewY + 55);

                // "Press Enter" on selected
                if (isSelected) {
                    const a = Math.sin(gt * 0.06) * 0.4 + 0.6;
                    ctx.fillStyle = `rgba(255, 215, 0, ${a})`;
                    ctx.font = '9px "Press Start 2P", monospace';
                    ctx.fillText('▶ ENTER để chơi', cardX + cardW / 2, cardY + cardH - 25);
                }
            } else {
                // Locked
                ctx.fillStyle = '#555';
                ctx.font = '40px "Press Start 2P", monospace';
                ctx.fillText('🔒', cardX + cardW / 2, cardY + 170);

                ctx.fillStyle = '#666';
                ctx.font = '8px "Press Start 2P", monospace';
                ctx.fillText('Hoàn thành màn ' + i, cardX + cardW / 2, cardY + 210);
                ctx.fillText('để mở khóa', cardX + cardW / 2, cardY + 228);
            }
        });

        // Navigation hint (connector arrows between cards)
        for (let i = 0; i < LEVEL_MAPS.length - 1; i++) {
            const arrowX = startX + (i + 1) * (cardW + 20) - 10;
            const arrowY = h / 2;
            ctx.fillStyle = unlockedLevels[i + 1] ? '#FFD700' : '#444';
            ctx.font = '16px "Press Start 2P", monospace';
            // No text here, the cards are side by side
        }

        // Bottom hint
        ctx.fillStyle = '#444';
        ctx.font = '8px "Press Start 2P", monospace';
        ctx.fillText('←→ Chọn màn | ENTER Bắt đầu | ESC Quay lại', w / 2, h - 25);

        ctx.textAlign = 'left';
    },

    drawGameOver(ctx, w, h, player, gt) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, w, h);
        ctx.textAlign = 'center';

        ctx.fillStyle = '#FF1744';
        ctx.font = 'bold 24px "Press Start 2P", monospace';
        ctx.shadowColor = '#B71C1C';
        ctx.shadowBlur = 15;
        ctx.fillText('GAME OVER', w / 2, h / 2 - 40);
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#FFD700';
        ctx.font = '12px "Press Start 2P", monospace';
        ctx.fillText('Điểm: ' + player.score, w / 2, h / 2 + 10);

        const alpha = Math.sin(gt * 0.05) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillText('Nhấn ENTER để quay lại', w / 2, h / 2 + 50);

        ctx.textAlign = 'left';
    },

    drawVictory(ctx, w, h, player, gt) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, w, h);
        ctx.textAlign = 'center';

        const bounce = Math.sin(gt * 0.04) * 5;
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 22px "Press Start 2P", monospace';
        ctx.shadowColor = '#FF8C00';
        ctx.shadowBlur = 20;
        ctx.fillText('🏆 CHIẾN THẮNG! 🏆', w / 2, h / 2 - 60 + bounce);
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#fff';
        ctx.font = '11px "Press Start 2P", monospace';
        ctx.fillText('Bạn đã tìm thấy Vương Miện Hoàng Gia!', w / 2, h / 2 - 20);

        const ts = SpriteCache.get('treasure', Math.floor(gt / 20) % 2);
        ctx.drawImage(ts, w / 2 - 32, h / 2 - 5, 64, 64);

        ctx.fillStyle = '#FFD700';
        ctx.font = '14px "Press Start 2P", monospace';
        ctx.fillText('Tổng Điểm: ' + player.score, w / 2, h / 2 + 80);

        ctx.fillStyle = '#aaa';
        ctx.font = '9px "Press Start 2P", monospace';
        const gems = player.inventory.getCount(ITEM_TYPES.GEM_RED)
            + player.inventory.getCount(ITEM_TYPES.GEM_BLUE)
            + player.inventory.getCount(ITEM_TYPES.GEM_GREEN)
            + player.inventory.getCount(ITEM_TYPES.GEM_PURPLE);
        ctx.fillText('Ngọc quý: ' + gems + ' | Bản đồ: ' + player.inventory.getCount(ITEM_TYPES.MAP_FRAGMENT) + '/3', w / 2, h / 2 + 105);

        const alpha = Math.sin(gt * 0.05) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillText('Nhấn ENTER để quay lại', w / 2, h / 2 + 140);

        ctx.textAlign = 'left';
    },

    drawLevelTransition(ctx, w, h, levelName, levelDesc, progress) {
        const alpha = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
        ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, alpha)})`;
        ctx.fillRect(0, 0, w, h);

        if (alpha > 0.8) {
            ctx.textAlign = 'center';
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 20px "Press Start 2P", monospace';
            ctx.fillText(levelName, w / 2, h / 2 - 20);

            ctx.fillStyle = '#aaa';
            ctx.font = '10px "Press Start 2P", monospace';
            ctx.fillText(levelDesc, w / 2, h / 2 + 20);
            ctx.textAlign = 'left';
        }
    },

    // ==================
    // CLASS SELECT SCREEN
    // ==================
    drawClassSelect(ctx, w, h, gt, selection) {
        this._drawStarfield(ctx, w, h, gt);
        ctx.textAlign = 'center';

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 16px "Press Start 2P", monospace';
        ctx.shadowColor = '#FF8C00';
        ctx.shadowBlur = 10;
        ctx.fillText('CHỌN NGHỀ', w / 2, 55);
        ctx.shadowBlur = 0;

        const classes = Object.values(CLASS_TYPES);
        const cardW = 220;
        const cardH = 380;
        const totalW = classes.length * cardW + (classes.length - 1) * 20;
        const startX = (w - totalW) / 2;

        classes.forEach((classType, i) => {
            const info = CLASS_INFO[classType];
            const isSelected = i === selection;
            const cardX = startX + i * (cardW + 20);
            const cardY = (h - cardH) / 2 + (isSelected ? -8 : 0);

            if (isSelected) {
                ctx.shadowColor = info.color;
                ctx.shadowBlur = 20;
            }

            ctx.fillStyle = isSelected ? `${info.color}20` : 'rgba(30, 30, 50, 0.8)';
            ctx.strokeStyle = isSelected ? info.color : '#333';
            ctx.lineWidth = isSelected ? 3 : 1;
            ctx.beginPath();
            ctx.roundRect(cardX, cardY, cardW, cardH, 12);
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Icon
            ctx.font = '36px "Press Start 2P", monospace';
            ctx.fillText(info.icon, cardX + cardW / 2, cardY + 55);

            // Name
            ctx.fillStyle = isSelected ? info.color : '#888';
            ctx.font = 'bold 12px "Press Start 2P", monospace';
            ctx.fillText(info.name, cardX + cardW / 2, cardY + 85);

            // Description
            ctx.fillStyle = '#aaa';
            ctx.font = '7px "Press Start 2P", monospace';
            ctx.fillText(info.description, cardX + cardW / 2, cardY + 105);

            // Divider
            ctx.strokeStyle = `${info.color}40`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(cardX + 20, cardY + 120);
            ctx.lineTo(cardX + cardW - 20, cardY + 120);
            ctx.stroke();

            // Stats
            const stats = info.baseStats;
            const statNames = ['HP', 'ATK', 'DEF', 'SPD'];
            const statValues = [5 + stats.health, 1 + stats.attack, stats.defense, stats.speed];
            const statColors = ['#FF5722', '#FFD700', '#2196F3', '#4CAF50'];

            ctx.textAlign = 'left';
            statNames.forEach((name, si) => {
                const sy = cardY + 140 + si * 22;
                ctx.fillStyle = '#888';
                ctx.font = '8px "Press Start 2P", monospace';
                ctx.fillText(name, cardX + 20, sy);

                // Stat bar
                const barX = cardX + 65;
                const barW = 120;
                const barH = 10;
                ctx.fillStyle = '#222';
                ctx.fillRect(barX, sy - 9, barW, barH);
                const fill = Math.min(1, statValues[si] / 10);
                ctx.fillStyle = statColors[si];
                ctx.fillRect(barX, sy - 9, barW * fill, barH);

                ctx.fillStyle = '#fff';
                ctx.font = '7px "Press Start 2P", monospace';
                ctx.fillText(statValues[si], barX + barW + 5, sy);
            });
            ctx.textAlign = 'center';

            // Skills preview
            ctx.fillStyle = '#666';
            ctx.font = '7px "Press Start 2P", monospace';
            ctx.fillText('── Chiêu thức ──', cardX + cardW / 2, cardY + 240);

            info.skills.forEach((skillId, si) => {
                const skill = SKILL_DATA[skillId];
                const sy = cardY + 260 + si * 28;
                ctx.fillStyle = isSelected ? '#fff' : '#666';
                ctx.font = '8px "Press Start 2P", monospace';
                ctx.fillText(`${skill.icon} ${skill.name}`, cardX + cardW / 2, sy);

                ctx.fillStyle = '#555';
                ctx.font = '6px "Press Start 2P", monospace';
                ctx.fillText(si === 0 ? 'Lv.1' : (si === 1 ? 'Lv.2' : 'Lv.4'), cardX + cardW / 2, sy + 12);
            });

            // Select hint
            if (isSelected) {
                const a = Math.sin(gt * 0.06) * 0.4 + 0.6;
                ctx.fillStyle = `rgba(255, 215, 0, ${a})`;
                ctx.font = '9px "Press Start 2P", monospace';
                ctx.fillText('▶ ENTER chọn', cardX + cardW / 2, cardY + cardH - 15);
            }
        });

        ctx.fillStyle = '#444';
        ctx.font = '8px "Press Start 2P", monospace';
        ctx.fillText('←→ Chọn nghề | ENTER Xác nhận | ESC Quay lại', w / 2, h - 20);
        ctx.textAlign = 'left';
    },

    // ==================
    // SKILL BAR (bottom of gameplay HUD)
    // ==================
    drawSkillBar(ctx, player, w, h, gt) {
        if (!player || !player.skillSystem.classType) return;

        const ss = player.skillSystem;
        const barW = 180;
        const barH = 45;
        const barX = w / 2 - barW / 2;
        const barY = h - barH - 55;

        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.beginPath();
        ctx.roundRect(barX - 5, barY - 5, barW + 10, barH + 10, 8);
        ctx.fill();

        const slotSize = 40;
        const gap = 15;

        ss.skills.forEach((skill, i) => {
            const data = SKILL_DATA[skill.id];
            const sx = barX + i * (slotSize + gap) + 10;
            const sy = barY;

            // Slot bg
            const canUse = ss.canUseSkill(i);
            ctx.fillStyle = canUse ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.5)';
            ctx.strokeStyle = skill.unlocked ? data.color : '#333';
            ctx.lineWidth = canUse ? 2 : 1;
            ctx.beginPath();
            ctx.roundRect(sx, sy, slotSize, slotSize, 6);
            ctx.fill();
            ctx.stroke();

            if (!skill.unlocked) {
                ctx.fillStyle = '#555';
                ctx.font = '14px "Press Start 2P", monospace';
                ctx.textAlign = 'center';
                ctx.fillText('🔒', sx + slotSize / 2, sy + slotSize / 2 + 5);
                ctx.textAlign = 'left';
            } else {
                // Skill icon
                ctx.font = '16px "Press Start 2P", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(data.icon, sx + slotSize / 2, sy + 22);

                // Key number
                ctx.fillStyle = canUse ? '#FFD700' : '#555';
                ctx.font = '7px "Press Start 2P", monospace';
                ctx.fillText(i + 1, sx + slotSize / 2, sy + slotSize - 3);

                // Cooldown overlay
                if (ss.skillCooldowns[i] > 0) {
                    const cdRatio = ss.skillCooldowns[i] / data.cooldown[skill.level];
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                    ctx.fillRect(sx + 1, sy + 1, slotSize - 2, (slotSize - 2) * cdRatio);

                    ctx.fillStyle = '#fff';
                    ctx.font = '8px "Press Start 2P", monospace';
                    ctx.fillText(Math.ceil(ss.skillCooldowns[i] / 60) + 's', sx + slotSize / 2, sy + slotSize / 2 + 4);
                }

                // Level dots
                for (let l = 0; l <= 2; l++) {
                    ctx.fillStyle = l <= skill.level ? data.color : '#333';
                    ctx.beginPath();
                    ctx.arc(sx + 10 + l * 10, sy - 4, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.textAlign = 'left';
            }
        });
    },

    // ==================
    // SKILL TREE (K key)
    // ==================
    drawSkillTree(ctx, w, h, player, selection, gt) {
        if (!player || !player.skillSystem.classType) return;

        const ss = player.skillSystem;
        const classInfo = CLASS_INFO[ss.classType];

        // Overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, w, h);

        ctx.textAlign = 'center';

        // Title
        ctx.fillStyle = classInfo.color;
        ctx.font = 'bold 14px "Press Start 2P", monospace';
        ctx.shadowColor = classInfo.color;
        ctx.shadowBlur = 10;
        ctx.fillText(`${classInfo.icon} ${classInfo.name} - CÂY KỸ NĂNG`, w / 2, 40);
        ctx.shadowBlur = 0;

        // Level & SP info
        ctx.fillStyle = '#FFD700';
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.fillText(`Lv.${ss.level} | Điểm kỹ năng: ${ss.skillPoints}`, w / 2, 65);

        // Skill cards
        const cardW = 250;
        const cardH = 300;
        const totalW = 3 * cardW + 2 * 15;
        const startX = (w - totalW) / 2;

        ss.skills.forEach((skill, i) => {
            const data = SKILL_DATA[skill.id];
            const isSelected = i === selection;
            const cardX = startX + i * (cardW + 15);
            const cardY = 85;

            // Card bg
            if (isSelected) {
                ctx.shadowColor = data.color;
                ctx.shadowBlur = 15;
            }
            ctx.fillStyle = isSelected ? `${data.color}15` : 'rgba(30, 30, 50, 0.8)';
            ctx.strokeStyle = isSelected ? data.color : '#333';
            ctx.lineWidth = isSelected ? 3 : 1;
            ctx.beginPath();
            ctx.roundRect(cardX, cardY, cardW, cardH, 10);
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Icon & name
            ctx.font = '24px "Press Start 2P", monospace';
            ctx.fillText(data.icon, cardX + cardW / 2, cardY + 35);

            ctx.fillStyle = skill.unlocked ? '#fff' : '#555';
            ctx.font = 'bold 10px "Press Start 2P", monospace';
            ctx.fillText(data.name, cardX + cardW / 2, cardY + 60);

            if (!skill.unlocked) {
                ctx.fillStyle = '#666';
                ctx.font = '30px "Press Start 2P", monospace';
                ctx.fillText('🔒', cardX + cardW / 2, cardY + 150);
                ctx.font = '7px "Press Start 2P", monospace';
                ctx.fillStyle = '#555';
                const unlockLv = i === 1 ? 2 : (i === 2 ? 4 : 1);
                ctx.fillText(`Mở khóa ở Lv.${unlockLv}`, cardX + cardW / 2, cardY + 180);
            } else {
                // Level indicators
                for (let l = 0; l < 3; l++) {
                    const ly = cardY + 80 + l * 70;
                    const isCurrentLevel = l === skill.level;
                    const isUnlocked = l <= skill.level;
                    const isNext = l === skill.level + 1;

                    // Level box
                    ctx.fillStyle = isUnlocked ? `${data.color}20` : (isNext ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.3)');
                    ctx.strokeStyle = isCurrentLevel ? data.color : (isUnlocked ? `${data.color}60` : '#333');
                    ctx.lineWidth = isCurrentLevel ? 2 : 1;
                    ctx.beginPath();
                    ctx.roundRect(cardX + 10, ly, cardW - 20, 55, 6);
                    ctx.fill();
                    ctx.stroke();

                    // Level label
                    ctx.fillStyle = isUnlocked ? data.color : '#555';
                    ctx.font = '7px "Press Start 2P", monospace';
                    ctx.textAlign = 'left';
                    ctx.fillText(`Lv.${l + 1}`, cardX + 18, ly + 15);

                    if (isCurrentLevel) {
                        ctx.fillStyle = '#4CAF50';
                        ctx.fillText('✓', cardX + cardW - 35, ly + 15);
                    }

                    // Description
                    ctx.fillStyle = isUnlocked ? '#ccc' : '#555';
                    ctx.font = '6px "Press Start 2P", monospace';

                    // Word wrap
                    const desc = data.description[l];
                    const maxW = cardW - 40;
                    const words = desc.split(' ');
                    let line = '';
                    let ty = ly + 32;
                    for (const word of words) {
                        const test = line + word + ' ';
                        if (ctx.measureText(test).width > maxW && line !== '') {
                            ctx.fillText(line.trim(), cardX + 18, ty);
                            line = word + ' ';
                            ty += 12;
                        } else {
                            line = test;
                        }
                    }
                    ctx.fillText(line.trim(), cardX + 18, ty);

                    ctx.textAlign = 'center';
                }

                // Upgrade button
                if (isSelected && skill.level < 2 && skill.unlocked && ss.skillPoints > 0) {
                    const a = Math.sin(gt * 0.06) * 0.3 + 0.7;
                    ctx.fillStyle = `rgba(76, 175, 80, ${a})`;
                    ctx.font = '8px "Press Start 2P", monospace';
                    ctx.fillText('▲ ENTER nâng cấp', cardX + cardW / 2, cardY + cardH - 10);
                }
            }
        });

        // Bottom hint
        ctx.fillStyle = '#444';
        ctx.font = '8px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('←→ Chọn chiêu | ENTER Nâng cấp | K/ESC Đóng', w / 2, h - 20);
        ctx.textAlign = 'left';
    },

    // ==================
    // XP BAR
    // ==================
    drawXPBar(ctx, player, w, h) {
        const ss = player.skillSystem;
        if (!ss.classType) return;

        const barW = 200;
        const barH = 8;
        const barX = w / 2 - barW / 2;
        const barY = h - 52;

        const classInfo = CLASS_INFO[ss.classType];

        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);

        // Fill
        const ratio = ss.xp / ss.xpToNext;
        ctx.fillStyle = classInfo.color;
        ctx.fillRect(barX, barY, barW * ratio, barH);

        // Level text
        ctx.fillStyle = '#fff';
        ctx.font = '6px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${classInfo.icon} Lv.${ss.level}  ${ss.xp}/${ss.xpToNext} XP`, w / 2, barY - 3);

        // Skill points indicator
        if (ss.skillPoints > 0) {
            ctx.fillStyle = '#4CAF50';
            ctx.fillText(`[K] ${ss.skillPoints} điểm kỹ năng`, w / 2, barY + barH + 10);
        }
        ctx.textAlign = 'left';
    },
};
