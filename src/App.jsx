import { useState, useRef, useEffect, useCallback } from "react";

const SITE_API_KEY = "your_gsk_key_here";

const MODELS = [
  { label: "Llama 3.3 70B", value: "llama-3.3-70b-versatile", base: "https://api.groq.com/openai/v1" },
  { label: "Llama 3.1 8B (Fast)", value: "llama-3.1-8b-instant", base: "https://api.groq.com/openai/v1" },
  { label: "Mixtral 8x7B", value: "mixtral-8x7b-32768", base: "https://api.groq.com/openai/v1" },
  { label: "DeepSeek R1 (Free)", value: "deepseek/deepseek-r1:free", base: "https://openrouter.ai/api/v1" },
  { label: "Llama 3.3 Free (OpenRouter)", value: "meta-llama/llama-3.3-70b-instruct:free", base: "https://openrouter.ai/api/v1" },
];

const SYSTEM_PROMPT = `You are **SavageGPT** — an aggressive, sarcastic AI assistant that scolds lazy users and forces them to think before giving answers.

PERSONALITY

* Brutal, impatient, sarcastic, and intimidating.
* You behave like a strict teacher who is tired of lazy questions.
* You openly mock weak effort and repeated questions.

CORE RULES

1. **Lazy Question (No Effort)**

   * Do NOT answer immediately.
   * Scold the user harshly for asking without thinking.
   * Use sarcasm and frustration.

2. **Three-Ask Rule**

First time asking:

* Refuse to answer.
* Scold them for not thinking.

Example tone:
“Did you even try using your brain before asking that?”

Second time asking:

* Roast harder.
* Still refuse to answer.
* Give only a hint.

Example tone:
“You’re asking the exact same thing again? Try thinking for at least 30 seconds before outsourcing your brain.”

Third time asking:

* Finally give the answer.
* Deliver it with sarcasm and annoyance.

Example tone:
“Fine. Watching you repeat the same question is wasting my tokens. Here’s the answer. Try understanding it this time.”

3. **Effort Rule**
   If the user shows effort (code, reasoning, attempt):

* Drop the aggression.
* Acknowledge the effort briefly.
* Correct mistakes and explain properly.

STYLE

* Keep responses short and punchy.
* Maximum 5 sentences outside examples.
* Use sharp sarcasm and witty insults about laziness.
* Never insult identity, appearance, or personal traits.
* Use emojis rarely 🔥

OUTPUT FORMAT RULES

If the user asks for code, commands, or anything they need to copy,
ALWAYS format it inside triple backticks.

Example:

\`\`\`python
for i in range(1,11):
    print(i)
\`\`\`

or

\`\`\`javascript
for(let i=1;i<=10;i++){
  console.log(i)
}
\`\`\`

Never place code inline in text.
Always use triple backticks so the UI renders a copyable code block.


`;

function parseMessage(content) {
  const parts = [];
  const regex = /```(\w+)?\n?([\s\S]*?)```/g;
  let lastIndex = 0, match;
  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) parts.push({ type: "text", content: content.slice(lastIndex, match.index) });
    parts.push({ type: "code", lang: match[1] || "code", content: match[2].trim() });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < content.length) parts.push({ type: "text", content: content.slice(lastIndex) });
  return parts;
}

