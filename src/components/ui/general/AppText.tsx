import { StyleSheet, Text, type TextProps } from 'react-native';
import { ThemeColor, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type TAppTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};

export default function AppText({ style, type = 'default', themeColor, ...rest }: TAppTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  small: Typography.small,
  smallBold: Typography.smallBold,
  default: Typography.default,
  title: Typography.title,
  subtitle: Typography.subtitle,
  link: Typography.link,
  linkPrimary: {
    ...Typography.link,
    color: '#3c87f7',
  },
  code: Typography.code,
});
