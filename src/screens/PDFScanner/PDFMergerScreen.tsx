// PDF Merger screen – pick multiple PDFs, reorder pages, merge into one file

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator,
    useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { getThemeColors, spacing, typography, borderRadius, shadows } from '../../theme';
import { mergePDFs, getPDFPageCount } from '../../utils/pdfGenerator';

interface PDFEntry {
    id: string;
    name: string;
    uri: string;
    pageCount: number;
}

export const PDFMergerScreen = () => {
    const colorScheme = useColorScheme() || 'light';
    const colors = getThemeColors(colorScheme);
    const navigation = useNavigation();

    const [pdfEntries, setPdfEntries] = useState<PDFEntry[]>([]);
    const [outputName, setOutputName] = useState('Merged PDF');
    const [isMerging, setIsMerging] = useState(false);
    const [isAdding, setIsAdding] = useState(false);

    const handleAddPDFs = async () => {
        setIsAdding(true);
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: 'application/pdf',
                multiple: true,
                copyToCacheDirectory: true,
            });

            if (!result.canceled && result.assets.length > 0) {
                const newEntries: PDFEntry[] = [];
                for (const asset of result.assets) {
                    const pageCount = await getPDFPageCount(asset.uri);
                    newEntries.push({
                        id: `${asset.uri}_${Date.now()}_${Math.random()}`,
                        name: asset.name.replace(/\.pdf$/i, ''),
                        uri: asset.uri,
                        pageCount,
                    });
                }
                setPdfEntries((prev) => [...prev, ...newEntries]);
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
        } catch {
            Alert.alert('Error', 'Failed to pick PDF files. Please try again.');
        } finally {
            setIsAdding(false);
        }
    };

    const handleRemove = (id: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setPdfEntries((prev) => prev.filter((e) => e.id !== id));
    };

    const handleMoveUp = (index: number) => {
        if (index === 0) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setPdfEntries((prev) => {
            const updated = [...prev];
            [updated[index - 1], updated[index]] = [updated[index], updated[index - 1]];
            return updated;
        });
    };

    const handleMoveDown = (index: number) => {
        if (index === pdfEntries.length - 1) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setPdfEntries((prev) => {
            const updated = [...prev];
            [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];
            return updated;
        });
    };

    // Returns "Page N" or "Pages N–M" showing where this PDF lands in the merged output
    const getPageRange = (index: number): string => {
        let startPage = 1;
        for (let i = 0; i < index; i++) {
            startPage += pdfEntries[i].pageCount;
        }
        const endPage = startPage + pdfEntries[index].pageCount - 1;
        return startPage === endPage
            ? `Page ${startPage}`
            : `Pages ${startPage}–${endPage}`;
    };

    const handleMerge = async () => {
        if (pdfEntries.length < 2) {
            Alert.alert('Add More PDFs', 'Please add at least 2 PDFs to merge.');
            return;
        }
        const trimmedName = outputName.trim();
        if (!trimmedName) {
            Alert.alert('Name Required', 'Please enter a name for the merged PDF.');
            return;
        }

        setIsMerging(true);
        try {
            const uris = pdfEntries.map((e) => e.uri);
            const sanitizedName = trimmedName.replace(/[^a-zA-Z0-9_\- ]/g, '');
            const result = await mergePDFs(uris, sanitizedName);

            if (result.success) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                Alert.alert(
                    'PDF Created',
                    `"${sanitizedName}.pdf" has been saved successfully.`,
                    [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
            } else {
                Alert.alert('Error', 'Failed to merge PDFs. Please try again.');
            }
        } finally {
            setIsMerging(false);
        }
    };

    const totalPages = pdfEntries.reduce((sum, e) => sum + e.pageCount, 0);
    const canMerge = pdfEntries.length >= 2 && !isMerging;

    return (
        <SafeAreaView
            style={[styles.container, { backgroundColor: colors.background }]}
            edges={['top']}
        >
            {/* Header */}
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Merge PDFs</Text>
                <View style={styles.backButton} />
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* Add button */}
                <TouchableOpacity
                    style={[styles.addButton, { backgroundColor: colors.primary }]}
                    onPress={handleAddPDFs}
                    disabled={isAdding || isMerging}
                    activeOpacity={0.8}
                >
                    {isAdding ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <Ionicons name="add-circle-outline" size={22} color="#fff" />
                    )}
                    <Text style={styles.addButtonText}>
                        {isAdding ? 'Loading PDF info...' : 'Add PDF Files'}
                    </Text>
                </TouchableOpacity>

                {/* Summary badge */}
                {pdfEntries.length > 0 && (
                    <View
                        style={[styles.summaryRow, { backgroundColor: colors.primary + '18' }]}
                    >
                        <Ionicons name="layers-outline" size={16} color={colors.primary} />
                        <Text style={[styles.summaryText, { color: colors.primary }]}>
                            {pdfEntries.length} PDF{pdfEntries.length !== 1 ? 's' : ''} ·{' '}
                            {totalPages} total page{totalPages !== 1 ? 's' : ''}
                        </Text>
                    </View>
                )}

                {/* Empty state */}
                {pdfEntries.length === 0 && (
                    <View style={styles.emptyState}>
                        <Ionicons
                            name="git-merge-outline"
                            size={72}
                            color={colors.textSecondary}
                        />
                        <Text style={[styles.emptyTitle, { color: colors.text }]}>
                            No PDFs added
                        </Text>
                        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                            Add 2 or more PDF files. Use the arrows to set the page order in the
                            merged document.
                        </Text>
                    </View>
                )}

                {/* PDF list */}
                {pdfEntries.map((entry, index) => (
                    <View
                        key={entry.id}
                        style={[
                            styles.pdfCard,
                            {
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                            },
                        ]}
                    >
                        {/* Page-range label */}
                        <View
                            style={[
                                styles.pageRangeBadge,
                                { backgroundColor: colors.primary + '18' },
                            ]}
                        >
                            <Text style={[styles.pageRangeText, { color: colors.primary }]}>
                                {getPageRange(index)}
                            </Text>
                        </View>

                        <View style={styles.pdfRow}>
                            {/* Icon + info */}
                            <View
                                style={[
                                    styles.pdfIcon,
                                    { backgroundColor: colors.primary + '18' },
                                ]}
                            >
                                <Ionicons
                                    name="document-text"
                                    size={26}
                                    color={colors.primary}
                                />
                            </View>
                            <View style={styles.pdfInfo}>
                                <Text
                                    style={[styles.pdfName, { color: colors.text }]}
                                    numberOfLines={1}
                                >
                                    {entry.name}
                                </Text>
                                <Text
                                    style={[styles.pdfPageCount, { color: colors.textSecondary }]}
                                >
                                    {entry.pageCount} page{entry.pageCount !== 1 ? 's' : ''}
                                </Text>
                            </View>

                            {/* Controls */}
                            <View style={styles.controls}>
                                <TouchableOpacity
                                    style={[
                                        styles.controlBtn,
                                        index === 0 && styles.controlBtnDisabled,
                                    ]}
                                    onPress={() => handleMoveUp(index)}
                                    disabled={index === 0}
                                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                                >
                                    <Ionicons
                                        name="chevron-up"
                                        size={20}
                                        color={index === 0 ? colors.border : colors.primary}
                                    />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[
                                        styles.controlBtn,
                                        index === pdfEntries.length - 1 &&
                                            styles.controlBtnDisabled,
                                    ]}
                                    onPress={() => handleMoveDown(index)}
                                    disabled={index === pdfEntries.length - 1}
                                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                                >
                                    <Ionicons
                                        name="chevron-down"
                                        size={20}
                                        color={
                                            index === pdfEntries.length - 1
                                                ? colors.border
                                                : colors.primary
                                        }
                                    />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.controlBtn}
                                    onPress={() => handleRemove(entry.id)}
                                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                                >
                                    <Ionicons
                                        name="trash-outline"
                                        size={20}
                                        color={colors.error}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                ))}

                {/* Output name + merge button */}
                {pdfEntries.length >= 1 && (
                    <View style={styles.mergeSection}>
                        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                            Output file name
                        </Text>
                        <View
                            style={[
                                styles.inputRow,
                                {
                                    borderColor: colors.border,
                                    backgroundColor: colors.surface,
                                },
                            ]}
                        >
                            <Ionicons
                                name="create-outline"
                                size={18}
                                color={colors.textSecondary}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={[styles.textInput, { color: colors.text }]}
                                value={outputName}
                                onChangeText={setOutputName}
                                placeholder="Merged PDF"
                                placeholderTextColor={colors.textSecondary}
                                returnKeyType="done"
                                maxLength={80}
                            />
                        </View>

                        <TouchableOpacity
                            style={[
                                styles.mergeButton,
                                {
                                    backgroundColor: canMerge ? colors.primary : colors.border,
                                },
                            ]}
                            onPress={handleMerge}
                            disabled={!canMerge}
                            activeOpacity={0.8}
                        >
                            {isMerging ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <Ionicons name="git-merge-outline" size={20} color="#fff" />
                            )}
                            <Text style={styles.mergeButtonText}>
                                {isMerging
                                    ? 'Merging…'
                                    : pdfEntries.length < 2
                                    ? 'Add at least 2 PDFs'
                                    : `Merge ${pdfEntries.length} PDFs → ${totalPages} pages`}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>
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
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
    },
    backButton: {
        width: 40,
        alignItems: 'flex-start',
    },
    headerTitle: {
        ...typography.h3,
    },
    scrollContent: {
        padding: spacing.md,
        paddingBottom: spacing.xxl,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.md,
    },
    addButtonText: {
        ...typography.button,
        color: '#fff',
    },
    summaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
        marginBottom: spacing.md,
    },
    summaryText: {
        ...typography.bodySmall,
        fontWeight: '600',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: spacing.xxl,
        gap: spacing.md,
    },
    emptyTitle: {
        ...typography.h3,
    },
    emptySubtitle: {
        ...typography.bodySmall,
        textAlign: 'center',
        paddingHorizontal: spacing.lg,
    },
    pdfCard: {
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        marginBottom: spacing.md,
        overflow: 'hidden',
        ...shadows.small,
    },
    pageRangeBadge: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
    },
    pageRangeText: {
        ...typography.caption,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    pdfRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        gap: spacing.md,
    },
    pdfIcon: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pdfInfo: {
        flex: 1,
        gap: spacing.xs / 2,
    },
    pdfName: {
        ...typography.body,
        fontWeight: '600',
    },
    pdfPageCount: {
        ...typography.caption,
    },
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    controlBtn: {
        width: 34,
        height: 34,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: borderRadius.sm,
    },
    controlBtnDisabled: {
        opacity: 0.3,
    },
    mergeSection: {
        marginTop: spacing.md,
        gap: spacing.md,
    },
    fieldLabel: {
        ...typography.bodySmall,
        fontWeight: '600',
        marginBottom: -spacing.xs,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
    },
    inputIcon: {
        marginRight: spacing.sm,
    },
    textInput: {
        flex: 1,
        ...typography.body,
        paddingVertical: 2,
    },
    mergeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.lg,
    },
    mergeButtonText: {
        ...typography.button,
        color: '#fff',
    },
});
