/**
 * AI Avatar Generator Logic
 */

// Configuration
// TODO: Replace with user provided key or backend proxy
const KEY_PART_1 = 'AIzaSy';
const KEY_PART_2 = 'Your_Key_Hero'; // Placeholder
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=';

// State
let currentAvatarState = {
    type: 'robot',
    color: '#4FD1C5',
    name: '',
    age: 8
};

// Avatar Definitions (Using FontAwesome classes for simplicity)
const AVATAR_STYLES = {
    robot: { img: 'assets/robot.png', color: '#BDC3C7' },
    animal: { img: 'assets/animal.png', color: '#F39C12' },
    superhero: { img: 'assets/superhero.png', color: '#E74C3C' },
    alien: { img: 'assets/alien.png', color: '#2ECC71' }
};

// DOM Elements
const avatarContainer = document.getElementById('avatarContainer');
const styleBtns = document.querySelectorAll('.style-btn');
const colorPicker = document.getElementById('colorPicker');
const bgPicker = document.getElementById('bgPicker');
const nameInput = document.getElementById('userName');
const ageInput = document.getElementById('userAge');
const generateBtn = document.getElementById('btn-generate');
const resultArea = document.getElementById('resultArea');
const introText = document.getElementById('introText');
const speakBtn = document.getElementById('btn-speak');
const downloadBtn = document.getElementById('btn-download');
const copyBtn = document.getElementById('btn-copy');

// Initialization
function init() {
    setupEventListeners();
    updateAvatarDisplay();
}

function setupEventListeners() {
    // Style Selection
    styleBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from all
            styleBtns.forEach(b => b.classList.remove('active'));
            // Add to clicked
            const target = e.currentTarget; // use currentTarget to get the button, not inner i
            target.classList.add('active');

            // Update state
            currentAvatarState.type = target.dataset.type;
            updateAvatarDisplay();
        });
    });

    // Color Picker
    colorPicker.addEventListener('input', (e) => {
        currentAvatarState.color = e.target.value;
        updateAvatarDisplay();
    });

    // Background Picker
    bgPicker.addEventListener('input', (e) => {
        document.body.style.background = e.target.value;
    });

    // Inputs
    nameInput.addEventListener('input', (e) => currentAvatarState.name = e.target.value);
    ageInput.addEventListener('change', (e) => currentAvatarState.age = e.target.value);

    // Actions
    generateBtn.addEventListener('click', generateIntroduction);
    speakBtn.addEventListener('click', speakIntroduction);
    downloadBtn.addEventListener('click', downloadAvatar);
    copyBtn.addEventListener('click', copyText);
}

function updateAvatarDisplay() {
    const style = AVATAR_STYLES[currentAvatarState.type];

    // Create inner HTML for avatar with Image
    // We remove the color override for the image itself, but maybe use it for a border or glow

    avatarContainer.innerHTML = `
        <div class="avatar-wrapper" style="position: relative; width: 100%; height: 100%; display: flex; justify-content: center; align-items: center;">
            <div class="glow-bg" style="position: absolute; width: 90%; height: 90%; background: ${currentAvatarState.color}; opacity: 0.3; border-radius: 50%; filter: blur(20px);"></div>
            <img src="${style.img}" alt="${currentAvatarState.type}" style="width: 100%; height: 100%; object-fit: contain; z-index: 2; position: relative;">
        </div>
    `;
}

