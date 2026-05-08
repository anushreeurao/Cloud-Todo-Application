import { useEffect, useState, useMemo } from "react";
import { db, auth } from "../firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  onSnapshot,
  query,
  where
} from "firebase/firestore";
import { signOut, updatePassword } from "firebase/auth";

export default function Todo({ user }) {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "tasks"), where("uid", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const taskData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTasks(taskData.sort((a, b) => a.completed - b.completed));
      setLoading(false);
    }, () => setLoading(false));
    return () => unsubscribe();
  }, [user]);

  // OPTIMIZATION: Memoize filtered tasks to prevent lag during search
  const filteredTasks = useMemo(() => {
    return tasks.filter(t => t.text.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [tasks, searchQuery]);

  // OPTIMIZATION: Memoize progress calculation
  const progress = useMemo(() => {
    if (tasks.length === 0) return 0;
    return Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100);
  }, [tasks]);

  const addTask = async (e) => {
    e.preventDefault();
    if (!task.trim()) return;
    const currentTask = task;
    setTask(""); // Instant UI feedback
    try {
      await addDoc(collection(db, "tasks"), {
        text: currentTask,
        completed: false,
        uid: user.uid,
        createdAt: new Date()
      });
    } catch (err) { alert(err.message); }
  };

  const deleteTask = async (id) => {
    try { await deleteDoc(doc(db, "tasks", id)); } catch (err) { alert("Delete failed"); }
  };

  const toggleComplete = async (id, completed) => {
    try { await updateDoc(doc(db, "tasks", id), { completed: !completed }); } catch (err) { console.error(err); }
  };

  const saveEdit = async (id) => {
    if (!editText.trim()) { setEditingId(null); return; }
    try {
      await updateDoc(doc(db, "tasks", id), { text: editText });
      setEditingId(null);
    } catch (err) { alert("Edit failed"); }
  };

  return (
    <div className="todo-app-wrapper">
      <div className="todo-card">
        <div className="app-header">
          <div className="user-info">
            <div className="avatar">{user?.email?.charAt(0).toUpperCase()}</div>
            <div className="welcome">
              <span>CLOUD SYNC ACTIVE</span>
              <strong>{user?.email?.split('@')[0]}</strong>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="logout-pill" onClick={() => setShowSettings(!showSettings)}>{showSettings ? "Back" : "Settings"}</button>
            <button className="logout-pill danger" onClick={() => signOut(auth)}>Logout</button>
          </div>
        </div>

        {showSettings ? (
          <div className="settings-panel">
            <h3>Security</h3>
            <input type="password" placeholder="New Password" className="main-input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={{ margin: '15px 0', width: '100%' }} />
            <button className="add-btn" style={{ width: '100%', padding: '14px' }} onClick={() => {
               if (newPassword.length < 6) { alert("Min 6 chars"); return; }
               updatePassword(auth.currentUser, newPassword).then(() => { alert("Updated!"); setShowSettings(false); }).catch(e => alert(e.message));
            }}>Update Password</button>
          </div>
        ) : (
          <>
            <h1 className="main-title">Emerald Tasks</h1>
            <div className="progress-section">
              <div className="progress-labels">
                <span>Task Progress</span>
                <span>{progress}%</span>
              </div>
              <div className="progress-bar-bg"><div className="progress-bar-fill" style={{ width: `${progress}%` }}></div></div>
            </div>

            <div className="controls-row">
              <input className="search-input" placeholder="Search tasks..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>

            <form onSubmit={addTask} className="add-task-form">
              <input value={task} onChange={(e) => setTask(e.target.value)} placeholder="What needs doing?" className="main-input" />
              <button type="submit" className="add-btn">Add</button>
            </form>

            <div className="task-container">
              {loading ? <div className="loader-spinner"></div> : filteredTasks.map(t => (
                <div key={t.id} className={`task-row ${t.completed ? 'is-completed' : ''}`}>
                  {editingId === t.id ? (
                    <div className="edit-mode">
                      <input className="edit-input" value={editText} onChange={(e) => setEditText(e.target.value)} autoFocus />
                      <button className="save-btn" onClick={() => saveEdit(t.id)}>✓</button>
                      <button className="save-btn" style={{ background: '#334155' }} onClick={() => setEditingId(null)}>✕</button>
                    </div>
                  ) : (
                    <>
                      <div className={`checkbox ${t.completed ? 'checked' : ''}`} onClick={() => toggleComplete(t.id, t.completed)}>
                        {t.completed && "✓"}
                      </div>
                      <div className="task-content"><span className="task-text">{t.text}</span></div>
                      <div className="task-actions">
                        <button className="action-btn" onClick={() => { setEditingId(t.id); setEditText(t.text); }}>✎</button>
                        <button className="action-btn delete" onClick={() => deleteTask(t.id)}>✕</button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}