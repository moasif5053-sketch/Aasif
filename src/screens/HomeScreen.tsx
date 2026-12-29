import React from 'react';
import { FileItem, NoteItem } from '../types';
import { Mic, Search, FileText, Image as ImageIcon, Video, Folder, Plus, ArrowRight, Sparkles, Pin } from 'lucide-react';

interface HomeScreenProps {
  files: FileItem[];
  notes: NoteItem[];
  onNavigate: (tab: 'home' | 'files' | 'notes' | 'assistant') => void;
  onOpenAssistant: () => void;
  onOpenFile: (file: FileItem) => void;
  onOpenNote: (note: NoteItem) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  files,
  notes,
  onNavigate,
  onOpenAssistant,
  onOpenFile,
  onOpenNote,
  searchQuery,
  setSearchQuery,
}) => {
  const recentFiles = files.slice(0, 3);
  const pinnedNotes = notes.filter(n => n.isPinned).slice(0, 2);
  const recentNotes = notes.slice(0, 2);

  const filteredFiles = searchQuery
    ? files.filter(
        f =>
          f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          f.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
          f.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const filteredNotes = searchQuery
    ? notes.filter(
        n =>
          n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  return (
    <div className="flex flex-col flex-1 pb-24 text-slate-100">
      {/* Header Banner with Glassmorphism */}
      <div className="bg-gradient-to-br from-violet-900/80 via-purple-900/60 to-indigo-950/90 backdrop-blur-2xl text-white p-6 rounded-b-[36px] shadow-2xl border-b border-white/15">
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="text-purple-300 text-xs font-semibold tracking-wide">Welcome back</p>
            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
              The Memories
            </h1>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-xl flex items-center justify-center border border-white/20 shadow-lg">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
          </div>
        </div>
        <p className="text-purple-200 text-xs mb-4 font-medium">Just say it, find it.</p>

        {/* Glass Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-purple-300" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files, photos or notes..."
            className="w-full bg-slate-900/60 backdrop-blur-xl text-white placeholder-purple-300/70 pl-12 pr-12 py-3 rounded-2xl text-sm font-medium shadow-inner border border-white/20 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          <button
            onClick={onOpenAssistant}
            className="absolute right-2 top-2 p-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl shadow-md transition border border-white/20"
            title="Voice Search"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search Results if query exists */}
      {searchQuery && (
        <div className="px-5 mt-6">
          <h2 className="text-base font-bold text-white mb-3">Search Results ({filteredFiles.length + filteredNotes.length})</h2>
          {filteredFiles.length === 0 && filteredNotes.length === 0 ? (
            <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl text-center text-purple-200 text-sm border border-white/10">
              No matching files or notes found. Ask the Assistant!
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFiles.map(f => (
                <div
                  key={f.id}
                  onClick={() => onOpenFile(f)}
                  className="bg-white/10 backdrop-blur-xl p-3.5 rounded-2xl shadow-lg border border-white/15 flex items-center gap-3 cursor-pointer hover:bg-white/15 transition"
                >
                  <div className="p-2.5 bg-violet-500/20 text-violet-300 rounded-xl border border-violet-500/30">
                    {f.category === 'photo' ? <ImageIcon className="w-5 h-5" /> : f.category === 'video' ? <Video className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-white truncate">{f.name}</p>
                    <p className="text-xs text-purple-300 truncate">{f.description || 'No description'}</p>
                  </div>
                </div>
              ))}
              {filteredNotes.map(n => (
                <div
                  key={n.id}
                  onClick={() => onOpenNote(n)}
                  className="bg-white/10 backdrop-blur-xl p-3.5 rounded-2xl shadow-lg border border-white/15 flex items-center gap-3 cursor-pointer hover:bg-white/15 transition"
                >
                  <div className="p-2.5 bg-amber-500/20 text-amber-300 rounded-xl border border-amber-500/30">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-white truncate">{n.title}</p>
                    <p className="text-xs text-purple-300 truncate">{n.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Home Dashboard Body */}
      {!searchQuery && (
        <div className="px-5 mt-6 space-y-6">
          {/* Glassmorphic AI Assistant Trigger Card */}
          <div
            onClick={onOpenAssistant}
            className="bg-gradient-to-r from-violet-900/60 via-purple-900/50 to-indigo-900/60 backdrop-blur-xl text-white p-5 rounded-3xl shadow-2xl cursor-pointer hover:scale-[1.02] transition relative overflow-hidden group border border-white/20"
          >
            <div className="absolute right-[-20px] bottom-[-20px] w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-125 transition"></div>
            <div className="flex items-center justify-between">
              <div className="space-y-1.5">
                <span className="bg-amber-400/20 text-amber-300 text-[10px] font-bold px-3 py-1 rounded-full border border-amber-300/30 backdrop-blur-md">
                  AI Assistant Ready
                </span>
                <h3 className="text-lg font-bold">Just say it, find it.</h3>
                <p className="text-xs text-purple-200">"Show me my family picnic photo"</p>
              </div>
              <div className="w-14 h-14 bg-white/20 backdrop-blur-md text-white rounded-2xl shadow-xl flex items-center justify-center shrink-0 group-hover:rotate-12 transition border border-white/30">
                <Mic className="w-7 h-7 text-amber-300" />
              </div>
            </div>
          </div>

          {/* Quick Stats / Category shortcuts */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => onNavigate('files')}
              className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl shadow-lg border border-white/15 flex flex-col items-center justify-center hover:bg-white/15 transition group"
            >
              <div className="p-3 bg-violet-500/20 text-violet-300 rounded-xl mb-2 border border-violet-500/30 group-hover:scale-110 transition">
                <Folder className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-white">Files</span>
              <span className="text-[10px] text-purple-300">{files.length} items</span>
            </button>
            <button
              onClick={() => onNavigate('notes')}
              className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl shadow-lg border border-white/15 flex flex-col items-center justify-center hover:bg-white/15 transition group"
            >
              <div className="p-3 bg-amber-500/20 text-amber-300 rounded-xl mb-2 border border-amber-500/30 group-hover:scale-110 transition">
                <FileText className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-white">Notes</span>
              <span className="text-[10px] text-purple-300">{notes.length} notes</span>
            </button>
            <button
              onClick={onOpenAssistant}
              className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl shadow-lg border border-white/15 flex flex-col items-center justify-center hover:bg-white/15 transition group"
            >
              <div className="p-3 bg-indigo-500/20 text-indigo-300 rounded-xl mb-2 border border-indigo-500/30 group-hover:scale-110 transition">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-white">AI Voice</span>
              <span className="text-[10px] text-purple-300">Multilingual</span>
            </button>
          </div>

          {/* Recent Files Section */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-sm font-bold text-white tracking-wide">Recent Files & Media</h2>
              <button
                onClick={() => onNavigate('files')}
                className="text-xs font-semibold text-purple-300 flex items-center gap-1 hover:text-white transition"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-3">
              {recentFiles.map(file => (
                <div
                  key={file.id}
                  onClick={() => onOpenFile(file)}
                  className="bg-white/10 backdrop-blur-xl p-3.5 rounded-2xl shadow-lg border border-white/15 flex items-center gap-3.5 cursor-pointer hover:bg-white/15 transition"
                >
                  <div className="w-12 h-12 rounded-xl bg-violet-500/20 text-violet-300 flex items-center justify-center shrink-0 overflow-hidden border border-violet-500/30">
                    {file.category === 'photo' && file.url !== '#' ? (
                      <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                    ) : file.category === 'video' ? (
                      <Video className="w-6 h-6" />
                    ) : (
                      <FileText className="w-6 h-6" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-white truncate">{file.name}</p>
                    <p className="text-xs text-purple-300 truncate">{file.description || 'No description'}</p>
                    <div className="flex gap-1.5 mt-1">
                      {file.tags.map((tag, idx) => (
                        <span key={idx} className="text-[10px] bg-white/10 text-purple-200 px-2 py-0.5 rounded-md font-medium border border-white/10">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Important Notes Section */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-sm font-bold text-white tracking-wide">Important Notes</h2>
              <button
                onClick={() => onNavigate('notes')}
                className="text-xs font-semibold text-purple-300 flex items-center gap-1 hover:text-white transition"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {(pinnedNotes.length > 0 ? pinnedNotes : recentNotes).map(note => (
                <div
                  key={note.id}
                  onClick={() => onOpenNote(note)}
                  className="bg-amber-500/10 backdrop-blur-xl p-4 rounded-2xl shadow-lg border border-amber-500/25 cursor-pointer hover:bg-amber-500/15 transition relative"
                >
                  {note.isPinned && (
                    <span className="absolute top-3 right-3 text-amber-300">
                      <Pin className="w-4 h-4 fill-amber-300" />
                    </span>
                  )}
                  <h4 className="font-bold text-sm text-white mb-1 pr-6">{note.title}</h4>
                  <p className="text-xs text-purple-200 line-clamp-2">{note.content}</p>
                  <div className="flex gap-1.5 mt-2.5">
                    {note.tags.map((tag, idx) => (
                      <span key={idx} className="text-[10px] bg-amber-500/20 text-amber-200 px-2 py-0.5 rounded-md font-medium border border-amber-500/30">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
