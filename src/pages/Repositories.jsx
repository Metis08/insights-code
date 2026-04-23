import React, { useEffect, useState } from 'react';
import { useAppContext } from '../hooks/AppContext';
import { fetchRepos } from '../services/githubService';
import { Star, GitFork, Code2, Calendar } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const Repositories = () => {
  const { username, repositories, setRepositories, setSelectedRepo } = useAppContext();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (username && repositories.length === 0) {
      setLoading(true);
      fetchRepos(username)
        .then(data => setRepositories(data))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [username, repositories.length, setRepositories]);

  const handleSelect = (repo) => {
    setSelectedRepo(repo);
    navigate('/dashboard/analysis');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Repositories</h1>
          <p className="text-zinc-400 mt-1">A list of your repositories being analyzed by Code Insights.</p>
        </div>
        <Link 
          to="/analyze-url"
          className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Add External Repository
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {repositories.map(repo => (
            <div 
              key={repo.id}
              onClick={() => handleSelect(repo)}
              className="bg-card border border-border p-5 rounded-xl hover:bg-zinc-800/50 hover:border-zinc-700 transition-all cursor-pointer group"
            >
              <h3 className="text-lg font-semibold text-white group-hover:text-primary transition-colors">{repo.name}</h3>
              <p className="text-sm text-zinc-400 mt-2 line-clamp-2 min-h-[40px]">{repo.description || "No description provided."}</p>
              
              <div className="flex items-center gap-4 mt-4 text-xs text-zinc-500">
                {repo.language && (
                  <span className="flex items-center gap-1"><Code2 className="w-4 h-4" /> {repo.language}</span>
                )}
                <span className="flex items-center gap-1"><Star className="w-4 h-4" /> {repo.stargazers_count}</span>
                <span className="flex items-center gap-1"><GitFork className="w-4 h-4" /> {repo.forks_count}</span>
                <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(repo.updated_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Repositories;
