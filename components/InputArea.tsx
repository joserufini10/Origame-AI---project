import React, { useRef } from 'react';
import { Send, Image as ImageIcon, X, FileWarning } from 'lucide-react';

interface InputAreaProps {
  input: string;
  setInput: (val: string) => void;
  handleSendMessage: () => void;
  isTyping: boolean;
  darkMode: boolean;
  uploadedImage: string | null;
  setUploadedImage: (val: string | null) => void;
}

const InputArea: React.FC<InputAreaProps> = ({
  input,
  setInput,
  handleSendMessage,
  isTyping,
  darkMode,
  uploadedImage,
  setUploadedImage
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const isLargeImage = (base64String: string) => {
    // Check if base64 string length indicates file > ~3MB
    // 3MB file ~= 4MB base64 string (4 * 1024 * 1024 bytes)
    return base64String.length > 4 * 1024 * 1024;
  };

  return (
    <div className={`p-4 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-rose-100'} border-t transition-colors duration-300`}>
      <div className="max-w-4xl mx-auto">
        {uploadedImage && (
          <div className="mb-4 relative inline-block animate-fadeIn">
            {isLargeImage(uploadedImage) ? (
              <div className={`h-24 w-40 flex flex-col items-center justify-center rounded-xl border border-dashed ${darkMode ? 'bg-slate-700/50 border-slate-600' : 'bg-rose-50 border-rose-300'} p-3`}>
                <ImageIcon className="w-6 h-6 mb-1.5 text-rose-500 opacity-80" />
                <span className={`text-[10px] font-semibold ${darkMode ? 'text-gray-300' : 'text-slate-700'}`}>
                  Arquivo Grande (>3MB)
                </span>
                <span className="text-[9px] text-gray-500 text-center leading-tight mt-0.5">Preview oculto. Recomenda-se imagem menor.</span>
              </div>
            ) : (
              <img 
                src={uploadedImage} 
                alt="Preview" 
                className="h-24 rounded-lg border-2 border-rose-500 shadow-md object-cover" 
              />
            )}
            <button
              onClick={() => setUploadedImage(null)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-all hover:scale-110"
              title="Remover imagem"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        
        <div className="flex gap-4 items-end">
          <div className={`flex-1 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-600 focus-within:border-rose-500' : 'bg-slate-50 border-rose-200 focus-within:border-rose-400'} p-3 shadow-inner transition-all duration-200`}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={uploadedImage ? "O que você gostaria de saber sobre esta imagem?" : "Digite sua mensagem..."}
              className={`w-full bg-transparent resize-none outline-none max-h-32 min-h-[24px] ${darkMode ? 'text-gray-100 placeholder-slate-500' : 'text-slate-800 placeholder-slate-400'}`}
              rows={1}
              style={{ height: 'auto', minHeight: '24px' }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = `${target.scrollHeight}px`;
              }}
            />
          </div>

          <div className="flex gap-2">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className={`p-3 rounded-xl flex-shrink-0 transition-all duration-200 ${
                darkMode 
                  ? 'bg-slate-700 text-gray-300 hover:bg-slate-600 hover:text-rose-400' 
                  : 'bg-rose-50 text-slate-500 hover:bg-rose-100 hover:text-rose-600'
              }`}
              title="Upload Imagem"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            <button
              onClick={handleSendMessage}
              disabled={isTyping || (!input.trim() && !uploadedImage)}
              className={`p-3 rounded-xl flex-shrink-0 transition-all duration-200 shadow-md ${
                isTyping || (!input.trim() && !uploadedImage)
                  ? 'bg-slate-400 cursor-not-allowed opacity-50'
                  : 'bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white transform hover:scale-105 active:scale-95'
              }`}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
        <p className={`text-center text-xs mt-2 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
          Pressione Enter para enviar • Shift + Enter para quebra de linha
        </p>
      </div>
    </div>
  );
};

export default InputArea;