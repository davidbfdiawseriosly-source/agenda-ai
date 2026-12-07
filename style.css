*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
}

body {
  background-color: #161618;
  color: #ffffff;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.hidden { display: none !important; }

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes modalPop {
  from { opacity: 0; transform: scale(0.92) translateY(10px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes msgSlideIn {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes pulseDot {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.35); opacity: 0.6; }
}
@keyframes typingBounce {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
  40% { transform: translateY(-5px); opacity: 1; }
}

.auth-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.78);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  animation: fadeIn 0.2s ease;
}

.auth-card {
  background: #1e1e22;
  border: 1px solid #323238;
  border-radius: 22px;
  padding: 32px;
  width: 92%;
  max-width: 400px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
  text-align: center;
  animation: modalPop 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.auth-logo {
  width: 54px;
  height: 54px;
  background: #000000;
  border-radius: 14px;
  padding: 6px;
  margin: 0 auto 14px;
}

.auth-card h2 { font-size: 1.45rem; font-weight: 700; margin-bottom: 4px; }
.auth-subtitle { font-size: 0.9rem; color: #9a9aa2; margin-bottom: 20px; }

.auth-tabs {
  display: flex;
  background: #121214;
  padding: 4px;
  border-radius: 12px;
  margin-bottom: 18px;
}

.auth-tab {
  flex: 1;
  padding: 8px;
  border: none;
  background: transparent;
  color: #8e8e98;
  font-weight: 600;
  font-size: 0.9rem;
  border-radius: 9px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.auth-tab.active { background: #28282e; color: #ffffff; }

.auth-form { display: flex; flex-direction: column; gap: 14px; text-align: left; }
.input-group { display: flex; flex-direction: column; gap: 6px; }
.input-group label { font-size: 0.8rem; font-weight: 600; color: #b5b5be; }

.input-group input {
  background: #121214;
  border: 1px solid #303036;
  border-radius: 11px;
  padding: 11px 14px;
  color: #ffffff;
  font-size: 0.95rem;
  outline: none;
}

.input-group input:focus { border-color: #2185ff; }
.auth-error { color: #ff5c5c; font-size: 0.82rem; min-height: 16px; }

.auth-submit-btn {
  width: 100%;
  padding: 12px;
  background: #2185ff;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}

.guest-btn {
  margin-top: 14px;
  background: transparent;
  border: none;
  color: #8e8e98;
  font-size: 0.88rem;
  cursor: pointer;
}

.guest-btn:hover { color: #ffffff; }

.titlebar {
  height: 62px;
  background-color: #000000;
  border-bottom: 1px solid #242428;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  flex-shrink: 0;
}

.brand { display: flex; align-items: center; gap: 12px; }

.icon-btn {
  background: transparent;
  border: none;
  color: #a0a0a8;
  padding: 8px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.icon-btn:hover { background: #1e1e22; color: #ffffff; }

.logo-icon {
  width: 36px;
  height: 36px;
  background-color: #000000;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.25s ease;
}

.logo-icon:hover { transform: scale(1.1) rotate(-4deg); }
.brand-name { font-size: 1.35rem; font-weight: 700; }
.header-right { display: flex; align-items: center; gap: 14px; }

.status-pill {
  display: flex;
  align-items: center;
  gap: 7px;
  background: #161618;
  border: 1px solid #2a2a30;
  padding: 5px 12px;
  border-radius: 999px;
}

.status-dot {
  width: 8px;
  height: 8px;
  background: #22c55e;
  border-radius: 50%;
  animation: pulseDot 2s infinite ease-in-out;
}

.status-text { font-size: 0.8rem; color: #b0b0b8; }

.header-auth-btn {
  background: #2185ff;
  color: #ffffff;
  border: none;
  padding: 7px 14px;
  border-radius: 10px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.workspace { display: flex; flex: 1; overflow: hidden; }

.sidebar {
  width: 245px;
  background-color: #242428;
  border-right: 1px solid #303036;
  padding: 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex-shrink: 0;
  transition: margin-left 0.28s ease;
}

.sidebar.collapsed { margin-left: -245px; }

.new-chat-btn {
  width: 100%;
  padding: 11px 14px;
  background-color: #161618;
  color: #ffffff;
  border: 1px solid #383840;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
}

.new-chat-btn:hover { border-color: #2185ff; }

.history-label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: #8e8e98;
  padding: 6px 8px 2px;
}

.history-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
  flex: 1;
}

.history-item {
  padding: 9px 10px;
  border-radius: 10px;
  font-size: 0.88rem;
  color: #d4d4dc;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.history-item:hover { background-color: #303036; }
.history-item.active { background-color: #161618; color: #ffffff; font-weight: 600; }
.history-title { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1; }

.delete-chat-btn {
  background: transparent;
  border: none;
  color: #7a7a85;
  font-size: 1rem;
  cursor: pointer;
  opacity: 0;
  padding: 0 4px;
}

.history-item:hover .delete-chat-btn { opacity: 1; }
.delete-chat-btn:hover { color: #ff5c5c; }

.sidebar-footer {
  border-top: 1px solid #323238;
  padding-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.user-badge { display: flex; align-items: center; gap: 10px; overflow: hidden; }

.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2185ff, #0051b5);
  color: #ffffff;
  font-weight: 700;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-meta { overflow: hidden; }
.user-name { font-size: 0.9rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.user-plan { font-size: 0.72rem; color: #8e8e98; }

.logout-btn {
  background: transparent;
  border: none;
  color: #8e8e98;
  padding: 6px;
  border-radius: 8px;
  cursor: pointer;
}

.logout-btn:hover { background: #323238; color: #ffffff; }

.chat-area {
  flex: 1;
  background-color: #161618;
  display: flex;
  flex-direction: column;
  position: relative;
}

.chat-box {
  flex: 1;
  overflow-y: auto;
  padding: 32px 40px 20px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  scroll-behavior: smooth;
}

.message-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  max-width: 820px;
  width: 100%;
  margin: 0 auto;
  animation: msgSlideIn 0.25s ease;
}

.message-row.user { flex-direction: row-reverse; }

.ai-avatar {
  width: 38px;
  height: 38px;
  background-color: #000000;
  border-radius: 10px;
  padding: 4px;
  flex-shrink: 0;
}

.message-text {
  font-size: 1.08rem;
  line-height: 1.55;
  color: #f0f0f5;
  padding-top: 5px;
  word-break: break-word;
}

.message-row.user .message-text {
  background-color: #26262c;
  border: 1px solid #34343c;
  padding: 11px 17px;
  border-radius: 18px;
  border-bottom-right-radius: 4px;
  max-width: 75%;
  white-space: pre-wrap;
}

.message-row.assistant .message-text p {
  margin-bottom: 10px;
}

.message-row.assistant .message-text p:last-child {
  margin-bottom: 0;
}

.message-row.assistant .message-text strong {
  font-weight: 700;
  color: #ffffff;
}

.code-block-wrapper {
  background-color: #0d0d10;
  border: 1px solid #2e2e36;
  border-radius: 12px;
  margin: 14px 0;
  overflow: hidden;
}

.code-block-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #1a1a20;
  padding: 7px 14px;
  border-bottom: 1px solid #2e2e36;
  font-size: 0.78rem;
  color: #9a9aa6;
  text-transform: lowercase;
  font-family: "Segoe UI", system-ui, sans-serif;
}

.copy-code-btn {
  background: transparent;
  border: 1px solid #383842;
  color: #d4d4dc;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.15s ease;
}

.copy-code-btn:hover {
  background: #282830;
  border-color: #2185ff;
  color: #ffffff;
}

.code-block-wrapper pre {
  margin: 0;
  padding: 14px 16px;
  overflow-x: auto;
  background: transparent;
  border: none;
}

.code-block-wrapper code {
  font-family: "Cascadia Code", "Fira Code", "Courier New", monospace;
  font-size: 0.9rem;
  line-height: 1.5;
  color: #e4e4ec;
}

.message-row.assistant .message-text :not(pre) > code {
  background-color: #25252c;
  border: 1px solid #34343e;
  padding: 2px 6px;
  border-radius: 6px;
  font-family: "Courier New", monospace;
  font-size: 0.88em;
  color: #61dafb;
}

.message-row.assistant .message-text ul,
.message-row.assistant .message-text ol {
  margin: 8px 0 10px 20px;
}

.message-row.assistant .message-text li {
  margin-bottom: 4px;
}

.typing-dots { display: inline-flex; align-items: center; gap: 5px; padding: 10px 4px; }
.typing-dots span {
  width: 7px;
  height: 7px;
  background-color: #2185ff;
  border-radius: 50%;
  animation: typingBounce 1.2s infinite ease-in-out;
}
.typing-dots span:nth-child(2) { animation-delay: 0.15s; }
.typing-dots span:nth-child(3) { animation-delay: 0.3s; }

.suggestions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  padding: 0 24px 12px;
  max-width: 860px;
  margin: 0 auto;
  animation: fadeIn 0.3s ease;
}

.suggestion-chip {
  background: #202025;
  border: 1px solid #303038;
  color: #c8c8d0;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.18s ease;
}

.suggestion-chip:hover {
  background: #282830;
  border-color: #2185ff;
  color: #ffffff;
  transform: translateY(-2px);
}

.input-wrapper { padding: 10px 28px 24px; }

.prompt-pill {
  background-color: #0d0d0f;
  border: 1px solid #2a2a32;
  border-radius: 26px;
  padding: 10px 14px 10px 22px;
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 820px;
  margin: 0 auto;
}

.prompt-pill:focus-within { border-color: #2185ff; }

#user-input {
  flex: 1;
  background: transparent;
  border: none;
  color: #ffffff;
  font-size: 1.05rem;
  outline: none;
}

#user-input::placeholder { color: #666670; }

.send-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: none;
  background-color: #2185ff;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.send-btn:disabled {
  background-color: #26262c;
  color: #666670;
  cursor: not-allowed;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #121214;
  border: 1px solid #303036;
  padding: 12px 14px;
  border-radius: 12px;
}

.settings-select {
  background: #121214;
  border: 1px solid #303036;
  border-radius: 11px;
  padding: 11px 14px;
  color: #ffffff;
  font-size: 0.95rem;
  outline: none;
  cursor: pointer;
  width: 100%;
}

.settings-select:focus { border-color: #2185ff; }

.switch {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  flex-shrink: 0;
}

.switch input { opacity: 0; width: 0; height: 0; }

.slider {
  position: absolute;
  cursor: pointer;
  inset: 0;
  background-color: #2e2e36;
  border-radius: 24px;
  transition: 0.25s;
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: #ffffff;
  border-radius: 50%;
  transition: 0.25s;
}

input:checked + .slider { background-color: #2185ff; }
input:checked + .slider:before { transform: translateX(20px); }
