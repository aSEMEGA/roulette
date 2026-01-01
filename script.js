// Variables globales
let playerWallet = 100; // En milliers de FCFA
let bankWallet = 0; // En milliers de FCFA
let gameHistory = [];
let currentRound = 0;
let isSpinning = false;

// Éléments DOM
const betTypeSelect = document.getElementById('bet-type');
const betAmountInput = document.getElementById('bet-amount');
const spinButton = document.getElementById('spin-button');
const playerWalletElement = document.getElementById('player-wallet');
const bankWalletElement = document.getElementById('bank-wallet');
const lastResultElement = document.getElementById('last-result');
const resultTextElement = document.getElementById('result-text');
const currentBetTypeElement = document.getElementById('current-bet-type');
const currentBetAmountElement = document.getElementById('current-bet-amount');
const historyBody = document.getElementById('history-body');
const emptyHistoryElement = document.getElementById('empty-history');
const resultModal = document.getElementById('result-modal');
const closeModalButton = document.getElementById('close-modal');
const playAgainButton = document.getElementById('play-again');

// Éléments du modal
const modalTitle = document.getElementById('modal-title');
const modalIcon = document.getElementById('modal-icon');
const modalNumber = document.getElementById('modal-number');
const modalBet = document.getElementById('modal-bet');
const modalAmount = document.getElementById('modal-amount');
const modalResult = document.getElementById('modal-result');
const modalPlayerWallet = document.getElementById('modal-player-wallet');
const modalBankWallet = document.getElementById('modal-bank-wallet');

// Éléments de la roulette
const rouletteWheel = document.getElementById('roulette-wheel');
const rouletteBall = document.getElementById('roulette-ball');

// Configuration de la roulette
const rouletteNumbers = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 
    24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

// Numéros rouges à la roulette française
const redNumbers = [32, 19, 21, 25, 34, 27, 36, 30, 23, 5, 16, 1, 14, 9, 18, 7, 12, 3];

// Numéros noirs à la roulette française
const blackNumbers = [15, 4, 2, 17, 6, 13, 11, 8, 10, 24, 33, 20, 31, 22, 29, 28, 35, 26];

// Initialisation du jeu
function initGame() {
    // Créer la roulette visuelle
    createRouletteWheel();
    
    // Remplir les options de nombres (1 à 36) avec un format clair
    for (let i = 1; i <= 36; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = `Numéro ${i}`;
        betTypeSelect.appendChild(option);
    }
    
    // Mettre à jour l'affichage des portefeuilles
    updateWalletsDisplay();
    
    // Mettre à jour l'affichage du pari actuel
    updateCurrentBetDisplay();
    
    // Événements
    betTypeSelect.addEventListener('change', updateCurrentBetDisplay);
    betAmountInput.addEventListener('input', updateCurrentBetDisplay);
    
    // Boutons de mise rapide
    document.querySelectorAll('.amount-btn').forEach(button => {
        button.addEventListener('click', function() {
            const amount = parseInt(this.getAttribute('data-amount'));
            betAmountInput.value = amount;
            updateCurrentBetDisplay();
        });
    });
    
    // Bouton de lancement
    spinButton.addEventListener('click', spinRoulette);
    
    // Modal
    closeModalButton.addEventListener('click', closeModal);
    playAgainButton.addEventListener('click', closeModal);
    
    // Fermer le modal en cliquant à l'extérieur
    resultModal.addEventListener('click', function(e) {
        if (e.target === resultModal) {
            closeModal();
        }
    });
    
    // Mettre à jour l'affichage de l'historique
    updateHistoryDisplay();
}

// Créer la roulette visuelle avec les numéros
function createRouletteWheel() {
    rouletteWheel.innerHTML = '';
    
    // Ajouter le zéro (vert) au centre
    const zeroElement = document.createElement('div');
    zeroElement.className = 'number number-zero';
    zeroElement.textContent = '0';
    zeroElement.style.top = '50%';
    zeroElement.style.left = '50%';
    zeroElement.style.transform = 'translate(-50%, -50%)';
    rouletteWheel.appendChild(zeroElement);
    
    // Ajouter les autres numéros (1-36)
    const totalNumbers = 36;
    const radius = 130; // Distance du centre
    
    for (let i = 1; i <= totalNumbers; i++) {
        const angle = (i / totalNumbers) * 2 * Math.PI - Math.PI / 2;
        const x = 160 + radius * Math.cos(angle);
        const y = 160 + radius * Math.sin(angle);
        
        const numberElement = document.createElement('div');
        numberElement.className = 'number';
        numberElement.textContent = i;
        
        // Déterminer la couleur
        if (redNumbers.includes(i)) {
            numberElement.classList.add('number-red');
        } else if (blackNumbers.includes(i)) {
            numberElement.classList.add('number-black');
        }
        
        // Positionner le numéro
        numberElement.style.left = `${x}px`;
        numberElement.style.top = `${y}px`;
        
        // Rotation du texte pour qu'il soit lisible
        const textRotation = (angle * 180 / Math.PI) + 90;
        numberElement.style.transform = `translate(-50%, -50%) rotate(${textRotation}deg)`;
        numberElement.style.transformOrigin = '0 0';
        
        rouletteWheel.appendChild(numberElement);
    }
}

