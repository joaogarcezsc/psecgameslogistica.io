// Minigame: Paleteira Hidráulica - Posicionamento em Paletes

class PaleteiraPaleteGame {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    if (!this.canvas) {
      console.error("Canvas não encontrado!");
      return;
    }

    this.ctx = this.canvas.getContext("2d");
    this.canvas.width = 800;
    this.canvas.height = 400;

    // Estado do jogo
    this.gameState = "playing";
    this.currentTask = 0;
    this.tasks = [
      { item: "Caixa Azul", paletIndex: 0, color: "#4169E1" },
      { item: "Caixa Verde", paletIndex: 1, color: "#32CD32" },
      { item: "Caixa Rosa", paletIndex: 2, color: "#FF69B4" },
      { item: "Caixa Laranja", paletIndex: 0, color: "#FF8C00" },
    ];

    this.player = {
      x: 50,
      y: 300,
      width: 70,
      height: 40,
      speed: 3,
      hasBox: false,
      carriedBox: null,
      forkExtended: false,
    };

    this.boxes = [
      {
        x: 100,
        y: 310,
        width: 30,
        height: 30,
        type: "Caixa Azul",
        color: "#4169E1",
        onPalet: false,
      },
      {
        x: 150,
        y: 310,
        width: 30,
        height: 30,
        type: "Caixa Verde",
        color: "#32CD32",
        onPalet: false,
      },
      {
        x: 200,
        y: 310,
        width: 30,
        height: 30,
        type: "Caixa Rosa",
        color: "#FF69B4",
        onPalet: false,
      },
      {
        x: 250,
        y: 310,
        width: 30,
        height: 30,
        type: "Caixa Laranja",
        color: "#FF8C00",
        onPalet: false,
      },
    ];

    this.paletes = [
      {
        x: 450,
        y: 300,
        width: 80,
        height: 50,
        label: "Palete A",
        occupied: false,
      },
      {
        x: 550,
        y: 300,
        width: 80,
        height: 50,
        label: "Palete B",
        occupied: false,
      },
      {
        x: 650,
        y: 300,
        width: 80,
        height: 50,
        label: "Palete C",
        occupied: false,
      },
    ];

    this.keys = {};

