/**
 * Premium Black & White Design System color palette.
 * Supports Light Mode (Paper minimalist) and Dark Mode (OLED high-contrast).
 */

export const themeColors = {
  light: {
    background: '#FFFFFF',
    text: '#000000',
    textMuted: '#737373',
    border: '#000000',
    borderMuted: '#E5E5E5',
    cardBg: '#FAFAFA',

    // Buttons
    btnNumBg: '#F5F5F5',
    btnNumText: '#000000',
    
    btnOpBg: '#000000',
    btnOpText: '#FFFFFF',
    
    btnFnBg: '#E5E5E5',
    btnFnText: '#000000',
    
    btnControlBg: '#D4D4D4',
    btnControlText: '#000000',
    
    statusBar: 'dark' as const,
  },
  dark: {
    background: '#000000',
    text: '#FFFFFF',
    textMuted: '#A3A3A3',
    border: '#FFFFFF',
    borderMuted: '#262626',
    cardBg: '#171717',

    // Buttons
    btnNumBg: '#171717',
    btnNumText: '#FFFFFF',
    
    btnOpBg: '#FFFFFF',
    btnOpText: '#000000',
    
    btnFnBg: '#262626',
    btnFnText: '#FFFFFF',
    
    btnControlBg: '#404040',
    btnControlText: '#FFFFFF',
    
    statusBar: 'light' as const,
  }
};

export interface ThemeType {
  background: string;
  text: string;
  textMuted: string;
  border: string;
  borderMuted: string;
  cardBg: string;
  btnNumBg: string;
  btnNumText: string;
  btnOpBg: string;
  btnOpText: string;
  btnFnBg: string;
  btnFnText: string;
  btnControlBg: string;
  btnControlText: string;
  statusBar: 'light' | 'dark' | 'auto';
}

export type ThemeMode = 'light' | 'dark';
