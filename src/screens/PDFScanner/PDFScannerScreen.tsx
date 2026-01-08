// PDF Scanner main screen with camera view

import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    useColorScheme,
} from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { usePermissions } from '../../hooks/usePermissions';
import { getThemeColors, spacing, typography, borderRadius } from '../../theme';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Button } from '../../components/Button';
import { CapturedImage } from '../../types';
import { useNavigation } from '@react-navigation/native';

export const PDFScannerScreen = () => {
    const colorScheme = useColorScheme() || 'light';
    const colors = getThemeColors(colorScheme);
    const navigation = useNavigation();
    const cameraRef = useRef<CameraView>(null);

    const { hasPermission, isLoading, requestCameraPermission } = usePermissions();
    const [capturedImages, setCapturedImages] = useState<CapturedImage[]>([]);
    const [flashMode, setFlashMode] = useState<'off' | 'on'>('off');

    const takePicture = async () => {
        if (!cameraRef.current) return;

        try {
            const photo = await cameraRef.current.takePictureAsync({
                quality: 1,
            });

            if (photo) {
                const newImage: CapturedImage = {
                    uri: photo.uri,
                    timestamp: Date.now(),
                };

                const updatedImages = [...capturedImages, newImage];
                setCapturedImages(updatedImages);

                // Show success feedback
                Alert.alert(
                    'Image Captured',
                    'Add more pages or proceed to generate PDF?',
                    [
                        {
                            text: 'Add More',
                            style: 'cancel',
                        },
                        {
                            text: 'Generate PDF',
                            onPress: () => navigateToPreview(updatedImages),
                        },
                    ]
                );
            }
        } catch (error) {
            console.error('Error taking picture:', error);
            Alert.alert('Error', 'Failed to capture image');
        }
    };

    const pickFromGallery = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true,
            quality: 1,
        });

        if (!result.canceled && result.assets.length > 0) {
            const newImages: CapturedImage[] = result.assets.map((asset) => ({
                uri: asset.uri,
                timestamp: Date.now(),
            }));

            const updatedImages = [...capturedImages, ...newImages];
            setCapturedImages(updatedImages);
            navigateToPreview(updatedImages);
        }
    };

    const navigateToPreview = (images: CapturedImage[]) => {
        (navigation as any).navigate('PDFPreview', { images });
        setCapturedImages([]); // Reset after navigation
    };

    const toggleFlash = () => {
        setFlashMode(flashMode === 'off' ? 'on' : 'off');
    };

    if (isLoading) {
        return <LoadingSpinner fullScreen />;
    }

    if (!hasPermission) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.permissionContainer}>
                    <Ionicons name="camera-outline" size={80} color={colors.textSecondary} />
                    <Text style={[styles.permissionTitle, { color: colors.text }]}>
                        Camera Permission Required
                    </Text>
                    <Text style={[styles.permissionText, { color: colors.textSecondary }]}>
                        Please grant camera access to scan documents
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
                ref={cameraRef}
                style={styles.camera}
                facing="back"
                flash={flashMode}
            >
                <View style={styles.overlay}>
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity
                            style={[styles.iconButton, { backgroundColor: colors.overlay }]}
                            onPress={toggleFlash}
                        >
                            <Ionicons
                                name={flashMode === 'on' ? 'flash' : 'flash-off'}
                                size={24}
                                color="#ffffff"
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Scan guide frame */}
                    <View style={styles.scanFrame}>
                        <View style={[styles.corner, styles.topLeft, { borderColor: colors.primary }]} />
                        <View style={[styles.corner, styles.topRight, { borderColor: colors.primary }]} />
                        <View style={[styles.corner, styles.bottomLeft, { borderColor: colors.primary }]} />
                        <View style={[styles.corner, styles.bottomRight, { borderColor: colors.primary }]} />
                    </View>

                    {/* Bottom controls */}
                    <View style={styles.controls}>
                        <TouchableOpacity
                            style={[styles.controlButton, { backgroundColor: colors.overlay }]}
                            onPress={pickFromGallery}
                        >
                            <Ionicons name="images-outline" size={28} color="#ffffff" />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
                            <View style={styles.captureButtonInner} />
                        </TouchableOpacity>

                        <View style={styles.counterContainer}>
                            <View style={[styles.counter, { backgroundColor: colors.primary }]}>
                                <Text style={styles.counterText}>{capturedImages.length}</Text>
                            </View>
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
        backgroundColor: 'transparent',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        padding: spacing.md,
        paddingTop: spacing.xxl,
    },
    iconButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scanFrame: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: spacing.xl,
    },
    corner: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderWidth: 4,
    },
    topLeft: {
        top: 100,
        left: spacing.xl,
        borderRightWidth: 0,
        borderBottomWidth: 0,
        borderTopLeftRadius: borderRadius.md,
    },
    topRight: {
        top: 100,
        right: spacing.xl,
        borderLeftWidth: 0,
        borderBottomWidth: 0,
        borderTopRightRadius: borderRadius.md,
    },
    bottomLeft: {
        bottom: 100,
        left: spacing.xl,
        borderRightWidth: 0,
        borderTopWidth: 0,
        borderBottomLeftRadius: borderRadius.md,
    },
    bottomRight: {
        bottom: 100,
        right: spacing.xl,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderBottomRightRadius: borderRadius.md,
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingHorizontal: spacing.xl,
        paddingBottom: spacing.xxl,
    },
    controlButton: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    captureButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: 'rgba(255, 255, 255, 0.5)',
    },
    captureButtonInner: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#ffffff',
    },
    counterContainer: {
        width: 56,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    },
    counter: {
        minWidth: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: spacing.sm,
    },
    counterText: {
        ...typography.button,
        color: '#ffffff',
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