    this.setupEventListeners();
    this.updateGameInfo();
    this.gameLoop();
  }

  setupEventListeners() {
    document.addEventListener("keydown", (e) => {
      this.keys[e.key] = true;

      if (e.key === " ") {
        e.preventDefault();
        this.handleAction();
      }
    });

    document.addEventListener("keyup", (e) => {
      this.keys[e.key] = false;
    });
  }

  updateGameInfo() {
    document.getElementById("game-title").textContent =
      "Paleteira Hidráulica - Posicionamento em Paletes";
    document.getElementById("game-description").textContent =
      "Use a paleteira para organizar as caixas nos paletes corretos";
    this.updateStatus();
  }

  updateStatus() {
    if (this.currentTask < this.tasks.length) {
      const task = this.tasks[this.currentTask];
      const paletLabel = this.paletes[task.paletIndex].label;
      document.getElementById("status-text").textContent = `Tarefa ${
        this.currentTask + 1
      }/${this.tasks.length}: Coloque ${task.item} no ${paletLabel}`;
    } else {
      document.getElementById("status-text").textContent =
        "✅ Todas as tarefas concluídas!";
    }
  }

  handleInput() {
    if (this.gameState !== "playing") return;

    let newX = this.player.x;
    let newY = this.player.y;

    if (this.keys["ArrowLeft"]) {
      newX -= this.player.speed;
    }
    if (this.keys["ArrowRight"]) {
      newX += this.player.speed;
    }
    if (this.keys["ArrowUp"]) {
      newY -= this.player.speed;
    }
    if (this.keys["ArrowDown"]) {
      newY += this.player.speed;
    }

    // Limites da tela
    newX = Math.max(0, Math.min(this.canvas.width - this.player.width, newX));
    newY = Math.max(
      200,
      Math.min(this.canvas.height - this.player.height, newY)
    );

    this.player.x = newX;
    this.player.y = newY;

    // Move a caixa junto se estiver carregando
    if (this.player.hasBox && this.player.carriedBox) {
      this.player.carriedBox.x =
        this.player.x +
        this.player.width / 2 -
        this.player.carriedBox.width / 2;
      this.player.carriedBox.y =
        this.player.y - this.player.carriedBox.height - 5;
    }
  }

  handleAction() {
    if (this.gameState !== "playing") return;

    if (!this.player.hasBox) {
      // Tentar pegar uma caixa
      const nearbyBox = this.findNearbyBox();
      if (nearbyBox && !nearbyBox.onPalet) {
        this.player.hasBox = true;
        this.player.carriedBox = nearbyBox;
        this.player.forkExtended = true;
      }
    } else {
      // Tentar colocar a caixa em um palete
      const targetPalet = this.findTargetPalet();
      if (targetPalet !== null) {
        this.placeBox(targetPalet);
      }
    }
  }

  findNearbyBox() {
    for (let box of this.boxes) {
      if (!box.onPalet) {
        const distance = Math.sqrt(
          Math.pow(
            this.player.x + this.player.width / 2 - (box.x + box.width / 2),
            2
          ) +
            Math.pow(
              this.player.y + this.player.height / 2 - (box.y + box.height / 2),
              2
            )
        );
        if (distance < 50) {
          return box;
        }
      }
    }
    return null;
  }

  findTargetPalet() {
    for (let i = 0; i < this.paletes.length; i++) {
      const palet = this.paletes[i];
      const distance = Math.sqrt(
        Math.pow(
          this.player.x + this.player.width / 2 - (palet.x + palet.width / 2),
          2
        ) +
          Math.pow(
            this.player.y +
              this.player.height / 2 -
              (palet.y + palet.height / 2),
            2
          )
      );

      if (distance < 60) {
        return i;
      }
    }
    return null;
  }

  placeBox(paletIndex) {
    if (this.currentTask >= this.tasks.length) return;

    const task = this.tasks[this.currentTask];
    const box = this.player.carriedBox;
    const palet = this.paletes[paletIndex];

    // Verificar se é a caixa correta e palete correto
    if (box.type === task.item && paletIndex === task.paletIndex) {
      // Posicionamento correto
      box.x = palet.x + palet.width / 2 - box.width / 2;
      box.y = palet.y - box.height;
      box.onPalet = true;
      palet.occupied = true;

      this.player.hasBox = false;
      this.player.carriedBox = null;
      this.player.forkExtended = false;
      this.currentTask++;

      if (this.currentTask >= this.tasks.length) {
        this.completeGame();
      } else {
        this.updateStatus();
      }
    } else {
      // Posicionamento incorreto
      this.showError("Caixa ou palete incorreto! Verifique a tarefa atual.");
    }
  }

  showError(message) {
    document.getElementById("status-text").textContent = `❌ ${message}`;
    setTimeout(() => {
      this.updateStatus();
    }, 2000);
  }

  completeGame() {
    this.gameState = "completed";
    document.getElementById("status-text").textContent =
      "✅ Missão Concluída! Pressione ESC para voltar ao menu";

    setTimeout(() => {
      if (
        confirm(
          "Parabéns! Você completou a simulação. Deseja voltar ao menu principal?"
        )
      ) {
        window.location.href = "../../../index.html";
      }
    }, 1000);
  }

  draw() {
    // Limpar canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Desenhar fundo
    this.ctx.fillStyle = "#8B4513";
    this.ctx.fillRect(0, 200, this.canvas.width, this.canvas.height - 200);

    // Desenhar paletes
    this.paletes.forEach((palet, index) => {
      this.drawPalet(palet, index);
    });

    // Desenhar caixas não carregadas
    this.boxes.forEach((box) => {
      if (!this.player.hasBox || this.player.carriedBox !== box) {
        this.drawBox(box);
      }
    });

    // Desenhar paleteira
    this.drawPlayer();

    // Desenhar caixa sendo carregada
    if (this.player.hasBox && this.player.carriedBox) {
      this.drawBox(this.player.carriedBox);
    }

    // Desenhar indicadores
    this.drawIndicators();
  }

  drawPalet(palet, index) {
    // Base do palete
    this.ctx.fillStyle = "#DEB887";
    this.ctx.fillRect(palet.x, palet.y, palet.width, palet.height);

    // Bordas do palete
    this.ctx.strokeStyle = "#8B7355";
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(palet.x, palet.y, palet.width, palet.height);

    // Ripas do palete
    for (let i = 1; i < 4; i++) {
      const ripX = palet.x + (palet.width / 4) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(ripX, palet.y);
      this.ctx.lineTo(ripX, palet.y + palet.height);
      this.ctx.stroke();
    }

    // Label do palete
    this.ctx.fillStyle = "#000";
    this.ctx.font = "12px Arial";
    this.ctx.textAlign = "center";
    this.ctx.fillText(
      palet.label,
      palet.x + palet.width / 2,
      palet.y + palet.height + 15
    );

    // Indicador de ocupação
    if (palet.occupied) {
      this.ctx.fillStyle = "rgba(0, 255, 0, 0.3)";
      this.ctx.fillRect(palet.x, palet.y, palet.width, palet.height);
    }
  }

  drawPlayer() {
    // Corpo da paleteira
    this.ctx.fillStyle = "#FF4500";
    this.ctx.fillRect(
      this.player.x,
      this.player.y,
      this.player.width,
      this.player.height
    );

    this.ctx.strokeStyle = "#CC3300";
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(
      this.player.x,
      this.player.y,
      this.player.width,
      this.player.height
    );

    // Garfos da paleteira
    const forkLength = this.player.forkExtended ? 40 : 25;
    this.ctx.fillStyle = "#808080";

    // Garfo esquerdo
    this.ctx.fillRect(
      this.player.x + this.player.width,
      this.player.y + 10,
      forkLength,
      8
    );
    // Garfo direito
    this.ctx.fillRect(
      this.player.x + this.player.width,
      this.player.y + this.player.height - 18,
      forkLength,
      8
    );

    // Rodas
    this.ctx.fillStyle = "#2F4F4F";
    this.ctx.beginPath();
    this.ctx.arc(
      this.player.x + 15,
      this.player.y + this.player.height + 5,
      8,
      0,
      2 * Math.PI
    );
    this.ctx.fill();

    this.ctx.beginPath();
    this.ctx.arc(
      this.player.x + this.player.width - 15,
      this.player.y + this.player.height + 5,
      8,
      0,
      2 * Math.PI
    );
    this.ctx.fill();

    // Cabo de controle
    this.ctx.fillStyle = "#654321";
    this.ctx.fillRect(this.player.x + 10, this.player.y - 20, 8, 25);

    // Punho
    this.ctx.fillStyle = "#000";
    this.ctx.fillRect(this.player.x + 8, this.player.y - 25, 12, 8);
  }

  drawBox(box) {
    this.ctx.fillStyle = box.color;
    this.ctx.fillRect(box.x, box.y, box.width, box.height);

    this.ctx.strokeStyle = "#000";
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(box.x, box.y, box.width, box.height);

    // Label da caixa
    this.ctx.fillStyle = "#FFF";
    this.ctx.font = "8px Arial";
    this.ctx.textAlign = "center";
    this.ctx.fillText(
      box.type.split(" ")[1],
      box.x + box.width / 2,
      box.y + box.height / 2 + 2
    );
  }

  drawIndicators() {
    // Indicador da tarefa atual
    if (this.currentTask < this.tasks.length) {
      const task = this.tasks[this.currentTask];
      const palet = this.paletes[task.paletIndex];

      // Destacar palete alvo
      this.ctx.strokeStyle = "#FFD700";
      this.ctx.lineWidth = 3;
      this.ctx.setLineDash([10, 5]);
      this.ctx.strokeRect(
        palet.x - 5,
        palet.y - 5,
        palet.width + 10,
        palet.height + 10
      );
      this.ctx.setLineDash([]);

      // Seta indicativa
      this.ctx.fillStyle = "#FFD700";
      this.ctx.beginPath();
      this.ctx.moveTo(palet.x + palet.width / 2, palet.y - 20);
      this.ctx.lineTo(palet.x + palet.width / 2 - 10, palet.y - 35);
      this.ctx.lineTo(palet.x + palet.width / 2 + 10, palet.y - 35);
      this.ctx.closePath();
      this.ctx.fill();
    }

    // Indicador de ação quando próximo de uma caixa
    if (!this.player.hasBox) {
      const nearbyBox = this.findNearbyBox();
      if (nearbyBox) {
        this.ctx.fillStyle = "rgba(255, 255, 0, 0.8)";
        this.ctx.font = "12px Arial";
        this.ctx.textAlign = "center";
        this.ctx.fillText(
          "ESPAÇO para pegar",
          this.player.x + this.player.width / 2,
          this.player.y - 10
        );
      }
    }

    // Indicador de entrega no palete
    if (this.player.hasBox) {
      const targetPalet = this.findTargetPalet();
      if (targetPalet !== null) {
        this.ctx.fillStyle = "rgba(0, 255, 0, 0.8)";
        this.ctx.font = "12px Arial";
        this.ctx.textAlign = "center";
        this.ctx.fillText(
          "ESPAÇO para colocar",
          this.player.x + this.player.width / 2,
          this.player.y - 10
        );
      }
    }

    // Legenda dos paletes
    this.ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    this.ctx.fillRect(10, 10, 200, 80);
    this.ctx.strokeStyle = "#000";
    this.ctx.strokeRect(10, 10, 200, 80);

    this.ctx.fillStyle = "#000";
    this.ctx.font = "12px Arial";
    this.ctx.textAlign = "left";
    this.ctx.fillText("Legenda dos Paletes:", 15, 25);
    this.ctx.fillText("Palete A - Primeiro da esquerda", 15, 40);
    this.ctx.fillText("Palete B - Meio", 15, 55);
    this.ctx.fillText("Palete C - Último da direita", 15, 70);
  }

  gameLoop() {
    this.handleInput();
    this.draw();

    if (this.gameState === "playing") {
      requestAnimationFrame(() => this.gameLoop());
    }
  }
}

// Inicializar o jogo quando o script for carregado
document.addEventListener("DOMContentLoaded", function () {
  new PaleteiraPaleteGame();
});
