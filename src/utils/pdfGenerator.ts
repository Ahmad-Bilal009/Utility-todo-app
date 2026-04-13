// Utility functions for generating PDFs from images

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { PDFDocument } from 'pdf-lib';
import { CapturedImage, ScannedPDF } from '../types';

const base64ToUint8Array = (base64: string): Uint8Array => {
    const binaryStr = atob(base64);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
    }
    return bytes;
};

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

export const getPDFPageCount = async (uri: string): Promise<number> => {
    try {
        const base64 = await FileSystem.readAsStringAsync(uri, {
            encoding: FileSystem.EncodingType.Base64,
        });
        const bytes = base64ToUint8Array(base64);
        const pdfDoc = await PDFDocument.load(bytes);
        return pdfDoc.getPageCount();
    } catch {
        return 1;
    }
};

export const mergePDFs = async (
    pdfUris: string[],
    outputFileName: string
): Promise<{ uri: string; success: boolean }> => {
    try {
        const mergedDoc = await PDFDocument.create();

        for (const uri of pdfUris) {
            const base64 = await FileSystem.readAsStringAsync(uri, {
                encoding: FileSystem.EncodingType.Base64,
            });
            const bytes = base64ToUint8Array(base64);
            const srcDoc = await PDFDocument.load(bytes);
            const pageIndices = srcDoc.getPageIndices();
            const copiedPages = await mergedDoc.copyPages(srcDoc, pageIndices);
            copiedPages.forEach((page) => mergedDoc.addPage(page));
        }

        const mergedBase64 = await mergedDoc.saveAsBase64();

        const pdfDir = `${FileSystem.documentDirectory}pdfs/`;
        await FileSystem.makeDirectoryAsync(pdfDir, { intermediates: true });

        const outputUri = `${pdfDir}${outputFileName}.pdf`;
        await FileSystem.writeAsStringAsync(outputUri, mergedBase64, {
            encoding: FileSystem.EncodingType.Base64,
        });

        return { uri: outputUri, success: true };
    } catch (error) {
        console.error('Error merging PDFs:', error);
        return { uri: '', success: false };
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
