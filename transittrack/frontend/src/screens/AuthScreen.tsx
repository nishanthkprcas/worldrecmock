import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { colors, radii, spacing, typography } from '../theme/tokens';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthScreen() {
  const { login, register, loading } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const validate = (): string | null => {
    if (mode === 'register' && fullName.trim().length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 8) {
      return 'Password must be at least 8 characters.';
    }
    return null;
  };

  const handleSubmit = async () => {
    setError(null);
    setInfo(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        const result = await register(email, password, fullName);
        if (result.requiresConfirmation) {
          setInfo(
            result.message ??
              'Account created. Please check your email to confirm.',
          );
          setMode('login');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.title}>TransitTrack</Text>
        <Text style={styles.subtitle}>
          {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
        </Text>

        {error ? <Text style={styles.errorBanner}>{error}</Text> : null}
        {info ? <Text style={styles.infoBanner}>{info}</Text> : null}

        {mode === 'register' ? (
          <Input
            label="Full Name"
            placeholder="Jane Doe"
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
          />
        ) : null}

        <Input
          label="Email"
          placeholder="you@restaurant.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Input
          label="Password"
          placeholder="Minimum 8 characters"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <View style={styles.submitWrapper}>
          <Button
            title={mode === 'login' ? 'Sign In' : 'Create Account'}
            onPress={handleSubmit}
            loading={loading}
          />
        </View>

        <Pressable
          onPress={() => {
            setError(null);
            setInfo(null);
            setMode(mode === 'login' ? 'register' : 'login');
          }}
        >
          <Text style={styles.switchText}>
            {mode === 'login'
              ? "Don't have an account? Register"
              : 'Already have an account? Sign In'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  inner: {
    width: '100%',
    maxWidth: 420,
  },
  title: {
    ...typography.h1,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.caption,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  errorBanner: {
    backgroundColor: colors.dangerBg,
    color: colors.dangerText,
    padding: spacing.md,
    borderRadius: radii.md,
    marginBottom: spacing.md,
    fontSize: 13,
  },
  infoBanner: {
    backgroundColor: colors.successBg,
    color: colors.successText,
    padding: spacing.md,
    borderRadius: radii.md,
    marginBottom: spacing.md,
    fontSize: 13,
  },
  submitWrapper: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  switchText: {
    color: colors.primary,
    textAlign: 'center',
    fontSize: 14,
  },
});
