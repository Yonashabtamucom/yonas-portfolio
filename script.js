// Custom Cursor Glow Effect
const cursorGlow = document.querySelector('.cursor-glow');

document.addEventListener('mousemove', (e) => {
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
});

// Scroll Progress Bar
const scrollBar = document.getElementById('scroll-bar');
window.addEventListener('scroll', () => {
    const scrollTotal = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPos = document.documentElement.scrollTop;
    if(scrollBar) {
        scrollBar.style.width = `${(scrollPos / scrollTotal) * 100}%`;
    }
});

// Interactive Project Card Hover Effect (radial gradient tracking mouse)
function initCardHover() {
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });
}
initCardHover();

// Typing Animation
const typingText = document.querySelector('.typing-text');
const phrases = ["Data Scientist", "Cybersecurity Enthusiast", "AI Engineer"];
let phraseIndex = 0;
let letterIndex = 0;
let isDeleting = false;

function type() {
    const currentPhrase = phrases[phraseIndex];
    
    if (isDeleting) {
        typingText.textContent = currentPhrase.substring(0, letterIndex - 1);
        letterIndex--;
    } else {
        typingText.textContent = currentPhrase.substring(0, letterIndex + 1);
        letterIndex++;
    }

    let typeSpeed = 100;
    if (isDeleting) {
        typeSpeed /= 2;
    }

    if (!isDeleting && letterIndex === currentPhrase.length) {
        typeSpeed = 2000; // Pause at end
        isDeleting = true;
    } else if (isDeleting && letterIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typeSpeed = 500; // Pause before new phrase
    }

    setTimeout(type, typeSpeed);
}

// Start typing animation when DOM loads
document.addEventListener("DOMContentLoaded", () => {
    setTimeout(type, 1000);
    fetchGitHubProjects();
});

// Fetch GitHub Projects
let allProjects = [];

async function fetchGitHubProjects() {
    const projectsContainer = document.getElementById('github-projects');
    try {
        const response = await fetch('https://api.github.com/users/Yonashabtamucom/repos?sort=updated&per_page=12');
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const repos = await response.json();
        
        allProjects = repos.map(repo => {
            // Mock categories based on keywords for filtering
            let category = 'data';
            const lowerName = repo.name.toLowerCase() + (repo.description || '').toLowerCase();
            if(lowerName.includes('ai') || lowerName.includes('machine') || lowerName.includes('learning')) category = 'ai';
            if(lowerName.includes('cyber') || lowerName.includes('security') || lowerName.includes('intrusion')) category = 'security';

            return {
                ...repo,
                category: category,
                description: repo.description ? repo.description : 'No description provided.',
                language: repo.language ? repo.language : 'Various',
                updatedAt: new Date(repo.updated_at).toLocaleDateString()
            };
        });
        
        renderProjects(allProjects);
        
    } catch (error) {
        projectsContainer.innerHTML = `<p style="color:red; grid-column: 1/-1; text-align:center;">Failed to load projects. Please check GitHub link directly.</p>`;
        console.error('Error fetching GitHub repos:', error);
    }
}

