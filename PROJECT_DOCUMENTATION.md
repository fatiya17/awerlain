# Awerlain - Execution First Productivity System

## Inspiration
The modern productivity landscape is broken. We have more tools than ever—Notion, Trello, Todoist, Calendars—yet we feel more overwhelmed than productive. This is the **"Productivity Paradox"**. 

My inspiration came from realizing that the core problem isn't capturing tasks, but the **Cognitive Overload** of deciding what to do next and the friction of starting. We suffer from "Analysis Paralysis" where we spend more time organizing work than actually doing it. People don't need another list; they need a *Decision Engine*.

I wanted to build a system that acts like a compassionate but firm executive assistant: one that understands your energy levels, cuts through the noise, and tells you exactly what to focus on right now. A tool that bridges the gap between *Intention* and *Action*.

## What it does
**Awerlain** is an AI-powered "Adaptive Productivity System" designed to reduce friction and force execution.

*   **Smart Focus Engine:** Instead of a static to-do list, Awerlain uses an algorithm to rank tasks based on deadlines, effort, strategic value, and most importantly, your current **Energy Level**.
*   **Atomic Breakdown (AI):** Overwhelmed by "Write Thesis"? The system uses **Google Gemini 3** to break down massive, scary tasks into small, actionable "Atomic Steps" (e.g., "Open document", "Write title") that take <5 minutes, removing the fear of starting.
*   **Momentum Mode:** A distraction-free, "Zen-like" interface that focuses you on one single task at a time. It features a "2-Minute Starter" to overcome inertia.
*   **Energy-Based Planning:** The system adapts to you. Feeling low energy? It suggests shallow work. High energy? It pushes deep work. It aligns tasks with your biological rhythm.
*   **Persona Modes:** Whether you're a Student, Developer, or Freelancer, Awerlain adjusts its prioritization logic to fit your specific workflow needs (e.g., developers need long blocks of deep work; students need deadline management).

## How I built it
I built Awerlain with a focus on speed, interactivity, and a premium "Calm" aesthetic.

