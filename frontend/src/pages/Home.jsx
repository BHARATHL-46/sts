import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, BookOpen, User, Sparkles, Send, Star, Target } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Home = ({ assistantName, chatHistory, setChatHistory }) => {
    const navigate = useNavigate();
    const API_URL = 'http://localhost:5000/api';

    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [textInput, setTextInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [awaitingQuizTopic, setAwaitingQuizTopic] = useState(false);
    const [lastRequestId, setLastRequestId] = useState(null);
    const chatEndRef = useRef(null);
    const audioRef = useRef(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatHistory, transcript, isLoading]);

    useEffect(() => {
        if (!('webkitSpeechRecognition' in window)) {
            alert('Your browser does not support speech recognition. Please use Chrome.');
        }

        // Cleanup audio on unmount
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, []);

    const handleSpeech = () => {
        if (isListening) {
            setIsListening(false);
            return;
        }

        const recognition = new window.webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);

        recognition.onresult = (event) => {
            const current = event.resultIndex;
            const text = event.results[current][0].transcript;
            setTranscript(text);

            if (event.results[current].isFinal) {
                processTranscript(text);
            }
        };

        recognition.start();
    };

    const handleTextSubmit = (e) => {
        e.preventDefault();
        if (!textInput.trim() || isLoading) return;
        const text = textInput;
        setTextInput('');
        processTranscript(text);
    };

    const lastSpeechId = useRef(0);

    const speakText = async (text, interactionId) => {
        const currentId = ++lastSpeechId.current;
        try {
            // Stop any currently playing audio
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }

            const audioRes = await axios.post(`${API_URL}/generate-audio`, { 
                text, 
                interactionId 
            });
            
            const requestId = audioRes.data.requestId;

            // If a new request has been made, ignore this one
            if (currentId !== lastSpeechId.current) return requestId;

            const audio = new Audio(`http://localhost:5000${audioRes.data.audioUrl}`);
            audioRef.current = audio;
            
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.warn("Audio playback was interrupted or prevented:", error);
                });
            }

            audio.onended = () => {
                if (currentId === lastSpeechId.current) {
                    audioRef.current = null;
                }
            };

            return requestId;
        } catch (error) {
            console.error('Speech error:', error);
            return null;
        }
    };

    const handleTakeQuizClick = () => {
        // Stop any currently playing audio immediately
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }

        setAwaitingQuizTopic(true);
        const promptMsg = { role: 'assistant', content: "What topic would you like the quiz to be about? You can type it or use your voice." };
        setChatHistory(prev => [...prev, promptMsg]);

        speakText(promptMsg.content).then(id => {
            if (id) {
                setChatHistory(prev => {
                    return prev.map(msg => 
                        msg.content === promptMsg.content && msg.role === 'assistant' 
                        ? { ...msg, requestId: id } 
                        : msg
                    );
                });
            }
        });
    };

    const processTranscript = async (text) => {
        setIsLoading(true);
        const lowerText = text.toLowerCase();

        // Stop any currently playing audio immediately as soon as a new interaction starts
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }

        if (awaitingQuizTopic) {
            setAwaitingQuizTopic(false);
            if (lowerText === 'cancel' || lowerText === 'stop' || lowerText === 'nevermind') {
                setChatHistory(prev => [...prev, { role: 'user', content: text }, { role: 'assistant', content: 'Quiz cancelled. How else can I help you today?' }]);
                setIsLoading(false);
                return;
            }
            navigate(`/quiz?topic=${encodeURIComponent(text.trim())}`);
            return;
        }

        try {
            if (lowerText.includes('quiz')) {
                let topic = 'General Knowledge';
                if (lowerText.includes(' on ')) {
                    topic = lowerText.split(' on ')[1]?.split('?')[0].trim();
                } else if (lowerText.includes(' about ')) {
                    topic = lowerText.split(' about ')[1]?.split('?')[0].trim();
                } else if (lowerText.includes(' topic ')) {
                    topic = lowerText.split(' topic ')[1]?.split('?')[0].trim();
                } else {
                    topic = lowerText.replace('quiz', '').replace('conduct', '').replace('me', '').replace('a', '').trim();
                }

                topic = topic || 'General Knowledge';
                navigate(`/quiz?topic=${encodeURIComponent(topic)}`);
                return;
            }

            const newMessages = [...chatHistory, { role: 'user', content: text }];
            setTranscript('');
            setChatHistory(newMessages);

            const chatRes = await axios.post(`${API_URL}/chat`, {
                messages: newMessages,
                assistantName
            });

            const aiText = chatRes.data.text;
            const chatRequestId = chatRes.data.requestId;
            setChatHistory([...newMessages, { role: 'assistant', content: aiText }]);
            
            // Generate and play audio with interaction ID tracking
            const requestId = await speakText(aiText, chatRequestId);
            
            // Update the specific message in history with the requestId for evaluation
            if (requestId) {
                setChatHistory(prev => {
                    return prev.map(msg => 
                        msg.content === aiText && msg.role === 'assistant' 
                        ? { ...msg, requestId: requestId } 
                        : msg
                    );
                });
            }

        } catch (error) {
            console.error('Error processing speech:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
            {/* Header (Hidden when chatting) */}
            {chatHistory.length === 0 && !transcript && !isLoading && (
                <div style={{ textAlign: 'center', marginTop: '10vh', marginBottom: '2rem' }}>
                    <div style={{ display: 'inline-flex', padding: '0.5rem 1rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '100px', fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '600', marginBottom: '1rem', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                        <Sparkles size={14} style={{ marginRight: '0.5rem' }} /> AI Powered Assistant
                    </div>
                    <h1 style={{ marginBottom: '1rem', fontSize: '3.5rem', fontWeight: '800', background: 'linear-gradient(135deg, #fff 0%, #a5b4fc 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.02em' }}>
                        Meet {assistantName}
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '500px', margin: '0 auto' }}>
                        Your personalized learning companion for quizzes and deep exploration.
                    </p>
                </div>
            )}

            {/* Chat Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', padding: '1rem', scrollBehavior: 'smooth' }}>
                {chatHistory.length === 0 && !transcript && !isLoading && (
                    <div className="fade-in" style={{ margin: 'auto', textAlign: 'center', opacity: 0.8 }}>
                        <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-main)', fontSize: '1.2rem' }}>Ready for your next session?</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Click the mic below and say "Give me a quiz on History"</p>
                    </div>
                )}

                {chatHistory.map((msg, i) => (
                    <div key={i} className={`chat-bubble ${msg.role === 'user' ? 'user' : 'ai'} slide-up`} style={{ animationDelay: `${(i % 5) * 0.1}s`, maxWidth: '85%', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', position: 'relative' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem', color: msg.role === 'user' ? 'var(--primary)' : 'var(--secondary)' }}>
                            {msg.role === 'user' ? 'You' : assistantName}
                        </div>
                        <div style={{ lineHeight: '1.6' }}>{msg.content}</div>
                        {msg.requestId && (
                            <button 
                                onClick={() => navigate(`/evaluate/${msg.requestId}`)}
                                className="mt-2 text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 group bg-white/5 py-1 px-2 rounded-md transition-all"
                            >
                                <Target size={10} /> Analyze Speech Quality
                            </button>
                        )}
                    </div>
                ))}

                {transcript && (
                    <div className="chat-bubble user slide-up" style={{ opacity: 0.7, maxWidth: '85%', alignSelf: 'flex-end' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem', color: 'var(--primary)' }}>
                            You
                        </div>
                        <div style={{ lineHeight: '1.6' }}>{transcript}</div>
                    </div>
                )}

                {isLoading && (
                    <div className="chat-bubble ai slide-up" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', maxWidth: '85%', alignSelf: 'flex-start' }}>
                        <div className="typing-indicator">
                            <span></span><span></span><span></span>
                        </div>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{assistantName} is thinking...</span>
                    </div>
                )}
                <div ref={chatEndRef} style={{ paddingBottom: '2rem' }} />
            </div>

            {/* Sticky Actions Area */}
            <div style={{ padding: '1.5rem', background: 'linear-gradient(to top, var(--background) 70%, transparent)', display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'center', zIndex: 10 }}>
                <form onSubmit={handleTextSubmit} style={{ display: 'flex', flex: 1, maxWidth: '800px', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '0.5rem 1rem', borderRadius: '100px', border: '1px solid var(--glass-border)', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                    <input
                        type="text"
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder="Type a message or use voice..."
                        style={{ flex: 1, background: 'transparent', border: 'none', color: 'white', outline: 'none', fontSize: '1rem', padding: '0.5rem' }}
                        disabled={isLoading || isListening}
                    />
                    <button type="button" className={`mic-btn ${isListening ? 'active' : ''}`} onClick={handleSpeech} style={{ background: 'transparent', border: 'none', color: isListening ? '#ef4444' : 'var(--text-muted)', cursor: 'pointer', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'color 0.3s' }}>
                        {isListening ? <MicOff size={24} /> : <Mic size={24} />}
                    </button>
                    {textInput.trim() && (
                        <button type="submit" style={{ background: 'var(--primary)', border: 'none', color: 'white', cursor: 'pointer', padding: '0.5rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: '0.5rem', transition: 'transform 0.2s', width: '40px', height: '40px' }}>
                            <Send size={20} />
                        </button>
                    )}
                </form>

                <button className="btn-primary" onClick={handleTakeQuizClick} style={{ height: '56px', borderRadius: '28px', padding: '0 1.5rem', flexShrink: 0 }}>
                    <BookOpen size={20} /> <span style={{ display: chatHistory.length > 0 ? 'none' : 'inline' }}>Take a Quick Quiz</span>
                </button>
            </div>


            <style>{`
                .typing-indicator span {
                    width: 4px;
                    height: 4px;
                    background: var(--text-muted);
                    border-radius: 50%;
                    display: inline-block;
                    animation: bounce 1.4s infinite ease-in-out both;
                    margin-right: 2px;
                }
                .typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
                .typing-indicator span:nth-child(2) { animation-delay: -0.16s; }
                @keyframes bounce {
                    0%, 80%, 100% { transform: scale(0); }
                    40% { transform: scale(1); }
                }
            `}</style>
        </div>
    );
};

export default Home;
