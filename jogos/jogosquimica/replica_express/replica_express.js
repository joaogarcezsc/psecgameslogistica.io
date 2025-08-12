/**
 * Réplica Express - O Jogo das Soluções Perfumadas Reais
 * PSEC Games - Química
 *
 * Este jogo ensina conceitos de soluções químicas e concentração percentual (% v/v)
 * através da reprodução de perfumes reais.
 */

document.addEventListener("DOMContentLoaded", () => {
  // --- Elementos DOM ---
  const startScreen = document.getElementById("start-screen");
  const theoryScreen = document.getElementById("theory-screen");
  const gameScreen = document.getElementById("game-screen");
  const feedbackScreen = document.getElementById("feedback-screen");
  const gameOverScreen = document.getElementById("game-over-screen");

  const startGameBtn = document.getElementById("start-game-btn");
  const theoryBtn = document.getElementById("theory-btn");
  const backToGameBtn = document.getElementById("back-to-game-btn");
  const restartBtn = document.getElementById("restart-btn");
  const playAgainBtn = document.getElementById("play-again-btn");
  const exitGameBtn = document.getElementById("exit-game-btn");

  const perfumeDisplay = document.getElementById("perfume-display");
  const totalPerfumesDisplay = document.getElementById(
    "total-perfumes-display"
  );
  const scoreDisplay = document.getElementById("score-display");
  const finalScoreDisplay = document.getElementById("final-score");
  const correctAnswersDisplay = document.getElementById("correct-answers");
  const totalQuestionsDisplay = document.getElementById("total-questions");
  const gameResultMessage = document.getElementById("game-result-message");
  const specificLessonDisplay = document.getElementById("specific-lesson");

  const perfumeName = document.getElementById("perfume-name");
  const perfumeBrand = document.getElementById("perfume-brand");
  const perfumeType = document.getElementById("perfume-type");
  const perfumeConcentration = document.getElementById("perfume-concentration");

  const essenceVolumeInput = document.getElementById("essence-volume");
  const cosolventVolumeInput = document.getElementById("cosolvent-volume");
  const alcoholVolumeInput = document.getElementById("alcohol-volume");
  const totalVolumeDisplay = document.getElementById("total-volume-display");
  const volumeWarning = document.getElementById("volume-warning");
  const checkAnswerBtn = document.getElementById("check-answer-btn");

  const correctFeedback = document.getElementById("correct-feedback");
  const incorrectFeedback = document.getElementById("incorrect-feedback");
  const correctPerfumeName = document.getElementById("correct-perfume-name");
  const incorrectPerfumeName = document.getElementById(
    "incorrect-perfume-name"
  );
  const correctConcentration = document.getElementById("correct-concentration");
  const incorrectConcentration = document.getElementById(
    "incorrect-concentration"
  );
  const correctEssenceCalc = document.getElementById("correct-essence-calc");
  const incorrectEssenceCalc = document.getElementById(
    "incorrect-essence-calc"
  );
  const correctEssenceResult = document.getElementById(
    "correct-essence-result"
  );
  const incorrectEssenceResult = document.getElementById(
    "incorrect-essence-result"
  );
  const correctEssenceResult2 = document.getElementById(
    "correct-essence-result2"
  );
  const incorrectEssenceResult2 = document.getElementById(
    "incorrect-essence-result2"
  );
  const correctAlcoholCalc = document.getElementById("correct-alcohol-calc");
  const incorrectAlcoholCalc = document.getElementById(
    "incorrect-alcohol-calc"
  );
  const correctAlcoholResult = document.getElementById(
    "correct-alcohol-result"
  );
  const incorrectAlcoholResult = document.getElementById(
    "incorrect-alcohol-result"
  );

  const userEssence = document.getElementById("user-essence");
  const userCosolvent = document.getElementById("user-cosolvent");
  const userAlcohol = document.getElementById("user-alcohol");

  const essenceBar = document.getElementById("essence-bar");
  const cosolventBar = document.getElementById("cosolvent-bar");
  const alcoholBar = document.getElementById("alcohol-bar");

  const nextPerfumeBtn = document.getElementById("next-perfume-btn");
  const tryAgainBtn = document.getElementById("try-again-btn");
  const chemistryTip = document.getElementById("chemistry-tip");

  // --- Dados do Jogo ---

  // Perfumes disponíveis
  const perfumes = [
    {
      id: "essencial_oud",
      name: "Essencial Oud",
      brand: "Natura",
      type: "Eau de Parfum",
      concentration: 18,
    },
    {
      id: "far_away",
      name: "Far Away",
      brand: "Avon",
      type: "Eau de Parfum",
      concentration: 15,
    },
    {
      id: "egeo_dolce",
      name: "Egeo Dolce",
      brand: "O Boticário",
      type: "Eau de Toilette",
      concentration: 10,
    },
    {
      id: "malbec",
      name: "Malbec",
      brand: "O Boticário",
      type: "Eau de Toilette",
      concentration: 12,
    },
    {
      id: "kaiak_aventura",
      name: "Kaiak Aventura",
      brand: "Natura",
      type: "Eau de Cologne",
      concentration: 5,
    },
    {
      id: "ferrari_black",
      name: "Ferrari Black",
      brand: "Ferrari",
      type: "Eau de Toilette",
      concentration: 8,
    },
    {
      id: "floratta_rose",
      name: "Floratta Rose",
      brand: "O Boticário",
      type: "Eau de Toilette",
      concentration: 10,
    },
  ];

  // Dicas de química
  const chemistryTips = [
    "Lembre-se que a concentração percentual (% v/v) representa o volume do soluto em 100 mL de solução. Para calcular o volume em 10 mL, divida por 10.",
    "O co-solvente (propilenoglicol ou glicerina) é sempre 2% do volume total, ou seja, 0,2 mL para uma solução de 10 mL.",
    "O volume de álcool é calculado subtraindo do volume total (10 mL) a soma dos volumes de essência e co-solvente.",
    "Eau de Parfum tem maior concentração de essência (15-20%), seguido por Eau de Toilette (8-15%) e Eau de Cologne (3-8%).",
    "Verifique se o volume total da sua solução é exatamente 10 mL. Qualquer diferença afetará a concentração final do perfume.",
    "A precisão é fundamental em química. Calcule os volumes com uma casa decimal para maior exatidão.",
  ];

  // Lições específicas baseadas no desempenho
  const specificLessons = [
    "Você demonstrou excelente compreensão do cálculo de concentrações em soluções. Esta habilidade é fundamental não apenas na perfumaria, mas em diversas áreas da química analítica e industrial.",
    "Você compreendeu bem os conceitos básicos de soluções e concentrações. Continue praticando para aperfeiçoar seus cálculos e entender aplicações mais complexas.",
    "Você está começando a entender os conceitos de soluções e concentrações. Com mais prática, você dominará estes cálculos fundamentais para a química.",
  ];

  // --- Estado do Jogo ---
  const gameState = {
    currentPerfumeIndex: 0,
    score: 0,
    correctAnswers: 0,
    perfumeOrder: [],
    attempts: 0,
  };

  // --- Funções do Jogo ---
  function startGame() {
    // Resetar estado do jogo
    gameState.currentPerfumeIndex = 0;
    gameState.score = 0;
    gameState.correctAnswers = 0;
    gameState.attempts = 0;

    // Embaralhar perfumes
    gameState.perfumeOrder = shuffleArray([...perfumes]);

    // Atualizar displays
    updateDisplays();

    // Mostrar tela do jogo
    showScreen(gameScreen);

    // Carregar primeiro perfume
    loadCurrentPerfume();

    // Exibir dica química aleatória
    chemistryTip.textContent = getRandomTip();
  }

  function updateDisplays() {
    perfumeDisplay.textContent = gameState.currentPerfumeIndex + 1;
    totalPerfumesDisplay.textContent = gameState.perfumeOrder.length;
    scoreDisplay.textContent = gameState.score;

    finalScoreDisplay.textContent = gameState.score;
    correctAnswersDisplay.textContent = gameState.correctAnswers;
    totalQuestionsDisplay.textContent = gameState.perfumeOrder.length;
  }

  function loadCurrentPerfume() {
    const currentPerfume =
      gameState.perfumeOrder[gameState.currentPerfumeIndex];

    // Atualizar informações do perfume
    perfumeName.textContent = currentPerfume.name;
    perfumeBrand.textContent = currentPerfume.brand;
    perfumeType.textContent = currentPerfume.type;
    perfumeConcentration.textContent = currentPerfume.concentration + "%";

    // Limpar campos de entrada
    essenceVolumeInput.value = "";
    cosolventVolumeInput.value = "";
    alcoholVolumeInput.value = "";
    totalVolumeDisplay.textContent = "0.0";

    // Esconder aviso de volume
    volumeWarning.style.display = "none";

    // Desabilitar botão de verificação
    checkAnswerBtn.disabled = true;
  }

  function updateTotalVolume() {
    const essenceVolume = parseFloat(essenceVolumeInput.value) || 0;
    const cosolventVolume = parseFloat(cosolventVolumeInput.value) || 0;
    const alcoholVolume = parseFloat(alcoholVolumeInput.value) || 0;

    const totalVolume = essenceVolume + cosolventVolume + alcoholVolume;
    totalVolumeDisplay.textContent = totalVolume.toFixed(1);

    // Verificar se o volume total é 10 mL
    if (Math.abs(totalVolume - 10) < 0.1) {
      volumeWarning.style.display = "none";
      checkAnswerBtn.disabled = false;
    } else {
      volumeWarning.style.display = "block";
      checkAnswerBtn.disabled = true;
    }
  }

  function checkAnswer() {
    const currentPerfume =
      gameState.perfumeOrder[gameState.currentPerfumeIndex];

    // Obter valores inseridos pelo usuário
    const userEssenceVolume = parseFloat(essenceVolumeInput.value) || 0;
    const userCosolventVolume = parseFloat(cosolventVolumeInput.value) || 0;
    const userAlcoholVolume = parseFloat(alcoholVolumeInput.value) || 0;

    // Calcular valores corretos
    const correctEssenceVolume = (currentPerfume.concentration / 100) * 10;
    const correctCosolventVolume = 0.2; // 2% de 10 mL
    const correctAlcoholVolume =
      10 - (correctEssenceVolume + correctCosolventVolume);

    // Verificar se a resposta está correta (com margem de erro de 0.1 mL)
    const isEssenceCorrect =
      Math.abs(userEssenceVolume - correctEssenceVolume) < 0.1;
    const isCosolventCorrect =
      Math.abs(userCosolventVolume - correctCosolventVolume) < 0.1;
    const isAlcoholCorrect =
      Math.abs(userAlcoholVolume - correctAlcoholVolume) < 0.1;

    const isCorrect =
      isEssenceCorrect && isCosolventCorrect && isAlcoholCorrect;

    // Incrementar tentativas
    gameState.attempts++;

    // Mostrar feedback
    showFeedback(
      isCorrect,
      currentPerfume,
      userEssenceVolume,
      userCosolventVolume,
      userAlcoholVolume
    );

    // Atualizar pontuação se correto
    if (isCorrect) {
      // Pontuação baseada no número de tentativas
      const pointsEarned = Math.max(10 - (gameState.attempts - 1) * 2, 1);
      gameState.score += pointsEarned;
      gameState.correctAnswers++;
      gameState.attempts = 0; // Resetar tentativas para o próximo perfume
    }

    // Atualizar displays
    updateDisplays();
  }

  function showFeedback(
    isCorrect,
    perfume,
    userEssenceVolume,
    userCosolventVolume,
    userAlcoholVolume
  ) {
    // Calcular valores corretos
    const correctEssenceVolume = (perfume.concentration / 100) * 10;
    const correctCosolventVolume = 0.2; // 2% de 10 mL
    const correctAlcoholVolume =
      10 - (correctEssenceVolume + correctCosolventVolume);

    // Preencher informações de feedback
    if (isCorrect) {
      correctPerfumeName.textContent = perfume.name;
      correctConcentration.textContent = perfume.concentration;
      correctEssenceCalc.textContent = correctEssenceVolume.toFixed(1);
      correctEssenceResult.textContent = correctEssenceVolume.toFixed(1);
      correctEssenceResult2.textContent = correctEssenceVolume.toFixed(1);
      correctAlcoholCalc.textContent = correctAlcoholVolume.toFixed(1);
      correctAlcoholResult.textContent = correctAlcoholVolume.toFixed(1);

      // Atualizar barras de visualização
      essenceBar.style.width = correctEssenceVolume * 10 + "%";
      cosolventBar.style.width = correctCosolventVolume * 10 + "%";
      alcoholBar.style.width = correctAlcoholVolume * 10 + "%";

      // Mostrar feedback correto
      correctFeedback.style.display = "block";
      incorrectFeedback.style.display = "none";
    } else {
      incorrectPerfumeName.textContent = perfume.name;
      incorrectConcentration.textContent = perfume.concentration;
      incorrectEssenceCalc.textContent = correctEssenceVolume.toFixed(1);
      incorrectEssenceResult.textContent = correctEssenceVolume.toFixed(1);
      incorrectEssenceResult2.textContent = correctEssenceVolume.toFixed(1);
      incorrectAlcoholCalc.textContent = correctAlcoholVolume.toFixed(1);
      incorrectAlcoholResult.textContent = correctAlcoholVolume.toFixed(1);

      // Atualizar valores do usuário
      userEssence.textContent = userEssenceVolume.toFixed(1);
      userCosolvent.textContent = userCosolventVolume.toFixed(1);
      userAlcohol.textContent = userAlcoholVolume.toFixed(1);

      // Mostrar feedback incorreto
      correctFeedback.style.display = "none";
      incorrectFeedback.style.display = "block";
    }

    // Mostrar tela de feedback
    showScreen(feedbackScreen);
  }

  function nextPerfume() {
    // Avançar para próximo perfume
    gameState.currentPerfumeIndex++;

    // Verificar se o jogo acabou
    if (gameState.currentPerfumeIndex >= gameState.perfumeOrder.length) {
      endGame();
      return;
    }

    // Carregar próximo perfume
    loadCurrentPerfume();

    // Atualizar displays
    updateDisplays();

    // Exibir nova dica química
    chemistryTip.textContent = getRandomTip();

    // Mostrar tela do jogo
    showScreen(gameScreen);
  }

  function endGame() {
    // Atualizar displays finais
    updateDisplays();

    // Definir mensagem de resultado
    const percentCorrect =
      (gameState.correctAnswers / gameState.perfumeOrder.length) * 100;

    if (percentCorrect >= 80) {
      gameResultMessage.textContent =
        "Excelente! Você é um químico perfumista de primeira classe!";
      specificLessonDisplay.textContent = specificLessons[0];
    } else if (percentCorrect >= 50) {
      gameResultMessage.textContent =
        "Bom trabalho! Você compreendeu os conceitos básicos de soluções.";
      specificLessonDisplay.textContent = specificLessons[1];
    } else {
      gameResultMessage.textContent =
        "Continue praticando! A química de soluções melhora com a prática.";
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
    feedbackScreen.classList.remove("active");
    gameOverScreen.classList.remove("active");

    // Mostrar a tela desejada
    screen.classList.add("active");
  }

  function getRandomTip() {
    const randomIndex = Math.floor(Math.random() * chemistryTips.length);
    return chemistryTips[randomIndex];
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
    window.location.href = "quimica.html";
  });

  // Eventos para os campos de entrada
  essenceVolumeInput.addEventListener("input", updateTotalVolume);
  cosolventVolumeInput.addEventListener("input", updateTotalVolume);
  alcoholVolumeInput.addEventListener("input", updateTotalVolume);

  // Eventos para os botões de feedback
  checkAnswerBtn.addEventListener("click", checkAnswer);
  nextPerfumeBtn.addEventListener("click", nextPerfume);
  tryAgainBtn.addEventListener("click", () => showScreen(gameScreen));

  // --- Inicialização ---
  // Mostrar tela inicial
  showScreen(startScreen);
});
