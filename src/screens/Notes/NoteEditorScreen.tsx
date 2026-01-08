// Note Editor screen for creating and editing notes

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Alert,
    ScrollView,
    useColorScheme,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Note } from '../../types';
import { notesService } from '../../services/notesService';
import { getThemeColors, spacing, typography, borderRadius } from '../../theme';
import * as Haptics from 'expo-haptics';

export const NoteEditorScreen = () => {
    const colorScheme = useColorScheme() || 'light';
    const colors = getThemeColors(colorScheme);
    const route = useRoute();
    const navigation = useNavigation();

    const existingNote = (route.params as { note?: Note })?.note;

    const [title, setTitle] = useState(existingNote?.title || '');
    const [content, setContent] = useState(existingNote?.content || '');
    const [category, setCategory] = useState(existingNote?.category || '');
    const [isSaving, setIsSaving] = useState(false);
    const [showCategoryInput, setShowCategoryInput] = useState(false);

    // Auto-save on changes
    useEffect(() => {
        const timer = setTimeout(() => {
            handleAutoSave();
        }, 1000);

        return () => clearTimeout(timer);
    }, [title, content, category]);

    const handleAutoSave = async () => {
        if (!title.trim() && !content.trim()) return;

        try {
            if (existingNote) {
                await notesService.updateNote(existingNote.id, {
                    title,
                    content,
                    category: category || undefined,
                });
            }
        } catch (error) {
            console.error('Auto-save error:', error);
        }
    };

    const handleSave = async () => {
        if (!title.trim() && !content.trim()) {
            Alert.alert('Empty Note', 'Please add a title or content before saving');
            return;
        }

        setIsSaving(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        try {
            if (existingNote) {
                await notesService.updateNote(existingNote.id, {
                    title,
                    content,
                    category: category || undefined,
                });
            } else {
                await notesService.createNote({
                    title,
                    content,
                    category: category || undefined,
                });
            }

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            navigation.goBack();
        } catch (error) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert('Error', 'Failed to save note');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = () => {
        if (!existingNote) return;

        Alert.alert(
            'Delete Note',
            'Are you sure you want to delete this note?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                        const success = await notesService.deleteNote(existingNote.id);
                        if (success) {
                            navigation.goBack();
                        }
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <View style={styles.headerActions}>
                        {existingNote && (
                            <TouchableOpacity onPress={handleDelete} style={styles.headerButton}>
                                <Ionicons name="trash-outline" size={24} color={colors.error} />
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity onPress={handleSave} style={styles.headerButton}>
                            <Ionicons name="checkmark" size={28} color={colors.primary} />
                        </TouchableOpacity>
                    </View>
                </View>

                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.contentContainer}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Title input */}
                    <TextInput
                        style={[styles.titleInput, { color: colors.text }]}
                        placeholder="Note title..."
                        placeholderTextColor={colors.textSecondary}
                        value={title}
                        onChangeText={setTitle}
                        multiline
                    />

                    {/* Category */}
                    <View style={styles.categoryRow}>
                        {category && !showCategoryInput ? (
                            <TouchableOpacity
                                style={[styles.categoryBadge, { backgroundColor: colors.primary + '20' }]}
                                onPress={() => setShowCategoryInput(true)}
                            >
                                <Ionicons name="pricetag" size={16} color={colors.primary} />
                                <Text style={[styles.categoryText, { color: colors.primary }]}>
                                    {category}
                                </Text>
                                <TouchableOpacity onPress={() => setCategory('')}>
                                    <Ionicons name="close-circle" size={16} color={colors.primary} />
                                </TouchableOpacity>
                            </TouchableOpacity>
                        ) : showCategoryInput ? (
                            <View style={[styles.categoryInput, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                <Ionicons name="pricetag" size={16} color={colors.textSecondary} />
                                <TextInput
                                    style={[styles.categoryTextInput, { color: colors.text }]}
                                    placeholder="Add category..."
                                    placeholderTextColor={colors.textSecondary}
                                    value={category}
                                    onChangeText={setCategory}
                                    onBlur={() => setShowCategoryInput(false)}
                                    autoFocus
                                />
                            </View>
                        ) : (
                            <TouchableOpacity
                                style={styles.addCategoryButton}
                                onPress={() => setShowCategoryInput(true)}
                            >
                                <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
                                <Text style={[styles.addCategoryText, { color: colors.primary }]}>
                                    Add Category
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Content input */}
                    <TextInput
                        style={[styles.contentInput, { color: colors.text }]}
                        placeholder="Start writing..."
                        placeholderTextColor={colors.textSecondary}
                        value={content}
                        onChangeText={setContent}
                        multiline
                        textAlignVertical="top"
                    />

                    {/* Metadata */}
                    {existingNote && (
                        <View style={styles.metadata}>
                            <Text style={[styles.metadataText, { color: colors.textSecondary }]}>
                                Created: {new Date(existingNote.createdAt).toLocaleString()}
                            </Text>
                            <Text style={[styles.metadataText, { color: colors.textSecondary }]}>
                                Modified: {new Date(existingNote.updatedAt).toLocaleString()}
                            </Text>
                        </View>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    flex: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.md,
    },
    headerActions: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    headerButton: {
        padding: spacing.xs,
    },
    content: {
        flex: 1,
    },
    contentContainer: {
        padding: spacing.md,
    },
    titleInput: {
        ...typography.h2,
        marginBottom: spacing.md,
        minHeight: 40,
    },
    categoryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    categoryBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        gap: spacing.xs,
    },
    categoryText: {
        ...typography.bodySmall,
        fontWeight: '600',
    },
    categoryInput: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        borderWidth: 1,
        gap: spacing.xs,
        flex: 1,
    },
    categoryTextInput: {
        ...typography.bodySmall,
        flex: 1,
    },
    addCategoryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    addCategoryText: {
        ...typography.bodySmall,
        fontWeight: '600',
    },
    contentInput: {
        ...typography.body,
        minHeight: 300,
        lineHeight: 24,
    },
    metadata: {
        marginTop: spacing.xl,
        paddingTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.1)',
    },
    metadataText: {
        ...typography.caption,
        marginBottom: spacing.xs,
    },
});
