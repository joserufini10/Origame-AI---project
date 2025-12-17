import React, { useState, useEffect, useRef } from 'react';
import { Code, Image as ImageIcon, FileText, Sparkles, MessageSquare, Menu, RotateCcw, AlertCircle, FileWarning, Maximize2, X } from 'lucide-react';
import Header from './components/Header';
import InputArea from './components/InputArea';
import MessageContent from './components/MessageContent';
import Sidebar from './components/Sidebar';
import { generateAIResponse, generateChatTitle } from './services/geminiService';
import { AIModel, Message, GeneratorOption, ChatSession } from './types';

// Constants
const AI_SERVICES: AIModel[] = [
  { 
    id: 'claude', 
    name: 'Claude', 
    icon: '🍃', 
    color: 'text-emerald-500', 
    description: 'Raciocínio complexo e codificação',
    systemInstruction: "You are Claude, an AI assistant. You are helpful, harmless, and honest. Answer in a sophisticated, clear, and well-structured manner."
  },
  { 
    id: 'deepseek', 
    name: 'DeepSeek', 
    icon: '🧠', 
    color: 'text-indigo-500', 
    description: 'Análise profunda e lógica',
    systemInstruction: "You are DeepSeek. You excel at logic, math, and deep reasoning. Provide very detailed, step-by-step explanations."
  },
  { 
    id: 'gemini', 
    name: 'Gemini', 
    icon: '💎', 
    color: 'text-rose-500', 
    description: 'Multimodal e criativo',
    systemInstruction: "You are Google Gemini. You are multimodal, creative, and fast. Use emojis occasionally and keep the tone helpful and bright."
  },
  { 
    id: 'gpt', 
    name: 'ChatGPT', 
    icon: '🤖', 
    color: 'text-teal-500', 
    description: 'Conversação geral e tarefas',
    systemInstruction: "You are ChatGPT. You are versatile, friendly, and concise. Your goal is to solve the user's task efficiently."
  },
  { 
    id: 'kimi', 
    name: 'Kimi AI', 
    icon: '🌙', 
    color: 'text-violet-500', 
    description: 'Leitura de documentos longos',
    systemInstruction: "You are Kimi AI. You specialize in handling long contexts and summarizing information efficiently."
  },
  { 
    id: 'blackbox', 
    name: 'Blackbox', 
    icon: '📦', 
    color: 'text-slate-600', 
    description: 'Programação e snippets',
    systemInstruction: "You are Blackbox. You are a coding assistant. Prioritize providing code snippets and technical solutions."
  }
];

const GENERATORS: GeneratorOption[] = [
  { id: 'website', name: 'Gerar Site', icon: Code, color: 'rose', promptPrefix: 'Crie o código completo (HTML/CSS/JS em um único arquivo se possível, ou separado) para um site moderno e responsivo sobre:', description: 'HTML/CSS Moderno' },
  { id: 'slides', name: 'Gerar Slides', icon: FileText, color: 'pink', promptPrefix: 'Crie uma apresentação profissional de 10 slides (formato Markdown com # Slide 1, ## Tópicos) sobre:', description: 'Outline de apresentação' },
  { id: 'code', name: 'Gerar Código', icon: Sparkles, color: 'fuchsia', promptPrefix: 'Escreva uma função ou script eficiente e bem comentado para:', description: 'Funções e Scripts' },
  { id: 'image', name: 'Analisar Imagem', icon: ImageIcon, color: 'orange', promptPrefix: 'Analise esta imagem detalhadamente, descrevendo elementos visuais, estilo e contexto.', description: 'Visão computacional' }
];

