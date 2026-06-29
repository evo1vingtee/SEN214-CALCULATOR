import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { ThemeType } from '../theme/colors';

interface KeypadProps {
  onKeyPress: (key: string) => void;
  theme: ThemeType;
  mode: 'standard' | 'scientific';
  isDegreeMode: boolean;
  onToggleDegreeMode: () => void;
}

export const Keypad: React.FC<KeypadProps> = ({
  onKeyPress,
  theme,
  mode,
  isDegreeMode,
  onToggleDegreeMode,
}) => {
  const { width } = useWindowDimensions();
  const [sciTab, setSciTab] = useState<'trig' | 'math'>('trig');

  // Key configurations
  const standardRows = [
    ['C', 'DEL', '(', ')'],
    ['7', '8', '9', '/'],
    ['4', '5', '6', '*'],
    ['1', '2', '3', '-'],
    ['0', '.', '=', '+'],
  ];

  const trigKeys = [
    ['sin', 'cos', 'tan'],
    ['sinh', 'cosh', 'tanh'],
    ['asin', 'acos', 'atan'],
  ];

  const mathKeys = [
    ['log', 'ln', '^'],
    ['sqrt', 'cbrt', '!'],
    ['nPr', 'nCr', ','],
  ];

  const renderButton = (
    label: string,
    onPress: () => void,
    styleType: 'num' | 'op' | 'fn' | 'ctrl',
    flexVal: number = 1
  ) => {
    // Custom label mappings for display
    let displayLabel = label;
    if (label === '*') displayLabel = '×';
    if (label === '/') displayLabel = '÷';
    if (label === '-') displayLabel = '−';

    // Theme values
    let bg = theme.btnNumBg;
    let color = theme.btnNumText;

    if (styleType === 'op') {
      bg = theme.btnOpBg;
      color = theme.btnOpText;
    } else if (styleType === 'fn') {
      bg = theme.btnFnBg;
      color = theme.btnFnText;
    } else if (styleType === 'ctrl') {
      bg = theme.btnControlBg;
      color = theme.btnControlText;
    }

    return (
      <Pressable
        key={label}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: bg,
            borderColor: theme.border,
            flex: flexVal,
            opacity: pressed ? 0.7 : 1,
            transform: [{ scale: pressed ? 0.96 : 1 }],
          },
        ]}
        onPress={onPress}
      >
        <Text style={[styles.buttonText, { color }]}>{displayLabel}</Text>
      </Pressable>
    );
  };

  const getButtonStyleType = (key: string): 'num' | 'op' | 'fn' | 'ctrl' => {
    if (['+', '-', '*', '/', '='].includes(key)) return 'op';
    if (['C', 'DEL', '(', ')'].includes(key)) return 'ctrl';
    return 'num';
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Scientific Panel (only visible in scientific mode) */}
      {mode === 'scientific' && (
        <View style={[styles.scientificContainer, { borderColor: theme.borderMuted }]}>
          {/* Scientific Mode Top Bar: Rad/Deg toggle, Constants, Panel Tabs */}
          <View style={styles.sciTabBar}>
            {/* Deg/Rad Toggle */}
            <Pressable
              onPress={onToggleDegreeMode}
              style={[
                styles.sciTabButton,
                { backgroundColor: theme.btnControlBg, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.sciTabText, { color: theme.btnControlText, fontWeight: 'bold' }]}>
                {isDegreeMode ? 'DEG ➔ RAD' : 'RAD ➔ DEG'}
              </Text>
            </Pressable>

            {/* Constants */}
            <View style={styles.constantsContainer}>
              {renderButton('pi', () => onKeyPress('pi'), 'fn')}
              {renderButton('e', () => onKeyPress('e'), 'fn')}
            </View>

            {/* Sub-Tabs: Trig / Math */}
            <View style={[styles.subTabGroup, { borderColor: theme.border }]}>
              <Pressable
                onPress={() => setSciTab('trig')}
                style={[
                  styles.subTab,
                  {
                    backgroundColor: sciTab === 'trig' ? theme.btnOpBg : 'transparent',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.subTabText,
                    { color: sciTab === 'trig' ? theme.btnOpText : theme.text },
                  ]}
                >
                  Trig
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setSciTab('math')}
                style={[
                  styles.subTab,
                  {
                    backgroundColor: sciTab === 'math' ? theme.btnOpBg : 'transparent',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.subTabText,
                    { color: sciTab === 'math' ? theme.btnOpText : theme.text },
                  ]}
                >
                  Math
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Scientific Grid */}
          <View style={styles.sciGrid}>
            {(sciTab === 'trig' ? trigKeys : mathKeys).map((row, rowIdx) => (
              <View key={rowIdx} style={styles.row}>
                {row.map((key) =>
                  renderButton(key, () => onKeyPress(key + '('), 'fn')
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Standard Keypad */}
      <View style={styles.standardGrid}>
        {standardRows.map((row, rowIdx) => (
          <View key={rowIdx} style={styles.row}>
            {row.map((key) =>
              renderButton(key, () => onKeyPress(key), getButtonStyleType(key))
            )}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 16,
    paddingHorizontal: 8,
    flex: 7,
    justifyContent: 'flex-end',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  button: {
    height: 52,
    marginHorizontal: 4,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
  },
  scientificContainer: {
    borderBottomWidth: 1,
    paddingBottom: 8,
    marginBottom: 8,
  },
  sciTabBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
    paddingHorizontal: 4,
  },
  sciTabButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sciTabText: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  constantsContainer: {
    flexDirection: 'row',
    width: 100,
  },
  subTabGroup: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 6,
    overflow: 'hidden',
  },
  subTab: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  subTabText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  sciGrid: {
    marginTop: 4,
  },
  standardGrid: {
    marginTop: 4,
  },
});
