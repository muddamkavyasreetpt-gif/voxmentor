import os
import logging
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Initialize Flask app
# Setting static_folder to '.' and static_url_path to '' allows Flask to serve
# index.html, styles.css, script.js directly from the root folder
app = Flask(__name__, static_folder='.', static_url_path='')
CORS(app)  # Enable Cross-Origin Resource Sharing

# Try configuring Gemini API
gemini_available = False
api_key = os.getenv("GEMINI_API_KEY")

if api_key:
    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        gemini_available = True
        logger.info("Gemini API configured successfully.")
    except Exception as e:
        logger.error(f"Error importing or configuring google-generativeai: {e}")
else:
    logger.info("No GEMINI_API_KEY found in environment. Running in Smart Simulated mode.")

# Smart response fallback dictionary
SMART_RESPONSES = {
    "programming": [
        {
            "keywords": ["python", "list", "dict", "tuple"],
            "answer": "Python lists are mutable arrays, dictionaries are key-value mappings (hash maps), and tuples are immutable sequences. In most algorithms, dictionaries give O(1) lookups, lists enable dynamic storage, and tuples protect data you don't want accidentally changed — choosing the right structure affects both speed and correctness."
        },
        {
            "keywords": ["recursion", "recursive", "fibonacci", "factorial"],
            "answer": "Recursion occurs when a function calls itself to solve smaller instances of the same problem. Crucial rule: Always define a **Base Case** to prevent stack overflow! For instance, in a factorial function `fact(n)`, the base case is `if n <= 1: return 1`. Recursion is elegant but consumes stack memory, which you should keep in mind for coding interviews."
        },
        {
            "keywords": ["oop", "object oriented", "class", "inheritance", "polymorphism", "encapsulation", "abstraction"],
            "answer": "Object-Oriented Programming (OOP) revolves around 4 pillars:\n1. **Encapsulation**: Hiding internal state via private variables.\n2. **Inheritance**: Reusing code from a parent class.\n3. **Polymorphism**: Redefining parent methods in child classes (overriding).\n4. **Abstraction**: Hiding complex logic behind simple interfaces.\nOOP makes codebase scaling, modularity, and debugging highly manageable in real-world software."
        },
        {
            "keywords": ["dsa", "data structure", "algorithm", "array", "linked list", "stack", "queue", "tree", "graph"],
            "answer": "Data Structures & Algorithms (DSA) are the foundation of computer science. Focus first on linear structures (Arrays, Linked Lists, Stacks, Queues) and their time complexity (Big-O). Once comfortable, move to Non-Linear structures like Trees (BST, Heaps) and Graphs (BFS, DFS). Understanding DSA is the single most important skill for passing product-based company interviews."
        }
    ],
    "web_development": [
        {
            "keywords": ["html", "css", "js", "javascript", "frontend"],
            "answer": "Modern web frontend relies on three pillars:\n- **HTML5**: Defines semantic structure (e.g., `<header>`, `<article>`, `<main>`), which is crucial for accessibility and SEO.\n- **CSS3**: Styles the page. Modern layout uses Flexbox (one-dimensional) and CSS Grid (two-dimensional), plus Custom Properties (CSS variables) for easy theme toggling.\n- **JavaScript (ES6+)**: Handles user interaction, speech recognition APIs, API fetch calls, and local storage state."
        },
        {
            "keywords": ["flask", "backend", "django", "node", "server"],
            "answer": "A backend server manages business logic, data persistence, and API routing. Flask is a Python micro-framework that makes it easy to build lightweight APIs — it exposes endpoints (like `/api/ask`) that accept requests, parse JSON payloads, interact with AI or databases, and return structured responses. Flask is modular, well-documented, and straightforward to deploy on platforms like Render."
        },
        {
            "keywords": ["api", "rest", "json", "endpoint"],
            "answer": "An API (Application Programming Interface) enables communication between different software systems. REST APIs exchange data over HTTP using standard methods like GET (retrieve data) and POST (submit data). Data is typically formatted in JSON (JavaScript Object Notation), which is easily parsed by both Python and JavaScript."
        }
    ],
    "productivity": [
        {
            "keywords": ["time", "manage", "schedule", "procrastinate", "focus", "pomodoro"],
            "answer": "To boost productivity, try the **Pomodoro Technique**: Focus intensely for 25 minutes, then take a 5-minute break. After 4 sessions, take a longer 15-30 minute break. This keeps your brain fresh. Use digital calendars to block time for coding and minimize distraction by silencing social notifications during study blocks."
        },
        {
            "keywords": ["note", "study", "exam", "learn", "recall"],
            "answer": "The most effective way to study is **Active Recall** and **Spaced Repetition**. Instead of re-reading slides or textbooks, test yourself with flashcards or by writing down everything you remember on a blank page. Space out your reviews over days (1, 3, 7, 14 days) to transfer knowledge into long-term memory."
        }
    ],
    "motivation": [
        {
            "keywords": ["bug", "error", "stuck", "frustrate"],
            "answer": "Bugs are not failures; they are milestones of learning! Every senior developer gets stuck. When you hit a roadblock, take a 10-minute walk (the 'rubber duck' method). Often, stepping away helps your subconscious connect the dots. Keep going, coding is a superpower that rewards persistence!"
        },
        {
            "keywords": ["imposter", "confident", "compare", "scared"],
            "answer": "Imposter syndrome is extremely common in tech — even experienced developers face it. Remember: everyone learns at their own pace. Don't compare your beginning to someone else's middle. Build small things, celebrate incremental wins, and focus on becoming 1% better than yesterday."
        }
    ],
    "career": [
        {
            "keywords": ["resume", "portfolio", "project"],
            "answer": "For a strong 2nd-year resume, aim for 2-3 solid project listings. Move away from standard classroom assignments (like basic calculators) and build real-world utility projects like VoxMentor. Make sure to host your projects on GitHub, write a comprehensive README, and deploy them publicly using free services like Vercel or Render."
        },
        {
            "keywords": ["internship", "job", "placement", "recruit"],
            "answer": "To land an internship, build a strong foundation in DSA, maintain a clean GitHub profile, and practice core concepts like DBMS, OOP, and Operating Systems. Start solving questions on LeetCode/GeeksforGeeks early, and network with tech professionals and seniors on LinkedIn to seek referrals."
        }
    ],
    "college": [
        {
            "keywords": ["gpa", "cgpa", "exam", "marks"],
            "answer": "While coding projects are vital, maintaining a solid CGPA (ideally 8.0+) keeps doors open for campus placements and higher education. Balance your semester by paying attention in class to reduce exam prep load, and dedicate weekends to personal projects and DSA coding."
        },
        {
            "keywords": ["syllabus", "theory", "subjects"],
            "answer": "Foundational CS subjects — Data Structures, Discrete Mathematics, Computer Organization, and OOP (Java / C++) — are worth mastering deeply. They aren't just for grades; they form the core concepts tested in every technical interview round and underpin most real-world engineering decisions."
        }
    ]
}

