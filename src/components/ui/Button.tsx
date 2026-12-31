import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '~/lib/utils';
import { TextClassContext, TextStyleContext } from './text-class-context';
import { useTheme } from '~/theme/ThemeContext';
import { radius } from '~/theme/radius';
import { spacing } from '~/theme/spacing';
import { typography } from '~/theme/typography';
import type { ColorTheme } from '~/theme/colors';

// Inspirado em @react-native-reusables/cli add button (cva + TextClassContext + Pressable).
// Classes enxutas: sem breakpoints sm:, pseudo-classes active:/group-active:
// nem sombras (inconsistentes no native). Tamanho, cor e feedback são garantidos
// pelos estilos com tokens NOOK abaixo, que têm precedência sobre o className.
const buttonVariants = cva(
  cn(
    'group shrink-0 flex-row items-center justify-center gap-2 rounded-md',
    Platform.select({
      web: "focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive whitespace-nowrap outline-none transition-all focus-visible:ring-[3px] disabled:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    })
  ),
  {
    variants: {
      variant: {
        default: 'bg-primary',
        destructive: 'bg-destructive',
        outline: 'border border-border bg-background',
        secondary: 'bg-secondary',
        ghost: '',
        link: '',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 gap-1.5 px-3',
        lg: 'h-11 px-6',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

const buttonTextVariants = cva(
  cn('text-sm font-medium', Platform.select({ web: 'pointer-events-none transition-colors' })),
  {
    variants: {
      variant: {
        default: 'text-primary-foreground',
        destructive: 'text-white',
        outline: '',
        secondary: '',
        ghost: '',
        link: 'text-primary underline',
      },
      size: {
        default: '',
        sm: '',
        lg: '',
        icon: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>;
type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>['size']>;

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    borderRadius: radius.md,
    gap: spacing[2],
  },
  default: {
    height: 40,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
  },
  sm: {
    height: 36,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    gap: spacing[1.5],
  },
  lg: {
    height: 44,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[2],
  },
  icon: {
    height: 40,
    width: 40,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  text: {
    fontSize: typography.sizes.md,
    lineHeight: 20,
    fontWeight: typography.weights.semibold,
  },
});

function getVariantStyle(variant: ButtonVariant, colors: ColorTheme): ViewStyle {
  switch (variant) {
    case 'destructive':
      return { backgroundColor: colors.danger };
    case 'outline':
      return {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
      };
    case 'secondary':
      return { backgroundColor: colors.secondary };
    case 'ghost':
    case 'link':
      return { backgroundColor: 'transparent' };
    default:
      return { backgroundColor: colors.primary };
  }
}

function getPressedStyle(variant: ButtonVariant, colors: ColorTheme): ViewStyle {
  switch (variant) {
    case 'destructive':
      return { backgroundColor: colors.dangerDark, opacity: 0.88 };
    case 'outline':
    case 'secondary':
      return { backgroundColor: colors.surfaceHover };
    case 'ghost':
      return { backgroundColor: colors.primaryMuted };
    case 'link':
      return { opacity: 0.7 };
    default:
      return { backgroundColor: colors.primaryHover };
  }
}

function getTextColor(variant: ButtonVariant, colors: ColorTheme): string {
  switch (variant) {
    case 'default':
    case 'destructive':
      return colors.onPrimary;
    case 'link':
      return colors.primary;
    default:
      return colors.textPrimary;
  }
}

type ButtonProps = React.ComponentProps<typeof Pressable> &
  React.RefAttributes<typeof Pressable> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
  };

function Button({
  className,
  variant,
  size,
  loading,
  disabled,
  style,
  children,
  ...props
}: ButtonProps) {
  const { colors } = useTheme();
  const resolvedVariant: ButtonVariant = variant ?? 'default';
  const resolvedSize: ButtonSize = size ?? 'default';
  const isInactive = disabled || loading;
  const isDarkFill = resolvedVariant === 'default' || resolvedVariant === 'destructive';
  const textStyle: TextStyle = {
    ...styles.text,
    color: getTextColor(resolvedVariant, colors),
    ...(resolvedVariant === 'link' ? { textDecorationLine: 'underline' as const } : null),
  };

  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant, size })}>
      <TextStyleContext.Provider value={textStyle}>
        <Pressable
          className={cn(buttonVariants({ variant, size }), isInactive && 'opacity-50', className)}
          role="button"
          disabled={isInactive}
          accessibilityState={{ disabled: isInactive, busy: loading }}
          style={({ pressed }) => [
            styles.base,
            styles[resolvedSize],
            getVariantStyle(resolvedVariant, colors),
            pressed && !isInactive ? getPressedStyle(resolvedVariant, colors) : null,
            isInactive ? { opacity: 0.5 } : null,
            style as StyleProp<ViewStyle>,
          ]}
          {...props}
        >
          {loading ? (
            <ActivityIndicator color={isDarkFill ? colors.onPrimary : colors.textPrimary} />
          ) : (
            children
          )}
        </Pressable>
      </TextStyleContext.Provider>
    </TextClassContext.Provider>
  );
}

export { Button, buttonTextVariants, buttonVariants };
export type { ButtonProps };
