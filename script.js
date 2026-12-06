const { createClient } = await import("https://" + "esm.sh/@supabase/supabase-js@2");

const SUPABASE_URL = "https://" + "iuzqudljgvpbvhpxlues" + ".supabase.co";
const SUPABASE_KEY = "sb_publishable_5C_iNuVgubQbr-5DOkIvkQ_3a-Qjvqs";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const WORKER_URL = "https://" + "divine-feather-5b8b.davidbfdiawseriosly.workers.dev/";

const chatBox = document.getElementById("chat-box");
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const historyList = document.getElementById("history-list");
const newChatBtn = document.getElementById("new-chat-btn");
const sidebar = document.getElementById("sidebar");
const toggleSidebarBtn = document.getElementById("toggle-sidebar-btn");
const suggestionsEl = document.getElementById("suggestions");

const authOverlay = document.getElementById("auth-overlay");
const authTitle = document.getElementById("auth-title");
const authSubtitle = document.getElementById("auth-subtitle");
const tabSignin = document.getElementById("tab-signin");
const tabSignup = document.getElementById("tab-signup");
const nameField = document.getElementById("name-field");
const authName = document.getElementById("auth-name");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const authError = document.getElementById("auth-error");
const authSubmit = document.getElementById("auth-submit");
const authForm = document.getElementById("auth-form");
const guestBtn = document.getElementById("guest-btn");
const openAuthBtn = document.getElementById("open-auth-btn");
const logoutBtn = document.getElementById("logout-btn");
const userAvatar = document.getElementById("user-avatar");
const userDisplayName = document.getElementById("user-display-name");
const userPlan = document.getElementById("user-plan");
const githubLoginBtn = document.getElementById("github-login-btn");

// Settings DOM Elements
const settingsOverlay = document.getElementById("settings-overlay");
const openSettingsBtn = document.getElementById("open-settings-btn");
const closeSettingsBtn = document.getElementById("close-settings-btn");
const ttsAutoplayToggle = document.getElementById("tts-autoplay-toggle");
const ttsVoiceSelect = document.getElementById("tts-voice-select");
const testTtsBtn = document.getElementById("test-tts-btn");

const LOGO_SVG = `
  <div class="ai-avatar">
    <svg viewBox="0 0 100 100" xmlns="http://w3.org">
      <polygon points="50,12 15,82 32,82 50,45" fill="#ffffff" />
      <polygon points="50,12 85,82 38,82 46,66 64,66 50,36" fill="#2185ff" />
    </svg>
  </div>
`;

let isSignupMode = false;
let currentUser = null;
let chats = new Array();
let currentChatId = null;

// Load saved TTS settings
let ttsAutoplay = localStorage.getItem("agenda_tts_autoplay") === "true";
let ttsVoice = localStorage.getItem("agenda_tts_voice") || "troy";
ttsAutoplayToggle.checked = ttsAutoplay;
ttsVoiceSelect.value = ttsVoice;
let currentAudio = null;

openSettingsBtn.addEventListener("click", () => settingsOverlay.classList.remove("hidden"));
closeSettingsBtn.addEventListener("click", () => settingsOverlay.classList.add("hidden"));

ttsAutoplayToggle.addEventListener("change", (e) => {
  ttsAutoplay = e.target.checked;
  localStorage.setItem("agenda_tts_autoplay", ttsAutoplay);
});

ttsVoiceSelect.addEventListener("change", (e) => {
  ttsVoice = e.target.value;
  localStorage.setItem("agenda_tts_voice", ttsVoice);
});

async function speakText(rawText) {
  const cleanText = rawText
    .replace(/```[\s\S]*?```/g, "Code snippet omitted.")
    .replace(/[*#_`]/g, "")
    .trim();

  if (!cleanText) return;

  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }

  try {
    const res = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "tts",
        voice: ttsVoice,
        text: cleanText.slice(0, 200),
      }),
    });

    if (!res.ok) throw new Error("TTS request failed");

    const blob = await res.blob();
    const audioUrl = URL.createObjectURL(blob);
    currentAudio = new Audio(audioUrl);
    await currentAudio.play();
  } catch (err) {
    console.error("TTS Playback Error:", err);
  }
}

testTtsBtn.addEventListener("click", () => {
  speakText("[cheerful] Hey! This is Agenda AI speaking with Groq Orpheus.");
});

function updateProfileUI() {
  if (currentUser) {
    const display = currentUser.user_metadata?.display_name || currentUser.email?.split("@").at(0) || "User";
    userDisplayName.textContent = display;
    userAvatar.textContent = display.charAt(0).toUpperCase();
    userPlan.textContent = "Cloud Synced";
    openAuthBtn.textContent = "Account";
  } else {
    userDisplayName.textContent = "Guest";
    userAvatar.textContent = "G";
    userPlan.textContent = "Guest Session";
    openAuthBtn.textContent = "Sign In";
  }
}

