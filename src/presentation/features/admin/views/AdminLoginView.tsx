'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Alert, Badge, Button, Paper, PasswordInput, TextInput } from '@mantine/core';
import AppThemeToggle from '@presentation/shared/ui/AppThemeToggle';
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  AlertTriangleIcon,
} from '@presentation/shared/ui/AppIcons';

export default function AdminLoginView() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || 'Authentication failed. Check your email and password.');
        setLoading(false);
        return;
      }

      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      setError('Unable to reach the server. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F4EF] dark:bg-[#111315] text-[#141619] dark:text-[#F3F2EE] flex flex-col justify-between p-4 sm:p-6">
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-md text-xs font-medium text-[#373D45] dark:text-[#C7CCD1] hover:text-[#141619] dark:hover:text-[#F3F2EE] hover:bg-[#ECE8DF] dark:hover:bg-[#181B1F] transition-colors"
        >
          <span>Back to Portfolio</span>
        </Link>
        <AppThemeToggle variant="segmented" />
      </div>

      <main className="w-full max-w-md mx-auto my-8">
        <Paper
          withBorder
          radius="md"
          shadow="sm"
          className="bg-[#FFFFFF] dark:bg-[#181B1F] border-[#141619]/15 dark:border-[#F3F2EE]/15 p-6 sm:p-8"
        >
          <div className="mb-7 space-y-2">
            <Badge
              variant="light"
              color="terracotta"
              radius="sm"
              className="font-mono text-[11px] uppercase tracking-wider bg-[#ECE8DF] dark:bg-[#20242A] text-[#A3320F] dark:text-[#F4784E]"
            >
              Portfolio Admin
            </Badge>
            <h1 className="text-2xl font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]">
              Sign in to Dashboard
            </h1>
            <p className="text-sm text-[#525A65] dark:text-[#9AA2AC]">
              Manage projects, profile, gallery, and analytics.
            </p>
          </div>

          {error && (
            <Alert
              role="alert"
              variant="light"
              color="red"
              radius="md"
              icon={<AlertTriangleIcon className="w-4 h-4 shrink-0" />}
              className="mb-6 border border-[#B91C1C]/30 bg-[#FEE2E2]/70 dark:bg-[#7F1D1D]/30 text-[#991B1B] dark:text-[#FCA5A5]"
            >
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <TextInput
              id="admin-email"
              label="Email Address"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
              placeholder="admin@cikalchievo.my.id"
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] placeholder:text-[#525A65] dark:placeholder:text-[#9AA2AC]',
              }}
            />

            <PasswordInput
              id="admin-password"
              label="Password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              placeholder="Enter your password"
              visibilityToggleIcon={({ reveal }) =>
                reveal ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />
              }
              visibilityToggleButtonProps={{
                'aria-label': 'Toggle password visibility',
                style: { minWidth: 44, minHeight: 44 },
              }}
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
                innerInput:
                  'text-[#141619] dark:text-[#F3F2EE] placeholder:text-[#525A65] dark:placeholder:text-[#9AA2AC]',
              }}
            />

            <Button
              type="submit"
              fullWidth
              loading={loading}
              rightSection={!loading ? <ArrowRightIcon className="w-4 h-4" /> : undefined}
              styles={{ root: { minHeight: 44 } }}
              className="bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315] text-sm font-semibold"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
        </Paper>
      </main>

      <footer className="w-full max-w-5xl mx-auto text-center text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
        Cikal Chievo Arment &middot; Portfolio CMS
      </footer>
    </div>
  );
}
