/*  Enhanced Speed Typing Pro
    - Added animations and interactive UI elements
    - Added theme toggle functionality
    - Implemented game over modal
    - Added sound effects and visual feedback
    - Optimized for mobile and desktop
    - Fixed word source toggle functionality
 */

// VARIABLES
let words = ['magic', 'journey', 'travel', 'explore', 'life', 
    'experience', 'happiness', 'gratitude', 'discipline', 'exercise', 
    'workout', 'friendship', 'practice', 'routine', 'morning', 'reading', 
    'books', 'education', 'amour', 'delibrate', 'protein', 'partner',
    'empathy', 'concert', 'patience', 'humor', 'resilience', 'confidence',
    'consistency', 'appreciation', 'literature', 'meaning', 'humble',
    'province', 'flight', 'alchemy', 'intense', 'adorable', 'swoon', 'stunning',
    'sensational', 'provocative', 'apocalypse', 'compliance', 'meticulous',
    'replicate', 'relentless', 'pursuit', 'proactive', 'astounding',
    'delightful', 'legitimate', 'mesmerizing', 'polarizing', 'validate'];
    
const levels = {
    easy: 5,
    medium: 3,
    hard: 2
};
let currentLevel = levels.easy;
let timeCount = currentLevel + 1, scoreCount = 0, isPlaying = true, wordDisplayed = '';
let highScoreCount = localStorage.getItem('highScore') || 0;
let isUsingAPI = false;
let isDarkTheme = true;
let countdownInterval, gameStatusInterval;

// DOM ELEMENTS
let currentWord, inputWord, time, timeLeft, score, highScore, message, 
    difficultyLevel, wordSourceToggle, wordSourceLabel, themeToggle, 
    instructionsToggle, instructionsContent, gameOverModal, finalScore, 
    finalHighScore, modalMessage, playAgainBtn;

// AUDIO ELEMENTS  
let correctSound, wrongSound, gameOverSound;

// Initialize when DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize DOM elements
    currentWord = document.querySelector('#current-word');
    inputWord = document.querySelector('#input-word');
    time = document.querySelector('#seconds');
    timeLeft = document.querySelector('#time-left');
    score = document.querySelector('#score');
    highScore = document.querySelector('#high-score');
    message = document.querySelector('#message');
    difficultyLevel = document.querySelector('#difficulty');
    wordSourceToggle = document.querySelector('#word-source');
    wordSourceLabel = document.querySelector('#word-source-label');
    themeToggle = document.querySelector('#theme-icon');
    instructionsToggle = document.querySelector('#instructions-toggle');
    instructionsContent = document.querySelector('.instructions-content');
    gameOverModal = document.querySelector('#game-over-modal');
    finalScore = document.querySelector('#final-score');
    finalHighScore = document.querySelector('#final-high-score');
    modalMessage = document.querySelector('#modal-message');
    playAgainBtn = document.querySelector('#play-again');

    // Initialize audio elements
    correctSound = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-software-interface-back-2575.mp3');
    wrongSound = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3');
    gameOverSound = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-retro-arcade-game-over-470.mp3');

    // Initialize default state for toggle switch
    wordSourceToggle.checked = isUsingAPI;
    updateWordSourceLabel();

    // Add event listeners
    inputWord.addEventListener('input', startMatch);
    difficultyLevel.addEventListener('change', changeLevel);
    wordSourceToggle.addEventListener('change', toggleWordSource);
    themeToggle.addEventListener('click', toggleTheme);
    instructionsToggle.addEventListener('click', toggleInstructions);
    playAgainBtn.addEventListener('click', restartGame);

    // Initialize the game
    init();
});

// FUNCTIONS
async function init() {
    // Initialize highscore
    highScoreCount = localStorage.getItem('highScore') || 0;
    highScore.textContent = highScoreCount;
    
    // Set time display
    time.textContent = currentLevel;
    timeLeft.textContent = currentLevel;
    
    // Reset game state
    scoreCount = 0;
    score.textContent = '0';
    isPlaying = true;
    message.textContent = '';
    message.classList.remove('visible', 'success', 'error');
    
    // Reset input
    inputWord.value = '';
    inputWord.style.borderColor = '';
    
    // Show first word with animation
    await showWord();
    
    // Clear any existing intervals
    clearInterval(countdownInterval);
    clearInterval(gameStatusInterval);
    
    // Start countdown
    timeCount = currentLevel + 1;
    countdownInterval = setInterval(countdown, 1000);
    
    // Check game status
    gameStatusInterval = setInterval(checkStatus, 100);
    
    // Focus input
    inputWord.focus();
    
    // Hide game over modal
    gameOverModal.classList.remove('active');
    
    // Ensure word source toggle label is correct
    updateWordSourceLabel();
}