// Mettre à jour l'affichage des portefeuilles
function updateWalletsDisplay() {
    playerWalletElement.textContent = `${playerWallet * 1000} FCFA`;
    playerWalletElement.setAttribute('data-value', playerWallet);
    
    bankWalletElement.textContent = `${bankWallet * 1000} FCFA`;
    bankWalletElement.setAttribute('data-value', bankWallet);
}

// Mettre à jour l'affichage du pari actuel
function updateCurrentBetDisplay() {
    const selectedOption = betTypeSelect.options[betTypeSelect.selectedIndex];
    const betType = selectedOption.value;
    const betTypeText = selectedOption.text;
    const betAmount = parseInt(betAmountInput.value) || 0;
    
    // Mise à jour de l'affichage
    currentBetTypeElement.textContent = betTypeText;
    currentBetAmountElement.textContent = `${betAmount * 1000} FCFA`;
}

// Faire tourner la roulette
function spinRoulette() {
    if (isSpinning) return;
    
    const selectedOption = betTypeSelect.options[betTypeSelect.selectedIndex];
    const betType = selectedOption.value;
    const betTypeText = selectedOption.text;
    const betAmount = parseInt(betAmountInput.value) || 0;
    
    // Validation de la mise
    if (betAmount < 1) {
        alert("Veuillez entrer une mise valide (au moins 1)");
        return;
    }
    
    if (betAmount > playerWallet) {
        alert("Vous n'avez pas assez d'argent pour cette mise");
        return;
    }
    
    // Désactiver le bouton pendant l'animation
    isSpinning = true;
    spinButton.disabled = true;
    spinButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ROULETTE EN TRAIN DE TOURNER...';
    
    // Générer le résultat final (0-36)
    const finalResult = Math.floor(Math.random() * 37);
    
    // Calculer l'angle final pour la roulette
    // Chaque numéro a une position spécifique sur la roulette
    const numberIndex = rouletteNumbers.indexOf(finalResult);
    const anglePerNumber = 360 / 37; // 37 numéros sur la roulette
    const finalAngle = 360 * 5 + (numberIndex * anglePerNumber); // 5 tours + position du numéro
    
    // Position de la balle sur la roulette (distance du centre)
    const ballRadius = 140; // La balle tourne sur un cercle de rayon 140px
    
    // Animation de la roulette
    rouletteWheel.style.transition = 'transform 3s cubic-bezier(0.1, 0.8, 0.2, 1)';
    rouletteWheel.style.transform = `rotate(${finalAngle}deg)`;
    
    // Animation de la balle
    // La balle tourne dans le sens inverse pour un effet réaliste
    const ballRotation = -finalAngle * 1.5; // Plus rapide que la roulette
    rouletteBall.style.transition = 'transform 3s cubic-bezier(0.1, 0.8, 0.2, 1)';
    
    // Position initiale de la balle (haut de la roulette)
    const initialBallAngle = 0;
    const initialX = 160 + ballRadius * Math.cos(initialBallAngle * Math.PI / 180);
    const initialY = 160 + ballRadius * Math.sin(initialBallAngle * Math.PI / 180);
    
    // Position finale de la balle (près du numéro gagnant)
    const finalBallAngle = (numberIndex * anglePerNumber + 180) % 360; // Opposé au numéro gagnant
    const finalX = 160 + ballRadius * Math.cos(finalBallAngle * Math.PI / 180);
    const finalY = 160 + ballRadius * Math.sin(finalBallAngle * Math.PI / 180);
    
    // Animer la balle avec une trajectoire
    rouletteBall.animate([
        { 
            transform: `translate(-50%, -50%) rotate(0deg)`,
            left: `${initialX}px`,
            top: `${initialY}px`
        },
        { 
            transform: `translate(-50%, -50%) rotate(${ballRotation}deg)`,
            left: `${finalX}px`,
            top: `${finalY}px`
        }
    ], {
        duration: 3000,
        easing: 'cubic-bezier(0.1, 0.8, 0.2, 1)',
        fill: 'forwards'
    });
    
    // Après l'animation, afficher le résultat
    setTimeout(() => {
        // Afficher le résultat
        displayResult(finalResult, betType, betTypeText, betAmount);
        
        // Réactiver le bouton
        setTimeout(() => {
            isSpinning = false;
            spinButton.disabled = false;
            spinButton.innerHTML = '<i class="fas fa-play"></i> FAIRE TOURNER LA ROULETTE';
        }, 1000);
    }, 3000);
}