async function loadUserChats() {
  if (currentUser) {
    const { data, error } = await supabase
      .from("chats")
      .select("*")
      .order("updated_at", { ascending: false });

    if (!error && data && data.length > 0) {
      chats = data;
      currentChatId = chats.at(0).id;
      renderSidebar();
      renderMessages();
      return;
    }
    chats = new Array();
    await createNewChat();
  } else {
    const saved = localStorage.getItem("agenda_chats_guest");
    chats = saved ? JSON.parse(saved) : new Array();
    if (chats.length === 0) {
      await createNewChat();
    } else {
      currentChatId = chats.at(0).id;
      renderSidebar();
      renderMessages();
    }
  }
}

async function saveChat(chat) {
  if (currentUser) {
    const { error } = await supabase.from("chats").upsert({
      id: chat.id,
      user_id: currentUser.id,
      title: chat.title,
      messages: chat.messages,
      updated_at: Date.now()
    });
    if (error) {
      console.error("Supabase Save Error:", error.message);
    }
  } else {
    localStorage.setItem("agenda_chats_guest", JSON.stringify(chats));
  }
}

function switchAuthTab(signup) {
  isSignupMode = signup;
  authError.textContent = "";
  if (signup) {
    tabSignup.classList.add("active");
    tabSignin.classList.remove("active");
    nameField.classList.remove("hidden");
    authTitle.textContent = "Create your account";
    authSubtitle.textContent = "Sync your Agenda AI chats across devices";
    authSubmit.textContent = "Create Account";
  } else {
    tabSignin.classList.add("active");
    tabSignup.classList.remove("active");
    nameField.classList.add("hidden");
    authTitle.textContent = "Welcome back";
    authSubtitle.textContent = "Sign in to access your cloud chats";
    authSubmit.textContent = "Sign In";
  }
}

tabSignin.addEventListener("click", () => switchAuthTab(false));
tabSignup.addEventListener("click", () => switchAuthTab(true));

openAuthBtn.addEventListener("click", () => {
  switchAuthTab(false);
  authOverlay.classList.remove("hidden");
});

logoutBtn.addEventListener("click", async () => {
  await supabase.auth.signOut();
  currentUser = null;
  updateProfileUI();
  await loadUserChats();
  switchAuthTab(false);
  authOverlay.classList.remove("hidden");
});

guestBtn.addEventListener("click", () => {
  authOverlay.classList.add("hidden");
  userInput.focus();
});

githubLoginBtn.addEventListener("click", async () => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: { redirectTo: window.location.origin }
  });
  if (error) {
    alert(error.message);
  }
});

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = authEmail.value.trim();
  const password = authPassword.value;
  const displayName = authName.value.trim() || email.split("@").at(0);

  authError.textContent = "";
  authSubmit.disabled = true;
  authSubmit.textContent = isSignupMode ? "Creating account..." : "Signing in...";

  try {
    if (isSignupMode) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName } }
      });
      if (error) throw error;
      currentUser = data.user;
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;
      currentUser = data.user;
    }

    authForm.reset();
    authOverlay.classList.add("hidden");
    updateProfileUI();
    await loadUserChats();
    userInput.focus();
  } catch (err) {
    authError.textContent = err.message;
  }

  authSubmit.disabled = false;
  authSubmit.textContent = isSignupMode ? "Create Account" : "Sign In";
});

toggleSidebarBtn.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
});

async function createNewChat() {
  const id = Date.now().toString();
  const name = currentUser?.user_metadata?.display_name;
  
  const greetings = [
    `What's on the agenda today, ${name || 'there'}?`,
    `Hello again, ${name || 'there'}!`,
    `Welcome back, ${name || 'there'}!`,
    `Hi! How are you doing today?`,
    `Cloudflare took so long to set up for Agenda T_T`,
    `My dev says hi.`
  ];
  const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];

  const newChat = {
    id,
    title: "New Chat",
    messages: new Array(
      { role: "system", content: "You are Agenda AI, a helpful, smart, and friendly assistant." },
      { role: "assistant", content: randomGreeting }
    )
  };
  chats.unshift(newChat);
  currentChatId = id;
  renderSidebar();
  renderMessages();
  await saveChat(newChat);
}

async function deleteChat(id, event) {
  event.stopPropagation();
  chats = chats.filter((c) => c.id !== id);
  if (currentUser) {
    await supabase.from("chats").delete().eq("id", id);
  } else {
    localStorage.setItem("agenda_chats_guest", JSON.stringify(chats));
  }

  if (chats.length === 0) {
    await createNewChat();
  } else {
    if (currentChatId === id) {
      currentChatId = chats.at(0).id;
    }
    renderSidebar();
    renderMessages();
  }
}

function renderSidebar() {
  historyList.innerHTML = "";
  chats.forEach((chat) => {
    const li = document.createElement("li");
    li.className = `history-item ${chat.id === currentChatId ? "active" : ""}`;

    const span = document.createElement("span");
    span.className = "history-title";
    span.textContent = chat.title;

    const delBtn = document.createElement("button");
    delBtn.className = "delete-chat-btn";
    delBtn.textContent = "×";
    delBtn.title = "Delete chat";
    delBtn.onclick = (e) => deleteChat(chat.id, e);

    li.appendChild(span);
    li.appendChild(delBtn);
    li.onclick = () => {
      currentChatId = chat.id;
      renderSidebar();
      renderMessages();
    };
    historyList.appendChild(li);
  });
}

