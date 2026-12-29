import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getAccessToken, setAccessToken } from '../utils/api';
import { ROLES } from '../data/constants';

const AuthContext = createContext(null);

function signupPayload(formData) {
  return {
    name: formData.name,
    email: formData.email,
    phone: formData.phone,
    role: formData.role,
    password: formData.password,
    department: formData.role === ROLES.STUDENT ? formData.department : undefined,
    companyName: formData.role === ROLES.INDUSTRY ? formData.companyName : undefined,
    industryFields:
      formData.role === ROLES.INDUSTRY ? formData.industryFields || [] : undefined,
    college: formData.role === ROLES.STUDENT ? formData.college : undefined,
    requestedCollegeName:
      formData.role === ROLES.STUDENT && formData.college === '__other__'
        ? formData.requestedCollegeName
        : undefined,
    requestedCollegeEmail:
      formData.role === ROLES.STUDENT && formData.college === '__other__'
        ? formData.requestedCollegeEmail
        : undefined,
  };
}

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
  const [ready, setReady] = useState(false);

  const hydrateSession = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setReady(true);
      return;
    }
    try {
      const profile = await api.me();
      setUser(profile);
    } catch {
      setAccessToken('');
      setUser(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  const login = useCallback(async (email, password, role) => {
    try {
      const res = await api.login(email, password, role);
      setAccessToken(res.accessToken);
      setUser(res.user);
      return { ok: true, user: res.user };
    } catch (err) {
      return { ok: false, error: err.message || 'Invalid credentials' };
    }
  }, []);

  const signup = useCallback(async (formData) => {
    if (formData.role === ROLES.ADMIN) {
      return { ok: false, error: 'Admin signup is not allowed' };
    }
    try {
      const res = await api.signup(signupPayload(formData));
      return { ok: true, verification: res };
    } catch (err) {
      return { ok: false, error: err.message || 'Could not send verification code' };
    }
  }, []);

  const resendSignupOtp = useCallback(async (email) => {
    try {
      const res = await api.resendSignupOtp(email);
      return { ok: true, verification: res };
    } catch (err) {
      return { ok: false, error: err.message || 'Could not resend verification code' };
    }
  }, []);

  const verifySignupOtp = useCallback(async (email, code) => {
    try {
      const res = await api.verifySignupOtp(email, code);
      setAccessToken(res.accessToken);
      setUser(res.user);
      return { ok: true, user: res.user };
    } catch (err) {
      return { ok: false, error: err.message || 'Could not verify signup code' };
    }
  }, []);

  const logout = useCallback(() => {
    setAccessToken('');
    setUser(null);
  }, []);

  const updateUser = useCallback((profile) => {
    setUser(profile);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        login,
        signup,
        resendSignupOtp,
        verifySignupOtp,
        logout,
        refreshUser: hydrateSession,
        updateUser,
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