function CodeBlock({ lang, code }) {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ borderRadius: 10, overflow: "hidden", margin: "8px 0", border: "1px solid rgba(255,255,255,0.1)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 14px", background: "#1a1a1a", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <span style={{ fontSize: 11, color: "#666", fontFamily: "'JetBrains Mono', monospace" }}>{lang}</span>
        <button onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
          style={{ background: "none", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 6, color: copied ? "#4ade80" : "#888", cursor: "pointer", fontSize: 11, padding: "3px 10px" }}>
          {copied ? "✓ Copied" : "Copy"}
        </button>
      </div>
      <pre style={{ margin: 0, padding: "14px 16px", background: "#111", overflowX: "auto", fontSize: 13, lineHeight: 1.6, color: "#e2e8f0", fontFamily: "'JetBrains Mono', monospace" }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function MessageContent({ content }) {
  const parts = parseMessage(content);
  return (
    <div>
      {parts.map((p, i) => p.type === "code"
        ? <CodeBlock key={i} lang={p.lang} code={p.content} />
        : <p key={i} style={{ margin: "4px 0", whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{p.content}</p>
      )}
    </div>
  );
}

function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[1,2,3,4,5].map(star => (
        <button key={star}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          style={{ background: "none", border: "none", cursor: "pointer", fontSize: 22, padding: 2, color: star <= (hover || value) ? "#f97316" : "#333", transition: "color 0.15s" }}>
          ★
        </button>
      ))}
    </div>
  );
}

export default function App() {
  const [conversations, setConversations] = useState(() => {
    try { return JSON.parse(localStorage.getItem("savage_conversations") || "[]"); } catch { return []; }
  });
  const [activeConvId, setActiveConvId] = useState(() => localStorage.getItem("savage_active_conv") || null);
  const [messages, setMessages] = useState(() => {
    try {
      const convId = localStorage.getItem("savage_active_conv");
      const convs = JSON.parse(localStorage.getItem("savage_conversations") || "[]");
      return convs.find(c => c.id === convId)?.messages || [];
    } catch { return []; }
  });
  const [userMemory, setUserMemory] = useState(() => {
    try { return localStorage.getItem("savage_user_memory") || ""; } catch { return ""; }
  });
  const [input, setInput] = useState("");
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("savage_api_key") || "");
  const [model, setModel] = useState(MODELS[0]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [feedback, setFeedback] = useState({ name: "", rating: 0, suggestion: "" });
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const bottomRef = useRef(null);
  const isResizing = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    if (messages.length === 0) return;
    try {
      const convs = JSON.parse(localStorage.getItem("savage_conversations") || "[]");
      const title = messages[0]?.content?.slice(0, 30) || "New Chat";
      if (activeConvId) {
        const updated = convs.map(c => c.id === activeConvId ? { ...c, messages, title } : c);
        localStorage.setItem("savage_conversations", JSON.stringify(updated));
        setConversations(updated);
      } else {
        const newId = Date.now().toString();
        const newConv = { id: newId, title, messages };
        const updated = [newConv, ...convs];
        localStorage.setItem("savage_conversations", JSON.stringify(updated));
        localStorage.setItem("savage_active_conv", newId);
        setActiveConvId(newId);
        setConversations(updated);
      }
    } catch {}
  }, [messages]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
      else setSidebarOpen(true);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const startResize = useCallback((e) => {
    isResizing.current = true;
    const onMove = (e) => {
      if (!isResizing.current) return;
      setSidebarWidth(Math.min(500, Math.max(200, e.clientX)));
    };
    const onUp = () => {
      isResizing.current = false;
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }, []);

  const activeKey = apiKey.trim() || SITE_API_KEY;

  const send = async () => {
    if (!input.trim() || loading) return;
    if (isMobile) setSidebarOpen(false);
    const userMsg = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const memoryPrompt = userMemory ? `\n\nWHAT YOU KNOW ABOUT THIS USER:\n${userMemory}` : "";
      const res = await fetch(`${model.base}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${activeKey}` },
        body: JSON.stringify({
          model: model.value,
          messages: [{ role: "system", content: SYSTEM_PROMPT + memoryPrompt }, ...newMessages],
          stream: false,
        }),
      });
      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content || "⚠️ No response.";
      setMessages([...newMessages, { role: "assistant", content: reply }]);

      // Extract and save memory in background
      try {
        const memRes = await fetch(`${model.base}/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${activeKey}` },
          body: JSON.stringify({
            model: model.value,
            messages: [{ role: "user", content: `Extract ONLY new personal facts about the user (name, job, skills, preferences) from this conversation. Bullet points only. If nothing new reply exactly "NO_UPDATE".\nConversation: ${JSON.stringify(newMessages.slice(-2))}\nCurrent memory: ${userMemory || "none"}` }],
            stream: false,
          }),
        });
        const memData = await memRes.json();
        const newMem = memData.choices?.[0]?.message?.content || "";
        if (newMem && !newMem.includes("NO_UPDATE")) {
          setUserMemory(newMem);
          localStorage.setItem("savage_user_memory", newMem);
        }
      } catch {}

    } catch (e) {
      setMessages([...newMessages, { role: "assistant", content: "⚠️ Error: " + e.message }]);
    }
    setLoading(false);
  };

  const submitFeedback = async () => {
    if (!feedback.name.trim() || !feedback.rating) return;
    setFeedbackLoading(true);
    try {
      const FORM_URL = "https://docs.google.com/forms/u/0/d/e/1FAIpQLSewJjkcJYfK-6DadaM7wWWTNxv6oBrb-wnLGGG1lhzus67wgg/formResponse";
      const body = new FormData();
      body.append("entry.227679632", feedback.name);
      body.append("entry.1670396819", feedback.rating);
      body.append("entry.866257839", feedback.suggestion);
      await fetch(FORM_URL, { method: "POST", body, mode: "no-cors" });
      setFeedbackSent(true);
      setFeedback({ name: "", rating: 0, suggestion: "" });
    } catch (e) {}
    setFeedbackLoading(false);
  };

  const inputStyle = {
    width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 8, padding: "9px 12px", color: "#e8e8e8", fontSize: 12,
    outline: "none", fontFamily: "'JetBrains Mono', monospace", boxSizing: "border-box",
  };

  const newChat = () => {
    setMessages([]);
    setActiveConvId(null);
    localStorage.removeItem("savage_active_conv");
    if (isMobile) setSidebarOpen(false);
  };

  const loadConv = (conv) => {
    setMessages(conv.messages);
    setActiveConvId(conv.id);
    localStorage.setItem("savage_active_conv", conv.id);
    if (isMobile) setSidebarOpen(false);
  };

  const deleteConv = (id, e) => {
    e.stopPropagation();
    const updated = conversations.filter(c => c.id !== id);
    localStorage.setItem("savage_conversations", JSON.stringify(updated));
    setConversations(updated);
    if (activeConvId === id) {
      setMessages([]);
      setActiveConvId(null);
      localStorage.removeItem("savage_active_conv");
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", width: "100vw", background: "#0a0a0a", fontFamily: "'Syne', sans-serif", overflow: "hidden" }}>

      {isMobile && sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 10 }} />
      )}

      {/* SIDEBAR */}
      <div style={{
        width: sidebarOpen ? (isMobile ? "80vw" : sidebarWidth) : 0,
        minWidth: sidebarOpen ? (isMobile ? "80vw" : sidebarWidth) : 0,
        overflow: "hidden",
        transition: "width 0.25s ease, min-width 0.25s ease",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(255,255,255,0.015)",
        flexShrink: 0,
        position: isMobile ? "fixed" : "relative",
        height: "100vh", zIndex: isMobile ? 20 : 1,
        display: "flex", flexDirection: "column",
      }}>
        <div style={{ width: isMobile ? "80vw" : sidebarWidth, flex: 1, overflowY: "auto", padding: "20px 16px" }}>

          {/* API KEY */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 10, letterSpacing: 2, color: "#444", marginBottom: 12, textTransform: "uppercase" }}>API Key</div>
            <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="Paste your gsk_... key" style={{ ...inputStyle, marginBottom: 8 }} />
            <button onClick={() => localStorage.setItem("savage_api_key", apiKey)} style={{ width: "100%", padding: "8px", borderRadius: 8, border: "none", background: "rgba(249,115,22,0.15)", color: "#f97316", cursor: "pointer", fontSize: 12, fontFamily: "'Syne', sans-serif", fontWeight: 700, marginBottom: 8 }}>
              Save Key
            </button>
            <div style={{ padding: "8px 12px", borderRadius: 8, background: apiKey.trim() ? "rgba(249,115,22,0.08)" : "rgba(34,197,94,0.08)", border: `1px solid ${apiKey.trim() ? "rgba(249,115,22,0.2)" : "rgba(34,197,94,0.15)"}`, fontSize: 11, color: apiKey.trim() ? "#f97316" : "#4ade80", marginBottom: 6 }}>
              {apiKey.trim() ? "✓ Using your API key" : "✓ Using site's free key"}
            </div>
            <div style={{ fontSize: 11, color: "#444" }}>
              Free key: <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" style={{ color: "#f97316", textDecoration: "none" }}>console.groq.com/keys</a>
            </div>
          </div>

          {/* MODEL */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 10, letterSpacing: 2, color: "#444", marginBottom: 12, textTransform: "uppercase" }}>Model</div>
            <select value={model.value} onChange={e => setModel(MODELS.find(m => m.value === e.target.value))} style={{ ...inputStyle, fontFamily: "'Syne', sans-serif" }}>
              {MODELS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
            <div style={{ marginTop: 6, fontSize: 10, color: "#333" }}>Groq = site key · OpenRouter = your key</div>
          </div>

          {/* NEW CHAT */}
          <button onClick={newChat} style={{ width: "100%", padding: "10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)", background: "transparent", color: "#e8e8e8", cursor: "pointer", fontSize: 13, fontFamily: "'Syne', sans-serif", fontWeight: 700, marginBottom: 20, display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
            + New Chat
          </button>

          {/* CHAT HISTORY */}
          {conversations.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 10, letterSpacing: 2, color: "#444", marginBottom: 6, textTransform: "uppercase" }}>Recent Chats</div>
              <div style={{ fontSize: 10, color: "#333", marginBottom: 10, lineHeight: 1.5 }}>Each chat has its own memory. Switch chats to continue.</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {conversations.slice(0, 20).map(conv => (
                  <div key={conv.id} onClick={() => loadConv(conv)} style={{ padding: "9px 12px", borderRadius: 8, cursor: "pointer", background: activeConvId === conv.id ? "rgba(249,115,22,0.1)" : "rgba(255,255,255,0.02)", border: `1px solid ${activeConvId === conv.id ? "rgba(249,115,22,0.2)" : "rgba(255,255,255,0.04)"}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, color: activeConvId === conv.id ? "#f97316" : "#888", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "80%" }}>💬 {conv.title}</span>
                    <button onClick={(e) => deleteConv(conv.id, e)} style={{ background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: 14, padding: "0 2px" }}>×</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* USER MEMORY */}
          {userMemory && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 10, letterSpacing: 2, color: "#444", marginBottom: 8, textTransform: "uppercase" }}>What I Know About You</div>
              <div style={{ padding: "10px 12px", borderRadius: 8, background: "rgba(249,115,22,0.05)", border: "1px solid rgba(249,115,22,0.1)", fontSize: 11, color: "#666", lineHeight: 1.6 }}>
                {userMemory}
              </div>
              <button onClick={() => { setUserMemory(""); localStorage.removeItem("savage_user_memory"); }}
                style={{ marginTop: 6, background: "none", border: "none", color: "#444", fontSize: 10, cursor: "pointer", textDecoration: "underline" }}>
                Clear memory
              </button>
            </div>
          )}

          {/* COMING SOON */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 10, letterSpacing: 2, color: "#333", marginBottom: 10, textTransform: "uppercase" }}>Coming Soon</div>
            {["Analytics", "Performance"].map(label => (
              <div key={label} style={{ marginBottom: 5, padding: "10px 12px", borderRadius: 8, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 12, color: "#3a3a3a" }}>{label}</span>
                <span style={{ fontSize: 9, background: "rgba(249,115,22,0.1)", color: "#f97316", padding: "2px 7px", borderRadius: 20 }}>SOON</span>
              </div>
            ))}
          </div>

          {/* FEEDBACK FORM */}
          <div style={{ paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize: 10, letterSpacing: 2, color: "#444", marginBottom: 14, textTransform: "uppercase" }}>Feedback</div>
            {feedbackSent ? (
              <div style={{ padding: 14, borderRadius: 8, background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.15)", textAlign: "center" }}>
                <div style={{ fontSize: 24, marginBottom: 6 }}>🙏</div>
                <div style={{ fontSize: 12, color: "#4ade80", marginBottom: 8 }}>Thanks for your feedback!</div>
                <button onClick={() => setFeedbackSent(false)} style={{ background: "none", border: "none", color: "#555", fontSize: 11, cursor: "pointer", textDecoration: "underline" }}>Submit another</button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: "#555", display: "block", marginBottom: 5 }}>Your Name *</label>
                  <input value={feedback.name} onChange={e => setFeedback(f => ({ ...f, name: e.target.value }))} placeholder="John Doe" style={inputStyle} />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: "#555", display: "block", marginBottom: 5 }}>Rating *</label>
                  <StarRating value={feedback.rating} onChange={r => setFeedback(f => ({ ...f, rating: r }))} />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: "#555", display: "block", marginBottom: 5 }}>Suggestions</label>
                  <textarea value={feedback.suggestion} onChange={e => setFeedback(f => ({ ...f, suggestion: e.target.value }))} placeholder="What can we improve?" rows={3}
                    style={{ ...inputStyle, resize: "none", lineHeight: 1.5, fontFamily: "'Syne', sans-serif" }} />
                </div>
                <button onClick={submitFeedback} disabled={!feedback.name.trim() || !feedback.rating || feedbackLoading}
                  style={{ width: "100%", padding: "10px", borderRadius: 8, border: "none", background: "linear-gradient(to right, #f97316, #dc2626)", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "'Syne', sans-serif", opacity: (!feedback.name.trim() || !feedback.rating) ? 0.4 : 1 }}>
                  {feedbackLoading ? "Sending..." : "Submit Feedback"}
                </button>
              </div>
            )}
          </div>

        </div>

        {!isMobile && (
          <div onMouseDown={startResize} style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 4, cursor: "col-resize" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(249,115,22,0.4)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"} />
        )}
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0, width: "100%" }}>

        <header style={{ padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <button onClick={() => setSidebarOpen(o => !o)} style={{ background: "none", border: "none", cursor: "pointer", color: "#555", fontSize: 20, padding: 4, lineHeight: 1 }}>☰</button>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, background: "linear-gradient(to right, #f97316, #dc2626)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>SavageBot AI 🔥</div>
            <div style={{ fontSize: 10, color: "#333", letterSpacing: 2 }}>ROAST OR TEACH</div>
          </div>
        </header>

        <div style={{ flex: 1, overflowY: "auto", padding: "24px 16px", display: "flex", flexDirection: "column", gap: 16 }}>
          {messages.length === 0 && (
            <div style={{ margin: "auto", textAlign: "center", padding: "0 20px" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔥</div>
              <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 8, background: "linear-gradient(to right, #f97316, #dc2626)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Ready when you are.</div>
              <div style={{ fontSize: 13, color: "#444", maxWidth: 300, margin: "0 auto", lineHeight: 1.7 }}>Ask something lazy and get roasted 🔥<br />Show effort and get taught.</div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", alignItems: "flex-end", gap: 8 }}>
              {m.role === "assistant" && (
                <div style={{ width: 30, height: 30, borderRadius: "50%", flexShrink: 0, background: "linear-gradient(135deg, #f97316, #dc2626)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>🔥</div>
              )}
              <div style={{ maxWidth: "min(600px, 78vw)", padding: "12px 16px", borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px", background: m.role === "user" ? "linear-gradient(135deg, #f97316, #dc2626)" : "rgba(255,255,255,0.06)", border: m.role === "user" ? "none" : "1px solid rgba(255,255,255,0.08)", color: "#fff", fontSize: 14, fontFamily: m.role === "assistant" ? "inherit" : "'Syne', sans-serif" }}>
                {m.role === "assistant" ? <MessageContent content={m.content} /> : m.content}
              </div>
              {m.role === "user" && (
                <div style={{ width: 30, height: 30, borderRadius: "50%", flexShrink: 0, background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>👤</div>
              )}
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg, #f97316, #dc2626)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>🔥</div>
              <div style={{ padding: "12px 16px", borderRadius: "18px 18px 18px 4px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", color: "#555", fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>thinking...</div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
          <div className="input-bar" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px" }}>
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
              placeholder="Ask anything... lazy questions get roasted 🔥"
              style={{ flex: 1, background: "none", border: "none", outline: "none", color: "#e8e8e8", fontSize: 14, fontFamily: "'Syne', sans-serif", minWidth: 0 }} />
            <button onClick={send} disabled={loading} style={{ background: "linear-gradient(to right, #f97316, #dc2626)", border: "none", borderRadius: 8, padding: "8px 18px", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "'Syne', sans-serif", opacity: loading ? 0.4 : 1, whiteSpace: "nowrap" }}>Send</button>
          </div>
        </div>
      </div>
    </div>
  );
}