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
    const display = currentUser.user_metadata?.display_name || currentUser.email.split("@").at(0);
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
    tabSignup.
