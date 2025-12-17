import React, { useState } from 'react';
import { Plus, MessageSquare, Trash2, ChevronDown, ChevronRight, History, Settings2, Zap, Sparkles } from 'lucide-react';
import { ChatSession, AIModel, GeneratorOption } from '../types';

interface SidebarProps {
  darkMode: boolean;
  sessions: ChatSession[];
  currentSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  aiServices: AIModel[];
  currentAI: string;
  setCurrentAI: (id: string) => void;
  generators: GeneratorOption[];
  onGeneratorClick: (gen: GeneratorOption) => void;
  isOpen: boolean;
  currentInput: string;
}

const Sidebar: React.FC<SidebarProps> = ({
  darkMode,
  sessions,
  currentSessionId,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  aiServices,
  currentAI,
  setCurrentAI,
  generators,
  onGeneratorClick,
  isOpen,
  currentInput
}) => {
  const [showHistory, setShowHistory] = useState(true);
  const [showAI, setShowAI] = useState(true);
  const [showTools, setShowTools] = useState(true);

  if (!isOpen) return null;

  // Group sessions by date
  const groupSessions = () => {
    const groups: { [key: string]: ChatSession[] } = {
      'Hoje': [],
      'Ontem': [],
      'Últimos 7 dias': [],
      'Mais antigos': []
    };

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 7);

    sessions.forEach(session => {
      const date = new Date(session.timestamp);
      const sessionDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

      if (sessionDate.getTime() === today.getTime()) {
        groups['Hoje'].push(session);
      } else if (sessionDate.getTime() === yesterday.getTime()) {
        groups['Ontem'].push(session);
      } else if (sessionDate > lastWeek) {
        groups['Últimos 7 dias'].push(session);
      } else {
        groups['Mais antigos'].push(session);
      }
    });

    return groups;
  };

  const groupedSessions = groupSessions();

  return (
    <div className={`h-full flex flex-col ${darkMode ? 'text-gray-300' : 'text-slate-600'} overflow-y-auto custom-scrollbar pb-6`}>
      {/* New Chat Button */}
      <button
        onClick={onNewChat}
        className={`w-full mb-8 flex items-center justify-center gap-2 p-3.5 rounded-2xl font-semibold transition-all duration-300 shadow-sm hover:shadow-md group border ${
          darkMode 
            ? 'bg-rose-500/10 border-rose-500/50 text-rose-200 hover:bg-rose-500/20' 
            : 'bg-white hover:bg-rose-50 text-rose-500 border-rose-100 hover:border-rose-200'
        }`}
      >
        <div className={`p-1 rounded-lg ${darkMode ? 'bg-rose-500/20' : 'bg-rose-100'} transition-transform group-hover:rotate-90`}>
           <Plus className="w-4 h-4" />
        </div>
        <span>Nova Conversa</span>
      </button>

      {/* AI Models Section - Minimalist Redesign */}
      <div className="mb-6 flex-shrink-0">
        <h3 className={`text-[10px] font-bold uppercase tracking-widest mb-3 px-2 ${darkMode ? 'text-gray-500' : 'text-slate-400'}`}>
          Modelos
        </h3>
        
        <div className="grid grid-cols-1 gap-2">
            {aiServices.map((ai) => {
               const isActive = currentAI === ai.id;
               return (
                <button
                  key={ai.id}
                  onClick={() => setCurrentAI(ai.id)}
                  className={`relative w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group overflow-hidden ${
                    isActive 
                      ? darkMode
                        ? 'bg-slate-800 text-white shadow-lg ring-1 ring-rose-500/50' 
                        : 'bg-white text-slate-800 shadow-md ring-1 ring-rose-100 shadow-rose-100'
                      : 'hover:bg-rose-50/50 dark:hover:bg-slate-800/50 text-slate-500 dark:text-gray-400 border border-transparent hover:border-rose-100/50'
                  }`}
                >
                  <div className={`flex items-center justify-center w-8 h-8 rounded-lg transition-colors duration-300 ${
                      isActive 
                        ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300' 
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 group-hover:text-rose-500 group-hover:bg-rose-50'
                    }`}>
                    <span className="text-sm">{ai.icon}</span>
                  </div>
                  
                  <div className="flex-1 text-left">
                    <div className={`text-sm font-medium ${isActive ? 'text-rose-950 dark:text-rose-50' : ''}`}>
                      {ai.name}
                    </div>
                  </div>

                  {isActive && (
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
                  )}
                </button>
              );
            })}
        </div>
      </div>

      <div className={`h-px w-full my-2 flex-shrink-0 ${darkMode ? 'bg-slate-800' : 'bg-gradient-to-r from-transparent via-rose-100 to-transparent'}`}></div>

      {/* History Section */}
      <div className="flex-1 min-h-0 flex flex-col mt-4">
        <button 
          onClick={() => setShowHistory(!showHistory)}
          className={`flex items-center justify-between text-[10px] font-bold uppercase tracking-widest mb-3 px-2 ${darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <span>Histórico</span>
          {showHistory ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
        
        {showHistory && (
          <div className="space-y-4 overflow-y-auto pr-1">
            {sessions.length === 0 ? (
              <div className={`p-4 text-center text-xs rounded-xl border border-dashed ${darkMode ? 'border-gray-700 text-gray-600' : 'border-rose-100 text-rose-300'}`}>
                Nenhuma conversa recente
              </div>
            ) : (
              Object.entries(groupedSessions).map(([label, group]) => (
                group.length > 0 && (
                  <div key={label} className="animate-fadeIn">
                    <h3 className={`text-[9px] font-semibold uppercase mb-2 ml-2 opacity-60 ${darkMode ? 'text-gray-500' : 'text-slate-400'}`}>{label}</h3>
                    <div className="space-y-1">
                      {group.map((session) => (
                        <div
                          key={session.id}
                          onClick={() => onSelectSession(session.id)}
                          className={`group relative flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-all duration-200 ${
                            currentSessionId === session.id
                              ? darkMode 
                                ? 'bg-slate-800 text-rose-200' 
                                : 'bg-white text-rose-600 shadow-sm ring-1 ring-rose-50'
                              : darkMode 
                                ? 'hover:bg-slate-800/50 hover:text-white text-gray-400' 
                                : 'hover:bg-rose-50/50 hover:text-rose-800 text-slate-500'
                          }`}
                        >
                          <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${currentSessionId === session.id ? 'text-rose-500' : 'opacity-30'}`} />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium truncate">{session.title}</div>
                          </div>
                          <button
                            onClick={(e) => onDeleteSession(session.id, e)}
                            className={`absolute right-2 p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-all ${
                              darkMode ? 'hover:bg-slate-700 text-gray-500 hover:text-red-400' : 'hover:bg-rose-100 text-rose-300 hover:text-red-500'
                            }`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              ))
            )}
          </div>
        )}
      </div>

      <div className={`h-px w-full my-2 flex-shrink-0 ${darkMode ? 'bg-slate-800' : 'bg-gradient-to-r from-transparent via-rose-100 to-transparent'}`}></div>

      {/* Tools Section */}
      <div className="flex-shrink-0 mt-2">
         <h3 className={`text-[10px] font-bold uppercase tracking-widest mb-3 px-2 ${darkMode ? 'text-gray-500' : 'text-slate-400'}`}>
          Ferramentas Rápidas
        </h3>

        <div className="grid grid-cols-2 gap-3">
            {generators.map((gen) => {
              // Check if current input starts with this generator's prefix
              const isActive = currentInput && gen.promptPrefix && currentInput.trim().startsWith(gen.promptPrefix.trim());
              
              return (
                <button
                  key={gen.id}
                  onClick={() => onGeneratorClick(gen)}
                  className={`group relative flex flex-col items-center gap-3 p-4 rounded-2xl transition-all duration-300 text-center border overflow-hidden ${
                    isActive 
                      ? darkMode 
                        ? 'bg-slate-800 border-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.15)]' 
                        : 'bg-white border-rose-200 shadow-xl shadow-rose-100/50 scale-[1.02] ring-1 ring-rose-100'
                      : darkMode 
                        ? 'bg-slate-800/30 border-transparent hover:bg-slate-800 hover:border-rose-500/20' 
                        : 'bg-white/40 border-transparent hover:bg-white hover:border-rose-100 hover:shadow-md'
                  }`}
                >
                  {/* Active Background Effect */}
                  {isActive && (
                    <div className={`absolute inset-0 opacity-10 ${
                        darkMode 
                        ? 'bg-gradient-to-br from-rose-500 via-pink-500 to-transparent' 
                        : 'bg-gradient-to-br from-rose-400 via-pink-400 to-transparent'
                    }`} />
                  )}

                  <div className={`relative p-2.5 rounded-xl transition-all duration-300 ${
                    isActive
                      ? 'bg-rose-500 text-white shadow-md transform scale-110 rotate-3'
                      : `bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 group-hover:bg-rose-50 group-hover:text-rose-500 dark:group-hover:bg-rose-500/20 dark:group-hover:text-rose-300 group-hover:scale-110`
                  }`}>
                    <gen.icon className="w-5 h-5" />
                  </div>
                  
                  <div className={`relative text-[11px] font-medium transition-colors ${
                    isActive 
                        ? 'text-rose-600 dark:text-rose-200 font-bold' 
                        : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300'
                    }`}>
                    {gen.name}
                  </div>
                  
                  {/* Active Indicator Dot */}
                  {isActive && (
                    <div className="absolute top-2 right-2 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                    </div>
                  )}
                </button>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;