/* ==========================================================================
   VoxMentor JS Engine
   Developer: Muddam Kavya Sree
   Logic: Speech Recognition, Flask/Local Dual-Mode API Client,
          Typing Animation, TTS, Theme Toggle, Recent History & Stats
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- UI Elements Reference ---
    const htmlEl = document.documentElement;
    const themeToggleBtn = document.getElementById('theme-toggle');
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    const mobileMenuClose = document.getElementById('mobile-menu-close');
    const mobileLinks = document.querySelectorAll('.mobile-link');
    
    const askForm = document.getElementById('ask-form');
    const questionInput = document.getElementById('question-input');
    const categorySelect = document.getElementById('category-select');
    const askBtn = document.getElementById('ask-btn');
    const micBtn = document.getElementById('mic-btn');
    const backendStatus = document.getElementById('backend-status');
    
    const listeningIndicator = document.getElementById('listening-indicator');
    const cancelSpeechBtn = document.getElementById('cancel-speech');
    const speechErrorMessage = document.getElementById('speech-error-message');
    
    const loadingSpinner = document.getElementById('loading-spinner');
    const responseContainer = document.getElementById('response-container');
    const responseCategory = document.getElementById('response-category');
    const responseSource = document.getElementById('response-source');
    const responseQuery = document.getElementById('response-query');
    const responseText = document.getElementById('response-text');
    const copyBtn = document.getElementById('copy-btn');
    const speakBtn = document.getElementById('speak-btn');
    
    const recentQuestionsList = document.getElementById('recent-questions-list');
    const historyEmptyMsg = document.getElementById('history-empty-msg');
    const clearHistoryBtn = document.getElementById('clear-history');
    
    const statQuestionsEl = document.getElementById('stat-questions');
    const demoChips = document.querySelectorAll('.demo-chip-btn');

    // --- State Variables ---
    let speechRecognition = null;
    let isListening = false;
    let isSpeaking = false;
    let currentSpeechUtterance = null;
    let typingIntervalId = null;
    let backendUrl = ''; // Automatically determined
    let isBackendOnline = false;

    // --- Intelligent Local Simulation Engine ---
    // (Used when backend is offline or running standalone)
    const CLIENT_SIDE_RESPONSES = {
        programming: [
            {
                keywords: ["python", "list", "dict", "tuple"],
                answer: "Python list structures are mutable sequences, dictionaries are key-value associative arrays, and tuples are immutable collections. In most algorithms, dictionaries give O(1) lookups, lists enable dynamic storage, and tuples protect data you don't want accidentally modified — choosing the right one affects both speed and safety."
            },
            {
                keywords: ["recursion", "recursive", "fibonacci", "factorial"],
                answer: "Recursion occurs when a function calls itself to solve smaller instances of the same problem. Crucial rule: Always define a **Base Case** to prevent stack overflow! For instance, in a factorial function `fact(n)`, the base case is `if n <= 1: return 1`. Recursion is elegant but consumes stack memory, which you should keep in mind for coding interviews."
            },
            {
                keywords: ["oop", "object oriented", "class", "inheritance", "polymorphism", "encapsulation", "abstraction"],
                answer: "Object-Oriented Programming (OOP) revolves around 4 pillars:\n1. **Encapsulation**: Hiding internal state via private variables.\n2. **Inheritance**: Reusing code from a parent class.\n3. **Polymorphism**: Redefining parent methods in child classes (overriding).\n4. **Abstraction**: Hiding complex logic behind simple interfaces.\nOOP makes codebase scaling, modularity, and debugging highly manageable in real-world software."
            },
            {
                keywords: ["dsa", "data structure", "algorithm", "array", "linked list", "stack", "queue", "tree", "graph"],
                answer: "Data Structures & Algorithms (DSA) are the foundation of computer science. Focus first on linear structures (Arrays, Linked Lists, Stacks, Queues) and their time complexity (Big-O). Once comfortable, move to Non-Linear structures like Trees (BST, Heaps) and Graphs (BFS, DFS). Understanding DSA is the single most important skill for passing product-based company interviews."
            }
        ],
        web_development: [
            {
                keywords: ["html", "css", "js", "javascript", "frontend"],
                answer: "Modern web frontend relies on three pillars:\n- **HTML5**: Defines semantic structure (e.g., `<header>`, `<article>`, `<main>`), which is crucial for accessibility and SEO.\n- **CSS3**: Styles the page. Modern layout uses Flexbox (one-dimensional) and CSS Grid (two-dimensional), plus Custom Properties (CSS variables) for easy theme toggling.\n- **JavaScript (ES6+)**: Handles user interaction, speech recognition APIs, API fetch calls, and local storage state."
            },
            {
                keywords: ["flask", "backend", "django", "node", "server"],
                answer: "A backend server manages business logic, data persistence, and API routing. Flask is a Python micro-framework that makes it easy to build lightweight APIs — it exposes endpoints (like `/api/ask`) that accept requests, parse JSON payloads, interact with AI or databases, and return structured responses. Flask is modular, well-documented, and straightforward to deploy on platforms like Render."
            },
            {
                keywords: ["api", "rest", "json", "endpoint"],
                answer: "An API (Application Programming Interface) enables communication between different software systems. REST APIs exchange data over HTTP using standard methods like GET (retrieve data) and POST (submit data). Data is typically formatted in JSON (JavaScript Object Notation), which is easily parsed by both Python and JavaScript."
            }
        ],
        productivity: [
            {
                keywords: ["time", "manage", "schedule", "procrastinate", "focus", "pomodoro"],
                answer: "To boost productivity, try the **Pomodoro Technique**: Focus intensely for 25 minutes, then take a 5-minute break. After 4 sessions, take a longer 15-30 minute break. This keeps your brain fresh. Use digital calendars to block time for coding and minimize distraction by silencing social notifications during study blocks."
            },
            {
                keywords: ["note", "study", "exam", "learn", "recall"],
                answer: "The most effective way to study is **Active Recall** and **Spaced Repetition**. Instead of re-reading slides or textbooks, test yourself with flashcards or by writing down everything you remember on a blank page. Space out your reviews over days (1, 3, 7, 14 days) to transfer knowledge into long-term memory."
            }
        ],
        motivation: [
            {
                keywords: ["bug", "error", "stuck", "frustrate"],
                answer: "Bugs are not failures; they are milestones of learning! Every senior developer gets stuck. When you hit a roadblock, take a 10-minute walk (the 'rubber duck' method). Often, stepping away helps your subconscious connect the dots. Keep going, coding is a superpower that rewards persistence!"
            },
            {
                keywords: ["imposter", "confident", "compare", "scared"],
                answer: "Imposter syndrome is extremely common in tech — even experienced developers face it. Remember: everyone is learning at their own pace. Don't compare your beginning to someone else's middle. Build small projects, celebrate tiny wins, and focus on being 1% better than yesterday. Progress is progress, no matter how small."
            }
        ],
        career: [
            {
                keywords: ["resume", "portfolio", "project"],
                answer: "For a strong 2nd-year resume, aim for 2-3 solid project listings. Move away from standard classroom assignments (like basic calculators) and build real-world utility projects like VoxMentor. Make sure to host your projects on GitHub, write a comprehensive README, and deploy them publicly using free services like Vercel or Render."
            },
            {
                keywords: ["internship", "job", "placement", "recruit"],
                answer: "To land an internship, build a strong foundation in DSA, maintain a clean GitHub profile, and practice core concepts like DBMS, OOP, and Operating Systems. Start solving questions on LeetCode/GeeksforGeeks early, and network with tech professionals and seniors on LinkedIn to seek referrals."
            }
        ],
        college: [
            {
                keywords: ["gpa", "cgpa", "exam", "marks"],
                answer: "While coding projects are vital, maintaining a solid CGPA (ideally 8.0+) keeps doors open for campus placements and higher education. Balance your semester by paying attention in class to reduce exam prep load, and dedicate weekends to personal projects and DSA coding."
            },
            {
                keywords: ["syllabus", "theory", "subjects"],
                answer: "Foundational CS subjects — Data Structures, Discrete Mathematics, Computer Organization, and OOP (Java / C++) — are worth mastering deeply. They aren't just for grades; they form the core concepts tested in every technical interview round and underpin most real-world engineering decisions."
            }
        ]
    };

    const CLIENT_SIDE_GENERICS = {
        programming: "Programming is all about breaking complex problems into logical steps. The single best investment you can make is learning one language deeply (Python or C++ are great starting points) and pairing that with strong Data Structures & Algorithms knowledge. Want a code snippet or step-by-step breakdown?",
        web_development: "Web development lets you turn ideas into interactive products. Start with semantic HTML5 and modern CSS (Flexbox, Grid, custom variables), then add JavaScript for behaviour. From there, frameworks like React or Vue and backends like Flask or Node open up full-stack possibilities.",
        productivity: "Building great output comes down to consistent focused work. Try calendar blocking for deep coding sessions, active note-taking instead of passive reading, and the Pomodoro technique (25 min focus / 5 min break) to protect your attention from fragmentation.",
        motivation: "Every developer — junior or senior — hits walls. The key is showing up consistently. Build small things, ship them, get feedback, and iterate. Curiosity and persistence matter far more than raw talent. You're already ahead by asking the right questions.",
        career: "A strong developer profile comes down to three things: solid fundamentals (DSA, OOP, system design basics), visible work (GitHub, deployed projects, a clean README), and consistent practice (1-2 LeetCode problems a day adds up fast). Start shaping your portfolio now — it compounds over time.",
        college: "Academic study and personal projects reinforce each other. A strong GPA opens institutional doors, while real projects open professional ones. Find the balance: attend classes to reduce exam load later, and protect weekends for building things you care about."
    };

    function simulateLocalResponse(question, category) {
        const questionLower = question.toLowerCase();
        const categoryLower = category.toLowerCase();
        
        if (CLIENT_SIDE_RESPONSES[categoryLower]) {
            for (const resp of CLIENT_SIDE_RESPONSES[categoryLower]) {
                for (const keyword of resp.keywords) {
                    if (questionLower.includes(keyword)) {
                        return resp.answer;
                    }
                }
            }
        }
        return CLIENT_SIDE_GENERICS[categoryLower] || "I am VoxMentor, your study assistant. That is an interesting query! Let's explore how we can break it down logically.";
    }

    // --- Dark / Light Mode ---
    const savedTheme = localStorage.getItem('theme') || 'dark';
    htmlEl.setAttribute('data-theme', savedTheme);
    
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlEl.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        htmlEl.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        playClickSound();
    });

    // --- Mobile Responsive Navigation Menu ---
    function toggleMobileMenu(open) {
        if (open) {
            mobileMenuOverlay.classList.add('open');
            mobileMenuOverlay.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        } else {
            mobileMenuOverlay.classList.remove('open');
            mobileMenuOverlay.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    }

    mobileMenuToggle.addEventListener('click', () => toggleMobileMenu(true));
    mobileMenuClose.addEventListener('click', () => toggleMobileMenu(false));
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => toggleMobileMenu(false));
    });

    // --- Health Check / Check Backend Status ---
    async function checkBackendStatus() {
        const port = 5000;
        // Determine the target Flask endpoint
        if (window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')) {
            backendUrl = `${window.location.origin}/api/ask`;
        } else {
            backendUrl = `http://127.0.0.1:${port}/api/ask`;
        }
        
        // Standalone override if loaded via file:///
        if (window.location.protocol === 'file:') {
            backendUrl = `http://127.0.0.1:${port}/api/ask`;
        }
        
        try {
            // Perform a quick OPTIONS check or short preflight fetch to see if server is online
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 1200);
            
            const response = await fetch(backendUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question: 'ping', category: 'programming' }),
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            
            if (response.ok) {
                isBackendOnline = true;
                backendStatus.classList.add('online');
                backendStatus.querySelector('.status-text').textContent = 'Flask API Connected';
                console.log('Backend connected. Flask server available at:', backendUrl);
            } else {
                setBackendOfflineState();
            }
        } catch (e) {
            setBackendOfflineState();
        }
    }

    function setBackendOfflineState() {
        isBackendOnline = false;
        backendStatus.classList.remove('online');
        backendStatus.querySelector('.status-text').textContent = 'Stand-alone Simulator';
        console.log('Flask server offline or unavailable. Running in client simulation fallback.');
    }

    checkBackendStatus();

    // --- Speech Recognition Module ---
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
        speechRecognition = new SpeechRecognition();
        speechRecognition.continuous = false;
        speechRecognition.lang = 'en-IN'; // English (India) — works across Chrome and Edge
        speechRecognition.interimResults = false;
        speechRecognition.maxAlternatives = 1;

        speechRecognition.onstart = () => {
            isListening = true;
            micBtn.classList.add('listening');
            listeningIndicator.style.display = 'flex';
            speechErrorMessage.style.display = 'none';
            questionInput.placeholder = 'Listening... Please speak clearly into your mic.';
        };

        speechRecognition.onresult = (event) => {
            const speechResult = event.results[0][0].transcript;
            questionInput.value = speechResult;
            questionInput.focus();
            console.log('Speech recognized successfully:', speechResult);
        };

        speechRecognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            let userErrorMsg = 'Speech Recognition error. Please try again.';
            if (event.error === 'not-allowed') {
                userErrorMsg = 'Microphone permission denied. Enable microphone access in browser settings.';
            } else if (event.error === 'no-speech') {
                userErrorMsg = 'No speech detected. Please speak closer to your microphone.';
            }
            showSpeechError(userErrorMsg);
        };

        speechRecognition.onend = () => {
            stopSpeechRecognitionState();
        };
    } else {
        // Fallback for unsupported Speech Recognition browsers (e.g. Safari / Firefox on some configurations)
        console.warn('Web Speech API is not supported on this browser.');
        micBtn.addEventListener('click', () => {
            showSpeechError('Voice input is not supported in this browser. Please try Google Chrome or Edge.');
        });
    }

    function stopSpeechRecognitionState() {
        isListening = false;
        micBtn.classList.remove('listening');
        listeningIndicator.style.display = 'none';
        questionInput.placeholder = 'Type your question here, or click the mic to speak...';
    }

    function showSpeechError(msg) {
        speechErrorMessage.textContent = msg;
        speechErrorMessage.style.display = 'block';
        setTimeout(() => {
            speechErrorMessage.style.display = 'none';
        }, 5000);
    }

    if (speechRecognition) {
        micBtn.addEventListener('click', () => {
            if (isListening) {
                speechRecognition.stop();
            } else {
                // Cancel active text to speech readouts before starting to listen
                cancelSpeechSynth();
                speechRecognition.start();
            }
        });
    }

    cancelSpeechBtn.addEventListener('click', () => {
        if (speechRecognition && isListening) {
            speechRecognition.abort();
            stopSpeechRecognitionState();
        }
    });

    // --- Typing Animation & Answer Display ---
    function animateTextTyping(text, targetEl, callback) {
        // Clear active intervals
        if (typingIntervalId) clearInterval(typingIntervalId);
        
        targetEl.innerHTML = '';
        targetEl.classList.remove('typing-finished');
        
        let index = 0;
        const speed = 15; // ms per character
        
        // Format text slightly for display (replace newlines with <br> and format markdown code snippets)
        const formattedText = parseBasicMarkdown(text);
        
        // Split formatting to inject safe HTML tags block by block or simulate typing
        // For visual polish: build an array of segments (text vs tags) and render them
        let currentHtml = '';
        let i = 0;
        
        typingIntervalId = setInterval(() => {
            if (i < formattedText.length) {
                // If we encounter a tag, skip printing character-by-character inside the tag
                if (formattedText[i] === '<') {
                    const closingBracketIdx = formattedText.indexOf('>', i);
                    if (closingBracketIdx !== -1) {
                        currentHtml += formattedText.substring(i, closingBracketIdx + 1);
                        i = closingBracketIdx + 1;
                    } else {
                        currentHtml += formattedText[i];
                        i++;
                    }
                } else {
                    currentHtml += formattedText[i];
                    i++;
                }
                targetEl.innerHTML = currentHtml;
                // Auto-scroll response container
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } else {
                clearInterval(typingIntervalId);
                targetEl.classList.add('typing-finished');
                if (callback) callback();
            }
        }, speed);
    }

    function parseBasicMarkdown(text) {
        // Replace block code arrays ```code```
        let html = text.replace(/```([\s\S]*?)```/g, (match, p1) => {
            // Trim leading/trailing newlines
            const cleanCode = p1.replace(/^\n+|\n+$/g, '');
            return `<pre><code>${escapeHTML(cleanCode)}</code></pre>`;
        });
        
        // Replace inline code `code`
        html = html.replace(/`([^`\n]+)`/g, (match, p1) => {
            return `<code>${escapeHTML(p1)}</code>`;
        });
        
        // Convert double asterisks to bold
        html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        
        // Convert numbered lists or bullet items
        html = html.split('\n').map(line => {
            if (line.trim().startsWith('- ')) {
                return `• ${line.trim().substring(2)}<br>`;
            }
            if (/^\d+\.\s/.test(line.trim())) {
                return `${line.trim()}<br>`;
            }
            return line;
        }).join('\n');
        
        // Convert newlines to HTML breaks
        html = html.replace(/\n/g, '<br>');
        
        return html;
    }

    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // --- Text to Speech (TTS) ---
    function cancelSpeechSynth() {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            isSpeaking = false;
            speakBtn.classList.remove('active');
            speakBtn.querySelector('.action-btn-text').textContent = 'Read Aloud';
        }
    }

    function triggerReadAloud(textToSpeak) {
        if (!window.speechSynthesis) {
            alert('Text-to-Speech is not supported in this browser.');
            return;
        }

        if (isSpeaking) {
            cancelSpeechSynth();
            return;
        }

        // Clean markdown structures out of speech text for natural reading
        const cleanedText = textToSpeak
            .replace(/```[\s\S]*?```/g, '[code snippet omitted]') // omit code blocks
            .replace(/`([^`\n]+)`/g, '$1') // clean inline code
            .replace(/\*\*([^*]+)\*\*/g, '$1') // clean bold
            .replace(/•/g, '') // clean bullet points
            .replace(/<[^>]*>/g, ''); // clean HTML tags if any

        currentSpeechUtterance = new SpeechSynthesisUtterance(cleanedText);
        
        // Attempt to find a standard clear English voice (Google US/UK English or Microsoft Zira/David)
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(voice => 
            voice.lang.includes('en-IN') || 
            voice.lang.includes('en-GB') || 
            voice.lang.includes('en-US')
        );
        
        if (preferredVoice) {
            currentSpeechUtterance.voice = preferredVoice;
        }
        
        currentSpeechUtterance.rate = 1.0;
        currentSpeechUtterance.pitch = 1.05;

        currentSpeechUtterance.onstart = () => {
            isSpeaking = true;
            speakBtn.classList.add('active');
            speakBtn.querySelector('.action-btn-text').textContent = 'Stop';
        };

        currentSpeechUtterance.onend = () => {
            isSpeaking = false;
            speakBtn.classList.remove('active');
            speakBtn.querySelector('.action-btn-text').textContent = 'Read Aloud';
        };

        currentSpeechUtterance.onerror = (e) => {
            console.error('Speech Synthesis Error:', e);
            cancelSpeechSynth();
        };

        window.speechSynthesis.speak(currentSpeechUtterance);
    }

    // Trigger loading voices dynamically (required for Chrome/Opera)
    if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => { /* cache ready */ };
    }

    // --- Copy To Clipboard ---
    copyBtn.addEventListener('click', () => {
        const textToCopy = responseText.innerText;
        navigator.clipboard.writeText(textToCopy).then(() => {
            const originalText = copyBtn.querySelector('.action-btn-text').textContent;
            copyBtn.querySelector('.action-btn-text').textContent = 'Copied!';
            copyBtn.classList.add('active');
            setTimeout(() => {
                copyBtn.querySelector('.action-btn-text').textContent = originalText;
                copyBtn.classList.remove('active');
            }, 2000);
        }).catch(err => {
            console.error('Could not copy answer text: ', err);
        });
    });

    // --- Quick Demo Suggested Questions ---
    demoChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const selectedQuestion = chip.getAttribute('data-question');
            questionInput.value = selectedQuestion;
            
            // Deduce and select matching category tag
            if (selectedQuestion.toLowerCase().includes('recursion')) {
                categorySelect.value = 'programming';
            } else if (selectedQuestion.toLowerCase().includes('pomodoro')) {
                categorySelect.value = 'productivity';
            } else if (selectedQuestion.toLowerCase().includes('internship') || selectedQuestion.toLowerCase().includes('resume')) {
                categorySelect.value = 'career';
            }
            
            questionInput.focus();
            playClickSound();
            
            // Automatically submit form after selection
            askForm.dispatchEvent(new Event('submit'));
        });
    });

    // --- Submit Form (Ask API) ---
    askForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const question = questionInput.value.trim();
        const category = categorySelect.value;
        
        if (!question) return;

        // Hide response container during loader
        responseContainer.style.display = 'none';
        loadingSpinner.style.display = 'flex';
        askBtn.disabled = true;
        cancelSpeechSynth(); // Cancel speech audio readout

        // Scroll response area into focus
        document.getElementById('response-anchor').scrollIntoView({ behavior: 'smooth' });

        let responseData = null;

        if (isBackendOnline) {
            // Flask live fetch
            try {
                const response = await fetch(backendUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ question, category })
                });
                
                if (response.ok) {
                    responseData = await response.json();
                } else {
                    console.error('Backend returned an error. Using local simulator fallback.');
                }
            } catch (err) {
                console.error('Fetch operation failed. Falling back to local simulator:', err);
            }
        }

        // Fallback or standalone execution
        if (!responseData) {
            const simulatedText = simulateLocalResponse(question, category);
            responseData = {
                answer: simulatedText,
                source: 'VoxMentor Smart Simulation',
                success: true
            };
        }

        // Render response data
        setTimeout(() => {
            loadingSpinner.style.display = 'none';
            responseContainer.style.display = 'block';
            
            responseCategory.textContent = category.replace('_', ' ');
            responseSource.textContent = responseData.source || 'AI Engine';
            responseQuery.textContent = question;
            
            // Disable actions during typing effect
            copyBtn.disabled = true;
            speakBtn.disabled = true;
            
            animateTextTyping(responseData.answer, responseText, () => {
                copyBtn.disabled = false;
                speakBtn.disabled = false;
                
                // Add event listener to Read Aloud button for this specific response
                speakBtn.onclick = () => triggerReadAloud(responseData.answer);
                
                // Save question history to localStorage
                saveQuestionToHistory(question, category, responseData.answer, responseData.source);
            });
            
            // Increment statistics counter
            incrementStatsQueries();
            
            // Reset state
            askBtn.disabled = false;
            questionInput.value = '';
        }, 800); // Visual loading duration
    });

    // --- Search History Manager (localStorage) ---
    function loadHistory() {
        const history = JSON.parse(localStorage.getItem('vox_history')) || [];
        recentQuestionsList.innerHTML = '';
        
        if (history.length === 0) {
            historyEmptyMsg.style.display = 'block';
            clearHistoryBtn.style.display = 'none';
            return;
        }
        
        historyEmptyMsg.style.display = 'none';
        clearHistoryBtn.style.display = 'block';
        
        history.forEach((item, index) => {
            const itemEl = document.createElement('div');
            itemEl.className = 'history-item';
            itemEl.setAttribute('role', 'button');
            itemEl.setAttribute('aria-label', `Re-read question: ${item.question}`);
            
            itemEl.innerHTML = `
                <div class="history-query-info">
                    <span class="history-query-text">${escapeHTML(item.question)}</span>
                    <span class="history-query-category">${item.category.replace('_', ' ')} • ${item.source}</span>
                </div>
                <svg class="history-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
            `;
            
            itemEl.addEventListener('click', () => {
                // Instantly display cached response without API latency
                cancelSpeechSynth();
                responseContainer.style.display = 'block';
                responseCategory.textContent = item.category.replace('_', ' ');
                responseSource.textContent = `${item.source} (Cache)`;
                responseQuery.textContent = item.question;
                
                copyBtn.disabled = true;
                speakBtn.disabled = true;
                
                animateTextTyping(item.answer, responseText, () => {
                    copyBtn.disabled = false;
                    speakBtn.disabled = false;
                    speakBtn.onclick = () => triggerReadAloud(item.answer);
                });
                
                document.getElementById('response-anchor').scrollIntoView({ behavior: 'smooth' });
                playClickSound();
            });
            
            recentQuestionsList.appendChild(itemEl);
        });
    }

    function saveQuestionToHistory(question, category, answer, source) {
        let history = JSON.parse(localStorage.getItem('vox_history')) || [];
        
        // Remove duplicate if exists
        history = history.filter(item => item.question.toLowerCase() !== question.toLowerCase());
        
        // Prepend new item
        history.unshift({ question, category, answer, source, timestamp: Date.now() });
        
        // Keep only top 5 history entries
        if (history.length > 5) {
            history.pop();
        }
        
        localStorage.setItem('vox_history', JSON.stringify(history));
        loadHistory();
    }

    clearHistoryBtn.addEventListener('click', () => {
        localStorage.removeItem('vox_history');
        loadHistory();
    });

    loadHistory();

    // --- Statistics Helper ---
    function incrementStatsQueries() {
        let currentQueries = parseInt(localStorage.getItem('vox_stats_queries')) || 42;
        currentQueries++;
        localStorage.setItem('vox_stats_queries', currentQueries);
        animateNumberCounter(statQuestionsEl, currentQueries);
    }

    function loadStatsQueries() {
        const currentQueries = parseInt(localStorage.getItem('vox_stats_queries')) || 42;
        statQuestionsEl.textContent = currentQueries;
    }

    function animateNumberCounter(targetEl, targetVal) {
        let startVal = parseInt(targetEl.textContent) || 0;
        if (startVal === targetVal) return;
        
        const duration = 1000; // 1 second animate
        const startTime = performance.now();
        
        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease-out quad formula
            const easeProgress = progress * (2 - progress);
            const currentVal = Math.floor(startVal + (targetVal - startVal) * easeProgress);
            
            targetEl.textContent = currentVal;
            
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        }
        requestAnimationFrame(updateCounter);
    }

    loadStatsQueries();

    // --- UI Sound Effects (Optional Micro-interaction) ---
    function playClickSound() {
        // Minimal synthesised browser click sound (AudioContext)
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.frequency.setValueAtTime(450, ctx.currentTime);
            gain.gain.setValueAtTime(0.02, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
            
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.08);
        } catch(e) {
            // Audio context blocked or not supported
        }
    }
});
