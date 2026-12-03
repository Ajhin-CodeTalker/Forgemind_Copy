/**
 * PosePanel
 * Shared pose control panel usable on both Female (V3) and Male (V9) bodies.
 * Bone names are identical between V3/V9 skeletons, so we use shared names.
 */

import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

type Arm = 'left' | 'right';
type PoseAction = 'raise' | 'lower' | 'turn' | 'reset';
type ArmPoseState = Partial<Record<Arm, boolean>>;
type PoseState = { arm: ArmPoseState; head?: boolean };

interface PosePanelProps {
  pose: PoseState;
  onPoseChange: (action: PoseAction, arm?: Arm) => void;
  bodyType: 'female' | 'male';
}

const PosePanel: React.FC<PosePanelProps> = ({ pose, onPoseChange, bodyType }) => {
  const armLabels: Record<Arm, string> = { left: 'Left', right: 'Right' };
  const armIcons: Record<Arm, string> = { left: 'arrow-left', right: 'arrow-right' };

  const handleRaise = (arm: Arm) => {
    onPoseChange('raise', arm);
  };
  const handleLower = (arm: Arm) => {
    onPoseChange('lower', arm);
  };
  const handleTurn = () => {
    onPoseChange('turn');
  };
  const handleReset = () => {
    onPoseChange('reset');
  };

  return (
    <View style={styles.posePanel}>
      <Text style={styles.poseTitle}>Pose</Text>
      <View style={styles.poseRow}>
        <TouchableOpacity style={styles.poseBtn} onPress={() => handleRaise('left')}>
          <Text style={styles.poseBtnText}>L Arm Up</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.poseBtn} onPress={() => handleLower('left')}>
          <Text style={styles.poseBtnText}>L Arm Down</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.poseRow}>
        <TouchableOpacity style={styles.poseBtn} onPress={() => handleRaise('right')}>
          <Text style={styles.poseBtnText}>R Arm Up</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.poseBtn} onPress={() => handleLower('right')}>
          <Text style={styles.poseBtnText}>R Arm Down</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.poseRow}>
        <TouchableOpacity style={styles.poseBtn} onPress={handleTurn}>
          <Text style={styles.poseBtnText}>Turn Head</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.poseBtn} onPress={handleReset}>
          <Text style={styles.poseBtnText}>Reset</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.poseNote}>
        {bodyType === 'female' ? 'Female (V3)' : 'Male (V9)'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  posePanel: {
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    marginBottom: 16,
  },
  poseTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  poseRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  poseBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#d0d0d0',
    borderRadius: 4,
    backgroundColor: '#fff',
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  poseBtnText: {
    fontSize: 12,
    color: '#555',
  },
  poseNote: {
    fontSize: 12,
    color: '#777',
    marginTop: 4,
    textAlign: 'center',
  },
});

export default PosePanel;