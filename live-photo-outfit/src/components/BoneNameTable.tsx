/**
 * BoneNameTable
 *
 * Displays a table of pose-relevant bones (left arm, right arm, head)
 * found in each body type's contract JSON. Shows "yes" or "no" for
 * whether each joint was found. Renders an on-screen error line if
 * a joint is not found, displayed via the onTestError callback.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type BoneEntry = {
  body: 'female' | 'male';
  joint: 'left arm' | 'right arm' | 'head';
  found: boolean;
};

interface BoneNameTableProps {
  bones: BoneEntry[];
  onTestError?: (message: string) => void;
}

const BoneNameTable: React.FC<BoneNameTableProps> = ({ bones, onTestError }) => {
  // Collect errors for any missing joints
  const missing = bones.filter(b => !b.found);

  // Report errors for missing joints
  React.useEffect(() => {
    if (missing.length > 0 && onTestError) {
      const jointNames = missing.map(m => m.joint).join(', ');
      const bodyNames = missing.map(m => m.body).join('/');
      onTestError(`Missing pose joints: ${jointNames} in ${bodyNames} body`);
    }
  }, [missing, onTestError]);

  return (
    <View style={styles.tableContainer}>
      <Text style={styles.tableTitle}>Pose Bone Names</Text>
      <View style={styles.table}>
        <View style={styles.rowHeader}>
          <Text style={styles.cell}><Text>Body</Text></Text>
          <Text style={styles.cell}><Text>Joint</Text></Text>
          <Text style={styles.cell}><Text>Found</Text></Text>
        </View>
        {bones.map((entry, idx) => (
          <View key={idx} style={styles.row}>
            <Text style={styles.cell}>{entry.body}</Text>
            <Text style={styles.cell}>{entry.joint}</Text>
            <Text style={entry.found ? styles.cellFound : styles.cellMissing}>{entry.found ? 'yes' : 'no'}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tableContainer: {
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    marginBottom: 16,
  },
  tableTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  table: {
    width: '100%',
  },
  rowHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#d0d0d0',
    paddingBottom: 4,
    marginBottom: 4,
  },
  cell: {
    flex: 1,
    padding: 4,
    fontSize: 12,
    color: '#555',
  },
  cellFound: {
    color: '#27ae60',
  },
  cellMissing: {
    color: '#e74c3c',
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
    padding: 4,
  },
});

export default BoneNameTable;