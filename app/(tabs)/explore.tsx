import React, { useState, useEffect } from 'react';
import { StyleSheet, Pressable, ScrollView, Alert, Switch } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { GameSettings, Operation } from '@/types/game';
import { saveSettings, getSettings, clearAllData, getGameStatistics } from '@/utils/storage';
import { DEFAULT_SETTINGS } from '@/utils/gameLogic';

export default function SettingsScreen() {
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [statistics, setStatistics] = useState({
    totalGames: 0,
    averageScore: 0,
    averageAccuracy: 0,
    bestScore: 0,
    totalCorrectAnswers: 0,
    totalQuestions: 0,
  });

  useEffect(() => {
    loadSettings();
    loadStatistics();
  }, []);

  const loadSettings = async () => {
    const savedSettings = await getSettings();
    if (savedSettings) {
      setSettings(savedSettings);
    }
  };

  const loadStatistics = async () => {
    const stats = await getGameStatistics();
    setStatistics(stats);
  };

  const updateSettings = async (newSettings: GameSettings) => {
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const toggleOperation = (operation: Operation) => {
    const newOperations = settings.operations.includes(operation)
      ? settings.operations.filter(op => op !== operation)
      : [...settings.operations, operation];
    
    if (newOperations.length === 0) {
      Alert.alert('Error', 'At least one operation must be selected');
      return;
    }
    
    updateSettings({ ...settings, operations: newOperations });
  };

  const updateRange = (operation: Operation, field: 'min' | 'max', value: number) => {
    const newRanges = {
      ...settings.ranges,
      [operation]: {
        ...settings.ranges[operation],
        [field]: value,
      },
    };
    updateSettings({ ...settings, ranges: newRanges });
  };

  const updateDuration = (duration: number) => {
    updateSettings({ ...settings, duration });
  };

  const resetToDefaults = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to defaults?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', onPress: () => updateSettings(DEFAULT_SETTINGS) },
      ]
    );
  };

  const clearAllGameData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete ALL game history and statistics. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            loadStatistics();
            Alert.alert('Success', 'All game data has been cleared');
          },
        },
      ]
    );
  };

  const renderOperationToggle = (operation: Operation, displayName: string) => (
    <ThemedView style={styles.settingRow} key={operation}>
      <ThemedText style={styles.settingLabel}>{displayName}</ThemedText>
      <Switch
        value={settings.operations.includes(operation)}
        onValueChange={() => toggleOperation(operation)}
        trackColor={{ false: '#767577', true: '#007AFF' }}
        thumbColor={settings.operations.includes(operation) ? '#fff' : '#f4f3f4'}
      />
    </ThemedView>
  );

  const renderRangeSettings = (operation: Operation, displayName: string) => {
    if (!settings.operations.includes(operation)) return null;
    
    const range = settings.ranges[operation];
    return (
      <ThemedView style={styles.rangeContainer} key={`range-${operation}`}>
        <ThemedText style={styles.rangeTitle}>{displayName} Range</ThemedText>
        <ThemedView style={styles.rangeInputs}>
          <ThemedView style={styles.rangeInput}>
            <ThemedText>Min: {range.min}</ThemedText>
            <ThemedView style={styles.rangeButtons}>
              <Pressable style={styles.rangeButton} onPress={() => updateRange(operation, 'min', Math.max(1, range.min - 1))}>
                <ThemedText style={styles.rangeButtonText}>-</ThemedText>
              </Pressable>
              <Pressable style={styles.rangeButton} onPress={() => updateRange(operation, 'min', Math.min(range.max - 1, range.min + 1))}>
                <ThemedText style={styles.rangeButtonText}>+</ThemedText>
              </Pressable>
            </ThemedView>
          </ThemedView>
          <ThemedView style={styles.rangeInput}>
            <ThemedText>Max: {range.max}</ThemedText>
            <ThemedView style={styles.rangeButtons}>
              <Pressable style={styles.rangeButton} onPress={() => updateRange(operation, 'max', Math.max(range.min + 1, range.max - 1))}>
                <ThemedText style={styles.rangeButtonText}>-</ThemedText>
              </Pressable>
              <Pressable style={styles.rangeButton} onPress={() => updateRange(operation, 'max', range.max + 1)}>
                <ThemedText style={styles.rangeButtonText}>+</ThemedText>
              </Pressable>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </ThemedView>
    );
  };

  const durationOptions = [30, 60, 120, 300, 600];

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Settings</ThemedText>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Game Duration</ThemedText>
        <ThemedView style={styles.durationContainer}>
          {durationOptions.map(duration => (
            <Pressable
              key={duration}
              style={[
                styles.durationButton,
                settings.duration === duration && styles.durationButtonActive,
              ]}
              onPress={() => updateDuration(duration)}
            >
              <ThemedText
                style={[
                  styles.durationButtonText,
                  settings.duration === duration && styles.durationButtonTextActive,
                ]}
              >
                {duration < 60 ? `${duration}s` : `${duration / 60}m`}
              </ThemedText>
            </Pressable>
          ))}
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Operations</ThemedText>
        {renderOperationToggle('addition', 'Addition (+)')}
        {renderOperationToggle('subtraction', 'Subtraction (-)')}
        {renderOperationToggle('multiplication', 'Multiplication (×)')}
        {renderOperationToggle('division', 'Division (÷)')}
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Number Ranges</ThemedText>
        {renderRangeSettings('addition', 'Addition')}
        {renderRangeSettings('subtraction', 'Subtraction')}
        {renderRangeSettings('multiplication', 'Multiplication')}
        {renderRangeSettings('division', 'Division')}
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Statistics</ThemedText>
        <ThemedView style={styles.statsContainer}>
          <ThemedView style={styles.statRow}>
            <ThemedText>Games Played:</ThemedText>
            <ThemedText style={styles.statValue}>{statistics.totalGames}</ThemedText>
          </ThemedView>
          <ThemedView style={styles.statRow}>
            <ThemedText>Best Score:</ThemedText>
            <ThemedText style={styles.statValue}>{statistics.bestScore}</ThemedText>
          </ThemedView>
          <ThemedView style={styles.statRow}>
            <ThemedText>Average Score:</ThemedText>
            <ThemedText style={styles.statValue}>{statistics.averageScore}</ThemedText>
          </ThemedView>
          <ThemedView style={styles.statRow}>
            <ThemedText>Average Accuracy:</ThemedText>
            <ThemedText style={styles.statValue}>{statistics.averageAccuracy.toFixed(1)}%</ThemedText>
          </ThemedView>
          <ThemedView style={styles.statRow}>
            <ThemedText>Total Correct:</ThemedText>
            <ThemedText style={styles.statValue}>{statistics.totalCorrectAnswers}/{statistics.totalQuestions}</ThemedText>
          </ThemedView>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Actions</ThemedText>
        <Pressable style={styles.actionButton} onPress={resetToDefaults}>
          <ThemedText style={styles.actionButtonText}>Reset to Defaults</ThemedText>
        </Pressable>
        <Pressable style={[styles.actionButton, styles.dangerButton]} onPress={clearAllGameData}>
          <ThemedText style={[styles.actionButtonText, styles.dangerButtonText]}>Clear All Data</ThemedText>
        </Pressable>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  section: {
    margin: 20,
    marginBottom: 30,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  settingLabel: {
    fontSize: 16,
  },
  durationContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  durationButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
    backgroundColor: 'transparent',
  },
  durationButtonActive: {
    backgroundColor: '#007AFF',
  },
  durationButtonText: {
    color: '#007AFF',
    fontWeight: '600',
  },
  durationButtonTextActive: {
    color: 'white',
  },
  rangeContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  rangeTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  rangeInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rangeInput: {
    flex: 1,
    marginHorizontal: 8,
  },
  rangeButtons: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  rangeButton: {
    width: 40,
    height: 40,
    backgroundColor: '#007AFF',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rangeButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statsContainer: {
    marginTop: 12,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  statValue: {
    fontWeight: '600',
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  dangerButton: {
    backgroundColor: '#FF3B30',
  },
  dangerButtonText: {
    color: 'white',
  },
});
