import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AuthScreen } from './src/screens/AuthScreen';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';

function MainContent() {
  const { user, logout, loading } = useAuth();

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>TransitTrack</Text>
      <Text style={styles.subtitle}>
        Signed in as {user.full_name || user.email} ({user.role})
      </Text>
      <Text style={styles.meta}>API: {API_URL}</Text>
      <Pressable
        style={styles.logoutButton}
        onPress={logout}
        disabled={loading}
      >
        <Text style={styles.logoutText}>Sign Out</Text>
      </Pressable>
      <StatusBar style="light" />
    </View>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    marginBottom: 12,
    textAlign: 'center',
  },
  meta: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 24,
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  logoutText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 15,
  },
});
