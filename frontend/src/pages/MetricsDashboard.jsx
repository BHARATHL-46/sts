import React, { useState, useEffect } from 'react';
import { 
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, 
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
    Clock, Activity, AlertCircle, Zap, Star, Mic, Target, 
    ArrowLeft, RefreshCw, Layers, Sparkles 
} from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:5000/api/metrics';

const MetricsDashboard = () => {
    const [summary, setSummary] = useState(null);
    const [history, setHistory] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(new Date());

    const fetchData = async () => {
        try {
            const [summaryRes, historyRes, requestsRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/summary`),
                axios.get(`${API_BASE_URL}/history`),
                axios.get(`${API_BASE_URL}/requests`)
            ]);
            setSummary(summaryRes.data);
            setHistory(historyRes.data);
            setRequests(requestsRes.data);
            setLastUpdated(new Date());
            setLoading(false);
            setError(null);
        } catch (err) {
            console.error("Error fetching metrics:", err);
            setError("Failed to fetch dashboard data. Make sure the server is running.");
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 10000); // 10s refresh
        return () => clearInterval(interval);
    }, []);

    const COLORS = ['#10b981', '#ef4444', '#6366f1', '#a855f7'];

    const pieData = summary ? [
        { name: 'Success', value: summary.successRate },
        { name: 'Error', value: summary.errorRate }
    ] : [];

    // Group history for bar chart
    const requestsPerMinuteData = (() => {
        const counts = {};
        const last10 = history.slice(-20); // Last 20 interactions
        last10.forEach(h => {
            const timeKey = new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            counts[timeKey] = (counts[timeKey] || 0) + 1;
        });
        const entries = Object.entries(counts).map(([name, requests]) => ({ name, requests }));
        return entries.length > 0 ? entries : [{ name: 'N/A', requests: 0 }];
    })();

    const werHistoryData = requests
        .filter(r => r.werScore !== undefined)
        .slice(0, 10)
        .reverse()
        .map(r => ({
            time: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            wer: r.werScore
        }));

    const StatCard = ({ title, value, icon: Icon, color, unit = "" }) => (
        <div className="glass-card !p-6 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
                <Icon className="text-white w-6 h-6" />
            </div>
            <div>
                <p className="text-gray-400 text-sm font-medium">{title}</p>
                <p className="text-2xl font-bold">{value}{unit}</p>
            </div>
        </div>
    );

    if (loading && !summary) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                <p className="ml-4 text-gray-400">Loading AI Observability Data...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-6 py-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div>
                    <Link to="/" className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-colors mb-2">
                        <ArrowLeft size={16} /> Back to Class Assistant
                    </Link>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
                        AI Performance Dashboard
                    </h1>
                    <p className="text-gray-400 mt-1">Real-time observability for AI models and TTS accuracy</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-xs text-gray-500 uppercase tracking-widest">Last Updated</p>
                        <p className="text-sm font-mono text-indigo-400">{lastUpdated.toLocaleTimeString()}</p>
                    </div>
                    <button 
                        onClick={fetchData}
                        className="w-10 h-10 rounded-full glass-card !p-0 flex items-center justify-center hover:bg-white/10 transition-colors"
                    >
                        <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            {error && (
                <div className="mb-8 p-4 bg-red-950/30 border border-red-500/50 rounded-xl flex items-center gap-3 text-red-200">
                    <AlertCircle size={20} />
                    {error}
                </div>
            )}

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-12">
                {/* Card 1: Response Latency */}
                <div className="glass-card !p-4 flex flex-col gap-2 border-b-2 border-indigo-500 hover:bg-white/5 transition-colors">
                    <div className="flex items-center justify-between opacity-70">
                        <Clock size={16} className="text-indigo-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Latency</span>
                    </div>
                    <p className="text-xl font-bold tracking-tight">{summary?.avgLatency || 0}ms</p>
                    <p className="text-[10px] text-gray-500 font-medium">Avg Res Time</p>
                </div>

                {/* Card 2: Success Rate */}
                <div className="glass-card !p-4 flex flex-col gap-2 border-b-2 border-emerald-500 hover:bg-white/5 transition-colors">
                    <div className="flex items-center justify-between opacity-70">
                        <Activity size={16} className="text-emerald-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Success</span>
                    </div>
                    <p className="text-xl font-bold tracking-tight">{summary?.successRate || 0}%</p>
                    <p className="text-[10px] text-gray-500 font-medium">Reliability</p>
                </div>

                {/* Card 3: Error Rate */}
                <div className="glass-card !p-4 flex flex-col gap-2 border-b-2 border-rose-500 hover:bg-white/5 transition-colors">
                    <div className="flex items-center justify-between opacity-70">
                        <AlertCircle size={16} className="text-rose-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Errors</span>
                    </div>
                    <p className="text-xl font-bold tracking-tight">{summary?.errorRate || 0}%</p>
                    <p className="text-[10px] text-gray-500 font-medium">Failure Rate</p>
                </div>

                {/* Card 4: Throughput */}
                <div className="glass-card !p-4 flex flex-col gap-2 border-b-2 border-amber-500 hover:bg-white/5 transition-colors">
                    <div className="flex items-center justify-between opacity-70">
                        <Zap size={16} className="text-amber-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Load</span>
                    </div>
                    <p className="text-xl font-bold tracking-tight">{summary?.throughput || 0} req/s</p>
                    <p className="text-[10px] text-gray-500 font-medium">Req / Sec</p>
                </div>

                {/* Card 5: MOS Score */}
                <div className="glass-card !p-4 flex flex-col gap-2 border-b-2 border-purple-500 hover:bg-white/5 transition-colors">
                    <div className="flex items-center justify-between opacity-70">
                        <Star size={16} className="text-purple-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">MOS</span>
                    </div>
                    <p className="text-xl font-bold tracking-tight">{summary?.mosScoreAverage || 0} / 5</p>
                    <p className="text-[10px] text-gray-500 font-medium">Speech Quality</p>
                </div>

                {/* Card 6: Word Error Rate */}
                <div className="glass-card !p-4 flex flex-col gap-2 border-b-2 border-cyan-500 hover:bg-white/5 transition-colors">
                    <div className="flex items-center justify-between opacity-70">
                        <Mic size={16} className="text-cyan-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">WER</span>
                    </div>
                    <p className="text-xl font-bold tracking-tight">{summary?.werAverage || 0}</p>
                    <p className="text-[10px] text-gray-500 font-medium">Accuracy Score</p>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                {/* 1. Response Latency Trend */}
                <div className="glass-card h-[400px] flex flex-col">
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <Clock className="text-indigo-400" size={20} /> Response Latency Trend
                    </h3>
                    <div className="h-[300px] w-full min-w-0">
                        <ResponsiveContainer width="100%" height={300} debounce={50}>
                            <LineChart data={history}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                                <XAxis 
                                    dataKey="timestamp" 
                                    tickFormatter={(val) => new Date(val).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    stroke="#9ca3af" fontSize={10}
                                />
                                <YAxis stroke="#9ca3af" fontSize={10} tickFormatter={(val) => `${val}ms`} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                    itemStyle={{ color: '#6366f1' }}
                                />
                                <Line 
                                    type="monotone" 
                                    dataKey="responseTime" 
                                    stroke="#6366f1" 
                                    strokeWidth={3} 
                                    dot={{ fill: '#6366f1', r: 4 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 2. Requests per Minute */}
                <div className="glass-card h-[400px] flex flex-col">
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <Layers className="text-emerald-400" size={20} /> Requests per Minute
                    </h3>
                    <div className="h-[300px] w-full min-w-0">
                        <ResponsiveContainer width="100%" height={300} debounce={50}>
                            <BarChart data={requestsPerMinuteData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                                <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} />
                                <YAxis stroke="#9ca3af" fontSize={10} />
                                <Tooltip 
                                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                />
                                <Bar dataKey="requests" fill="#10b981" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 3. Success vs Error */}
                <div className="glass-card h-[400px] flex flex-col">
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <Activity className="text-rose-400" size={20} /> Success vs Error Rate
                    </h3>
                    <div className="h-[300px] w-full min-w-0 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height={300} debounce={50}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 4. TTS Latency Trend */}
                <div className="glass-card h-[400px] flex flex-col">
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <Zap className="text-amber-400" size={20} /> TTS Latency Trend
                    </h3>
                    <div className="h-[300px] w-full min-w-0">
                        <ResponsiveContainer width="100%" height={300} debounce={50}>
                            <LineChart data={history.filter(h => h.apiType === 'tts')}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                                <XAxis 
                                    dataKey="timestamp" 
                                    tickFormatter={(val) => new Date(val).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    stroke="#9ca3af" fontSize={10}
                                />
                                <YAxis stroke="#9ca3af" fontSize={10} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fbbf24' }}
                                />
                                <Line 
                                    type="monotone" 
                                    dataKey="responseTime" 
                                    stroke="#fbbf24" 
                                    strokeWidth={3} 
                                    dot={{ fill: '#fbbf24', r: 4 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 5. WER Trend */}
                <div className="glass-card h-[400px] flex flex-col lg:col-span-2">
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <Mic className="text-cyan-400" size={20} /> Word Error Rate (WER) Trend
                    </h3>
                    <div className="h-[300px] w-full min-w-0">
                        <ResponsiveContainer width="100%" height={300} debounce={50}>
                            <LineChart data={werHistoryData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                                <XAxis dataKey="time" stroke="#9ca3af" fontSize={10} />
                                <YAxis stroke="#9ca3af" fontSize={10} domain={[0, 1]} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                    itemStyle={{ color: '#06b6d4' }}
                                />
                                <Line 
                                    type="stepAfter" 
                                    dataKey="wer" 
                                    stroke="#06b6d4" 
                                    strokeWidth={3} 
                                    dot={{ fill: '#06b6d4', r: 4 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Recent Requests Table */}
            <div className="glass-card overflow-hidden !p-0">
                <div className="p-6 border-b border-white/5 bg-white/2">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Layers className="text-indigo-400" size={20} /> Recent AI Requests
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="text-xs uppercase text-gray-400 bg-white/2">
                            <tr>
                                <th className="px-6 py-4 font-medium">Request ID</th>
                                <th className="px-6 py-4 font-medium">Type</th>
                                <th className="px-6 py-4 font-medium">Latency</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium">MOS</th>
                                <th className="px-6 py-4 font-medium">WER</th>
                                <th className="px-6 py-4 font-medium">Timestamp</th>
                                <th className="px-6 py-4 font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {requests.map((req) => (
                                <tr key={req.requestId} className="hover:bg-white/2 transition-colors">
                                    <td className="px-6 py-4 text-sm font-mono text-gray-500">
                                        {req.requestId.split('-')[0]}...
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-md text-xs font-semibold ${
                                            req.apiType === 'chat' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-purple-500/20 text-purple-300'
                                        }`}>
                                            {req.apiType.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {req.responseTime}ms
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`flex items-center gap-1 text-sm ${
                                            req.status === 'success' ? 'text-emerald-400' : 'text-rose-400'
                                        }`}>
                                            {req.status === 'success' ? <Activity size={14} /> : <AlertCircle size={14} />}
                                            {req.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {req.mosScore || '-'}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {req.werScore !== undefined ? req.werScore : '-'}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {new Date(req.timestamp).toLocaleTimeString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        {req.apiType === 'tts' && (
                                            <Link 
                                                to={`/evaluate/${req.requestId}`}
                                                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 group"
                                            >
                                                Evaluate <Sparkles size={12} className="group-hover:animate-pulse" />
                                            </Link>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {requests.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                                        No request logs available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default MetricsDashboard;
