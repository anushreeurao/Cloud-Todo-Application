import Auth from "./components/Auth";
import Todo from "./components/Todo";
import { auth } from "./firebase";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // This listener automatically detects if a user is already logged in
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div style={{ 
        height: '100vh', 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        background: '#09090b',
        color: '#fafafa',
        fontFamily: "'Outfit', sans-serif"
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="loader-spinner"></div>
          <p style={{ marginTop: '20px', opacity: 0.6, fontSize: '14px', letterSpacing: '1px' }}>
            RESUMING SESSION...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {user ? <Todo user={user} /> : <Auth />}
    </div>
  );
}

export default App;