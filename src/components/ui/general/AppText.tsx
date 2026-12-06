import { StyleSheet, Text, type TextProps } from 'react-native';
import { ThemeColor, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type TAppTextProps = TextProps & {
  type?: keyof typeof Typography;
  themeColor?: ThemeColor;
};

export default function AppText({ style, type = 'default', themeColor, ...rest }: TAppTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, Typography[type], style]} {...rest} />;
}
