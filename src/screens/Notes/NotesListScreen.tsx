// Notes List screen with search and categories

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    useColorScheme,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Note } from '../../types';
import { notesService } from '../../services/notesService';
import { getThemeColors, spacing, typography, borderRadius } from '../../theme';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import * as Haptics from 'expo-haptics';

export const NotesListScreen = () => {
    const colorScheme = useColorScheme() || 'light';
    const colors = getThemeColors(colorScheme);
    const navigation = useNavigation();

    const [notes, setNotes] = useState<Note[]>([]);
    const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [categories, setCategories] = useState<string[]>([]);

    const loadNotes = async () => {
        setIsLoading(true);
        const allNotes = await notesService.getAllNotes();
        const allCategories = await notesService.getAllCategories();
        setNotes(allNotes);
        setFilteredNotes(allNotes);
        setCategories(allCategories);
        setIsLoading(false);
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadNotes();
        setRefreshing(false);
    };

    useFocusEffect(
        useCallback(() => {
            loadNotes();
        }, [])
    );

    const handleSearch = (query: string) => {
        setSearchQuery(query);
        filterNotes(query, selectedCategory);
    };

    const handleCategoryFilter = (category: string | null) => {
        setSelectedCategory(category);
        filterNotes(searchQuery, category);
    };

    const filterNotes = async (query: string, category: string | null) => {
        let filtered = notes;

        // Filter by category
        if (category) {
            filtered = await notesService.getNotesByCategory(category);
        }

        // Filter by search query
        if (query.trim()) {
            const lowerQuery = query.toLowerCase();
            filtered = filtered.filter(
                (note) =>
                    note.title.toLowerCase().includes(lowerQuery) ||
                    note.content.toLowerCase().includes(lowerQuery)
            );
        }

        setFilteredNotes(filtered);
    };

    const handleNotePress = (note: Note) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        (navigation as any).navigate('NoteEditor', { note });
    };

    const handleCreateNote = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        (navigation as any).navigate('NoteEditor');
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const renderNote = ({ item }: { item: Note }) => (
        <Card onPress={() => handleNotePress(item)} style={styles.noteCard}>
            <View style={styles.noteHeader}>
                <Text style={[styles.noteTitle, { color: colors.text }]} numberOfLines={1}>
                    {item.title || 'Untitled Note'}
                </Text>
                {item.category && (
                    <View style={[styles.categoryBadge, { backgroundColor: colors.primary + '20' }]}>
                        <Text style={[styles.categoryBadgeText, { color: colors.primary }]}>
                            {item.category}
                        </Text>
                    </View>
                )}
            </View>
            <Text style={[styles.noteContent, { color: colors.textSecondary }]} numberOfLines={3}>
                {item.content || 'No content'}
            </Text>
            <Text style={[styles.noteDate, { color: colors.textSecondary }]}>
                {formatDate(item.updatedAt)}
            </Text>
        </Card>
    );

    if (isLoading) {
        return <LoadingSpinner fullScreen />;
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Notes</Text>
                <TouchableOpacity onPress={handleCreateNote}>
                    <Ionicons name="add-circle" size={32} color={colors.primary} />
                </TouchableOpacity>
            </View>

            {/* Search bar */}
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
                        placeholder="Search notes..."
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

            {/* Category filter */}
            {categories.length > 0 && (
                <View style={styles.categoryContainer}>
                    <TouchableOpacity
                        style={[
                            styles.categoryChip,
                            {
                                backgroundColor: !selectedCategory ? colors.primary : colors.surface,
                                borderColor: colors.border,
                            },
                        ]}
                        onPress={() => handleCategoryFilter(null)}
                    >
                        <Text
                            style={[
                                styles.categoryChipText,
                                { color: !selectedCategory ? '#ffffff' : colors.text },
                            ]}
                        >
                            All
                        </Text>
                    </TouchableOpacity>
                    {categories.map((category) => (
                        <TouchableOpacity
                            key={category}
                            style={[
                                styles.categoryChip,
                                {
                                    backgroundColor:
                                        selectedCategory === category ? colors.primary : colors.surface,
                                    borderColor: colors.border,
                                },
                            ]}
                            onPress={() => handleCategoryFilter(category)}
                        >
                            <Text
                                style={[
                                    styles.categoryChipText,
                                    { color: selectedCategory === category ? '#ffffff' : colors.text },
                                ]}
                            >
                                {category}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {/* Notes list */}
            {filteredNotes.length === 0 ? (
                <EmptyState
                    icon={searchQuery || selectedCategory ? 'search-outline' : 'document-text-outline'}
                    title={searchQuery || selectedCategory ? 'No Results' : 'No Notes Yet'}
                    description={
                        searchQuery || selectedCategory
                            ? 'Try a different search or filter'
                            : 'Create your first note to get started'
                    }
                    actionLabel={!searchQuery && !selectedCategory ? 'Create Note' : undefined}
                    onAction={!searchQuery && !selectedCategory ? handleCreateNote : undefined}
                />
            ) : (
                <FlatList
                    data={filteredNotes}
                    renderItem={renderNote}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContainer}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={colors.primary}
                        />
                    }
                />
            )}

            {/* Floating action button */}
            <TouchableOpacity
                style={[styles.fab, { backgroundColor: colors.primary }]}
                onPress={handleCreateNote}
            >
                <Ionicons name="add" size={32} color="#ffffff" />
            </TouchableOpacity>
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
    categoryContainer: {
        flexDirection: 'row',
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.md,
        gap: spacing.sm,
    },
    categoryChip: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        borderWidth: 1,
    },
    categoryChipText: {
        ...typography.bodySmall,
        fontWeight: '600',
    },
    listContainer: {
        padding: spacing.md,
    },
    noteCard: {
        marginBottom: spacing.md,
    },
    noteHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: spacing.sm,
    },
    noteTitle: {
        ...typography.h3,
        flex: 1,
    },
    categoryBadge: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
        marginLeft: spacing.sm,
    },
    categoryBadgeText: {
        ...typography.caption,
        fontWeight: '600',
    },
    noteContent: {
        ...typography.body,
        marginBottom: spacing.sm,
    },
    noteDate: {
        ...typography.caption,
    },
    fab: {
        position: 'absolute',
        right: spacing.md,
        bottom: spacing.md,
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
});
