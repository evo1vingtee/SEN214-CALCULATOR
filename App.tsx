import React, { useState } from 'react';
import { StyleSheet, View, Text, Pressable, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { themeColors, ThemeMode } from './src/theme/colors';
import { Display } from './src/components/Display';
import { Keypad } from './src/components/Keypad';
import { MatrixCalculator } from './src/components/MatrixCalculator';
import { StatsCalculator } from './src/components/StatsCalculator';
import { MathEvaluator } from './src/utils/mathEvaluator';

type CalcMode = 'standard' | 'scientific' | 'matrix' | 'statistics';

export default function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  const [mode, setMode] = useState<CalcMode>('standard');
  
  // Standard & Scientific State
  const [expression, setExpression] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [isDegreeMode, setIsDegreeMode] = useState<boolean>(false);
  const [history, setHistory] = useState<{ expression: string; result: string }[]>([]);

  const activeTheme = themeColors[themeMode];

  const handleKeyPress = (key: string) => {
    let currentExpr = expression;
    let currentRes = result;

    if (key === 'C') {
      setExpression('');
      setResult('');
      return;
    }

    if (key === 'DEL') {
      // Delete last token or word (handling scientific function backspace nicely)
      const functions = [
        'asinh(', 'acosh(', 'atanh(', 'sinh(', 'cosh(', 'tanh(',
        'asin(', 'acos(', 'atan(', 'sin(', 'cos(', 'tan(',
        'log(', 'ln(', 'sqrt(', 'cbrt(', 'abs(', 'nPr(', 'nCr('
      ];
      let deletedWord = false;
      for (const fn of functions) {
        if (currentExpr.endsWith(fn)) {
          setExpression(currentExpr.slice(0, -fn.length));
          deletedWord = true;
          break;
        }
      }
      if (!deletedWord) {
        // Also check constants
        if (currentExpr.endsWith('pi')) {
          setExpression(currentExpr.slice(0, -2));
        } else {
          setExpression(currentExpr.slice(0, -1));
        }
      }
      setResult('');
      return;
    }

    if (key === '=') {
      if (!currentExpr.trim()) return;
      try {
        const evaluator = new MathEvaluator(isDegreeMode);
        const val = evaluator.evaluate(currentExpr);
        const strVal = String(val);
        setResult(strVal);
        setHistory(prev => [{ expression: currentExpr, result: strVal }, ...prev.slice(0, 19)]);
      } catch (err: any) {
        setResult(`Error: ${err.message}`);
      }
      return;
    }

    // Handle operator or digit press after a calculation result is active
    if (currentRes && !currentRes.startsWith('Error')) {
      if (['+', '-', '*', '/', '^', '!'].includes(key)) {
        currentExpr = currentRes;
      } else {
        currentExpr = '';
      }
      setResult('');
    }

    setExpression(currentExpr + key);
  };

  const handleSelectHistoryItem = (selectedExpr: string) => {
    setExpression(selectedExpr);
    setResult('');
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const toggleTheme = () => {
    setThemeMode(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: activeTheme.background }]}>
      <StatusBar style={activeTheme.statusBar} />

      {/* Header Bar */}
      <View style={[styles.header, { borderColor: activeTheme.borderMuted }]}>
        <Text style={[styles.headerTitle, { color: activeTheme.text }]}>MONO CALC</Text>
        <Pressable 
          onPress={toggleTheme} 
          style={[styles.themeToggle, { backgroundColor: activeTheme.btnControlBg, borderColor: activeTheme.border }]}
        >
          <Text style={[styles.themeToggleText, { color: activeTheme.btnControlText }]}>
            {themeMode === 'light' ? '● DARK' : '○ LIGHT'}
          </Text>
        </Pressable>
      </View>

      {/* Mode Navigation Tabs */}
      <View style={[styles.tabBar, { borderColor: activeTheme.borderMuted }]}>
        {(['standard', 'scientific', 'matrix', 'statistics'] as CalcMode[]).map((tab) => {
          const isActive = mode === tab;
          return (
            <Pressable
              key={tab}
              onPress={() => setMode(tab)}
              style={[
                styles.tabButton,
                isActive && { backgroundColor: activeTheme.btnOpBg, borderColor: activeTheme.border }
              ]}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  { color: isActive ? activeTheme.btnOpText : activeTheme.textMuted }
                ]}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Mode View Container */}
      <View style={styles.content}>
        {mode === 'standard' && (
          <View style={styles.flexOne}>
            <Display
              expression={expression}
              result={result}
              history={history}
              isDegreeMode={isDegreeMode}
              theme={activeTheme}
              onClearHistory={handleClearHistory}
              onSelectHistoryItem={handleSelectHistoryItem}
            />
            <Keypad
              onKeyPress={handleKeyPress}
              theme={activeTheme}
              mode="standard"
              isDegreeMode={isDegreeMode}
              onToggleDegreeMode={() => setIsDegreeMode(!isDegreeMode)}
            />
          </View>
        )}

        {mode === 'scientific' && (
          <View style={styles.flexOne}>
            <Display
              expression={expression}
              result={result}
              history={history}
              isDegreeMode={isDegreeMode}
              theme={activeTheme}
              onClearHistory={handleClearHistory}
              onSelectHistoryItem={handleSelectHistoryItem}
            />
            <Keypad
              onKeyPress={handleKeyPress}
              theme={activeTheme}
              mode="scientific"
              isDegreeMode={isDegreeMode}
              onToggleDegreeMode={() => setIsDegreeMode(!isDegreeMode)}
            />
          </View>
        )}

        {mode === 'matrix' && <MatrixCalculator theme={activeTheme} />}

        {mode === 'statistics' && <StatsCalculator theme={activeTheme} />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 52,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
  themeToggle: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
  },
  themeToggleText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 6,
    marginHorizontal: 2,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabButtonText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
});
