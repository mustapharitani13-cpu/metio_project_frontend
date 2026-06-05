// frontend/src/components/ChatBox.jsx
import { useState, useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import axios from "axios";

function ChatBox({ selectedChatId, onMessageSent }) {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Bonjour ! Je suis ton ChatBot météo." },
  ]);

  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Load messages when chat changes
  useEffect(() => {
    async function loadMessages() {
      if (!selectedChatId) {
        setMessages([
          { sender: "bot", text: "Bonjour ! Je suis ton ChatBot météo." },
        ]);
        return;
      }

      try {
        const res = await axios.get(`http://127.0.0.1:8000/messages/${selectedChatId}`);
        setMessages(res.data.messages || []);
      } catch (err) {
        console.error("Error loading messages:", err);
        setMessages([
          { sender: "bot", text: "Erreur chargement messages..." },
        ]);
      }
    }

    loadMessages();
  }, [selectedChatId]);

  async function addMessage(newMessage) {
    if (!selectedChatId) {
      alert("Please create a new chat first.");
      return;
    }

    setMessages((prev) => [...prev, newMessage]);

    if (newMessage.sender === "user") {
      setLoading(true);

      try {
        const res = await axios.post(
          "http://127.0.0.1:8000/chat",
          {
            text: newMessage.text,
            chat_id: selectedChatId,
          },
          {
            headers: { "Content-Type": "application/json" },
          }
        );

        setMessages((prev) => [
          ...prev,
          { sender: "bot", text: res.data.reply },
        ]);

        onMessageSent();
      } catch (err) {
        console.error("Backend error:", err);
        setMessages((prev) => [
          ...prev,
          { sender: "bot", text: "Erreur backend..." },
        ]);
      } finally {
        setLoading(false);
      }
    }
  }

  return (
    <div
      className="chat-container"
      style={{ display: "flex", flexDirection: "column", height: "100vh", flex: 1 }}
    >
      <div
        className="chat-box"
        style={{
          flex: 1,
          overflowY: "auto",
          margin: "16px",
          background: "#fff",
          borderRadius: "8px",
          padding: "16px",
        }}
      >
        {messages.map((msg, index) => (
          <MessageBubble key={index} sender={msg.sender} text={msg.text} />
        ))}

        {loading && (
          <div style={{ fontStyle: "italic", color: "gray", marginTop: "10px" }}>
            Bot is typing...
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      <ChatInput onSend={addMessage} />
    </div>
  );
}

export default ChatBox;