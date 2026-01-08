// Service layer for Notes CRUD operations

import { Note } from '../types';
import { storage } from '../utils/storage';

class NotesService {
    async getAllNotes(): Promise<Note[]> {
        const notes = await storage.get<Note[]>(storage.KEYS.NOTES);
        return notes || [];
    }

    async getNoteById(id: string): Promise<Note | null> {
        const notes = await this.getAllNotes();
        return notes.find((note) => note.id === id) || null;
    }

    async createNote(noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Promise<Note> {
        const notes = await this.getAllNotes();
        const now = Date.now();

        const newNote: Note = {
            ...noteData,
            id: `note_${now}_${Math.random().toString(36).substr(2, 9)}`,
            createdAt: now,
            updatedAt: now,
        };

        notes.unshift(newNote);
        await storage.set(storage.KEYS.NOTES, notes);

        return newNote;
    }

    async updateNote(id: string, updates: Partial<Omit<Note, 'id' | 'createdAt'>>): Promise<Note | null> {
        const notes = await this.getAllNotes();
        const index = notes.findIndex((note) => note.id === id);

        if (index === -1) {
            return null;
        }

        const updatedNote: Note = {
            ...notes[index],
            ...updates,
            updatedAt: Date.now(),
        };

        notes[index] = updatedNote;
        await storage.set(storage.KEYS.NOTES, notes);

        return updatedNote;
    }

    async deleteNote(id: string): Promise<boolean> {
        const notes = await this.getAllNotes();
        const filteredNotes = notes.filter((note) => note.id !== id);

        if (filteredNotes.length === notes.length) {
            return false;
        }

        await storage.set(storage.KEYS.NOTES, filteredNotes);
        return true;
    }

    async searchNotes(query: string): Promise<Note[]> {
        const notes = await this.getAllNotes();
        const lowerQuery = query.toLowerCase();

        return notes.filter(
            (note) =>
                note.title.toLowerCase().includes(lowerQuery) ||
                note.content.toLowerCase().includes(lowerQuery) ||
                note.category?.toLowerCase().includes(lowerQuery)
        );
    }

    async getNotesByCategory(category: string): Promise<Note[]> {
        const notes = await this.getAllNotes();
        return notes.filter((note) => note.category === category);
    }

    async getAllCategories(): Promise<string[]> {
        const notes = await this.getAllNotes();
        const categories = new Set<string>();

        notes.forEach((note) => {
            if (note.category) {
                categories.add(note.category);
            }
        });

        return Array.from(categories).sort();
    }
}

export const notesService = new NotesService();
