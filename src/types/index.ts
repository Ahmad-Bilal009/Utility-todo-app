// Type definitions for the Utility Tools App

export interface Note {
    id: string;
    title: string;
    content: string;
    category?: string;
    createdAt: number;
    updatedAt: number;
}

export interface ScannedPDF {
    id: string;
    name: string;
    uri: string;
    pageCount: number;
    createdAt: number;
    thumbnailUri?: string;
}

export interface QRScanResult {
    id: string;
    type: string;
    data: string;
    scannedAt: number;
    category: 'url' | 'text' | 'email' | 'phone' | 'contact' | 'wifi' | 'other';
}

export interface CapturedImage {
    uri: string;
    timestamp: number;
}

// Navigation Types
export type PDFStackParamList = {
    PDFCamera: undefined;
    PDFPreview: { images: CapturedImage[] };
    PDFList: undefined;
    PDFMerger: undefined;
};

export type QRStackParamList = {
    QRCamera: undefined;
    QRHistory: undefined;
};

export type NotesStackParamList = {
    NotesList: undefined;
    NoteEditor: { note?: Note } | undefined;
};

export type MainTabParamList = {
    PDFScanner: undefined;
    QRScanner: undefined;
    Notes: undefined;
};

declare global {
    namespace ReactNavigation {
        interface RootParamList extends MainTabParamList, PDFStackParamList, QRStackParamList, NotesStackParamList { }
    }
}
