const quizData = [
    {
        type: 'single',
        question: 'Which planet is known as the Red Planet?',
        hint: 'It is the fourth planet from the Sun.',
        options: ['Earth', 'Mars', 'Jupiter', 'Saturn'],
        answer: 'Mars'
    },
    {
        type: 'multi',
        question: 'Which of the following are primary colors?',
        hint: 'Select all that apply.',
        options: ['Red', 'Green', 'Blue', 'Yellow'],
        answer: ['Red', 'Blue', 'Yellow'] // In traditional art context. For RGB it's Red Green Blue. Let's use RGB for web context.
    },
    {
        type: 'fill_in_blank',
        question: 'The chemical symbol for water is ___.',
        hint: 'It contains 2 Hydrogen and 1 Oxygen atom.',
        answer: 'H2O'
    },
    {
        type: 'single',
        question: 'What is the largest ocean on Earth?',
        hint: 'It covers more than 30% of the Earth\'s surface.',
        options: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'],
        answer: 'Pacific Ocean'
    },
    {
        type: 'multi',
        question: 'Which of these are programming languages?',
        hint: 'Select all that apply.',
        options: ['Python', 'Cobra', 'HTML', 'Java'],
        answer: ['Python', 'Java'] // HTML is markup, Cobra is a language, but let's stick to common ones so the user gets it easily.
    }
];

// Re-adjusting the data slightly for clarity 
quizData[1].answer = ['Red', 'Green', 'Blue']; // Context: Additive Primary Colors (light)
quizData[1].hint = 'Select all that apply (Additive colors in light / RGB).';
quizData[4].options = ['Python', 'HTML', 'Java', 'CSS'];
quizData[4].answer = ['Python', 'Java'];

// DOM Elements
const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');

const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');

const questionTracker = document.getElementById('current-q-num');
const totalQNum = document.getElementById('total-q-num');
const progressBar = document.getElementById('progress-bar');

const questionText = document.getElementById('question-text');
const questionHint = document.getElementById('question-hint');
const optionsContainer = document.getElementById('options-container');
const feedbackMsg = document.getElementById('feedback-msg');

const scoreText = document.getElementById('score-text');
const scoreTotal = document.querySelector('.score-total');
const resultMsg = document.getElementById('result-msg');

const card = document.getElementById('card');
const scene = document.getElementById('scene');

// State
let currentQuestionIndex = 0;
let score = 0;
let answered = false;
let selectedOptions = [];

// Initialization
totalQNum.innerText = quizData.length;

// 3D Tilt Effect Setup
scene.addEventListener('mousemove', (e) => {
    const rect = scene.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within the element
    const y = e.clientY - rect.top; // y position within the element
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -15; // Max 15 degree rotation
    const rotateY = ((x - centerX) / centerX) * 15;
    
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
});

scene.addEventListener('mouseleave', () => {
    card.style.transform = `rotateX(0deg) rotateY(0deg)`;
    card.style.transition = 'transform 0.5s ease-out';
});

scene.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s ease-out';
});

// Event Listeners
startBtn.addEventListener('click', startQuiz);
nextBtn.addEventListener('click', handleNextBtn);
restartBtn.addEventListener('click', resetQuiz);

// Functions
function startQuiz() {
    startScreen.classList.remove('visible');
    startScreen.classList.add('hidden');
    
    setTimeout(() => {
        quizScreen.classList.remove('hidden');
        quizScreen.classList.add('visible');
        loadQuestion();
    }, 300); // Wait for half flip
}

function loadQuestion() {
    answered = false;
    selectedOptions = [];
    nextBtn.innerText = 'Submit Answer';
    nextBtn.disabled = true;
    feedbackMsg.innerText = '';
    feedbackMsg.className = 'feedback-msg'; // Reset class
    
    const q = quizData[currentQuestionIndex];
    
    questionTracker.innerText = currentQuestionIndex + 1;
    progressBar.style.width = `${((currentQuestionIndex) / quizData.length) * 100}%`;
    
    questionText.innerText = q.question;
    questionHint.innerText = q.hint || '';
    
    optionsContainer.innerHTML = '';
    
    if (q.type === 'single') {
        q.options.forEach((opt) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.innerText = opt;
            btn.onclick = () => selectSingleOption(btn, opt);
            optionsContainer.appendChild(btn);
        });
    } else if (q.type === 'multi') {
        q.options.forEach((opt) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.innerText = opt;
            btn.innerHTML = `<span class="checkbox-indicator" style="width:20px;height:20px;border:2px solid rgba(255,255,255,0.4);border-radius:4px;margin-right:10px;display:inline-block;vertical-align:middle;"></span>${opt}`;
            btn.onclick = () => selectMultiOption(btn, opt);
            optionsContainer.appendChild(btn);
        });
    } else if (q.type === 'fill_in_blank') {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'fill-blank-input';
        input.placeholder = 'Type your answer here...';
        input.oninput = (e) => {
            selectedOptions = [e.target.value.trim()];
            if (e.target.value.trim().length > 0) {
                nextBtn.disabled = false;
            } else {
                nextBtn.disabled = true;
            }
        };
        optionsContainer.appendChild(input);
        
        // Add Enter key event listener to input
        input.addEventListener('keypress', function (e) {
            if (e.key === 'Enter' && !nextBtn.disabled) {
                handleNextBtn();
            }
        });
        
        // Focus automatically
        setTimeout(() => input.focus(), 100);
    }
}

