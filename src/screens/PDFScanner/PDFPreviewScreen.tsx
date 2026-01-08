// PDF Preview screen for reviewing captured images before PDF generation

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    TextInput,
    Alert,
    useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { CapturedImage } from '../../types';
import { generatePDF } from '../../utils/pdfGenerator';
import { getThemeColors, spacing, typography, borderRadius } from '../../theme';
import { Button } from '../../components/Button';
import * as Haptics from 'expo-haptics';

export const PDFPreviewScreen = () => {
    const colorScheme = useColorScheme() || 'light';
    const colors = getThemeColors(colorScheme);
    const route = useRoute();
    const navigation = useNavigation();

    const { images } = route.params as { images: CapturedImage[] };
    const [fileName, setFileName] = useState(`Scan_${new Date().toLocaleDateString()}`);
    const [isGenerating, setIsGenerating] = useState(false);
    const [previewImages, setPreviewImages] = useState<CapturedImage[]>(images);

    const removeImage = (index: number) => {
        const newImages = previewImages.filter((_, i) => i !== index);
        setPreviewImages(newImages);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        if (newImages.length === 0) {
            navigation.goBack();
        }
    };

    const handleGeneratePDF = async () => {
        if (previewImages.length === 0) {
            Alert.alert('Error', 'No images to generate PDF');
            return;
        }

        setIsGenerating(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        try {
            const result = await generatePDF(previewImages, fileName);

            if (result.success) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                Alert.alert(
                    'Success',
                    'PDF generated successfully!',
                    [
                        {
                            text: 'OK',
                            onPress: () => (navigation as any).navigate('PDFList'),
                        },
                    ]
                );
            } else {
                throw new Error('PDF generation failed');
            }
        } catch (error) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert('Error', 'Failed to generate PDF. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };

    const renderImage = ({ item, index }: { item: CapturedImage; index: number }) => (
        <View style={[styles.imageCard, { backgroundColor: colors.surface }]}>
            <Image source={{ uri: item.uri }} style={styles.image} />
            <View style={styles.imageOverlay}>
                <View style={[styles.pageNumber, { backgroundColor: colors.primary }]}>
                    <Text style={styles.pageNumberText}>{index + 1}</Text>
                </View>
                <TouchableOpacity
                    style={[styles.deleteButton, { backgroundColor: colors.error }]}
                    onPress={() => removeImage(index)}
                >
                    <Ionicons name="trash-outline" size={20} color="#ffffff" />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Preview PDF</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* File name input */}
            <View style={styles.inputContainer}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>File Name</Text>
                <TextInput
                    style={[
                        styles.input,
                        {
                            backgroundColor: colors.surface,
                            color: colors.text,
                            borderColor: colors.border,
                        },
                    ]}
                    value={fileName}
                    onChangeText={setFileName}
                    placeholder="Enter file name"
                    placeholderTextColor={colors.textSecondary}
                />
            </View>

            {/* Images grid */}
            <FlatList
                data={previewImages}
                renderItem={renderImage}
                keyExtractor={(item, index) => `${item.uri}_${index}`}
                numColumns={2}
                contentContainerStyle={styles.gridContainer}
                columnWrapperStyle={styles.row}
            />

            {/* Generate button */}
            <View style={styles.footer}>
                <Button
                    title={`Generate PDF (${previewImages.length} pages)`}
                    onPress={handleGeneratePDF}
                    loading={isGenerating}
                    variant="primary"
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: spacing.md,
    },
    headerTitle: {
        ...typography.h3,
    },
    inputContainer: {
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.md,
    },
    label: {
        ...typography.bodySmall,
        marginBottom: spacing.xs,
    },
    input: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        ...typography.body,
    },
    gridContainer: {
        padding: spacing.md,
    },
    row: {
        justifyContent: 'space-between',
    },
    imageCard: {
        width: '48%',
        aspectRatio: 0.7,
        borderRadius: borderRadius.md,
        marginBottom: spacing.md,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    imageOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        padding: spacing.sm,
        justifyContent: 'space-between',
    },
    pageNumber: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'flex-start',
    },
    pageNumberText: {
        ...typography.bodySmall,
        color: '#ffffff',
        fontWeight: '600',
    },
    deleteButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'flex-end',
    },
    footer: {
        padding: spacing.md,
    },
});
