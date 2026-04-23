import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [username, setUsername] = useState(() => localStorage.getItem('ci_username') || '');
  const [userData, setUserData] = useState(() => JSON.parse(localStorage.getItem('ci_userdata')) || null);
  const [repositories, setRepositories] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState(() => JSON.parse(localStorage.getItem('ci_selected_repo')) || null);

  // caches for AI results mapped by repo full_name to avoid refetching
  const [analysisResults, setAnalysisResults] = useState(() => JSON.parse(localStorage.getItem('ci_analysis')) || {});
  const [documentationResults, setDocumentationResults] = useState(() => JSON.parse(localStorage.getItem('ci_docs')) || {});
  const [qnaResults, setQnaResults] = useState(() => JSON.parse(localStorage.getItem('ci_qna')) || {});
  const [chatHistories, setChatHistories] = useState(() => JSON.parse(localStorage.getItem('ci_chats')) || {});
  const [suggestedRepos, setSuggestedRepos] = useState(() => JSON.parse(localStorage.getItem('ci_suggested')) || {});

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('ci_username', username);
    localStorage.setItem('ci_userdata', JSON.stringify(userData));
    localStorage.setItem('ci_selected_repo', JSON.stringify(selectedRepo));
    localStorage.setItem('ci_analysis', JSON.stringify(analysisResults));
    localStorage.setItem('ci_docs', JSON.stringify(documentationResults));
    localStorage.setItem('ci_qna', JSON.stringify(qnaResults));
    localStorage.setItem('ci_chats', JSON.stringify(chatHistories));
    localStorage.setItem('ci_suggested', JSON.stringify(suggestedRepos));
  }, [username, userData, selectedRepo, analysisResults, documentationResults, qnaResults, chatHistories, suggestedRepos]);

  return (
    <AppContext.Provider value={{
      username, setUsername,
      userData, setUserData,
      repositories, setRepositories,
      selectedRepo, setSelectedRepo,
      analysisResults, setAnalysisResults,
      documentationResults, setDocumentationResults,
      qnaResults, setQnaResults,
      chatHistories, setChatHistories,
      suggestedRepos, setSuggestedRepos
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
