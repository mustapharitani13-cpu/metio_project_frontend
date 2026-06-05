// frontend/src/components/ChatInput.jsx
import { useState } from "react";

function ChatInput({ onSend }) {
  const [text, setText] = useState("");

  const handleSend = () => {
    if (!text.trim()) return;
    onSend({ sender: "user", text });
    setText("");
  };

  const handleEnter = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div style={{ display: "flex", margin: "16px" }}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleEnter}
        placeholder="Écris ton message..."
        style={{
          flex: 1,
          padding: "8px",
          borderRadius: "4px",
          border: "1px solid #ccc",
        }}
      />
      <button
        onClick={handleSend}
        style={{ marginLeft: "8px", padding: "8px 12px" }}
      >
        Envoyer
      </button>
    </div>
  );
}

export default ChatInput;