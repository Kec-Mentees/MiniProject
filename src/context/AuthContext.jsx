import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DATA_UPDATED_EVENT,
  generateId,
  getSessionUser,
  getUsers,
  isStorageCorrupted,
  resetDemoData,
  saveUsers,
  seedDatabaseIfEmpty,
  setSessionUser,
} from '../utils/storage';
import { trimText } from '../utils/validators';
import { ROLES } from '../data/constants';

const AuthContext = createContext(null);

export function getRoleHomePath(role) {
  switch (role) {
    case ROLES.CITIZEN:
      return '/citizen/my-problems';
    case ROLES.ADMIN:
      return '/admin/dashboard';
    case ROLES.STUDENT:
      return '/student/browse';
    case ROLES.INDUSTRY:
      return '/industry/browse';
    default:
      return '/';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [storageError, setStorageError] = useState(false);
  const [ready, setReady] = useState(false);

  const syncFromStorage = useCallback(() => {
    try {
      seedDatabaseIfEmpty();
      if (isStorageCorrupted()) {
        setStorageError(true);
        setUser(null);
      } else {
        setStorageError(false);
        setUser(getSessionUser());
      }
    } catch {
      setStorageError(true);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    syncFromStorage();
    const onStorage = () => syncFromStorage();
    const onDataUpdated = () => {
      if (!isStorageCorrupted()) {
        setStorageError(false);
        setUser(getSessionUser());
      }
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(DATA_UPDATED_EVENT, onDataUpdated);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(DATA_UPDATED_EVENT, onDataUpdated);
    };
  }, [syncFromStorage]);

  const login = useCallback((email, password, role) => {
    const cleanEmail = trimText(email).toLowerCase();
    const users = getUsers();
    const emailUser = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (emailUser?.removed) {
      return { ok: false, error: 'This account has been removed by the admin' };
    }
    const matched = users.find(
      (u) =>
        u.email.toLowerCase() === cleanEmail &&
        u.password === password &&
        u.role === role
    );
    if (!matched) {
      return { ok: false, error: 'Invalid credentials' };
    }
    if (matched.removed) {
      return { ok: false, error: 'This account has been removed by the admin' };
    }
    setSessionUser(matched);
    setUser(matched);
    return { ok: true, user: matched };
  }, []);

  const signup = useCallback((formData) => {
    if (formData.role === ROLES.ADMIN) {
      return { ok: false, error: 'Admin signup is not allowed' };
    }
    const cleanEmail = trimText(formData.email).toLowerCase();
    const cleanPhone = trimText(formData.phone);
    const cleanName = trimText(formData.name);

    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists' };
    }
    if (users.some((u) => u.phone === cleanPhone)) {
      return { ok: false, error: 'This phone number is already registered' };
    }

    const newUser = {
      id: generateId('usr'),
      name: cleanName,
      email: cleanEmail,
      password: formData.password,
      phone: cleanPhone,
      role: formData.role,
      createdAt: new Date().toISOString(),
    };

    if (formData.role === ROLES.STUDENT) {
      newUser.department = formData.department;
    } else if (formData.role === ROLES.INDUSTRY) {
      newUser.companyName = trimText(formData.companyName);
      newUser.industryFields = formData.industryFields || [];
    }

    saveUsers([...users, newUser]);
    setSessionUser(newUser);
    setUser(newUser);
    return { ok: true, user: newUser };
  }, []);

  const logout = useCallback(() => {
    setSessionUser(null);
    setUser(null);
  }, []);

  const handleResetDemo = useCallback(() => {
    const res = resetDemoData();
    if (res.ok) {
      setSessionUser(null);
      setUser(null);
      setStorageError(false);
    }
    return res;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        storageError,
        login,
        signup,
        logout,
        handleResetDemo,
        getRoleHomePath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