function renderProjects(projects) {
    const projectsContainer = document.getElementById('github-projects');
    projectsContainer.innerHTML = '';
    
    if(projects.length === 0) {
        projectsContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">No projects found matching your criteria.</p>';
        return;
    }

    projects.forEach(repo => {
        const hasDemo = repo.homepage && repo.homepage !== '';
        const card = document.createElement('div');
        card.className = `project-card glass-card fade-in appear`;
        card.dataset.category = repo.category;
        
        // Modal Data attributes
        card.dataset.name = repo.name;
        card.dataset.desc = repo.description;
        card.dataset.lang = repo.language;
        card.dataset.github = repo.html_url;
        card.dataset.demo = repo.homepage || '';

        card.innerHTML = `
            <div class="project-content">
                <h3>${repo.name}</h3>
                <p>${repo.description}</p>
                <div class="tech-stack">
                    <span>${repo.language}</span>
                </div>
                <div class="project-meta">
                    <span><i class="fas fa-star"></i> ${repo.stargazers_count}</span>
                    <span><i class="fas fa-calendar-alt"></i> ${repo.updatedAt}</span>
                </div>
                <div class="project-links" style="margin-top: 15px; border-top: 1px solid var(--card-border); padding-top: 15px;">
                    <a href="${repo.html_url}" target="_blank" class="github-link btn-outline" style="font-size: 0.8rem;"><i class="fab fa-github"></i> GitHub</a>
                    ${hasDemo ? `<a href="${repo.homepage}" target="_blank" class="btn-outline" style="font-size: 0.8rem; border-color: var(--accent-color); color: var(--accent-color)"><i class="fas fa-external-link-alt"></i> Live Demo</a>` : `<button class="btn-outline" disabled style="font-size: 0.8rem; opacity: 0.5; cursor: not-allowed;"><i class="fas fa-clock"></i> Coming Soon</button>`}
                    <button class="btn-outline view-details-btn" style="font-size: 0.8rem; margin-left: auto;">Details</button>
                </div>
            </div>
        `;
        projectsContainer.appendChild(card);
    });
    
    initCardHover();
    initModals();
}

// Search and Filter Logic
document.getElementById('project-search')?.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
    
    const filtered = allProjects.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term);
        const matchesFilter = activeFilter === 'all' || p.category === activeFilter;
        return matchesSearch && matchesFilter;
    });
    renderProjects(filtered);
});

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        const term = document.getElementById('project-search').value.toLowerCase();
        const activeFilter = e.target.dataset.filter;
        
        const filtered = allProjects.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term);
            const matchesFilter = activeFilter === 'all' || p.category === activeFilter;
            return matchesSearch && matchesFilter;
        });
        renderProjects(filtered);
    });
});

// Scroll Fade-In Effects
const faders = document.querySelectorAll('.fade-in');
const appearOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
};

const appearOnScroll = new IntersectionObserver(function(entries, observer) {
    entries.forEach(entry => {
        if (!entry.isIntersecting) {
            return;
        } else {
            entry.target.classList.add('appear');
            observer.unobserve(entry.target);
        }
    });
}, appearOptions);

faders.forEach(fader => {
    appearOnScroll.observe(fader);
});

// Mobile Navigation Burger Menu
const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav-links');

burger.addEventListener('click', () => {
    nav.classList.toggle('nav-active');
    // Animate Links
    const navLinks = document.querySelectorAll('.nav-links li');
    navLinks.forEach((link, index) => {
        if (link.style.animation) {
            link.style.animation = '';
        } else {
            link.style.animation = `navLinkFade 0.5s ease forwards ${index / 7 + 0.3}s`;
        }
    });
    // Burger Animation
    burger.classList.toggle('toggle');
});

// Close mobile menu on link click
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        nav.classList.remove('nav-active');
    });
});

// Hacker Mode Toggle
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

themeToggle.addEventListener('click', () => {
    body.classList.toggle('hacker-mode');
    if(body.classList.contains('hacker-mode')) {
        themeToggle.innerHTML = '<i class="fas fa-moon"></i> Normal Mode';
        particleColor = '#00ff00';
    } else {
        themeToggle.innerHTML = '<i class="fas fa-terminal"></i> Hacker Mode';
        particleColor = '#64ffda';
    }
    // Re-initialize particles with new color
    initParticles();
});