# Generic fallback responses by category
GENERIC_RESPONSES = {
    "programming": "Programming is all about breaking complex problems into logical steps. The single best investment you can make is learning one language deeply (Python or C++ are great starting points) and pairing that with strong Data Structures & Algorithms knowledge. Want a code snippet or step-by-step breakdown?",
    "web_development": "Web development lets you turn ideas into interactive products. Start with semantic HTML5 and modern CSS (Flexbox, Grid, custom variables), then add JavaScript for behaviour. From there, frameworks like React or Vue and backends like Flask or Node open up full-stack possibilities.",
    "productivity": "Building great output comes down to consistent focused work. Try calendar blocking for deep coding sessions, active note-taking instead of passive reading, and the Pomodoro technique (25 min focus / 5 min break) to protect your attention from fragmentation.",
    "motivation": "Every developer — junior or senior — hits walls. The key is showing up consistently. Build small things, ship them, get feedback, and iterate. Curiosity and persistence matter far more than raw talent. You're already ahead by asking the right questions.",
    "career": "A strong developer profile comes down to three things: solid fundamentals (DSA, OOP, system design basics), visible work (GitHub, deployed projects, a clean README), and consistent practice (1-2 LeetCode problems a day adds up fast). Start shaping your portfolio now — it compounds over time.",
    "college": "Academic study and personal projects reinforce each other. A strong GPA opens institutional doors, while real projects open professional ones. Find the balance: attend classes to reduce exam load later, and protect weekends for building things you care about."
}

