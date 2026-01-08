// QR Scanner screen with camera view and instant result display

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    useColorScheme,
    Vibration,
} from 'react-native';
import { Camera, CameraView, BarcodeScanningResult } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { usePermissions } from '../../hooks/usePermissions';
import { getThemeColors, spacing, typography, borderRadius, shadows } from '../../theme';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Button } from '../../components/Button';
import { QRScanResult } from '../../types';
import { detectQRType, handleQRAction, formatQRData } from '../../utils/qrHandler';
import { storage } from '../../utils/storage';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';

export const QRScannerScreen = () => {
    const colorScheme = useColorScheme() || 'light';
    const colors = getThemeColors(colorScheme);
    const navigation = useNavigation();

    const { hasPermission, isLoading, requestCameraPermission } = usePermissions();
    const [scanned, setScanned] = useState(false);
    const [lastScanResult, setLastScanResult] = useState<QRScanResult | null>(null);

    const handleBarCodeScanned = async ({ data }: BarcodeScanningResult) => {
        if (scanned) return;

        setScanned(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        const scanResult: QRScanResult = {
            id: `qr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: 'QR',
            data,
            scannedAt: Date.now(),
            category: detectQRType(data),
        };

        setLastScanResult(scanResult);

        // Save to history
        await saveToHistory(scanResult);

        // Show result modal
        showResultModal(scanResult);
    };

    const saveToHistory = async (result: QRScanResult) => {
        try {
            const history = await storage.get<QRScanResult[]>(storage.KEYS.QR_HISTORY) || [];
            history.unshift(result);
            // Keep only last 100 scans
            const trimmedHistory = history.slice(0, 100);
            await storage.set(storage.KEYS.QR_HISTORY, trimmedHistory);
        } catch (error) {
            console.error('Error saving to history:', error);
        }
    };

    const showResultModal = (result: QRScanResult) => {
        const formattedData = formatQRData(result);
        const actionLabel = getActionLabel(result.category);

        Alert.alert(
            `${result.category.toUpperCase()} Code Scanned`,
            formattedData,
            [
                {
                    text: 'Scan Again',
                    style: 'cancel',
                    onPress: () => setScanned(false),
                },
                {
                    text: actionLabel,
                    onPress: async () => {
                        const success = await handleQRAction(result);
                        if (success) {
                            Alert.alert('Success', `${actionLabel} completed`);
                        }
                        setScanned(false);
                    },
                },
                {
                    text: 'View History',
                    onPress: () => {
                        setScanned(false);
                        (navigation as any).navigate('QRHistory');
                    },
                },
            ]
        );
    };

    const getActionLabel = (category: QRScanResult['category']): string => {
        switch (category) {
            case 'url':
                return 'Open URL';
            case 'email':
                return 'Send Email';
            case 'phone':
                return 'Call';
            case 'wifi':
                return 'Copy Info';
            case 'contact':
                return 'Save Contact';
            default:
                return 'Copy';
        }
    };

    if (isLoading) {
        return <LoadingSpinner fullScreen />;
    }

    if (!hasPermission) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.permissionContainer}>
                    <Ionicons name="qr-code-outline" size={80} color={colors.textSecondary} />
                    <Text style={[styles.permissionTitle, { color: colors.text }]}>
                        Camera Permission Required
                    </Text>
                    <Text style={[styles.permissionText, { color: colors.textSecondary }]}>
                        Please grant camera access to scan QR codes
                    </Text>
                    <Button
                        title="Grant Permission"
                        onPress={requestCameraPermission}
                        variant="primary"
                        style={styles.permissionButton}
                    />
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <CameraView
                style={styles.camera}
                facing="back"
                onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                barcodeScannerSettings={{
                    barcodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39', 'upc_a', 'upc_e'],
                }}
            >
                <View style={styles.overlay}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>Scan QR Code</Text>
                        <TouchableOpacity
                            onPress={() => (navigation as any).navigate('QRHistory')}
                        >
                            <Ionicons name="time-outline" size={28} color="#ffffff" />
                        </TouchableOpacity>
                    </View>

                    {/* Scan frame */}
                    <View style={styles.scanArea}>
                        <View style={styles.scanFrame}>
                            <View style={[styles.corner, styles.topLeft]} />
                            <View style={[styles.corner, styles.topRight]} />
                            <View style={[styles.corner, styles.bottomLeft]} />
                            <View style={[styles.corner, styles.bottomRight]} />

                            {/* Scanning line animation would go here */}
                            <View style={styles.scanLineContainer}>
                                <View style={styles.scanLine} />
                            </View>
                        </View>

                        <Text style={styles.instructionText}>
                            Position QR code within the frame
                        </Text>
                    </View>

                    {/* Bottom info */}
                    <View style={styles.bottomInfo}>
                        <View style={[styles.infoCard, { backgroundColor: colors.overlay }]}>
                            <Ionicons name="information-circle-outline" size={24} color="#ffffff" />
                            <Text style={styles.infoText}>
                                Supports QR codes, barcodes, URLs, WiFi, and more
                            </Text>
                        </View>
                    </View>
                </View>
            </CameraView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    camera: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.md,
        paddingTop: spacing.xxl,
    },
    headerTitle: {
        ...typography.h2,
        color: '#ffffff',
    },
    scanArea: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scanFrame: {
        width: 280,
        height: 280,
        position: 'relative',
    },
    corner: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderColor: '#ffffff',
        borderWidth: 4,
    },
    topLeft: {
        top: 0,
        left: 0,
        borderRightWidth: 0,
        borderBottomWidth: 0,
        borderTopLeftRadius: borderRadius.lg,
    },
    topRight: {
        top: 0,
        right: 0,
        borderLeftWidth: 0,
        borderBottomWidth: 0,
        borderTopRightRadius: borderRadius.lg,
    },
    bottomLeft: {
        bottom: 0,
        left: 0,
        borderRightWidth: 0,
        borderTopWidth: 0,
        borderBottomLeftRadius: borderRadius.lg,
    },
    bottomRight: {
        bottom: 0,
        right: 0,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderBottomRightRadius: borderRadius.lg,
    },
    scanLineContainer: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scanLine: {
        width: '90%',
        height: 2,
        backgroundColor: '#ffffff',
        opacity: 0.7,
    },
    instructionText: {
        ...typography.body,
        color: '#ffffff',
        marginTop: spacing.xl,
        textAlign: 'center',
    },
    bottomInfo: {
        padding: spacing.md,
        paddingBottom: spacing.xxl,
    },
    infoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        borderRadius: borderRadius.md,
        gap: spacing.sm,
    },
    infoText: {
        ...typography.bodySmall,
        color: '#ffffff',
        flex: 1,
    },
    permissionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    permissionTitle: {
        ...typography.h2,
        marginTop: spacing.lg,
        marginBottom: spacing.sm,
    },
    permissionText: {
        ...typography.body,
        textAlign: 'center',
        marginBottom: spacing.lg,
    },
    permissionButton: {
        marginTop: spacing.md,
    },
});
