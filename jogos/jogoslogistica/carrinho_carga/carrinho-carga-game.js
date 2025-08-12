// Minigame: Carrinho Hidráulico - Organização de Doca

class CarrinhoOrganizacaoGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        if (!this.canvas) {
            console.error('Canvas não encontrado!');
            return;
        }
        
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = 800;
        this.canvas.height = 400;
        
        // Estado do jogo
        this.gameState = 'playing';
        this.score = 0;
        this.timeLeft = 60; // 60 segundos
        this.boxesOrganized = 0;
        this.targetBoxes = 5;
        
        this.player = {
            x: 400,
            y: 300,
            width: 60,
            height: 40,
            speed: 4,
            hasBox: false,
            carriedBox: null
        };
        
        this.boxes = [];
        this.docas = [
            { x: 50, y: 320, width: 100, height: 60, label: 'Doca 1', type: 'eletrônicos' },
            { x: 200, y: 320, width: 100, height: 60, label: 'Doca 2', type: 'roupas' },
            { x: 350, y: 320, width: 100, height: 60, label: 'Doca 3', type: 'livros' }
        ];
        
        this.storageArea = { x: 500, y: 250, width: 250, height: 100, label: 'Área de Armazenamento' };
        
        this.keys = {};
        this.spawnTimer = 0;
        this.gameTimer = 0;
        
        this.setupEventListeners();
        this.updateGameInfo();
        this.spawnInitialBoxes();
        this.gameLoop();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            
            if (e.key === ' ') {
                e.preventDefault();
                this.handleAction();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
    }
    
    updateGameInfo() {
        document.getElementById('game-title').textContent = 'Carrinho Hidráulico - Organização de Doca';
        document.getElementById('game-description').textContent = 'Organize as caixas das docas para a área de armazenamento antes que o tempo acabe';
        this.updateStatus();
    }
    
    updateStatus() {
        document.getElementById('status-text').textContent = 
            `Tempo: ${this.timeLeft}s | Caixas organizadas: ${this.boxesOrganized}/${this.targetBoxes} | Pontuação: ${this.score}`;
    }
    
    spawnInitialBoxes() {
        const types = ['eletrônicos', 'roupas', 'livros'];
        const colors = ['#4169E1', '#FF69B4', '#32CD32'];
        
        for (let i = 0; i < 3; i++) {
            const doca = this.docas[i];
            this.boxes.push({
                x: doca.x + 20,
                y: doca.y - 30,
                width: 25,
                height: 25,
                type: types[i],
                color: colors[i],
                inStorage: false
            });
        }
    }
    
    spawnNewBox() {
        if (this.boxes.filter(box => !box.inStorage).length < 6) {
            const types = ['eletrônicos', 'roupas', 'livros'];
            const colors = ['#4169E1', '#FF69B4', '#32CD32'];
            const randomType = Math.floor(Math.random() * types.length);
            const randomDoca = this.docas[randomType];
            
            this.boxes.push({
                x: randomDoca.x + Math.random() * 60,
                y: randomDoca.y - 30,
                width: 25,
                height: 25,
                type: types[randomType],
                color: colors[randomType],
                inStorage: false
            });
        }
    }
    
    handleInput() {
        if (this.gameState !== 'playing') return;
        
        let newX = this.player.x;
        let newY = this.player.y;
        
        if (this.keys['ArrowLeft']) {
            newX -= this.player.speed;
        }
        if (this.keys['ArrowRight']) {
            newX += this.player.speed;
        }
        if (this.keys['ArrowUp']) {
            newY -= this.player.speed;
        }
        if (this.keys['ArrowDown']) {
            newY += this.player.speed;
        }
        
        // Limites da tela
        newX = Math.max(0, Math.min(this.canvas.width - this.player.width, newX));
        newY = Math.max(200, Math.min(this.canvas.height - this.player.height, newY));
        
        this.player.x = newX;
        this.player.y = newY;
        
        // Move a caixa junto se estiver carregando
        if (this.player.hasBox && this.player.carriedBox) {
            this.player.carriedBox.x = this.player.x + this.player.width / 2 - this.player.carriedBox.width / 2;
            this.player.carriedBox.y = this.player.y - this.player.carriedBox.height;
        }
    }
    
    handleAction() {
        if (this.gameState !== 'playing') return;
        
        // Verificar se pode pegar uma caixa
        if (!this.player.hasBox) {
            const nearbyBox = this.findNearbyBox();
            if (nearbyBox && !nearbyBox.inStorage) {
                this.player.hasBox = true;
                this.player.carriedBox = nearbyBox;
            }
        }
        // Verificar se pode entregar a caixa na área de armazenamento
        else if (this.isInStorageArea()) {
            this.deliverBox();
        }
    }
    
    findNearbyBox() {
        for (let box of this.boxes) {
            if (!box.inStorage) {
                const distance = Math.sqrt(
                    Math.pow(this.player.x + this.player.width/2 - (box.x + box.width/2), 2) +
                    Math.pow(this.player.y + this.player.height/2 - (box.y + box.height/2), 2)
                );
                if (distance < 40) {
                    return box;
                }
            }
        }
        return null;
    }
    
    isInStorageArea() {
        return (this.player.x + this.player.width/2 > this.storageArea.x &&
                this.player.x + this.player.width/2 < this.storageArea.x + this.storageArea.width &&
                this.player.y + this.player.height/2 > this.storageArea.y &&
                this.player.y + this.player.height/2 < this.storageArea.y + this.storageArea.height);
    }
    
    deliverBox() {
        if (this.player.carriedBox) {
            this.player.carriedBox.inStorage = true;
            this.player.carriedBox.x = this.storageArea.x + Math.random() * (this.storageArea.width - 25);
            this.player.carriedBox.y = this.storageArea.y + Math.random() * (this.storageArea.height - 25);
            
            this.player.hasBox = false;
            this.player.carriedBox = null;
            this.boxesOrganized++;
            this.score += 100;
            
            if (this.boxesOrganized >= this.targetBoxes) {
                this.completeGame();
            }
        }
    }
    
    updateGame() {
        if (this.gameState !== 'playing') return;
        
        this.gameTimer++;
        
        // Atualizar tempo
        if (this.gameTimer % 60 === 0) {
            this.timeLeft--;
            if (this.timeLeft <= 0) {
                this.gameOver();
            }
        }
        
        // Spawn novas caixas
        if (this.gameTimer % 180 === 0) {
            this.spawnNewBox();
        }
        
        this.updateStatus();
    }
    
    completeGame() {
        this.gameState = 'completed';
        document.getElementById('status-text').textContent = 
            `✅ Missão Concluída! Pontuação final: ${this.score}. Pressione ESC para voltar ao menu`;
        
        setTimeout(() => {
            if (confirm('Parabéns! Você completou a simulação. Deseja voltar ao menu principal?')) {
                window.location.href = '../../../ index.html';
            }
        }, 1000);
    }
    
    gameOver() {
        this.gameState = 'failed';
        document.getElementById('status-text').textContent = 
            `⏰ Tempo esgotado! Pontuação: ${this.score}. Pressione ESC para voltar ao menu`;
        
        setTimeout(() => {
            if (confirm('Tempo esgotado! Deseja tentar novamente ou voltar ao menu principal?')) {
                window.location.reload();
            } else {
                window.location.href = '../../../index.html';
            }
        }, 1000);
    }
    
    draw() {
        // Limpar canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Desenhar fundo
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(0, 200, this.canvas.width, this.canvas.height - 200);
        
        // Desenhar docas
        this.docas.forEach(doca => {
            this.ctx.fillStyle = '#FFE4B5';
            this.ctx.fillRect(doca.x, doca.y, doca.width, doca.height);
            
            this.ctx.strokeStyle = '#8B4513';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(doca.x, doca.y, doca.width, doca.height);
            
            this.ctx.fillStyle = '#000';
            this.ctx.font = '12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(doca.label, doca.x + doca.width/2, doca.y + doca.height/2);
        });
        
        // Desenhar área de armazenamento
        this.ctx.fillStyle = '#90EE90';
        this.ctx.fillRect(this.storageArea.x, this.storageArea.y, this.storageArea.width, this.storageArea.height);
        
        this.ctx.strokeStyle = '#006400';
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(this.storageArea.x, this.storageArea.y, this.storageArea.width, this.storageArea.height);
        
        this.ctx.fillStyle = '#006400';
        this.ctx.font = '14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(this.storageArea.label, this.storageArea.x + this.storageArea.width/2, this.storageArea.y + this.storageArea.height/2);
        
        // Desenhar caixas
        this.boxes.forEach(box => {
            this.ctx.fillStyle = box.color;
            this.ctx.fillRect(box.x, box.y, box.width, box.height);
            
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(box.x, box.y, box.width, box.height);
        });
        
        // Desenhar carrinho
        this.drawPlayer();
        
        // Desenhar indicadores
        this.drawIndicators();
    }
    
    drawPlayer() {
        // Corpo do carrinho
        this.ctx.fillStyle = '#FFD700';
        this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Bordas do carrinho
        this.ctx.strokeStyle = '#B8860B';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Rodas
        this.ctx.fillStyle = '#2F4F4F';
        this.ctx.beginPath();
        this.ctx.arc(this.player.x + 15, this.player.y + this.player.height + 5, 8, 0, 2 * Math.PI);
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(this.player.x + this.player.width - 15, this.player.y + this.player.height + 5, 8, 0, 2 * Math.PI);
        this.ctx.fill();
    }
    
    drawIndicators() {
        // Indicador de ação quando próximo de uma caixa
        if (!this.player.hasBox) {
            const nearbyBox = this.findNearbyBox();
            if (nearbyBox) {
                this.ctx.fillStyle = 'rgba(255, 255, 0, 0.8)';
                this.ctx.font = '12px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText('ESPAÇO para pegar', this.player.x + this.player.width/2, this.player.y - 10);
            }
        }
        
        // Indicador de entrega na área de armazenamento
        if (this.player.hasBox && this.isInStorageArea()) {
            this.ctx.fillStyle = 'rgba(0, 255, 0, 0.8)';
            this.ctx.font = '12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('ESPAÇO para entregar', this.player.x + this.player.width/2, this.player.y - 10);
        }
    }
    
    gameLoop() {
        this.handleInput();
        this.updateGame();
        this.draw();
        
        if (this.gameState === 'playing') {
            requestAnimationFrame(() => this.gameLoop());
        }
    }
}

// Inicializar o jogo quando o script for carregado
document.addEventListener('DOMContentLoaded', function() {
    new CarrinhoOrganizacaoGame();
});

