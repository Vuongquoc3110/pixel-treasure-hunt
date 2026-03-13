// ============================================
// RENDERER.JS - Canvas 2D Rendering Engine
// Camera, tiles, sprites, lighting
// ============================================

const Renderer = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    cameraX: 0,
    cameraY: 0,

    init(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
        document.addEventListener('fullscreenchange', () => {
            setTimeout(() => this.resize(), 100);
        });
        document.addEventListener('webkitfullscreenchange', () => {
            setTimeout(() => this.resize(), 100);
        });
        // Pixel art rendering
        this.ctx.imageSmoothingEnabled = false;
    },

    resize() {
        const container = this.canvas.parentElement;
        this.width = container.clientWidth;
        this.height = container.clientHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        if (this.ctx) {
            this.ctx.imageSmoothingEnabled = false;
        }
    },

    updateCamera(playerPixelX, playerPixelY, mapWidth, mapHeight) {
        const targetX = playerPixelX - this.width / 2 + TILE_SIZE / 2;
        const targetY = playerPixelY - this.height / 2 + TILE_SIZE / 2;

        // Smooth camera follow
        this.cameraX += (targetX - this.cameraX) * 0.1;
        this.cameraY += (targetY - this.cameraY) * 0.1;

        // Clamp to map bounds
        const maxX = mapWidth * TILE_SIZE - this.width;
        const maxY = mapHeight * TILE_SIZE - this.height;
        this.cameraX = Math.max(0, Math.min(this.cameraX, maxX));
        this.cameraY = Math.max(0, Math.min(this.cameraY, maxY));

        // Screen shake
        if (UI.screenShake > 0) {
            this.cameraX += (Math.random() - 0.5) * UI.screenShake * 2;
            this.cameraY += (Math.random() - 0.5) * UI.screenShake * 2;
        }
    },

    clear() {
        this.ctx.fillStyle = '#0a0a1a';
        this.ctx.fillRect(0, 0, this.width, this.height);
    },

    drawMap(map, gameTime) {
        const startCol = Math.max(0, Math.floor(this.cameraX / TILE_SIZE) - 1);
        const endCol = Math.min(map.width, Math.ceil((this.cameraX + this.width) / TILE_SIZE) + 1);
        const startRow = Math.max(0, Math.floor(this.cameraY / TILE_SIZE) - 1);
        const endRow = Math.min(map.height, Math.ceil((this.cameraY + this.height) / TILE_SIZE) + 1);

        for (let y = startRow; y < endRow; y++) {
            for (let x = startCol; x < endCol; x++) {
                const tile = map.getTile(x, y);
                const screenX = x * TILE_SIZE - this.cameraX;
                const screenY = y * TILE_SIZE - this.cameraY;

                let sprite;
                switch (tile) {
                    case TILE.WALL:
                        sprite = SpriteCache.get('wall');
                        break;
                    case TILE.FLOOR:
                        sprite = SpriteCache.get('floor', (x + y) % 3);
                        break;
                    case TILE.DOOR_LOCKED:
                        sprite = SpriteCache.get('door_locked');
                        break;
                    case TILE.DOOR_OPEN:
                        sprite = SpriteCache.get('door_open');
                        break;
                    case TILE.STAIRS:
                        sprite = SpriteCache.get('stairs');
                        break;
                    case TILE.TRAP:
                        const active = map.isTrapActive(x, y, gameTime);
                        sprite = SpriteCache.get(active ? 'trap_active' : 'trap_inactive');
                        break;
                    case TILE.TORCH:
                        // Draw floor first, then torch
                        sprite = SpriteCache.get('floor', 0);
                        this.ctx.drawImage(sprite, screenX, screenY, TILE_SIZE, TILE_SIZE);
                        sprite = SpriteCache.get('torch', Math.floor(gameTime / 10) % 3);
                        break;
                    default:
                        sprite = SpriteCache.get('floor', 0);
                }

                this.ctx.drawImage(sprite, screenX, screenY, TILE_SIZE, TILE_SIZE);

                // Torch glow
                if (tile === TILE.TORCH) {
                    const glowIntensity = 0.1 + Math.sin(gameTime * 0.08) * 0.05;
                    const gradient = this.ctx.createRadialGradient(
                        screenX + TILE_SIZE / 2, screenY + TILE_SIZE / 2, 5,
                        screenX + TILE_SIZE / 2, screenY + TILE_SIZE / 2, TILE_SIZE * 2
                    );
                    gradient.addColorStop(0, `rgba(255, 150, 50, ${glowIntensity})`);
                    gradient.addColorStop(1, 'rgba(255, 150, 50, 0)');
                    this.ctx.fillStyle = gradient;
                    this.ctx.fillRect(screenX - TILE_SIZE, screenY - TILE_SIZE, TILE_SIZE * 3, TILE_SIZE * 3);
                }
            }
        }
    },

    drawEntity(entity, spriteName, frame = 0) {
        const screenX = entity.pixelX - this.cameraX;
        const screenY = entity.pixelY - this.cameraY;

        // Skip if off screen
        if (screenX < -TILE_SIZE || screenX > this.width + TILE_SIZE ||
            screenY < -TILE_SIZE || screenY > this.height + TILE_SIZE) return;

        // Hurt flash
        if (entity.hurtTimer && entity.hurtTimer > 0 && entity.hurtTimer % 6 < 3) {
            this.ctx.globalAlpha = 0.5;
        }

        const sprite = SpriteCache.get(spriteName, frame);
        this.ctx.drawImage(sprite, screenX, screenY, TILE_SIZE, TILE_SIZE);

        this.ctx.globalAlpha = 1;
    },

    drawPlayer(player) {
        const screenX = player.pixelX - this.cameraX;
        const screenY = player.pixelY - this.cameraY;

        // Shield glow
        if (player.shieldTimer > 0) {
            this.ctx.strokeStyle = `rgba(68, 68, 255, ${0.5 + Math.sin(Date.now() * 0.01) * 0.3})`;
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(screenX + TILE_SIZE / 2, screenY + TILE_SIZE / 2, TILE_SIZE / 2 + 3, 0, Math.PI * 2);
            this.ctx.stroke();
        }

        // Hurt flash
        if (player.hurtTimer > 0 && player.hurtTimer % 6 < 3) {
            this.ctx.globalAlpha = 0.5;
        }

        const sprite = SpriteCache.get(player.getSpriteName(), player.animFrame);
        this.ctx.drawImage(sprite, screenX, screenY, TILE_SIZE, TILE_SIZE);

        this.ctx.globalAlpha = 1;

        // Attack animation
        if (player.attackTimer > 0) {
            this.drawAttackEffect(player);
        }
    },

    drawAttackEffect(player) {
        const screenX = player.pixelX - this.cameraX;
        const screenY = player.pixelY - this.cameraY;
        let ax = screenX, ay = screenY;

        switch (player.attackDir) {
            case 'up': ay -= TILE_SIZE * 0.6; break;
            case 'down': ay += TILE_SIZE * 0.6; break;
            case 'left': ax -= TILE_SIZE * 0.6; break;
            case 'right': ax += TILE_SIZE * 0.6; break;
        }

        // Sword slash effect
        const progress = player.attackTimer / 15;
        this.ctx.save();
        this.ctx.translate(ax + TILE_SIZE / 2, ay + TILE_SIZE / 2);

        let angle = 0;
        switch (player.attackDir) {
            case 'up': angle = -Math.PI / 2; break;
            case 'down': angle = Math.PI / 2; break;
            case 'left': angle = Math.PI; break;
            case 'right': angle = 0; break;
        }
        this.ctx.rotate(angle + (1 - progress) * Math.PI * 0.5);

        this.ctx.strokeStyle = `rgba(192, 192, 192, ${progress})`;
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, TILE_SIZE * 0.4, -Math.PI * 0.3, Math.PI * 0.3);
        this.ctx.stroke();

        this.ctx.restore();
    },

    drawItemPickup(item, gameTime) {
        if (item.collected) return;

        const screenX = item.x * TILE_SIZE - this.cameraX;
        const screenY = item.y * TILE_SIZE - this.cameraY;

        if (screenX < -TILE_SIZE || screenX > this.width + TILE_SIZE ||
            screenY < -TILE_SIZE || screenY > this.height + TILE_SIZE) return;

        // Bobbing animation
        const bob = Math.sin(gameTime * 0.05 + item.bobOffset) * 3;

        const spriteInfo = item.getSpriteName();
        let sprite;
        if (Array.isArray(spriteInfo)) {
            sprite = SpriteCache.get(spriteInfo[0], spriteInfo[1]);
        } else {
            sprite = SpriteCache.get(spriteInfo, Math.floor(gameTime / 30) % 2);
        }

        this.ctx.drawImage(sprite, screenX, screenY + bob, TILE_SIZE, TILE_SIZE);

        // Sparkle for treasure
        if (item.type === ENTITY.TREASURE) {
            const sparkle = Math.sin(gameTime * 0.1) * 0.5 + 0.5;
            const gradient = this.ctx.createRadialGradient(
                screenX + TILE_SIZE / 2, screenY + TILE_SIZE / 2, 5,
                screenX + TILE_SIZE / 2, screenY + TILE_SIZE / 2, TILE_SIZE
            );
            gradient.addColorStop(0, `rgba(255, 215, 0, ${sparkle * 0.3})`);
            gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(screenX - TILE_SIZE / 2, screenY - TILE_SIZE / 2, TILE_SIZE * 2, TILE_SIZE * 2);
        }
    },

    drawChest(chest) {
        const screenX = chest.x * TILE_SIZE - this.cameraX;
        const screenY = chest.y * TILE_SIZE - this.cameraY;

        if (screenX < -TILE_SIZE || screenX > this.width + TILE_SIZE ||
            screenY < -TILE_SIZE || screenY > this.height + TILE_SIZE) return;

        const sprite = SpriteCache.get(chest.opened ? 'chest_open' : 'chest_closed');
        this.ctx.drawImage(sprite, screenX, screenY, TILE_SIZE, TILE_SIZE);
    },

    drawNPC(npc, gameTime) {
        const screenX = npc.x * TILE_SIZE - this.cameraX;
        const screenY = npc.y * TILE_SIZE - this.cameraY;

        if (screenX < -TILE_SIZE || screenX > this.width + TILE_SIZE ||
            screenY < -TILE_SIZE || screenY > this.height + TILE_SIZE) return;

        const sprite = SpriteCache.get('npc');
        this.ctx.drawImage(sprite, screenX, screenY, TILE_SIZE, TILE_SIZE);

        // Interaction indicator
        const bob = Math.sin(gameTime * 0.08) * 3;
        this.ctx.fillStyle = '#FFD700';
        this.ctx.font = '10px "Press Start 2P", monospace';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('!', screenX + TILE_SIZE / 2, screenY - 5 + bob);
        this.ctx.textAlign = 'left';
    },

    drawFogOfWar(map, player) {
        // Dark overlay with light around player and torches
        const fogCanvas = document.createElement('canvas');
        fogCanvas.width = this.width;
        fogCanvas.height = this.height;
        const fogCtx = fogCanvas.getContext('2d');

        fogCtx.fillStyle = 'rgba(0, 0, 20, 0.6)';
        fogCtx.fillRect(0, 0, this.width, this.height);

        fogCtx.globalCompositeOperation = 'destination-out';

        // Player light
        const playerScreenX = player.pixelX - this.cameraX + TILE_SIZE / 2;
        const playerScreenY = player.pixelY - this.cameraY + TILE_SIZE / 2;
        const playerGradient = fogCtx.createRadialGradient(
            playerScreenX, playerScreenY, 20,
            playerScreenX, playerScreenY, TILE_SIZE * 5
        );
        playerGradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
        playerGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        fogCtx.fillStyle = playerGradient;
        fogCtx.fillRect(0, 0, this.width, this.height);

        // Torch lights
        for (let y = 0; y < map.height; y++) {
            for (let x = 0; x < map.width; x++) {
                if (map.getTile(x, y) === TILE.TORCH) {
                    const torchScreenX = x * TILE_SIZE - this.cameraX + TILE_SIZE / 2;
                    const torchScreenY = y * TILE_SIZE - this.cameraY + TILE_SIZE / 2;

                    if (torchScreenX > -TILE_SIZE * 4 && torchScreenX < this.width + TILE_SIZE * 4 &&
                        torchScreenY > -TILE_SIZE * 4 && torchScreenY < this.height + TILE_SIZE * 4) {
                        const torchGradient = fogCtx.createRadialGradient(
                            torchScreenX, torchScreenY, 10,
                            torchScreenX, torchScreenY, TILE_SIZE * 3.5
                        );
                        torchGradient.addColorStop(0, 'rgba(0, 0, 0, 0.8)');
                        torchGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
                        fogCtx.fillStyle = torchGradient;
                        fogCtx.fillRect(0, 0, this.width, this.height);
                    }
                }
            }
        }

        fogCtx.globalCompositeOperation = 'source-over';
        this.ctx.drawImage(fogCanvas, 0, 0);
    },

    drawInteractionHint(x, y, text, gameTime) {
        const screenX = x * TILE_SIZE - this.cameraX + TILE_SIZE / 2;
        const screenY = y * TILE_SIZE - this.cameraY - 10;
        const bob = Math.sin(gameTime * 0.08) * 2;

        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.font = '7px "Press Start 2P", monospace';
        const tw = this.ctx.measureText(text).width;
        this.ctx.beginPath();
        this.ctx.roundRect(screenX - tw / 2 - 4, screenY + bob - 10, tw + 8, 14, 3);
        this.ctx.fill();

        this.ctx.fillStyle = '#FFD700';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(text, screenX, screenY + bob);
        this.ctx.textAlign = 'left';
    }
};
