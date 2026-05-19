import AsyncStorage from '@react-native-async-storage/async-storage';

export const loadData = async (key) => {
  try {
    const json = await AsyncStorage.getItem(key);
    return json ? JSON.parse(json) : null;
  } catch {
    return null;
  }
};

export const saveData = async (key, value) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

export const clearAllData = async () => {
  try {
    await AsyncStorage.clear();
  } catch {}
};
