// Animated loading spinner component

import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { useColorScheme } from 'react-native';
import { getThemeColors } from '../theme';

interface LoadingSpinnerProps {
    size?: 'small' | 'large';
    fullScreen?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
    size = 'large',
    fullScreen = false,
}) => {
    const colorScheme = useColorScheme() || 'light';
    const colors = getThemeColors(colorScheme);

    if (fullScreen) {
        return (
            <View style={[styles.fullScreen, { backgroundColor: colors.background }]}>
                <ActivityIndicator size={size} color={colors.primary} />
            </View>
        );
    }

    return <ActivityIndicator size={size} color={colors.primary} />;
};

const styles = StyleSheet.create({
    fullScreen: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
