# VoxMentor 🎙️

**VoxMentor** is a personal AI mentoring and productivity tool — a voice + text question-answer assistant that delivers instant, contextual explanations for anyone who wants clearer guidance. Speak or type your question, pick a category, and get a structured, helpful answer right away.

Built and designed by **[Muddam Kavya Sree](https://www.linkedin.com/in/kavya-sree-muddam-992227359)** — a developer with a passion for web technologies, AI integration, and accessibility.

---

## 🚀 Live Demo
> Deploy your own copy — see the [Deployment Guide](#-deployment-guide) below.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎙️ **Voice Input** | Speak your question using the browser's Web Speech API — no extra software needed |
| ⌨️ **Text Input** | Type questions into the textarea and edit voice-transcribed text before submitting |
| 🤖 **AI Dual Engine** | Connects to Google Gemini API when a key is provided; falls back to a built-in smart response engine |
| 🔊 **Read Aloud (TTS)** | Hear answers spoken back via the browser's Speech Synthesis API |
| 📋 **Copy to Clipboard** | One-click copy of any AI response |
| 🕓 **Recent Questions** | Last 5 questions stored in `localStorage` — click to replay any cached answer |
| 🌙 **Light / Dark Mode** | Toggle between a deep space dark theme and a soft cream light theme |
| 📱 **Fully Responsive** | Clean layout across mobile, tablet, and desktop screens |
| ⚡ **Standalone Mode** | Runs directly from `index.html` — no server required for demos and previewing |

---

## 🛠️ Tech Stack

- **Frontend**: HTML5 (semantic), CSS3 (Flexbox, Grid, custom variables, keyframe animations), Vanilla JavaScript (ES6+)
- **Browser APIs**: Web Speech API (speech-to-text), SpeechSynthesis (text-to-speech), LocalStorage, Clipboard API
- **Backend**: Python 3, Flask, Flask-CORS, python-dotenv
- **AI Integration**: Google Generative AI SDK (`google-generativeai`) — Gemini 1.5 Flash

---

## 📂 Project Structure

```
VoxMentor/
├── index.html          # Main page — all sections, components, and layout
├── styles.css          # Design system, theme tokens, animations, responsive rules
├── script.js          # Voice logic, API calls, typing effects, TTS, history
├── app.py              # Flask backend — serves static files + /api/ask endpoint
├── requirements.txt    # Python dependencies
├── .env.example        # Environment variable template
└── README.md           # This file
```

---

## 💻 Local Setup

### Option A — Standalone (No Installation)
Simply open `index.html` in **Google Chrome** or **Microsoft Edge**. The app runs with the built-in smart response engine. No Python required.

> ⚠️ Voice input (Web Speech API) works best in **Chrome** and **Edge**. Firefox and Safari have limited or no support.

---

### Option B — Full Stack with Flask

**1. Clone the repository**
```bash
git clone https://github.com/muddamkavyasreetpt-gif/VoxMentor.git
cd VoxMentor
```

**2. Install Python dependencies**
```bash
pip install -r requirements.txt
```

**3. Configure environment**
```bash
# Windows
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

**4. Start the server**
```bash
python app.py
```

**5. Open in browser**
```
http://127.0.0.1:5000/
```

The status indicator in the input card will turn **green** — confirming Flask is connected.

---

## 🔑 Connecting a Real AI API (Google Gemini)

1. Get a **free** API key at [Google AI Studio](https://aistudio.google.com/).
2. Open `.env` and set:
   ```env
   GEMINI_API_KEY=AIzaSy...your_key_here...
   ```
3. Restart the Flask server — responses will now come from Gemini 1.5 Flash live.

---

## 🎙️ How Voice Input Works

1. Click the **microphone button** in the input card.
2. Your browser requests microphone permission (first time only).
3. The button glows red, a pulse ring appears, and the voice wave visualizer activates.
4. Speak your question clearly — the browser transcribes it in real time.
5. The text fills the textarea automatically when you stop speaking.
6. Edit the text if needed, then click **Ask VoxMentor**.
7. If the browser doesn't support the Web Speech API, a friendly message appears and text input remains fully functional.

---

## 🌐 Deployment Guide

### Static Frontend (GitHub Pages / Vercel / Netlify)
Since the frontend is a static site, it can be hosted for free:

- **Vercel**: Import repo → click Deploy. Done.
- **Netlify**: Drag-and-drop the project folder or connect via GitHub.
- **GitHub Pages**: Repo Settings → Pages → Source: `main` branch → Save.

*The app automatically activates standalone simulator mode when hosted statically.*

### Backend API (Render / PythonAnywhere)
To host the Flask backend publicly:

1. Create a **Render Web Service** → link your GitHub repo.
2. Set **Build Command**: `pip install -r requirements.txt`
3. Set **Start Command**: `gunicorn app:app` or `python app.py`
4. Add environment variable: `GEMINI_API_KEY=your_key`
5. Update `backendUrl` in `script.js` to your Render service URL.

---

## 🤝 Pushing to GitHub

```bash
git init
git add .
git commit -m "Initial commit — VoxMentor voice AI app"
git branch -M main
git remote add origin https://github.com/muddamkavyasreetpt-gif/VoxMentor.git
git push -u origin main
```

---

## 👩‍💻 About the Developer

**Muddam Kavya Sree** — a developer passionate about web technologies, AI integration, and building tools that make learning more accessible.

VoxMentor was built as a personal project to explore voice interfaces, LLM API integration, and modern frontend design — combining them into a practical, openly deployable tool for anyone who wants faster, clearer mentoring.

| Profile | Link |
|---------|------|
| 🐙 GitHub | [github.com/muddamkavyasreetpt-gif](https://github.com/muddamkavyasreetpt-gif) |
| 💼 LinkedIn | [linkedin.com/in/kavya-sree-muddam-992227359](https://www.linkedin.com/in/kavya-sree-muddam-992227359) |

---

*VoxMentor is intended for anyone who wants clearer explanations — learners, self-starters, and curious minds.*