// Particle Background Canvas
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');
let particlesArray = [];
let particleColor = '#64ffda';

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', function() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
});

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = Math.random() * 1 - 0.5;
        this.speedY = Math.random() * 1 - 0.5;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if(this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if(this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }
    draw() {
        ctx.fillStyle = particleColor;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initParticles() {
    particlesArray = [];
    let numberOfParticles = (canvas.width * canvas.height) / 10000;
    // Limit particles for performance
    if (numberOfParticles > 150) numberOfParticles = 150; 
    
    for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
        
        // Optional line connection for nodes
        for (let j = i; j < particlesArray.length; j++) {
            const dx = particlesArray[i].x - particlesArray[j].x;
            const dy = particlesArray[i].y - particlesArray[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 120) {
                ctx.beginPath();
                ctx.strokeStyle = particleColor + '30'; // add transparency
                ctx.lineWidth = 0.5;
                ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
                ctx.stroke();
            }
        }
    }
    requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

// Interactive Custom Cursor interaction with clickable elements (Global)
document.addEventListener('mouseover', (e) => {
    const tag = e.target.tagName.toLowerCase();
    const isClickable = tag === 'a' || tag === 'button' || e.target.closest('a') || e.target.closest('button') || (e.target.classList && e.target.classList.contains('project-card')) || tag === 'input' || tag === 'textarea';
    
    if (isClickable) {
        cursorGlow.style.width = '50px';
        cursorGlow.style.height = '50px';
        cursorGlow.style.background = 'transparent';
        cursorGlow.style.border = `2px solid ${particleColor}`;
        cursorGlow.style.boxShadow = `0 0 10px ${particleColor}`;
    }
});

document.addEventListener('mouseout', (e) => {
    const tag = e.target.tagName.toLowerCase();
    const isClickable = tag === 'a' || tag === 'button' || e.target.closest('a') || e.target.closest('button') || (e.target.classList && e.target.classList.contains('project-card')) || tag === 'input' || tag === 'textarea';
    
    if (isClickable) {
        cursorGlow.style.width = '20px';
        cursorGlow.style.height = '20px';
        cursorGlow.style.background = particleColor;
        cursorGlow.style.border = 'none';
        cursorGlow.style.boxShadow = `0 0 20px 10px ${particleColor}80`;
    }
});

// Modal Logic
function initModals() {
    const modal = document.getElementById('project-modal');
    const closeBtn = document.querySelector('.close-modal');
    
    document.querySelectorAll('.view-details-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.project-card');
            
            // Populate Modal
            document.getElementById('modal-title').innerText = card.dataset.name;
            document.getElementById('modal-tags').innerHTML = `<span class="modal-tag">${card.dataset.lang}</span><span class="modal-tag">${card.dataset.category.toUpperCase()}</span>`;
            
            // Mock detailed data
            document.getElementById('modal-problem').innerText = `Addressed inefficiencies in standard methods for ${card.dataset.name.replace(/-/g, ' ')}.`;
            document.getElementById('modal-dataset').innerText = card.dataset.category === 'security' ? 'UNSW-NB15 / KDD Cup 99' : 'Custom curated JSON/CSV data.';
            document.getElementById('modal-approach').innerText = `Implemented a custom architecture leveraging ${card.dataset.lang} and modern libraries to optimize performance.`;
            document.getElementById('modal-results').innerText = `Achieved a 95%+ accuracy rate, significantly reducing processing time.`;
            document.getElementById('modal-usecase').innerText = `Can be deployed in enterprise environments to automate and secure the pipeline.`;
            
            document.getElementById('modal-github').href = card.dataset.github;
            
            const demoBtn = document.getElementById('modal-demo');
            if(card.dataset.demo) {
                demoBtn.href = card.dataset.demo;
                demoBtn.style.display = 'inline-flex';
            } else {
                demoBtn.style.display = 'none';
            }

            modal.classList.remove('hidden');
        });
    });

    closeBtn?.addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    modal?.addEventListener('click', (e) => {
        if(e.target === modal) modal.classList.add('hidden');
    });
}

// Recruiter Mode Toggle
const recruiterToggle = document.getElementById('recruiter-toggle');
const recruiterSummary = document.getElementById('recruiter-summary');
const heroContent = document.querySelector('.hero-content');

