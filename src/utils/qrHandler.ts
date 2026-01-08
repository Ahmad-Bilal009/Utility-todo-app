// QR code type detection and action handling

import { Linking } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { QRScanResult } from '../types';

export const detectQRType = (data: string): QRScanResult['category'] => {
    // URL detection
    if (data.match(/^https?:\/\//i)) {
        return 'url';
    }

    // Email detection
    if (data.match(/^mailto:/i) || data.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
        return 'email';
    }

    // Phone detection
    if (data.match(/^tel:/i) || data.match(/^\+?[\d\s-()]+$/)) {
        return 'phone';
    }

    // WiFi detection
    if (data.match(/^WIFI:/i)) {
        return 'wifi';
    }

    // vCard/Contact detection
    if (data.match(/^BEGIN:VCARD/i)) {
        return 'contact';
    }

    return 'other';
};

export const handleQRAction = async (result: QRScanResult): Promise<boolean> => {
    try {
        switch (result.category) {
            case 'url':
                const canOpen = await Linking.canOpenURL(result.data);
                if (canOpen) {
                    await Linking.openURL(result.data);
                    return true;
                }
                break;

            case 'email':
                const emailUrl = result.data.startsWith('mailto:')
                    ? result.data
                    : `mailto:${result.data}`;
                await Linking.openURL(emailUrl);
                return true;

            case 'phone':
                const phoneUrl = result.data.startsWith('tel:')
                    ? result.data
                    : `tel:${result.data}`;
                await Linking.openURL(phoneUrl);
                return true;

            default:
                // For other types, copy to clipboard
                await Clipboard.setStringAsync(result.data);
                return true;
        }

        return false;
    } catch (error) {
        console.error('Error handling QR action:', error);
        return false;
    }
};

export const formatQRData = (result: QRScanResult): string => {
    switch (result.category) {
        case 'url':
            return result.data;
        case 'email':
            return result.data.replace('mailto:', '');
        case 'phone':
            return result.data.replace('tel:', '');
        case 'wifi':
            // Parse WiFi QR format: WIFI:T:WPA;S:SSID;P:password;;
            const ssidMatch = result.data.match(/S:([^;]+)/);
            return ssidMatch ? `WiFi: ${ssidMatch[1]}` : result.data;
        default:
            return result.data;
    }
};
