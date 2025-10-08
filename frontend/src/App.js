import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import Landing from './components/Landing';
import Dashboard from './components/Dashboard';
import MealPlanView from './components/MealPlanView';
import '@/App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth context
export const AuthContext = React.createContext();

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionToken, setSessionToken] = useState(null);

  // Configure axios defaults
  useEffect(() => {
    const token = localStorage.getItem('session_token');
    if (token) {
      setSessionToken(token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  // Handle authentication from URL fragment
  useEffect(() => {
    const handleAuth = async () => {
      const fragment = window.location.hash.substring(1);
      const params = new URLSearchParams(fragment);
      const sessionId = params.get('session_id');
      
      if (sessionId) {
        setLoading(true);
        try {
          // Exchange session_id for user data and session_token
          const response = await axios.get(
            'https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data',
            {
              headers: {
                'X-Session-ID': sessionId
              }
            }
          );
          
          const { id, email, name, picture, session_token } = response.data;
          
          // Create session in our backend
          const sessionResponse = await axios.post(`${API}/auth/session`, {
            id,
            email,
            name,
            picture,
            session_token
          });
          
          const userData = sessionResponse.data.user;
          setUser(userData);
          setSessionToken(session_token);
          
          // Store token and set axios header
          localStorage.setItem('session_token', session_token);
          axios.defaults.headers.common['Authorization'] = `Bearer ${session_token}`;
          
          // Clean URL
          window.history.replaceState({}, document.title, '/');
          
          toast.success(`Welcome, ${userData.name}!`);
          
        } catch (error) {
          console.error('Authentication error:', error);
          toast.error('Authentication failed. Please try again.');
        }
        setLoading(false);
      } else {
        // Check existing session
        await checkSession();
      }
    };
    
    handleAuth();
  }, []);

  const checkSession = async () => {
    const token = localStorage.getItem('session_token');
    if (token) {
      try {
        const response = await axios.get(`${API}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setUser(response.data);
      } catch (error) {
        console.error('Session check failed:', error);
        localStorage.removeItem('session_token');
        delete axios.defaults.headers.common['Authorization'];
      }
    }
    setLoading(false);
  };

  const login = () => {
    const redirectUrl = encodeURIComponent(window.location.origin + '/');
    window.location.href = `https://auth.emergentagent.com/?redirect=${redirectUrl}`;
  };

  const logout = async () => {
    try {
      await axios.post(`${API}/auth/logout`);
    } catch (error) {
      console.error('Logout error:', error);
    }
    
    setUser(null);
    setSessionToken(null);
    localStorage.removeItem('session_token');
    delete axios.defaults.headers.common['Authorization'];
    toast.success('Logged out successfully');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-emerald-700 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, sessionToken }}>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route 
              path="/" 
              element={user ? <Navigate to="/dashboard" replace /> : <Landing />} 
            />
            <Route 
              path="/dashboard" 
              element={user ? <Dashboard /> : <Navigate to="/" replace />} 
            />
            <Route 
              path="/meal-plan/:id" 
              element={user ? <MealPlanView /> : <Navigate to="/" replace />} 
            />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" richColors />
      </div>
    </AuthContext.Provider>
  );
}

export default App;
