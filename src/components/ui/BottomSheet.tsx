import React, { memo, useCallback, useMemo, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme';

interface BottomSheetProps {
  title?: string;
  /** Apresenta o sheet automaticamente ao montar (padrão: true). */
  openOnFocus?: boolean;
  /** Chamado quando o sheet é dispensado (swipe para baixo ou toque no backdrop). */
  onClose?: () => void;
  children: React.ReactNode;
}

const BACKDROP_OPACITY = 0.4;
const SHEET_CORNER_RADIUS = radius.xl;

function BottomSheet({ title, openOnFocus = true, onClose, children }: BottomSheetProps) {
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
      enableDynamicSizing
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      onDismiss={onClose}
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={[styles.handleIndicator, { backgroundColor: colors.borderStrong }]}
      backgroundStyle={[styles.background, { backgroundColor: colors.surface }]}
      style={styles.sheet}
    >
      <BottomSheetView style={styles.content}>
        {title ? (
          <Text variant="body" numberOfLines={1} style={styles.title}>
            {title}
          </Text>
        ) : null}
        {children}
      </BottomSheetView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    shadowColor: '#000000',
    shadowOpacity: 0.16,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 8 },
    elevation: 16,
  },
  background: {
    borderTopLeftRadius: SHEET_CORNER_RADIUS,
    borderTopRightRadius: SHEET_CORNER_RADIUS,
  },
  handleIndicator: {
    width: 34,
    height: 4,
  },
  content: {
    alignSelf: 'stretch',
    paddingTop: spacing[1.5],
    paddingBottom: spacing[6],
    paddingHorizontal: spacing[4],
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600',
    letterSpacing: -0.5,
    marginBottom: spacing[3],
  },
});

export { BottomSheet };
export default memo(BottomSheet);
