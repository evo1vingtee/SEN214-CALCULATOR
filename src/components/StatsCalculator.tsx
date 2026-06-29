import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, Pressable, Alert } from 'react-native';
import { ThemeType } from '../theme/colors';
import { computeStats, StatsResult } from '../utils/statsMath';

interface StatsCalculatorProps {
  theme: ThemeType;
}

export const StatsCalculator: React.FC<StatsCalculatorProps> = ({ theme }) => {
  const [numbers, setNumbers] = useState<number[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [stats, setStats] = useState<StatsResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Recalculate stats whenever numbers list changes
  useEffect(() => {
    if (numbers.length > 0) {
      try {
        const result = computeStats(numbers);
        setStats(result);
        setErrorMessage(null);
      } catch (err: any) {
        setErrorMessage(err.message || 'Error computing statistics');
        setStats(null);
      }
    } else {
      setStats(null);
    }
  }, [numbers]);

  const handleAddData = () => {
    if (!inputValue.trim()) return;

    // Parse comma-separated or space-separated numbers
    const parts = inputValue.split(/[\s,]+/);
    const parsedNumbers: number[] = [];
    let hasInvalid = false;

    for (const part of parts) {
      if (part === '') continue;
      const num = parseFloat(part);
      if (isNaN(num)) {
        hasInvalid = true;
      } else {
        parsedNumbers.push(num);
      }
    }

    if (hasInvalid) {
      Alert.alert('Invalid Entry', 'Some values could not be parsed as numbers. They were skipped.');
    }

    if (parsedNumbers.length > 0) {
      setNumbers((prev) => [...prev, ...parsedNumbers]);
      setInputValue('');
    }
  };

  const handleRemoveNumber = (index: number) => {
    setNumbers((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleClearAll = () => {
    setNumbers([]);
    setStats(null);
    setErrorMessage(null);
  };

  const renderStatsRow = (label: string, value: string | number) => {
    return (
      <View style={[styles.statsRow, { borderBottomWidth: 1, borderColor: theme.borderMuted }]}>
        <Text style={[styles.statsLabel, { color: theme.text }]}>{label}</Text>
        <Text style={[styles.statsValue, { color: theme.text }]}>{value}</Text>
      </View>
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.contentContainer}>
      <Text style={[styles.instruction, { color: theme.textMuted }]}>
        Enter numbers individually or separate them with commas (e.g. 5, 10.2, -3.5)
      </Text>

      {/* Input Group */}
      <View style={styles.inputGroup}>
        <TextInput
          style={[
            styles.textInput,
            {
              color: theme.text,
              backgroundColor: theme.btnNumBg,
              borderColor: theme.border
            }
          ]}
          value={inputValue}
          onChangeText={setInputValue}
          placeholder="e.g. 10, 20, 30"
          placeholderTextColor={theme.textMuted}
          keyboardType="numbers-and-punctuation"
          onSubmitEditing={handleAddData}
        />
        <Pressable
          onPress={handleAddData}
          style={[styles.addBtn, { backgroundColor: theme.btnOpBg, borderColor: theme.border }]}
        >
          <Text style={[styles.addBtnText, { color: theme.btnOpText }]}>Add</Text>
        </Pressable>
      </View>

      {/* List of values */}
      <View style={styles.listSection}>
        <View style={styles.listHeader}>
          <Text style={[styles.listTitle, { color: theme.text }]}>Dataset ({numbers.length} values)</Text>
          {numbers.length > 0 && (
            <Pressable onPress={handleClearAll} style={styles.clearAllBtn}>
              <Text style={[styles.clearAllText, { color: theme.textMuted }]}>Clear All</Text>
            </Pressable>
          )}
        </View>

        {numbers.length === 0 ? (
          <Text style={[styles.emptyListText, { color: theme.textMuted }]}>No values added yet</Text>
        ) : (
          <View style={styles.tagsContainer}>
            {numbers.map((num, idx) => (
              <View key={idx} style={[styles.tag, { backgroundColor: theme.btnFnBg, borderColor: theme.borderMuted }]}>
                <Text style={[styles.tagText, { color: theme.btnFnText }]}>{num}</Text>
                <Pressable onPress={() => handleRemoveNumber(idx)} style={styles.tagRemoveBtn}>
                  <Text style={[styles.tagRemoveText, { color: theme.textMuted }]}>×</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Statistics Output Panel */}
      {stats && (
        <View style={[styles.statsSection, { borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Descriptive Statistics</Text>
          
          <View style={[styles.tableContainer, { borderColor: theme.border }]}>
            {renderStatsRow('Sample Count (N)', stats.count)}
            {renderStatsRow('Sum (∑x)', stats.sum)}
            {renderStatsRow('Mean (x̄)', stats.mean)}
            {renderStatsRow('Median', stats.median)}
            {renderStatsRow('Minimum', stats.min)}
            {renderStatsRow('Maximum', stats.max)}
            {renderStatsRow('Range', stats.range)}
            {renderStatsRow('Sample Std Dev (s)', stats.stdDevSample)}
            {renderStatsRow('Population Std Dev (σ)', stats.stdDevPop)}
            {renderStatsRow('Sample Variance (s²)', stats.varianceSample)}
            {renderStatsRow('Population Variance (σ²)', stats.variancePop)}
          </View>
        </View>
      )}

      {errorMessage && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  instruction: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 12,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  textInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  addBtn: {
    height: 48,
    width: 68,
    marginLeft: 8,
    borderWidth: 1,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  listSection: {
    marginBottom: 20,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  listTitle: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  clearAllBtn: {
    padding: 4,
  },
  clearAllText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyListText: {
    fontSize: 13,
    fontStyle: 'italic',
    paddingVertical: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 4,
    paddingLeft: 8,
    paddingRight: 4,
    marginRight: 6,
    marginBottom: 6,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tagRemoveBtn: {
    marginLeft: 4,
    paddingHorizontal: 4,
  },
  tagRemoveText: {
    fontSize: 16,
    fontWeight: 'bold',
    lineHeight: 16,
  },
  statsSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  tableContainer: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  statsLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  statsValue: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  errorContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#FAFAFA',
    borderRadius: 8,
    alignItems: 'center',
  },
  errorText: {
    color: '#737373',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
