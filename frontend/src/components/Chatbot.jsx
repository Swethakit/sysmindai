import { useState } from "react";
import axios from "axios";

export default function Chatbot() {

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const sendMessage = async () => {

  if (!input.trim()) return;

  const userMsg = input;
  setInput("");

  const newMessages = [...messages, { role: "user", text: userMsg }];
  setMessages(newMessages);

  try {

    const res = await axios.post("http://localhost:8000/chat", {
      message: userMsg
    });

    let aiReply = res.data.reply;
    console.log("AI RAW RESPONSE:", aiReply);
    let formattedReply = aiReply;

    try {

    // find JSON inside AI message
    const match = aiReply.match(/\{[\s\S]*\}/);

    if (match) {

      const json = JSON.parse(match[0]);

      formattedReply = `⚡ ACTION: ${json.action}`;

      console.log("✅ Parsed JSON:", json);

      // send to backend
      await axios.post(
        "http://localhost:8000/set-command",
        json
      );

    } else {

      formattedReply = aiReply;
    }

  } catch (e) {

    console.log("❌ JSON Parse Error:", e);

    formattedReply = aiReply;
  }

    setMessages([
      ...newMessages,
      { role: "ai", text: formattedReply }
    ]);

  } catch (err) {

    setMessages([
      ...newMessages,
      { role: "ai", text: "❌ Backend error" }
    ]);
  }
};

  return (
    <div>

      <div style={{
        height: "250px",
        overflowY: "auto",
        border: "1px solid #ccc",
        padding: "10px"
      }}>
        {messages.map((m, i) => (
          <p key={i}>
            <b>{m.role}:</b> {m.text}
          </p>
        ))}
      </div>

      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Give system command..."
        style={{ width: "70%" }}
      />

      <button onClick={sendMessage}>
        Send
      </button>

    </div>
  );
}
