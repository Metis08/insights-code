import React, { useEffect, useState } from 'react';
import { useAppContext } from '../hooks/AppContext';
import { generateContent } from '../services/geminiService';
import { fetchFileContent, fetchRepoTree, fetchRepoContents, fetchDeepContext } from '../services/githubService';
import { RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const Analysis = () => {
  const { selectedRepo, analysisResults, setAnalysisResults } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const analyzeRepo = async (isManual = false) => {
    if (!selectedRepo || !selectedRepo.owner) return;
    
    // Only skip if we have a result AND it's not a manual refresh
    if (!isManual && analysisResults[selectedRepo.full_name]) return;

    setLoading(true);
    setError('');
    try {
      const owner = selectedRepo.owner.login;
      const repo = selectedRepo.name;
      
      // Fetch deep context (top 15 source files)
      const deepContext = await fetchDeepContext(owner, repo);
      
      const prompt = `You are a professional code analyst. Analyse the attached files from the repository ${owner}/${repo} and give the analysis basic summary and files structure of the repo.
      
      Code Context (Attached Source Files):
      ${deepContext}`;

      const result = await generateContent(prompt);
      setAnalysisResults(prev => ({ ...prev, [selectedRepo.full_name]: result }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    analyzeRepo();
  }, [selectedRepo]);

  if (!selectedRepo) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <h2 className="text-xl font-bold text-white mb-2">No Repository Selected</h2>
        <p className="text-zinc-400">Please go to the Home or Repositories tab and select a repository to analyze.</p>
      </div>
    );
  }

  const result = analysisResults[selectedRepo.full_name];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Code Analysis</h1>
          <p className="text-zinc-400 mt-1">AI-generated architectural breakdown for <span className="text-primary font-medium">{selectedRepo.full_name}</span></p>
        </div>
        <button
          onClick={() => analyzeRepo(true)}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-all border border-border disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Re-analyzing...' : 'Refresh AI'}
        </button>
      </div>

      {loading && (
         <div className="bg-card border border-border p-12 rounded-xl flex flex-col items-center justify-center space-y-4">
           <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
           <p className="text-zinc-400">Analyzing repository codebase with Gemini AI...</p>
         </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-lg text-red-400">
          Error: {error}
        </div>
      )}

      {result && !loading && (
        <div className="bg-card border border-border p-8 rounded-xl prose prose-invert overflow-hidden max-w-none prose-pre:bg-black prose-pre:border prose-pre:border-zinc-800">
          <ReactMarkdown>{result}</ReactMarkdown>
        </div>
      )}
    </div>
  );
};

export default Analysis;
