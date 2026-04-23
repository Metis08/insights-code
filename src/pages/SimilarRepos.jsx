import React, { useEffect, useState } from 'react';
import { useAppContext } from '../hooks/AppContext';
import { generateContent } from '../services/geminiService';
import { fetchFileContent } from '../services/githubService';
import { ExternalLink, Code2 } from 'lucide-react';

const SimilarRepos = () => {
  const { selectedRepo, setSelectedRepo, suggestedRepos, setSuggestedRepos, setUsername } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [repoUrl, setRepoUrl] = useState(selectedRepo ? `https://github.com/${selectedRepo.full_name}` : '');

  const startAnalysis = async (url) => {
    if (!url.trim()) return;
    const regex = /github\.com\/([^/]+)\/([^/]+)/;
    const match = url.match(regex);
    if (!match) {
      setError("Please enter a valid GitHub repository URL");
      return;
    }
    const [, owner, repo] = match;
    setLoading(true);
    setError('');
    
    // Set as selected repo
    const mockRepo = {
        name: repo,
        full_name: `${owner}/${repo}`,
        owner: { login: owner },
        description: "Analyzing via URL..."
    };
    setSelectedRepo(mockRepo);
    setUsername(owner);
  };

  useEffect(() => {
    if (!selectedRepo || !selectedRepo.owner) return;
    if (suggestedRepos[selectedRepo.full_name]) return;

    const generateSuggestions = async () => {
      setLoading(true);
      setError('');
      try {
        const owner = selectedRepo.owner.login;
        const repo = selectedRepo.name;
        
        let codeContext = `Analyzing repository: ${owner}/${repo}\nDescription: ${selectedRepo.description}\n\n`;
        const readme = await fetchFileContent(owner, repo, 'README.md').catch(() => null);
        if (readme) codeContext += `--- README.md ---\n${readme.substring(0, 3000)}\n\n`;
        const pkgJson = await fetchFileContent(owner, repo, 'package.json').catch(() => null);
        if (pkgJson) codeContext += `--- package.json ---\n${pkgJson}\n\n`;

        const prompt = `Based on the source files and project description for the GitHub repository ${owner}/${repo}, suggest 5 similar open source repositories.
        EXACTLY as a raw JSON array of objects.
        Each object must have "name", "description", "reason", and "url" properties.
        Code Context:
        ${codeContext}`;

        const resultText = await generateContent(prompt);
        let parsedResult;
        try {
          const cleanJson = resultText.replace(/```json/g, '').replace(/```/g, '').trim();
          parsedResult = JSON.parse(cleanJson);
        } catch(e) {
          throw new Error("Failed to parse Suggestions from AI.");
        }

        setSuggestedRepos(prev => ({ ...prev, [selectedRepo.full_name]: parsedResult }));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    generateSuggestions();
  }, [selectedRepo, suggestedRepos, setSuggestedRepos]);

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-20">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-extrabold text-white tracking-tight">Suggest Similar Repositories</h1>
        <p className="text-zinc-400 text-lg">Discover alternatives and similar projects powered by AI.</p>
      </div>

      <div className="max-w-3xl mx-auto w-full">
        <div className="bg-card border border-border p-8 rounded-xl space-y-6">
          <div className="flex items-center gap-3">
             <Compass className="w-6 h-6 text-primary" />
             <h2 className="text-xl font-bold text-white">Find Similar Repos</h2>
          </div>
          
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); startAnalysis(repoUrl); }}>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Repository URL</label>
              <input
                type="text"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/user/project"
                className="w-full bg-background border border-border rounded-lg py-3 px-4 text-white focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-primary hover:bg-primary-hover text-white font-medium py-3 rounded-lg transition-colors flex justify-center items-center gap-2"
            >
              <Compass className="w-4 h-4" />
              Suggest
            </button>
          </form>
        </div>
      </div>

      {loading && (
         <div className="flex flex-col items-center justify-center space-y-4 py-12">
           <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
           <p className="text-zinc-400">Finding similar repositories...</p>
         </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-lg text-red-400 max-w-3xl mx-auto">
          Error: {error}
        </div>
      )}

      {suggestedRepos[selectedRepo?.full_name] && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {suggestedRepos[selectedRepo.full_name].map((item, index) => (
            <div key={index} className="bg-card border border-border p-6 rounded-xl hover:border-zinc-700 transition-colors flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <Code2 className="w-5 h-5 text-white" />
                <h3 className="text-lg font-bold text-white truncate" title={item.name}>{item.name}</h3>
              </div>
              <p className="text-zinc-300 mb-4">{item.description}</p>
              
              <div className="mt-auto">
                <h4 className="text-sm font-semibold text-zinc-400 mb-1">Why it's similar:</h4>
                <p className="text-sm text-zinc-500 mb-4">{item.reason}</p>
                <a 
                  href={item.url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:text-primary-hover font-medium text-sm transition-colors"
                >
                  View Repository <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SimilarRepos;
