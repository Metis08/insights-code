import React, { useEffect, useState } from 'react';
import { useAppContext } from '../hooks/AppContext';
import { fetchRepos } from '../services/githubService';

const Home = () => {
  const { userData, repositories, setRepositories, username } = useAppContext();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (username && repositories.length === 0) {
      setLoading(true);
      fetchRepos(username)
        .then(data => setRepositories(data))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [username, repositories.length, setRepositories]);

  // Removed null return to prevent blank screen if userData is missing
  // if (!userData) return null;

  const totalStars = repositories.reduce((acc, repo) => acc + repo.stargazers_count, 0);
  
  const languageCounts = repositories.reduce((acc, repo) => {
    if (repo.language) {
      acc[repo.language] = (acc[repo.language] || 0) + 1;
    }
    return acc;
  }, {});
  
  const topLanguage = Object.keys(languageCounts).length > 0 
    ? Object.keys(languageCounts).reduce((a, b) => languageCounts[a] > languageCounts[b] ? a : b)
    : 'None';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Overview</h1>
        <p className="text-zinc-400 mt-1">Metrics and statistics for {username}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {userData ? (
          <div className="bg-card border border-border p-6 rounded-xl flex items-center gap-6 col-span-1 md:col-span-3">
            <img src={userData.avatar_url} alt="Avatar" className="w-24 h-24 rounded-full border-4 border-zinc-800" />
            <div>
              <h2 className="text-2xl font-bold text-white">{userData.name || userData.login}</h2>
              <a href={userData.html_url} target="_blank" rel="noreferrer" className="text-primary hover:underline">@{userData.login}</a>
              {userData.bio && <p className="text-zinc-400 mt-2 max-w-xl">{userData.bio}</p>}
              <div className="flex gap-4 mt-4 text-sm text-zinc-300">
                <span><strong className="text-white">{userData.followers}</strong> followers</span>
                <span><strong className="text-white">{userData.following}</strong> following</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-card border border-border p-6 rounded-xl col-span-1 md:col-span-3">
            <h2 className="text-2xl font-bold text-white uppercase">{username}</h2>
            <p className="text-zinc-400 mt-1 italic">GitHub account details not fetched. Use the Repositories tab to browse.</p>
          </div>
        )}

        <StatCard title="Total Repositories" value={userData?.public_repos || repositories.length} />
        <StatCard title="Total Stars" value={loading ? '...' : totalStars} />
        <StatCard title="Top Language" value={loading ? '...' : topLanguage} />
      </div>
    </div>
  );
};

const StatCard = ({ title, value }) => (
  <div className="bg-card border border-border p-6 rounded-xl">
    <h3 className="text-zinc-400 font-medium">{title}</h3>
    <p className="text-3xl font-bold text-white mt-2">{value}</p>
  </div>
);

export default Home;
