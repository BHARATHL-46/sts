import express from 'express';
import { metricsStore } from '../utils/metricsStore.js';

const router = express.Router();

router.get('/summary', (req, res) => {
    try {
        const summary = metricsStore.getSummary();
        res.json(summary);
    } catch (error) {
        console.error("Error in /summary:", error);
        res.status(500).json({ error: error.message });
    }
});

router.get('/history', (req, res) => {
    try {
        const history = metricsStore.getHistory();
        res.json(history);
    } catch (error) {
        console.error("Error in /history:", error);
        res.status(500).json({ error: error.message });
    }
});

router.get('/requests', (req, res) => {
    try {
        const requests = metricsStore.getRecentRequests();
        res.json(requests);
    } catch (error) {
        console.error("Error in /requests:", error);
        res.status(500).json({ error: error.message });
    }
});

router.get('/request/:requestId', (req, res) => {
    try {
        const request = metricsStore.getRequestById(req.params.requestId);
        if (request) {
            res.json(request);
        } else {
            res.status(404).json({ error: "Request not found" });
        }
    } catch (error) {
        console.error("Error in /request/:id:", error);
        res.status(500).json({ error: error.message });
    }
});

router.post('/mos', (req, res) => {
    try {
        const { requestId, score } = req.body;
        if (!requestId || score === undefined) {
            return res.status(400).json({ error: "requestId and score are required" });
        }
        const updated = metricsStore.updateRequest(requestId, { mosScore: Number(score) });
        if (updated) {
            res.json({ success: true });
        } else {
            res.status(404).json({ error: "Request not found" });
        }
    } catch (error) {
        console.error("Error in /mos:", error);
        res.status(500).json({ error: error.message });
    }
});

router.post('/wer', (req, res) => {
    try {
        const { requestId, originalText, recognizedText } = req.body;
        if (!requestId || originalText === undefined || recognizedText === undefined) {
            return res.status(400).json({ error: "requestId, originalText and recognizedText are required" });
        }
        
        const werScore = metricsStore.calculateWER(originalText, recognizedText);
        const updated = metricsStore.updateRequest(requestId, { 
            originalText, 
            recognizedText, 
            werScore: parseFloat(werScore.toFixed(4)) 
        });
        
        if (updated) {
            res.json({ success: true, werScore });
        } else {
            res.status(404).json({ error: "Request not found" });
        }
    } catch (error) {
        console.error("Error in /wer:", error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
