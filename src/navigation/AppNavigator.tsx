// Main navigation structure with bottom tabs and stack navigators

import React from 'react';
import { useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { getThemeColors } from '../theme';

// PDF Scanner screens
import { PDFScannerScreen } from '../screens/PDFScanner/PDFScannerScreen';
import { PDFPreviewScreen } from '../screens/PDFScanner/PDFPreviewScreen';
import { PDFListScreen } from '../screens/PDFScanner/PDFListScreen';
import { PDFMergerScreen } from '../screens/PDFScanner/PDFMergerScreen';

// QR Scanner screens
import { QRScannerScreen } from '../screens/QRScanner/QRScannerScreen';
import { QRHistoryScreen } from '../screens/QRScanner/QRHistoryScreen';

// Notes screens
import { NotesListScreen } from '../screens/Notes/NotesListScreen';
import { NoteEditorScreen } from '../screens/Notes/NoteEditorScreen';

const Tab = createBottomTabNavigator();
const PDFStack = createNativeStackNavigator();
const QRStack = createNativeStackNavigator();
const NotesStack = createNativeStackNavigator();

// PDF Scanner Stack
const PDFScannerStack = () => {
    return (
        <PDFStack.Navigator screenOptions={{ headerShown: false }}>
            <PDFStack.Screen name="PDFCamera" component={PDFScannerScreen} />
            <PDFStack.Screen name="PDFPreview" component={PDFPreviewScreen} />
            <PDFStack.Screen name="PDFList" component={PDFListScreen} />
            <PDFStack.Screen name="PDFMerger" component={PDFMergerScreen} />
        </PDFStack.Navigator>
    );
};

// QR Scanner Stack
const QRScannerStack = () => {
    return (
        <QRStack.Navigator screenOptions={{ headerShown: false }}>
            <QRStack.Screen name="QRCamera" component={QRScannerScreen} />
            <QRStack.Screen name="QRHistory" component={QRHistoryScreen} />
        </QRStack.Navigator>
    );
};

// Notes Stack
const NotesStackNavigator = () => {
    return (
        <NotesStack.Navigator screenOptions={{ headerShown: false }}>
            <NotesStack.Screen name="NotesList" component={NotesListScreen} />
            <NotesStack.Screen name="NoteEditor" component={NoteEditorScreen} />
        </NotesStack.Navigator>
    );
};

// Main App Navigator
export const AppNavigator = () => {
    const colorScheme = useColorScheme() || 'light';
    const colors = getThemeColors(colorScheme);

    return (
        <NavigationContainer>
            <Tab.Navigator
                screenOptions={({ route }) => ({
                    headerShown: false,
                    tabBarIcon: ({ focused, color, size }) => {
                        let iconName: keyof typeof Ionicons.glyphMap;

                        if (route.name === 'PDFScanner') {
                            iconName = focused ? 'camera' : 'camera-outline';
                        } else if (route.name === 'QRScanner') {
                            iconName = focused ? 'qr-code' : 'qr-code-outline';
                        } else if (route.name === 'Notes') {
                            iconName = focused ? 'document-text' : 'document-text-outline';
                        } else {
                            iconName = 'help-outline';
                        }

                        return <Ionicons name={iconName} size={size} color={color} />;
                    },
                    tabBarActiveTintColor: colors.primary,
                    tabBarInactiveTintColor: colors.textSecondary,
                    tabBarStyle: {
                        backgroundColor: colors.surface,
                        borderTopColor: colors.border,
                        paddingBottom: 8,
                        paddingTop: 8,
                        height: 70,
                    },
                    tabBarLabelStyle: {
                        fontSize: 12,
                        fontWeight: '600',
                    },
                })}
            >
                <Tab.Screen
                    name="PDFScanner"
                    component={PDFScannerStack}
                    options={{ tabBarLabel: 'PDF Scanner' }}
                />
                <Tab.Screen
                    name="QRScanner"
                    component={QRScannerStack}
                    options={{ tabBarLabel: 'QR Scanner' }}
                />
                <Tab.Screen
                    name="Notes"
                    component={NotesStackNavigator}
                    options={{ tabBarLabel: 'Notes' }}
                />
            </Tab.Navigator>
        </NavigationContainer>
    );
};
