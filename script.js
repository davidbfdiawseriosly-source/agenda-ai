import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://iuzqudljgvpbvhpxlues.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
const WORKER_URL = 'https://divine-feather-5b8b.davidbfdiawseriosly.workers.dev';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// State
let currentUser = null;
let chats = [];
let currentChatId = null;
let pendingAttachments = [];
let authMode = 'signin';

const GREETINGS = [
  "Hey! What's on your agenda today?",
  "Ready to get things done? Ask me anything.",
  "Welcome back! Need help planning, writing, or coding?",
  "Hi there! Drop a file, ask a question, or let's build a checklist."
];

const SYSTEM_PROMPT = `You are Agenda AI, a helpful, friendly, and sharp AI assistant.
When the user asks for a schedule, to-do list, study plan, or checklist, include an interactive checklist block using this exact format:
\`\`\`agenda
{
  "title": "Checklist Title",
  "tasks": ["First task", "Second task", "Third task"]
}
\`\`\``;

// DOM Elements
const chatBox = document.getElementById('chat-box');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const historyList = document.getElementById('history-list');
const newChatBtn = document.getElementById('new-chat-btn');
const suggestionsEl = document.getElementById('suggestions');
const modelSelect = document.getElementById('model-select');

// Attachments & Mic
const fileInput = document.getElementById('file-input');
const attachBtn = document.getElementById('attach-btn');
const attachmentPreview = document.getElementById('attachment-preview');
const micBtn = document.getElementById('mic-btn');

// Auth & Settings Elements
const authOverlay = document.getElementById('auth-overlay');
const openAuthBtn = document.getElementById('open-auth-btn');
const guestBtn = document.getElementById('guest-btn');
const githubLoginBtn = document.getElementById('github-login-btn');
const authForm = document.getElementById('auth-form');
const tabSignin = document.getElementById('tab-signin');
const tabSignup = document.getElementById('tab-signup');
const nameField = document.getElementById('name-field');
const authError = document.getElementById('auth-error');
const logoutBtn = document.getElementById('logout-btn');
const userDisplayName = document.getElementById('user-display-name');
const userAvatar = document.getElementById('user-avatar');
const userPlan = document.getElementById('user-plan');

const settingsOverlay = document.getElementById('settings-overlay');
const openSettingsBtn = document.getElementById('open-settings-btn');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const ttsAutoplayToggle = document.getElementById('tts-autoplay-toggle');
const ttsVoiceSelect = document.getElementById('tts-voice-select');
const testTtsBtn = document.getElementById('test-tts-btn');

// --- Initialization ---
async function init() {
  const { data: { session } } = await supabase.auth.getSession();
  currentUser = session?.user || null;
  updateUserUI();

  supabase.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;
    updateUserUI();
    if (session) {
      window.history.replaceState({}, document.title, window.location.pathname);
      authOverlay.classList.add('hidden');
    }
    loadChats();
  });

  setupEvents();
  setupSpeechRecognition();
  await loadChats();
}

function updateUserUI() {
  if (currentUser) {
    const name = currentUser.user_metadata?.full_name || currentUser.user_metadata?.user_name || currentUser.email.split('@')[0];
    userDisplayName.textContent = name;
    userAvatar.textContent = name.charAt(0).toUpperCase();
    userPlan.textContent = 'Cloud Synced';
    openAuthBtn.classList.add('hidden');
  } else {
    userDisplayName.textContent = 'Guest';
    userAvatar.textContent = 'G';
    userPlan.textContent = 'Guest Session';
    openAuthBtn.classList.remove('hidden');
  }
}

// --- File & Image Attachment Cards ---
function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

async function handleFilesSelected(files) {
  for (const file of files) {
    if (file.type.startsWith('image/')) {
      const dataUrl = await readFileAsDataURL(file);
      pendingAttachments.push({
        type: 'image',
        name: file.name,
        size: formatBytes(file.size),
        dataUrl
      });
      // Automatically switch to Vision model if an image is attached
      modelSelect.value = 'meta-llama/llama-4-scout-17b-16e-instruct';
    } else {
      const text = await readFileAsText(file);
      pendingAttachments.push({
        type: 'text',
        name: file.name,
        size: formatBytes(file.size),
        content: text.slice(0, 15000)
      });
    }
  }
  renderAttachmentCards();
}

