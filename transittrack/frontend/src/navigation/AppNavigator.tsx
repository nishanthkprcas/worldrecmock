import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { AnalyticsScreen } from '../screens/AnalyticsScreen';
import { AuthScreen } from '../screens/AuthScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { DishesScreen } from '../screens/DishesScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { WasteEntryScreen } from '../screens/WasteEntryScreen';
import { canViewAnalytics } from '../utils/permissions';

export type RootTabParamList = {
  Dashboard: undefined;
  Dishes: undefined;
  WasteEntry: undefined;
  History: undefined;
  Analytics: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export function AppNavigator() {
  const { user } = useAuth();

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#0f172a',
            borderTopColor: '#1e293b',
          },
          tabBarActiveTintColor: '#38bdf8',
          tabBarInactiveTintColor: '#64748b',
        }}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Dishes" component={DishesScreen} />
        <Tab.Screen
          name="WasteEntry"
          component={WasteEntryScreen}
          options={{ title: 'Waste Entry' }}
        />
        <Tab.Screen name="History" component={HistoryScreen} />
        {canViewAnalytics(user) ? (
          <Tab.Screen name="Analytics" component={AnalyticsScreen} />
        ) : null}
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
