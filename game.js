class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.player = new Player(400, 300);
        this.npcs = [];
        this.items = [];
        this.enemies = [];
        this.currentArea = 'overworld';
        this.instruments = 0;
        
        this.keys = {};
        this.lastTime = 0;
        
        this.initializeWorld();
        this.setupEventListeners();
        this.updateUI();
        this.gameLoop();
    }
    
    initializeWorld() {
        this.npcs.push(new NPC(200, 200, "Welcome to Koholint Island! Find the 8 instruments to awaken the Wind Fish!", "Owl"));
        this.npcs.push(new NPC(600, 400, "I've lost my sword! Can you help me find it?", "Villager"));
        
        this.items.push(new Item(150, 150, 'sword', 'Sword'));
        this.items.push(new Item(650, 200, 'shield', 'Shield'));
        this.items.push(new Item(300, 500, 'key', 'Small Key'));
        
        this.enemies.push(new Enemy(500, 150, 'octorok'));
        this.enemies.push(new Enemy(100, 400, 'moblin'));
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            this.keys[e.code] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
            this.keys[e.code] = false;
        });
    }
    
    handleInput() {
        const speed = 3;
        let dx = 0, dy = 0;
        
        if (this.keys['arrowleft'] || this.keys['a']) dx = -speed;
        if (this.keys['arrowright'] || this.keys['d']) dx = speed;
        if (this.keys['arrowup'] || this.keys['w']) dy = -speed;
        if (this.keys['arrowdown'] || this.keys['s']) dy = speed;
        
        this.player.move(dx, dy, this.width, this.height);
        
        if (this.keys[' ']) {
            this.player.useItemA();
        }
        
        if (this.keys['enter']) {
            this.player.useItemB();
        }
        
        if (this.keys['e']) {
            this.handleInteraction();
        }
    }
    
    handleInteraction() {
        const interactionRange = 50;
        
        for (let npc of this.npcs) {
            const distance = Math.sqrt(
                Math.pow(this.player.x - npc.x, 2) + 
                Math.pow(this.player.y - npc.y, 2)
            );
            
            if (distance < interactionRange) {
                alert(`${npc.name}: ${npc.message}`);
                return;
            }
        }
        
        for (let i = this.items.length - 1; i >= 0; i--) {
            const item = this.items[i];
            const distance = Math.sqrt(
                Math.pow(this.player.x - item.x, 2) + 
                Math.pow(this.player.y - item.y, 2)
            );
            
            if (distance < interactionRange) {
                this.player.addItem(item);
                this.items.splice(i, 1);
                this.updateUI();
                return;
            }
        }
    }
    
    update(deltaTime) {
        this.handleInput();
        this.player.update(deltaTime);
        
        for (let enemy of this.enemies) {
            enemy.update(deltaTime, this.player);
        }
        
        this.checkCollisions();
    }
    
    checkCollisions() {
        for (let enemy of this.enemies) {
            const distance = Math.sqrt(
                Math.pow(this.player.x - enemy.x, 2) + 
                Math.pow(this.player.y - enemy.y, 2)
            );
            
            if (distance < 30) {
                this.player.takeDamage();
                this.updateUI();
            }
        }
    }
    
    render() {
        this.ctx.fillStyle = '#228B22';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.drawBackground();
        
        for (let item of this.items) {
            item.render(this.ctx);
        }
        
        for (let npc of this.npcs) {
            npc.render(this.ctx);
        }
        
        for (let enemy of this.enemies) {
            enemy.render(this.ctx);
        }
        
        this.player.render(this.ctx);
    }
    
    drawBackground() {
        this.ctx.fillStyle = '#32CD32';
        for (let x = 0; x < this.width; x += 40) {
            for (let y = 0; y < this.height; y += 40) {
                if ((x + y) % 80 === 0) {
                    this.ctx.fillRect(x, y, 40, 40);
                }
            }
        }
        
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(0, 0, this.width, 20);
        this.ctx.fillRect(0, this.height - 20, this.width, 20);
        this.ctx.fillRect(0, 0, 20, this.height);
        this.ctx.fillRect(this.width - 20, 0, 20, this.height);
    }
    
    updateUI() {
        const heartsContainer = document.getElementById('hearts');
        heartsContainer.innerHTML = '';
        
        for (let i = 0; i < this.player.maxHealth; i++) {
            const heart = document.createElement('div');
            heart.className = i < this.player.health ? 'heart' : 'heart empty';
            heartsContainer.appendChild(heart);
        }
        
        document.getElementById('itemA').textContent = `A: ${this.player.itemA || 'Empty'}`;
        document.getElementById('itemB').textContent = `B: ${this.player.itemB || 'Empty'}`;
        document.getElementById('instruments').textContent = `Instruments: ${this.instruments}/8`;
    }
    
    gameLoop(currentTime = 0) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        this.update(deltaTime);
        this.render();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
}

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.health = 3;
        this.maxHealth = 3;
        this.itemA = null;
        this.itemB = null;
        this.direction = 'down';
        this.lastDamageTime = 0;
    }
    
    move(dx, dy, canvasWidth, canvasHeight) {
        const newX = this.x + dx;
        const newY = this.y + dy;
        
        if (newX >= 20 && newX <= canvasWidth - 20 - this.width) {
            this.x = newX;
        }
        if (newY >= 20 && newY <= canvasHeight - 20 - this.height) {
            this.y = newY;
        }
        
        if (dx > 0) this.direction = 'right';
        else if (dx < 0) this.direction = 'left';
        else if (dy > 0) this.direction = 'down';
        else if (dy < 0) this.direction = 'up';
    }
    
    addItem(item) {
        if (!this.itemA) {
            this.itemA = item.name;
        } else if (!this.itemB) {
            this.itemB = item.name;
        } else {
            alert(`Inventory full! Dropped ${this.itemA} to pick up ${item.name}`);
            this.itemA = item.name;
        }
    }
    
    useItemA() {
        if (this.itemA === 'Sword') {
            console.log('Swinging sword!');
        }
    }
    
    useItemB() {
        if (this.itemB === 'Shield') {
            console.log('Raising shield!');
        }
    }
    
    takeDamage() {
        const currentTime = Date.now();
        if (currentTime - this.lastDamageTime > 1000) {
            this.health = Math.max(0, this.health - 1);
            this.lastDamageTime = currentTime;
            
            if (this.health <= 0) {
                alert('Game Over! Link has fallen...');
                location.reload();
            }
        }
    }
    
    update(deltaTime) {
    }
    
    render(ctx) {
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        ctx.fillStyle = '#FFD700';
        if (this.direction === 'up') {
            ctx.fillRect(this.x + 8, this.y - 5, 4, 8);
        } else if (this.direction === 'down') {
            ctx.fillRect(this.x + 8, this.y + this.height - 3, 4, 8);
        } else if (this.direction === 'left') {
            ctx.fillRect(this.x - 5, this.y + 8, 8, 4);
        } else if (this.direction === 'right') {
            ctx.fillRect(this.x + this.width - 3, this.y + 8, 8, 4);
        }
    }
}

