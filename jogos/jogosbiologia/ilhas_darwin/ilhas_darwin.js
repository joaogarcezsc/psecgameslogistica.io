/**
 * Ilhas de Darwin - Jogo educacional sobre a Teoria da Evolução
 * PSEC Games - Biologia
 *
 * Este jogo ensina conceitos da Teoria da Evolução através da associação
 * de tentilhões com diferentes tipos de bico às ilhas com alimentos específicos.
 * Nova versão: uma ilha por vez, com seleção entre 3 tentilhões.
 */

document.addEventListener("DOMContentLoaded", () => {
  // --- Elementos DOM ---
  const startScreen = document.getElementById("start-screen");
  const theoryScreen = document.getElementById("theory-screen");
  const gameScreen = document.getElementById("game-screen");
  const gameOverScreen = document.getElementById("game-over-screen");
  const feedbackOverlay = document.getElementById("feedback-overlay");
  const successFeedback = document.getElementById("success-feedback");
  const errorFeedback = document.getElementById("error-feedback");
  const successExplanation = document.getElementById("success-explanation");
  const errorExplanation = document.getElementById("error-explanation");

  const startGameBtn = document.getElementById("start-game-btn");
  const theoryBtn = document.getElementById("theory-btn");
  const backToGameBtn = document.getElementById("back-to-game-btn");
  const restartBtn = document.getElementById("restart-btn");
  const playAgainBtn = document.getElementById("play-again-btn");
  const exitGameBtn = document.getElementById("exit-game-btn");

  const islandDisplay = document.getElementById("island-display");
  const totalIslandsDisplay = document.getElementById("total-islands-display");
  const scoreDisplay = document.getElementById("score-display");
  const timerDisplay = document.getElementById("timer-display");
  const finalScoreDisplay = document.getElementById("final-score");
  const correctAnswersDisplay = document.getElementById("correct-answers");
  const totalQuestionsDisplay = document.getElementById("total-questions");
  const totalTimeDisplay = document.getElementById("total-time");
  const gameResultMessage = document.getElementById("game-result-message");
  const specificLessonDisplay = document.getElementById("specific-lesson");

  const currentIsland = document.getElementById("current-island");
  const islandName = document.getElementById("island-name");
  const islandDescription = document.getElementById("island-description");
  const finchesContainer = document.querySelector(".finches-container");
  const evolutionInfo = document.getElementById("evolution-info");

  // --- Dados do Jogo ---

  // Ilhas disponíveis (ambientes diferentes)
  const islands = [
    {
      id: "daphne_major",
      name: "Ilha Daphne Major",
      description:
        "Ilha árida com vegetação escassa e muitas sementes duras no solo.",
      image: "../img/IlhaDaphneMajor.jpg",
      foodType: "seeds",
      difficulty: 1,
      correctFinch: "ground_finch",
    },
    {
      id: "santa_cruz",
      name: "Ilha Santa Cruz",
      description:
        "Ilha com vegetação diversificada e muitas árvores frutíferas.",
      image: "images/ilhas_darwin/BBW7cq20Bso9.jpg",
      foodType: "fruits",
      difficulty: 1,
      correctFinch: "tree_finch",
    },
    {
      id: "fernandina",
      name: "Ilha Fernandina",
      description: "Ilha com muitos insetos pequenos e néctar de flores.",
      image: "images/ilhas_darwin/n0povp3xYdnD.jpg",
      foodType: "insects",
      difficulty: 1,
      correctFinch: "warbler_finch",
    },
    {
      id: "isabela",
      name: "Ilha Isabela",
      description:
        "Ilha com vegetação mista: sementes duras nas áreas secas e frutas nas áreas úmidas.",
      image: "images/ilhas_darwin/SLmYFTCDbOdR.jpg",
      foodType: "mixed_seeds_fruits",
      difficulty: 2,
      correctFinch: "ground_finch",
    },
    {
      id: "santiago",
      name: "Ilha Santiago",
      description: "Ilha com muitos cactos e insetos que vivem dentro deles.",
      image: "images/ilhas_darwin/mhB5lSMcw8el.jpg",
      foodType: "cactus_insects",
      difficulty: 3,
      correctFinch: "cactus_finch",
    },
  ];

  // Tentilhões disponíveis
  const finches = [
    {
      id: "ground_finch",
      name: "Tentilhão-terrestre",
      scientificName: "Geospiza fortis",
      description: "Bico forte e grosso, adaptado para quebrar sementes duras.",
      image: "images/ilhas_darwin/WERScQ1q9pba.jpg",
      specializedFor: "seeds",
    },
    {
      id: "tree_finch",
      name: "Tentilhão-arbóreo",
      scientificName: "Camarhynchus pauper",
      description:
        "Bico médio e curvo, adaptado para comer frutas e sementes macias.",
      image: "images/ilhas_darwin/0D5Pd0F8Mq7b.jpg",
      specializedFor: "fruits",
    },
    {
      id: "warbler_finch",
      name: "Tentilhão-cantor",
      scientificName: "Certhidea olivacea",
      description:
        "Bico fino e longo, adaptado para capturar insetos pequenos.",
      image: "images/ilhas_darwin/mjRDDUgugXE2.jpg",
      specializedFor: "insects",
    },
    {
      id: "cactus_finch",
      name: "Tentilhão-de-cacto",
      scientificName: "Geospiza scandens",
      description:
        "Bico pontiagudo e alongado, adaptado para extrair néctar e insetos de cactos.",
      image: "images/ilhas_darwin/QsBBdywtPJMR.jpg",
      specializedFor: "cactus_insects",
    },
    {
      id: "vegetarian_finch",
      name: "Tentilhão-vegetariano",
      scientificName: "Platyspiza crassirostris",
      description:
        "Bico robusto e curvo, adaptado para comer brotos, folhas e frutas.",
      image: "images/ilhas_darwin/6bz4vsdn0u09.jpg",
      specializedFor: "mixed_seeds_fruits",
    },
  ];

  // Informações educativas sobre evolução
  const evolutionFacts = [
    "A seleção natural favorece características que aumentam as chances de sobrevivência em um ambiente específico.",
    "Charles Darwin observou que os tentilhões de Galápagos tinham bicos adaptados aos alimentos disponíveis em cada ilha.",
    "Ao longo de muitas gerações, os tentilhões evoluíram diferentes formatos de bico para explorar recursos alimentares específicos.",
    "Esta adaptação é um exemplo clássico de seleção natural e especialização ecológica.",
    "Os tentilhões de Darwin são considerados um exemplo de radiação adaptativa, onde uma espécie ancestral se diversificou em várias espécies.",
    "O formato do bico é uma característica hereditária que pode ser transmitida de geração em geração.",
  ];

  // Explicações específicas para feedback
  const adaptationExplanations = {
    seeds: {
      correct:
        "O bico forte e grosso deste tentilhão é perfeito para quebrar sementes duras encontradas nesta ilha. Esta adaptação permite que ele acesse um recurso alimentar abundante que outros pássaros não conseguem utilizar.",
      incorrect:
        "Este tentilhão teria dificuldade para quebrar as sementes duras desta ilha. Seu bico não é forte o suficiente para este tipo de alimento.",
    },
    fruits: {
      correct:
        "O bico médio e curvo deste tentilhão é ideal para extrair polpa de frutas e sementes macias. Esta adaptação permite que ele se alimente eficientemente das frutas disponíveis nesta ilha.",
      incorrect:
        "Este tentilhão não conseguiria se alimentar eficientemente das frutas desta ilha. Seu bico não tem o formato adequado para extrair a polpa das frutas.",
    },
    insects: {
      correct:
        "O bico fino e longo deste tentilhão é perfeito para capturar pequenos insetos. Esta adaptação permite que ele alcance insetos em fendas e buracos onde outros pássaros não conseguem alcançar.",
      incorrect:
        "Este tentilhão teria dificuldade para capturar os pequenos insetos desta ilha. Seu bico não é fino e longo o suficiente para este tipo de alimentação.",
    },
    cactus_insects: {
      correct:
        "O bico pontiagudo e alongado deste tentilhão é especializado para extrair insetos e néctar de cactos. Esta adaptação permite que ele explore um nicho ecológico específico.",
      incorrect:
        "Este tentilhão não conseguiria extrair eficientemente os insetos e néctar dos cactos desta ilha. Seu bico não tem o formato adequado para esta tarefa.",
    },
    mixed_seeds_fruits: {
      correct:
        "O bico robusto deste tentilhão é versátil o suficiente para lidar com a variedade de alimentos disponíveis nesta ilha, desde sementes duras até frutas macias.",
      incorrect:
        "Este tentilhão seria muito especializado para a variedade de alimentos desta ilha. Seu bico é adaptado para um tipo específico de alimento, limitando sua capacidade de sobrevivência aqui.",
    },
  };

  // Lições específicas baseadas no desempenho
  const specificLessons = [
    "Você demonstrou um excelente entendimento da relação entre o formato do bico e o tipo de alimento. Esta é a essência da adaptação por seleção natural!",
    "Você compreendeu bem como diferentes formatos de bico são adaptados para diferentes tipos de alimento. Continue explorando este fascinante processo evolutivo!",
    "Você está começando a entender como a seleção natural molda as características físicas das espécies. Com mais prática, você dominará este conceito!",
  ];

  // --- Estado do Jogo ---
  const gameState = {
    currentIslandIndex: 0,
    score: 0,
    correctAnswers: 0,
    selectedFinchId: null,
    isGameActive: false,
    timer: null,
    timeRemaining: 30,
    totalTime: 0,
    islandOrder: [],
  };

  // --- Funções do Jogo ---
  function startGame() {
    // Resetar estado do jogo
    gameState.currentIslandIndex = 0;
    gameState.score = 0;
    gameState.correctAnswers = 0;
    gameState.selectedFinchId = null;
    gameState.isGameActive = true;
    gameState.timeRemaining = 30;
    gameState.totalTime = 0;

    // Embaralhar ilhas e ordenar por dificuldade
    gameState.islandOrder = shuffleArray([...islands]).sort(
      (a, b) => a.difficulty - b.difficulty
    );

    // Atualizar displays
    updateDisplays();

    // Mostrar tela do jogo
    showScreen(gameScreen);

    // Carregar primeira ilha
    loadCurrentIsland();

    // Iniciar timer
    startTimer();

    // Exibir fato evolutivo aleatório
    evolutionInfo.textContent = getRandomFact();
  }

  function updateDisplays() {
    islandDisplay.textContent = gameState.currentIslandIndex + 1;
    totalIslandsDisplay.textContent = gameState.islandOrder.length;
    scoreDisplay.textContent = gameState.score;
    timerDisplay.textContent = gameState.timeRemaining;

    finalScoreDisplay.textContent = gameState.score;
    correctAnswersDisplay.textContent = gameState.correctAnswers;
    totalQuestionsDisplay.textContent = gameState.islandOrder.length;
    totalTimeDisplay.textContent = gameState.totalTime;
  }

  function loadCurrentIsland() {
    const currentIslandData =
      gameState.islandOrder[gameState.currentIslandIndex];

    // Atualizar informações da ilha
    islandName.textContent = currentIslandData.name;
    islandDescription.textContent = currentIslandData.description;
    currentIsland.style.backgroundImage = `url('${currentIslandData.image}')`;

    // Limpar seleção anterior
    gameState.selectedFinchId = null;

    // Carregar tentilhões (apenas 3 por rodada)
    loadFinches(currentIslandData);
  }

  function loadFinches(currentIslandData) {
    // Limpar container
    finchesContainer.innerHTML = "";

    // Garantir que o tentilhão correto esteja entre as opções
    const correctFinch = finches.find(
      (f) => f.id === currentIslandData.correctFinch
    );

    // Filtrar os outros tentilhões (excluindo o correto)
    const otherFinches = finches.filter(
      (f) => f.id !== currentIslandData.correctFinch
    );

    // Embaralhar os outros tentilhões
    const shuffledOtherFinches = shuffleArray(otherFinches);

    // Selecionar apenas 2 tentilhões incorretos
    const selectedFinches = shuffledOtherFinches.slice(0, 2);

    // Adicionar o tentilhão correto
    selectedFinches.push(correctFinch);

    // Embaralhar a ordem final
    const finalFinches = shuffleArray(selectedFinches);

    // Adicionar cada tentilhão ao container
    finalFinches.forEach((finch) => {
      const finchCard = document.createElement("div");
      finchCard.className = "finch-card";
      finchCard.dataset.finchId = finch.id;

      finchCard.innerHTML = `
                <div class="finch-image" style="background-image: url('${finch.image}')"></div>
                <div class="finch-info">
                    <h4>${finch.name}</h4>
                    <p><em>${finch.scientificName}</em></p>
                    <p>${finch.description}</p>
                </div>
            `;

      // Adicionar evento de clique
      finchCard.addEventListener("click", () => selectFinch(finch.id));

      finchesContainer.appendChild(finchCard);
    });

    // Adicionar botão de confirmação
    const confirmButton = document.createElement("button");
    confirmButton.id = "confirm-selection-btn";
    confirmButton.className = "confirm-btn";
    confirmButton.textContent = "Confirmar Seleção";
    confirmButton.disabled = true;

    confirmButton.addEventListener("click", checkAnswer);

    finchesContainer.appendChild(confirmButton);
  }

  function selectFinch(finchId) {
    // Remover seleção anterior
    const previousSelected = document.querySelector(".finch-card.selected");
    if (previousSelected) {
      previousSelected.classList.remove("selected");
    }

    // Selecionar novo tentilhão
    const selectedCard = document.querySelector(
      `.finch-card[data-finch-id="${finchId}"]`
    );
    if (selectedCard) {
      selectedCard.classList.add("selected");
      gameState.selectedFinchId = finchId;

      // Habilitar botão de confirmação
      const confirmButton = document.getElementById("confirm-selection-btn");
      if (confirmButton) {
        confirmButton.disabled = false;
      }
    }
  }

  function checkAnswer() {
    if (!gameState.selectedFinchId) return;

    const currentIslandData =
      gameState.islandOrder[gameState.currentIslandIndex];
    const selectedFinch = finches.find(
      (f) => f.id === gameState.selectedFinchId
    );
    const isCorrect =
      gameState.selectedFinchId === currentIslandData.correctFinch;

    // Mostrar feedback
    showFeedback(isCorrect, currentIslandData.foodType);

    // Atualizar pontuação
    if (isCorrect) {
      // Pontuação baseada no tempo restante e dificuldade
      const timeBonus = Math.floor(gameState.timeRemaining / 3);
      const difficultyMultiplier = currentIslandData.difficulty;
      const pointsEarned = 10 + timeBonus * difficultyMultiplier;

      gameState.score += pointsEarned;
      gameState.correctAnswers++;
    }

    // Atualizar displays
    updateDisplays();

    // Avançar para próxima ilha após um tempo
    setTimeout(() => {
      nextIsland();
    }, 2000);
  }

  function showFeedback(isCorrect, foodType) {
    // Mostrar overlay de feedback
    feedbackOverlay.style.display = "flex";

    if (isCorrect) {
      successFeedback.style.display = "block";
      errorFeedback.style.display = "none";
      successExplanation.textContent = adaptationExplanations[foodType].correct;
    } else {
      successFeedback.style.display = "none";
      errorFeedback.style.display = "block";
      errorExplanation.textContent = adaptationExplanations[foodType].incorrect;
    }

    // Pausar o timer durante o feedback
    clearInterval(gameState.timer);

    // Esconder overlay após um tempo
    setTimeout(() => {
      feedbackOverlay.style.display = "none";
    }, 2000);
  }

  function nextIsland() {
    // Avançar para próxima ilha
    gameState.currentIslandIndex++;

    // Verificar se o jogo acabou
    if (gameState.currentIslandIndex >= gameState.islandOrder.length) {
      endGame();
      return;
    }

    // Carregar próxima ilha
    loadCurrentIsland();

    // Resetar timer
    gameState.timeRemaining = 30;
    timerDisplay.textContent = gameState.timeRemaining;

    // Reiniciar timer
    startTimer();

    // Atualizar displays
    updateDisplays();

    // Exibir novo fato evolutivo
    evolutionInfo.textContent = getRandomFact();
  }

  function startTimer() {
    // Limpar timer anterior se existir
    if (gameState.timer) {
      clearInterval(gameState.timer);
    }

    // Iniciar novo timer
    gameState.timer = setInterval(() => {
      gameState.timeRemaining--;
      gameState.totalTime++;

      // Atualizar display
      timerDisplay.textContent = gameState.timeRemaining;

      // Verificar se o tempo acabou
      if (gameState.timeRemaining <= 0) {
        clearInterval(gameState.timer);

        // Mostrar feedback de tempo esgotado
        showFeedback(
          false,
          gameState.islandOrder[gameState.currentIslandIndex].foodType
        );

        // Avançar para próxima ilha após um tempo
        setTimeout(() => {
          nextIsland();
        }, 2000);
      }
    }, 1000);
  }

  function endGame() {
    // Parar timer
    clearInterval(gameState.timer);

    // Atualizar estado do jogo
    gameState.isGameActive = false;

    // Atualizar displays finais
    updateDisplays();

    // Definir mensagem de resultado
    const percentCorrect =
      (gameState.correctAnswers / gameState.islandOrder.length) * 100;

    if (percentCorrect >= 80) {
      gameResultMessage.textContent =
        "Excelente! Você é um especialista em evolução!";
      specificLessonDisplay.textContent = specificLessons[0];
    } else if (percentCorrect >= 50) {
      gameResultMessage.textContent =
        "Bom trabalho! Você compreendeu os conceitos básicos da evolução.";
      specificLessonDisplay.textContent = specificLessons[1];
    } else {
      gameResultMessage.textContent =
        "Continue tentando! A evolução é um conceito complexo que melhora com a prática.";
      specificLessonDisplay.textContent = specificLessons[2];
    }

    // Mostrar tela de fim de jogo
    showScreen(gameOverScreen);
  }

  function showScreen(screen) {
    // Esconder todas as telas
    startScreen.classList.remove("active");
    theoryScreen.classList.remove("active");
    gameScreen.classList.remove("active");
    gameOverScreen.classList.remove("active");

    // Mostrar a tela desejada
    screen.classList.add("active");
  }

  function getRandomFact() {
    const randomIndex = Math.floor(Math.random() * evolutionFacts.length);
    return evolutionFacts[randomIndex];
  }

  function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  // --- Configuração de Eventos ---

  // Eventos de clique nos botões
  startGameBtn.addEventListener("click", startGame);
  theoryBtn.addEventListener("click", () => showScreen(theoryScreen));
  backToGameBtn.addEventListener("click", () => showScreen(startScreen));
  restartBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  exitGameBtn.addEventListener("click", () => {
    window.location.href = "biologia.html";
  });

  // --- Inicialização ---
  // Mostrar tela inicial
  showScreen(startScreen);
});
