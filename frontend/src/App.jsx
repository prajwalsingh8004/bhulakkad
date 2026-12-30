
import { useEffect, useState } from "react";
import {
    Bell, Bot, Send, Plus, Trash2, CalendarDays,
    Clock3, Settings2, Check, Sparkles, Mail,
    CircleCheck, ArrowUpRight, X, MessageSquare,
    LayoutDashboard
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080";

const DEFAULT_EMAIL =
    import.meta.env.VITE_DEFAULT_RECIPIENT_EMAIL ||
    "singhprajwal959@gmail.com";

export default function App() {
    const [reminders, setReminders] = useState([]);
    const [email, setEmail] = useState(
        localStorage.getItem("recipientEmail") || DEFAULT_EMAIL
    );
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [time, setTime] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showSettings, setShowSettings] = useState(false);

    const [messages, setMessages] = useState([
        {
            role: "assistant",
            text: "Hey! I'm your personal reminder assistant. Tell me what you need to remember, and I'll schedule it for you."
        }
    ]);

    async function loadReminders() {
        try {
            const response = await fetch(`${API}/api/reminders`);
            if (!response.ok) throw new Error("Unable to load reminders");
            setReminders(await response.json());
        } catch (e) {
            setError(e.message);
        }
    }

    useEffect(() => {
        loadReminders();
    }, []);

    function saveEmail(value) {
        setEmail(value);
        localStorage.setItem("recipientEmail", value);
    }

    async function createReminder(e) {
        e.preventDefault();
        setError("");

        try {
            const response = await fetch(`${API}/api/reminders`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title,
                    description,
                    reminderTime: time,
                    recipientEmail: email
                })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Could not create reminder");
            }

            setTitle("");
            setDescription("");
            setTime("");
            await loadReminders();

        } catch (e) {
            setError(e.message);
        }
    }

    async function deleteReminder(id) {
        try {
            const response = await fetch(`${API}/api/reminders/${id}`, {
                method: "DELETE"
            });

            if (!response.ok) throw new Error("Delete failed");
            await loadReminders();
        } catch (e) {
            setError(e.message);
        }
    }

    async function completeReminder(id) {
        try {
            const response = await fetch(`${API}/api/reminders/${id}/complete`, {
                method: "PATCH"
            });

            if (!response.ok) throw new Error("Update failed");
            await loadReminders();
        } catch (e) {
            setError(e.message);
        }
    }

    async function sendMessage(e) {
        e.preventDefault();
        if (!message.trim() || loading) return;

        const text = message.trim();

        setMessages(prev => [
            ...prev,
            { role: "user", text }
        ]);

        setMessage("");
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API}/api/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: text,
                    recipientEmail: email
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "AI request failed");
            }

            setMessages(prev => [
                ...prev,
                { role: "assistant", text: data.reply }
            ]);

            if (data.created) await loadReminders();

        } catch (e) {
            setError(e.message);
            setMessages(prev => [
                ...prev,
                {
                    role: "assistant",
                    text: "I couldn't process that request. Please try again."
                }
            ]);
        } finally {
            setLoading(false);
        }
    }

    const pending = reminders.filter(r => !r.completed);
    const completed = reminders.filter(r => r.completed);

    const formatDate = value =>
        new Date(value).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit"
        });

    return (
        <div className="app-shell">

            <aside className="sidebar">
                <div className="logo">
                    <div className="logo-icon"><Bell size={22}/></div>
                    <span>Bhul<span className="logo-light">akkad</span></span>
                </div>

                <div className="side-label">WORKSPACE</div>

                <div className="nav-item active">
                    <LayoutDashboard size={18}/>
                    Overview
                </div>

                <div className="nav-item">
                    <CalendarDays size={18}/>
                    My reminders
                    <span className="nav-count">{pending.length}</span>
                </div>

                <div className="sidebar-bottom">
                    <div className="profile">
                        <div className="avatar">P</div>
                        <div>
                            <strong>Personal workspace</strong>
                            <small>Free plan</small>
                        </div>
                    </div>

                    <button
                        className="settings-link"
                        onClick={() => setShowSettings(!showSettings)}
                    >
                        <Settings2 size={17}/> Settings
                    </button>
                </div>
            </aside>

            <main className="main-content">

                <header className="topbar">
                    <div>
                        <span className="breadcrumb">Workspace /</span>
                        <strong> Overview</strong>
                    </div>

                    <div className="top-actions">
            <span className="system-status">
              <span className="green-dot"/> Assistant active
            </span>
                        <button
                            className="top-avatar"
                            onClick={() => setShowSettings(!showSettings)}
                        >P</button>
                    </div>
                </header>

                <div className="page-content">

                    <section className="welcome">
                        <div>
                            <div className="eyebrow">
                                <Sparkles size={14}/> YOUR PERSONAL PRODUCTIVITY SPACE
                            </div>
                            <h1>Stay on top of <span>everything.</span></h1>
                            <p>Your day, organised. Your reminders, taken care of.</p>
                        </div>

                        <div className="welcome-date">
                            <CalendarDays size={17}/>
                            {new Date().toLocaleDateString("en-IN", {
                                weekday: "long",
                                day: "numeric",
                                month: "long"
                            })}
                        </div>
                    </section>

                    <section className="stats-grid">

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Total reminders</span>
                                <div className="stat-icon blue"><Bell size={18}/></div>
                            </div>
                            <h2>{reminders.length}</h2>
                            <small>All your scheduled tasks</small>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Pending</span>
                                <div className="stat-icon purple"><Clock3 size={18}/></div>
                            </div>
                            <h2>{pending.length}</h2>
                            <small>Waiting to be completed</small>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Completed</span>
                                <div className="stat-icon green"><CircleCheck size={18}/></div>
                            </div>
                            <h2>{completed.length}</h2>
                            <small>Tasks you've finished</small>
                        </div>

                    </section>

                    <section className="workspace-grid">

                        <div className="left-panel">

                            <div className="section-heading">
                                <div>
                                    <h2>Create a reminder</h2>
                                    <p>Choose how you'd like to get started.</p>
                                </div>
                                <Plus size={19}/>
                            </div>

                            <div className="manual-card">
                                <div className="card-heading">
                                    <div className="heading-icon"><CalendarDays size={19}/></div>
                                    <div>
                                        <h3>Manual reminder</h3>
                                        <p>Set every detail yourself</p>
                                    </div>
                                </div>

                                <form onSubmit={createReminder} className="reminder-form">

                                    <label>REMINDER TITLE</label>
                                    <input
                                        placeholder="What do you need to remember?"
                                        value={title}
                                        onChange={e => setTitle(e.target.value)}
                                        required
                                    />

                                    <label>DESCRIPTION <span>OPTIONAL</span></label>
                                    <textarea
                                        placeholder="Add some details..."
                                        value={description}
                                        onChange={e => setDescription(e.target.value)}
                                    />

                                    <label>DATE & TIME</label>
                                    <input
                                        type="datetime-local"
                                        value={time}
                                        onChange={e => setTime(e.target.value)}
                                        required
                                    />

                                    <div className="notification-hint">
                                        <Mail size={16}/>
                                        Email notification to {email}
                                    </div>

                                    <button className="primary-button">
                                        <Plus size={17}/> Create reminder
                                    </button>

                                </form>
                            </div>

                            <div className="reminders-card">
                                <div className="section-heading">
                                    <div>
                                        <h2>Your reminders</h2>
                                        <p>Your scheduled activities</p>
                                    </div>
                                    <span className="count-pill">{reminders.length}</span>
                                </div>

                                {reminders.length === 0 && (
                                    <div className="empty-state">
                                        <Bell size={28}/>
                                        <p>No reminders yet</p>
                                        <small>Your upcoming reminders will appear here.</small>
                                    </div>
                                )}

                                {reminders.map(r => (
                                    <div className="reminder-row" key={r.id}>
                                        <div className="reminder-indicator"/>
                                        <div className="reminder-info">
                                            <strong>{r.title}</strong>
                                            <p>{r.description || "No description"}</p>
                                            <small><Clock3 size={12}/> {formatDate(r.reminderTime)}</small>
                                        </div>

                                        <div className="reminder-actions">
                                            {r.completed ? (
                                                <span className="completed-tag">Completed</span>
                                            ) : (
                                                <button
                                                    className="complete-button"
                                                    title="Mark completed"
                                                    onClick={() => completeReminder(r.id)}
                                                ><Check size={17}/></button>
                                            )}

                                            <button
                                                className="delete-button"
                                                title="Delete reminder"
                                                onClick={() => deleteReminder(r.id)}
                                            ><Trash2 size={16}/></button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                        </div>

                        <div className="right-panel">

                            <div className="ai-card">

                                <div className="ai-header">
                                    <div className="ai-brand">
                                        <div className="ai-icon"><Bot size={22}/></div>
                                        <div>
                                            <h2>AI Assistant</h2>
                                            <p><span className="green-dot"/> Powered by Gemini</p>
                                        </div>
                                    </div>
                                    <Sparkles size={19} className="sparkle"/>
                                </div>

                                <div className="chat-intro">
                                    <div className="intro-orb"><Bot size={27}/></div>
                                    <h3>Hey there! 👋</h3>
                                    <p>What should I remind you about today?</p>
                                </div>

                                <div className="chat-messages">

                                    {messages.map((m, i) => (
                                        <div
                                            key={i}
                                            className={`chat-message ${m.role}`}
                                        >
                                            {m.role === "assistant" && (
                                                <Bot size={16} className="message-icon"/>
                                            )}
                                            <div>{m.text}</div>
                                        </div>
                                    ))}

                                    {loading && (
                                        <div className="chat-message assistant">
                                            <Bot size={16}/>
                                            Thinking...
                                        </div>
                                    )}

                                </div>

                                <form className="chat-form" onSubmit={sendMessage}>
                                    <input
                                        placeholder="Type your reminder..."
                                        value={message}
                                        onChange={e => setMessage(e.target.value)}
                                    />
                                    <button disabled={loading || !message.trim()}>
                                        <Send size={18}/>
                                    </button>
                                </form>

                                <div className="ai-footer">
                                    <Sparkles size={13}/>
                                    Just describe it naturally. I'll handle the rest.
                                </div>

                            </div>

                            <div className="tip-card">
                                <div className="tip-icon"><Sparkles size={18}/></div>
                                <div>
                                    <strong>A little productivity tip</strong>
                                    <p>Try asking: "Remind me every Monday at 9 AM to plan my week."</p>
                                </div>
                            </div>

                            <div className="delivery-card">
                                <div className="delivery-icon"><Mail size={18}/></div>
                                <div>
                                    <strong>Email delivery</strong>
                                    <p>Reminders are sent to your selected email address.</p>
                                </div>
                                <ArrowUpRight size={17}/>
                            </div>

                        </div>

                    </section>

                    {error && (
                        <div className="error-toast">
                            {error}
                            <button onClick={() => setError("")}><X size={16}/></button>
                        </div>
                    )}

                </div>
            </main>

            {showSettings && (
                <div className="modal-backdrop" onClick={() => setShowSettings(false)}>
                    <div className="settings-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-heading">
                            <h2>Notification settings</h2>
                            <button onClick={() => setShowSettings(false)}><X size={19}/></button>
                        </div>

                        <label>DEFAULT RECIPIENT EMAIL</label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => saveEmail(e.target.value)}
                        />

                        <div className="settings-info">
                            <Mail size={17}/>
                            <span>Sender account: singhprajwal959@gmail.com</span>
                        </div>

                        <button
                            className="primary-button"
                            onClick={() => setShowSettings(false)}
                        >
                            Save settings
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}
