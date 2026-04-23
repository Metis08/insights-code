import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../hooks/AppContext';
import { fetchUser } from '../services/githubService';

const LandingPage = () => {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUsername, setUserData } = useAppContext();
  const navigate = useNavigate();

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    setLoading(true);
    setError('');
    try {
      const data = await fetchUser(input.trim());
      setUsername(input.trim());
      setUserData(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="max-w-3xl w-full text-center space-y-8">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6">
          Understand Any Codebase<br />
          <span className="text-zinc-400">in Minutes, Not Days.</span>
        </h1>
        <p className="text-lg text-zinc-400 max-w-2xl mx-auto mb-10">
          AI-powered code analysis using Gemini. Import a GitHub repo and instantly get
          architecture summaries, documentation, and insights.
        </p>

        <form onSubmit={handleAnalyze} className="max-w-md mx-auto w-full space-y-4 pt-6">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
            </span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter GitHub Username"
              className="w-full bg-card border border-border rounded-lg py-3 pl-12 pr-4 text-white focus:outline-none focus:border-primary transition-colors"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-hover text-white font-medium py-3 px-4 rounded-lg transition-colors flex justify-center items-center gap-2"
          >
            {loading ? 'Fetching...' : 'Fetch Repositories'}
          </button>
          
          <div className="flex items-center gap-4 text-zinc-600 my-4">
            <div className="h-px bg-border flex-1"></div>
            <span className="text-sm font-medium">or</span>
            <div className="h-px bg-border flex-1"></div>
          </div>

          <Link
            to="/analyze-url"
            className="block w-full border border-border hover:bg-zinc-800/50 text-white font-medium py-3 px-4 rounded-lg transition-colors text-center"
          >
            Analyze a Repo by URL
          </Link>
        </form>
      </div>
    </div>
  );
};

export default LandingPage;
