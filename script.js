/*
 * Interactivity for HartAll Hub.
 *
 * This script manages section navigation, multi‑audience posting, the
 * Safety Quest game for kids (T‑Why), and the Beat Match game for the DJ
 * section. Each module is contained within its own block of functions to
 * keep concerns separate. Functions are added to the global scope so
 * they can be called from HTML attributes.
 */

// Maintain a map of posts by audience. Each key holds an array of messages.
const posts = {
    professional: [],
    kids: [],
    dj: [],
    builder: [],
    personal: []
};

/**
 * Show a section by id and hide all others.
 * @param {string} id – The ID of the section to display
 */
function showSection(id) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.style.display = (section.id === id) ? 'block' : 'none';
    });
}

// Audience posting functions
function createPost() {
    const textArea = document.getElementById('postContent');
    const content = textArea.value.trim();
    if (!content) return;
    // Determine which groups are selected
    const selected = [];
    if (document.getElementById('groupPro').checked) selected.push('professional');
    if (document.getElementById('groupKids').checked) selected.push('kids');
    if (document.getElementById('groupDj').checked) selected.push('dj');
    if (document.getElementById('groupBuilder').checked) selected.push('builder');
    if (document.getElementById('groupPersonal').checked) selected.push('personal');
    // Add content to each selected feed
    selected.forEach(group => {
        posts[group].push(content);
    });
    updateFeeds();
    textArea.value = '';
}

function updateFeeds() {
    // Clear existing lists
    document.getElementById('listPro').innerHTML = '';
    document.getElementById('listKids').innerHTML = '';
    document.getElementById('listDj').innerHTML = '';
    document.getElementById('listBuilder').innerHTML = '';
    document.getElementById('listPersonal').innerHTML = '';
    // Render posts in reverse order (newest first)
    renderList('professional', 'listPro');
    renderList('kids', 'listKids');
    renderList('dj', 'listDj');
    renderList('builder', 'listBuilder');
    renderList('personal', 'listPersonal');
}

function renderList(group, listId) {
    const ul = document.getElementById(listId);
    posts[group].slice().reverse().forEach(content => {
        const li = document.createElement('li');
        li.textContent = content;
        ul.appendChild(li);
    });
}

// Safety Quest game logic
let twhyQuestions = [];
let twhyCurrent = 0;
let twhyScore = 0;
let twhyXP = 0;

function startTWhyGame() {
    twhyQuestions = [
        {
            question: 'T‑Why finds a pop‑up that says: “Type your password to win a prize!” What should you do?',
            options: ['Type it quickly', 'Close it and tell a grown‑up', 'Share it with a friend', 'Post your password online'],
            correct: 1,
            badge: 'Password Protector',
            explanation: 'Passwords are private. Prize pop‑ups can be tricks. Close it and ask a trusted adult.'
        },
        {
            question: 'Before downloading a new game on your tablet, what is the safest move?',
            options: ['Ask a grown‑up first', 'Click the first download button', 'Use the same password everywhere', 'Tell your friends your password'],
            correct: 0,
            badge: 'Download Detective',
            explanation: 'Downloads can be safe or unsafe. A trusted adult can help check the app, website, and permissions.'
        },
        {
            question: 'A person in a game chat asks for your address. What should you do?',
            options: ['Give it to them', 'Ignore it and tell a trusted adult', 'Post it on your profile', 'Invite them over'],
            correct: 1,
            badge: 'Privacy Hero',
            explanation: 'Your address, school, location, full name, and passwords are private information.'
        },
        {
            question: 'Which password is strongest?',
            options: ['123456', 'Fluffy', 'Taco!River7Moon', 'your birthday'],
            correct: 2,
            badge: 'Code Keeper',
            explanation: 'Strong passwords use a mix of words, numbers, capital letters, and symbols. Longer is usually better.'
        },
        {
            question: 'T‑Why sees a video that looks real, but something feels off. What should he remember?',
            options: ['Every video is real', 'AI can make fake pictures and videos', 'If it has music it must be true', 'Only cartoons can be fake'],
            correct: 1,
            badge: 'AI Spotter',
            explanation: 'AI can make images, voices, and videos that look real. Pause, ask why, and check with an adult.'
        },
        {
            question: 'A link says: “Click fast before it disappears!” What should you do?',
            options: ['Click because it is urgent', 'Pause and ask a trusted adult', 'Send it to everyone', 'Enter your password'],
            correct: 1,
            badge: 'Link Lookout',
            explanation: 'Scams often rush you. T‑Why says: slow down, check the link, and ask a grown‑up.'
        },
        {
            question: 'Your Wi‑Fi stops working during a game. What is a smart first step?',
            options: ['Throw the device', 'Check if Wi‑Fi is connected and ask an adult', 'Download a random speed booster', 'Give someone your password'],
            correct: 1,
            badge: 'Wi‑Fi Wizard',
            explanation: 'Start with simple checks: Wi‑Fi, distance from router, and whether other devices are working.'
        },
        {
            question: 'A website asks for your full name, school, and location. What should you do?',
            options: ['Fill it out fast', 'Ask a trusted adult before sharing', 'Make it your status', 'Send it to a stranger'],
            correct: 1,
            badge: 'Info Guardian',
            explanation: 'Personal information can identify you. Always ask an adult before sharing it online.'
        }
    ];

    twhyCurrent = 0;
    twhyScore = 0;
    twhyXP = 0;
    document.getElementById('restartGame').style.display = 'none';
    const shelf = document.getElementById('rewardShelf');
    if (shelf) shelf.innerHTML = '';
    updateTWhyStatus('Ready for a tech check?');
    loadTWhyQuestion();
}

