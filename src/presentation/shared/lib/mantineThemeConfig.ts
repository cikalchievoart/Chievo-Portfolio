import { createTheme, type CSSVariablesResolver, type MantineColorsTuple } from '@mantine/core';

const terracotta: MantineColorsTuple = [
  '#fdf3ef',
  '#f8e2d8',
  '#f1c2ae',
  '#e99f80',
  '#e85d2f',
  '#d2491d',
  '#b83b14',
  '#9d300f',
  '#81260c',
  '#661d09',
];

export const studioMantineTheme = createTheme({
  primaryColor: 'terracotta',
  primaryShade: { light: 6, dark: 4 },
  colors: {
    terracotta,
  },
  fontFamily: '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontFamilyMonospace: '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  defaultRadius: 'md',
  focusRing: 'auto',
});

export const studioCssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    '--mantine-color-body': '#F6F4EF',
    '--mantine-color-text': '#141619',
    '--mantine-color-dimmed': '#525A65',
    '--mantine-color-default': '#FFFFFF',
    '--mantine-color-default-hover': '#ECE8DF',
    '--mantine-color-default-border': 'rgba(20, 22, 25, 0.16)',
  },
  dark: {
    '--mantine-color-body': '#111315',
    '--mantine-color-text': '#F3F2EE',
    '--mantine-color-dimmed': '#9AA2AC',
    '--mantine-color-default': '#181B1F',
    '--mantine-color-default-hover': '#20242A',
    '--mantine-color-default-border': 'rgba(243, 242, 238, 0.16)',
  },
});
