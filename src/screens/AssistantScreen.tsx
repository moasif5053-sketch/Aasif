import React, { useState, useRef, useEffect } from 'react';
import { FileItem, NoteItem, ChatMessage } from '../types';
import { Send, Mic, MicOff, Volume2, Sparkles } from 'lucide-react';

interface AssistantScreenProps {
  files: FileItem[];
  notes: NoteItem[];
  onOpenFile: (file: FileItem) => void;
  onOpenNote: (note: NoteItem) => void;
  onAddNote: (note: NoteItem) => void;
  onUpdateFile: (file: FileItem) => void;
}

export const AssistantScreen: React.FC<AssistantScreenProps> = ({
  files,
  notes,
  onOpenFile,
  onOpenNote,
  onAddNote,
  onUpdateFile,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      role: 'model',
      text: 'Hello! I am "The Memories" AI Assistant. "Just say it, find it." You can ask me to find any file, photo, or note by voice or text.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1.0;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in your browser. Please type your message.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const speechText = event.results[0][0].transcript;
      setInputMessage(speechText);
      setIsListening(false);
      handleSendMessage(speechText);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend !== undefined ? textToSend : inputMessage;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: 'u_' + Date.now(),
      role: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    if (textToSend === undefined) setInputMessage('');
    setIsLoading(true);

    try {
      const filesContext = files.map(f => ({ id: f.id, name: f.name, category: f.category, tags: f.tags, description: f.description, folder: f.folder }));
      const notesContext = notes.map(n => ({ id: n.id, title: n.title, content: n.content.substring(0, 100), tags: n.tags }));

      const historyPayload = messages.map(m => ({ role: m.role, text: m.text }));

      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          filesContext,
          notesContext,
          history: historyPayload,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI request failed');

      let replyText = data.reply;
      let matchingFile: FileItem | undefined;
      let matchingNote: NoteItem | undefined;

      if (data.functionCalls && data.functionCalls.length > 0) {
        const fc = data.functionCalls[0];
        const fnName = fc.name;
        const fnArgs = fc.args || {};

        if (fnName === 'search_files') {
          const q = (fnArgs.query || '').toLowerCase();
          const matched = files.filter(f => f.name.toLowerCase().includes(q) || f.tags.some(t => t.toLowerCase().includes(q)) || f.description.toLowerCase().includes(q));
          if (matched.length > 0) {
            matchingFile = matched[0];
            replyText = `I found this file: "${matchingFile.name}". Would you like to open it?`;
          } else {
            replyText = `I couldn't find any file related to "${fnArgs.query}".`;
          }
        } else if (fnName === 'open_file') {
          const fname = (fnArgs.fileName || '').toLowerCase();
          const matched = files.find(f => f.name.toLowerCase().includes(fname));
          if (matched) {
            matchingFile = matched;
            replyText = `Here is your file: "${matched.name}".`;
          } else {
            replyText = `No file found named "${fnArgs.fileName}".`;
          }
        } else if (fnName === 'create_note') {
          const newNote: NoteItem = {
            id: 'n_' + Date.now(),
            title: fnArgs.title || 'Untitled Note',
            content: fnArgs.content || '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            tags: fnArgs.tags ? fnArgs.tags.split(',').map((t: string) => t.trim()) : ['assistant'],
            isPinned: false,
            attachedFileIds: []
          };
          onAddNote(newNote);
          matchingNote = newNote;
          replyText = `Your new note "${newNote.title}" has been successfully created!`;
        } else if (fnName === 'search_notes') {
          const q = (fnArgs.query || '').toLowerCase();
          const matched = notes.find(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q));
          if (matched) {
            matchingNote = matched;
            replyText = `Found note: "${matched.title}".`;
          } else {
            replyText = `No note found matching "${fnArgs.query}".`;
          }
        } else if (fnName === 'add_description') {
          const fname = (fnArgs.fileName || '').toLowerCase();
          const matched = files.find(f => f.name.toLowerCase().includes(fname));
          if (matched) {
            const updated = {
              ...matched,
              description: fnArgs.description || matched.description,
              tags: fnArgs.tags ? [...new Set([...matched.tags, ...fnArgs.tags.split(',').map((t: string) => t.trim())])] : matched.tags
            };
            onUpdateFile(updated);
            matchingFile = updated;
            replyText = `Updated description for "${matched.name}"!`;
          } else {
            replyText = `Could not find file "${fnArgs.fileName}" to update.`;
          }
        }
      }

      const modelMsg: ChatMessage = {
        id: 'm_' + Date.now(),
        role: 'model',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, modelMsg]);
      speakText(replyText);

      if (matchingFile) {
        onOpenFile(matchingFile);
      } else if (matchingNote) {
        onOpenNote(matchingNote);
      }

    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: 'err_' + Date.now(),
        role: 'model',
        text: 'Sorry, encountered an error connecting to the AI assistant. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 h-[calc(100vh-120px)] bg-transparent text-slate-100">
      {/* Assistant Header (Glass) */}
      <div className="px-5 py-3.5 bg-gradient-to-r from-violet-900/80 via-purple-900/70 to-indigo-950/90 backdrop-blur-2xl text-white flex items-center justify-between shadow-xl shrink-0 border-b border-white/15">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/25">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
          </div>
          <div>
            <h2 className="font-bold text-sm tracking-wide">AI Voice Assistant</h2>
            <p className="text-[10px] text-purple-200">Just say it, find it.</p>
          </div>
        </div>
        {isSpeaking && (
          <div className="flex items-center gap-1.5 bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full text-xs font-bold animate-pulse backdrop-blur-md border border-amber-300/30">
            <Volume2 className="w-3.5 h-3.5" /> Speaking...
          </div>
        )}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[84%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-lg backdrop-blur-xl border ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-br-xs border-white/30'
                  : 'bg-white/10 text-slate-100 border-white/20 rounded-bl-xs'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>
              <div
                className={`text-[9px] mt-1 text-right ${
                  msg.role === 'user' ? 'text-purple-200' : 'text-purple-300/70'
                }`}
              >
                {msg.timestamp}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-4 rounded-2xl rounded-bl-xs shadow-lg flex items-center gap-2.5 text-purple-200 text-xs">
              <Sparkles className="w-4 h-4 text-violet-400 animate-spin" />
              <span>Thinking and searching...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="px-4 py-2 bg-white/5 backdrop-blur-xl border-t border-white/10 flex gap-2 overflow-x-auto shrink-0 scrollbar-none">
        {[
          'Show my family picnic photo',
          'Where is my ID document?',
          'Show doctor advice note',
          'Create note: Meeting tomorrow at 10 AM'
        ].map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(prompt)}
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-purple-200 text-xs px-3.5 py-1.5 rounded-full border border-white/15 whitespace-nowrap transition shadow-sm font-medium"
          >
            "{prompt}"
          </button>
        ))}
      </div>

      {/* Input Bar with Voice & Text */}
      <div className="p-3 bg-slate-900/80 backdrop-blur-2xl border-t border-white/15 flex items-center gap-2 shrink-0 shadow-2xl">
        <button
          onClick={toggleListening}
          className={`p-3 rounded-2xl transition shadow-lg flex items-center justify-center border ${
            isListening
              ? 'bg-red-500 text-white animate-bounce border-red-300'
              : 'bg-white/10 hover:bg-white/20 text-purple-200 border-white/20'
          }`}
          title={isListening ? 'Listening... click to stop' : 'Voice Input'}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder={isListening ? 'Listening...' : 'Ask AI or give command...'}
          className="flex-1 bg-white/10 backdrop-blur-md text-white placeholder-purple-300/50 px-4 py-3 rounded-2xl text-sm border border-white/20 focus:outline-none focus:ring-2 focus:ring-violet-400 shadow-inner"
        />

        <button
          onClick={() => handleSendMessage()}
          disabled={!inputMessage.trim()}
          className="p-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-2xl transition shadow-lg flex items-center justify-center border border-white/20"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
