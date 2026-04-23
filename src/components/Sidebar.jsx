import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Package, Activity, FileText, MessageSquare, Compass, Code2 } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: 'Home', path: '/dashboard', icon: Home, end: true },
    { name: 'Repositories', path: '/dashboard/repositories', icon: Package },
    { name: 'Analysis', path: '/dashboard/analysis', icon: Activity },
    { name: 'Documentation', path: '/dashboard/documentation', icon: FileText },
    { name: 'Q&A', path: '/dashboard/qna', icon: MessageSquare },
    { name: 'Suggest Repos', path: '/dashboard/suggest-repos', icon: Compass }
  ];

  return (
    <aside className="w-64 bg-card border-r border-border h-screen flex flex-col fixed left-0 top-0">
      <div className="flex items-center gap-3 px-6 py-8">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
          <Code2 className="w-5 h-5 text-white" />
        </div>
        <h2 className="text-xl font-bold text-white tracking-tight">Code Insights</h2>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-6 border-t border-border">
        <button
          onClick={() => {
            localStorage.clear();
            window.location.href = '/';
          }}
          className="w-full flex items-center gap-3 px-4 py-3 text-zinc-400 hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-colors text-sm font-medium"
        >
          <Activity className="w-4 h-4 rotate-180" />
          Clear All Cache
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