// Calculer le gain
function calculateWinnings(result, betType, betAmount) {
    // Convertir le résultat en nombre pour les comparaisons
    const resultNum = parseInt(result);
    
    // Cas 1: le résultat est 0
    if (resultNum === 0) {
        // Perte totale sauf si le joueur a parié sur le 0
        // Note: notre interface ne permet pas de parier sur le 0 directement
        return -betAmount; // Perte
    }
    
    // Cas 2: le joueur a parié sur un nombre spécifique
    // Note: betType est une chaîne, on la convertit en nombre pour la comparaison
    if (!isNaN(betType) && parseInt(betType) === resultNum) {
        return betAmount * 35; // Gain x35
    }
    
    // Cas 3: le joueur a parié sur pair
    if (betType === 'pair' && resultNum % 2 === 0 && resultNum !== 0) {
        return betAmount; // Gain x1 (mise + mise)
    }
    
    // Cas 4: le joueur a parié sur impair
    if (betType === 'impair' && resultNum % 2 === 1) {
        return betAmount; // Gain x1 (mise + mise)
    }
    
    // Cas 5: perte
    return -betAmount;
}

// Afficher le résultat
function displayResult(result, betType, betTypeText, betAmount) {
    // Calculer le gain
    const winnings = calculateWinnings(result, betType, betAmount);
    
    // Mettre à jour les portefeuilles
    playerWallet += winnings;
    bankWallet -= winnings; // La banque gagne quand le joueur perd
    
    // S'assurer que la banque ne devient pas négative
    if (bankWallet < 0) bankWallet = 0;
    
    // Mettre à jour l'affichage des portefeuilles
    updateWalletsDisplay();
    
    // Mettre à jour l'affichage du résultat
    lastResultElement.textContent = result;
    
    // Mettre en couleur le résultat selon pair/impair/zero
    if (result === 0) {
        lastResultElement.style.color = '#00b894'; // Vert pour le zéro
    } else if (result % 2 === 0) {
        lastResultElement.style.color = '#e74c3c'; // Rouge pour pair
    } else {
        lastResultElement.style.color = '#2c3e50'; // Noir pour impair
    }
    
    // Déterminer le texte du résultat
    let resultText = '';
    
    if (winnings > 0) {
        resultText = `Vous avez gagné ${winnings * 1000} FCFA !`;
        resultTextElement.style.color = '#55efc4';
    } else if (winnings < 0) {
        resultText = `Vous avez perdu ${Math.abs(winnings) * 1000} FCFA`;
        resultTextElement.style.color = '#ff7675';
    } else {
        resultText = 'Égalité';
        resultTextElement.style.color = '#74b9ff';
    }
    
    resultTextElement.textContent = resultText;
    
    // Ajouter à l'historique
    currentRound++;
    const historyEntry = {
        round: currentRound,
        betType: betTypeText,
        betAmount: betAmount,
        result: result,
        winnings: winnings,
        playerBalance: playerWallet
    };
    
    gameHistory.unshift(historyEntry); // Ajouter au début
    updateHistoryDisplay();
    
    // Afficher le modal avec les détails
    showResultModal(result, betTypeText, betAmount, winnings);
}

