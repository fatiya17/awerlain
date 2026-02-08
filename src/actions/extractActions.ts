"use server";

import { model } from "@/lib/ai";
import { ExtractedTask } from "@/lib/smartExtractor";

// Helper to convert File/Blob to GenerativePart (Base64)
async function fileToGenerativePart(file: File) {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return {
        inlineData: {
            data: buffer.toString("base64"),
            mimeType: file.type,
        },
    };
}

const COMMON_PROMPT = `
    Analyze the provided input (image or audio) and extract actionable tasks.
    Return a JSON array where each object has:
    - title: concise task name
    - description: extra details/context (optional)
    - deadline: ISO date string if mentioned (optional)
    
    Example output format:
    [
      {"title": "Buy milk", "description": "2 cartons", "deadline": null},
      {"title": "Submit report", "description": "Q3 Financials", "deadline": "2024-10-15"}
    ]
    
    Return ONLY JSON.
`;

export async function extractTasksFromImage(formData: FormData) {
    try {
        const file = formData.get("file") as File;
        if (!file) return { success: false, error: "No file provided" };

        const imagePart = await fileToGenerativePart(file);

        const prompt = `
            Analyze this image. It could be a handwritten note, a screenshot of a chat/email, or a schedule/calendar.

            DETECT CONTEXT:
            1. If it's a **Schedule/Calendar**: Extract events as tasks. Set 'deadline' to the specific time mentioned.
            2. If it's a **Chat/Email/Text**: Extract actionable "To-Do" items. Ignore pleasantries.
            3. If it's **Handwritten**: Decipher the tasks.

            OUTPUT JSON ARRAY STRICTLY:
            [
              {
                "title": "Task Name",
                "description": "Brief details",
                "deadline": "ISO String or null",
                "category": "DEEP_WORK" | "SHALLOW_WORK" | "CHORE",
                "effortScore": 1-5 (1=Easy, 5=Hard),
                "isAmbiguous": boolean (true if handwriting is hard to read or task is vague)
              }
            ]
        `;

        const result = await model.generateContent([
            prompt,
            imagePart
        ]);

        const text = result.response.text();
        const cleanedText = text.replace(/```json|```/g, "").trim();
        const tasks: ExtractedTask[] = JSON.parse(cleanedText);

        return { success: true, tasks };
    } catch (error) {
        console.error("Image Extraction Error:", error);
        return { success: false, error: "Failed to analyze image" };
    }
}

export async function extractTasksFromAudio(formData: FormData) {
    console.log("Audio Extraction: Started");
    try {
        const file = formData.get("file") as File;
        if (!file) {
            console.error("Audio Extraction: No file found");
            return { success: false, error: "No audio provided" };
        }

        console.log(`Audio Extraction: Received file ${file.name}, size: ${file.size}, type: ${file.type}`);
        const audioPart = await fileToGenerativePart(file);
        console.log("Audio Extraction: Converted to GenerativePart");

        const result = await model.generateContent([
            COMMON_PROMPT + "\nNote: This is an audio recording. Transcribe and extract tasks.",
            audioPart
        ]);
        console.log("Audio Extraction: Gemini response received");

        const text = result.response.text();
        const cleanedText = text.replace(/```json|```/g, "").trim();
        const tasks: ExtractedTask[] = JSON.parse(cleanedText);

        return { success: true, tasks };
    } catch (error: any) {
        console.error("Audio Extraction Error:", error);
        return { success: false, error: error.message || "Failed to process audio (Unknown error)" };
    }
}
