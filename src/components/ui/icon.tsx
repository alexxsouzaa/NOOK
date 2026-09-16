import { TextClassContext } from './text-class-context';
import { cn } from '../../lib/utils';
import type { LucideIcon, LucideProps } from 'lucide-react-native';
import { cssInterop } from 'nativewind';
import * as React from 'react';
import { useTheme } from '../../theme/ThemeContext';

type IconProps = LucideProps & {
  as: LucideIcon;
} & React.RefAttributes<LucideIcon>;

function IconImpl({ as: IconComponent, ...props }: IconProps) {
  return <IconComponent {...props} />;
}

cssInterop(IconImpl, {
  className: {
    target: 'style',
    nativeStyleToProp: {
      height: 'size',
      width: 'size',
    },
  },
});

/**
 * Wrapper para ícones Lucide com suporte a `className` do NativeWind via `cssInterop`.
 * A cor padrão vem dos tokens do tema (`colors.textPrimary`); use `color` para sobrescrever.
 */
function Icon({ as: IconComponent, className, size = 14, color, ...props }: IconProps) {
  const { colors } = useTheme();
  const textClass = React.useContext(TextClassContext);
  return (
    <IconImpl
      as={IconComponent}
      className={cn(textClass, className)}
      size={size}
      color={color ?? colors.textPrimary}
      {...props}
    />
  );
}

export { Icon };
