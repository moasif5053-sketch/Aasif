import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, FunctionDeclaration } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '50mb' }));

const PORT = process.env.PORT || 3000;

// Initialize Gemini AI if key is available
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Define function declarations for Gemini assistant
const searchFilesDeclaration: FunctionDeclaration = {
  name: 'search_files',
  description: 'Search for files, photos, or videos by name, tags, description, or category.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: { type: Type.STRING, description: 'Search keyword or tag or category' },
    },
    required: ['query'],
  },
};

const openFileDeclaration: FunctionDeclaration = {
  name: 'open_file',
  description: 'Open a specific file or photo by its name or ID.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      fileName: { type: Type.STRING, description: 'Name or part of name of the file to open' },
    },
    required: ['fileName'],
  },
};

const createNoteDeclaration: FunctionDeclaration = {
  name: 'create_note',
  description: 'Create a new text note with a title and content.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: 'Title of the note' },
      content: { type: Type.STRING, description: 'Content/body of the note' },
      tags: { type: Type.STRING, description: 'Comma-separated tags for the note' },
    },
    required: ['title', 'content'],
  },
};

const searchNotesDeclaration: FunctionDeclaration = {
  name: 'search_notes',
  description: 'Search through user notes by keyword or title.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: { type: Type.STRING, description: 'Keyword to search in notes' },
    },
    required: ['query'],
  },
};

const addDescriptionDeclaration: FunctionDeclaration = {
  name: 'add_description',
  description: 'Add or update description and tags for a specific file or photo.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      fileName: { type: Type.STRING, description: 'Name of the file to update' },
      description: { type: Type.STRING, description: 'New description for the file' },
      tags: { type: Type.STRING, description: 'New tags (comma separated)' },
    },
    required: ['fileName', 'description'],
  },
};

const tools = [{
  functionDeclarations: [
    searchFilesDeclaration,
    openFileDeclaration,
    createNoteDeclaration,
    searchNotesDeclaration,
    addDescriptionDeclaration,
  ],
}];

// API endpoint for Gemini Assistant chat with function calling
app.post('/api/assistant', async (req, res) => {
  try {
    const { message, filesContext, notesContext, history } = req.body;

    if (!apiKey) {
      return res.status(500).json({
        error: 'Gemini API key is not configured. Please set GEMINI_API_KEY in secrets.',
      });
    }

    const systemInstruction = `
You are "The Memories" AI Assistant in a personal file, photos and notes manager app.
Your tagline is "Just say it, find it."
You speak and understand Hindi, Hinglish, and English.
You MUST reply primarily in simple, natural Hindi (written in Devanagari or easy Hinglish as requested, but preferably clear Hindi or warm Hinglish).
You have access to the user's files and notes metadata:
Files: ${JSON.stringify(filesContext || [])}
Notes: ${JSON.stringify(notesContext || [])}

When the user asks to find a file, photo, or note, use the provided tools (search_files, search_notes, open_file, create_note, add_description).
Never invent a file that does not exist in the context. If no matching file is found, politely state in Hindi that no such file was found ("मुझे ऐसा कोई फ़ाइल नहीं मिला").
If multiple files match, ask the user to clarify which one they want ("एक से अधिक फ़ाइलें मिली हैं, कृपया बताएं कौन सी खोलनी है").
Always be helpful, respectful, and concise.
`;

    // Construct chat history for Gemini
    const contents = [];
    if (history && Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role,
          parts: [{ text: h.text }]
        });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction,
        tools,
        temperature: 0.7,
      },
    });

    const functionCalls = response.functionCalls;
    const textResponse = response.text || '';

    res.json({
      reply: textResponse || 'मैंने समझ लिया।',
      functionCalls: functionCalls || null,
    });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ error: error.message || 'AI assistant error' });
  }
});

// Setup Vite middleware in development
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
