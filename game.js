class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.tileSize = 16;
        this.player = new Player(400, 300);
        this.npcs = [];
        this.items = [];
        this.enemies = [];
        this.currentArea = 'mysterious_forest';
        this.instruments = 0;
        
        this.keys = {};
        this.lastTime = 0;
        this.dialogueBox = null;
        
        this.initializeWorld();
        this.setupEventListeners();
        this.updateUI();
        this.gameLoop();
    }
    
    initializeWorld() {
        this.npcs.push(new NPC(200, 200, "Hoot! Welcome to Koholint Island, Link! You must find the 8 Instruments of the Sirens to awaken the Wind Fish and escape this island!", "Owl"));
        this.npcs.push(new NPC(600, 400, "Oh my! A stranger! Are you here to help us? There are monsters everywhere in the Mysterious Forest!", "Villager"));
        
        this.items.push(new Item(150, 150, 'sword', 'Sword'));
        this.items.push(new Item(650, 200, 'shield', 'Shield'));
        this.items.push(new Item(300, 500, 'key', 'Small Key'));
        this.items.push(new Item(400, 100, 'toadstool', 'Sleepy Toadstool'));
        
        this.enemies.push(new Enemy(500, 150, 'octorok'));
        this.enemies.push(new Enemy(100, 400, 'moblin'));
        this.enemies.push(new Enemy(700, 300, 'octorok'));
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
        
        if (this.keys['e'] && !this.dialogueBox) {
            this.handleInteraction();
        }
        
        if (this.keys['enter'] && this.dialogueBox) {
            this.dialogueBox = null;
        }
    }
    
    handleInteraction() {
        const interactionRange = 40;
        
        for (let npc of this.npcs) {
            const distance = Math.sqrt(
                Math.pow(this.player.x - npc.x, 2) + 
                Math.pow(this.player.y - npc.y, 2)
            );
            
            if (distance < interactionRange) {
                this.dialogueBox = {
                    speaker: npc.name,
                    message: npc.message
                };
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
                this.dialogueBox = {
                    speaker: "Link",
                    message: `You got the ${item.name}!`
                };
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
        this.ctx.fillStyle = '#9BBB59';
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
        
        if (this.dialogueBox) {
            this.renderDialogue();
        }
    }
    
    drawBackground() {
        const tileSize = this.tileSize;
        
        for (let x = 0; x < this.width; x += tileSize) {
            for (let y = 0; y < this.height; y += tileSize) {
                const tileX = Math.floor(x / tileSize);
                const tileY = Math.floor(y / tileSize);
                
                if (x < tileSize || x >= this.width - tileSize || y < tileSize || y >= this.height - tileSize) {
                    this.ctx.fillStyle = '#4A5D23';
                    this.ctx.fillRect(x, y, tileSize, tileSize);
                    this.ctx.fillStyle = '#2F3D15';
                    this.ctx.fillRect(x + 2, y + 2, tileSize - 4, tileSize - 4);
                } else if ((tileX + tileY) % 3 === 0) {
                    this.ctx.fillStyle = '#8FBC8F';
                    this.ctx.fillRect(x, y, tileSize, tileSize);
                } else if ((tileX + tileY) % 5 === 0) {
                    this.ctx.fillStyle = '#228B22';
                    this.ctx.fillRect(x, y, tileSize, tileSize);
                    this.ctx.fillStyle = '#32CD32';
                    this.ctx.fillRect(x + 4, y + 4, 8, 8);
                } else {
                    this.ctx.fillStyle = '#9BBB59';
                    this.ctx.fillRect(x, y, tileSize, tileSize);
                }
            }
        }
        
        for (let i = 0; i < 15; i++) {
            const treeX = 100 + (i * 60) % (this.width - 100);
            const treeY = 80 + (i * 40) % (this.height - 160);
            this.drawTree(treeX, treeY);
        }
    }
    
    drawTree(x, y) {
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(x + 6, y + 12, 4, 8);
        
        this.ctx.fillStyle = '#228B22';
        this.ctx.fillRect(x, y, 16, 16);
        this.ctx.fillStyle = '#32CD32';
        this.ctx.fillRect(x + 2, y + 2, 12, 12);
        this.ctx.fillStyle = '#228B22';
        this.ctx.fillRect(x + 4, y + 4, 8, 8);
    }
    
    renderDialogue() {
        const boxHeight = 120;
        const boxY = this.height - boxHeight - 10;
        
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(10, boxY, this.width - 20, boxHeight);
        
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fillRect(12, boxY + 2, this.width - 24, boxHeight - 4);
        
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(14, boxY + 4, this.width - 28, boxHeight - 8);
        
        this.ctx.fillStyle = '#9BBB59';
        this.ctx.fillRect(16, boxY + 6, this.width - 32, boxHeight - 12);
        
        this.ctx.fillStyle = '#000000';
        this.ctx.font = 'bold 14px monospace';
        this.ctx.fillText(this.dialogueBox.speaker + ':', 25, boxY + 25);
        
        this.ctx.font = '12px monospace';
        const words = this.dialogueBox.message.split(' ');
        let line = '';
        let lineY = boxY + 45;
        const maxWidth = this.width - 60;
        
        for (let word of words) {
            const testLine = line + word + ' ';
            const metrics = this.ctx.measureText(testLine);
            
            if (metrics.width > maxWidth && line !== '') {
                this.ctx.fillText(line, 25, lineY);
                line = word + ' ';
                lineY += 16;
            } else {
                line = testLine;
            }
        }
        this.ctx.fillText(line, 25, lineY);
        
        this.ctx.font = '10px monospace';
        this.ctx.fillText('Press ENTER to continue...', this.width - 180, boxY + boxHeight - 15);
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
        document.getElementById('location').textContent = this.currentArea.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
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
        this.width = 16;
        this.height = 16;
        this.health = 3;
        this.maxHealth = 3;
        this.itemA = null;
        this.itemB = null;
        this.direction = 'down';
        this.lastDamageTime = 0;
        this.animationFrame = 0;
        this.isMoving = false;
    }
    
    move(dx, dy, canvasWidth, canvasHeight) {
        const newX = this.x + dx;
        const newY = this.y + dy;
        
        this.isMoving = dx !== 0 || dy !== 0;
        
        if (newX >= 16 && newX <= canvasWidth - 16 - this.width) {
            this.x = newX;
        }
        if (newY >= 16 && newY <= canvasHeight - 16 - this.height) {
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
        if (this.isMoving) {
            this.animationFrame += deltaTime * 0.01;
            if (this.animationFrame > 1) this.animationFrame = 0;
        }
    }
    
    render(ctx) {
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4);
        
        ctx.fillStyle = '#228B22';
        ctx.fillRect(this.x + 4, this.y + 4, this.width - 8, this.height - 8);
        
        ctx.fillStyle = '#FFB6C1';
        if (this.direction === 'up') {
            ctx.fillRect(this.x + 6, this.y + 2, 4, 4);
        } else if (this.direction === 'down') {
            ctx.fillRect(this.x + 6, this.y + 10, 4, 4);
        } else if (this.direction === 'left') {
            ctx.fillRect(this.x + 2, this.y + 6, 4, 4);
        } else if (this.direction === 'right') {
            ctx.fillRect(this.x + 10, this.y + 6, 4, 4);
        }
        
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(this.x + 6, this.y + 6, 4, 6);
        
        if (this.itemA === 'Sword') {
            ctx.fillStyle = '#C0C0C0';
            if (this.direction === 'up') {
                ctx.fillRect(this.x + 7, this.y - 6, 2, 8);
            } else if (this.direction === 'down') {
                ctx.fillRect(this.x + 7, this.y + 16, 2, 8);
            } else if (this.direction === 'left') {
                ctx.fillRect(this.x - 6, this.y + 7, 8, 2);
            } else if (this.direction === 'right') {
                ctx.fillRect(this.x + 16, this.y + 7, 8, 2);
            }
        }
        
        if (this.itemB === 'Shield' && this.direction === 'left') {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.x - 4, this.y + 4, 6, 8);
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(this.x - 3, this.y + 5, 4, 6);
        }
    }
}

