/* eslint-disable @typescript-eslint/no-require-imports */
const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');

const envPath = path.resolve(__dirname, '../../.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const apiKeyMatch = envContent.match(/GEMINI_API_KEY="([^"]+)"/);
const apiKey = apiKeyMatch ? apiKeyMatch[1] : null;

if (!apiKey) {
    console.error("API Key not found");
    process.exit(1);
}

// NOTE: We cannot easily use listModels via GoogleGenerativeAI SDK directly in this version easily without getting the model manager.
// But we can try a direct fetch.
// Actually, the SDK doesn't expose listModels on the main class easily.
// Let's try to just use 'gemini-1.5-flash' again but maybe I made a typo or the region is an issue?
// "models/gemini-1.5-flash is not found for API version v1beta"
// This is very strange as it is the standard model.
// Maybe the user's API key is for Vertex AI? No, it looks like a standard AI Studio key (starts with AIza).

// Let's try a direct REST call to list models using the key.
const start = async () => {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();
        if (data.models) {
            console.log("Available models:");
            data.models.forEach(m => console.log(m.name));
        } else {
            console.log("No models found or error:", data);
        }
    } catch (e) {
        console.error("Fetch error:", e);
    }
}

start();
