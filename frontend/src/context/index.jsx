import React, { createContext, useContext } from 'react';

// Context wrapper for global configurations and extensions
const AppConfigContext = createContext({
  storeName: 'AURELIUS SARTORIAL',
  tagline: 'Contemporary Menswear & Bespoke Tailoring',
});

export const AppConfigProvider = ({ children }) => {
  return (
    <AppConfigContext.Provider
      value={{
        storeName: 'AURELIUS SARTORIAL',
        tagline: 'Contemporary Menswear & Bespoke Tailoring',
      }}
    >
      {children}
    </AppConfigContext.Provider>
  );
};

export const useAppConfig = () => useContext(AppConfigContext);

