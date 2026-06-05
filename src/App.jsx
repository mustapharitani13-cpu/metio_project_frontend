import { useEffect, useState, useRef } from "react";
import axios from "axios";
import Auth from "./components/Auth";
import "./App.css";

const API_URL = "https://metio-project-backend-1.onrender.com";

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function App() {
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Load chats
  const loadChats = async () => {
    if (!loggedInUser) return;
    try {
      const res = await axios.get(`${API_URL}/chats/${loggedInUser.user_id}`);
      setChats(res.data.chats);
      if (!activeChatId && res.data.chats.length > 0) {
        setActiveChatId(res.data.chats[0].chat_id);
      }
    } catch (err) {
      console.error("Error loading chats:", err);
    }
  };

  // Load messages for active chat
  const loadMessages = async (chatId) => {
    if (!chatId) return;
    try {
      const res = await axios.get(`${API_URL}/messages/${chatId}`);
      const msgs = (res.data.messages || []).map((m) => ({
        ...m,
        time: "",
      }));
      setMessages(msgs);
    } catch (err) {
      console.error("Error loading messages:", err);
    }
  };

  // Create new chat
  const createNewChat = async () => {
    try {
      const res = await axios.post(`${API_URL}/new-chat`, { 
        title: "New Chat",
        user_id: loggedInUser.user_id
      });
      setChats([res.data, ...chats]);
      setActiveChatId(res.data.chat_id);
      setMessages([]);
      inputRef.current?.focus();
    } catch (err) {
      console.error("Error creating chat:", err);
    }
  };

  // Delete a chat
  const deleteChat = async (e, chatId) => {
    e.stopPropagation(); // Don't select the chat when clicking delete
    if (!window.confirm("Delete this conversation?")) return;
    try {
      await axios.delete(`${API_URL}/chat/${chatId}`);
      const remaining = chats.filter((c) => c.chat_id !== chatId);
      setChats(remaining);
      if (activeChatId === chatId) {
        if (remaining.length > 0) {
          setActiveChatId(remaining[0].chat_id);
        } else {
          setActiveChatId(null);
          setMessages([]);
        }
      }
    } catch (err) {
      console.error("Error deleting chat:", err);
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!inputText.trim() || !activeChatId || isTyping) return;

    const userMessage = { sender: "user", text: inputText, time: formatTime() };
    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsTyping(true);

    try {
      const res = await axios.post(`${API_URL}/chat/${activeChatId}`, {
        text: userMessage.text,
      });
      const botReply = res.data.reply;
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: botReply, time: formatTime() },
      ]);
      // Refresh chat list to update titles
      loadChats();
      // Refresh again after delay to get auto-generated title
      setTimeout(() => loadChats(), 2000);
    } catch (err) {
      console.error("Error sending message:", err);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Connection error... Please try again.", time: formatTime() },
      ]);
    } finally {
      setIsTyping(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Quick chip click
  const handleChipClick = (text) => {
    setInputText(text);
    setTimeout(() => {
      sendMessage();
    }, 100);
  };

  useEffect(() => {
    if (loggedInUser) {
      loadChats();
    }
  }, [loggedInUser]);

  useEffect(() => {
    if (activeChatId) loadMessages(activeChatId);
  }, [activeChatId]);

  const hasMessages = messages.length > 0;

  if (!loggedInUser) {
    return <Auth onLogin={(userData) => setLoggedInUser(userData)} />;
  }

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-title">Conversations</div>
          <button className="new-chat-btn" onClick={createNewChat}>
            <span>+</span> <span>New Chat</span>
          </button>
        </div>
        <div className="chat-list">
          {chats.map((chat) => (
            <div
              key={chat.chat_id}
              className={`chat-item ${chat.chat_id === activeChatId ? "active" : ""}`}
              onClick={() => setActiveChatId(chat.chat_id)}
            >
              <span className="chat-item-title">{chat.title || "Untitled"}</span>
              <button
                className="chat-delete-btn"
                onClick={(e) => deleteChat(e, chat.chat_id)}
                title="Delete conversation"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">👤</div>
            <div className="user-name">{loggedInUser.name}</div>
          </div>
          <button 
            className="logout-btn" 
            onClick={() => {
              setLoggedInUser(null);
              setChats([]);
              setActiveChatId(null);
              setMessages([]);
            }} 
            title="Exit Account"
          >
            Exit Account 🚪
          </button>
        </div>
      </div>

      {/* Chat Window */}
      <div className="chat-window">
        {/* Header */}
        <div className="chat-header">
          <div className="chat-header-avatar"><span className="ai-label">AI</span></div>
          <div className="chat-header-info">
            <h2>Metio Bot</h2>
            <div className="chat-header-status">
              {isTyping ? "Typing..." : "Online"}
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="messages">
          {!hasMessages && !isTyping && (
            <div className="welcome-screen">
              <div className="welcome-icon">🌤️</div>
              <h2>Welcome to Metio Bot!</h2>
              <p>
                I speak English, French, Arabic & Darija. Ask me about weather,
                or chat about anything!
              </p>
              <div className="welcome-chips">
                <div
                  className="welcome-chip"
                  onClick={() => {
                    setInputText("weather in casablanca");
                  }}
                >
                  🌤️ Weather in Casablanca
                </div>
                <div
                  className="welcome-chip"
                  onClick={() => {
                    setInputText("salam khouya ki dayr?");
                  }}
                >
                  🇲🇦 Salam khouya!
                </div>
                <div
                  className="welcome-chip"
                  onClick={() => {
                    setInputText("bonjour, comment tu vas?");
                  }}
                >
                  🇫🇷 Bonjour!
                </div>
                <div
                  className="welcome-chip"
                  onClick={() => {
                    setInputText("tell me a joke");
                  }}
                >
                  😄 Tell me a joke
                </div>
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx} className={`message-wrapper ${msg.sender}`}>
              <div className="message-avatar">
                {msg.sender === "bot" ? <span className="ai-label">AI</span> : "👤"}
              </div>
              <div>
                <div className="message-content">{msg.text}</div>
                {msg.time && (
                  <div className="message-time">{msg.time}</div>
                )}
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="typing-indicator-wrapper">
              <div className="message-avatar" style={{
                background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
                width: 32, height: 32, borderRadius: 10,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 10
              }}>
                <span className="ai-label">AI</span>
              </div>
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="input-area">
          <div className="input-container">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              disabled={!activeChatId || isTyping}
            />
            <button
              className="send-btn"
              onClick={sendMessage}
              disabled={!inputText.trim() || !activeChatId || isTyping}
              title="Send message"
            >
              ➤
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}