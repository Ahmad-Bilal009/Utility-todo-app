// QR History screen showing all scanned QR codes

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    Alert,
    useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { QRScanResult } from '../../types';
import { storage } from '../../utils/storage';
import { handleQRAction, formatQRData } from '../../utils/qrHandler';
import { getThemeColors, spacing, typography, borderRadius } from '../../theme';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import * as Haptics from 'expo-haptics';

export const QRHistoryScreen = () => {
    const colorScheme = useColorScheme() || 'light';
    const colors = getThemeColors(colorScheme);

    const [history, setHistory] = useState<QRScanResult[]>([]);
    const [filteredHistory, setFilteredHistory] = useState<QRScanResult[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const loadHistory = async () => {
        setIsLoading(true);
        const savedHistory = await storage.get<QRScanResult[]>(storage.KEYS.QR_HISTORY) || [];
        setHistory(savedHistory);
        setFilteredHistory(savedHistory);
        setIsLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            loadHistory();
        }, [])
    );

    const handleSearch = (query: string) => {
        setSearchQuery(query);
        if (!query.trim()) {
            setFilteredHistory(history);
            return;
        }

        const filtered = history.filter(
            (item) =>
                item.data.toLowerCase().includes(query.toLowerCase()) ||
                item.category.toLowerCase().includes(query.toLowerCase())
        );
        setFilteredHistory(filtered);
    };

    const handleItemPress = async (item: QRScanResult) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        Alert.alert(
            `${item.category.toUpperCase()} Code`,
            formatQRData(item),
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Take Action',
                    onPress: async () => {
                        await handleQRAction(item);
                    },
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => handleDelete(item),
                },
            ]
        );
    };

    const handleDelete = async (item: QRScanResult) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        const newHistory = history.filter((h) => h.id !== item.id);
        setHistory(newHistory);
        setFilteredHistory(newHistory.filter((h) =>
            searchQuery ?
                (h.data.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    h.category.toLowerCase().includes(searchQuery.toLowerCase()))
                : true
        ));
        await storage.set(storage.KEYS.QR_HISTORY, newHistory);
    };

    const clearAll = () => {
        Alert.alert(
            'Clear History',
            'Are you sure you want to clear all scan history?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: async () => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                        setHistory([]);
                        setFilteredHistory([]);
                        await storage.set(storage.KEYS.QR_HISTORY, []);
                    },
                },
            ]
        );
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
        });
    };

    const getCategoryIcon = (category: QRScanResult['category']) => {
        switch (category) {
            case 'url':
                return 'link';
            case 'email':
                return 'mail';
            case 'phone':
                return 'call';
            case 'wifi':
                return 'wifi';
            case 'contact':
                return 'person';
            default:
                return 'document-text';
        }
    };

    const renderItem = ({ item }: { item: QRScanResult }) => (
        <Card onPress={() => handleItemPress(item)} style={styles.historyCard}>
            <View style={styles.cardContent}>
                <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
                    <Ionicons
                        name={getCategoryIcon(item.category) as any}
                        size={24}
                        color={colors.primary}
                    />
                </View>
                <View style={styles.textContent}>
                    <Text style={[styles.categoryText, { color: colors.text }]}>
                        {item.category.toUpperCase()}
                    </Text>
                    <Text style={[styles.dataText, { color: colors.textSecondary }]} numberOfLines={2}>
                        {formatQRData(item)}
                    </Text>
                    <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                        {formatDate(item.scannedAt)}
                    </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </View>
        </Card>
    );

    if (isLoading) {
        return <LoadingSpinner fullScreen />;
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Scan History</Text>
                {history.length > 0 && (
                    <TouchableOpacity onPress={clearAll}>
                        <Text style={[styles.clearButton, { color: colors.error }]}>Clear All</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Search bar */}
            {history.length > 0 && (
                <View style={styles.searchContainer}>
                    <View
                        style={[
                            styles.searchBar,
                            {
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                            },
                        ]}
                    >
                        <Ionicons name="search" size={20} color={colors.textSecondary} />
                        <TextInput
                            style={[styles.searchInput, { color: colors.text }]}
                            placeholder="Search scans..."
                            placeholderTextColor={colors.textSecondary}
                            value={searchQuery}
                            onChangeText={handleSearch}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => handleSearch('')}>
                                <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            )}

            {/* List */}
            {filteredHistory.length === 0 ? (
                <EmptyState
                    icon={searchQuery ? 'search-outline' : 'qr-code-outline'}
                    title={searchQuery ? 'No Results' : 'No Scans Yet'}
                    description={
                        searchQuery
                            ? 'Try a different search term'
                            : 'Scan your first QR code to see it here'
                    }
                />
            ) : (
                <FlatList
                    data={filteredHistory}
                    renderItem={renderItem}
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.md,
    },
    headerTitle: {
        ...typography.h2,
    },
    clearButton: {
        ...typography.body,
        fontWeight: '600',
    },
    searchContainer: {
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.md,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        gap: spacing.sm,
    },
    searchInput: {
        flex: 1,
        ...typography.body,
    },
    listContainer: {
        padding: spacing.md,
    },
    historyCard: {
        marginBottom: spacing.md,
    },
    cardContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    textContent: {
        flex: 1,
    },
    categoryText: {
        ...typography.bodySmall,
        fontWeight: '600',
        marginBottom: spacing.xs,
    },
    dataText: {
        ...typography.body,
        marginBottom: spacing.xs,
    },
    dateText: {
        ...typography.caption,
    },
});