function toggleWordSource() {
    // This function is triggered when the toggle is clicked
    isUsingAPI = this.checked;
    console.log("Word source toggled. Using API:", isUsingAPI);
    
    // Update the label text
    updateWordSourceLabel();

    // Reset game state
    resetGame();
    
    // Show new word
    showWord();
    
    // Focus input
    inputWord.focus();
}

function resetGame() {
    // Reset score
    scoreCount = 0;
    score.textContent = '0';
    
    // Reset timer
    timeCount = currentLevel + 1;
    timeLeft.textContent = timeCount;
    
    // Reset message
    message.textContent = '';
    message.classList.remove('visible', 'success', 'error');
    
    // Reset input
    inputWord.value = '';
    inputWord.style.borderColor = '';
    
    // Reset game state
    isPlaying = true;
    
    // Clear existing intervals
    clearInterval(countdownInterval);
    clearInterval(gameStatusInterval);
    
    // Restart countdown
    countdownInterval = setInterval(countdown, 1000);
    
    // Check game status
    gameStatusInterval = setInterval(checkStatus, 100);
}

async function showWord() {
    // Display loading state
    currentWord.textContent = '...';
    currentWord.style.opacity = '0.5';
    
    // Show loading message if using API
    if (isUsingAPI) {
        message.textContent = 'Fetching word...';
        message.classList.add('visible');
    } else {
        message.classList.remove('visible');
    }

    try {
        if (isUsingAPI) {
            // Get word from API
            console.log("Fetching word from API...");
            try {
                const word = await fetchWordWithRetry(3);
                if (word) {
                    console.log("Word fetched:", word);
                    wordDisplayed = word;
                } else {
                    console.warn("API failed, using fallback word");
                    wordDisplayed = words[Math.floor(Math.random() * words.length)];
                }
            } catch (error) {
                console.error("Error fetching from API:", error);
                wordDisplayed = words[Math.floor(Math.random() * words.length)];
            }
        } else {
            // Get word from local list
            const randomIndex = Math.floor(Math.random() * words.length);
            wordDisplayed = words[randomIndex];
            console.log("Local word selected:", wordDisplayed);
        }

        // Reset animation
        currentWord.style.animation = 'none';
        currentWord.offsetHeight; // Trigger reflow
        currentWord.style.animation = 'wordAppear 0.5s ease-out';

        // Display the word
        currentWord.textContent = wordDisplayed;
        currentWord.style.opacity = '1';
        
        // Clear message
        message.classList.remove('visible');
    } catch (error) {
        console.error('Error showing word:', error);
        
        // Fallback to first word in list
        wordDisplayed = words[0];
        currentWord.textContent = wordDisplayed;
        currentWord.style.opacity = '1';
        
        // Show error message
        message.textContent = 'Failed to get word, using fallback word.';
        message.classList.add('visible', 'error');
        setTimeout(() => message.classList.remove('visible'), 3000);
    }
}

async function fetchWordWithRetry(maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            console.log(`API attempt ${i+1}/${maxRetries}`);
            
            const response = await fetch('https://random-word-api.herokuapp.com/word');
            
            if (!response.ok) {
                throw new Error(`HTTP error: ${response.status}`);
            }
            
            const data = await response.json();
            console.log("API response:", data);
            
            if (data && Array.isArray(data) && data.length > 0 && typeof data[0] === 'string') {
                return data[0];
            }
            
            console.warn("Invalid API response format");
            throw new Error('Invalid API response');
        } catch (error) {
            console.error(`API attempt ${i+1} failed:`, error);
            
            if (i === maxRetries - 1) {
                console.error('API failed after all retries');
                return null;
            }
            
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    }
    
    console.error("All API attempts failed");
    return null;
}

function countdown() {
    if (timeCount > 0) {
        timeCount--;
        timeLeft.textContent = timeCount;
        
        // Update the countdown ring animation
        const progressPercent = (timeCount / (currentLevel + 1)) * 100;
        document.querySelector('.countdown-ring').style.background = 
            `conic-gradient(var(--primary) ${progressPercent}%, transparent ${progressPercent}%)`;
        
        // Visual warning when time is running out
        if (timeCount <= 2) {
            timeLeft.style.color = 'var(--danger)';
            document.querySelector('.countdown-ring').style.borderColor = 'var(--danger)';
        } else {
            timeLeft.style.color = '';
            document.querySelector('.countdown-ring').style.borderColor = 'var(--primary)';
        }
    } else if (timeCount === 0) {
        isPlaying = false;
    }
}

