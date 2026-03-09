import express from 'express';
import { chatCompletion, textToSpeech } from '../openaiService.js';
import path from 'path';
import fs from 'fs';
import { metricsStore } from '../utils/metricsStore.js';

const router = express.Router();

// Chat route
router.post('/chat', async (req, res) => {
    const { messages, assistantName } = req.body;
    const startTime = Date.now();
    let requestId;
    try {
        const systemPrompt = {
            role: "system",
            content: `You are an educational assistant with AI Teaching agent named ${assistantName}. Answer questions with brief and direct responses. Keep answers under 3 sentences. 
              For off-topic queries, reply with: "Sorry, I cannot help with that."`
        };

        const responseText = await chatCompletion([systemPrompt, ...messages]);
        const responseTime = Date.now() - startTime;
        requestId = metricsStore.addRequest({
            apiType: 'chat',
            responseTime,
            status: 'success'
        });
        res.json({ text: responseText, requestId });
    } catch (error) {
        const responseTime = Date.now() - startTime;
        metricsStore.addRequest({
            apiType: 'chat',
            responseTime,
            status: 'error'
        });
        res.status(500).json({ error: "Failed to get chat response" });
    }
});

// Audio generation route
router.post('/generate-audio', async (req, res) => {
    const { text, interactionId } = req.body;
    const startTime = Date.now();
    let requestId;
    try {
        const fileName = `response_${Date.now()}.wav`;
        const filePath = path.join(process.cwd(), 'public', fileName);
        if (!fs.existsSync(path.join(process.cwd(), 'public'))) {
            fs.mkdirSync(path.join(process.cwd(), 'public'));
        }

        await textToSpeech(text, filePath);
        const responseTime = Date.now() - startTime;
        requestId = metricsStore.addRequest({
            apiType: 'tts',
            interactionId,
            responseTime,
            status: 'success',
            originalText: text
        });
        res.json({ audioUrl: `/public/${fileName}`, requestId });
    } catch (error) {
        const responseTime = Date.now() - startTime;
        metricsStore.addRequest({
            apiType: 'tts',
            interactionId,
            responseTime,
            status: 'error',
            originalText: text
        });
        res.status(500).json({ error: "Failed to generate audio" });
    }
});

// Quiz route
router.post('/quiz', async (req, res) => {
    const { topic } = req.body;
    const startTime = Date.now();
    try {
        const prompt = `Generate a 5-question multiple-choice quiz on "${topic}". Format it as JSON with questions, options, and answers.`;
        const responseText = await chatCompletion([{ role: "user", content: prompt }]);
        const responseTime = Date.now() - startTime;
        metricsStore.addRequest({
            apiType: 'chat',
            responseTime,
            status: 'success'
        });

        let cleanedJson = responseText.trim();
        const jsonMatch = cleanedJson.match(/\[[\s\S]*\]/);
        if (jsonMatch) cleanedJson = jsonMatch[0];

        res.json({ quiz: JSON.parse(cleanedJson) });
    } catch (error) {
        const responseTime = Date.now() - startTime;
        metricsStore.addRequest({
            apiType: 'chat',
            responseTime,
            status: 'error'
        });
        res.status(500).json({ error: "Failed to generate quiz" });
    }
});

// Quiz feedback route
router.post('/quiz-feedback', async (req, res) => {
    const { score, total, topic, assistantName } = req.body;
    const startTime = Date.now();
    try {
        const prompt = `As ${assistantName}, give a short (1-2 sentences) feedback for a quiz on "${topic}" with score ${score}/${total}.`;
        const feedbackText = await chatCompletion([{ role: "user", content: prompt }]);
        const responseTime = Date.now() - startTime;
        metricsStore.addRequest({
            apiType: 'chat',
            responseTime,
            status: 'success'
        });
        res.json({ text: feedbackText });
    } catch (error) {
        const responseTime = Date.now() - startTime;
        metricsStore.addRequest({
            apiType: 'chat',
            responseTime,
            status: 'error'
        });
        res.status(500).json({ error: "Failed to generate feedback" });
    }
});

// Question explanation route
router.post('/explain-question', async (req, res) => {
    const { question, options, userSpeech, assistantName } = req.body;
    const startTime = Date.now();
    try {
        const systemPrompt = {
            role: "system",
            content: `You are ${assistantName}, an AI tutor. Explain the question: "${question}" and options: ${options.join(', ')}. 
                      Don't give the answer. Keep it brief (max 3 sentences) and motivating.`
        };

        const responseText = await chatCompletion([systemPrompt, { role: "user", content: userSpeech || "Please explain this question." }]);
        const responseTime = Date.now() - startTime;
        metricsStore.addRequest({
            apiType: 'chat',
            responseTime,
            status: 'success'
        });
        res.json({ text: responseText });
    } catch (error) {
        const responseTime = Date.now() - startTime;
        metricsStore.addRequest({
            apiType: 'chat',
            responseTime,
            status: 'error'
        });
        res.status(500).json({ error: "Failed to explain question" });
    }
});

export default router;