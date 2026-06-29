import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, Pressable } from 'react-native';
import { ThemeType } from '../theme/colors';
import * as MatrixMath from '../utils/matrixMath';

interface MatrixCalculatorProps {
  theme: ThemeType;
}

type MatrixData = string[][]; // represent values as strings during typing

export const MatrixCalculator: React.FC<MatrixCalculatorProps> = ({ theme }) => {
  const [sizeA, setSizeA] = useState<number>(2);
  const [sizeB, setSizeB] = useState<number>(2);

  // Initialize matrix data grids
  const createEmptyMatrixData = (size: number): MatrixData => 
    Array(size).fill(null).map(() => Array(size).fill(''));

  const [matrixA, setMatrixA] = useState<MatrixData>(createEmptyMatrixData(2));
  const [matrixB, setMatrixB] = useState<MatrixData>(createEmptyMatrixData(2));

  // Result states
  const [resultMatrix, setResultMatrix] = useState<number[][] | null>(null);
  const [resultScalar, setResultScalar] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastOp, setLastOp] = useState<string>('');

  const handleSizeChange = (target: 'A' | 'B', newSize: number) => {
    if (target === 'A') {
      setSizeA(newSize);
      setMatrixA(createEmptyMatrixData(newSize));
    } else {
      setSizeB(newSize);
      setMatrixB(createEmptyMatrixData(newSize));
    }
    clearResults();
  };

  const handleCellChange = (target: 'A' | 'B', row: number, col: number, val: string) => {
    // Allow numbers, decimals, minus sign, and empty string
    if (/^-?\d*\.?\d*$/.test(val) || val === '') {
      if (target === 'A') {
        const copy = matrixA.map((r, rIdx) => 
          r.map((c, cIdx) => (rIdx === row && cIdx === col ? val : c))
        );
        setMatrixA(copy);
      } else {
        const copy = matrixB.map((r, rIdx) => 
          r.map((c, cIdx) => (rIdx === row && cIdx === col ? val : c))
        );
        setMatrixB(copy);
      }
      clearResults();
    }
  };

  const parseMatrix = (data: MatrixData): number[][] => {
    return data.map((row) => 
      row.map((cell) => {
        const val = parseFloat(cell);
        return isNaN(val) ? 0 : val;
      })
    );
  };

  const clearResults = () => {
    setResultMatrix(null);
    setResultScalar(null);
    setErrorMessage(null);
  };

  const resetMatrix = (target: 'A' | 'B') => {
    if (target === 'A') {
      setMatrixA(createEmptyMatrixData(sizeA));
    } else {
      setMatrixB(createEmptyMatrixData(sizeB));
    }
    clearResults();
  };

  // Mathematical operations triggers
  const runUnaryOp = (target: 'A' | 'B', op: 'det' | 'inv' | 'transpose') => {
    clearResults();
    try {
      const mat = target === 'A' ? parseMatrix(matrixA) : parseMatrix(matrixB);
      if (op === 'det') {
        const det = MatrixMath.getDeterminant(mat);
        setResultScalar(det);
        setLastOp(`det(${target})`);
      } else if (op === 'inv') {
        const inv = MatrixMath.invertMatrix(mat);
        setResultMatrix(inv);
        setLastOp(`${target}⁻¹`);
      } else {
        const trans = MatrixMath.transposeMatrix(mat);
        setResultMatrix(trans);
        setLastOp(`${target}ᵀ`);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Operation failed');
    }
  };

  const runBinaryOp = (op: 'add' | 'sub' | 'mul') => {
    clearResults();
    try {
      const matA = parseMatrix(matrixA);
      const matB = parseMatrix(matrixB);

      let result: number[][];
      if (op === 'add') {
        result = MatrixMath.addMatrices(matA, matB);
        setLastOp('A + B');
      } else if (op === 'sub') {
        result = MatrixMath.subtractMatrices(matA, matB);
        setLastOp('A − B');
      } else {
        result = MatrixMath.multiplyMatrices(matA, matB);
        setLastOp('A × B');
      }
      setResultMatrix(result);
    } catch (err: any) {
      setErrorMessage(err.message || 'Operation failed');
    }
  };

  const copyResultTo = (target: 'A' | 'B') => {
    if (!resultMatrix) return;
    const size = resultMatrix.length;
    const stringMatrix = resultMatrix.map(row => row.map(val => String(val)));

    if (target === 'A') {
      setSizeA(size);
      setMatrixA(stringMatrix);
    } else {
      setSizeB(size);
      setMatrixB(stringMatrix);
    }
    clearResults();
  };

  const renderMatrixGrid = (target: 'A' | 'B', data: MatrixData, size: number) => {
    return (
      <View style={styles.matrixCard}>
        <View style={styles.matrixCardHeader}>
          <Text style={[styles.matrixLabel, { color: theme.text }]}>Matrix {target} ({size}x{size})</Text>
          <Pressable onPress={() => resetMatrix(target)} style={styles.clearMiniBtn}>
            <Text style={[styles.clearMiniText, { color: theme.textMuted }]}>Reset</Text>
          </Pressable>
        </View>

        {/* Dimension Select */}
        <View style={styles.dimensionRow}>
          {[2, 3, 4].map((num) => (
            <Pressable
              key={num}
              onPress={() => handleSizeChange(target, num)}
              style={[
                styles.dimButton,
                {
                  borderColor: theme.border,
                  backgroundColor: (target === 'A' ? sizeA : sizeB) === num ? theme.btnOpBg : 'transparent'
                }
              ]}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: 'bold',
                  color: (target === 'A' ? sizeA : sizeB) === num ? theme.btnOpText : theme.text
                }}
              >
                {num}x{num}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Input Cells */}
        <View style={styles.gridContainer}>
          {data.map((row, rIdx) => (
            <View key={rIdx} style={styles.gridRow}>
              {row.map((cell, cIdx) => (
                <TextInput
                  key={cIdx}
                  style={[
                    styles.cellInput,
                    {
                      color: theme.text,
                      backgroundColor: theme.btnNumBg,
                      borderColor: theme.borderMuted
                    }
                  ]}
                  value={cell}
                  onChangeText={(val) => handleCellChange(target, rIdx, cIdx, val)}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={theme.textMuted}
                />
              ))}
            </View>
          ))}
        </View>

        {/* Operations for A/B individually */}
        <View style={styles.unaryActionsRow}>
          <Pressable onPress={() => runUnaryOp(target, 'det')} style={[styles.actionBtn, { backgroundColor: theme.btnFnBg, borderColor: theme.border }]}>
            <Text style={[styles.actionBtnText, { color: theme.btnFnText }]}>det</Text>
          </Pressable>
          <Pressable onPress={() => runUnaryOp(target, 'inv')} style={[styles.actionBtn, { backgroundColor: theme.btnFnBg, borderColor: theme.border }]}>
            <Text style={[styles.actionBtnText, { color: theme.btnFnText }]}>inv</Text>
          </Pressable>
          <Pressable onPress={() => runUnaryOp(target, 'transpose')} style={[styles.actionBtn, { backgroundColor: theme.btnFnBg, borderColor: theme.border }]}>
            <Text style={[styles.actionBtnText, { color: theme.btnFnText }]}>T</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.contentContainer}>
      {/* Editor Panel */}
      <View style={styles.editorsRow}>
        {renderMatrixGrid('A', matrixA, sizeA)}
        {renderMatrixGrid('B', matrixB, sizeB)}
      </View>

      {/* Binary Operations */}
      <View style={[styles.section, { borderTopWidth: 1, borderColor: theme.borderMuted, paddingTop: 16 }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Operations</Text>
        <View style={styles.binaryActionsRow}>
          <Pressable onPress={() => runBinaryOp('add')} style={[styles.largeActionBtn, { backgroundColor: theme.btnOpBg, borderColor: theme.border }]}>
            <Text style={[styles.largeActionBtnText, { color: theme.btnOpText }]}>A + B</Text>
          </Pressable>
          <Pressable onPress={() => runBinaryOp('sub')} style={[styles.largeActionBtn, { backgroundColor: theme.btnOpBg, borderColor: theme.border }]}>
            <Text style={[styles.largeActionBtnText, { color: theme.btnOpText }]}>A − B</Text>
          </Pressable>
          <Pressable onPress={() => runBinaryOp('mul')} style={[styles.largeActionBtn, { backgroundColor: theme.btnOpBg, borderColor: theme.border }]}>
            <Text style={[styles.largeActionBtnText, { color: theme.btnOpText }]}>A × B</Text>
          </Pressable>
        </View>
      </View>

      {/* Calculation Output */}
      <View style={[styles.section, styles.resultSection, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
        <View style={styles.resultHeader}>
          <Text style={[styles.resultTitle, { color: theme.text }]}>Result {lastOp ? `(${lastOp})` : ''}</Text>
          {resultMatrix && (
            <View style={styles.copyBtnGroup}>
              <Pressable onPress={() => copyResultTo('A')} style={[styles.copyBtn, { backgroundColor: theme.btnControlBg }]}>
                <Text style={[styles.copyBtnText, { color: theme.btnControlText }]}>Copy to A</Text>
              </Pressable>
              <Pressable onPress={() => copyResultTo('B')} style={[styles.copyBtn, { backgroundColor: theme.btnControlBg }]}>
                <Text style={[styles.copyBtnText, { color: theme.btnControlText }]}>Copy to B</Text>
              </Pressable>
            </View>
          )}
        </View>

        {errorMessage && (
          <Text style={styles.errorText}>Error: {errorMessage}</Text>
        )}

        {!errorMessage && resultScalar === null && resultMatrix === null && (
          <Text style={[styles.placeholderText, { color: theme.textMuted }]}>Perform an operation to view result</Text>
        )}

        {resultScalar !== null && (
          <View style={styles.scalarResultContainer}>
            <Text style={[styles.scalarValue, { color: theme.text }]}>{resultScalar}</Text>
          </View>
        )}

        {resultMatrix && (
          <View style={styles.resultMatrixContainer}>
            <View style={[styles.matrixBracketLeft, { borderColor: theme.text }]} />
            <View style={styles.resultGrid}>
              {resultMatrix.map((row, rIdx) => (
                <View key={rIdx} style={styles.resultGridRow}>
                  {row.map((cell, cIdx) => (
                    <Text key={cIdx} style={[styles.resultCellText, { color: theme.text }]}>
                      {cell}
                    </Text>
                  ))}
                </View>
              ))}
            </View>
            <View style={[styles.matrixBracketRight, { borderColor: theme.text }]} />
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  editorsRow: {
    flexDirection: 'column',
  },
  matrixCard: {
    marginVertical: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 8,
  },
  matrixCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  matrixLabel: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  clearMiniBtn: {
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  clearMiniText: {
    fontSize: 12,
    fontWeight: '500',
  },
  dimensionRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  dimButton: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 4,
    marginRight: 8,
  },
  gridContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  gridRow: {
    flexDirection: 'row',
  },
  cellInput: {
    width: 52,
    height: 36,
    borderWidth: 1,
    margin: 3,
    borderRadius: 4,
    textAlign: 'center',
    fontSize: 12,
  },
  unaryActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 4,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 6,
    marginHorizontal: 4,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  section: {
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  binaryActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  largeActionBtn: {
    flex: 1,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center',
  },
  largeActionBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  resultSection: {
    marginTop: 16,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 120,
    justifyContent: 'center',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  copyBtnGroup: {
    flexDirection: 'row',
  },
  copyBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    marginLeft: 8,
  },
  copyBtnText: {
    fontSize: 11,
    fontWeight: '600',
  },
  placeholderText: {
    fontSize: 13,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  errorText: {
    color: '#737373',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  scalarResultContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  scalarValue: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  resultMatrixContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
  },
  matrixBracketLeft: {
    width: 8,
    height: '100%',
    borderLeftWidth: 2,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    marginRight: 6,
  },
  matrixBracketRight: {
    width: 8,
    height: '100%',
    borderRightWidth: 2,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    marginLeft: 6,
  },
  resultGrid: {
    alignItems: 'center',
  },
  resultGridRow: {
    flexDirection: 'row',
  },
  resultCellText: {
    width: 56,
    textAlign: 'center',
    marginVertical: 4,
    marginHorizontal: 2,
    fontSize: 12,
    fontWeight: '600',
  },
});
