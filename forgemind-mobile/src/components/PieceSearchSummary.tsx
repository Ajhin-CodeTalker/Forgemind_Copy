import React, { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { Button } from './buttons/Button';
import { useTheme } from '../contexts/ThemeContext';
import { openPieceSearch, presentPiece } from '../utils/pieceSearch';
import type { ReviewedComponent } from '../types/referenceExtraction';
import type { CostumePiece } from '../utils/costumeAnalysis';

export function PieceSearchSummary({ piece, characterName = '' }: { piece: ReviewedComponent | CostumePiece; characterName?: string }) {
  const { themeColors: c } = useTheme();
  const [error, setError] = useState('');
  const [opening, setOpening] = useState(false);
  const summary = presentPiece(piece);
  return <View testID="piece-search-summary" style={{ gap: 8, minWidth: 0 }}>
    <Text style={{ color: c.textSecondary }}>Type: {summary.type}</Text>
    <Text style={{ color: c.textSecondary }}>Colors: {summary.colors.length ? summary.colors.join(', ') : 'Add colors in the piece review'}</Text>
    <Text style={{ color: c.textSecondary }}>What to look for: {summary.lookFor}</Text>
    <Button sentenceCase title="Search online" variant="secondary" disabled={opening} onPress={() => {
      setError(''); setOpening(true);
      void openPieceSearch(summary.name, characterName, url => Linking.openURL(url))
        .catch(() => setError('Could not open your browser. Please try again.')).finally(() => setOpening(false));
    }} />
    {error ? <Text accessibilityRole="alert" style={{ color: c.error }}>{error}</Text> : null}
  </View>;
}
