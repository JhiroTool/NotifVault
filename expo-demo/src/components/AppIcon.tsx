import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

const TINTS = [
  '#2E6B62',
  '#5B6EA8',
  '#8A5A7A',
  '#A2703C',
  '#4E7A55',
  '#7A6A4F',
  '#566B7A',
  '#9A5B4B',
];

function tintFor(packageName: string): string {
  let hash = 0;
  for (let i = 0; i < packageName.length; i++) {
    hash = (hash * 31 + packageName.charCodeAt(i)) >>> 0;
  }
  return TINTS[hash % TINTS.length];
}

type Props = {
  packageName: string;
  appLabel: string;
  iconUri?: string;
  size?: number;
};

/** Real app icon when available, otherwise a calm coloured circle with the first letter. */
export function AppIcon({
  packageName,
  appLabel,
  iconUri,
  size = 40,
}: Props) {
  const radius = size * 0.3;

  if (iconUri) {
    return (
      <Image
        source={{ uri: iconUri }}
        style={{ width: size, height: size, borderRadius: radius }}
      />
    );
  }

  const letter = (appLabel.trim().charAt(0) || '?').toUpperCase();
  return (
    <View
      style={[
        styles.fallback,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: tintFor(packageName),
        },
      ]}>
      <Text style={[styles.letter, { fontSize: size * 0.42 }]}>{letter}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