function enhanceCodeBlocks(container) {
  container.querySelectorAll("pre").forEach((pre) => {
    if (pre.parentElement.classList.contains("code-block-wrapper")) return;

    const code = pre.querySelector("code");
    const langClass = Array.from(code?.classList || []).find((c) => c.startsWith("language-"));
    const lang = langClass ? langClass.replace("language-", "") : "code";

    const wrapper = document.createElement("div");
    wrapper.className = "code-block-wrapper";

    const header = document.createElement("div");
    header.className = "code-block-header";
    header.innerHTML = `<span>${lang}</span><button type="button" class="copy-code-btn">Copy</button>`;

    const copyBtn = header.querySelector(".copy-code-btn");
    copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(code ? code.innerText : pre.innerText);
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = "Copy"), 2000);
    });

    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(header);
    wrapper.appendChild(pre);
  });
}

function appendMessageElement(role, text, isTyping = false) {
  const row = document.createElement("div");
  row.className = `message-row ${role}`;

  if (role === "assistant") {
    row.innerHTML = LOGO_SVG;
  }

  const contentContainer = document.createElement("div");
  contentContainer.style.flex = "1";

  const textDiv = document.createElement("div");
  textDiv.className = "message-text";

  if (isTyping) {
    textDiv.innerHTML = `<div class="typing-dots"><span></span><span></span><span></span></div>`;
  } else {
    if (role === "assistant") {
      textDiv.innerHTML = marked.parse(text);
      enhanceCodeBlocks(textDiv);
    } else {
      textDiv.textContent = text;
    }
  }

  contentContainer.appendChild(textDiv);

  if (role === "assistant" && !isTyping && text) {
    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "copy-code-btn";
    playBtn.style.marginTop = "8px";
    playBtn.innerHTML = "🔊 Listen";
    playBtn.onclick = () => speakText(text);
    contentContainer.appendChild(playBtn);
  }

  row.appendChild(contentContainer);
  chatBox.appendChild(row);
  chatBox.scrollTop = chatBox.scrollHeight;
  return textDiv;
}

function renderMessages() {
  chatBox.innerHTML = "";
  const activeChat = chats.find((c) => c.id === currentChatId);
  if (!activeChat) return;

  const visibleMessages = activeChat.messages.filter((m) => m.role !== "system");
  visibleMessages.forEach((msg) => {
    appendMessageElement(msg.role, msg.content);
  });

  if (visibleMessages.length <= 1) {
    suggestionsEl.classList.remove("hidden");
  } else {
    suggestionsEl.classList.add("hidden");
  }
}

async function streamText(element, fullText) {
  let currentText = "";
  const words = fullText.split(" ");
  for (let i = 0; i < words.length; i++) {
    currentText += (i === 0 ? "" : " ") + words.at(i);
    element.innerHTML = marked.parse(currentText);
    chatBox.scrollTop = chatBox.scrollHeight;
    await new Promise((r) => setTimeout(r, 18));
  }
  enhanceCodeBlocks(element);
}

async function sendMessage(text) {
  const activeChat = chats.find((c) => c.id === currentChatId);
  if (!activeChat) return;

  suggestionsEl.classList.add("hidden");

  if (activeChat.title === "New Chat") {
    activeChat.title = text.slice(0, 26) + (text.length > 26 ? "..." : "");
    renderSidebar();
  }

  activeChat.messages.push({ role: "user", content: text });
  appendMessageElement("user", text);
  await saveChat(activeChat);

  userInput.value = "";
  userInput.disabled = true;
  sendBtn.disabled = true;

  const aiTextEl = appendMessageElement("assistant", "", true);

  try {
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: activeChat.messages.slice(-12)
      })
    });

    const data = await response.json();
    if (!response.ok || data.error) {
      throw new Error(data.error?.message || data.error || "Worker error");
    }

    const reply = data.choices.at(0).message.content.trim();
    await streamText(aiTextEl, reply);
    
    const contentContainer = aiTextEl.parentElement;
    if (contentContainer) {
      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "copy-code-btn";
      playBtn.style.marginTop = "8px";
      playBtn.innerHTML = "🔊 Listen";
      playBtn.onclick = () => speakText(reply);
      contentContainer.appendChild(playBtn);
    }

    if (ttsAutoplay) {
      speakText(reply);
    }
    activeChat.messages.push({ role: "assistant", content: reply });
    await saveChat(activeChat);
  } catch (err) {
    aiTextEl.textContent = "Error: " + err.message;
    console.error(err);
  }

  userInput.disabled = false;
  sendBtn.disabled = false;
  userInput.focus();
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = userInput.value.trim();
  if (text) sendMessage(text);
});

document.querySelectorAll(".suggestion-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    sendMessage(chip.textContent);
  });
});

newChatBtn.addEventListener("click", createNewChat);

// Boot up & check existing Supabase session
const { data: { session } } = await supabase.auth.getSession();
currentUser = session?.user || null;
updateProfileUI();
await loadUserChats();
if (!currentUser) {
  authOverlay.classList.remove("hidden");
}
