import { useState } from "react";
import { auth } from "../firebase";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  sendPasswordResetEmail
} from "firebase/auth";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentStatus, setSentStatus] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message.replace("Firebase: ", ""));
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!email) {
      alert("Please enter your email address first!");
      return;
    }
    try {
      setLoading(true);
      await sendPasswordResetEmail(auth, email);
      setSentStatus(true);
      alert("Link Sent! IMPORTANT: If you don't see it, please check your SPAM folder.");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="todo-app-wrapper">
      <div className="todo-card">
        <h1 className="main-title">{isLogin ? "Welcome Back" : "New Account"}</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
          {isLogin ? "Sign in to manage your emerald tasks" : "Join the emerald productivity cloud"}
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input 
            type="email" 
            placeholder="Email Address" 
            className="main-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)} 
            required
          />
          
          {isLogin && (
            <div style={{ textAlign: 'right' }}>
              <span className="reset-link" onClick={resetPassword}>
                Forgot Password?
              </span>
            </div>
          )}

          <input 
            type="password" 
            placeholder="Password" 
            className="main-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)} 
            required
          />

          {sentStatus && (
            <p style={{ color: 'var(--accent-light)', fontSize: '12px', textAlign: 'center', background: 'rgba(16,185,129,0.1)', padding: '10px', borderRadius: '8px' }}>
              📩 Link sent! Please check your <strong>SPAM folder</strong>.
            </p>
          )}

          {error && <p style={{ color: '#ef4444', fontSize: '13px', textAlign: 'center' }}>{error}</p>}

          <button type="submit" className="add-btn" style={{ padding: '16px' }} disabled={loading}>
            {loading ? "Please wait..." : (isLogin ? "Sign In" : "Register Now")}
          </button>
        </form>

        <div className="empty-state" style={{ padding: '24px 0 0 0' }}>
          <p className="auth-switch">
            {isLogin ? "Need an account? " : "Already registered? "}
            <span onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? "Create one here" : "Sign in instead"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}