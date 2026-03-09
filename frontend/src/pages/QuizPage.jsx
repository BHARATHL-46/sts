import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, CheckCircle, XCircle, RefreshCw, Mic } from 'lucide-react';
import confetti from 'canvas-confetti';

const QuizPage = () => {
    const [searchParams] = useSearchParams();
    const topic = searchParams.get('topic') || 'General Knowledge';
    const navigate = useNavigate();

    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [isCorrect, setIsCorrect] = useState(null);
    const [error, setError] = useState(null);
    
    const audioRef = useRef(null);
    const speechIdRef = useRef(0);

    const API_URL = 'http://localhost:5000/api';

    useEffect(() => {
        fetchQuiz();
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, [topic]);

    // Automatically speak the current question when index changes and it's ready to be answered
    useEffect(() => {
        if (questions.length > 0 && !showResult && selectedAnswer === null && !isLoading) {
            speakText(questions[currentIndex].question);
        }
    }, [currentIndex, questions, showResult, selectedAnswer, isLoading]);

    const fetchQuiz = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const res = await axios.post(`${API_URL}/quiz`, { topic });
            const quizData = res.data.quiz;
            if (Array.isArray(quizData) && quizData.length > 0) {
                setQuestions(quizData);
                // Question speech removed here, handled by useEffect
            } else {
                throw new Error("Invalid quiz data format");
            }
        } catch (error) {
            console.error('Error fetching quiz:', error);
            setError("Failed to load quiz. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const speakText = async (text) => {
        const currentId = ++speechIdRef.current;
        try {
            // Stop any currently playing audio
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }

            const audioRes = await axios.post(`${API_URL}/generate-audio`, { text });
            
            // If a new speech request occurred while we were waiting for the backend, ignore this result
            if (currentId !== speechIdRef.current) return;

            const audio = new Audio(`http://localhost:5000${audioRes.data.audioUrl}`);
            audioRef.current = audio;
            
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.warn("Audio playback was interrupted or prevented:", error);
                });
            }

            audio.onended = () => {
                if (currentId === speechIdRef.current) {
                    audioRef.current = null;
                }
            };

            return audioRes.data.requestId;
        } catch (error) {
            console.error('Speech error:', error);
            return null;
        }
    };

    const handleAnswer = async (answer) => {
        if (selectedAnswer) return;

        // Stop any currently playing audio immediately when an answer is selected
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }

        setSelectedAnswer(answer);
        const currentQ = questions[currentIndex];
        const correct = answer === currentQ.answer;
        setIsCorrect(correct);

        const newScore = score + (correct ? 1 : 0);
        if (correct) {
            setScore(newScore);
        }

        // Provide vocal feedback for the answer
        const feedback = correct ? "Correct!" : `Incorrect. The correct answer is ${currentQ.answer}.`;
        await speakText(feedback);

        setTimeout(async () => {
            if (currentIndex < questions.length - 1) {
                setSelectedAnswer(null);
                setIsCorrect(null);
                setCurrentIndex(prev => prev + 1);
                // Question speech removed here, handled by useEffect
            } else {
                setShowResult(true);
                if (newScore >= questions.length / 2) {
                    confetti({
                        particleCount: 150,
                        spread: 70,
                        origin: { y: 0.6 }
                    });
                }

                try {
                    const assistantName = localStorage.getItem('assistantName') || 'Assistant';
                    const feedbackRes = await axios.post(`${API_URL}/quiz-feedback`, {
                        score: newScore,
                        total: questions.length,
                        topic,
                        assistantName
                    });
                    speakText(feedbackRes.data.text);
                } catch (err) {
                    console.error('Feedback error:', err);
                }
            }
        }, 2500); // Delay increased to allow feedback speech to be heard
    };

    const [isListening, setIsListening] = useState(false);
    const [tutorSpeech, setTutorSpeech] = useState('');
    const [tutorRequestId, setTutorRequestId] = useState(null);

    const handleTutorVoice = () => {
        if (isListening) {
            setIsListening(false);
            return;
        }

        const recognition = new window.webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);

        recognition.onresult = async (event) => {
            const text = event.results[0][0].transcript;
            processTutorHelp(text);
        };

        recognition.start();
    };

    const processTutorHelp = async (userInput) => {
        const currentQ = questions[currentIndex];
        try {
            const assistantName = localStorage.getItem('assistantName') || 'Assistant';
            const res = await axios.post(`${API_URL}/explain-question`, {
                question: currentQ.question,
                options: currentQ.options,
                userSpeech: userInput,
                assistantName
            });

            const explanation = res.data.text;
            setTutorSpeech(explanation);
            const requestId = await speakText(explanation);
            setTutorRequestId(requestId);
        } catch (error) {
            console.error('Tutor error:', error);
        }
    };

    if (isLoading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
            <div className="glass-card">Generating your quiz on {topic}...</div>
        </div>
    );

    if (error) return (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '80vh', gap: '1rem' }}>
            <div className="glass-card" style={{ color: '#ef4444' }}>{error}</div>
            <button className="btn-primary" onClick={() => fetchQuiz()}>
                <RefreshCw size={20} /> Try Again
            </button>
            <button className="btn-primary" style={{ background: 'transparent', border: '1px solid var(--glass-border)' }} onClick={() => navigate('/')}>
                Back to Home
            </button>
        </div>
    );

    if (showResult) return (
        <div className="quiz-container fade-in">
            <div className="glass-card" style={{ textAlign: 'center' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Quiz Results</h2>
                <div style={{ fontSize: '4rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '1rem' }}>
                    {score} / {questions.length}
                </div>
                <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
                    {score === questions.length ? 'Perfect Score! You are an expert!' :
                        score >= questions.length / 2 ? 'Great job! You have a good grasp of this topic.' :
                            'Keep practicing! You can do better next time.'}
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button className="btn-primary" onClick={() => navigate('/')}>
                        <ArrowLeft size={20} /> Back Home
                    </button>
                    <button className="btn-primary" onClick={() => {
                        setShowResult(false);
                        setScore(0);
                        setCurrentIndex(0);
                        setTutorSpeech('');
                        fetchQuiz();
                    }}>
                        <RefreshCw size={20} /> Try Again
                    </button>
                </div>
            </div>
        </div>
    );

    if (questions.length === 0) return null;

    const currentQ = questions[currentIndex];
    if (!currentQ) return null;

    return (
        <div className="quiz-container fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ArrowLeft size={16} /> Quit Quiz
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className={`mic-btn ${isListening ? 'active' : ''}`}
                        onClick={handleTutorVoice}
                        style={{ width: '40px', height: '40px', border: '2px solid' }}>
                        <Mic size={18} />
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Ask {localStorage.getItem('assistantName')} for help!</span>
                </div>
            </div>

            <div className="glass-card">
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', marginBottom: '1.5rem', overflow: 'hidden', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.2)' }}>
                    <div style={{ width: `${((currentIndex) / questions.length) * 100}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--secondary))', transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)', borderRadius: '10px' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <span>Question {currentIndex + 1} of {questions.length}</span>
                    <span style={{ color: 'var(--accent)' }}>Score: {score}</span>
                </div>

                <h3 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>{currentQ.question}</h3>

                {tutorSpeech && (
                    <div className="fade-in glass-card" style={{ marginBottom: '2.5rem', padding: '1.5rem', background: 'rgba(99, 102, 241, 0.08)', borderLeft: '4px solid var(--primary)', position: 'relative', overflow: 'visible', borderRadius: '0 var(--radius-lg) var(--radius-lg) 0' }}>
                        <div style={{ position: 'absolute', top: '-15px', left: '-15px', width: '32px', height: '32px', background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 15px var(--primary-glow)' }}>
                            <Mic size={16} color="white" />
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
                            {localStorage.getItem('assistantName')} says
                        </p>
                        <p style={{ fontStyle: 'italic', fontSize: '1.1rem', lineHeight: '1.6', color: 'var(--text-main)' }}>"{tutorSpeech}"</p>
                        {tutorRequestId && (
                            <button 
                                onClick={() => navigate(`/evaluate/${tutorRequestId}`)}
                                style={{ 
                                    marginTop: '0.75rem', 
                                    background: 'rgba(255,255,255,0.05)', 
                                    border: 'none', 
                                    color: 'var(--primary)', 
                                    fontSize: '0.7rem', 
                                    fontWeight: 'bold', 
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.4rem',
                                    padding: '4px 8px',
                                    borderRadius: '6px'
                                }}
                            >
                                <Target size={12} /> Analyze Explanation Speech Quality
                            </button>
                        )}
                    </div>
                )}

                <div className="options">
                    {currentQ.options.map((option, idx) => {
                        let className = "option-btn";
                        if (selectedAnswer === option) {
                            className += isCorrect ? " correct" : " wrong";
                        } else if (selectedAnswer && option === currentQ.answer) {
                            className += " correct";
                        }

                        return (
                            <button
                                key={idx}
                                className={`${className} slide-up`}
                                style={{ animationDelay: `${idx * 0.1}s` }}
                                onClick={() => {
                                    handleAnswer(option);
                                    setTutorSpeech('');
                                }}
                                disabled={selectedAnswer !== null}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    {option}
                                    {selectedAnswer === option && (
                                        isCorrect ? <CheckCircle size={20} /> : <XCircle size={20} />
                                    )}
                                    {selectedAnswer && option === currentQ.answer && selectedAnswer !== option && (
                                        <CheckCircle size={20} />
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default QuizPage;
