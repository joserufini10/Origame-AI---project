import React from 'react';
import { Sparkles, Moon, Sun, Download, Trash2, Menu } from 'lucide-react';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  exportChat: () => void;
  clearChat: () => void;
  toggleSidebar: () => void;
  isSidebarOpen: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
  darkMode, 
  setDarkMode, 
  exportChat, 
  clearChat,
  toggleSidebar,
  isSidebarOpen
}) => {
  return (
    <header className={`${darkMode ? 'bg-slate-900/90 border-slate-700' : 'bg-white/90 border-slate-100'} backdrop-blur-md border-b sticky top-0 z-50 transition-all duration-300`}>
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleSidebar}
            className={`p-2 rounded-lg ${darkMode ? 'hover:bg-slate-800 text-gray-300' : 'hover:bg-rose-50 text-gray-600'} transition-colors lg:hidden`}
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${darkMode ? 'bg-slate-800' : 'bg-rose-50'}`}>
              <Sparkles className="w-5 h-5 text-rose-500" />
            </div>
            <div>
              <h1 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                Origame AI
              </h1>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1 md:gap-2">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-lg ${darkMode ? 'hover:bg-slate-800 text-gray-400 hover:text-yellow-400' : 'hover:bg-rose-50 text-slate-500 hover:text-slate-800'} transition-all duration-200`}
            title={darkMode ? "Modo Claro" : "Modo Escuro"}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <div className={`w-px h-6 mx-1 ${darkMode ? 'bg-slate-700' : 'bg-slate-200'}`}></div>
          <button
            onClick={exportChat}
            className={`p-2 rounded-lg ${darkMode ? 'hover:bg-slate-800 text-gray-400 hover:text-white' : 'hover:bg-rose-50 text-slate-500 hover:text-slate-800'} transition-all duration-200`}
            title="Exportar conversa"
          >
            <Download className="w-5 h-5" />
          </button>
          <button
            onClick={clearChat}
            className={`p-2 rounded-lg ${darkMode ? 'hover:bg-slate-800 text-gray-400 hover:text-red-400' : 'hover:bg-rose-50 text-slate-500 hover:text-red-500'} transition-all duration-200`}
            title="Limpar chat atual"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;