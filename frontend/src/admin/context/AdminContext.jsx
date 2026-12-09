import React, { createContext, useContext } from 'react';

const AdminContext = createContext({
  consoleVersion: 'v2.4.0-pro',
});

export const AdminProvider = ({ children }) => {
  return (
    <AdminContext.Provider value={{ consoleVersion: 'v2.4.0-pro' }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => useContext(AdminContext);

