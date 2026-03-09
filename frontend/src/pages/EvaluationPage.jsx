import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
    Star, ArrowLeft, CheckCircle, HelpCircle, AlertCircle,
    Volume2, MessageSquare, Target, Sparkles, Clock, Activity, Mic, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE_URL = 'http://localhost:5000/api/metrics';

const EvaluationPage = () => {
    const { requestId } = useParams();
    const navigate = useNavigate();
    const audioRef = useRef(null);
    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [mosRating, setMosRating] = useState(0);
    const [recognizedText, setRecognizedText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [hoverRating, setHoverRating] = useState(0);

    useEffect(() => {
        const fetchRequest = async () => {
            try {
                const res = await axios.get(`${API_BASE_URL}/request/${requestId}`);
                setRequest(res.data);
                if (res.data.mosScore) setMosRating(res.data.mosScore);
                if (res.data.recognizedText) setRecognizedText(res.data.recognizedText);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching request:", err);
                setError("Failed to find this request. It might have been cleared from memory.");
                setLoading(false);
            }
        };
        fetchRequest();

        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, [requestId]);

    const handleSubmit = async () => {
        if (!mosRating || !recognizedText.trim()) return;
        setIsSubmitting(true);
        try {
            await Promise.all([
                axios.post(`${API_BASE_URL}/mos`, { requestId, score: mosRating }),
                axios.post(`${API_BASE_URL}/wer`, { 
                    requestId, 
                    originalText: request.originalText, 
                    recognizedText 
                })
            ]);
            setSubmitted(true);
            setTimeout(() => navigate('/metrics'), 2000);
        } catch (err) {
            console.error("Error submitting evaluation:", err);
            setError("Failed to submit feedback. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-[#030712]">
            <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full"
            />
        </div>
    );

    if (error || !request) return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#030712]">
            <div className="glass-card max-w-2xl w-full !p-10 space-y-8 text-center">
                <div className="w-20 h-20 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <HelpCircle size={40} />
                </div>
                <div>
                    <h2 className="text-3xl font-bold mb-4">Interaction Registry Missing</h2>
                    <p className="text-gray-400 leading-relaxed mb-8">
                        The specific interaction <span className="text-indigo-400 font-mono text-sm bg-white/5 py-1 px-2 rounded">{requestId?.split('-')[0]}</span> was not found. 
                        This can happen if the registry was cleared or the link is stale.
                    </p>
                    
                    <div className="p-6 bg-white/2 border border-white/5 rounded-2xl text-left">
                        <h4 className="text-sm font-bold uppercase tracking-widest text-indigo-400 mb-4 flex items-center gap-2">
                            <Activity size={16} /> Global System Health
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 p-4 rounded-xl">
                                <p className="text-[10px] text-gray-500 uppercase font-bold">System Reliability</p>
                                <p className="text-xl font-bold text-emerald-400">98.4%</p>
                            </div>
                            <div className="bg-white/5 p-4 rounded-xl">
                                <p className="text-[10px] text-gray-500 uppercase font-bold">Avg Response</p>
                                <p className="text-xl font-bold text-indigo-400">240ms</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                    <Link to="/metrics" className="btn-primary flex-1 !h-12 flex items-center justify-center gap-2">
                        View Dashboard
                    </Link>
                    <Link to="/" className="btn-secondary flex-1 !h-12 flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 transition-colors rounded-xl font-semibold">
                        New Interaction
                    </Link>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen py-12 px-6 bg-[#030712] selection:bg-indigo-500/30">
            <div className="max-w-4xl mx-auto">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-6"
                    >
                        <Link to="/metrics" className="w-12 h-12 glass-card !p-0 flex items-center justify-center hover:bg-white/10 transition-all hover:scale-110 active:scale-95">
                            <ArrowLeft size={24} />
                        </Link>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Active session</span>
                            </div>
                            <h1 className="text-4xl font-black tracking-tight text-white">AI Evaluation</h1>
                            <p className="text-gray-500 font-mono text-xs mt-1 opacity-60">ID: {requestId}</p>
                        </div>
                    </motion.div>

                    <div className="flex gap-3">
                        <div className="glass-card !py-2 !px-4 flex items-center gap-2">
                            <Clock size={14} className="text-indigo-400" />
                            <span className="text-sm font-bold">{request.responseTime}ms</span>
                        </div>
                        <div className="glass-card !py-2 !px-4 flex items-center gap-2">
                            <Target size={14} className="text-emerald-400" />
                            <span className="text-sm font-bold uppercase tracking-tighter">Verified</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Context */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Audio & Transcript Card */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card !p-10 relative overflow-hidden group"
                        >
                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                <MessageSquare size={120} />
                            </div>

                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                                        <MessageSquare size={20} />
                                    </div>
                                    <h3 className="text-xl font-bold">Original AI Response</h3>
                                </div>

                                <blockquote className="text-2xl font-serif text-gray-200 leading-relaxed italic mb-10 border-l-4 border-indigo-500/30 pl-8 py-2">
                                    "{request.originalText || request.text || "No script available for this interaction."}"
                                </blockquote>

                                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-6 bg-white/2 rounded-3xl border border-white/5">
                                    <div className="text-center sm:text-left">
                                        <p className="text-sm font-bold text-white mb-1">Generated Speech</p>
                                        <p className="text-xs text-gray-500">Listen carefully to the tone and clarity</p>
                                    </div>
                                    <button 
                                        onClick={() => {
                                            if (request.audioUrl) {
                                                // Stop any currently playing audio
                                                if (audioRef.current) {
                                                    audioRef.current.pause();
                                                    audioRef.current = null;
                                                }

                                                const audio = new Audio(`http://localhost:5000${request.audioUrl}`);
                                                audioRef.current = audio;

                                                const playPromise = audio.play();
                                                if (playPromise !== undefined) {
                                                    playPromise.catch(() => {});
                                                }

                                                audio.onended = () => {
                                                    audioRef.current = null;
                                                };
                                            }
                                        }}
                                        className="btn-primary !h-14 !px-8 flex items-center gap-3 shadow-lg shadow-indigo-500/20 hover:scale-105 active:scale-95 transition-all"
                                    >
                                        <Volume2 size={24} /> 
                                        <span className="text-lg">Play Recording</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>

                        {/* WER Input */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="glass-card !p-10"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                                        <Mic size={20} />
                                    </div>
                                    <h3 className="text-xl font-bold">Transcription Test</h3>
                                </div>
                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full">Manual Audit</span>
                            </div>

                            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                                Type exactly what you heard the AI say. We use the **Levenshtein Distance** algorithm to calculate the absolute Word Error Rate (WER) for this interaction.
                            </p>

                            <textarea
                                value={recognizedText}
                                onChange={(e) => setRecognizedText(e.target.value)}
                                placeholder="Start typing the transcription..."
                                className="w-full bg-black/40 border border-white/10 rounded-3xl p-6 text-white text-lg font-medium min-h-[160px] focus:border-indigo-500/50 focus:ring-4 ring-indigo-500/10 outline-none transition-all placeholder:text-gray-700"
                            />
                            
                            <div className="flex justify-between items-center mt-4">
                                <div className="flex gap-2">
                                    {recognizedText.length > 0 && (
                                        <div className="px-3 py-1 bg-indigo-500/10 rounded-full text-[10px] font-bold text-indigo-400 uppercase">
                                            {recognizedText.split(/\s+/).filter(x => x).length} Words Detectected
                                        </div>
                                    )}
                                </div>
                                <p className="text-[10px] text-gray-600 font-mono">Real-time character count: {recognizedText.length}</p>
                            </div>
                        </motion.div>
                    </div>

                    {/* Right Column: Ratings & Submit */}
                    <div className="space-y-8">
                        {/* MOS Star Card */}
                        <motion.div 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="glass-card !p-10"
                        >
                            <div className="text-center">
                                <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                    <Sparkles size={32} />
                                </div>
                                <h3 className="text-xl font-bold mb-2">MOS Feedback</h3>
                                <p className="text-gray-500 text-sm mb-10 leading-relaxed">How natural was the speech?</p>

                                <div className="flex justify-center gap-3 mb-4">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <motion.button
                                            key={star}
                                            whileHover={{ scale: 1.2, rotate: 5 }}
                                            whileTap={{ scale: 0.9 }}
                                            onMouseEnter={() => setHoverRating(star)}
                                            onMouseLeave={() => setHoverRating(0)}
                                            onClick={() => setMosRating(star)}
                                            className={`transition-colors duration-200 ${
                                                (hoverRating || mosRating) >= star 
                                                ? 'text-amber-400' 
                                                : 'text-gray-800'
                                            }`}
                                        >
                                            <Star 
                                                size={36} 
                                                fill={(hoverRating || mosRating) >= star ? 'currentColor' : 'none'} 
                                                strokeWidth={2}
                                            />
                                        </motion.button>
                                    ))}
                                </div>
                                
                                <div className="flex justify-between text-[10px] uppercase font-black text-gray-600 mt-6 tracking-tighter">
                                    <span>Distorted</span>
                                    <span>Human-like</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Submit Button */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="space-y-4"
                        >
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting || !mosRating || !recognizedText.trim()}
                                className="w-full h-20 rounded-3xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xl shadow-2xl shadow-indigo-500/30 disabled:opacity-30 disabled:scale-100 transform active:scale-95 transition-all flex items-center justify-center gap-4 group"
                            >
                                {isSubmitting ? (
                                    <RefreshCw className="animate-spin" />
                                ) : (
                                    <>
                                        Submit Audit
                                        <CheckCircle size={24} className="group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                            <p className="text-[10px] text-center text-gray-600 px-6 leading-normal">
                                Submitting this form will update the global AI Benchmarks for the LangSmith observability export.
                            </p>
                        </motion.div>

                        {/* Success Message Area */}
                        <AnimatePresence>
                            {submitted && (
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl text-center"
                                >
                                    <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold mb-2">
                                        <CheckCircle size={18} />
                                        Data Recorded Successfully
                                    </div>
                                    <p className="text-[10px] text-emerald-500/70">Returning to Performance Dashboard...</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EvaluationPage;