const getPlaceholderImage = (type: 'website' | 'slides', topic: string = ''): string => {
  // Clean the topic to ensure it displays well
  const safeTopic = topic ? topic.replace(/[<>&"']/g, '').slice(0, 30) + (topic.length > 30 ? '...' : '') : '';
  const displayTitle = safeTopic || (type === 'website' ? 'Website Project' : 'Presentation Deck');

  let svg = '';
  if (type === 'website') {
    svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" style="background: linear-gradient(135deg, #fff1f2 0%, #fff 100%); border-radius: 8px;">
  <defs>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-opacity="0.1"/>
    </filter>
  </defs>
  
  <!-- Browser Window Frame -->
  <rect x="25" y="20" width="350" height="210" rx="8" fill="white" filter="url(#shadow)" />
  
  <!-- Browser Header -->
  <path d="M25 28 C25 23.58 28.58 20 33 20 H367 C371.42 20 375 23.58 375 28 V 45 H25 V 28 Z" fill="#fce7f3" />
  <circle cx="40" cy="32.5" r="3" fill="#f43f5e" />
  <circle cx="52" cy="32.5" r="3" fill="#fbbf24" />
  <circle cx="64" cy="32.5" r="3" fill="#10b981" />
  <rect x="85" y="26" width="200" height="13" rx="2" fill="white" opacity="0.6" />
  
  <!-- Website Content - Hero -->
  <rect x="25" y="45" width="350" height="80" fill="#fff1f2" />
  
  <!-- Decorative Abstract Shape in Hero -->
  <path d="M25 45 H180 L220 125 H25 V45 Z" fill="#ffe4e6" opacity="0.5" />
  <circle cx="320" cy="85" r="25" fill="#f43f5e" opacity="0.1" />

  <!-- Hero Text -->
  <rect x="45" y="65" width="180" height="14" rx="2" fill="#be123c" opacity="0.9" />
  <rect x="45" y="85" width="120" height="8" rx="2" fill="#fda4af" />
  <rect x="45" y="97" width="100" height="8" rx="2" fill="#fda4af" />
  
  <!-- Title overlay on Hero -->
  <text x="48" y="76" font-family="sans-serif" font-weight="bold" font-size="10" fill="white">${displayTitle}</text>
  
  <!-- Feature Grid -->
  <rect x="45" y="145" width="90" height="60" rx="4" fill="#fff1f2" />
  <rect x="155" y="145" width="90" height="60" rx="4" fill="#fff1f2" />
  <rect x="265" y="145" width="90" height="60" rx="4" fill="#fff1f2" />
  
  <!-- Feature placehodlers -->
  <circle cx="65" cy="165" r="8" fill="#fecdd3" />
  <rect x="60" y="180" width="60" height="6" rx="1" fill="#fecdd3" />
  <rect x="60" y="190" width="50" height="4" rx="1" fill="#ffe4e6" />

  <circle cx="175" cy="165" r="8" fill="#fecdd3" />
  <rect x="170" y="180" width="60" height="6" rx="1" fill="#fecdd3" />
  <rect x="170" y="190" width="50" height="4" rx="1" fill="#ffe4e6" />

  <circle cx="285" cy="165" r="8" fill="#fecdd3" />
  <rect x="280" y="180" width="60" height="6" rx="1" fill="#fecdd3" />
  <rect x="280" y="190" width="50" height="4" rx="1" fill="#ffe4e6" />
  
  <text x="365" y="222" font-family="sans-serif" font-size="8" fill="#f43f5e" text-anchor="end" opacity="0.6">WEB PREVIEW</text>
</svg>`;
  } else {
    // Enhanced Slide Preview
    svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" style="background: linear-gradient(135deg, #fff1f2 0%, #fff 100%); border-radius: 12px;">
  <defs>
    <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="6"/>
      <feOffset dx="0" dy="6" result="offsetblur"/>
      <feComponentTransfer>
        <feFuncA type="linear" slope="0.2"/>
      </feComponentTransfer>
      <feMerge> 
        <feMergeNode/>
        <feMergeNode in="SourceGraphic"/> 
      </feMerge>
    </filter>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#fb7185" stroke-width="0.5" opacity="0.1"/>
    </pattern>
  </defs>
  
  <rect width="800" height="450" fill="url(#grid)" />
  
  <!-- Main Slide (Center) -->
  <g filter="url(#dropShadow)">
    <rect x="150" y="80" width="500" height="280" rx="8" fill="white" />
    <!-- Slide Header -->
    <rect x="150" y="80" width="500" height="60" rx="8" fill="#be123c" />
    <rect x="150" y="130" width="500" height="10" fill="#be123c" />
    
    <!-- Title -->
    <text x="400" y="120" font-family="sans-serif" font-weight="bold" font-size="24" fill="white" text-anchor="middle">${displayTitle}</text>
    
    <!-- Content Placeholder -->
    <rect x="190" y="180" width="200" height="15" rx="4" fill="#fecdd3" />
    <rect x="190" y="210" width="180" height="10" rx="4" fill="#ffe4e6" />
    <rect x="190" y="230" width="160" height="10" rx="4" fill="#ffe4e6" />
    <rect x="190" y="250" width="170" height="10" rx="4" fill="#ffe4e6" />
    
    <!-- Chart/Graphic Placeholder -->
    <rect x="420" y="180" width="180" height="120" rx="4" fill="#fff1f2" stroke="#fecdd3" stroke-dasharray="5 5" />
    <circle cx="510" cy="240" r="40" fill="#f43f5e" opacity="0.1" />
    <path d="M510 240 L510 200 A40 40 0 0 1 550 240 Z" fill="#f43f5e" opacity="0.6" />
    <path d="M510 240 L550 240 A40 40 0 0 1 510 280 Z" fill="#fb7185" opacity="0.6" />
    
    <!-- Footer -->
    <line x1="190" y1="330" x2="610" y2="330" stroke="#fecdd3" stroke-width="1" />
    <text x="190" y="345" font-family="sans-serif" font-size="12" fill="#e11d48" font-weight="bold">SLIDE 1</text>
    <circle cx="600" cy="340" r="10" fill="#e11d48" opacity="0.1" />
  </g>
  
  <!-- Next Slide Preview (Right) -->
  <g opacity="0.4" transform="translate(680, 100) scale(0.8)">
    <rect x="0" y="0" width="500" height="280" rx="8" fill="white" stroke="#cbd5e1" stroke-width="2" />
    <rect x="0" y="0" width="500" height="40" rx="8" fill="#e2e8f0" />
  </g>
  
  <!-- UI Accents -->
  <text x="400" y="400" font-family="sans-serif" font-size="14" fill="#f43f5e" text-anchor="middle" letter-spacing="2" opacity="0.7">GENERATING SLIDES...</text>
</svg>`;
  }
  return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
};

// Welcome Component
const WelcomeScreen = ({ darkMode, onGeneratorClick }: { darkMode: boolean, onGeneratorClick: (gen: GeneratorOption) => void }) => (
  <div className="flex flex-col items-center justify-center min-h-full py-12 px-4 md:px-8 animate-fadeIn">
    {/* Hero Section */}
    <div className="text-center space-y-6 max-w-3xl mx-auto mb-12">
       <div className="relative inline-block">
         <div className="absolute inset-0 bg-rose-500 blur-2xl opacity-20 dark:opacity-40 rounded-full"></div>
         <div className={`relative w-24 h-24 mx-auto rounded-3xl rotate-3 flex items-center justify-center shadow-2xl transition-transform hover:rotate-6 ${darkMode ? 'bg-slate-800 shadow-slate-900/50' : 'bg-white shadow-rose-100'}`}>
            <Sparkles className={`w-12 h-12 ${darkMode ? 'text-rose-400' : 'text-rose-500'}`} />
         </div>
       </div>
       
       <div className="space-y-4">
         <h1 className={`text-4xl md:text-5xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
           Origame AI
         </h1>
         <p className={`text-lg md:text-xl max-w-2xl mx-auto leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
           Sua suíte criativa minimalista. Converse com múltiplos modelos, gere sites, slides e códigos em segundos.
         </p>
       </div>
    </div>

    {/* Quick Actions Grid */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-4xl mb-16">
       {GENERATORS.map(gen => (
          <button 
             key={gen.id}
             onClick={() => onGeneratorClick(gen)}
             className={`p-5 rounded-2xl border text-left transition-all duration-300 group ${
               darkMode 
                 ? 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800 hover:border-rose-500/30' 
                 : 'bg-white border-slate-100 hover:border-rose-200 hover:shadow-lg hover:shadow-rose-100/50'
             }`}
          >
             <div className="flex items-start justify-between mb-3">
               <div className={`p-3 rounded-xl ${
                 darkMode ? 'bg-slate-700/50 text-rose-400' : 'bg-rose-50 text-rose-500'
               } group-hover:scale-110 transition-transform`}>
                  <gen.icon className="w-6 h-6" />
               </div>
               <div className={`opacity-0 group-hover:opacity-100 transition-opacity ${darkMode ? 'text-slate-500' : 'text-rose-300'}`}>
                  <Sparkles className="w-4 h-4" />
               </div>
             </div>
             <div>
               <h3 className={`font-bold text-lg mb-1 ${darkMode ? 'text-gray-200' : 'text-slate-800'}`}>{gen.name}</h3>
               <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{gen.description}</p>
             </div>
          </button>
       ))}
    </div>

    {/* Footer / Tech Stack */}
    <div className={`flex flex-col items-center gap-4 text-xs font-medium uppercase tracking-widest ${darkMode ? 'text-slate-600' : 'text-slate-300'}`}>
       <span>Powered by Gemini 2.5 • React 19 • Tailwind</span>
    </div>
  </div>
);

const App = () => {
  const [currentAI, setCurrentAI] = useState<string>('claude');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>('');
  
  // Initialize darkMode from localStorage
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('darkMode');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  
  // New state for Lightbox
  const [expandedImage, setExpandedImage] = useState<string | null>(null);
  
  // History State
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load sessions from localStorage on mount
  useEffect(() => {
    const savedSessions = localStorage.getItem('chatSessions');
    if (savedSessions) {
      try {
        const parsed = JSON.parse(savedSessions);
        setSessions(parsed);
      } catch (e) {
        console.error('Failed to parse chat sessions', e);
      }
    }
    
    // Check screen size for initial sidebar state
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, []);

  // Save sessions to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('chatSessions', JSON.stringify(sessions));
  }, [sessions]);

  // Save darkMode to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  // Auto-save logic: Sync current messages to session history
  useEffect(() => {
    if (messages.length > 0) {
      if (currentSessionId) {
        // Update existing session
        setSessions(prev => prev.map(s => 
          s.id === currentSessionId 
            ? { ...s, messages, timestamp: new Date().toISOString() } 
            : s
        ));
      } else {
        // Create new session if messages exist but no ID (first message sent)
        const newId = Date.now().toString();
        const firstMessage = messages[0];
        let title = firstMessage.content.slice(0, 30);
        if (firstMessage.content.length > 30) title += '...';
        if (!title && firstMessage.image) title = 'Análise de Imagem';
        
        const newSession: ChatSession = {
          id: newId,
          title: title || 'Nova Conversa',
          messages,
          timestamp: new Date().toISOString(),
          modelId: currentAI
        };
        
        setSessions(prev => [newSession, ...prev]);
        setCurrentSessionId(newId);
      }
    }
  }, [messages, currentSessionId, currentAI]); 

  // Generate Smart Title Effect
  useEffect(() => {
    const generateSmartTitle = async () => {
      // Trigger only on the second message (AI response)
      if (messages.length === 2 && currentSessionId && messages[1].type === 'ai') {
        const currentSession = sessions.find(s => s.id === currentSessionId);
        // Only generate if title is still the default/short one or generic
        if (currentSession && (currentSession.title.length <= 33 || currentSession.title === 'Nova Conversa' || currentSession.title === 'Análise de Imagem')) {
           const userMsg = messages[0].content;
           const aiMsg = messages[1].content;
           
           try {
             const newTitle = await generateChatTitle(userMsg, aiMsg);
             setSessions(prev => prev.map(s => 
               s.id === currentSessionId ? { ...s, title: newTitle } : s
             ));
           } catch (e) {
             console.error("Failed to generate smart title", e);
           }
        }
      }
    };
    
    generateSmartTitle();
  }, [messages, currentSessionId]); // Depends on messages to trigger at length 2

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const processAIResponse = async (userMessage: Message) => {
    setIsTyping(true);
    const selectedAI = AI_SERVICES.find(ai => ai.id === currentAI) || AI_SERVICES[0];

    try {
      const responseText = await generateAIResponse(
        userMessage.content,
        selectedAI,
        userMessage.image
      );

      // Determine generated placeholder if applicable
      let generatedImage = undefined;
      let isGeneratedImage = false;

      // Extract topic from user content with robust regex
      let topic = '';
      
      // Look for "sobre X", "about X", "tema X"
      const directMatch = userMessage.content.match(/(?:sobre|about|tema|título|assunto)[:\s]+(.+?)(?:$|[.,;])/i);
      if (directMatch && directMatch[1]) {
        topic = directMatch[1].trim();
      } else {
         // Look for "de X" or "para X" in specific contexts like "site de carros"
         const contextMatch = userMessage.content.match(/(?:site|apresentação|slides) (?:de|para|sobre) (.+?)(?:$|[.,;])/i);
         if (contextMatch && contextMatch[1]) {
           topic = contextMatch[1].trim();
         } else {
           // Fallback for short messages
           topic = userMessage.content.length < 50 ? userMessage.content : '';
         }
      }

      const lowerText = userMessage.content.toLowerCase();
      
      const isWebsiteRequest = (
        lowerText.includes("site") || 
        lowerText.includes("landing page") || 
        lowerText.includes("web page") ||
        lowerText.includes("html")
      ) && (
        lowerText.includes("crie") || 
        lowerText.includes("gerar") || 
        lowerText.includes("fazer") || 
        lowerText.includes("desenvolver") || 
        lowerText.includes("código") ||
        lowerText.includes("create") || // Added English support
        lowerText.includes("generate") ||
        lowerText.includes("build") ||
        lowerText.includes("make")
      );
                               
      const isSlidesRequest = (
        lowerText.includes("slide") || 
        lowerText.includes("apresentação") || 
        lowerText.includes("powerpoint") ||
        lowerText.includes("ppt")
      ) && (
        lowerText.includes("crie") || 
        lowerText.includes("gerar") || 
        lowerText.includes("fazer") ||
        lowerText.includes("create") || // Added English support
        lowerText.includes("generate") ||
        lowerText.includes("make")
      );

      if (isWebsiteRequest && !userMessage.image) {
        generatedImage = getPlaceholderImage('website', topic);
        isGeneratedImage = true;
      } else if (isSlidesRequest && !userMessage.image) {
        generatedImage = getPlaceholderImage('slides', topic);
        isGeneratedImage = true;
      }

      // Explicitly prioritize user uploaded image if present to show as analysis context
      const imageToDisplay = generatedImage || userMessage.image;
      const displayIsGenerated = isGeneratedImage || false;

      const aiMessage: Message = {
        id: Date.now() + 1,
        type: 'ai',
        content: responseText,
        aiModel: selectedAI,
        timestamp: new Date().toISOString(),
        image: imageToDisplay,
        isGeneratedImage: displayIsGenerated
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error: any) {
      console.error("AI Error:", error);
      
      let friendlyMessage = "Desculpe, não consegui processar sua solicitação. Por favor, tente novamente.";
      
      if (error.message) {
        if (error.message.includes('429')) {
          friendlyMessage = "Muitas solicitações ao mesmo tempo. Por favor, aguarde alguns instantes e tente novamente (Erro 429).";
        } else if (error.message.includes('SAFETY') || error.message.includes('blocked') || error.message.includes('finishReason')) {
          friendlyMessage = "Sua solicitação foi interrompida pelos filtros de segurança. Tente reformular sua pergunta ou enviar uma imagem diferente.";
        } else if (error.message.includes('network') || error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
           friendlyMessage = "Erro de conexão. Verifique sua internet e tente novamente.";
        } else if (error.message.includes('candidate')) {
           friendlyMessage = "O modelo não conseguiu gerar uma resposta válida para esta entrada.";
        }
      }

      const errorMessage: Message = {
        id: Date.now() + 1,
        type: 'ai',
        content: friendlyMessage,
        aiModel: selectedAI,
        timestamp: new Date().toISOString(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || input;
    
    if ((!textToSend.trim() && !uploadedImage)) return;

    // Create User Message
    const userMessage: Message = {
      id: Date.now(),
      type: 'user',
      content: textToSend || (uploadedImage ? 'Imagem enviada para análise' : ''),
      image: uploadedImage || undefined,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setUploadedImage(null);
    
    await processAIResponse(userMessage);
  };

  const handleRetry = async (errorMsgId: number) => {
    const errorIndex = messages.findIndex(m => m.id === errorMsgId);
    if (errorIndex === -1) return;

    // The user message that triggered the error is typically the one before it
    const lastUserMessage = messages[errorIndex - 1];
    
    if (lastUserMessage && lastUserMessage.type === 'user') {
      // Remove the error message
      setMessages(prev => prev.filter(m => m.id !== errorMsgId));
      // Retry the request
      await processAIResponse(lastUserMessage);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setCurrentSessionId(null);
    setInput('');
    setUploadedImage(null);
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
  };

  const handleSelectSession = (id: string) => {
    const session = sessions.find(s => s.id === id);
    if (session) {
      setMessages(session.messages);
      setCurrentSessionId(session.id);
      setCurrentAI(session.modelId || 'claude');
      if (window.innerWidth < 1024) setIsSidebarOpen(false);
    }
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Excluir esta conversa?')) {
      setSessions(prev => prev.filter(s => s.id !== id));
      if (currentSessionId === id) {
        handleNewChat();
      }
    }
  };

  const handleGeneratorClick = (gen: GeneratorOption) => {
    if (gen.id === 'image') {
       const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
       if(fileInput) fileInput.click();
       setInput(gen.promptPrefix);
    } else {
      setInput(gen.promptPrefix + " ");
      const textarea = document.querySelector('textarea');
      if(textarea) textarea.focus();
    }
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
  };

  const exportChat = () => {
    if (messages.length === 0) return;
    const content = messages.map(m => 
      `[${new Date(m.timestamp).toLocaleTimeString()}] ${m.type === 'user' ? 'Você' : m.aiModel?.name}: ${m.content}`
    ).join('\n\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `origame-ai-chat-${Date.now()}.txt`;
    a.click();
  };

  const clearChat = () => {
    if (window.confirm('Limpar o chat atual?')) {
      setMessages([]);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      <Header 
        darkMode={darkMode} 
        setDarkMode={setDarkMode} 
        exportChat={exportChat} 
        clearChat={clearChat}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
      />

      <div className="flex flex-1 max-w-7xl w-full mx-auto gap-6 px-4 py-6 h-[calc(100vh-80px)] overflow-hidden">
        
        {/* Collapsible Sidebar */}
        <div 
          className={`
            transition-all duration-300 ease-in-out flex-shrink-0
            ${isSidebarOpen ? 'w-full absolute inset-0 z-40 bg-slate-900/95 lg:static lg:bg-transparent lg:w-80 opacity-100' : 'w-0 lg:w-0 overflow-hidden opacity-0'}
            p-4 lg:p-0 pt-20 lg:pt-0
          `}
        >
          <div className={`h-full rounded-3xl border backdrop-blur-sm overflow-hidden ${darkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-transparent shadow-sm'} p-4`}>
             <Sidebar 
               darkMode={darkMode}
               sessions={sessions}
               currentSessionId={currentSessionId}
               onNewChat={handleNewChat}
               onSelectSession={handleSelectSession}
               onDeleteSession={handleDeleteSession}
               aiServices={AI_SERVICES}
               currentAI={currentAI}
               setCurrentAI={setCurrentAI}
               generators={GENERATORS}
               onGeneratorClick={handleGeneratorClick}
               isOpen={true} // Controlled by parent container width
               currentInput={input}
             />
          </div>
          
          {/* Close button for mobile overlay */}
          {isSidebarOpen && (
             <button 
               onClick={() => setIsSidebarOpen(false)}
               className="lg:hidden absolute top-6 right-6 p-2 rounded-full bg-slate-700 text-white"
             >
               <Menu className="w-6 h-6" />
             </button>
          )}
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col h-full min-w-0 rounded-3xl overflow-hidden shadow-2xl border relative transition-colors duration-300 border-white/50 dark:border-slate-800 bg-white dark:bg-slate-900/50">
          
          {/* Messages List */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
            {messages.length === 0 ? (
              <WelcomeScreen darkMode={darkMode} onGeneratorClick={handleGeneratorClick} />
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                >
                  <div className={`max-w-[85%] lg:max-w-[75%] rounded-2xl p-4 shadow-sm ${
                    msg.type === 'user'
                      ? 'bg-rose-500 text-white rounded-tr-sm' // Solid rose color for minimalist look
                      : msg.isError 
                        ? 'bg-rose-50/50 border border-rose-200 text-rose-800 rounded-tl-sm dark:bg-slate-800 dark:border-rose-500/30 dark:text-rose-100'
                        : `${darkMode ? 'bg-slate-800 text-slate-100' : 'bg-white text-slate-800 border border-gray-100'} rounded-tl-sm`
                  }`}>
                    {/* Header for AI messages */}
                    {msg.type === 'ai' && msg.aiModel && !msg.isError && (
                      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-200/10 opacity-80">
                        <span className="text-lg">{msg.aiModel.icon}</span>
                        <span className="text-xs font-bold uppercase tracking-wider">{msg.aiModel.name}</span>
                      </div>
                    )}
                    
                    {/* Image Attachment (User & AI) */}
                    {msg.image && (
                      <div className={`mb-3 ${msg.type === 'ai' ? 'rounded-xl overflow-hidden bg-gray-50 dark:bg-slate-800/40 border border-gray-200 dark:border-slate-700 p-2' : ''}`}>
                         {msg.image.length > 4 * 1024 * 1024 ? (
                           <div className={`flex items-center gap-3 p-3 rounded-lg border w-fit max-w-[300px] ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-rose-200 shadow-sm'}`}>
                             <div className={`p-2 rounded-full ${darkMode ? 'bg-slate-700' : 'bg-rose-50'}`}>
                               <ImageIcon className="w-5 h-5 text-rose-500" />
                             </div>
                             <div className="flex flex-col">
                               <span className={`text-sm font-medium ${darkMode ? 'text-gray-200' : 'text-slate-800'}`}>
                                 {msg.type === 'ai' ? 'Imagem Analisada' : 'Analisando Imagem...'}
                               </span>
                               <span className="text-[10px] text-gray-500 leading-tight">
                                 Arquivo grande (>3MB). Tente uma imagem menor para melhores resultados.
                               </span>
                             </div>
                           </div>
                         ) : (
                           <div className="group relative cursor-zoom-in" onClick={() => setExpandedImage(msg.image || null)}>
                             {msg.type === 'ai' && (
                               <div className="text-xs opacity-60 mb-2 flex items-center gap-1.5 px-1">
                                 {msg.isGeneratedImage ? (
                                   <>
                                     <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                                     <span className="font-medium text-rose-600 dark:text-rose-300">Visualização gerada</span>
                                   </>
                                 ) : (
                                   <>
                                     <ImageIcon className="w-3.5 h-3.5 text-blue-500" />
                                     <span className="font-medium text-blue-600 dark:text-blue-300">Analisando imagem</span>
                                   </>
                                 )}
                               </div>
                             )}
                             <img 
                               src={msg.image} 
                               alt={msg.type === 'ai' ? "Context" : "Upload"} 
                               className={`rounded-lg object-cover border border-black/5 dark:border-white/10 transition-transform ${msg.type === 'ai' ? 'max-h-48 opacity-100 shadow-sm w-full md:w-auto' : 'max-h-60 border-2 border-white/20'}`} 
                             />
                             {/* Hover Overlay Icon */}
                             <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none top-8">
                                <div className="bg-black/40 backdrop-blur-sm p-2 rounded-full text-white">
                                  <Maximize2 className="w-5 h-5" />
                                </div>
                             </div>
                           </div>
                         )}
                      </div>
                    )}

                    {/* Content */}
                    <div className="text-sm md:text-base leading-relaxed">
                      {msg.isError ? (
                        <div className={`flex flex-col gap-3 p-1`}>
                          <div className="flex items-start gap-3">
                            <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${darkMode ? 'text-rose-400' : 'text-rose-500'}`} />
                            <div className="flex-1">
                               <p className={`text-sm font-medium ${darkMode ? 'text-rose-100' : 'text-rose-800'}`}>
                                 {msg.content}
                               </p>
                            </div>
                          </div>
                          <button 
                            onClick={() => handleRetry(msg.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg w-fit text-xs font-bold uppercase tracking-wide transition-all shadow-sm active:scale-95 ${
                              darkMode 
                                ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/30' 
                                : 'bg-white hover:bg-rose-50 border border-rose-200 text-rose-600 hover:text-rose-700 shadow-rose-100'
                            }`}
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Tentar novamente
                          </button>
                        </div>
                      ) : (
                        <MessageContent content={msg.content} darkMode={darkMode} />
                      )}
                    </div>
                    
                    {/* Timestamp */}
                    {!msg.isError && (
                      <div className={`text-[10px] mt-2 text-right ${msg.type === 'user' ? 'text-rose-100 opacity-80' : 'text-gray-400'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className={`rounded-2xl rounded-tl-none p-4 ${darkMode ? 'bg-slate-800' : 'bg-white'} shadow-sm`}>
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <InputArea
            input={input}
            setInput={setInput}
            handleSendMessage={() => handleSendMessage()}
            isTyping={isTyping}
            darkMode={darkMode}
            uploadedImage={uploadedImage}
            setUploadedImage={setUploadedImage}
          />
          
        </div>
      </div>

      {/* Image Lightbox Modal */}
      {expandedImage && (
        <div 
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md transition-all animate-fadeIn"
          onClick={() => setExpandedImage(null)}
        >
          {/* Close Button */}
          <button 
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-10"
            onClick={() => setExpandedImage(null)}
          >
            <X className="w-8 h-8" />
          </button>
          
          <img 
            src={expandedImage} 
            className="max-w-full max-h-[90vh] rounded-lg shadow-2xl animate-scaleIn object-contain"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking image
            alt="Expanded view"
          />
        </div>
      )}
    </div>
  );
};

export default App;