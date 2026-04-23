import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Send, Search, MessageSquare, Circle } from 'lucide-react';
import { Avatar, EmptyState } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';

// Demo conversations (in production, fetch from API)
const DEMO_CONVERSATIONS = [
  { id: 1, name: 'Priya Sharma (TechCorp)', role: 'recruiter', lastMsg: 'We are impressed with your profile!', time: '2h ago', unread: 2, online: true },
  { id: 2, name: 'Rahul Singh (InfSys)', role: 'recruiter', lastMsg: 'Interview scheduled for Monday', time: '1d ago', unread: 0, online: false },
  { id: 3, name: 'Ananya Support', role: 'recruiter', lastMsg: 'Please send your resume', time: '2d ago', unread: 0, online: true },
];

const DEMO_MESSAGES = {
  1: [
    { id: 1, sender: 'them', text: 'Hi! We reviewed your profile and are very impressed.', time: '10:30 AM' },
    { id: 2, sender: 'them', text: 'We have an opening for Senior React Developer that matches your skills perfectly.', time: '10:31 AM' },
    { id: 3, sender: 'me', text: 'Thank you! I would love to learn more about this opportunity.', time: '10:45 AM' },
    { id: 4, sender: 'them', text: 'Great! Can we schedule a 30-minute call this week?', time: '11:00 AM' },
    { id: 5, sender: 'me', text: 'Yes, Wednesday afternoon works for me!', time: '11:15 AM' },
    { id: 6, sender: 'them', text: 'We are impressed with your profile!', time: '2h ago' },
  ],
  2: [
    { id: 1, sender: 'them', text: 'Hello! Great profile. We liked your experience.', time: '2d ago' },
    { id: 2, sender: 'me', text: 'Thank you for reaching out!', time: '2d ago' },
    { id: 3, sender: 'them', text: 'Interview scheduled for Monday at 10 AM.', time: '1d ago' },
  ],
};

export default function MessagesPage() {
  const { user } = useAuth();
  const [activeConv, setActiveConv] = useState(DEMO_CONVERSATIONS[0]);
  const [messages, setMessages] = useState(DEMO_MESSAGES[1] || []);
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');
  const bottomRef = useRef();

  useEffect(() => {
    setMessages(DEMO_MESSAGES[activeConv.id] || []);
  }, [activeConv]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    const msg = { id: Date.now(), sender: 'me', text: newMessage, time: 'now' };
    setMessages(prev => [...prev, msg]);
    setNewMessage('');
    // Also call real API
    // axios.post('/messages', { receiver_id: activeConv.id, content: newMessage });
  };

  const filtered = DEMO_CONVERSATIONS.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gray-900)', letterSpacing: '-0.02em' }}>Messages</h1>
      </div>

      <div className="chat-container">
        {/* Conversations Sidebar */}
        <div className="chat-sidebar">
          {/* Search */}
          <div style={{ padding: '0.875rem', borderBottom: '1px solid var(--gray-100)' }}>
            <div style={{ position: 'relative' }}>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search conversations..."
                style={{ width: '100%', padding: '0.5rem 0.75rem 0.5rem 2.25rem', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius)', fontSize: '0.875rem', outline: 'none', background: 'var(--gray-50)' }}
              />
              <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
            </div>
          </div>

          {/* Conversation List */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {filtered.map(conv => (
              <div
                key={conv.id}
                onClick={() => setActiveConv(conv)}
                style={{
                  padding: '0.875rem 1rem', cursor: 'pointer', display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
                  background: activeConv.id === conv.id ? 'var(--primary-50)' : 'white',
                  borderLeft: activeConv.id === conv.id ? '3px solid var(--primary-600)' : '3px solid transparent',
                  borderBottom: '1px solid var(--gray-50)',
                  transition: 'all 150ms',
                }}
              >
                <div style={{ position: 'relative' }}>
                  <Avatar name={conv.name} size="md" />
                  {conv.online && (
                    <span style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, background: 'var(--green-500)', borderRadius: '50%', border: '2px solid white' }} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                    <p style={{ fontWeight: conv.unread > 0 ? 700 : 600, fontSize: '0.875rem', color: 'var(--gray-900)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {conv.name}
                    </p>
                    <span style={{ fontSize: '0.7rem', color: 'var(--gray-400)', whiteSpace: 'nowrap' }}>{conv.time}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--gray-500)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {conv.lastMsg}
                    </p>
                    {conv.unread > 0 && (
                      <span style={{ background: 'var(--primary-600)', color: 'white', fontSize: '0.65rem', fontWeight: 700, padding: '0.1rem 0.4rem', borderRadius: 999, marginLeft: '0.5rem', flexShrink: 0 }}>
                        {conv.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Main */}
        <div className="chat-main">
          {/* Chat Header */}
          <div style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid var(--gray-200)', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'white' }}>
            <div style={{ position: 'relative' }}>
              <Avatar name={activeConv.name} size="md" />
              {activeConv.online && (
                <span style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, background: 'var(--green-500)', borderRadius: '50%', border: '2px solid white' }} />
              )}
            </div>
            <div>
              <p style={{ fontWeight: 700, color: 'var(--gray-900)', fontSize: '0.9375rem' }}>{activeConv.name}</p>
              <p style={{ fontSize: '0.75rem', color: activeConv.online ? 'var(--green-500)' : 'var(--gray-400)' }}>
                {activeConv.online ? '● Online' : '○ Offline'}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'var(--gray-50)' }}>
            {messages.map(msg => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  justifyContent: msg.sender === 'me' ? 'flex-end' : 'flex-start',
                  animation: 'fadeIn 0.2s ease',
                }}
              >
                {msg.sender !== 'me' && (
                  <Avatar name={activeConv.name} size="sm" style={{ marginRight: '0.5rem', alignSelf: 'flex-end' }} />
                )}
                <div>
                  <div className={`message-bubble ${msg.sender === 'me' ? 'sent' : 'received'}`}>
                    {msg.text}
                  </div>
                  <p style={{ fontSize: '0.65rem', color: 'var(--gray-400)', marginTop: '0.25rem', textAlign: msg.sender === 'me' ? 'right' : 'left' }}>
                    {msg.time}
                  </p>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ padding: '0.875rem 1.25rem', borderTop: '1px solid var(--gray-200)', background: 'white', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <input
              value={newMessage}
              onChange={e => setNewMessage(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
              placeholder="Type a message... (Enter to send)"
              style={{
                flex: 1, padding: '0.625rem 1rem', border: '1.5px solid var(--gray-200)', borderRadius: 'var(--radius-full)',
                fontSize: '0.9375rem', outline: 'none', transition: 'border 150ms', background: 'var(--gray-50)',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--primary-400)'}
              onBlur={e => e.target.style.borderColor = 'var(--gray-200)'}
            />
            <button
              onClick={sendMessage}
              disabled={!newMessage.trim()}
              style={{
                width: 40, height: 40, borderRadius: '50%', border: 'none',
                background: newMessage.trim() ? 'linear-gradient(135deg,var(--primary-600),var(--primary-700))' : 'var(--gray-200)',
                color: 'white', cursor: newMessage.trim() ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 150ms', flexShrink: 0,
              }}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}