class NPC {
    constructor(x, y, message, name) {
        this.x = x;
        this.y = y;
        this.width = 16;
        this.height = 16;
        this.message = message;
        this.name = name;
    }
    
    render(ctx) {
        if (this.name === 'Owl') {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.x + 4, this.y + 8, 8, 8);
            
            ctx.fillStyle = '#DEB887';
            ctx.fillRect(this.x + 2, this.y + 2, 12, 12);
            
            ctx.fillStyle = '#000000';
            ctx.fillRect(this.x + 4, this.y + 4, 2, 2);
            ctx.fillRect(this.x + 10, this.y + 4, 2, 2);
            
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(this.x + 7, this.y + 8, 2, 2);
        } else {
            ctx.fillStyle = '#FFB6C1';
            ctx.fillRect(this.x + 4, this.y + 2, 8, 6);
            
            ctx.fillStyle = '#4169E1';
            ctx.fillRect(this.x + 2, this.y + 8, 12, 8);
            
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.x + 6, this.y + 4, 4, 4);
            
            ctx.fillStyle = '#000000';
            ctx.fillRect(this.x + 5, this.y + 3, 1, 1);
            ctx.fillRect(this.x + 10, this.y + 3, 1, 1);
        }
        
        ctx.fillStyle = '#000000';
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.name, this.x + this.width/2, this.y - 2);
    }
}

