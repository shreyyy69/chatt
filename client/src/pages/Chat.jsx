import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

let socket;

const Chat = () => {
    const { user, logout, api } = useAuth();
    const [room, setRoom] = useState('General');
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [rooms] = useState(['General', 'Tech', 'Random']);
    const messagesEndRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        socket = io('http://localhost:5000');

        // Join room
        socket.emit('join_room', room);

        // Listen for messages
        socket.on('receive_message', (msg) => {
            setMessages((prev) => [...prev, msg]);
        });

        return () => {
            socket.disconnect();
        };
    }, [room]);

    useEffect(() => {
        // Fetch chat history
        const fetchMessages = async () => {
            try {
                const { data } = await api.get(`/messages/${room}`);
                setMessages(data);
            } catch (error) {
                console.error("Failed to load messages", error);
            }
        };
        fetchMessages();
    }, [room, api]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = (e) => {
        e.preventDefault();
        if (message.trim() && user) {
            const msgData = {
                room,
                text: message,
                sender: user._id, // Send ID, backend will populate
            };

            socket.emit('send_message', msgData);
            setMessage('');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="chat-container" style={{ display: 'flex', height: '100vh', backgroundColor: 'var(--bg-color)' }}>
            {/* Sidebar */}
            <div className="sidebar" style={{ width: '250px', background: 'var(--bg-secondary)', padding: '1rem', borderRight: '1px solid var(--border)' }}>
                <h2 style={{ color: 'var(--accent)', marginBottom: '2rem' }}>chattt</h2>
                <div style={{ marginBottom: '2rem' }}>
                    <h4 style={{ color: 'var(--text-secondary)', marginBottom: '1rem', textTransform: 'uppercase', fontSize: '0.75rem' }}>Rooms</h4>
                    {rooms.map((r) => (
                        <div
                            key={r}
                            onClick={() => setRoom(r)}
                            style={{
                                padding: '0.75rem',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                background: room === r ? 'var(--accent)' : 'transparent',
                                color: room === r ? 'white' : 'var(--text-primary)',
                                marginBottom: '0.5rem'
                            }}
                        >
                            # {r}
                        </div>
                    ))}
                </div>

                <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--success)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold' }}>
                            {user?.username[0].toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600 }}>{user?.username}</span>
                    </div>
                    <button onClick={handleLogout} style={{ background: 'transparent', border: '1px solid var(--error)', color: 'var(--error)', width: '100%', padding: '0.5rem' }}>
                        Logout
                    </button>
                </div>
            </div>

            {/* Chat Area */}
            <div className="chat-area" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className="chat-header" style={{ padding: '1rem 2rem', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
                    <h3 style={{ margin: 0 }}># {room}</h3>
                </div>

                <div className="messages" style={{ flex: 1, padding: '2rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {messages.map((msg, idx) => {
                        const isMe = msg.sender._id === user._id || msg.sender === user._id; // Handle populated vs id
                        const senderName = msg.sender.username || "Unknown";

                        return (
                            <div key={idx} style={{
                                alignSelf: isMe ? 'flex-end' : 'flex-start',
                                maxWidth: '60%',
                            }}>
                                <div style={{
                                    background: isMe ? 'var(--accent)' : 'var(--bg-secondary)',
                                    padding: '0.75rem 1rem',
                                    borderRadius: isMe ? '16px 16px 0 16px' : '16px 16px 16px 0',
                                    color: 'white'
                                }}>
                                    {!isMe && <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', marginBottom: '0.25rem' }}>{senderName}</div>}
                                    {msg.text}
                                </div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.25rem', textAlign: isMe ? 'right' : 'left' }}>
                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                <div className="input-area" style={{ padding: '1.5rem', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)' }}>
                    <form onSubmit={sendMessage} style={{ display: 'flex', gap: '1rem' }}>
                        <input
                            type="text"
                            placeholder={`Message #${room}...`}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            style={{ flex: 1, background: 'var(--bg-color)' }}
                        />
                        <button type="submit" className="btn-primary" style={{ width: 'auto' }}>Send</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Chat;
