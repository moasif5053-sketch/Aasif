import { FileItem, NoteItem } from './types';

const INITIAL_FILES: FileItem[] = [
  {
    id: 'f1',
    name: 'परिवार_पिकनिक_2025.jpg',
    category: 'photo',
    mimeType: 'image/jpeg',
    size: 2450000,
    url: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    tags: ['परिवार', 'पिकनिक', 'यादें'],
    description: 'पिछले रविवार को पार्क में परिवार के साथ बिताया गया सुंदर दिन।',
    folder: 'पारिवारिक'
  },
  {
    id: 'f2',
    name: 'आधार_कार्ड_कॉपी.pdf',
    category: 'document',
    mimeType: 'application/pdf',
    size: 1120000,
    url: '#',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    tags: ['दस्तावेज़', 'सरकारी', 'महत्वपूर्ण'],
    description: 'मेरा मूल पहचान पत्र दस्तावेज़।',
    folder: 'महत्वपूर्ण'
  },
  {
    id: 'f3',
    name: 'बेटी_का_पहला_स्कूली_दिन.mp4',
    category: 'video',
    mimeType: 'video/mp4',
    size: 15400000,
    url: 'https://assets.mixkit.co/videos/preview/mixkit-little-girl-drawing-in-her-notebook-41662-large.mp4',
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    tags: ['बेटी', 'स्कूल', 'वीडियो'],
    description: 'स्कूल के पहले दिन का प्यारा वीडियो।',
    folder: 'बच्चे'
  }
];

const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'n1',
    title: 'डॉक्टर की सलाह और दवाइयां',
    content: 'डॉ. शर्मा ने सुबह और शाम खाने के बाद गोली लेने को कहा है। ब्लड प्रेशर की जाँच हर शनिवार को करनी है।',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    tags: ['स्वास्थ्य', 'डॉक्टर', 'महत्वपूर्ण'],
    isPinned: true,
    attachedFileIds: []
  },
  {
    id: 'n2',
    title: 'घर के सामान की सूची',
    content: '1. दूध (2 लीटर)\n2. ताजे फल (सेब और केले)\n3. चावल और दाल\n4. साबुन और सर्फ',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    tags: ['खरीदारी', 'घर'],
    isPinned: false,
    attachedFileIds: []
  }
];

const FILES_KEY = 'the_memories_files_v1';
const NOTES_KEY = 'the_memories_notes_v1';

export function getStoredFiles(): FileItem[] {
  try {
    const data = localStorage.getItem(FILES_KEY);
    if (!data) {
      localStorage.setItem(FILES_KEY, JSON.stringify(INITIAL_FILES));
      return INITIAL_FILES;
    }
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_FILES;
  }
}

export function saveStoredFiles(files: FileItem[]): void {
  try {
    localStorage.setItem(FILES_KEY, JSON.stringify(files));
  } catch (e) {
    console.error('Failed to save files', e);
  }
}

export function getStoredNotes(): NoteItem[] {
  try {
    const data = localStorage.getItem(NOTES_KEY);
    if (!data) {
      localStorage.setItem(NOTES_KEY, JSON.stringify(INITIAL_NOTES));
      return INITIAL_NOTES;
    }
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_NOTES;
  }
}

export function saveStoredNotes(notes: NoteItem[]): void {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch (e) {
    console.error('Failed to save notes', e);
  }
}
