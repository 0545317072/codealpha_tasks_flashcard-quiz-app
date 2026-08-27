// Production-ready client state with localStorage synchronization
let flashcards = JSON.parse(localStorage.getItem('flashcards')) || [
    { question: "What does HTML stand for?", answer: "HyperText Markup Language" },
    { question: "What is CSS used for?", answer: "Styling and layout of web pages" },
    { question: "What is a closure in JavaScript?", answer: "A function bundled together with references to its lexical environment." }
];

let currentIndex = 0;
let isFlipped = false;
let editModeIndex = null;

function saveAndRender() {
    localStorage.setItem('flashcards', JSON.stringify(flashcards));
    render();
}

function render() {
    const container = document.getElementById('app-container');
    
    if (flashcards.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No flashcards found. Add your first study card below!</p>
            </div>
            ${renderForm()}
        `;
        return;
    }

    if (currentIndex >= flashcards.length) {
        currentIndex = flashcards.length - 1;
    }
    if (currentIndex < 0) {
        currentIndex = 0;
    }

    const currentCard = flashcards[currentIndex];

    container.innerHTML = `
        <div class="card-counter">Card ${currentIndex + 1} of ${flashcards.length}</div>
        
        <div class="card-container" onclick="toggleFlip()">
            <div class="card ${isFlipped ? 'flipped' : ''}">
                <div class="card-face card-front">
                    <h3>Question</h3>
                    <p>${escapeHTML(currentCard.question)}</p>
                </div>
                <div class="card-face card-back">
                    <h3>Answer</h3>
                    <p>${escapeHTML(currentCard.answer)}</p>
                </div>
            </div>
        </div>

        <div class="nav-controls">
            <button class="btn-secondary" onclick="prevCard()" ${currentIndex === 0 ? 'disabled style="opacity:0.5;"' : ''}>Previous</button>
            <button class="btn-primary" onclick="toggleFlip()">Show Answer</button>
            <button class="btn-secondary" onclick="nextCard()" ${currentIndex === flashcards.length - 1 ? 'disabled style="opacity:0.5;"' : ''}>Next</button>
        </div>

        <div class="action-row">
            <button class="btn-secondary" style="flex:1;" onclick="startEdit(${currentIndex})">Edit Card</button>
            <button class="btn-danger" style="flex:1;" onclick="deleteCard(${currentIndex})">Delete</button>
        </div>

        ${renderForm()}
    `;
}

function renderForm() {
    const isEditing = editModeIndex !== null;
    const cardData = isEditing ? flashcards[editModeIndex] : { question: '', answer: '' };

    return `
        <div class="form-container">
            <h2>${isEditing ? 'Edit Flashcard' : 'Add New Flashcard'}</h2>
            <textarea id="card-question" rows="2" placeholder="Enter question...">${cardData.question}</textarea>
            <textarea id="card-answer" rows="2" placeholder="Enter answer...">${cardData.answer}</textarea>
            <div style="display: flex; gap: 10px;">
                <button class="btn-primary" onclick="${isEditing ? `updateCard(${editModeIndex})` : 'addCard()'}">${isEditing ? 'Update Card' : 'Add Card'}</button>
                ${isEditing ? '<button class="btn-secondary" onclick="cancelEdit()">Cancel</button>' : ''}
            </div>
        </div>
    `;
}

function toggleFlip() {
    isFlipped = !isFlipped;
    const cardElement = document.querySelector('.card');
    if (cardElement) {
        if (isFlipped) {
            cardElement.classList.add('flipped');
        } else {
            cardElement.classList.remove('flipped');
        }
    }
}

function nextCard() {
    if (currentIndex < flashcards.length - 1) {
        currentIndex++;
        isFlipped = false;
        render();
    }
}

function prevCard() {
    if (currentIndex > 0) {
        currentIndex--;
        isFlipped = false;
        render();
    }
}

function addCard() {
    const qInput = document.getElementById('card-question');
    const aInput = document.getElementById('card-answer');
    const question = qInput.value.trim();
    const answer = aInput.value.trim();

    if (!question || !answer) {
        alert('Please fill in both fields.');
        return;
    }

    flashcards.push({ question, answer });
    currentIndex = flashcards.length - 1;
    isFlipped = false;
    saveAndRender();
}

function startEdit(index) {
    editModeIndex = index;
    render();
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

function cancelEdit() {
    editModeIndex = null;
    render();
}

function updateCard(index) {
    const qInput = document.getElementById('card-question');
    const aInput = document.getElementById('card-answer');
    const question = qInput.value.trim();
    const answer = aInput.value.trim();

    if (!question || !answer) {
        alert('Please fill in both fields.');
        return;
    }

    flashcards[index] = { question, answer };
    editModeIndex = null;
    saveAndRender();
}

function deleteCard(index) {
    if (confirm('Are you sure you want to delete this flashcard?')) {
        flashcards.splice(index, 1);
        if (currentIndex >= flashcards.length) {
            currentIndex = Math.max(0, flashcards.length - 1);
        }
        isFlipped = false;
        editModeIndex = null;
        saveAndRender();
    }
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// Initial paint
render();
