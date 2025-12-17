import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  language: string;
  code: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
        setCopied(true);
      } else {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopied(true);
      }
    } catch (err) {
      console.error('Failed to copy code', err);
    } finally {
      // Reset copied state after 2 seconds
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-slate-700/50 shadow-lg group bg-slate-900">
      <div className="bg-slate-800/80 backdrop-blur px-4 py-2.5 text-xs text-slate-400 border-b border-slate-700/50 flex justify-between items-center select-none">
        <div className="flex items-center gap-3">
           <div className="flex gap-1.5 opacity-70 group-hover:opacity-100 transition-opacity">
             <div className="w-2.5 h-2.5 rounded-full bg-rose-500/20 border border-rose-500/50"></div>
             <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500/50"></div>
             <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/50"></div>
           </div>
           <span className="font-mono font-medium text-slate-300 ml-1 opacity-70 lowercase">{language || 'text'}</span>
        </div>
        <button
          onClick={handleCopy}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 text-[10px] font-bold uppercase tracking-wider ${
            copied 
              ? 'bg-emerald-500/10 text-emerald-400' 
              : 'hover:bg-white/5 text-slate-400 hover:text-white'
          }`}
          title="Copiar Código"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copiado</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copiar</span>
            </>
          )}
        </button>
      </div>
      <div className="relative overflow-hidden">
        <pre className="p-4 overflow-x-auto text-sm font-mono leading-relaxed text-slate-200 selection:bg-rose-500/30">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};

interface MessageContentProps {
  content: string;
  darkMode: boolean;
}

const MessageContent: React.FC<MessageContentProps> = ({ content, darkMode }) => {
  // A parser to handle code blocks and basic formatting
  const formatContent = (text: string) => {
    if (!text) return null;
    
    // Split by code blocks first
    const parts = text.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        // Extract language and code
        const match = part.match(/```(\w+)?\n?([\s\S]*?)```/);
        const language = match ? match[1] : '';
        // If match[2] is undefined (empty block), fallback to empty string
        const code = match ? match[2] : ''; 

        // Fallback if regex match fails oddly but starts with ```
        const safeCode = code || part.replace(/^```\w*\n?/, '').replace(/```$/, '');

        return (
          <CodeBlock 
            key={i} 
            language={language} 
            code={safeCode.trim()} 
          />
        );
      }

      // Process inline formatting for non-code blocks
      return (
        <div key={i} className="whitespace-pre-wrap leading-relaxed max-w-full overflow-hidden">
           {part.split(/(\*\*.*?\*\*|###.*?$|##.*?$|#.*?$)/gm).map((subPart, j) => {
             if (subPart.startsWith('**') && subPart.endsWith('**')) {
               return <strong key={`${i}-${j}`} className={darkMode ? "text-rose-300 font-semibold" : "text-rose-600 font-semibold"}>{subPart.slice(2, -2)}</strong>;
             }
             if (subPart.startsWith('###')) {
                return <h3 key={`${i}-${j}`} className={`text-lg font-bold mt-4 mb-2 ${darkMode ? "text-indigo-300" : "text-indigo-700"}`}>{subPart.replace(/^###\s*/, '')}</h3>;
             }
             if (subPart.startsWith('##')) {
                return <h2 key={`${i}-${j}`} className={`text-xl font-bold mt-5 mb-3 border-b pb-1 ${darkMode ? "text-indigo-300 border-slate-700" : "text-indigo-700 border-rose-100"}`}>{subPart.replace(/^##\s*/, '')}</h2>;
             }
             if (subPart.startsWith('# ')) {
                return <h1 key={`${i}-${j}`} className={`text-2xl font-bold mt-6 mb-4 ${darkMode ? "text-indigo-300" : "text-indigo-700"}`}>{subPart.replace(/^#\s*/, '')}</h1>;
             }
             return subPart;
           })}
        </div>
      );
    });
  };

  return <div className="w-full">{formatContent(content)}</div>;
};

export default MessageContent;