// frontend/src/components/Sidebar.jsx
import { useEffect, useState } from "react";
import axios from "axios";

function Sidebar({ selectedChatId, setSelectedChatId, refreshChats, onNewChatCreated }) {
  const [chats, setChats] = useState([]);

  async function loadChats() {
    try {
      const res = await axios.get("http://127.0.0.1:8000/chats");
      setChats(res.data.chats || []);
    } catch (err) {
      console.error("Error loading chats:", err);
    }
  }

  async function createNewChat() {
    try {
      const res = await axios.post("http://127.0.0.1:8000/new-chat");
      const newChatId = res.data.chat_id;
      onNewChatCreated(newChatId);
      loadChats();
    } catch (err) {
      console.error("Error creating chat:", err);
    }
  }

  useEffect(() => {
    loadChats();
  }, [refreshChats]);

  return (
    <div
      style={{
        width: "260px",
        background: "#111827",
        color: "white",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <button
        onClick={createNewChat}
        style={{
          padding: "10px",
          marginBottom: "16px",
          borderRadius: "8px",
          border: "none",
          cursor: "pointer",
          background: "#2563eb",
          color: "white",
          fontWeight: "bold",
        }}
      >
        + New Chat
      </button>

      <div style={{ flex: 1, overflowY: "auto" }}>
        {chats.map((chat) => (
          <div
            key={chat.chat_id}
            onClick={() => setSelectedChatId(chat.chat_id)}
            style={{
              padding: "12px",
              marginBottom: "8px",
              borderRadius: "8px",
              cursor: "pointer",
              background:
                selectedChatId === chat.chat_id ? "#374151" : "#1f2937",
            }}
          >
            {chat.title || "Untitled Chat"}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Sidebar;