# 🧠 Awerlain: Execution Intelligence System

> **"To-Do Lists create noise. Awerlain creates focus."**

![Awerlain Banner](public/preview.png) **Awerlain** is not just another task manager. It is an **Execution Intelligence System** powered by Gemini 3, designed to bridge the gap between "Intention" and "Action." Built specifically for the **Google DeepMind Gemini 3 Hackathon**.

[![Built with Gemini](https://img.shields.io/badge/AI-Gemini%202.0%20Flash-blue?style=for-the-badge&logo=google-gemini)](https://deepmind.google/technologies/gemini/)
[![Next.js](https://img.shields.io/badge/Framework-Next.js%2014-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Database-Prisma%20ORM-3982CE?style=for-the-badge&logo=prisma)](https://www.prisma.io/)

---

## 🛑 The Problem: The "Productivity Paradox"

Modern knowledge workers face a crisis not of *tools*, but of *cognitive bandwidth*:
1.  **Cognitive Overload:** We have too many tasks and decision fatigue sets in before we even start.
2.  **The Action Gap:** We write tasks down ("Write Report"), but they feel too heavy to start, leading to procrastination.
3.  **Friction:** Manually inputting details, deadlines, and subtasks is tedious.

**Result:** To-do lists become graveyards of good intentions.

---

## ⚡ The Solution: Awerlain

Awerlain uses **Behavioral Psychology** principles combined with **Multimodal Generative AI** to remove friction and force execution.

### ✨ Key Features (The Magic)

#### 1. 👁️ Multimodal Capture (Vision)
Stop typing out schedules or transcribing whiteboard notes.
* **How it works:** Upload a screenshot of a chat, a photo of a handwritten schedule, or an email thread.
* **AI Power:** Gemini Vision analyzes the image, extracts context/deadlines, and structures it into actionable data instantly.

#### 2. 🧠 Smart Decision Engine
Eliminate "Decision Paralysis." You don't choose what to do; the system does.
* **How it works:** Our engine calculates a dynamic **Priority Score** based on Deadline Proximity, Task Effort, **User Energy Level**, and Persona (e.g., Developer vs. Student).
* **Result:** The UI hides everything else and shows you only the **ONE** most important task to focus on right now.

#### 3. 🛡️ Deep Focus Mode (Execution OS)
A UI designed to kill distraction.
* **How it works:** When you start a task, the interface transforms into a full-screen Execution Mode. No sidebar, no navigation, no other tasks. Just a timer and the current micro-step.

#### 4. 🤖 AI Behavioral Coach (Intervention)
Trying to skip a hard task? Not so fast.
* **How it works:** If you try to "Skip" a high-priority task, the AI Coach intercepts.
* **AI Power:** It asks *why* (e.g., "Too hard?", "Low energy?"). Gemini then acts as a **Behavioral Scientist**, generating a specific **"Micro-Intervention"** to persuade you to start (e.g., "Forget the quality, just write the first sentence for 2 minutes").

---

## 💎 Gemini 3 Integration (Under The Hood)

We leverage **Gemini 2.0 Flash / Pro** to power the 3 core layers of the system:

| System Layer | Function | Prompt Engineering Strategy |
| :--- | :--- | :--- |
| **Input Layer** | `extractTasksFromImage` | Multimodal analysis to detect context types (Schedule vs. Chat vs. Notes) and extract ISO dates from pixels. |
| **Logic Layer** | `breakdownTask` | **Context-Aware Breakdown.** It intelligently decides *when* to break a task down. If `Effort Score > 3`, it generates atomic micro-steps. If the task is simple, it saves tokens. |
| **Behavior Layer** | `getAiIntervention` | Persona-based prompting. Gemini adopts the persona of a "Performance Coach" to generate psychological nudges instead of generic advice. |

---

## 🚀 Quick Start

Follow these steps to run Awerlain locally:

### Prerequisites
* Node.js 18+
* Database (SQLite for dev, PostgreSQL for prod)
* Google Gemini API Key

### Installation

1.  **Clone the Repository**
    ```bash
    git clone [https://github.com/username/awerlain.git](https://github.com/username/awerlain.git)
    cd awerlain
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Setup Environment**
    Create a `.env` file in the root directory:
    ```env
    DATABASE_URL="file:./dev.db"
    GEMINI_API_KEY="paste_your_google_ai_studio_key_here"
    ```

4.  **Setup Database**
    ```bash
    npx prisma db push
    npx prisma generate
    ```

5.  **Run the Server**
    ```bash
    npm run dev
    ```
    Open `http://localhost:3000` in your browser.

---

## 🗺️ Roadmap

* [x] **MVP:** Smart Capture, Focus Card, Execution Mode.
* [x] **AI Integration:** Vision Capture & Behavioral Coach.
* [ ] **Phase 2:** Voice Command Integration (Multimodal Audio).
* [ ] **Phase 3:** Calendar Bi-directional Sync.
* [ ] **Phase 4:** Team/Multi-player Mode.

---

## 🤝 Contributing

This project was built for a hackathon, but we welcome contributions! Please feel free to open an Issue or Pull Request.

**License:** MIT
**Created by:** Fatiya Labibah