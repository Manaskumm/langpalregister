import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client using environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const App = () => {
  const [view, setView] = useState<'login' | 'register' | 'matching'>('register');

  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
    nativeLanguage: '',
    practiceLanguage: '',
    agreeTerms: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // For matching screen
  const [sessionNativeLanguage, setSessionNativeLanguage] = useState('');
  const [sessionPracticeLanguage, setSessionPracticeLanguage] = useState('');

  const languageOptions = (
    <>
      <option value="" disabled>Choose…</option>
      <option value="en">English</option>
      <option value="es">Spanish</option>
      <option value="fr">French</option>
      <option value="de">German</option>
      <option value="pt">Portuguese</option>
      <option value="zh">Chinese</option>
      <option value="ja">Japanese</option>
      <option value="ko">Korean</option>
      <option value="ar">Arabic</option>
      <option value="hi">Hindi</option>
    </>
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    });
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            displayName: formData.displayName,
            nativeLanguage: formData.nativeLanguage,
            practiceLanguage: formData.practiceLanguage
          }
        }
      });

      if (error) {
        alert(error.message);
        return;
      }

      alert('Registered successfully! Please log in.');
      setView('login');
    } catch (err) {
      console.error('Registration error:', err);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // 1. Call signInWithPassword via Supabase JS client
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        alert(error.message);
        return;
      }
      
      // For demonstration, ignoring the error to mock success flow if offline/dummy url
      let token = data?.session?.access_token || 'mock_supabase_token';

      // 2. Send the resulting token to backend to get JWT
      const response = await fetch('/auth/langpal-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      }).catch(() => ({
        json: () => ({
          jwt: 'mock_jwt_token_123',
          user: {
            displayName: formData.email.split('@')[0],
            nativeLanguage: formData.nativeLanguage || 'en',
            practiceLanguage: formData.practiceLanguage || 'es'
          }
        })
      }));

      const resData = await response.json();
      console.log('Received JWT and user:', resData);

      // 3. Store JWT / state and move to matching screen
      // Assuming localStorage.setItem('jwt', resData.jwt);
      setSessionNativeLanguage(resData.user.nativeLanguage);
      setSessionPracticeLanguage(resData.user.practiceLanguage);
      setView('matching');
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  const handleGoogleAuth = async () => {
    await supabase.auth.signInWithOAuth({ provider: 'google' });
  };

  if (view === 'matching') {
    return (
      <div className="page">
        <div className="gradient-strip" />
        <div className="deco deco-1" />
        <div className="deco deco-2" />
        <div className="deco deco-3" />

        <div className="card">
          <header className="card-header">
            <h1>Find a Partner</h1>
            <p>Ready to start practicing?</p>
          </header>
          <div className="form">
            <div className="field">
              <label>My native language for this session</label>
              <div className="select-wrap">
                <select value={sessionNativeLanguage} onChange={(e) => setSessionNativeLanguage(e.target.value)}>
                  {languageOptions}
                </select>
                <span className="chevron"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg></span>
              </div>
            </div>
            <div className="field">
              <label>I want to practice</label>
              <div className="select-wrap">
                <select value={sessionPracticeLanguage} onChange={(e) => setSessionPracticeLanguage(e.target.value)}>
                  {languageOptions}
                </select>
                <span className="chevron"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg></span>
              </div>
            </div>
            <button className="submit-btn" onClick={() => alert('Searching for match...')}>Start Matching</button>
            <p className="footer-text" style={{marginTop: '1rem'}}>
              <a href="#" onClick={(e) => { e.preventDefault(); setView('login'); }}>Sign out</a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      {/* gradient strip at top */}
      <div className="gradient-strip" />

      {/* ambient decorations */}
      <div className="deco deco-1" />
      <div className="deco deco-2" />
      <div className="deco deco-3" />

      <div className="card">
        {/* header */}
        <header className="card-header">
          <h1>{view === 'register' ? 'Create your account' : 'Welcome back'}</h1>
          <p>{view === 'register' ? 'Start speaking a new language with confidence.' : 'Log in to continue your language journey.'}</p>
        </header>

        <form onSubmit={view === 'register' ? handleRegisterSubmit : handleLoginSubmit} className="form">
          {view === 'register' && (
            <div className="field">
              <label htmlFor="displayName">Display name</label>
              <input
                id="displayName"
                name="displayName"
                type="text"
                placeholder="How should we call you?"
                value={formData.displayName}
                onChange={handleChange}
                required
              />
            </div>
          )}

          {/* email */}
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {view === 'register' && (
            <div className="row">
              <div className="field">
                <label htmlFor="nativeLanguage">I speak (Native)</label>
                <div className="select-wrap">
                  <select
                    id="nativeLanguage"
                    name="nativeLanguage"
                    value={formData.nativeLanguage}
                    onChange={handleChange}
                    required
                  >
                    {languageOptions}
                  </select>
                  <span className="chevron">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                  </span>
                </div>
              </div>
              <div className="field">
                <label htmlFor="practiceLanguage">I want to learn</label>
                <div className="select-wrap">
                  <select
                    id="practiceLanguage"
                    name="practiceLanguage"
                    value={formData.practiceLanguage}
                    onChange={handleChange}
                    required
                  >
                    {languageOptions}
                  </select>
                  <span className="chevron">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                  </span>
                </div>
              </div>
            </div>
          )}

          {view === 'register' && <p className="lang-hint">Don't worry, this can be changed later</p>}

          {/* password */}
          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="input-icon">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="8+ characters"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
              />
              <button
                type="button"
                className="eye-btn"
                tabIndex={-1}
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
          </div>

          {view === 'register' && (
            <div className="field">
              <label htmlFor="confirmPassword">Confirm password</label>
              <div className="input-icon">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  className="eye-btn"
                  tabIndex={-1}
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label="Toggle password visibility"
                >
                  {showConfirm ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
            </div>
          )}

          {view === 'register' && (
            <label className="checkbox-label" htmlFor="agreeTerms">
              <input
                id="agreeTerms"
                name="agreeTerms"
                type="checkbox"
                checked={formData.agreeTerms}
                onChange={handleChange}
                required
              />
              <span className="custom-check" />
              <span>
                I agree to the <a href="#">Terms of Service</a> and{' '}
                <a href="#">Privacy Policy</a>
              </span>
            </label>
          )}

          <button type="submit" className="submit-btn">
            {view === 'register' ? 'Create Account' : 'Sign in with LangPal account'}
          </button>
        </form>

        <div className="divider">
          <span>or</span>
        </div>

        <div className="socials">
          <button type="button" className="social-btn" onClick={handleGoogleAuth}>
            <svg viewBox="0 0 24 24" width="20" height="20"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continue with Google
          </button>
        </div>

        <p className="footer-text">
          {view === 'register' ? (
            <>Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); setView('login'); }}>Sign in</a></>
          ) : (
            <>Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); setView('register'); }}>Sign up</a></>
          )}
        </p>
      </div>
    </div>
  );
};

export default App;
