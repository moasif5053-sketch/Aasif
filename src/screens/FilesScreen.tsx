import React, { useState, useRef } from 'react';
import { FileItem, FileCategory } from '../types';
import { Search, Plus, FileText, Image as ImageIcon, Video, Folder, Trash2, Edit3, Share2, X, AlertTriangle } from 'lucide-react';

interface FilesScreenProps {
  files: FileItem[];
  onAddFile: (file: FileItem) => void;
  onUpdateFile: (file: FileItem) => void;
  onDeleteFile: (id: string) => void;
  selectedFileToOpen?: FileItem | null;
  onClearSelectedFile?: () => void;
}

export const FilesScreen: React.FC<FilesScreenProps> = ({
  files,
  onAddFile,
  onUpdateFile,
  onDeleteFile,
  selectedFileToOpen,
  onClearSelectedFile,
}) => {
  const [activeCategory, setActiveCategory] = useState<FileCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFile, setActiveFile] = useState<FileItem | null>(selectedFileToOpen || null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editTags, setEditTags] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (selectedFileToOpen) {
      setActiveFile(selectedFileToOpen);
      setEditName(selectedFileToOpen.name);
      setEditDescription(selectedFileToOpen.description);
      setEditTags(selectedFileToOpen.tags.join(', '));
    }
  }, [selectedFileToOpen]);

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      const reader = new FileReader();

      let category: FileCategory = 'other';
      if (file.type.startsWith('image/')) category = 'photo';
      else if (file.type.startsWith('video/')) category = 'video';
      else if (file.type.includes('pdf') || file.type.includes('document') || file.type.includes('text')) category = 'document';

      reader.onload = (uploadEvent) => {
        const url = uploadEvent.target?.result as string || '';
        const newFileItem: FileItem = {
          id: 'f_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
          name: file.name,
          category,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          url,
          createdAt: new Date().toISOString(),
          tags: [category, 'imported'],
          description: 'Newly imported file or media.',
          folder: 'General'
        };
        onAddFile(newFileItem);
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const filteredFiles = files.filter(f => {
    const matchesCategory = activeCategory === 'all' || f.category === activeCategory;
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
      f.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSaveEdit = () => {
    if (!activeFile) return;
    const updated: FileItem = {
      ...activeFile,
      name: editName.trim() || activeFile.name,
      description: editDescription.trim(),
      tags: editTags.split(',').map(t => t.trim()).filter(Boolean)
    };
    onUpdateFile(updated);
    setActiveFile(updated);
    setIsEditing(false);
  };

  const handleShare = (file: FileItem) => {
    if (navigator.share) {
      navigator.share({
        title: file.name,
        text: file.description,
        url: file.url !== '#' ? file.url : window.location.href
      }).catch(() => {});
    } else {
      alert(`File link copied: ${file.name}`);
    }
  };

  return (
    <div className="flex flex-col flex-1 pb-24 px-5 pt-4 text-slate-100">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileImport}
        multiple
        accept="image/*,video/*,.pdf,.doc,.docx,.txt"
        className="hidden"
      />

      {/* Header & Import Button */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-wide">Files & Media</h1>
          <p className="text-xs text-purple-300">All secured documents and memories</p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-4 py-2.5 rounded-2xl shadow-lg text-sm font-bold flex items-center gap-2 transition border border-white/20"
        >
          <Plus className="w-4 h-4" /> Add File
        </button>
      </div>

      {/* Glass Search Bar */}
      <div className="relative mb-4">
        <Search className="absolute left-4 top-3.5 w-4 h-4 text-purple-300" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, tag or description..."
          className="w-full bg-white/10 backdrop-blur-xl text-white placeholder-purple-300/70 pl-11 pr-4 py-2.5 rounded-2xl text-sm border border-white/20 shadow-inner focus:outline-none focus:ring-2 focus:ring-violet-400"
        />
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none">
        {[
          { key: 'all', label: 'All' },
          { key: 'document', label: 'Documents' },
          { key: 'photo', label: 'Photos' },
          { key: 'video', label: 'Videos' },
        ].map(cat => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key as any)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition border ${
              activeCategory === cat.key
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg border-white/30'
                : 'bg-white/10 backdrop-blur-xl text-purple-200 hover:bg-white/20 border-white/15'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Files List / Grid */}
      {filteredFiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 bg-white/10 backdrop-blur-xl text-purple-300 rounded-3xl flex items-center justify-center mb-3 border border-white/20">
            <Folder className="w-8 h-8" />
          </div>
          <p className="text-white font-bold text-base">No files found</p>
          <p className="text-xs text-purple-300 mt-1 max-w-xs">Add photos, videos or documents using the button above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredFiles.map(file => (
            <div
              key={file.id}
              onClick={() => {
                setActiveFile(file);
                setEditName(file.name);
                setEditDescription(file.description);
                setEditTags(file.tags.join(', '));
                setIsEditing(false);
              }}
              className="bg-white/10 backdrop-blur-xl p-3.5 rounded-2xl shadow-lg border border-white/15 flex items-center gap-3.5 cursor-pointer hover:bg-white/15 transition group"
            >
              <div className="w-14 h-14 rounded-2xl bg-violet-500/20 text-violet-300 flex items-center justify-center shrink-0 overflow-hidden border border-violet-500/30">
                {file.category === 'photo' && file.url !== '#' ? (
                  <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                ) : file.category === 'video' ? (
                  <Video className="w-6 h-6 text-indigo-300" />
                ) : (
                  <FileText className="w-6 h-6 text-violet-300" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-sm text-white truncate">{file.name}</p>
                  <span className="text-[10px] bg-white/10 text-purple-200 px-2 py-0.5 rounded font-semibold uppercase border border-white/15">
                    {file.category}
                  </span>
                </div>
                <p className="text-xs text-purple-300 truncate mt-0.5">{file.description || 'No description provided'}</p>
                <div className="flex flex-wrap gap-1 mt-1.5">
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
      )}

      {/* File Detail Modal */}
      {activeFile && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900/90 backdrop-blur-2xl text-slate-100 w-full max-w-md rounded-[32px] p-6 shadow-2xl border border-white/20 flex flex-col max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white">File Details</h3>
              <button
                onClick={() => {
                  setActiveFile(null);
                  if (selectedFileToOpen && onClearSelectedFile) onClearSelectedFile();
                }}
                className="p-2 hover:bg-white/10 rounded-full transition text-purple-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Preview Box */}
            <div className="w-full h-48 bg-black/50 backdrop-blur-md rounded-2xl overflow-hidden flex items-center justify-center mb-4 relative border border-white/15">
              {activeFile.category === 'photo' && activeFile.url !== '#' ? (
                <img src={activeFile.url} alt={activeFile.name} className="w-full h-full object-contain" />
              ) : activeFile.category === 'video' ? (
                <video src={activeFile.url} controls className="w-full h-full object-contain" />
              ) : (
                <div className="text-white flex flex-col items-center">
                  <FileText className="w-16 h-16 text-violet-400 mb-2" />
                  <span className="text-sm font-semibold">{activeFile.name}</span>
                </div>
              )}
            </div>

            {!isEditing ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-purple-300">File Name</label>
                  <p className="text-base font-bold text-white">{activeFile.name}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-purple-300">Description</label>
                  <p className="text-sm text-purple-100">{activeFile.description || 'No description added.'}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-purple-300">Tags</label>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {activeFile.tags.map((t, i) => (
                      <span key={i} className="text-xs bg-white/10 text-purple-200 px-2.5 py-0.5 rounded-md font-medium border border-white/15">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-purple-300">Date Added</label>
                  <p className="text-xs text-purple-200">{new Date(activeFile.createdAt).toLocaleDateString()}</p>
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    onClick={() => handleShare(activeFile)}
                    className="flex-1 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition border border-white/20"
                  >
                    <Share2 className="w-4 h-4" /> Share
                  </button>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex-1 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition border border-white/20"
                  >
                    <Edit3 className="w-4 h-4" /> Edit
                  </button>
                </div>

                <button
                  onClick={() => setDeleteConfirmId(activeFile.id)}
                  className="w-full py-2.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition border border-red-500/30 mt-2"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-purple-300">Edit File Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full mt-1 p-2.5 bg-white/10 text-white border border-white/20 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-purple-300">Edit Description</label>
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    rows={3}
                    className="w-full mt-1 p-2.5 bg-white/10 text-white border border-white/20 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-purple-300">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={editTags}
                    onChange={(e) => setEditTags(e.target.value)}
                    className="w-full mt-1 p-2.5 bg-white/10 text-white border border-white/20 rounded-xl text-sm font-medium focus:ring-2 focus:ring-violet-400"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold text-sm transition border border-white/20"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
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

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900/90 backdrop-blur-2xl text-slate-100 w-full max-w-sm rounded-[32px] p-6 shadow-2xl border border-red-500/30 flex flex-col animate-in fade-in zoom-in duration-200">
            <div className="w-12 h-12 bg-red-500/20 text-red-400 rounded-2xl flex items-center justify-center mb-3 border border-red-500/30">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Are you sure you want to delete?</h3>
            <p className="text-xs text-purple-200 mb-5">
              This file will be permanently removed. This action cannot be undone.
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
                  onDeleteFile(deleteConfirmId);
                  setDeleteConfirmId(null);
                  setActiveFile(null);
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
