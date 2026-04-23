import React from 'react';
import { Search, FileText, MessageSquare, Compass, ChevronRight } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const navLinks = [
    { name: 'Analyze', path: '/dashboard/analysis', icon: Search },
    { name: 'Documentation', path: '/dashboard/documentation', icon: FileText },
    { name: 'Q&A', path: '/dashboard/qna', icon: MessageSquare },
    { name: 'Suggest Repos', path: '/dashboard/suggest-repos', icon: Compass },
  ];

  return (
    <header className="h-16 border-b border-border flex items-center justify-between px-8 bg-background/50 backdrop-blur-md sticky top-0 z-10 w-full">
      <div className="flex items-center gap-2 text-sm text-zinc-400">
        <NavLink to="/dashboard" className="hover:text-white transition-colors">Code Insights</NavLink>
        {pathnames.map((name, index) => {
          const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1;
          return (
            <React.Fragment key={name}>
              <ChevronRight className="w-4 h-4 opacity-50" />
              <NavLink
                to={routeTo}
                className={`${isLast ? 'text-white font-medium' : 'hover:text-white'} capitalize transition-colors`}
              >
                {name === 'dashboard' ? 'Dashboard' : name.replace('-', ' ')}
              </NavLink>
            </React.Fragment>
          );
        })}
      </div>

      <div className="flex items-center gap-6">
        {navLinks.map((link) => (
          <NavLink
            key={link.name}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-2 text-sm font-medium transition-colors ${
                isActive ? 'text-white' : 'text-zinc-400 hover:text-white'
              }`
            }
          >
            <link.icon className="w-4 h-4" />
            <span>{link.name}</span>
          </NavLink>
        ))}
      </div>
    </header>
  );
};

export default Navbar;