function checkStatus() {
    if (!isPlaying && timeCount === 0) {
        // Play game over sound
        gameOverSound.play();
        
        // Show game over message
        message.textContent = 'Time Up!!';
        message.classList.add('visible', 'error');
        
        // Show game over modal
        gameOverModal.classList.add('active');
        finalScore.textContent = scoreCount;
        finalHighScore.textContent = highScoreCount;
        
        // Check for new high score
        if (scoreCount > highScoreCount) {
            highScoreCount = scoreCount;
            localStorage.setItem('highScore', highScoreCount);
            highScore.textContent = highScoreCount;
            
            modalMessage.textContent = 'New High Score! Congratulations!';
            modalMessage.classList.add('new-high-score');
        } else {
            modalMessage.textContent = '';
            modalMessage.classList.remove('new-high-score');
        }
        
        // Reset score
        scoreCount = 0;
    }
}

function startMatch() {
    const userInput = this.value.trim().toLowerCase();
    const currentWordText = wordDisplayed.toLowerCase();
    
    // Check for partial match for real-time feedback
    if (currentWordText.startsWith(userInput)) {
        this.style.borderColor = 'var(--success)';
        message.classList.remove('error');
        
        // Show visual cue for correct match progress
        if (userInput.length > 0) {
            message.textContent = 'Typing...';
            message.classList.add('visible', 'success');
        } else {
            message.classList.remove('visible');
        }
    } else if (userInput.length > 0) {
        this.style.borderColor = 'var(--danger)';
        message.textContent = 'Incorrect!';
        message.classList.add('visible', 'error');
    } else {
        this.style.borderColor = '';
        message.classList.remove('visible');
    }
    
    // Check for exact match
    if (userInput === currentWordText) {
        // Play correct sound
        correctSound.play();
        
        // Visual feedback
        this.style.borderColor = '';
        isPlaying = true;
        message.textContent = 'Correct!!';
        message.classList.add('visible', 'success');
        this.value = '';
        
        // Increase and update score with animation
        scoreCount++;
        score.textContent = scoreCount;
        score.classList.add('flash-score');
        setTimeout(() => score.classList.remove('flash-score'), 500);
        
        // Update high score if needed
        if (scoreCount > highScoreCount) {
            highScoreCount = scoreCount;
            localStorage.setItem('highScore', highScoreCount);
            highScore.textContent = highScoreCount;
            highScore.classList.add('flash-score');
            setTimeout(() => highScore.classList.remove('flash-score'), 500);
        }
        
        // Reset timer
        timeCount = currentLevel + 1;
        
        // Show next word
        showWord();
    }
}

function changeLevel() {
    const level = this.options[this.selectedIndex].value.toLowerCase();
    
    inputWord.focus();
    scoreCount = 0;
    score.textContent = '0';
    message.textContent = '';
    message.classList.remove('visible');
    inputWord.value = '';
    inputWord.style.borderColor = '';
    isPlaying = true;
    
    // Set level
    switch(level) {
        case 'medium':
            currentLevel = levels.medium;
            break;
        case 'hard':
            currentLevel = levels.hard;
            break;
        default:
            currentLevel = levels.easy;
    }
    
    // Update UI
    time.textContent = currentLevel;
    timeCount = currentLevel + 1;
    timeLeft.textContent = timeCount;
    
    // Reset countdown ring
    document.querySelector('.countdown-ring').style.background = '';
    
    // Get a new word
    showWord();
}

function updateWordSourceLabel() {
    if (wordSourceLabel) {
        wordSourceLabel.textContent = isUsingAPI ? 'API' : 'Local';
        console.log("Word source label updated to:", wordSourceLabel.textContent);
    }
}

function toggleTheme() {
    isDarkTheme = !isDarkTheme;
    
    if (isDarkTheme) {
        document.body.classList.remove('light-theme');
        document.body.classList.add('dark-theme');
        themeToggle.classList.remove('fa-sun');
        themeToggle.classList.add('fa-moon');
    } else {
        document.body.classList.remove('dark-theme');
        document.body.classList.add('light-theme');
        themeToggle.classList.remove('fa-moon');
        themeToggle.classList.add('fa-sun');
    }
}

function toggleInstructions() {
    instructionsContent.classList.toggle('open');
    
    // Toggle icon
    if (instructionsContent.classList.contains('open')) {
        instructionsToggle.innerHTML = '<i class="fas fa-chevron-up"></i>';
    } else {
        instructionsToggle.innerHTML = '<i class="fas fa-chevron-down"></i>';
    }
}

function restartGame() {
    init();
}

// Add CSS class for animation
document.head.insertAdjacentHTML('beforeend', `
<style>
.flash-score {
    animation: flashAnimation 0.5s ease;
}
@keyframes flashAnimation {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.3); color: var(--success); }
}
</style>
`);