'use client';

import * as React from 'react';
import { useEffect } from 'react';
import { ThemeProvider as NextThemesProvider, useTheme } from 'next-themes';
import { MantineProvider, useMantineColorScheme } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import {
  studioMantineTheme,
  studioCssVariablesResolver,
} from '@presentation/shared/lib/mantineThemeConfig';

function MantineColorSchemeSync() {
  const { resolvedTheme } = useTheme();
  const { setColorScheme } = useMantineColorScheme();

  useEffect(() => {
    if (resolvedTheme === 'dark' || resolvedTheme === 'light') {
      setColorScheme(resolvedTheme);
    }
  }, [resolvedTheme, setColorScheme]);

  return null;
}

export function AppThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props}>
      <MantineProvider
        theme={studioMantineTheme}
        cssVariablesResolver={studioCssVariablesResolver}
        defaultColorScheme="auto"
      >
        <MantineColorSchemeSync />
        <Notifications position="top-right" zIndex={1000} />
        {children}
      </MantineProvider>
    </NextThemesProvider>
  );
}