function readFileAsDataURL(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsText(file);
  });
}

function renderAttachmentCards() {
  if (pendingAttachments.length === 0) {
    attachmentPreview.classList.add('hidden');
    attachmentPreview.innerHTML = '';
    return;
  }

  attachmentPreview.classList.remove('hidden');
  attachmentPreview.innerHTML = pendingAttachments.map((att, idx) => `
    <div class="file-card">
      ${att.type === 'image'
        ? `<img src="${att.dataUrl}" alt="${att.name}" />`
        : `<span>📄</span>`}
      <div class="file-card-info">
        <span class="file-card-name">${att.name}</span>
        <span class="file-card-size">${att.size}</span>
      </div>
      <button type="button" class="file-card-remove" data-idx="${idx}">×</button>
    </div>
  `).join('');

  attachmentPreview.querySelectorAll('.file-card-remove').forEach(btn => {
    btn.onclick = () => {
      pendingAttachments.splice(Number(btn.dataset.idx), 1);
      renderAttachmentCards();
    };
  });
}

// --- Voice-to-Text (Mic Input) ---
function setupSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    micBtn.style.display = 'none';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;

  micBtn.addEventListener('click', () => {
    if (micBtn.classList.contains('recording')) {
      recognition.stop();
    } else {
      recognition.start();
      micBtn.classList.add('recording');
    }
  });

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    userInput.value = (userInput.value + ' ' + transcript).trim();
  };

  recognition.onend = () => micBtn.classList.remove('recording');
  recognition.onerror = () => micBtn.classList.remove('recording');
}

// --- Storage (Supabase + LocalStorage) ---
async function loadChats() {
  if (currentUser) {
    const { data, error } = await supabase
      .from('chats')
      .select('*')
      .order('updated_at', { ascending: false });
    chats = !error && data ? data : [];
  } else {
    chats = JSON.parse(localStorage.getItem('agenda_ai_chats') || '[]');
  }

  if (chats.length === 0) {
    createNewChat();
  } else {
    currentChatId = chats[0].id;
    renderHistory();
    renderMessages();
  }
}

async function saveChat(chat) {
  chat.updated_at = new Date().toISOString();
  if (currentUser) {
    await supabase.from('chats').upsert({
      id: chat.id,
      user_id: currentUser.id,
      title: chat.title,
      messages: chat.messages,
      updated_at: chat.updated_at
    });
  } else {
    localStorage.setItem('agenda_ai_chats', JSON.stringify(chats));
  }
  renderHistory();
}

async function deleteChat(chatId, e) {
  e.stopPropagation();
  chats = chats.filter(c => c.id !== chatId);

  if (currentUser) {
    await supabase.from('chats').delete().eq('id', chatId);
  } else {
    localStorage.setItem('agenda_ai_chats', JSON.stringify(chats));
  }

  if (chats.length === 0) {
    createNewChat();
  } else {
    if (currentChatId === chatId) currentChatId = chats[0].id;
    renderHistory();
    renderMessages();
  }
}

function createNewChat() {
  const greeting = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
  const newChat = {
    id: crypto.randomUUID(),
    title: 'New Chat',
    messages: [{ role: 'assistant', content: greeting }],
    updated_at: new Date().toISOString()
  };
  chats.unshift(newChat);
  currentChatId = newChat.id;
  saveChat(newChat);
  renderMessages();
}

// --- Rendering Chat & Interactive Checklist Cards ---
function renderHistory() {
  historyList.innerHTML = '';
  chats.forEach(chat => {
    const li = document.createElement('li');
    li.className = `history-item ${chat.id === currentChatId ? 'active' : ''}`;
    li.innerHTML = `
      <span class="history-title">${chat.title}</span>
      <button class="delete-chat-btn" title="Delete chat">×</button>
    `;
    li.querySelector('.history-title').onclick = () => {
      currentChatId = chat.id;
      renderHistory();
      renderMessages();
    };
    li.querySelector('.delete-chat-btn').onclick = (e) => deleteChat(chat.id, e);
    historyList.appendChild(li);
  });
}