class NPC {
    constructor(x, y, message, name) {
        this.x = x;
        this.y = y;
        this.width = 25;
        this.height = 25;
        this.message = message;
        this.name = name;
    }
    
    render(ctx) {
        ctx.fillStyle = '#4169E1';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.name, this.x + this.width/2, this.y - 5);
    }
}

class Item {
    constructor(x, y, type, name) {
        this.x = x;
        this.y = y;
        this.width = 15;
        this.height = 15;
        this.type = type;
        this.name = name;
        this.bobOffset = 0;
    }
    
    render(ctx) {
        this.bobOffset += 0.1;
        const bobY = this.y + Math.sin(this.bobOffset) * 3;
        
        let color = '#FFD700';
        if (this.type === 'sword') color = '#C0C0C0';
        else if (this.type === 'shield') color = '#8B4513';
        else if (this.type === 'key') color = '#FFD700';
        
        ctx.fillStyle = color;
        ctx.fillRect(this.x, bobY, this.width, this.height);
        
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.name, this.x + this.width/2, bobY - 5);
    }
}

class Enemy {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.type = type;
        this.speed = 1;
        this.direction = Math.random() * Math.PI * 2;
        this.changeDirectionTimer = 0;
    }
    
    update(deltaTime, player) {
        this.changeDirectionTimer += deltaTime;
        
        if (this.changeDirectionTimer > 2000) {
            this.direction = Math.random() * Math.PI * 2;
            this.changeDirectionTimer = 0;
        }
        
        const dx = Math.cos(this.direction) * this.speed;
        const dy = Math.sin(this.direction) * this.speed;
        
        this.x += dx;
        this.y += dy;
        
        if (this.x < 20 || this.x > 760) {
            this.direction = Math.PI - this.direction;
        }
        if (this.y < 20 || this.y > 560) {
            this.direction = -this.direction;
        }
        
        this.x = Math.max(20, Math.min(760, this.x));
        this.y = Math.max(20, Math.min(560, this.y));
    }
    
    render(ctx) {
        let color = '#FF4500';
        if (this.type === 'moblin') color = '#8B0000';
        
        ctx.fillStyle = color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        ctx.fillStyle = '#000000';
        ctx.fillRect(this.x + 5, this.y + 5, 3, 3);
        ctx.fillRect(this.x + 12, this.y + 5, 3, 3);
    }
}

window.addEventListener('load', () => {
    new Game();
});
