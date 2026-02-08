import { model } from "./ai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { TaskCategory } from "./types";

/**
 * Smart Task Extractor
 * Parses text input and extracts multiple tasks intelligently
 */

export interface ExtractedTask {
    title: string;
    description?: string;
    deadline?: string;
    category?: "DEEP_WORK" | "SHALLOW_WORK" | "CHORE";
    effortScore?: number;
    isAmbiguous?: boolean;
}

/**
 * Extracts multiple tasks from pasted text or voice input
 * Handles various formats: bullet points, numbered lists, comma-separated, etc.
 */
export async function extractMultipleTasks(input: string): Promise<ExtractedTask[]> {
    // Quick check: if input looks like a single task, return it directly
    if (!containsMultipleTasks(input)) {
        return [{
            title: input.trim(),
            description: undefined,
            deadline: undefined
        }];
    }

    try {
        // Use AI to intelligently parse and split tasks
        const prompt = `
You are a task extraction assistant. Parse the following text and extract individual tasks.

Input: "${input}"

Return a JSON array of tasks. Each task should have:
- title: A concise task title
- description: Optional additional context (or null)
- deadline: Optional deadline if mentioned (ISO format or null)

Rules:
- Split on bullets (•, -, *), numbers (1., 2.), or natural separators (commas, "and")
- Clean up formatting
- Extract deadlines if mentioned (e.g., "by Friday", "tomorrow")
- If it's clearly one task, return array with single item
- Maximum 10 tasks

Example input: "Buy groceries, finish report by Friday, and call mom"
Example output: [
  {"title": "Buy groceries", "description": null, "deadline": null},
  {"title": "Finish report", "description": null, "deadline": "2024-02-09"},
  {"title": "Call mom", "description": null, "deadline": null}
]

Return ONLY the JSON array, no markdown formatting.
`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text().trim();

        // Remove markdown code blocks if present
        const cleanedText = responseText
            .replace(/```json\n?/g, '')
            .replace(/```\n?/g, '')
            .trim();

        const tasks = JSON.parse(cleanedText);

        // Validate and return
        if (Array.isArray(tasks) && tasks.length > 0) {
            return tasks.slice(0, 10); // Max 10 tasks
        }

        // Fallback: return original as single task
        return [{
            title: input.trim(),
            description: undefined,
            deadline: undefined
        }];

    } catch (error) {
        console.error("Smart extraction failed:", error);

        // Fallback: simple split on common separators
        return simpleSplit(input);
    }
}

/**
 * Simple heuristic to detect if input contains multiple tasks
 */
function containsMultipleTasks(input: string): boolean {
    const multiTaskIndicators = [
        /^\s*[-•*]\s+/m,           // Bullet points
        /^\s*\d+\.\s+/m,           // Numbered lists
        /,\s*(and\s+)?/,           // Commas with optional "and"
        /\n.*\n/,                  // Multiple lines
    ];

    return multiTaskIndicators.some(pattern => pattern.test(input));
}

/**
 * Fallback: simple text splitting
 */
function simpleSplit(input: string): ExtractedTask[] {
    // Try splitting by newlines first
    let parts = input.split('\n').filter(line => line.trim().length > 0);

    // If only one line, try splitting by commas
    if (parts.length === 1) {
        parts = input.split(/,\s*(?:and\s+)?/).filter(p => p.trim().length > 0);
    }

    // Clean up bullets and numbers
    return parts.map(part => ({
        title: part
            .replace(/^\s*[-•*]\s+/, '')
            .replace(/^\s*\d+\.\s+/, '')
            .trim(),
        description: undefined,
        deadline: undefined
    })).slice(0, 10);
}
