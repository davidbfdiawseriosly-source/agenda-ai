const statusEl = document.getElementById("status");
const chatBox = document.getElementById("chat-box");
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const historyList = document.getElementById("history-list");
const newChatBtn = document.getElementById("new-chat-btn");

const LOGO_SVG = `
  <div class="ai-avatar">
    <svg viewBox="0 0 100 100" xmlns="http://w3.org">
      <polygon points="50,12 15,82 32,82 50,45" fill="#ffffff" />
      <polygon points="50,12 85,82 38,82 46,66 64,66 50,36" fill="#2185ff" />
    </svg>
  </div>
`;

let chats = JSON.parse(localStorage.getItem("agenda_chats") || "[]");
let currentChatId = null;

function saveChats() {
  localStorage.setItem("agenda_chats", JSON.stringify(chats));
}

function createNewChat() {
  const id = Date.now().toString();
  const newChat = {
    id,
    title: "New Chat",
    messages: [
      { role: "system", content: "You are Agenda AI, a helpful, smart, and friendly assistant. Keep replies clear and concise." },
      { role: "assistant", content: "Hi! How are you doing today?" }
    ]
  };
  chats.unshift(newChat);
  currentChatId = id;
  saveChats();
  renderSidebar();
  renderMessages();
}

function renderSidebar() {
  historyList.innerHTML = "";
  chats.forEach((chat) => {
    const li = document.createElement("li");
    li.className = `history-item ${chat.id === currentChatId ? "active" : ""}`;
    li.textContent = chat.title;
    li.onclick = () => {
      currentChatId = chat.id;
      renderSidebar();
      renderMessages();
    };
    historyList.appendChild(li);
  });
}

function appendMessageElement(role, text) {
  const row = document.createElement("div");
  row.className = `message-row ${role}`;

  if (role === "assistant") {
    row.innerHTML = LOGO_SVG;
  }

  const textDiv = document.createElement("div");
  textDiv.className = "message-text";
  textDiv.textContent = text;
  row.appendChild(textDiv);

  chatBox.appendChild(row);
  chatBox.scrollTop = chatBox.scrollHeight;
  return textDiv;
}

function renderMessages() {
  chatBox.innerHTML = "";
  const activeChat = chats.find((c) => c.id === currentChatId);
  if (!activeChat) return;

  activeChat.messages.forEach((msg) => {
    if (msg.role !== "system") {
      appendMessageElement(msg.role, msg.content);
    }
  });
}

function initAI() {
  statusEl.textContent = "Online • Instant Cloud";
  userInput.disabled = false;
  sendBtn.disabled = false;
  userInput.focus();
}

async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const text = await res.text();
        if (text && text.trim().length > 0) return text;
      }
    } catch (e) {
      // Wait briefly before retrying
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error("Server busy");
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = userInput.value.trim();
  if (!text) return;

  const activeChat = chats.find((c) => c.id === currentChatId);
  if (!activeChat) return;

  if (activeChat.title === "New Chat") {
    activeChat.title = text.slice(0, 26) + (text.length > 26 ? "..." : "");
    renderSidebar();
  }

  activeChat.messages.push({ role: "user", content: text });
  appendMessageElement("user", text);
  saveChats();

  userInput.value = "";
  userInput.disabled = true;
  sendBtn.disabled = true;

  const aiTextEl = appendMessageElement("assistant", "Thinking...");

  try {
    // Pack the last 6 messages into a clean prompt for the GET endpoint
    const recentHistory = activeChat.messages
      .slice(-6)
      .map((m) => `${m.role === "user" ? "User" : m.role === "assistant" ? "Agenda AI" : "System"}: ${m.content}`)
      .join("\n");

    const prompt = encodeURIComponent(recentHistory + "\nAgenda AI:");
    const seed = Math.floor(Math.random() * 100000);
    const apiUrl = "https://" + `text.pollinations.ai/${prompt}?seed=${seed}`;

    const reply = await fetchWithRetry(apiUrl);
    aiTextEl.textContent = reply.trim();
    activeChat.messages.push({ role: "assistant", content: reply.trim() });
    saveChats();
  } catch (err) {
    aiTextEl.textContent = "Server is cooling down—wait 5 seconds and try again!";
    console.error(err);
  }

  userInput.disabled = false;
  sendBtn.disabled = false;
  userInput.focus();
});

newChatBtn.addEventListener("click", createNewChat);

if (chats.length === 0) {
  createNewChat();
} else {
  currentChatId = chats[0].id;
  renderSidebar();
  renderMessages();
}

initAI();
