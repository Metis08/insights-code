import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../hooks/AppContext';
import { generateContent } from '../services/geminiService';
import { fetchFileContent, fetchDeepContext } from '../services/githubService';
import { Send, User, Bot, Trash2, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const QnA = () => {
  const { selectedRepo, chatHistories, setChatHistories } = useAppContext();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistories, selectedRepo]);

  if (!selectedRepo) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <h2 className="text-xl font-bold text-white mb-2">No Repository Selected</h2>
        <p className="text-zinc-400">Please select a repository to start chatting.</p>
      </div>
    );
  }

  const repoId = selectedRepo.full_name;
  const messages = chatHistories[repoId] || [
    { 
      role: 'bot', 
      content: `Hi! I'm your Code Insights AI. I've analyzed **${selectedRepo.name}**. You can ask me anything about its architecture, logic, or how to run it!` 
    }
  ];

  const handleSend = async (e, customInput = null) => {
    if (e) e.preventDefault();
    const finalInput = customInput || input;
    if (!finalInput.trim() || loading) return;

    const userMessage = { role: 'user', content: finalInput };
    const newHistory = [...messages, userMessage];
    
    setChatHistories(prev => ({ ...prev, [repoId]: newHistory }));
    if (!customInput) setInput('');
    setLoading(true);

    try {
      const owner = selectedRepo.owner.login;
      const repo = selectedRepo.name;
      
      // Harvest deep context (source code) for the bot to read
      const deepContext = await fetchDeepContext(owner, repo);
      
      const chatContext = newHistory.map(m => `${m.role === 'user' ? 'Question' : 'Answer'}: ${m.content}`).join('\n\n');
      
      const prompt = `You are a technical AI assistant with access to the repository's source code. Analyse the attached files thoroughly and technically for the repository ${owner}/${repo} to answer any user questions based on the actual logic.
      
      Code Context (Attached Source Files):
      ${deepContext}
      
      Chat History:
      ${chatContext}
      
      Answer the user's latest question technically using the provided files.`;

      const response = await generateContent(prompt);
      
      setChatHistories(prev => ({
        ...prev,
        [repoId]: [...newHistory, { role: 'bot', content: response }]
      }));
    } catch (error) {
      setChatHistories(prev => ({
        ...prev,
        [repoId]: [...newHistory, { role: 'bot', content: `Error: ${error.message}` }]
      }));
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setChatHistories(prev => {
      const updated = { ...prev };
      delete updated[repoId];
      return updated;
    });
  };

  const handleRefreshAI = () => {
    clearChat();
    handleSend(null, "Please re-analyze this repository and give me a technical overview of its main code files.");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Repo Chat</h1>
          <p className="text-zinc-400 mt-1">Chatting with AI about <span className="text-primary font-medium">{selectedRepo.full_name}</span></p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefreshAI}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-all border border-border disabled:opacity-50 text-sm font-medium"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh AI
          </button>
          <button 
            onClick={clearChat}
            className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
            title="Clear Conversation"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-4 space-y-6 scrollbar-thin scrollbar-thumb-zinc-800">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === 'user' ? 'bg-primary/20 text-primary' : 'bg-zinc-800 text-zinc-400'
            }`}>
              {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>
            <div className={`max-w-[80%] px-5 py-4 rounded-2xl ${
              msg.role === 'user' 
                ? 'bg-primary text-white rounded-tr-none' 
                : 'bg-card border border-border text-zinc-200 rounded-tl-none prose prose-invert'
            }`}>
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-zinc-800 text-zinc-400 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="bg-card border border-border px-5 py-4 rounded-2xl rounded-tl-none">
              <div className="flex gap-1.5">
                <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="mt-6 relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about this repository..."
          className="w-full bg-card border border-border rounded-xl py-4 pl-6 pr-16 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-xl"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-primary text-white rounded-lg disabled:opacity-50 disabled:grayscale transition-all hover:scale-105 active:scale-95"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};

export default QnA;
