import React from 'react';
import { View, StyleSheet, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  starSize?: number;
  starColor?: string;
  emptyColor?: string;
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
  style?: StyleProp<ViewStyle>;
}

export default function StarRating({
  rating,
  maxStars = 5,
  starSize = 18,
  starColor = '#F59E0B', // Amber color
  emptyColor = '#D1D5DB', // Muted gray
  interactive = false,
  onRatingChange,
  style,
}: StarRatingProps) {
  const stars = [];

  for (let i = 1; i <= maxStars; i++) {
    let iconName: keyof typeof Ionicons.glyphMap = 'star-outline';
    let iconColor = emptyColor;

    if (interactive) {
      if (i <= rating) {
        iconName = 'star';
        iconColor = starColor;
      }
    } else {
      if (rating >= i) {
        iconName = 'star';
        iconColor = starColor;
      } else if (rating >= i - 0.5) {
        iconName = 'star-half';
        iconColor = starColor;
      }
    }

    const starElement = (
      <Ionicons
        key={i}
        name={iconName}
        size={starSize}
        color={iconColor}
        style={styles.starIcon}
      />
    );

    if (interactive && onRatingChange) {
      stars.push(
        <TouchableOpacity
          key={i}
          activeOpacity={0.7}
          onPress={() => onRatingChange(i)}
          hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
        >
          {starElement}
        </TouchableOpacity>
      );
    } else {
      stars.push(starElement);
    }
  }

  return <View style={[styles.container, style]}>{stars}</View>;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    marginRight: 2,
  },
});
