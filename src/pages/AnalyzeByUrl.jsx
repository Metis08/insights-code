import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Code2, Search, ArrowLeft } from 'lucide-react';
import { useAppContext } from '../hooks/AppContext';

const AnalyzeByUrl = () => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setSelectedRepo, setUsername } = useAppContext();
  const navigate = useNavigate();

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    // Basic GitHub URL parsing
    const regex = /github\.com\/([^/]+)\/([^/]+)/;
    const match = url.match(regex);
    
    if (!match) {
      setError("Please enter a valid GitHub repository URL (e.g., https://github.com/user/repo)");
      return;
    }

    const [, owner, repo] = match;
    setLoading(true);
    setError('');

    try {
        // We set the username to the owner to "unlock" the dashboard layout
        setUsername(owner);
        // We construct a minimal repo object or fetch full data
        // For speed, let's just set the basic info then redirect
        setSelectedRepo({
            name: repo,
            full_name: `${owner}/${repo}`,
            owner: { login: owner },
            description: "Imported via URL"
        });
        navigate('/dashboard/analysis');
    } catch (err) {
        setError("Failed to resolve repository.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Link to="/" className="absolute top-8 left-8 flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>
      
      <div className="max-w-xl w-full text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white">Analyze a Repository</h1>
        <p className="text-zinc-400">Enter a public GitHub repository URL to get started.</p>

        <div className="bg-card border border-border p-8 rounded-xl text-left space-y-6">
          <div className="flex items-center gap-3">
            <Code2 className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-bold text-white">GitHub Repository</h2>
          </div>

          <form onSubmit={handleAnalyze} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Repository URL</label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/user/project"
                className="w-full bg-background border border-border rounded-lg py-3 px-4 text-white focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-hover text-white font-medium py-3 rounded-lg transition-colors flex justify-center items-center gap-2"
            >
              <Search className="w-4 h-4" />
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AnalyzeByUrl;
