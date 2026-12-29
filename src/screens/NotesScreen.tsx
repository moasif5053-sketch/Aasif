import React, { useState } from 'react';
import { NoteItem, FileItem } from '../types';
import { Search, Plus, FileText, Pin, Trash2, Edit3, X, AlertTriangle } from 'lucide-react';

interface NotesScreenProps {
  notes: NoteItem[];
  files: FileItem[];
  onAddNote: (note: NoteItem) => void;
  onUpdateNote: (note: NoteItem) => void;
  onDeleteNote: (id: string) => void;
  selectedNoteToOpen?: NoteItem | null;
  onClearSelectedNote?: () => void;
}

export const NotesScreen: React.FC<NotesScreenProps> = ({
  notes,
  files,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  selectedNoteToOpen,
  onClearSelectedNote,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeNote, setActiveNote] = useState<NoteItem | null>(selectedNoteToOpen || null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [titleInput, setTitleInput] = useState('');
  const [contentInput, setContentInput] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isPinnedInput, setIsPinnedInput] = useState(false);

  React.useEffect(() => {
    if (selectedNoteToOpen) {
      setActiveNote(selectedNoteToOpen);
      setTitleInput(selectedNoteToOpen.title);
      setContentInput(selectedNoteToOpen.content);
      setTagsInput(selectedNoteToOpen.tags.join(', '));
      setIsPinnedInput(selectedNoteToOpen.isPinned);
    }
  }, [selectedNoteToOpen]);

  const handleOpenCreate = () => {
    setTitleInput('');
    setContentInput('');
    setTagsInput('important');
    setIsPinnedInput(false);
    setIsCreating(true);
  };

  const handleSaveNewNote = () => {
    if (!titleInput.trim() && !contentInput.trim()) return;
    const newNote: NoteItem = {
      id: 'n_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      title: titleInput.trim() || 'Untitled Note',
      content: contentInput.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
      isPinned: isPinnedInput,
      attachedFileIds: []
    };
    onAddNote(newNote);
    setIsCreating(false);
  };

  const handleSaveUpdate = () => {
    if (!activeNote) return;
    const updated: NoteItem = {
      ...activeNote,
      title: titleInput.trim() || activeNote.title,
      content: contentInput.trim(),
      updatedAt: new Date().toISOString(),
      tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
      isPinned: isPinnedInput
    };
    onUpdateNote(updated);
    setActiveNote(updated);
    setIsEditing(false);
  };

  const filteredNotes = notes.filter(
    n =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const pinnedNotes = filteredNotes.filter(n => n.isPinned);
  const unpinnedNotes = filteredNotes.filter(n => !n.isPinned);

  return (
    <div className="flex flex-col flex-1 pb-24 px-5 pt-4 text-slate-100">
      {/* Header & New Note Button */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-wide">My Notes</h1>
          <p className="text-xs text-purple-300">Write down thoughts and memories</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-4 py-2.5 rounded-2xl shadow-lg text-sm font-bold flex items-center gap-2 transition border border-white/20"
        >
          <Plus className="w-4 h-4" /> New Note
        </button>
      </div>

      {/* Glass Search Bar */}
      <div className="relative mb-4">
        <Search className="absolute left-4 top-3.5 w-4 h-4 text-purple-300" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search notes by title or content..."
          className="w-full bg-white/10 backdrop-blur-xl text-white placeholder-purple-300/70 pl-11 pr-4 py-2.5 rounded-2xl text-sm border border-white/20 shadow-inner focus:outline-none focus:ring-2 focus:ring-violet-400"
        />
      </div>

      {/* Notes List */}
      {filteredNotes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 bg-white/10 backdrop-blur-xl text-amber-300 rounded-3xl flex items-center justify-center mb-3 border border-white/20">
            <FileText className="w-8 h-8" />
          </div>
          <p className="text-white font-bold text-base">No notes found</p>
          <p className="text-xs text-purple-300 mt-1 max-w-xs">Create your first note using the button above.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pinnedNotes.length > 0 && (
            <div>
              <h2 className="text-xs font-bold text-purple-300 uppercase tracking-wider mb-2">Pinned Notes</h2>
              <div className="grid grid-cols-1 gap-3">
                {pinnedNotes.map(note => (
                  <div
                    key={note.id}
                    onClick={() => {
                      setActiveNote(note);
                      setTitleInput(note.title);
                      setContentInput(note.content);
                      setTagsInput(note.tags.join(', '));
                      setIsPinnedInput(note.isPinned);
                      setIsEditing(false);
                    }}
                    className="bg-amber-500/10 backdrop-blur-xl p-4 rounded-2xl shadow-lg border border-amber-500/30 cursor-pointer hover:bg-amber-500/15 transition relative"
                  >
                    <span className="absolute top-3 right-3 text-amber-300">
                      <Pin className="w-4 h-4 fill-amber-300" />
                    </span>
                    <h3 className="font-bold text-sm text-white mb-1 pr-6">{note.title}</h3>
                    <p className="text-xs text-purple-200 line-clamp-3 whitespace-pre-wrap">{note.content}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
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
          )}

          {unpinnedNotes.length > 0 && (
            <div>
              {pinnedNotes.length > 0 && <h2 className="text-xs font-bold text-purple-300 uppercase tracking-wider mb-2 mt-4">Other Notes</h2>}
              <div className="grid grid-cols-1 gap-3">
                {unpinnedNotes.map(note => (
                  <div
                    key={note.id}
                    onClick={() => {
                      setActiveNote(note);
                      setTitleInput(note.title);
                      setContentInput(note.content);
                      setTagsInput(note.tags.join(', '));
                      setIsPinnedInput(note.isPinned);
                      setIsEditing(false);
                    }}
                    className="bg-white/10 backdrop-blur-xl p-4 rounded-2xl shadow-lg border border-white/15 cursor-pointer hover:bg-white/15 transition relative"
                  >
                    <h3 className="font-bold text-sm text-white mb-1">{note.title}</h3>
                    <p className="text-xs text-purple-200 line-clamp-3 whitespace-pre-wrap">{note.content}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {note.tags.map((tag, idx) => (
                        <span key={idx} className="text-[10px] bg-white/10 text-purple-200 px-2 py-0.5 rounded-md font-medium border border-white/15">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Note Detail / View / Edit Modal */}
      {activeNote && !isCreating && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900/90 backdrop-blur-2xl text-slate-100 w-full max-w-md rounded-[32px] p-6 shadow-2xl border border-white/20 flex flex-col max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs bg-amber-500/20 text-amber-300 px-3 py-1 rounded-full font-bold border border-amber-500/30">
                {activeNote.isPinned ? 'Pinned Note' : 'Note'}
              </span>
              <button
                onClick={() => {
                  setActiveNote(null);
                  if (selectedNoteToOpen && onClearSelectedNote) onClearSelectedNote();
                }}
                className="p-2 hover:bg-white/10 rounded-full transition text-purple-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!isEditing ? (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-white">{activeNote.title}</h2>
                  <p className="text-[11px] text-purple-300 mt-0.5">Last updated: {new Date(activeNote.updatedAt).toLocaleString()}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-sm text-purple-100 whitespace-pre-wrap min-h-[120px]">
                  {activeNote.content}
                </div>
                <div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeNote.tags.map((t, i) => (
                      <span key={i} className="text-xs bg-white/10 text-purple-200 px-2.5 py-0.5 rounded-md font-medium border border-white/15">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    onClick={() => {
                      onUpdateNote({ ...activeNote, isPinned: !activeNote.isPinned });
                      setActiveNote({ ...activeNote, isPinned: !activeNote.isPinned });
                    }}
                    className={`flex-1 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition border ${
                      activeNote.isPinned ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-white/10 text-white border-white/20'
                    }`}
                  >
                    <Pin className="w-4 h-4" /> {activeNote.isPinned ? 'Unpin' : 'Pin Note'}
                  </button>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex-1 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition border border-white/20"
                  >
                    <Edit3 className="w-4 h-4" /> Edit
                  </button>
                </div>

                <button
                  onClick={() => setDeleteConfirmId(activeNote.id)}
                  className="w-full py-2.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition border border-red-500/30"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-purple-300">Title</label>
                  <input
                    type="text"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    className="w-full mt-1 p-2.5 bg-white/10 text-white border border-white/20 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-purple-300">Content</label>
                  <textarea
                    value={contentInput}
                    onChange={(e) => setContentInput(e.target.value)}
                    rows={5}
                    className="w-full mt-1 p-2.5 bg-white/10 text-white border border-white/20 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-purple-300">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full mt-1 p-2.5 bg-white/10 text-white border border-white/20 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-400"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="editPin"
                    checked={isPinnedInput}
                    onChange={(e) => setIsPinnedInput(e.target.checked)}
                    className="w-4 h-4 text-violet-600 rounded focus:ring-violet-400"
                  />
                  <label htmlFor="editPin" className="text-xs font-semibold text-purple-200">Pin this note</label>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold text-sm transition border border-white/20"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveUpdate}
                    className="flex-1 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl font-semibold text-sm transition border border-white/20"
                  >
                    Save
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Note Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900/90 backdrop-blur-2xl text-slate-100 w-full max-w-md rounded-[32px] p-6 shadow-2xl border border-white/20 flex flex-col max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white">Create New Note</h3>
              <button
                onClick={() => setIsCreating(false)}
                className="p-2 hover:bg-white/10 rounded-full transition text-purple-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-purple-300">Title</label>
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="Note title..."
                  className="w-full mt-1 p-2.5 bg-white/10 text-white placeholder-purple-300/50 border border-white/20 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-400"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-purple-300">Content</label>
                <textarea
                  value={contentInput}
                  onChange={(e) => setContentInput(e.target.value)}
                  placeholder="Write your memories or thoughts here..."
                  rows={5}
                  className="w-full mt-1 p-2.5 bg-white/10 text-white placeholder-purple-300/50 border border-white/20 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-400"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-purple-300">Tags</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="important, personal..."
                  className="w-full mt-1 p-2.5 bg-white/10 text-white placeholder-purple-300/50 border border-white/20 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-400"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="createPin"
                  checked={isPinnedInput}
                  onChange={(e) => setIsPinnedInput(e.target.checked)}
                  className="w-4 h-4 text-violet-600 rounded focus:ring-violet-400"
                />
                <label htmlFor="createPin" className="text-xs font-semibold text-purple-200">Pin note</label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setIsCreating(false)}
                  className="flex-1 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold text-sm transition border border-white/20"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveNewNote}
                  className="flex-1 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl font-semibold text-sm transition border border-white/20"
                >
                  Create Note
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900/90 backdrop-blur-2xl text-slate-100 w-full max-w-sm rounded-[32px] p-6 shadow-2xl border border-red-500/30 flex flex-col animate-in fade-in zoom-in duration-200">
            <div className="w-12 h-12 bg-red-500/20 text-red-400 rounded-2xl flex items-center justify-center mb-3 border border-red-500/30">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Are you sure you want to delete this note?</h3>
            <p className="text-xs text-purple-200 mb-5">
              This note will be permanently removed.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold text-sm transition border border-white/20"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeleteNote(deleteConfirmId);
                  setDeleteConfirmId(null);
                  setActiveNote(null);
                }}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-semibold text-sm transition shadow-lg border border-red-400/40"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
