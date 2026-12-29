import React, { useState, useEffect } from 'react';
import { FileItem, NoteItem } from './types';
import { getStoredFiles, saveStoredFiles, getStoredNotes, saveStoredNotes } from './storage';
import { SplashScreen } from './components/SplashScreen';
import { AndroidFrame } from './components/AndroidFrame';
import { AdaptiveIconModal } from './components/AdaptiveIconModal';
import { HomeScreen } from './screens/HomeScreen';
import { FilesScreen } from './screens/FilesScreen';
import { NotesScreen } from './screens/NotesScreen';
import { AssistantScreen } from './screens/AssistantScreen';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'files' | 'notes' | 'assistant'>('home');
  const [showAdaptiveIconModal, setShowAdaptiveIconModal] = useState(false);

  const [files, setFiles] = useState<FileItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [homeSearchQuery, setHomeSearchQuery] = useState('');

  const [selectedFileToOpen, setSelectedFileToOpen] = useState<FileItem | null>(null);
  const [selectedNoteToOpen, setSelectedNoteToOpen] = useState<NoteItem | null>(null);

  useEffect(() => {
    setFiles(getStoredFiles());
    setNotes(getStoredNotes());
  }, []);

  const handleAddFile = (newFile: FileItem) => {
    const updated = [newFile, ...files];
    setFiles(updated);
    saveStoredFiles(updated);
  };

  const handleUpdateFile = (updatedFile: FileItem) => {
    const updated = files.map(f => (f.id === updatedFile.id ? updatedFile : f));
    setFiles(updated);
    saveStoredFiles(updated);
  };

  const handleDeleteFile = (id: string) => {
    const updated = files.filter(f => f.id !== id);
    setFiles(updated);
    saveStoredFiles(updated);
  };

  const handleAddNote = (newNote: NoteItem) => {
    const updated = [newNote, ...notes];
    setNotes(updated);
    saveStoredNotes(updated);
  };

  const handleUpdateNote = (updatedNote: NoteItem) => {
    const updated = notes.map(n => (n.id === updatedNote.id ? updatedNote : n));
    setNotes(updated);
    saveStoredNotes(updated);
  };

  const handleDeleteNote = (id: string) => {
    const updated = notes.filter(n => n.id !== id);
    setNotes(updated);
    saveStoredNotes(updated);
  };

  const handleOpenFile = (file: FileItem) => {
    setSelectedFileToOpen(file);
    setActiveTab('files');
    setHomeSearchQuery('');
  };

  const handleOpenNote = (note: NoteItem) => {
    setSelectedNoteToOpen(note);
    setActiveTab('notes');
    setHomeSearchQuery('');
  };

  if (showSplash) {
    return <SplashScreen onFinished={() => setShowSplash(false)} />;
  }

  return (
    <AndroidFrame
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onOpenAdaptiveIcon={() => setShowAdaptiveIconModal(true)}
    >
      {activeTab === 'home' && (
        <HomeScreen
          files={files}
          notes={notes}
          onNavigate={setActiveTab}
          onOpenAssistant={() => setActiveTab('assistant')}
          onOpenFile={handleOpenFile}
          onOpenNote={handleOpenNote}
          searchQuery={homeSearchQuery}
          setSearchQuery={setHomeSearchQuery}
        />
      )}

      {activeTab === 'files' && (
        <FilesScreen
          files={files}
          onAddFile={handleAddFile}
          onUpdateFile={handleUpdateFile}
          onDeleteFile={handleDeleteFile}
          selectedFileToOpen={selectedFileToOpen}
          onClearSelectedFile={() => setSelectedFileToOpen(null)}
        />
      )}

      {activeTab === 'notes' && (
        <NotesScreen
          notes={notes}
          files={files}
          onAddNote={handleAddNote}
          onUpdateNote={handleUpdateNote}
          onDeleteNote={handleDeleteNote}
          selectedNoteToOpen={selectedNoteToOpen}
          onClearSelectedNote={() => setSelectedNoteToOpen(null)}
        />
      )}

      {activeTab === 'assistant' && (
        <AssistantScreen
          files={files}
          notes={notes}
          onOpenFile={handleOpenFile}
          onOpenNote={handleOpenNote}
          onAddNote={handleAddNote}
          onUpdateFile={handleUpdateFile}
        />
      )}

      <AdaptiveIconModal
        isOpen={showAdaptiveIconModal}
        onClose={() => setShowAdaptiveIconModal(false)}
      />
    </AndroidFrame>
  );
}
