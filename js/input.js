
const Input = {
    keys: {},
    justPressed: {},
    _previousKeys: {},

    // Mouse state
    mouseX: 0,
    mouseY: 0,
    mouseCanvasX: 0,
    mouseCanvasY: 0,
    mouseDown: false,
    mouseClicked: false,
    _prevMouseDown: false,
    mouseRightClicked: false,
    _canvas: null,

    // Mobile virtual input
    mobileDir: null, // 'up', 'down', 'left', 'right'
    mobileAction: null, // 'attack', 'interact', 'skill1', 'skill2', 'skill3', 'inventory', 'skilltree', 'back', 'fullscreen'
    _mobileActionConsumed: false,
    isMobile: false,

    init() {
        // Detect mobile
        this.isMobile = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            e.preventDefault();
        });
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
            e.preventDefault();
        });

        // Fullscreen key (F)
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyF' && !e.repeat) {
                this.toggleFullscreen();
            }
        });

        // Mouse events on canvas
        const canvas = document.getElementById('gameCanvas');
        this._canvas = canvas;

        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            this.mouseCanvasX = (e.clientX - rect.left) * scaleX;
            this.mouseCanvasY = (e.clientY - rect.top) * scaleY;
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        canvas.addEventListener('mousedown', (e) => {
            if (e.button === 0) this.mouseDown = true;
            if (e.button === 2) this.mouseRightClicked = true;
            e.preventDefault();
        });

        canvas.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.mouseDown = false;
            e.preventDefault();
        });

        canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        // Touch on canvas (for click-to-move, menus)
        canvas.addEventListener('touchstart', (e) => {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const touch = e.touches[0];
            this.mouseCanvasX = (touch.clientX - rect.left) * scaleX;
            this.mouseCanvasY = (touch.clientY - rect.top) * scaleY;
            this.mouseDown = true;
            e.preventDefault();
        }, { passive: false });

        canvas.addEventListener('touchmove', (e) => {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const touch = e.touches[0];
            this.mouseCanvasX = (touch.clientX - rect.left) * scaleX;
            this.mouseCanvasY = (touch.clientY - rect.top) * scaleY;
            e.preventDefault();
        }, { passive: false });

        canvas.addEventListener('touchend', (e) => {
            this.mouseDown = false;
            e.preventDefault();
        }, { passive: false });

        // Mobile D-Pad buttons
        this._initMobileControls();
    },

    _initMobileControls() {
        // D-Pad
        const dpadBtns = document.querySelectorAll('.dpad-btn[data-dir]');
        dpadBtns.forEach(btn => {
            const dir = btn.dataset.dir;

            const onStart = (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.mobileDir = dir;
                // Simulate key
                const keyMap = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' };
                this.keys[keyMap[dir]] = true;
            };

            const onEnd = (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (this.mobileDir === dir) this.mobileDir = null;
                const keyMap = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' };
                this.keys[keyMap[dir]] = false;
            };

            btn.addEventListener('touchstart', onStart, { passive: false });
            btn.addEventListener('touchend', onEnd, { passive: false });
            btn.addEventListener('touchcancel', onEnd, { passive: false });
            btn.addEventListener('mousedown', onStart);
            btn.addEventListener('mouseup', onEnd);
            btn.addEventListener('mouseleave', onEnd);
        });

        // Action Buttons
        const actionBtns = document.querySelectorAll('.action-btn, .mobile-top-btn');
        actionBtns.forEach(btn => {
            const action = btn.dataset.action;

            const onTap = (e) => {
                e.preventDefault();
                e.stopPropagation();
                this._handleMobileAction(action);
            };

            btn.addEventListener('touchstart', onTap, { passive: false });
            btn.addEventListener('click', onTap);
        });
    },

    _handleMobileAction(action) {
        switch (action) {
            case 'attack':
                this.keys['KeyX'] = true;
                setTimeout(() => { this.keys['KeyX'] = false; }, 100);
                break;
            case 'interact':
                this.keys['Space'] = true;
                setTimeout(() => { this.keys['Space'] = false; }, 100);
                break;
            case 'skill1':
                this.keys['Digit1'] = true;
                setTimeout(() => { this.keys['Digit1'] = false; }, 100);
                break;
            case 'skill2':
                this.keys['Digit2'] = true;
                setTimeout(() => { this.keys['Digit2'] = false; }, 100);
                break;
            case 'skill3':
                this.keys['Digit3'] = true;
                setTimeout(() => { this.keys['Digit3'] = false; }, 100);
                break;
            case 'inventory':
                this.keys['KeyI'] = true;
                setTimeout(() => { this.keys['KeyI'] = false; }, 100);
                break;
            case 'skilltree':
                this.keys['KeyK'] = true;
                setTimeout(() => { this.keys['KeyK'] = false; }, 100);
                break;
            case 'back':
                this.keys['Escape'] = true;
                setTimeout(() => { this.keys['Escape'] = false; }, 100);
                break;
            case 'fullscreen':
                this.toggleFullscreen();
                break;
        }
    },

    toggleFullscreen() {
        const el = document.documentElement;
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            if (el.requestFullscreen) el.requestFullscreen();
            else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
            // Lock orientation on mobile
            try {
                screen.orientation.lock('landscape').catch(() => { });
            } catch (e) { }
        } else {
            if (document.exitFullscreen) document.exitFullscreen();
            else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        }
    },

    update() {
        for (const key in this.keys) {
            this.justPressed[key] = this.keys[key] && !this._previousKeys[key];
        }
        this._previousKeys = { ...this.keys };

        // Mouse click detection
        this.mouseClicked = this.mouseDown && !this._prevMouseDown;
        this._prevMouseDown = this.mouseDown;
    },

    consumeRightClick() {
        if (this.mouseRightClicked) {
            this.mouseRightClicked = false;
            return true;
        }
        return false;
    },

    getMouseTile(cameraX, cameraY) {
        const worldX = this.mouseCanvasX + cameraX;
        const worldY = this.mouseCanvasY + cameraY;
        return {
            x: Math.floor(worldX / TILE_SIZE),
            y: Math.floor(worldY / TILE_SIZE),
        };
    },

    isMouseInRect(x, y, w, h) {
        return this.mouseCanvasX >= x && this.mouseCanvasX <= x + w &&
            this.mouseCanvasY >= y && this.mouseCanvasY <= y + h;
    },

    isDown(key) {
        return !!this.keys[key];
    },

    isJustPressed(key) {
        return !!this.justPressed[key];
    },

    // Direction helpers
    get up() { return this.isDown('ArrowUp') || this.isDown('KeyW'); },
    get down() { return this.isDown('ArrowDown') || this.isDown('KeyS'); },
    get left() { return this.isDown('ArrowLeft') || this.isDown('KeyA'); },
    get right() { return this.isDown('ArrowRight') || this.isDown('KeyD'); },
    get action() { return this.isJustPressed('Space') || this.isJustPressed('KeyE'); },
    get enter() { return this.isJustPressed('Enter') || this.isJustPressed('Space'); },
    get inventory() { return this.isJustPressed('KeyI'); },
    get escape() { return this.isJustPressed('Escape'); },
    get attack() { return this.isJustPressed('KeyX') || this.isJustPressed('KeyJ'); },
    get skill1() { return this.isJustPressed('Digit1'); },
    get skill2() { return this.isJustPressed('Digit2'); },
    get skill3() { return this.isJustPressed('Digit3'); },
    get skillTree() { return this.isJustPressed('KeyK'); },
};
