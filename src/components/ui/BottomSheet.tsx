import React, { memo, useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { BottomSheet as ExpoBottomSheet, Column, RNHostView } from '@expo/ui';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme';

interface BottomSheetProps {
  title?: string;
  /** Apresenta o sheet automaticamente ao montar (padrão: true). */
  openOnFocus?: boolean;
  /** Chamado quando o sheet é dispensado (swipe para baixo ou toque no backdrop). */
  onClose?: () => void;
  /** Conteúdo fixo no rodapé (não rola com o conteúdo). */
  footer?: React.ReactNode;
  children?: React.ReactNode;
}

const SHEET_HEIGHT = 400;

/**
 * Bottom sheet baseado no padrão FlexRNContentExample do @expo/ui:
 * Column com altura fixa e padding, RNHostView envolvendo o conteúdo
 * React Native com flex: 1.
 */
function BottomSheet({ title, openOnFocus = true, onClose, footer, children }: BottomSheetProps) {
  const { colors } = useTheme();
  const [isPresented, setIsPresented] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (openOnFocus) setIsPresented(true);
      return () => setIsPresented(false);
    }, [openOnFocus])
  );

  const handleDismiss = useCallback(() => {
    setIsPresented(false);
    onClose?.();
  }, [onClose]);

  return (
    <ExpoBottomSheet
      isPresented={isPresented}
      onDismiss={handleDismiss}
      showDragIndicator
      containerColor={colors.surface}
    >
      <Column style={styles.column}>
        {title ? (
          <Text variant="body" color={colors.textPrimary} numberOfLines={1} style={styles.title}>
            {title}
          </Text>
        ) : null}
        <RNHostView>
          <View style={styles.content}>{children}</View>
        </RNHostView>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </Column>
    </ExpoBottomSheet>
  );
}

const styles = StyleSheet.create({
  column: {
    height: SHEET_HEIGHT,
    padding: spacing[4],
  },
  title: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '700',
    letterSpacing: -0.4,
    marginBottom: spacing[3],
  },
  content: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing[2],
    marginTop: spacing[2],
  },
});

export { BottomSheet };
export default memo(BottomSheet);