*   **Core Framework:** [Next.js 16](https://nextjs.org/) (App Router) for a robust, server-side rendered application with React 19.
*   **AI Intelligence:** [Google Gemini 3 API](https://ai.google.dev/) powers the "Brain" of the application. It handles:
    *   Semantic understanding of tasks.
    *   Intelligent breakdown of complex projects into subtasks.
    *   Context-aware coaching and encouragement.
*   **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) for a utility-first, performant design system, coupled with `shadcn/ui` for accessible, high-quality components. I aimed for a "Steve Jobs-esque" minimalist design.
*   **Database:** [PostgreSQL](https://www.postgresql.org/) with [Prisma ORM](https://www.prisma.io/) offers type-safe database access and robust data modeling for users, tasks, and energy logs.
*   **State Management:** [Zustand](https://github.com/pmndrs/zustand) for lightweight, efficient client-side state management, critical for the timer and momentum tracking.
*   **Animations:** `framer-motion` / `tw-animate-css` for buttery smooth transitions that make the app feel "alive".

## Challenges I ran into
*   **Balancing AI with User Control:** I initially struggled with how much the AI should "take over." If it's too automated, users feel loss of agency. If it's too manual, it's just another list. Finding the "Co-pilot" sweet spot—where AI suggests but the user decides—was a key UX challenge.
*   **Prompt Engineering for Structure:** Getting consistent, structured JSON responses from LLMs for task breakdowns can be tricky. I had to refine my prompts significantly to ensure the "Atomic Steps" were truly actionable and not just vague advice.
*   **State Hydration:** managing the persistent timer state across page navigations and server/client boundaries in Next.js 16 required careful architectural decisions to prevent the timer from resetting or losing sync.
*   **Designing for "Calm":** It is paradoxically difficult to design a "simple" interface. Removing clutter while keeping functionality accessible required many iterations of design reduction.

## Accomplishments that I'm proud of
*   **The "Atomic Breakdown" Feature:** Watching a vague, intimidating task like "Build a House" get instantly turned into a checklist of manageable 10-minute tasks by Gemini is magical. It truly solves the "Where do I start?" problem.
*   **The "Momentum" Experience:** I am proud of the visual feedback loops—the fire icons, the progress rings, the streaks. It gamifies productivity in a healthy, non-intrusive way.
*   **The Adaptive Scoring Algorithm:** I moved beyond simple "High/Medium/Low" priority. My engine considers *Energy Fit*—a novel concept that prevents burnout by not suggesting hard tasks when you're tired.
*   **A "Premium" Feel:** I achieved a design standard that feels professional and distinct from the sea of generic productivity tools.

## What I learned
*   **Execution > Planning:** The most valuable feature isn't the one that helps you plan perfect weeks, but the one that gets you to work for *just 2 minutes* right now.
*   **Context is King:** A task's priority is relative. "Check Email" is high priority when tired, but a distraction when energetic. Context-aware apps are the future.
*   **AI as a Compass, Not a Captain:** AI is best used to reduce decision fatigue (giving options/structure) rather than doing the actual work. It empowers the user to be the pilot.

## What's next for Awerlain - Execution First Productivity System
*   **Mobile App (React Native):** Productivity happens everywhere. A companion app for quick capture and "on-the-go" momentum tracking is my next major milestone.
*   **Deeper Integrations:** Connecting directly to Google Calendar, Slack, and GitHub to auto-import tasks and block time ("Reality-Based Planning").
*   **Advanced "Quantified Self" Insights:** Using Gemini to analyze weeks of data to tell you: "You are most productive on Tuesdays at 10 AM" or "You underestimate task duration by 40%."
*   **Voice Command Center:** Implementing a "Jarvis-like" voice interface for hands-free task capture and daily briefings.

---

## Hackathon Submission: Gemini Integration

Awerlain is powered by the **Gemini API**, leveraging the speed and reasoning of the new **Gemini 3 Flash Preview** model to act as a real-time "Execution Intelligence" layer. I used **Antigravity**, Google's advanced AI coding agent, to accelerate the development of this complex system, effectively pair-programming the entire architecture.

The application integrates **Gemini 3** in three critical ways:
1.  **Semantic Task Analysis:** Gemini 3 Flash parsers natural language inputs (e.g., "thesis due friday") into structured data with precise deadlines, effort scores, and energy costs, utilizing its native JSON mode for reliability.
2.  **Atomic Breakdown Engine:** When users face daunting projects, Gemini 3 acts as a "Cognitive Decompiler," instantly breaking down large tasks into 5-minute actionable micro-steps to overcome analysis paralysis.
3.  **Behavioral AI Coach (Gemini Chatbot)**: The system features an embedded Gemini Chatbot that detects when users are "stuck" or skipping tasks. It intervenes with compassionate, psychology-based micro-interventions to unblock momentum without judgment.

By combining **Antigravity** for build velocity and **Gemini 3 Flash** for runtime intelligence, Awerlain demonstrates how AI can move beyond text generation to become an active engine of human agency.

### Gemini 3 Technical Implementation Deep Dive
*Reference: Gemini 3 Developer Guide*

Below are the specific models, features, techniques, and functions from the Gemini 3 family used in Awerlain:

*   **Model: `gemini-3-flash-preview`**
    *   **Usage**: Configured in `src/lib/ai.ts` as the primary intelligence driver.
    *   **Why**: Chosen for its balance of reasoning capability and speed (crucial for real-time UI interactions like task breakdown) and its cost-effectiveness ($0.50/1M tokens) allowing for frequent "micro-coaching" calls without budget concerns.

*   **Structured Outputs (JSON Mode)**
    *   **Technique**: Utilizing `responseMimeType: "application/json"` in the model configuration.
    *   **Implementation**: Used in `generateAtomicSteps` and `processTaskInput` (in `src/actions/taskActions.ts`). This allows the application to receive pure JSON objects directly from the API, eliminating the need for fragile regex parsing or post-processing, ensuring reliable data extraction for database storage.

*   **Reasoning Engine (Implicit "Thinking")**
    *   **Feature**: Leveraging Gemini 3's default dynamic "Thinking" process (referenced in Guide as `thinking_level` defaulting to 'high' for complex tasks).
    *   **Implementation**: Applied in the **Atomic Breakdown Engine**. When a user inputs a vague task like "Build a Startup," the model doesn't just predict text; it reasons through the logical dependency chain to produce a chronological step-by-step execution plan.

*   **Precise Prompting & Context Management**
    *   **Technique**: Following Gemini 3 "Prompting best practices" (Guide Page 20) for concise instructions and clear context anchors.
    *   **Implementation**: In `getWeeklyInsights` (`src/actions/reflectionActions.ts`), we construct a prompt with a high density of user data (Focus Hours, Skip Counts, Blockers). We explicitly instruct the model to act as an "Elite Productivity Coach," effectively using **System Instructions** via prompt engineering to steer the model's persona (Guide Page 20 "Output verbosity").

*   **Zero-Shot Chain of Thought**
    *   **Technique**: Asking the model to "Break this down" without prior examples for every specific domain.
    *   **Implementation**: The `generateAtomicSteps` function relies on the model's internal world knowledge to infer subtasks for any domain (coding, writing, chores) without fine-tuning.
