export type FileCategory = 'document' | 'photo' | 'video' | 'other';

export interface FileItem {
  id: string;
  name: string;
  category: FileCategory;
  mimeType: string;
  size: number;
  url: string; // data url or blob url
  createdAt: string;
  tags: string[];
  description: string;
  folder: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  isPinned: boolean;
  attachedFileIds: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  functionCall?: {
    name: string;
    args: any;
  };
  functionResult?: any;
}
