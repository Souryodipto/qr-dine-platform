import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        // Attempt to fetch currently logged-in admin or restaurant owner
        const res = await axios.get('/api/auth/me');
        setUser(res.data.user);
      } catch (err) {
        // If not authenticated via cookie, check session storage for a guest customer session
        const storedCustomer = sessionStorage.getItem('customerSession') || localStorage.getItem('customerSession');
        if (storedCustomer) {
          try {
            const parsed = JSON.parse(storedCustomer);
            setUser(parsed.user); // Contains { id, name, phone, role: 'customer', isGuest: true }
          } catch (e) {
            console.error('Failed to parse customer session');
            sessionStorage.removeItem('customerSession');
            localStorage.removeItem('customerSession');
          }
        }
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const loginRestaurant = (userData) => {
    setUser(userData);
  };

  const loginCustomer = (sessionData) => {
    if (sessionData.user.isGuest) {
      sessionStorage.setItem('customerSession', JSON.stringify(sessionData));
    } else {
      localStorage.setItem('customerSession', JSON.stringify(sessionData));
    }
    setUser({ ...sessionData.user, sessionId: sessionData.sessionId || sessionData.token });
  };

  const logout = async () => {
    try {
      if (user?.role !== 'customer') {
        await axios.post('/api/auth/logout');
      }
    } catch (err) {
      console.error(err);
    } finally {
      localStorage.removeItem('customerSession');
      sessionStorage.removeItem('customerSession');
      setUser(null);
      window.location.href = '/';
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginRestaurant, loginCustomer, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
