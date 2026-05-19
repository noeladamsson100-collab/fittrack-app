import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import OnboardingScreen from './src/screens/OnboardingScreen';
import { loadData, saveData, clearAllData } from './src/utils/storage';
import { AppContext } from './src/utils/AppContext';

export default function App() {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    loadData('onboardingComplete').then(val => {
      setOnboarded(!!val);
      setReady(true);
    });
  }, []);

  const logout = async () => {
    await saveData('onboardingComplete', false);
    setOnboarded(false);
  };

  const deleteAccount = async () => {
    await clearAllData();
    setOnboarded(false);
  };

  if (!ready) return null;

  return (
    <AppContext.Provider value={{ logout, deleteAccount }}>
      <SafeAreaProvider>
        {onboarded
          ? <AppNavigator />
          : <OnboardingScreen onComplete={() => setOnboarded(true)} />
        }
        <StatusBar style="auto" />
      </SafeAreaProvider>
    </AppContext.Provider>
  );
}
