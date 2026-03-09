import axios from 'axios';
import fs from 'fs';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const apiKey = process.env.OPENAI_API_KEY;
const baseUrl = "https://apidev.navigatelabsai.com";

export async function chatCompletion(messages) {
    try {
        const response = await axios.post(
            `${baseUrl}/v1/chat/completions`,
            {
                model: "gemini-2.5-flash",
                messages: messages,
            },
            {
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
                },
            }
        );
        return response.data.choices[0].message.content;
    } catch (error) {
        console.error("Error in chatCompletion:", error.response?.data || error.message);
        throw error;
    }
}

export async function textToSpeech(text, outputFile = "response.wav") {
    try {
        const response = await axios.post(
            `${baseUrl}/v1/audio/speech`,
            {
                model: "gpt-4o-mini-tts",
                voice: "alloy",
                input: text,
            },
            {
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                },
                responseType: "arraybuffer",
            }
        );

        fs.writeFileSync(outputFile, response.data);
        console.log(`🔊 Audio saved as ${outputFile}`);
        return outputFile;
    } catch (error) {
        console.error("Error in textToSpeech:", error.response?.data || error.message);
        throw error;
    }
}