function loadTWhyQuestion() {
    const questionContainer = document.getElementById('question');
    const optionsContainer = document.getElementById('options');
    const feedback = document.getElementById('feedback');
    const scoreContainer = document.getElementById('score');
    const progress = document.getElementById('twhyProgress');
    const xpText = document.getElementById('xpText');
    const levelLabel = document.getElementById('levelLabel');

    optionsContainer.innerHTML = '';
    feedback.textContent = '';
    scoreContainer.textContent = `Safety Stars: ${twhyScore} / ${twhyQuestions.length}`;
    if (xpText) xpText.textContent = `${twhyXP} XP`;
    if (levelLabel) levelLabel.textContent = `Level ${Math.floor(twhyXP / 40) + 1}`;
    if (progress) progress.style.width = `${(twhyCurrent / twhyQuestions.length) * 100}%`;

    if (twhyCurrent >= twhyQuestions.length) {
        if (progress) progress.style.width = '100%';
        questionContainer.textContent = `Quest complete! You earned ${twhyScore} out of ${twhyQuestions.length} Safety Stars and ${twhyXP} XP.`;
        feedback.textContent = twhyScore >= 6
            ? 'T‑Why says: You are thinking like a digital safety hero!'
            : 'T‑Why says: Nice start. Play again and keep practicing the Safety Check.';
        updateTWhyStatus('Quest complete! High five!');
        document.getElementById('restartGame').style.display = 'inline-block';
        return;
    }

    const q = twhyQuestions[twhyCurrent];
    questionContainer.textContent = q.question;
    updateTWhyStatus(`Question ${twhyCurrent + 1}: pause and ask why.`);

    q.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.textContent = opt;
        btn.className = 'option';
        btn.onclick = () => answerTWhy(index);
        optionsContainer.appendChild(btn);
    });
}

function answerTWhy(index) {
    const q = twhyQuestions[twhyCurrent];
    const optionsButtons = document.querySelectorAll('#options button');
    optionsButtons.forEach(btn => btn.onclick = null);
    const feedback = document.getElementById('feedback');
    const questionDiv = document.getElementById('twhy-game');
    const helper = document.getElementById('twhyHelper');

    if (index === q.correct) {
        optionsButtons[index].classList.add('correct');
        twhyScore++;
        twhyXP += 20;
        feedback.textContent = 'Correct! ' + q.explanation;
        updateTWhyStatus(`Boom! You earned the ${q.badge} badge.`);
        addRewardBadge(q.badge);
        if (helper) {
            helper.classList.remove('think');
            helper.classList.add('celebrate');
        }
        triggerConfetti(questionDiv);
    } else {
        optionsButtons[index].classList.add('wrong');
        optionsButtons[q.correct].classList.add('correct');
        feedback.textContent = 'Good try! ' + q.explanation;
        updateTWhyStatus('That was tricky. Let’s learn it together.');
        if (helper) {
            helper.classList.remove('celebrate');
            helper.classList.add('think');
        }
    }

    setTimeout(() => {
        if (helper) helper.classList.remove('celebrate', 'think');
        twhyCurrent++;
        loadTWhyQuestion();
    }, 1900);
}

function updateTWhyStatus(text) {
    const bubble = document.getElementById('robotBubble');
    if (bubble) bubble.textContent = text;
}

function addRewardBadge(name) {
    const shelf = document.getElementById('rewardShelf');
    if (!shelf) return;
    const badge = document.createElement('span');
    badge.className = 'reward-badge';
    badge.textContent = '⭐ ' + name;
    shelf.appendChild(badge);
}

// Beat Match game logic
let beatRounds = [];
let beatCurrent = 0;
let beatScore = 0;