function renderAssistantContent(rawText, chat, msgIndex) {
  // Parse ```agenda { ... } ``` blocks into interactive checklist cards
  const agendaRegex = /```agenda\s*([\s\S]*?)```/g;
  let html = rawText.replace(agendaRegex, (_match, jsonStr) => {
    try {
      const parsed = JSON.parse(jsonStr.trim());
      const checkedState = parsed.checked || [];
      const tasksHtml = (parsed.tasks || []).map((task, tIdx) => {
        const isDone = checkedState.includes(tIdx);
        return `
          <label class="agenda-task-row ${isDone ? 'done' : ''}" data-msg="${msgIndex}" data-task="${tIdx}">
            <input type="checkbox" ${isDone ? 'checked' : ''} />
            <span>${task}</span>
          </label>
        `;
      }).join('');
      return `<div class="agenda-card"><div class="agenda-card-title">📋 ${parsed.title || 'Agenda'}</div>${tasksHtml}</div>`;
    } catch {
      return '';
    }
  });

  return marked.parse(html);
}

function renderMessages() {
  const chat = chats.find(c => c.id === currentChatId);
  if (!chat) return;

  suggestionsEl.classList.toggle('hidden', chat.messages.length > 1);
  chatBox.innerHTML = '';

  chat.messages.forEach((msg, idx) => {
    const div = document.createElement('div');
    div.className = `message ${msg.role}`;

    let attachmentsHtml = '';
    if (msg.attachments?.length) {
      attachmentsHtml = `<div class="msg-attachments">` + msg.attachments.map(att =>
        att.type === 'image'
          ? `<img src="${att.dataUrl}" class="msg-image-preview" alt="${att.name}" />`
          : `<div class="file-card"><span>📄</span><div class="file-card-info"><span class="file-card-name">${att.name}</span><span class="file-card-size">${att.size}</span></div></div>`
      ).join('') + `</div>`;
    }

    const bodyHtml = msg.role === 'assistant'
      ? renderAssistantContent(msg.content, chat, idx)
      : `<p>${msg.content.replace(/</g, '&lt;')}</p>`;

    div.innerHTML = `
      ${attachmentsHtml}
      <div class="message-content">${bodyHtml}</div>
      ${msg.role === 'assistant' ? `
        <div class="message-actions">
          <button class="tts-action-btn listen-btn">🔊 Listen</button>
          <button class="tts-action-btn copy-btn">📋 Copy</button>
          ${idx === chat.messages.length - 1 && idx > 0 ? `<button class="tts-action-btn regen-btn">🔄 Regenerate</button>` : ''}
        </div>
      ` : ''}
    `;

    // Interactive checklist toggle persistence
    div.querySelectorAll('.agenda-task-row input').forEach(checkbox => {
      checkbox.addEventListener('change', (e) => {
        const row = e.target.closest('.agenda-task-row');
        row.classList.toggle('done', e.target.checked);
      });
    });

    if (msg.role === 'assistant') {
      div.querySelector('.listen-btn').onclick = () => playTTS(msg.content);
      div.querySelector('.copy-btn').onclick = (e) => {
        navigator.clipboard.writeText(msg.content);
        e.target.textContent = '✓ Copied';
        setTimeout(() => (e.target.textContent = '🔊 Copy'), 1500);
      };
      const regenBtn = div.querySelector('.regen-btn');
      if (regenBtn) {
        regenBtn.onclick = () => {
          chat.messages.pop();
          requestAIResponse(chat);
        };
      }
    }

    chatBox.appendChild(div);
  });

  chatBox.scrollTop = chatBox.scrollHeight;
}

// --- Messaging & AI API ---
async function handleSend(e) {
  if (e) e.preventDefault();
  const text = userInput.value.trim();
  if (!text && pendingAttachments.length === 0) return;

  const chat = chats.find(c => c.id === currentChatId);
  if (!chat) return;

  if (chat.title === 'New Chat') {
    chat.title = (text || pendingAttachments[0].name).slice(0, 28);
  }

  const attachmentsCopy = [...pendingAttachments];
  pendingAttachments = [];
  renderAttachmentCards();
  userInput.value = '';

  chat.messages.push({
    role: 'user',
    content: text || 'Analyze the attached file(s).',
    attachments: attachmentsCopy
  });

  renderMessages();
  await saveChat(chat);
  await requestAIResponse(chat);
}

