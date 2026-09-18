import React, { memo, useCallback, useMemo, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { radius, shadows, spacing } from '../../theme';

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

const BACKDROP_OPACITY = 0.4;
const SHEET_CORNER_RADIUS = radius.xl;
const SHEET_SNAP_POINT = '50%';

function BottomSheet({ title, openOnFocus = true, onClose, footer, children }: BottomSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);

  useFocusEffect(
    useCallback(() => {
      if (openOnFocus) sheetRef.current?.present();
      return () => sheetRef.current?.dismiss();
    }, [openOnFocus])
  );

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={BACKDROP_OPACITY}
        pressBehavior="close"
      />
    ),
    []
  );

  const bottomInset = useMemo(() => insets.bottom, [insets.bottom]);

  return (
    <BottomSheetModal
      ref={sheetRef}
      detached
      bottomInset={bottomInset}
      enablePanDownToClose
      snapPoints={[SHEET_SNAP_POINT]}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      onDismiss={onClose}
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={[styles.handleIndicator, { backgroundColor: colors.borderStrong }]}
      backgroundStyle={[styles.background, { backgroundColor: colors.surface }]}
      style={styles.sheet}
    >
      <BottomSheetView style={styles.header}>
        {title ? (
          <Text variant="body" color={colors.textPrimary} numberOfLines={1} style={styles.title}>
            {title}
          </Text>
        ) : null}
      </BottomSheetView>
      <BottomSheetScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </BottomSheetScrollView>
      {footer ? <BottomSheetView style={styles.footer}>{footer}</BottomSheetView> : null}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    ...shadows.xl,
  },
  background: {
    borderTopLeftRadius: SHEET_CORNER_RADIUS,
    borderTopRightRadius: SHEET_CORNER_RADIUS,
  },
  handleIndicator: {
    width: 34,
    height: 4,
  },
  header: {
    paddingTop: spacing[1.5],
    paddingHorizontal: spacing[4],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: spacing[1],
    paddingBottom: spacing[4],
    paddingHorizontal: spacing[4],
  },
  footer: {
    paddingTop: spacing[2],
    paddingBottom: spacing[6],
    paddingHorizontal: spacing[4],
  },
  title: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '700',
    letterSpacing: -0.4,
    marginBottom: spacing[3],
  },
});

export { BottomSheet };
export default memo(BottomSheet);
