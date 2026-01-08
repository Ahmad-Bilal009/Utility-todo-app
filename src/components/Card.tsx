// Card component with glassmorphism effect and animations

import React from 'react';
import { View, StyleSheet, Pressable, ViewStyle } from 'react-native';
import { useColorScheme } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { getThemeColors, spacing, borderRadius, shadows } from '../theme';

interface CardProps {
    children: React.ReactNode;
    onPress?: () => void;
    style?: ViewStyle;
    pressable?: boolean;
}

export const Card: React.FC<CardProps> = ({
    children,
    onPress,
    style,
    pressable = true,
}) => {
    const colorScheme = useColorScheme() || 'light';
    const colors = getThemeColors(colorScheme);
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const handlePressIn = () => {
        if (pressable && onPress) {
            scale.value = withSpring(0.97);
        }
    };

    const handlePressOut = () => {
        if (pressable && onPress) {
            scale.value = withSpring(1);
        }
    };

    const cardStyle: ViewStyle = {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        ...shadows.medium,
        borderWidth: 1,
        borderColor: colors.border,
    };

    const content = <View style={[cardStyle, style]}>{children}</View>;

    if (onPress) {
        return (
            <Pressable
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
            >
                <Animated.View style={animatedStyle}>{content}</Animated.View>
            </Pressable>
        );
    }

    return content;
};