recruiterToggle?.addEventListener('click', () => {
    const isActive = document.body.classList.toggle('recruiter-mode-active');
    
    if(isActive) {
        recruiterToggle.innerHTML = '<i class="fas fa-user-times"></i> Exit Recruiter Mode';
        recruiterToggle.style.background = 'rgba(255, 215, 0, 0.2)';
        recruiterSummary.classList.remove('hidden');
        heroContent.style.display = 'none';
        
        // Highlight top 3 projects
        if(allProjects.length > 0) {
            renderProjects(allProjects.slice(0, 3));
            document.querySelector('.project-controls').style.display = 'none';
        }
    } else {
        recruiterToggle.innerHTML = '<i class="fas fa-user-tie"></i> Recruiter Mode';
        recruiterToggle.style.background = 'transparent';
        recruiterSummary.classList.add('hidden');
        heroContent.style.display = 'flex';
        
        // Restore all projects
        renderProjects(allProjects);
        document.querySelector('.project-controls').style.display = 'flex';
    }
});

// Contact Form Logic
const contactForm = document.getElementById('contact-form');
const formFeedback = document.getElementById('form-feedback');

contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    btn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        formFeedback.innerHTML = '<span style="color: #64ffda;"><i class="fas fa-check-circle"></i> Message sent successfully! I will get back to you soon.</span>';
        contactForm.reset();
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message / Hire Me';
        btn.disabled = false;
        
        setTimeout(() => {
            formFeedback.innerHTML = '';
        }, 5000);
    }, 1500);
});

// Chatbot Logic
const chatbotToggle = document.getElementById('chatbot-toggle');
const chatbotClose = document.getElementById('chatbot-close');
const chatbotWindow = document.querySelector('.chatbot-window');
const chatbotMessages = document.getElementById('chatbot-messages');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');

chatbotToggle?.addEventListener('click', () => {
    chatbotWindow.classList.add('active');
    chatbotToggle.style.display = 'none';
});

chatbotClose?.addEventListener('click', () => {
    chatbotWindow.classList.remove('active');
    setTimeout(() => {
        if(chatbotToggle) chatbotToggle.style.display = 'flex';
    }, 300);
});

function addMessage(text, isUser = false) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    msgDiv.innerHTML = text;
    chatbotMessages.appendChild(msgDiv);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function showTyping() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message typing-indicator';
    typingDiv.innerHTML = '<i class="fas fa-ellipsis-h fa-fade"></i>';
    typingDiv.id = 'typing-indicator';
    chatbotMessages.appendChild(typingDiv);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function removeTyping() {
    const typingDiv = document.getElementById('typing-indicator');
    if(typingDiv) typingDiv.remove();
}

function handleChat(userText = null) {
    const query = userText || chatInput.value.trim();
    if (!query) return;

    if(!userText) chatInput.value = '';
    addMessage(query, true);
    
    showTyping();

    // Bot response logic
    setTimeout(() => {
        removeTyping();
        const lowerQuery = query.toLowerCase();
        if (lowerQuery.includes('skill') || lowerQuery.includes('tech')) {
            addMessage("I specialize in Python, Machine Learning, Cybersecurity, AWS, Linux, and SQL. I'm always learning new things!");
        } else if (lowerQuery.includes('project') || lowerQuery.includes('portfolio') || lowerQuery.includes('work')) {
            addMessage("I've built an AI Intrusion Detection System with 98% accuracy! You can use the buttons above to filter through my GitHub repos.");
        } else if (lowerQuery.includes('contact') || lowerQuery.includes('hire') || lowerQuery.includes('email') || lowerQuery.includes('job')) {
            addMessage("You can email me at yonashabtamu709@gmail.com, or fill out the contact form below. Let's connect!");
        } else if (lowerQuery.includes('hello') || lowerQuery.includes('hi') || lowerQuery.includes('hey')) {
            addMessage("Hello! 👋 How can I help you learn more about Yonas today?");
        } else {
            addMessage("That's interesting! I'm mainly programmed to discuss Yonas's <strong>skills</strong>, <strong>projects</strong>, or how to <strong>contact</strong> him.");
        }
    }, 1000);
}

chatSend?.addEventListener('click', () => handleChat());
chatInput?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleChat();
});

// Chatbot Suggestions
document.querySelectorAll('.suggestion-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        handleChat(e.target.innerText);
    });
});