function selectSingleOption(btn, option) {
    if (answered) return;
    
    const allBtns = optionsContainer.querySelectorAll('.option-btn');
    allBtns.forEach(b => b.classList.remove('selected'));
    
    btn.classList.add('selected');
    selectedOptions = [option];
    nextBtn.disabled = false;
}

function selectMultiOption(btn, option) {
    if (answered) return;
    
    const index = selectedOptions.indexOf(option);
    const checkbox = btn.querySelector('.checkbox-indicator');
    
    if (index > -1) {
        selectedOptions.splice(index, 1);
        btn.classList.remove('selected');
        checkbox.style.background = 'transparent';
    } else {
        selectedOptions.push(option);
        btn.classList.add('selected');
        checkbox.style.background = 'rgba(255,255,255,0.8)';
    }
    
    nextBtn.disabled = selectedOptions.length === 0;
}

function handleNextBtn() {
    if (!answered) {
        submitAnswer();
    } else {
        nextQuestion();
    }
}

function submitAnswer() {
    answered = true;
    const q = quizData[currentQuestionIndex];
    let isCorrect = false;

    if (q.type === 'single') {
        const correctOpt = q.answer;
        isCorrect = selectedOptions[0] === correctOpt;
        
        const allBtns = optionsContainer.querySelectorAll('.option-btn');
        allBtns.forEach(btn => {
            if (btn.innerText === correctOpt) {
                btn.classList.add('correct');
            } else if (btn.classList.contains('selected') && !isCorrect) {
                btn.classList.add('incorrect');
            }
        });
        
    } else if (q.type === 'multi') {
        const correctOpts = q.answer;
        const correctCount = selectedOptions.filter(opt => correctOpts.includes(opt)).length;
        
        isCorrect = (correctCount === correctOpts.length && selectedOptions.length === correctOpts.length);
        
        const allBtns = optionsContainer.querySelectorAll('.option-btn');
        allBtns.forEach(btn => {
            const optText = btn.innerText.trim();
            if (correctOpts.includes(optText)) {
                btn.classList.add('correct');
            } else if (btn.classList.contains('selected') && !correctOpts.includes(optText)) {
                btn.classList.add('incorrect');
            }
        });
        
    } else if (q.type === 'fill_in_blank') {
        const input = optionsContainer.querySelector('input');
        input.disabled = true;
        isCorrect = selectedOptions[0].toLowerCase() === q.answer.toLowerCase();
        
        if (isCorrect) {
            input.classList.add('correct');
        } else {
            input.classList.add('incorrect');
            feedbackMsg.innerHTML = `Correct answer: <strong>${q.answer}</strong>`;
        }
    }

    if (isCorrect) {
        score++;
        feedbackMsg.innerText = 'Correct!';
        feedbackMsg.classList.add('success');
    } else {
        if (q.type !== 'fill_in_blank') {
            feedbackMsg.innerText = 'Incorrect!';
        }
        feedbackMsg.classList.add('error');
        // Add shake animation
        card.classList.add('shake');
        setTimeout(() => card.classList.remove('shake'), 400);
    }
    
    // Check if it's the last question
    if (currentQuestionIndex === quizData.length - 1) {
        nextBtn.innerText = 'View Results';
        progressBar.style.width = '100%';
    } else {
        nextBtn.innerText = 'Next Question';
    }
}

function nextQuestion() {
    currentQuestionIndex++;
    
    if (currentQuestionIndex < quizData.length) {
        // Animate out
        optionsContainer.style.opacity = '0';
        questionText.style.opacity = '0';
        questionHint.style.opacity = '0';
        
        setTimeout(() => {
            loadQuestion();
            optionsContainer.style.opacity = '1';
            questionText.style.opacity = '1';
            questionHint.style.opacity = '1';
        }, 300);
        
    } else {
        showResults();
    }
}

function showResults() {
    quizScreen.classList.remove('visible');
    quizScreen.classList.add('hidden');
    
    setTimeout(() => {
        resultScreen.classList.remove('hidden');
        resultScreen.classList.add('visible');
        
        scoreText.innerText = score;
        scoreTotal.innerText = `/ ${quizData.length}`;
        
        const percentage = (score / quizData.length) * 100;
        
        if (percentage === 100) {
            resultMsg.innerText = 'Perfect! You are a master.';
        } else if (percentage >= 70) {
            resultMsg.innerText = 'Great job! You really know your stuff.';
        } else if (percentage >= 40) {
            resultMsg.innerText = 'Not bad, but room for improvement.';
        } else {
            resultMsg.innerText = 'Keep practicing, you will get there!';
        }
        
    }, 300); // Wait for half flip
}

function resetQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    
    resultScreen.classList.remove('visible');
    resultScreen.classList.add('hidden');
    
    setTimeout(() => {
        startScreen.classList.remove('hidden');
        startScreen.classList.add('visible');
        progressBar.style.width = '0%';
    }, 300);
}