function startBeatGame() {
    // Define rounds with a scenario, options and the index of the correct answer
    beatRounds = [
        {
            scenario: 'It’s early evening and guests are arriving. Choose a track to set a relaxing mood.',
            options: ['Chill Lounge Groove', 'High‑Energy Dancefloor', 'Slow Ballad', 'Sing‑Along Pop'],
            correct: 0,
            explanation: 'Early arrivals appreciate a chill background groove to ease into the evening.'
        },
        {
            scenario: 'Dinner is being served. What track keeps things calm but interesting?',
            options: ['Upbeat House Track', 'Mellow Jazz Instrumental', 'Hardcore Techno', 'Fast Hip‑Hop'],
            correct: 1,
            explanation: 'During dinner, a mellow instrumental keeps conversation flowing without overpowering it.'
        },
        {
            scenario: 'Time to open the dance floor! Pick the first track to get people moving.',
            options: ['Chill Background Music', 'Energetic Disco Funk', 'Slow Love Song', 'Acoustic Folk'],
            correct: 1,
            explanation: 'An energetic disco or funk track boosts the energy and invites people to dance.'
        },
        {
            scenario: 'It’s peak time and the crowd is hyped. Choose a track to keep the energy high.',
            options: ['Club Anthem Banger', 'Slow Acoustic Guitar', 'Ambient Chill', 'Soft Country'],
            correct: 0,
            explanation: 'A high‑energy club anthem keeps momentum on the dance floor at its peak.'
        },
        {
            scenario: 'The night is winding down. Pick a track to close the set gracefully.',
            options: ['Soft House Remix', 'Hardcore Techno', 'Fast EDM Drop', 'Heavy Metal'],
            correct: 0,
            explanation: 'A soft house remix winds the energy down gently and leaves people with a good vibe.'
        }
    ];
    beatCurrent = 0;
    beatScore = 0;
    document.getElementById('beat-restart').style.display = 'none';
    loadBeatRound();
}

function loadBeatRound() {
    const scenarioDiv = document.getElementById('beat-scenario');
    const optionsDiv = document.getElementById('beat-options');
    const feedbackDiv = document.getElementById('beat-feedback');
    const scoreDiv = document.getElementById('beat-score');

    // Clear previous content
    optionsDiv.innerHTML = '';
    feedbackDiv.textContent = '';
    scoreDiv.textContent = `Score: ${beatScore} / ${beatRounds.length}`;

    if (beatCurrent >= beatRounds.length) {
        scenarioDiv.textContent = `Great job! You selected ${beatScore} out of ${beatRounds.length} vibes correctly.`;
        document.getElementById('beat-restart').style.display = 'inline-block';
        return;
    }

    const rnd = beatRounds[beatCurrent];
    scenarioDiv.textContent = rnd.scenario;
    rnd.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.textContent = opt;
        btn.className = 'option';
        btn.onclick = () => answerBeat(index);
        optionsDiv.appendChild(btn);
    });
}

function answerBeat(index) {
    const rnd = beatRounds[beatCurrent];
    const optionsButtons = document.querySelectorAll('#beat-options button');
    optionsButtons.forEach(btn => btn.onclick = null);
    const feedbackDiv = document.getElementById('beat-feedback');
    const gameDiv = document.getElementById('beat-game');
    if (index === rnd.correct) {
        optionsButtons[index].classList.add('correct');
        beatScore++;
        feedbackDiv.textContent = 'Nice choice! ' + rnd.explanation;
        triggerConfetti(gameDiv);
    } else {
        optionsButtons[index].classList.add('wrong');
        feedbackDiv.textContent = 'Not quite. ' + rnd.explanation;
        optionsButtons[rnd.correct].classList.add('correct');
    }
    setTimeout(() => {
        beatCurrent++;
        loadBeatRound();
    }, 1500);
}

/**
 * Trigger a simple confetti effect within the given container.
 * Creates small coloured rectangles that fall and disappear.
 * @param {HTMLElement} container – The element to host the confetti
 */
function triggerConfetti(container) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    // create 20 pieces
    for (let i = 0; i < 20; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        // randomise initial horizontal position
        piece.style.left = Math.random() * 100 + '%';
        // randomise colours
        const colours = ['#e24559', '#ffc107', '#28a745', '#17a2b8'];
        piece.style.backgroundColor = colours[Math.floor(Math.random() * colours.length)];
        // random animation delay for staggered effect
        piece.style.animationDelay = Math.random() * 0.5 + 's';
        confetti.appendChild(piece);
    }
    container.appendChild(confetti);
    // remove confetti after animation completes
    setTimeout(() => {
        if (confetti.parentNode) {
            confetti.parentNode.removeChild(confetti);
        }
    }, 1200);
}

// Initialise default view and games when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    showSection('hub');
    updateFeeds();
    startTWhyGame();
    startBeatGame();
});