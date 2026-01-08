// Storage utility functions using AsyncStorage

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    NOTES: '@utility_tools_notes',
    QR_HISTORY: '@utility_tools_qr_history',
    PDFS: '@utility_tools_pdfs',
    THEME: '@utility_tools_theme',
};

export const storage = {
    // Generic get/set
    async get<T>(key: string): Promise<T | null> {
        try {
            const value = await AsyncStorage.getItem(key);
            return value ? JSON.parse(value) : null;
        } catch (error) {
            console.error('Error getting data from storage:', error);
            return null;
        }
    },

    async set<T>(key: string, value: T): Promise<void> {
        try {
            await AsyncStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error('Error saving data to storage:', error);
        }
    },

    async remove(key: string): Promise<void> {
        try {
            await AsyncStorage.removeItem(key);
        } catch (error) {
            console.error('Error removing data from storage:', error);
        }
    },

    async clear(): Promise<void> {
        try {
            await AsyncStorage.clear();
        } catch (error) {
            console.error('Error clearing storage:', error);
        }
    },

    // Specific data accessors
    KEYS,
};
