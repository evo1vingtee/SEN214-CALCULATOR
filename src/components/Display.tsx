import React, { useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { ThemeType } from '../theme/colors';

interface HistoryItem {
  expression: string;
  result: string;
}

interface DisplayProps {
  expression: string;
  result: string;
  history: HistoryItem[];
  isDegreeMode: boolean;
  theme: ThemeType;
  onClearHistory: () => void;
  onSelectHistoryItem: (expression: string) => void;
}

export const Display: React.FC<DisplayProps> = ({
  expression,
  result,
  history,
  isDegreeMode,
  theme,
  onClearHistory,
  onSelectHistoryItem,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);

  return (
    <View style={[styles.container, { backgroundColor: theme.background, borderColor: theme.border }]}>
      {/* Top Bar for Indicators & Action */}
      <View style={styles.topBar}>
        <View style={[styles.indicator, { backgroundColor: theme.btnFnBg }]}>
          <Text style={[styles.indicatorText, { color: theme.text }]}>
            {isDegreeMode ? 'DEG' : 'RAD'}
          </Text>
        </View>
        {history.length > 0 && (
          <Pressable onPress={onClearHistory} style={styles.clearHistoryBtn}>
            <Text style={[styles.clearHistoryText, { color: theme.textMuted }]}>
              Clear History
            </Text>
          </Pressable>
        )}
      </View>

      {/* History Area */}
      <View style={styles.historyContainer}>
        <ScrollView
          ref={scrollViewRef}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          style={styles.historyScroll}
          contentContainerStyle={styles.historyContent}
        >
          {history.length === 0 ? (
            <Text style={[styles.noHistoryText, { color: theme.textMuted }]}>
              No calculations yet
            </Text>
          ) : (
            history.map((item, idx) => (
              <Pressable
                key={idx}
                style={styles.historyItem}
                onPress={() => onSelectHistoryItem(item.expression)}
              >
                <Text style={[styles.historyExpression, { color: theme.textMuted }]} numberOfLines={1}>
                  {item.expression}
                </Text>
                <Text style={[styles.historyResult, { color: theme.text }]} numberOfLines={1}>
                  = {item.result}
                </Text>
              </Pressable>
            ))
          )}
        </ScrollView>
      </View>

      {/* Current Input & Result Area */}
      <View style={[styles.currentArea, { borderTopWidth: 1, borderColor: theme.borderMuted }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.expressionScroll}>
          <Text 
            style={[styles.expressionText, { color: theme.text }]}
            numberOfLines={1}
          >
            {expression || '0'}
          </Text>
        </ScrollView>

        <Text 
          style={[styles.resultText, { color: result.startsWith('Error') ? '#737373' : theme.text }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.4}
        >
          {result ? `= ${result}` : ''}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderBottomWidth: 1,
    flex: 3,
    justifyContent: 'flex-end',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  indicator: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  indicatorText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  clearHistoryBtn: {
    padding: 4,
  },
  clearHistoryText: {
    fontSize: 12,
    fontWeight: '500',
  },
  historyContainer: {
    flex: 1,
    maxHeight: 120,
    marginBottom: 8,
  },
  historyScroll: {
    flex: 1,
  },
  historyContent: {
    justifyContent: 'flex-end',
  },
  noHistoryText: {
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'right',
  },
  historyItem: {
    alignItems: 'flex-end',
    marginVertical: 4,
  },
  historyExpression: {
    fontSize: 14,
    fontFamily: 'System',
  },
  historyResult: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 2,
  },
  currentArea: {
    paddingTop: 12,
    alignItems: 'flex-end',
  },
  expressionScroll: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  expressionText: {
    fontSize: 36,
    fontWeight: '300',
    fontFamily: 'System',
    textAlign: 'right',
  },
  resultText: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 4,
  },
});
