import React, { useState } from 'react'
import FileUpload from './components/FileUpload'
import { Lock, Key } from 'lucide-react'
import './App.css'

function App() {
  const [token, setToken] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState('');

  const REQD_TOKEN = import.meta.env.VITE_SAKAI_TOKEN || 'sakai-rahasia-2024';

  const handleLogin = (e) => {
    e.preventDefault();
    if (token === REQD_TOKEN) {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Invalid Secret Key');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setToken('');
  };

  return (
    <div className="app-container">
      <div className="background-glow"></div>
      <div className="glass-card">
        <header className="header">
          <h1 className="title">SAKAI Ingestion</h1>
          <p className="subtitle">Securely feed your AI knowledge base</p>
        </header>
        
        <main className="main-content">
          {!isAuthenticated ? (
            <div className="login-container">
              <div className="icon-container">
                <Lock size={48} />
              </div>
              <form onSubmit={handleLogin} className="login-form">
                <div className="input-group">
                  <Key size={20} className="input-icon" />
                  <input 
                    type="password" 
                    placeholder="Enter Secret Key" 
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    className="login-input"
                  />
                </div>
                <button type="submit" className="login-button">Unlock Access</button>
                {error && <p className="status-message error">{error}</p>}
              </form>
            </div>
          ) : (
            <FileUpload authToken={token} onLogout={handleLogout} />
          )}
        </main>
        
        <footer className="footer">
          <p>© 2026 SAKAI AI Assistant</p>
        </footer>
      </div>
    </div>
  )
}

export default App