// Afficher le modal de résultat
function showResultModal(result, betTypeText, betAmount, winnings) {
    modalNumber.textContent = result;
    modalBet.textContent = betTypeText;
    modalAmount.textContent = `${betAmount * 1000} FCFA`;
    modalPlayerWallet.textContent = `${playerWallet * 1000} FCFA`;
    modalBankWallet.textContent = `${bankWallet * 1000} FCFA`;
    
    // Mettre en couleur le numéro dans le modal
    if (result === 0) {
        modalNumber.style.color = '#00b894';
    } else if (result % 2 === 0) {
        modalNumber.style.color = '#e74c3c';
    } else {
        modalNumber.style.color = '#2c3e50';
    }
    
    // Définir l'icône et le titre en fonction du résultat
    if (winnings > 0) {
        modalTitle.textContent = 'FÉLICITATIONS !';
        modalTitle.style.color = '#55efc4';
        modalIcon.innerHTML = '<i class="fas fa-trophy"></i>';
        modalIcon.style.color = '#55efc4';
        modalResult.textContent = `Gain: +${winnings * 1000} FCFA`;
        modalResult.style.color = '#55efc4';
    } else if (winnings < 0) {
        modalTitle.textContent = 'DOMMAGE...';
        modalTitle.style.color = '#ff7675';
        modalIcon.innerHTML = '<i class="fas fa-frown"></i>';
        modalIcon.style.color = '#ff7675';
        modalResult.textContent = `Perte: ${winnings * 1000} FCFA`;
        modalResult.style.color = '#ff7675';
    } else {
        modalTitle.textContent = 'ÉGALITÉ';
        modalTitle.style.color = '#74b9ff';
        modalIcon.innerHTML = '<i class="fas fa-handshake"></i>';
        modalIcon.style.color = '#74b9ff';
        modalResult.textContent = 'Pas de gain, pas de perte';
        modalResult.style.color = '#74b9ff';
    }
    
    // Afficher le modal
    resultModal.classList.add('active');
}

// Fermer le modal
function closeModal() {
    resultModal.classList.remove('active');
}

// Mettre à jour l'affichage de l'historique
function updateHistoryDisplay() {
    // Vider l'historique actuel
    historyBody.innerHTML = '';
    
    // Si l'historique est vide, afficher le message
    if (gameHistory.length === 0) {
        emptyHistoryElement.style.display = 'block';
        return;
    }
    
    // Cacher le message d'historique vide
    emptyHistoryElement.style.display = 'none';
    
    // Ajouter chaque entrée d'historique
    gameHistory.forEach(entry => {
        const row = document.createElement('tr');
        
        // Formater le gain/perte
        let winningsText = '';
        let winningsClass = '';
        
        if (entry.winnings > 0) {
            winningsText = `+${entry.winnings * 1000} FCFA`;
            winningsClass = 'win';
        } else if (entry.winnings < 0) {
            winningsText = `${entry.winnings * 1000} FCFA`;
            winningsClass = 'lose';
        } else {
            winningsText = '0 FCFA';
            winningsClass = 'draw';
        }
        
        // Déterminer la couleur du résultat
        let resultColor = '';
        if (entry.result === 0) {
            resultColor = 'green';
        } else if (entry.result % 2 === 0) {
            resultColor = 'red';
        } else {
            resultColor = 'black';
        }
        
        // Créer la ligne
        row.innerHTML = `
            <td>${entry.round}</td>
            <td>${entry.betType}</td>
            <td>${entry.betAmount * 1000} FCFA</td>
            <td><span class="result-badge" style="background-color: ${resultColor === 'green' ? '#00b894' : resultColor === 'red' ? '#e74c3c' : '#2c3e50'}">${entry.result}</span></td>
            <td class="${winningsClass}">${winningsText}</td>
            <td>${entry.playerBalance * 1000} FCFA</td>
        `;
        
        historyBody.appendChild(row);
    });
    
    // Ajouter du style pour les badges de résultat
    const existingStyle = document.querySelector('#history-styles');
    if (existingStyle) {
        existingStyle.remove();
    }
    
    const style = document.createElement('style');
    style.id = 'history-styles';
    style.textContent = `
        .result-badge {
            display: inline-block;
            width: 40px;
            height: 40px;
            line-height: 40px;
            text-align: center;
            border-radius: 50%;
            font-weight: 900;
            color: white;
            box-shadow: 0 2px 5px rgba(0,0,0,0.2);
        }
        
        .win {
            color: #55efc4;
            font-weight: 700;
        }
        
        .lose {
            color: #ff7675;
            font-weight: 700;
        }
        
        .draw {
            color: #74b9ff;
            font-weight: 700;
        }
    `;
    
    document.head.appendChild(style);
}

// Initialiser le jeu quand la page est chargée
document.addEventListener('DOMContentLoaded', initGame);