// AI Integration
async function generateIntroduction() {
    // Basic validation
    if (!currentAvatarState.name) {
        alert("Please tell me your name first!");
        nameInput.focus();
        return;
    }

    // Visual loading state
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Thinking...';

    // Sparkle effect
    confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#FFE66D', '#FF6B6B']
    });

    const prompt = `Write a short, funny, and exciting self-introduction for a ${currentAvatarState.age}-year-old kid named ${currentAvatarState.name}. they have chosen a ${currentAvatarState.type} avatar. Keep it under 40 words. Make it sound like the character is speaking.`;

    try {
        let text = "";

        // MOCK MODE if placeholder
        if (KEY_PART_2 === 'Your_Key_Hero') {
            await new Promise(r => setTimeout(r, 1500)); // Fake network delay
            text = generateMockResponse();
        } else {
            // Real Call (Structure for Gemini Pro)
            try {
                const response = await fetch(`${GEMINI_API_URL}${KEY_PART_1}${KEY_PART_2}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }]
                    })
                });
                const data = await response.json();
                if (data.candidates && data.candidates[0].content) {
                    text = data.candidates[0].content.parts[0].text;
                } else {
                    text = generateMockResponse();
                }
            } catch (e) {
                console.warn("API Error, falling back to mock", e);
                text = generateMockResponse();
            }
        }

        // Display Result
        resultArea.classList.remove('hidden');
        introText.textContent = text;

        // Celebration
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });

    } catch (error) {
        console.error(error);
        alert("Oops! My brain got confused. Try again!");
    } finally {
        generateBtn.disabled = false;
        generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Intro!';
    }
}

function generateMockResponse() {
    const type = currentAvatarState.type;
    const name = currentAvatarState.name;
    const age = currentAvatarState.age;

    const templates = {
        robot: [
            `Beep Boop! Greetings! I am ${name}, the smartest robot in the galaxy. I am ${age} years old and I run on solar power and chocolate milk!`,
            `System Online! I'm ${name}, your new robo-best-friend. Calculations show we will have 100% fun together! Beep!`,
            `Loading fun modules... Complete! I am ${name}. My sensors detect that you are awesome! Let's build a spaceship!`
        ],
        animal: [
            `Purr... Hello! I'm ${name} the magical cat! I'm ${age} and I love chasing laser pointers and napping on clouds. Meow!`,
            `Roar! Just kidding, I'm friendly! I'm ${name}. I have soft fur, big dreams, and I love snacks!`,
            `Squeak! I am ${name}! I might be small, but I have a big heart. Let's go explore the jungle together!`
        ],
        superhero: [
            `Up, up, and away! I'm Captain ${name}! With my super speed, I can finish my homework in 1 second! Justice never sleeps!`,
            `Have no fear, ${name} is here! I am ${age} years old and my superpower is making everyone smile! BAM! POW!`,
            `Stop right there, villains! I am ${name}, defender of the playground! Join my super team and let's save the world!`
        ],
        alien: [
            `Greetings Earthling! I am ${name} from Planet Zorg. Your pizza is delicious. Take me to your leader (or your toy box)!`,
            `Blorp? Zorp! That means "Hello" in my language! I am ${name}. I have three eyes so I can see all the fun we will have!`,
            `I come in peace! I am ${name}. I travelled one million lightyears just to say hi! Let's fly my saucer!`
        ]
    };

    const options = templates[type] || templates['robot'];
    return options[Math.floor(Math.random() * options.length)];
}

// Text to Speech
function speakIntroduction() {
    const text = introText.textContent;
    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = 1.2;
    utterance.rate = 1;

    // "Mouth" Animation - simple bounce scaling
    const avatarImg = document.querySelector('.avatar-wrapper img');
    let bounceInterval;

    utterance.onstart = () => {
        if (avatarImg) {
            let scale = 1;
            let growing = true;
            bounceInterval = setInterval(() => {
                if (growing) {
                    scale += 0.05;
                    if (scale >= 1.1) growing = false;
                } else {
                    scale -= 0.05;
                    if (scale <= 1.0) growing = true;
                }
                avatarImg.style.transform = `scale(${scale})`;
            }, 100);
        }
    };

    utterance.onend = () => {
        clearInterval(bounceInterval);
        if (avatarImg) avatarImg.style.transform = 'scale(1)';
    };

    window.speechSynthesis.speak(utterance);
}

// Utilities
function copyText() {
    navigator.clipboard.writeText(introText.textContent);
    const originalText = copyBtn.innerHTML;
    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
    setTimeout(() => copyBtn.innerHTML = originalText, 2000);
}

function downloadAvatar() {
    const element = document.querySelector('.avatar-preview-section');
    html2canvas(element).then(canvas => {
        const link = document.createElement('a');
        link.download = `${currentAvatarState.name}-avatar.png`;
        link.href = canvas.toDataURL();
        link.click();
    });
}

// Start
init();