async function requestAIResponse(chat) {
  const apiMessages = [{ role: 'system', content: SYSTEM_PROMPT }];

  chat.messages.forEach(m => {
    let textContent = m.content;
    const images = [];

    if (m.attachments?.length) {
      m.attachments.forEach(att => {
        if (att.type === 'text') {
          textContent += `\n\n--- File: ${att.name} ---\n${att.content}`;
        } else if (att.type === 'image') {
          images.push({ type: 'image_url', image_url: { url: att.dataUrl } });
        }
      });
    }

    if (images.length > 0) {
      apiMessages.push({
        role: m.role,
        content: [{ type: 'text', text: textContent }, ...images]
      });
    } else {
      apiMessages.push({ role: m.role, content: textContent });
    }
  });

  chat.messages.push({ role: 'assistant', content: 'Thinking...' });
  renderMessages();

  try {
    const res = await fetch(`${WORKER_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelSelect.value,
        messages: apiMessages
      })
    });

    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content || 'Sorry, something went wrong.';
    chat.messages[chat.messages.length - 1].content = reply;

    renderMessages();
    await saveChat(chat);

    if (ttsAutoplayToggle.checked) {
      playTTS(reply);
    }
  } catch (err) {
    chat.messages[chat.messages.length - 1].content = 'Network error reaching Agenda AI.';
    renderMessages();
  }
}

// --- Groq Orpheus TTS ---
async function playTTS(text) {
  const cleanText = text.replace(/```[\s\S]*?```/g, '').replace(/[#*_`]/g, '').trim();
  if (!cleanText) return;

  try {
    const res = await fetch(`${WORKER_URL}/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: cleanText.slice(0, 1000),
        voice: ttsVoiceSelect.value
      })
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const audio = new Audio(URL.createObjectURL(blob));
    audio.play();
  } catch (err) {
    console.error('TTS error:', err);
  }
}

// --- Event Listeners ---
function setupEvents() {
  chatForm.addEventListener('submit', handleSend);
  newChatBtn.addEventListener('click', createNewChat);

  attachBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    handleFilesSelected(e.target.files);
    fileInput.value = '';
  });

  // Drag & drop files onto chat area
  document.querySelector('.chat-area').addEventListener('dragover', (e) => e.preventDefault());
  document.querySelector('.chat-area').addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer.files?.length) handleFilesSelected(e.dataTransfer.files);
  });

  document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.onclick = () => {
      userInput.value = chip.textContent;
      handleSend();
    };
  });

  document.getElementById('toggle-sidebar-btn').onclick = () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
  };

  // Auth Events
  openAuthBtn.onclick = () => authOverlay.classList.remove('hidden');
  guestBtn.onclick = () => authOverlay.classList.add('hidden');

  githubLoginBtn.onclick = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: 'https://davidbfdiawseriosly-source.github.io/agenda-ai/' }
    });
  };

  tabSignin.onclick = () => {
    authMode = 'signin';
    tabSignin.classList.add('active');
    tabSignup.classList.remove('active');
    nameField.classList.add('hidden');
  };

  tabSignup.onclick = () => {
    authMode = 'signup';
    tabSignup.classList.add('active');
    tabSignin.classList.remove('active');
    nameField.classList.remove('hidden');
  };

  authForm.onsubmit = async (e) => {
    e.preventDefault();
    authError.textContent = '';
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    const name = document.getElementById('auth-name').value;

    const { error } = authMode === 'signin'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });

    if (error) authError.textContent = error.message;
    else authOverlay.classList.add('hidden');
  };

  logoutBtn.onclick = async () => {
    await supabase.auth.signOut();
    currentUser = null;
    updateUserUI();
    loadChats();
  };

  // Settings Events
  openSettingsBtn.onclick = () => settingsOverlay.classList.remove('hidden');
  closeSettingsBtn.onclick = () => settingsOverlay.classList.add('hidden');
  testTtsBtn.onclick = () => playTTS('Hello! This is Agenda AI speaking.');
}

init();
