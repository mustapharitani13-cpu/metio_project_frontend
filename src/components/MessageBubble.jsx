// frontend/src/components/MessageBubble.jsx
function MessageBubble({ sender, text }) {
  const isUser = sender === "user";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: "10px",
      }}
    >
      <div
        style={{
          maxWidth: "70%",
          padding: "10px 14px",
          borderRadius: "12px",
          background: isUser ? "#2563eb" : "#e5e7eb",
          color: isUser ? "white" : "black",
        }}
      >
        <p style={{ margin: 0 }}>{text}</p>
      </div>
    </div>
  );
}

export default MessageBubble;