def generate_simulated_response(question: str, category: str) -> str:
    """Generates a highly context-specific mock response based on question keywords and category."""
    question_lower = question.lower()
    category_lower = category.lower()
    
    # Check if category exists in responses
    if category_lower in SMART_RESPONSES:
        for response_obj in SMART_RESPONSES[category_lower]:
            for keyword in response_obj["keywords"]:
                if keyword in question_lower:
                    return response_obj["answer"]
                    
    # Return category generic response
    return GENERIC_RESPONSES.get(category_lower, "I am VoxMentor, your learning assistant. That is an interesting question! Let's explore how we can solve it step-by-step.")

@app.route('/')
def serve_index():
    """Serves the index.html file from the root directory."""
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/api/ask', methods=['POST'])
def ask_voxmentor():
    """Receives user questions, processes them via Gemini API or falls back to simulated response."""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No JSON payload received"}), 400
            
        question = data.get("question", "").strip()
        category = data.get("category", "programming").strip()
        
        if not question:
            return jsonify({"error": "Question field cannot be empty"}), 400
            
        logger.info(f"Received question in category '{category}': {question}")
        
        # If Gemini API is configured, use it
        if gemini_available:
            try:
                system_instruction = (
                    f"You are VoxMentor, a highly intelligent and encouraging AI mentoring assistant "
                    f"helping learners, self-starters, and professionals get clear, actionable explanations. "
                    f"The user is asking a question in the category: '{category}'. "
                    f"Provide a clear, engaging, and professional response. Keep your response structured, "
                    f"concise (max 3 short paragraphs), and include clean, commented code snippets (in markdown) where helpful."
                )
                
                # Using the generativeai SDK
                model = genai.GenerativeModel(
                    model_name="gemini-1.5-flash",
                    system_instruction=system_instruction
                )
                
                response = model.generate_content(question)
                answer_text = response.text.strip()
                
                logger.info("Successfully fetched response from Gemini API.")
                return jsonify({
                    "answer": answer_text,
                    "source": "Gemini AI Live API",
                    "success": True
                })
            except Exception as api_err:
                logger.error(f"Gemini API execution error: {api_err}. Falling back to simulated response.")
                # We do not fail the request; we fallback gracefully
                simulated_ans = generate_simulated_response(question, category)
                return jsonify({
                    "answer": simulated_ans,
                    "source": "Smart Simulation (Gemini API fallback)",
                    "success": True,
                    "warning": "Gemini API experienced an issue. Simulated response provided."
                })
        
        # Standalone Mock AI Response
        simulated_ans = generate_simulated_response(question, category)
        return jsonify({
            "answer": simulated_ans,
            "source": "VoxMentor Smart Simulation",
            "success": True
        })
        
    except Exception as e:
        logger.error(f"Unexpected error in /api/ask: {e}")
        return jsonify({"error": "An internal server error occurred", "details": str(e)}), 500

if __name__ == '__main__':
    port = int(os.getenv("PORT", 5000))
    debug_mode = os.getenv("FLASK_ENV", "development") == "development"
    
    logger.info(f"Starting VoxMentor backend on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=debug_mode)
