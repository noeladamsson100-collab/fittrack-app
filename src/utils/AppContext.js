import { createContext, useContext } from 'react';

export const AppContext = createContext({
  logout: async () => {},
  deleteAccount: async () => {},
});

export const useApp = () => useContext(AppContext);
