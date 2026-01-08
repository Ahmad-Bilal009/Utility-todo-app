// Utility functions for generating PDFs from images

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { CapturedImage, ScannedPDF } from '../types';

export const generatePDF = async (
    images: CapturedImage[],
    fileName: string
): Promise<{ uri: string; success: boolean }> => {
    try {
        // Create HTML with images
        const imagesHtml = images
            .map(
                (img) => `
        <div style="page-break-after: always; display: flex; justify-content: center; align-items: center; height: 100vh;">
          <img src="${img.uri}" style="max-width: 100%; max-height: 100%; object-fit: contain;" />
        </div>
      `
            )
            .join('');

        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              margin: 0;
              padding: 0;
            }
          </style>
        </head>
        <body>
          ${imagesHtml}
        </body>
      </html>
    `;

        // Generate PDF
        const { uri } = await Print.printToFileAsync({ html });

        // Save to app's document directory
        const pdfDir = `${FileSystem.documentDirectory}pdfs/`;
        await FileSystem.makeDirectoryAsync(pdfDir, { intermediates: true });

        const finalUri = `${pdfDir}${fileName}.pdf`;
        await FileSystem.moveAsync({
            from: uri,
            to: finalUri,
        });

        return { uri: finalUri, success: true };
    } catch (error) {
        console.error('Error generating PDF:', error);
        return { uri: '', success: false };
    }
};

export const sharePDF = async (uri: string): Promise<boolean> => {
    try {
        const isAvailable = await Sharing.isAvailableAsync();
        if (!isAvailable) {
            console.error('Sharing is not available on this device');
            return false;
        }

        await Sharing.shareAsync(uri);
        return true;
    } catch (error) {
        console.error('Error sharing PDF:', error);
        return false;
    }
};

export const deletePDF = async (uri: string): Promise<boolean> => {
    try {
        await FileSystem.deleteAsync(uri, { idempotent: true });
        return true;
    } catch (error) {
        console.error('Error deleting PDF:', error);
        return false;
    }
};

export const listPDFs = async (): Promise<ScannedPDF[]> => {
    try {
        const pdfDir = `${FileSystem.documentDirectory}pdfs/`;
        const dirExists = await FileSystem.getInfoAsync(pdfDir);

        if (!dirExists.exists) {
            return [];
        }

        const files = await FileSystem.readDirectoryAsync(pdfDir);
        const pdfFiles = files.filter((file) => file.endsWith('.pdf'));

        const pdfs: ScannedPDF[] = await Promise.all(
            pdfFiles.map(async (file) => {
                const uri = `${pdfDir}${file}`;
                const info = await FileSystem.getInfoAsync(uri);

                return {
                    id: file,
                    name: file.replace('.pdf', ''),
                    uri,
                    pageCount: 1, // Would need to implement page counting
                    createdAt: info.modificationTime || Date.now(),
                };
            })
        );

        return pdfs.sort((a, b) => b.createdAt - a.createdAt);
    } catch (error) {
        console.error('Error listing PDFs:', error);
        return [];
    }
};
