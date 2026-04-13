// PDF List screen showing all generated PDFs

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ScannedPDF } from '../../types';
import { listPDFs, sharePDF, deletePDF } from '../../utils/pdfGenerator';
import { getThemeColors, spacing, typography, borderRadius } from '../../theme';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import * as Haptics from 'expo-haptics';

export const PDFListScreen = () => {
    const colorScheme = useColorScheme() || 'light';
    const colors = getThemeColors(colorScheme);

    const navigation = useNavigation();
    const [pdfs, setPdfs] = useState<ScannedPDF[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadPDFs = async () => {
        setIsLoading(true);
        const allPDFs = await listPDFs();
        setPdfs(allPDFs);
        setIsLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            loadPDFs();
        }, [])
    );

    const handleShare = async (pdf: ScannedPDF) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        const success = await sharePDF(pdf.uri);
        if (!success) {
            Alert.alert('Error', 'Failed to share PDF');
        }
    };

    const handleDelete = (pdf: ScannedPDF) => {
        Alert.alert(
            'Delete PDF',
            `Are you sure you want to delete "${pdf.name}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        const success = await deletePDF(pdf.uri);
                        if (success) {
                            setPdfs(pdfs.filter((p) => p.id !== pdf.id));
                        } else {
                            Alert.alert('Error', 'Failed to delete PDF');
                        }
                    },
                },
            ]
        );
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const renderPDF = ({ item }: { item: ScannedPDF }) => (
        <Card style={styles.pdfCard}>
            <View style={styles.pdfContent}>
                <View style={[styles.pdfIcon, { backgroundColor: colors.primary + '20' }]}>
                    <Ionicons name="document-text" size={32} color={colors.primary} />
                </View>
                <View style={styles.pdfInfo}>
                    <Text style={[styles.pdfName, { color: colors.text }]} numberOfLines={1}>
                        {item.name}
                    </Text>
                    <Text style={[styles.pdfDate, { color: colors.textSecondary }]}>
                        {formatDate(item.createdAt)}
                    </Text>
                </View>
            </View>
            <View style={styles.pdfActions}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleShare(item)}
                >
                    <Ionicons name="share-outline" size={24} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDelete(item)}
                >
                    <Ionicons name="trash-outline" size={24} color={colors.error} />
                </TouchableOpacity>
            </View>
        </Card>
    );

    const handleMergePDFs = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        (navigation as any).navigate('PDFMerger');
    };

    if (isLoading) {
        return <LoadingSpinner fullScreen />;
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            {/* Merge button always visible at the top */}
            <View style={[styles.mergeBar, { borderBottomColor: colors.border }]}>
                <TouchableOpacity
                    style={[styles.mergeButton, { backgroundColor: colors.primary }]}
                    onPress={handleMergePDFs}
                    activeOpacity={0.8}
                >
                    <Ionicons name="git-merge-outline" size={18} color="#fff" />
                    <Text style={styles.mergeButtonText}>Merge PDFs</Text>
                </TouchableOpacity>
            </View>

            {pdfs.length === 0 ? (
                <EmptyState
                    icon="document-text-outline"
                    title="No PDFs Yet"
                    description="Scan documents to create your first PDF"
                />
            ) : (
                <FlatList
                    data={pdfs}
                    renderItem={renderPDF}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContainer}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    listContainer: {
        padding: spacing.md,
    },
    pdfCard: {
        marginBottom: spacing.md,
    },
    pdfContent: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    pdfIcon: {
        width: 56,
        height: 56,
        borderRadius: borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    pdfInfo: {
        flex: 1,
    },
    pdfName: {
        ...typography.h3,
        marginBottom: spacing.xs,
    },
    pdfDate: {
        ...typography.bodySmall,
    },
    pdfActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: spacing.md,
    },
    actionButton: {
        padding: spacing.sm,
    },
    mergeBar: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderBottomWidth: 1,
    },
    mergeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
    },
    mergeButtonText: {
        ...typography.button,
        color: '#fff',
    },
});