class Item {
    constructor(x, y, type, name) {
        this.x = x;
        this.y = y;
        this.width = 12;
        this.height = 12;
        this.type = type;
        this.name = name;
        this.bobOffset = 0;
    }
    
    render(ctx) {
        this.bobOffset += 0.1;
        const bobY = this.y + Math.sin(this.bobOffset) * 2;
        
        if (this.type === 'sword') {
            ctx.fillStyle = '#C0C0C0';
            ctx.fillRect(this.x + 5, this.y, 2, 12);
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.x + 4, this.y + 8, 4, 4);
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(this.x + 3, this.y + 10, 6, 2);
        } else if (this.type === 'shield') {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.x, bobY, this.width, this.height);
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(this.x + 2, bobY + 2, this.width - 4, this.height - 4);
            ctx.fillStyle = '#FF0000';
            ctx.fillRect(this.x + 4, bobY + 4, this.width - 8, this.height - 8);
        } else if (this.type === 'key') {
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(this.x + 2, bobY + 2, 8, 4);
            ctx.fillRect(this.x + 8, bobY, 2, 8);
            ctx.fillRect(this.x + 8, bobY + 6, 4, 2);
        } else if (this.type === 'toadstool') {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.x + 5, bobY + 8, 2, 4);
            ctx.fillStyle = '#FF6347';
            ctx.fillRect(this.x + 2, bobY + 2, 8, 6);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(this.x + 3, bobY + 3, 2, 2);
            ctx.fillRect(this.x + 7, bobY + 5, 2, 2);
        }
        
        ctx.fillStyle = '#000000';
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.name, this.x + this.width/2, bobY - 3);
    }
}

class Enemy {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.width = 16;
        this.height = 16;
        this.type = type;
        this.speed = 0.8;
        this.direction = Math.random() * Math.PI * 2;
        this.changeDirectionTimer = 0;
        this.animationFrame = 0;
    }
    
    update(deltaTime, player) {
        this.changeDirectionTimer += deltaTime;
        this.animationFrame += deltaTime * 0.005;
        
        if (this.changeDirectionTimer > 3000) {
            this.direction = Math.random() * Math.PI * 2;
            this.changeDirectionTimer = 0;
        }
        
        const dx = Math.cos(this.direction) * this.speed;
        const dy = Math.sin(this.direction) * this.speed;
        
        this.x += dx;
        this.y += dy;
        
        if (this.x < 16 || this.x > 768) {
            this.direction = Math.PI - this.direction;
        }
        if (this.y < 16 || this.y > 568) {
            this.direction = -this.direction;
        }
        
        this.x = Math.max(16, Math.min(768, this.x));
        this.y = Math.max(16, Math.min(568, this.y));
    }
    
    render(ctx) {
        if (this.type === 'octorok') {
            ctx.fillStyle = '#FF4500';
            ctx.fillRect(this.x + 2, this.y + 2, 12, 12);
            
            ctx.fillStyle = '#FF6347';
            ctx.fillRect(this.x + 4, this.y + 4, 8, 8);
            
            ctx.fillStyle = '#000000';
            ctx.fillRect(this.x + 5, this.y + 5, 2, 2);
            ctx.fillRect(this.x + 9, this.y + 5, 2, 2);
            
            ctx.fillStyle = '#FF4500';
            const tentacleOffset = Math.sin(this.animationFrame) * 2;
            ctx.fillRect(this.x, this.y + 8 + tentacleOffset, 3, 6);
            ctx.fillRect(this.x + 13, this.y + 8 - tentacleOffset, 3, 6);
            ctx.fillRect(this.x + 6, this.y + 14 + tentacleOffset, 4, 3);
        } else if (this.type === 'moblin') {
            ctx.fillStyle = '#8B0000';
            ctx.fillRect(this.x + 2, this.y + 2, 12, 14);
            
            ctx.fillStyle = '#FFB6C1';
            ctx.fillRect(this.x + 4, this.y + 2, 8, 6);
            
            ctx.fillStyle = '#000000';
            ctx.fillRect(this.x + 5, this.y + 3, 2, 2);
            ctx.fillRect(this.x + 9, this.y + 3, 2, 2);
            ctx.fillRect(this.x + 6, this.y + 6, 4, 1);
            
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.x + 7, this.y + 8, 2, 6);
            
            ctx.fillStyle = '#C0C0C0';
            ctx.fillRect(this.x + 1, this.y + 6, 3, 8);
        }
    }
}

window.addEventListener('load', () => {
    new Game();
});
