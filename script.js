import { pipeline } from "https://esm.sh/@huggingface/transformers@3.4.0";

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

let generator = null;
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
      { role: "system", content: "You are Agenda AI, a helpful and friendly assistant." },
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

async function initAI() {
  try {
    generator = await pipeline(
      "text-generation",
      "onnx-community/Qwen2.5-0.5B-Instruct",
      {
        dtype: "q4",
        progress_callback: (progress) => {
          if (progress.status === "progress") {
            const pct = Math.round(progress.progress);
            statusEl.textContent = `Downloading AI... ${pct}%`;
          }
        }
      }
    );

    statusEl.textContent = "Online";
    userInput.disabled = false;
    sendBtn.disabled = false;
    userInput.focus();
  } catch (err) {
    statusEl.textContent = "Failed to load AI (check console)";
    console.error(err);
  }
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = userInput.value.trim();
  if (!text || !generator) return;

  const activeChat = chats.find((c) => c.id === currentChatId);
  if (!activeChat) return;

  // Name the chat in the sidebar based on your first message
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
    const output = await generator(activeChat.messages, {
      max_new_tokens: 256,
      temperature: 0.7
    });

    const reply = output[0].generated_text.at(-1).content;
    aiTextEl.textContent = reply;
    activeChat.messages.push({ role: "assistant", content: reply });
    saveChats();
  } catch (err) {
    aiTextEl.textContent = "Oops, something went wrong generating a response.";
    console.error(err);
  }

  userInput.disabled = false;
  sendBtn.disabled = false;
  userInput.focus();
});

newChatBtn.addEventListener("click", createNewChat);

// Boot up
if (chats.length === 0) {
  createNewChat();
} else {
  currentChatId = chats[0].id;
  renderSidebar();
  renderMessages();
}

initAI();
