<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Agenda AI</title>
  <meta name="description" content="Agenda AI — an assistant with web search, interactive checklists, and downloadable file cards." />
  <meta name="theme-color" content="#0c0c0e" />
  <link rel="icon" type="image/png" href="favicon.png" />
  <style>
    :root {
      --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
      --ease-smooth: cubic-bezier(0.22, 1, 0.36, 1);
      --ease-spring: cubic-bezier(0.34, 1.4, 0.64, 1);
    }

    :root[data-theme="dark"] {
      --bg-main: #0c0c0e;
      --sidebar-bg: #121216;
      --card-bg: #18181c;
      --border-color: #282830;
      --text-main: #f0f0f5;
      --text-muted: #9a9aa2;
      --accent: #2185ff;
      --accent-hover: #0066ff;
      --input-bg: #18181c;
    }

    :root[data-theme="light"] {
      --bg-main: #f4f4f7;
      --sidebar-bg: #eaeaef;
      --card-bg: #ffffff;
      --border-color: #d1d1d8;
      --text-main: #1a1a24;
      --text-muted: #666675;
      --accent: #0066ff;
      --accent-hover: #0052cc;
      --input-bg: #ffffff;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      transition: background-color 0.25s var(--ease-smooth), color 0.25s var(--ease-smooth), border-color 0.25s var(--ease-smooth);
    }

    body {
      background-color: var(--bg-main);
      color: var(--text-main);
      height: 100vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .hidden { display: none !important; }

    button:active {
      transform: scale(0.96);
    }

    @keyframes messageIn {
      from { opacity: 0; transform: translateY(10px) scale(0.985); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    @keyframes modalBackdropIn {
      from { opacity: 0; backdrop-filter: blur(0px); }
      to { opacity: 1; backdrop-filter: blur(8px); }
    }

    @keyframes modalCardIn {
      from { opacity: 0; transform: translateY(16px) scale(0.96); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    @keyframes pulseDot {
      0%, 80%, 100% { transform: scale(0.75); opacity: 0.4; }
      40% { transform: scale(1.1); opacity: 1; }
    }

    @keyframes chipIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes pulseMic {
      0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 77, 77, 0.35); }
      50% { transform: scale(1.12); box-shadow: 0 0 0 6px rgba(255, 77, 77, 0); }
    }

    /* GAMING Easter Egg */
    html.gaming-rainbow {
      animation: gamingHueSpin 3s linear infinite;
    }

    @keyframes gamingHueSpin {
      from { filter: hue-rotate(0deg); }
      to { filter: hue-rotate(360deg); }
    }

    #gaming-stage {
      position: fixed;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 999;
    }

    .gaming-bouncer {
      position: absolute;
      width: 110px;
      height: 110px;
      object-fit: cover;
      border-radius: 12px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
      will-change: transform;
    }

    /* Titlebar */
    .titlebar {
      height: 50px;
      background-color: var(--sidebar-bg);
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 16px;
      z-index: 10;
    }

    .brand { display: flex; align-items: center; gap: 10px; }
    .logo-icon {
      width: 28px;
      height: 28px;
      background: var(--text-main);
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px;
      transition: transform 0.35s var(--ease-spring);
    }
    .logo-icon:hover { transform: rotate(-6deg) scale(1.06); }
    .logo-icon svg polygon:first-child { fill: var(--bg-main); }
    .brand-name { font-weight: 600; font-size: 0.95rem; }
    .model-select {
      background-color: var(--card-bg);
      color: var(--text-main);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 4px 10px;
      font-size: 0.8rem;
      outline: none;
      cursor: pointer;
      margin-left: 6px;
      transition: border-color 0.2s var(--ease-smooth), transform 0.2s var(--ease-smooth);
    }
    .model-select:hover { border-color: var(--accent); transform: translateY(-1px); }

    .header-right { display: flex; align-items: center; gap: 12px; }
    .status-pill { display: flex; align-items: center; gap: 6px; font-size: 0.80rem; color: var(--text-muted); }
    .status-dot { width: 8px; height: 8px; background-color: #22c55e; border-radius: 50%; box-shadow: 0 0 8px rgba(34, 197, 94, 0.5); }
    .icon-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      padding: 6px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.2s var(--ease-smooth), background-color 0.2s var(--ease-smooth), transform 0.2s var(--ease-spring);
    }
    .icon-btn:hover { color: var(--text-main); background-color: rgba(128,128,128,0.12); transform: scale(1.06); }
    .header-auth-btn {
      background: var(--accent);
      color: white;
      border: none;
      padding: 6px 14px;
      border-radius: 8px;
      font-size: 0.82rem;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.2s var(--ease-smooth), transform 0.2s var(--ease-spring), box-shadow 0.2s var(--ease-smooth);
    }
    .header-auth-btn:hover {
      background: var(--accent-hover);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(33, 133, 255, 0.3);
    }

    /* Workspace & Sidebar */
    .workspace { display: flex; flex: 1; height: calc(100vh - 50px); overflow: hidden; }
    .sidebar {
      width: 260px;
      background-color: var(--sidebar-bg);
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      padding: 12px;
      opacity: 1;
      transform: translateX(0);
      transition: width 0.35s var(--ease-out-expo), padding 0.35s var(--ease-out-expo), opacity 0.25s var(--ease-smooth), transform 0.35s var(--ease-out-expo), border-color 0.25s;
      overflow: hidden;
      flex-shrink: 0;
    }
    .sidebar.collapsed {
      width: 0;
      padding-left: 0;
      padding-right: 0;
      opacity: 0;
      transform: translateX(-16px);
      border-right-color: transparent;
    }
    .new-chat-btn {
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      color: var(--text-main);
      padding: 10px;
      border-radius: 10px;
      font-size: 0.88rem;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
      white-space: nowrap;
      transition: border-color 0.2s var(--ease-smooth), transform 0.2s var(--ease-spring), box-shadow 0.2s var(--ease-smooth);
    }
    .new-chat-btn:hover { border-color: var(--accent); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.18); }
    .history-label { font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.5px; margin-bottom: 8px; white-space: nowrap; }
    .history-list { list-style: none; flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
    .history-item {
      padding: 8px 10px;
      border-radius: 8px;
      font-size: 0.85rem;
      color: var(--text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: background-color 0.2s var(--ease-smooth), color 0.2s var(--ease-smooth), transform 0.2s var(--ease-smooth);
    }
    .history-item:hover { background-color: var(--card-bg); color: var(--text-main); transform: translateX(3px); }
    .history-item.active { background-color: var(--card-bg); color: var(--text-main); }
    .history-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
    .delete-chat-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 0.95rem;
      opacity: 0;
      padding: 0 4px;
      transition: opacity 0.2s var(--ease-smooth), color 0.2s var(--ease-smooth), transform 0.2s var(--ease-spring);
    }
    .history-item:hover .delete-chat-btn { opacity: 1; }
    .delete-chat-btn:hover { color: #ff4d4d; transform: scale(1.2); }

    .sidebar-footer { border-top: 1px solid var(--border-color); padding-top: 12px; display: flex; align-items: center; justify-content: space-between; white-space: nowrap; }
    .user-badge { display: flex; align-items: center; gap: 10px; cursor: pointer; }
    .user-avatar { width: 32px; height: 32px; background: var(--accent); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.85rem; }
    .user-name { font-size: 0.85rem; font-weight: 500; }
    .user-plan { font-size: 0.72rem; color: var(--text-muted); }
    .footer-actions { display: flex; gap: 4px; }

    /* Chat Area */
    .chat-area { flex: 1; display: flex; flex-direction: column; position: relative; height: 100%; overflow: hidden; }
    .chat-box { flex: 1; overflow-y: auto; padding: 24px; display: flex; flex-direction: column; gap: 20px; max-width: 840px; width: 100%; margin: 0 auto; scroll-behavior: smooth; }
    .message {
      display: flex;
      flex-direction: column;
      max-width: 80%;
      line-height: 1.5;
      font-size: 0.92rem;
      animation: messageIn 0.35s var(--ease-out-expo) both;
    }
    .message.user { align-self: flex-end; background-color: var(--card-bg); border: 1px solid var(--border-color); padding: 12px 16px; border-radius: 14px 14px 2px 14px; }
    .message.assistant { align-self: flex-start; background: transparent; padding: 4px 0; color: var(--text-main); width: 100%; }

    .thinking-indicator { display: inline-flex; align-items: center; gap: 5px; padding: 6px 2px; color: var(--text-muted); font-size: 0.88rem; }
    .thinking-dot { width: 6px; height: 6px; border-radius: 50%; background-color: var(--accent); animation: pulseDot 1.2s infinite var(--ease-smooth); }
    .thinking-dot:nth-child(2) { animation-delay: 0.16s; }
    .thinking-dot:nth-child(3) { animation-delay: 0.32s; }

    .message-actions { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
    .tts-action-btn {
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      color: var(--text-muted);
      font-size: 0.78rem;
      padding: 4px 10px;
      border-radius: 6px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      transition: color 0.2s var(--ease-smooth), border-color 0.2s var(--ease-smooth), transform 0.2s var(--ease-spring);
    }
    .tts-action-btn:hover { color: var(--text-main); border-color: var(--accent); transform: translateY(-1px); }

    /* Suggestions */
    .suggestions { display: flex; gap: 10px; padding: 0 24px 16px 24px; max-width: 840px; width: 100%; margin: 0 auto; flex-wrap: wrap; }
    .suggestion-chip {
      background-color: var(--card-bg);
      border: 1px solid var(--border-color);
      color: var(--text-muted);
      padding: 8px 14px;
      border-radius: 16px;
      font-size: 0.82rem;
      cursor: pointer;
      animation: chipIn 0.4s var(--ease-out-expo) both;
      transition: border-color 0.2s var(--ease-smooth), color 0.2s var(--ease-smooth), transform 0.22s var(--ease-spring), box-shadow 0.22s var(--ease-smooth);
    }
    .suggestion-chip:nth-child(2) { animation-delay: 0.05s; }
    .suggestion-chip:nth-child(3) { animation-delay: 0.1s; }
    .suggestion-chip:nth-child(4) { animation-delay: 0.15s; }
    .suggestion-chip:hover {
      border-color: var(--accent);
      color: var(--text-main);
      transform: translateY(-2px);
      box-shadow: 0 6px 14px rgba(0,0,0,0.16);
    }

    /* Input Area */
    .input-wrapper { padding: 16px 24px 24px 24px; background: linear-gradient(to top, var(--bg-main) 80%, transparent); display: flex; justify-content: center; }
    .input-stack { max-width: 800px; width: 100%; display: flex; flex-direction: column; gap: 8px; }
    .attachment-preview { display: flex; flex-wrap: wrap; gap: 8px; padding: 6px 8px; background-color: var(--sidebar-bg); border: 1px solid var(--border-color); border-radius: 12px; animation: messageIn 0.25s var(--ease-out-expo); }
    .file-card { display: flex; align-items: center; gap: 8px; background-color: var(--card-bg); border: 1px solid var(--border-color); border-radius: 8px; padding: 6px 10px; font-size: 0.8rem; color: var(--text-main); max-width: 220px; }
    .file-card img { width: 28px; height: 28px; object-fit: cover; border-radius: 4px; }
    .file-card-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 500; }
    .file-card-remove { background: transparent; border: none; color: var(--text-muted); cursor: pointer; font-size: 1rem; transition: color 0.2s, transform 0.2s var(--ease-spring); }
    .file-card-remove:hover { color: #ff4d4d; transform: scale(1.2); }

    .msg-attachments { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 6px; }
    .msg-image-preview { max-width: 240px; max-height: 180px; border-radius: 10px; border: 1px solid var(--border-color); }

    .prompt-pill {
      background-color: var(--input-bg);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
      transition: border-color 0.25s var(--ease-smooth), box-shadow 0.25s var(--ease-smooth), transform 0.25s var(--ease-smooth);
    }
    .prompt-pill:focus-within {
      border-color: var(--accent);
      box-shadow: 0 6px 24px rgba(33, 133, 255, 0.16);
      transform: translateY(-1px);
    }
    .prompt-pill input[type="text"] { flex: 1; background: transparent; border: none; color: var(--text-main); font-size: 0.92rem; outline: none; }
    .pill-icon-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      padding: 6px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.2s var(--ease-smooth), background-color 0.2s var(--ease-smooth), transform 0.2s var(--ease-spring);
    }
    .pill-icon-btn:hover { color: var(--text-main); background-color: rgba(128,128,128,0.12); transform: scale(1.08); }
    .pill-icon-btn.recording { color: #ff4d4d; animation: pulseMic 1.2s infinite; }

    .send-btn {
      background: var(--accent);
      border: none;
      color: white;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 0.2s var(--ease-smooth), transform 0.22s var(--ease-spring), box-shadow 0.22s var(--ease-smooth);
    }
    .send-btn:hover {
      background: var(--accent-hover);
      transform: scale(1.07) translateY(-1px);
      box-shadow: 0 4px 14px rgba(33, 133, 255, 0.4);
    }

    /* Interactive Agenda Checklist */
    .agenda-card {
      background-color: var(--card-bg);
      border: 1px solid var(--border-color);
      border-left: 3px solid var(--accent);
      border-radius: 10px;
      padding: 12px 14px;
      margin: 10px 0;
      animation: messageIn 0.35s var(--ease-out-expo);
      transition: transform 0.2s var(--ease-smooth), border-color 0.2s var(--ease-smooth);
    }
    .agenda-card:hover { transform: translateY(-1px); }
    .agenda-card-title { font-weight: 600; font-size: 0.92rem; margin-bottom: 8px; color: var(--text-main); }
    .agenda-task-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 5px 0;
      font-size: 0.88rem;
      cursor: pointer;
      transition: opacity 0.2s var(--ease-smooth);
    }
    .agenda-task-row input[type="checkbox"] { accent-color: var(--accent); width: 16px; height: 16px; cursor: pointer; transition: transform 0.2s var(--ease-spring); }
    .agenda-task-row input[type="checkbox"]:checked { transform: scale(1.1); }
    .agenda-task-row.done span { text-decoration: line-through; color: var(--text-muted); }

    /* Downloadable File Card Widget */
    .download-file-card {
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-radius: 10px;
      padding: 12px;
      margin: 10px 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      animation: messageIn 0.35s var(--ease-out-expo);
      transition: border-color 0.2s var(--ease-smooth), transform 0.2s var(--ease-smooth);
    }
    .download-file-card:hover { border-color: var(--accent); transform: translateY(-1px); }
    .download-file-info { display: flex; align-items: center; gap: 10px; overflow: hidden; }
    .download-file-icon { font-size: 1.5rem; }
    .download-file-meta { display: flex; flex-direction: column; overflow: hidden; }
    .download-file-name { font-weight: 600; font-size: 0.88rem; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .download-file-type { font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase; }
    .download-btn {
      background: var(--accent);
      color: white;
      border: none;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 0.8rem;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      text-decoration: none;
      transition: background-color 0.2s, transform 0.2s var(--ease-spring);
    }
    .download-btn:hover { background: var(--accent-hover); transform: translateY(-1px); }

    /* Modals */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.65);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: modalBackdropIn 0.25s var(--ease-out-expo);
    }
    .modal-card {
      background: var(--sidebar-bg);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 28px;
      width: 440px;
      max-width: 90vw;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 50px rgba(0,0,0,0.45);
      animation: modalCardIn 0.35s var(--ease-out-expo);
    }
    .modal-title { font-size: 1.15rem; font-weight: 600; margin-bottom: 4px; display: flex; justify-content: space-between; align-items: center; }
    .modal-subtitle { color: var(--text-muted); font-size: 0.85rem; margin-bottom: 20px; }
    .setting-group { margin-bottom: 16px; }
    .setting-label { font-size: 0.82rem; font-weight: 500; color: var(--text-muted); margin-bottom: 6px; display: block; }
    .setting-select, .setting-input {
      width: 100%;
      background: var(--card-bg);
      color: var(--text-main);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 0.88rem;
      outline: none;
      transition: border-color 0.2s var(--ease-smooth), box-shadow 0.2s var(--ease-smooth);
    }
    .setting-select:focus, .setting-input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(33, 133, 255, 0.16);
    }
    .modal-btn {
      width: 100%;
      background: var(--accent);
      color: white;
      border: none;
      padding: 10px;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      margin-top: 8px;
      transition: background-color 0.2s var(--ease-smooth), transform 0.2s var(--ease-spring), box-shadow 0.2s var(--ease-smooth);
    }
    .modal-btn:hover { background: var(--accent-hover); transform: translateY(-1px); box-shadow: 0 6px 16px rgba(33, 133, 255, 0.28); }
    .modal-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; box-shadow: none; }
    .modal-btn.secondary { background: var(--card-bg); color: var(--text-main); border: 1px solid var(--border-color); }
    .modal-btn.secondary:hover { border-color: var(--accent); box-shadow: 0 4px 12px rgba(0,0,0,0.18); }

    .auth-tabs { display: flex; gap: 8px; margin-bottom: 16px; }
    .auth-tabs .modal-btn { margin-top: 0; }
    .auth-divider { display: flex; align-items: center; gap: 10px; margin: 14px 0 6px 0; color: var(--text-muted); font-size: 0.78rem; }
    .auth-divider::before, .auth-divider::after { content: ""; flex: 1; height: 1px; background: var(--border-color); }
    #auth-error { color: #ff6b6b; font-size: 0.82rem; min-height: 18px; margin-bottom: 8px; line-height: 1.4; }

    /* Smooth UI Motion Upgrade (60fps GPU transform + opacity) */
    .message {
      will-change: transform, opacity;
      animation: messageGlideIn 0.32s var(--ease-out-expo) both;
    }

    @keyframes messageGlideIn {
      from { opacity: 0; transform: translateY(12px) scale(0.985); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .sidebar {
      transition:
        width 0.32s var(--ease-out-expo),
        padding 0.32s var(--ease-out-expo),
        opacity 0.22s var(--ease-smooth),
        transform 0.32s var(--ease-out-expo),
        border-color 0.22s var(--ease-smooth);
    }

    .modal-overlay {
      animation: backdropFade 0.2s var(--ease-smooth) both;
    }

    @keyframes backdropFade {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .modal-card {
      animation: modalPop 0.28s var(--ease-out-expo) both;
    }

    @keyframes modalPop {
      from { opacity: 0; transform: translateY(12px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .suggestion-chip,
    .new-chat-btn,
    .download-file-card,
    .agenda-card,
    .history-item,
    .tts-action-btn,
    .send-btn,
    .pill-icon-btn,
    .icon-btn {
      transition:
        transform 0.2s var(--ease-spring),
        opacity 0.2s var(--ease-smooth),
        background-color 0.2s var(--ease-smooth),
        border-color 0.2s var(--ease-smooth),
        color 0.2s var(--ease-smooth),
        box-shadow 0.2s var(--ease-smooth);
    }

    .download-file-card:hover,
    .agenda-card:hover {
      transform: translateY(-2px) scale(1.005);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);
    }

    .send-btn:active,
    .header-auth-btn:active,
    .modal-btn:active,
    .suggestion-chip:active,
    .tts-action-btn:active,
    .icon-btn:active {
      transform: scale(0.94);
    }

    @media (max-width: 700px) {
      .titlebar {
        padding: 0 10px;
        gap: 6px;
      }
      .brand-name {
        display: none;
      }
      .model-select {
        max-width: 145px;
        font-size: 0.75rem;
        margin-left: 2px;
      }
      .status-text {
        display: none;
      }
      .workspace {
        position: relative;
      }
      .sidebar {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        z-index: 25;
        box-shadow: 8px 0 24px rgba(0, 0, 0, 0.45);
      }
      .chat-box {
        padding: 14px 12px;
      }
      .message {
        max-width: 95%;
      }
      .suggestions {
        padding: 0 12px 12px 12px;
        gap: 6px;
      }
      .suggestion-chip {
        padding: 6px 10px;
        font-size: 0.78rem;
      }
      .input-wrapper {
        padding: 10px 12px 14px 12px;
      }
      .prompt-pill {
        padding: 8px 10px;
        gap: 6px;
      }
      .prompt-pill input[type="text"] {
        min-width: 0;
        font-size: 0.88rem;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
    }
  </style>
</head>
<body>
  <!-- Auth Modal -->
  <div id="auth-overlay" class="modal-overlay hidden">
    <div class="modal-card">
      <div class="modal-title">
        <span>Welcome to Agenda AI</span>
        <button type="button" id="close-auth-btn" class="icon-btn" title="Close">✕</button>
      </div>
      <div class="modal-subtitle">Sign in with email or GitHub to sync your chats across devices</div>

      <div class="auth-tabs">
        <button type="button" id="tab-signin" class="modal-btn">Sign In</button>
        <button type="button" id="tab-signup" class="modal-btn secondary">Sign Up</button>
      </div>

      <form id="auth-form">
        <div id="name-field" class="setting-group hidden">
          <label class="setting-label" for="auth-name">Display Name</label>
          <input type="text" id="auth-name" class="setting-input" placeholder="Your name" autocomplete="name" />
        </div>

        <div class="setting-group">
          <label class="setting-label" for="auth-email">Email</label>
          <input type="email" id="auth-email" class="setting-input" placeholder="you@example.com" autocomplete="email" required />
        </div>

        <div class="setting-group">
          <label class="setting-label" for="auth-password">Password</label>
          <input type="password" id="auth-password" class="setting-input" placeholder="••••••••" autocomplete="current-password" minlength="6" required />
        </div>

        <div id="auth-error"></div>

        <button type="submit" id="auth-submit-btn" class="modal-btn">Sign In</button>
      </form>

      <div class="auth-divider"><span>or</span></div>

      <button type="button" id="github-login-btn" class="modal-btn" style="background: #242428; border: 1px solid #383840;">Sign in with GitHub</button>
      <button type="button" id="guest-btn" class="modal-btn secondary">Continue as Guest</button>
    </div>
  </div>

  <!-- Settings Modal -->
  <div id="settings-overlay" class="modal-overlay hidden">
    <div class="modal-card">
      <div class="modal-title">Settings <button id="close-settings-btn" class="icon-btn">✕</button></div>
      <div class="modal-subtitle">Customize your Agenda AI experience</div>

      <div class="setting-group">
        <label class="setting-label">Theme Appearance</label>
        <select id="theme-select" class="setting-select">
          <option value="dark">Dark Mode</option>
          <option value="light">Light Mode</option>
          <option value="auto">System / Auto</option>
        </select>
      </div>

      <div class="setting-group">
        <label style="display: flex; align-items: center; justify-content: space-between; background: var(--card-bg); padding: 10px 14px; border-radius: 10px; border: 1px solid var(--border-color); cursor: pointer;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 1.2rem;">🎧</span>
            <div>
              <div style="font-weight: 600; font-size: 0.88rem; color: var(--text-main);">Crisp Clicks</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">Tactile clicks powered by soundfx.js.</div>
            </div>
          </div>
          <input type="checkbox" id="sfx-toggle" checked style="accent-color: var(--accent); width: 16px; height: 16px; cursor: pointer;" />
        </label>
      </div>

      <div class="setting-group">
        <label class="setting-label">Text-to-Speech (TTS) Model</label>
        <select id="tts-model-select" class="setting-select">
          <option value="canopylabs/orpheus-v1-english">Orpheus V1 English (Expressive)</option>
          <option value="canopylabs/orpheus-arabic-saudi">Orpheus Arabic Saudi</option>
        </select>
      </div>

      <div class="setting-group">
        <label class="setting-label">TTS Voice Persona</label>
        <select id="tts-voice-select" class="setting-select">
          <option value="troy">Troy (Male - English)</option>
          <option value="austin">Austin (Male - English)</option>
          <option value="daniel">Daniel (Male - English)</option>
          <option value="autumn">Autumn (Female - English)</option>
          <option value="diana">Diana (Female - English)</option>
          <option value="hannah">Hannah (Female - English)</option>
        </select>
      </div>

      <div class="setting-group">
        <label class="setting-label">Assistant Creativity (Temperature)</label>
        <select id="temp-select" class="setting-select">
          <option value="0.3">Precise & Focused (0.3)</option>
          <option value="0.7" selected>Balanced (0.7)</option>
          <option value="1.0">Creative & Expressive (1.0)</option>
        </select>
      </div>

      <!-- Extensions & Workflows Section -->
      <div class="setting-group">
        <label class="setting-label">Workflows & Extensions</label>
        <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 6px;">
          <label style="display: flex; align-items: center; justify-content: space-between; background: var(--card-bg); padding: 10px 14px; border-radius: 10px; border: 1px solid var(--border-color); cursor: pointer;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 1.2rem;">🌐</span>
              <div>
                <div style="font-weight: 600; font-size: 0.88rem; color: var(--text-main);">Live Web Research</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Pulls real-time search context into chat.</div>
              </div>
            </div>
            <input type="checkbox" id="ext-web-search" checked style="accent-color: var(--accent); width: 16px; height: 16px; cursor: pointer;" />
          </label>

          <label style="display: flex; align-items: center; justify-content: space-between; background: var(--card-bg); padding: 10px 14px; border-radius: 10px; border: 1px solid var(--border-color); cursor: pointer;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 1.2rem;">📄</span>
              <div>
                <div style="font-weight: 600; font-size: 0.88rem; color: var(--text-main);">File Card Generator</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Parses code blocks into downloadable cards.</div>
              </div>
            </div>
            <input type="checkbox" id="ext-file-cards" checked style="accent-color: var(--accent); width: 16px; height: 16px; cursor: pointer;" />
          </label>

          <label style="display: flex; align-items: center; justify-content: space-between; background: var(--card-bg); padding: 10px 14px; border-radius: 10px; border: 1px solid var(--border-color); cursor: pointer;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 1.2rem;">📋</span>
              <div>
                <div style="font-weight: 600; font-size: 0.88rem; color: var(--text-main);">Interactive Checklists</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Renders interactive task widgets from routines.</div>
              </div>
            </div>
            <input type="checkbox" id="ext-checklists" checked style="accent-color: var(--accent); width: 16px; height: 16px; cursor: pointer;" />
          </label>

          <div id="custom-extensions-list" style="display: flex; flex-direction: column; gap: 8px;"></div>

          <div style="margin-top: 6px; padding: 10px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 10px; display: flex; flex-direction: column; gap: 8px;">
            <input type="file" id="import-extension-file" class="hidden" accept=".json,.js" />
            <div style="display: flex; gap: 8px;">
              <button type="button" id="import-extension-btn" class="modal-btn secondary" style="margin-top: 0; font-size: 0.82rem; flex: 1;">+ Import Local</button>
              <button type="button" id="fetch-github-ext-btn" class="modal-btn secondary" style="margin-top: 0; font-size: 0.82rem; flex: 1;">🔄 Fetch from GitHub</button>
            </div>
            <p style="font-size: 0.72rem; color: var(--text-muted); line-height: 1.4;">
              ⚠️ This extension is user made and can run scripts to connect to other apps. Always be careful when using user generated extensions.
            </p>
          </div>
        </div>
      </div>

      <div class="setting-group">
        <label class="setting-label">Data Management</label>
        <div style="display: flex; gap: 8px;">
          <button type="button" id="export-btn" class="modal-btn secondary" style="margin-top:0;">Export Chats JSON</button>
          <button type="button" id="clear-all-btn" class="modal-btn secondary" style="margin-top:0; color:#ff4d4d; border-color: rgba(255,77,77,0.3);">Clear All Chats</button>
        </div>
      </div>

      <button type="button" id="save-settings-btn" class="modal-btn" style="margin-top: 12px;">Save & Close</button>
    </div>
  </div>

  <header class="titlebar">
    <div class="brand">
      <button id="toggle-sidebar-btn" class="icon-btn" title="Toggle Sidebar">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
      </button>
      <div class="logo-icon">
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,12 15,82 32,82 50,45" fill="#ffffff"/><polygon points="50,12 85,82 38,82 46,66 64,66 50,36" fill="#2185ff"/></svg>
      </div>
      <span class="brand-name">Agenda AI</span>

      <select id="model-select" class="model-select" title="Switch AI Model">
        <option value="openai/gpt-oss-120b">GPT-OSS 120B (Flagship Reasoning)</option>
        <option value="openai/gpt-oss-20b">GPT-OSS 20B (Ultra Fast)</option>
        <option value="qwen/qwen3.8-27b">Qwen 3.8 27B (Vision & Multimodal)</option>
        <option value="openai/gpt-oss-safeguard-20b">GPT-OSS Safeguard 20B</option>
      </select>
    </div>

    <div class="header-right">
      <div class="status-pill"><span class="status-dot"></span><span class="status-text">Online</span></div>
      <button id="open-auth-btn" class="header-auth-btn">Sign In</button>
    </div>
  </header>

  <div class="workspace">
    <aside id="sidebar" class="sidebar">
      <button id="new-chat-btn" class="new-chat-btn"><span>+</span> New Chat</button>
      <div class="history-label">Chat History</div>
      <ul id="history-list" class="history-list"></ul>
      <div class="sidebar-footer">
        <div id="user-profile-trigger" class="user-badge" title="User Profile">
          <div id="user-avatar" class="user-avatar">G</div>
          <div class="user-meta"><div id="user-display-name" class="user-name">Guest</div><div id="user-plan" class="user-plan">Guest Session</div></div>
        </div>
        <div class="footer-actions">
          <button id="open-settings-btn" class="icon-btn" title="Settings">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
          </button>
          <button id="logout-btn" class="icon-btn hidden" title="Sign Out">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          </button>
        </div>
      </div>
    </aside>

    <main class="chat-area">
      <div id="chat-box" class="chat-box"></div>
      <div id="suggestions" class="suggestions">
        <button class="suggestion-chip">Search the web for latest tech news</button>
        <button class="suggestion-chip">Create an HTML file card download</button>
        <button class="suggestion-chip">Make a homework checklist for tonight</button>
        <button class="suggestion-chip">Tell me a funny joke</button>
      </div>
      <div class="input-wrapper">
        <div class="input-stack">
          <div id="attachment-preview" class="attachment-preview hidden"></div>
          <form id="chat-form" class="prompt-pill">
            <input type="file" id="file-input" class="hidden" multiple accept="image/*,.txt,.md,.js,.py,.html,.css,.json,.csv,.ag.ext" />
            <button type="button" id="attach-btn" class="pill-icon-btn" title="Attach File or Image">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
            </button>
            <input type="text" id="user-input" placeholder="Message Agenda AI..." autocomplete="off" />
            <button type="button" id="mic-btn" class="pill-icon-btn" title="Voice Input">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
            </button>
            <button type="submit" id="send-btn" class="send-btn" title="Send">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
            </button>
          </form>
        </div>
      </div>
    </main>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
  <script type="module">
    import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
    import { createSoundFX } from './soundfx.js';

    const SUPABASE_URL = 'https://iuzqudljgvpbvhpxlues.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_5C_iNuVgubQbr-5DOkIvkQ_3a-Qjvqs';
    const WORKER_URL = 'https://divine-feather-5b8b.davidbfdiawseriosly.workers.dev';

    const GAMING_IMG_URL = 'https://files.catbox.moe/1ttugy.jpg';
    const GAMING_AUDIO_URL = 'https://files.catbox.moe/4dzkno.mp3';

    let supabase;
    try { supabase = createClient(SUPABASE_URL, SUPABASE_KEY); } catch { supabase = null; }

    let currentUser = null;
    let chats = [];
    let currentChatId = null;
    let pendingAttachments = [];
    let authMode = 'signin';

    let gamingStage = null;
    let gamingBouncers = [];
    let gamingLoopId = null;
    let gamingAudio = null;

    let userSettings = JSON.parse(localStorage.getItem('agenda_ai_settings') || JSON.stringify({
      theme: "dark",
      temperature: 0.7,
      ttsModel: "canopylabs/orpheus-v1-english",
      ttsVoice: "troy",
      sfxEnabled: true,
      extensions: {
        webSearch: true,
        fileCards: true,
        checklists: true
      },
      customExtensions: []
    }));

    const SoundFX = createSoundFX(() => userSettings.sfxEnabled !== false);

    function playGamingAudioOnce() {
      if (!gamingAudio) {
        gamingAudio = new Audio(GAMING_AUDIO_URL);
        gamingAudio.loop = true;
      }
      if (gamingAudio.paused) {
        gamingAudio.play().catch(() => {});
      }
    }

    function triggerGamingMode(spawnCount = 3) {
      if (!gamingStage) {
        gamingStage = document.createElement('div');
        gamingStage.id = 'gaming-stage';
        document.body.appendChild(gamingStage);
      }

      document.documentElement.classList.add('gaming-rainbow');
      playGamingAudioOnce();

      const size = 110;
      const maxX = Math.max(0, window.innerWidth - size);
      const maxY = Math.max(0, window.innerHeight - size);

      for (let i = 0; i < spawnCount; i++) {
        const el = document.createElement('img');
        el.src = GAMING_IMG_URL;
        el.alt = '';
        el.className = 'gaming-bouncer';
        gamingStage.appendChild(el);

        const angle = Math.random() * Math.PI * 2;
        const speed = 3.5 + Math.random() * 3.5;
        gamingBouncers.push({
          el,
          x: Math.random() * maxX,
          y: Math.random() * maxY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed
        });
      }

      if (!gamingLoopId) {
        const tick = () => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          for (const b of gamingBouncers) {
            b.x += b.vx;
            b.y += b.vy;
            if (b.x <= 0 || b.x + size >= w) {
              b.vx *= -1;
              b.x = Math.max(0, Math.min(b.x, w - size));
            }
            if (b.y <= 0 || b.y + size >= h) {
              b.vy *= -1;
              b.y = Math.max(0, Math.min(b.y, h - size));
            }
            b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
          }
          gamingLoopId = requestAnimationFrame(tick);
        };
        gamingLoopId = requestAnimationFrame(tick);
      }
    }

    const GREETINGS = [
      "Hey! What's on your agenda today?",
      "Ready to get things done? Ask me anything or request a downloadable file.",
      "Welcome back! Need web research, scheduling, or file generation?"
    ];

    const SYSTEM_PROMPT = `You are Agenda AI, an advanced assistant with web search and file creation capabilities.

CRITICAL RULE FOR CHECKLISTS: When the user asks for a schedule, routine, or checklist, you MUST ALWAYS output the interactive agenda widget using this exact format:
\`\`\`agenda
{
  "title": "Your Title Here",
  "tasks": ["Task 1", "Task 2", "Task 3"]
}
\`\`\`

When the user asks to create code or files (like html, js, md, txt, json, python), output them in a fenced code block with the filename specified like:
\`\`\`html:index.html
<!DOCTYPE html>...
\`\`\``;

    const chatBox = document.getElementById('chat-box');
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const historyList = document.getElementById('history-list');
    const newChatBtn = document.getElementById('new-chat-btn');
    const suggestionsEl = document.getElementById('suggestions');
    const modelSelect = document.getElementById('model-select');
    const fileInput = document.getElementById('file-input');
    const attachBtn = document.getElementById('attach-btn');
    const attachmentPreview = document.getElementById('attachment-preview');
    const micBtn = document.getElementById('mic-btn');

    const authOverlay = document.getElementById('auth-overlay');
    const openAuthBtn = document.getElementById('open-auth-btn');
    const closeAuthBtn = document.getElementById('close-auth-btn');
    const guestBtn = document.getElementById('guest-btn');
    const githubLoginBtn = document.getElementById('github-login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const tabSignin = document.getElementById('tab-signin');
    const tabSignup = document.getElementById('tab-signup');
    const nameField = document.getElementById('name-field');
    const authForm = document.getElementById('auth-form');
    const authEmailInput = document.getElementById('auth-email');
    const authPasswordInput = document.getElementById('auth-password');
    const authNameInput = document.getElementById('auth-name');
    const authError = document.getElementById('auth-error');
    const authSubmitBtn = document.getElementById('auth-submit-btn');

    const settingsOverlay = document.getElementById('settings-overlay');
    const openSettingsBtn = document.getElementById('open-settings-btn');
    const closeSettingsBtn = document.getElementById('close-settings-btn');
    const saveSettingsBtn = document.getElementById('save-settings-btn');
    const themeSelect = document.getElementById('theme-select');
    const sfxToggle = document.getElementById('sfx-toggle');
    const tempSelect = document.getElementById('temp-select');
    const ttsModelSelect = document.getElementById('tts-model-select');
    const ttsVoiceSelect = document.getElementById('tts-voice-select');
    const extWebSearch = document.getElementById('ext-web-search');
    const extFileCards = document.getElementById('ext-file-cards');
    const extChecklists = document.getElementById('ext-checklists');
    const importExtensionBtn = document.getElementById('import-extension-btn');
    const importExtensionFile = document.getElementById('import-extension-file');
    const fetchGitHubExtBtn = document.getElementById('fetch-github-ext-btn');
    const customExtensionsList = document.getElementById('custom-extensions-list');
    const exportBtn = document.getElementById('export-btn');
    const clearAllBtn = document.getElementById('clear-all-btn');

    async function init() {
      applyTheme(userSettings.theme);
      tempSelect.value = userSettings.temperature;
      themeSelect.value = userSettings.theme;
      sfxToggle.checked = userSettings.sfxEnabled !== false;
      ttsModelSelect.value = userSettings.ttsModel || "canopylabs/orpheus-v1-english";
      ttsVoiceSelect.value = userSettings.ttsVoice || "troy";

      if (userSettings.extensions) {
        extWebSearch.checked = userSettings.extensions.webSearch ?? true;
        extFileCards.checked = userSettings.extensions.fileCards ?? true;
        extChecklists.checked = userSettings.extensions.checklists ?? true;
      }
      renderCustomExtensions();

      if (supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          currentUser = session?.user || null;
        } catch { currentUser = null; }
        supabase.auth.onAuthStateChange((_event, session) => {
          currentUser = session?.user || null;
          updateUserUI();
          if (session) {
            authOverlay.classList.add('hidden');
            if (window.location.hash.includes('access_token') || window.location.search.includes('code=')) {
              window.history.replaceState({}, document.title, window.location.pathname);
            }
          }
          loadChats();
        });
      }
      updateUserUI();
      setupEvents();
      setupSpeechRecognition();
      await loadChats();
    }

    function applyTheme(theme) {
      if (theme === 'auto') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
      } else {
        document.documentElement.setAttribute('data-theme', theme);
      }
    }

    function updateUserUI() {
      if (currentUser) {
        const name = currentUser.user_metadata?.full_name || currentUser.user_metadata?.user_name || currentUser.email.split('@')[0];
        document.getElementById('user-display-name').textContent = name;
        document.getElementById('user-avatar').textContent = name.charAt(0).toUpperCase();
        document.getElementById('user-plan').textContent = 'Cloud Synced';
        openAuthBtn.classList.add('hidden');
        logoutBtn.classList.remove('hidden');
      } else {
        document.getElementById('user-display-name').textContent = 'Guest';
        document.getElementById('user-avatar').textContent = 'G';
        document.getElementById('user-plan').textContent = 'Guest Session';
        openAuthBtn.classList.remove('hidden');
        logoutBtn.classList.add('hidden');
      }
    }

    function setAuthMode(mode) {
      SoundFX.click(mode === 'signin' ? 0.95 : 1.12);
      authMode = mode;
      authError.textContent = '';
      authError.style.color = '#ff6b6b';
      if (mode === 'signin') {
        tabSignin.classList.remove('secondary');
        tabSignup.classList.add('secondary');
        nameField.classList.add('hidden');
        authSubmitBtn.textContent = 'Sign In';
        authPasswordInput.setAttribute('autocomplete', 'current-password');
      } else {
        tabSignup.classList.remove('secondary');
        tabSignin.classList.add('secondary');
        nameField.classList.remove('hidden');
        authSubmitBtn.textContent = 'Create Account';
        authPasswordInput.setAttribute('autocomplete', 'new-password');
      }
    }

    async function loadChats() {
      if (currentUser && supabase) {
        const { data, error } = await supabase.from('chats').select('*').order('updated_at', { ascending: false });
        chats = !error && data ? data : [];
      } else {
        chats = JSON.parse(localStorage.getItem('agenda_ai_chats') || '[]');
      }

      if (chats.length === 0) createNewChat(false);
      else {
        currentChatId = chats[0].id;
        renderHistory();
        renderMessages();
      }
    }

    async function saveChat(chat) {
      chat.updated_at = new Date().toISOString();
      if (currentUser && supabase) {
        await supabase.from('chats').upsert({ id: chat.id, user_id: currentUser.id, title: chat.title, messages: chat.messages, updated_at: chat.updated_at });
      } else {
        localStorage.setItem('agenda_ai_chats', JSON.stringify(chats));
      }
      renderHistory();
    }

    async function deleteChat(chatId, e) {
      e.stopPropagation();
      SoundFX.click(0.75);
      chats = chats.filter(c => c.id !== chatId);
      if (currentUser && supabase) {
        await supabase.from('chats').delete().eq('id', chatId);
      } else {
        localStorage.setItem('agenda_ai_chats', JSON.stringify(chats));
      }
      if (chats.length === 0) createNewChat(false);
      else {
        if (currentChatId === chatId) currentChatId = chats[0].id;
        renderHistory();
        renderMessages();
      }
    }

    function createNewChat(playSound = true) {
      if (playSound) SoundFX.click(1.08);
      const greeting = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
      const newChat = { id: crypto.randomUUID(), title: 'New Chat', messages: [{ role: 'assistant', content: greeting }], updated_at: new Date().toISOString() };
      chats.unshift(newChat);
      currentChatId = newChat.id;
      saveChat(newChat);
      renderMessages();
    }

    function renderHistory() {
      historyList.innerHTML = '';
      chats.forEach(chat => {
        const li = document.createElement('li');
        li.className = `history-item ${chat.id === currentChatId ? 'active' : ''}`;
        li.innerHTML = `<span class="history-title">${chat.title}</span><button class="delete-chat-btn" title="Delete">×</button>`;
        li.querySelector('.history-title').onclick = () => {
          SoundFX.click(0.96);
          currentChatId = chat.id;
          renderHistory();
          renderMessages();
        };
        li.querySelector('.delete-chat-btn').onclick = (e) => deleteChat(chat.id, e);
        historyList.appendChild(li);
      });
    }

    function renderCustomExtensions() {
      if (!userSettings.customExtensions) userSettings.customExtensions = [];
      customExtensionsList.innerHTML = userSettings.customExtensions.map((ext, idx) => `
        <label style="display: flex; align-items: center; justify-content: space-between; background: var(--card-bg); padding: 10px 14px; border-radius: 10px; border: 1px solid var(--border-color); cursor: pointer;">
          <div style="display: flex; align-items: center; gap: 10px; overflow: hidden;">
            <span style="font-size: 1.2rem;">🧩</span>
            <div style="overflow: hidden;">
              <div style="font-weight: 600; font-size: 0.88rem; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${ext.name || 'Custom Extension'}</div>
              <div style="font-size: 0.75rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${ext.description || 'Custom extension script.'}</div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <input type="checkbox" data-custom-idx="${idx}" ${ext.enabled !== false ? 'checked' : ''} style="accent-color: var(--accent); width: 16px; height: 16px; cursor: pointer;" />
            <button type="button" class="delete-custom-ext" data-custom-idx="${idx}" style="background: transparent; border: none; color: var(--text-muted); cursor: pointer; font-size: 1rem;" title="Remove Extension">×</button>
          </div>
        </label>
      `).join('');

      customExtensionsList.querySelectorAll('.delete-custom-ext').forEach(btn => {
        btn.onclick = (e) => {
          e.preventDefault();
          SoundFX.click(0.78);
          const idx = Number(btn.dataset.customIdx);
          userSettings.customExtensions.splice(idx, 1);
          renderCustomExtensions();
        };
      });
    }

    async function executeCustomExtensions(inputContext) {
      if (!userSettings.customExtensions) return inputContext;
      let modifiedContext = inputContext;
      for (const ext of userSettings.customExtensions) {
        if (ext.enabled !== false && ext.script) {
          try {
            const runScript = new Function('context', ext.script);
            const result = await runScript(modifiedContext);
            if (typeof result === 'string') modifiedContext = result;
          } catch (err) {
            console.error(`Error executing extension "${ext.name}":`, err);
          }
        }
      }
      return modifiedContext;
    }

    function renderAssistantContent(rawText) {
      if (rawText === '__THINKING__') {
        return `<div class="thinking-indicator"><span class="thinking-dot"></span><span class="thinking-dot"></span><span class="thinking-dot"></span><span>Thinking...</span></div>`;
      }

      let html = rawText;
      const placeholders = [];

      if (userSettings.extensions?.checklists !== false) {
        const agendaRegex = /```agenda\s*([\s\S]*?)```/g;
        html = html.replace(agendaRegex, (_match, jsonStr) => {
          try {
            const parsed = JSON.parse(jsonStr.trim());
            const tasksHtml = (parsed.tasks || []).map((task) => `
              <label class="agenda-task-row"><input type="checkbox" /><span>${task}</span></label>
            `).join('');
            const cardHtml = `<div class="agenda-card"><div class="agenda-card-title">📋 ${parsed.title || 'Agenda'}</div>${tasksHtml}</div>`;
            const token = `AGENDACARDTOKEN${placeholders.length}END`;
            placeholders.push(cardHtml);
            return `\n\n${token}\n\n`;
          } catch { return ''; }
        });
      }

      if (userSettings.extensions?.fileCards !== false) {
        const fileCodeRegex = /```([a-z0-9_-]+)(?::([^\n]+))?\s*([\s\S]*?)```/gi;
        html = html.replace(fileCodeRegex, (_match, lang, filename, codeContent) => {
          const cleanLang = lang.trim().toLowerCase();
          const cleanName = (filename || `snippet.${cleanLang}`).trim();
          const trimmedCode = codeContent.trim();
          const dataUri = `data:text/plain;charset=utf-8,${encodeURIComponent(trimmedCode)}`;
          const safeName = cleanName.replace(/</g, '&lt;').replace(/>/g, '&gt;');
          const safeUri = dataUri.replace(/"/g, '&quot;');

          const cardHtml = `
            <div class="download-file-card">
              <div class="download-file-info">
                <div class="download-file-icon">📄</div>
                <div class="download-file-meta">
                  <span class="download-file-name">${safeName}</span>
                  <span class="download-file-type">${cleanLang.toUpperCase()} File</span>
                </div>
              </div>
              <a href="${safeUri}" download="${safeName}" class="download-btn">Download</a>
            </div>
          `;
          const token = `AGENDACARDTOKEN${placeholders.length}END`;
          placeholders.push(cardHtml);
          return `\n\n${token}\n\n`;
        });
      }

      let rendered = marked.parse(html);
      placeholders.forEach((cardHtml, idx) => {
        rendered = rendered.replace(`<p>AGENDACARDTOKEN${idx}END</p>`, cardHtml);
        rendered = rendered.replace(`AGENDACARDTOKEN${idx}END`, cardHtml);
      });

      return rendered;
    }

    function renderMessages() {
      const chat = chats.find(c => c.id === currentChatId);
      if (!chat) return;
      suggestionsEl.classList.toggle('hidden', chat.messages.length > 1);
      chatBox.innerHTML = '';

      chat.messages.forEach((msg) => {
        const div = document.createElement('div');
        div.className = `message ${msg.role}`;

        let attachmentsHtml = '';
        if (msg.attachments?.length) {
          attachmentsHtml = `<div class="msg-attachments">` + msg.attachments.map(att =>
            att.type === 'image' ? `<img src="${att.dataUrl}" class="msg-image-preview" />` : `<div class="file-card"><span>📄</span><span class="file-card-name">${att.name}</span></div>`
          ).join('') + `</div>`;
        }

        const bodyHtml = msg.role === 'assistant' ? renderAssistantContent(msg.content) : `<p>${msg.content.replace(/</g, '&lt;')}</p>`;

        let actionsHtml = '';
        if (msg.role === 'assistant' && msg.content !== '__THINKING__') {
          actionsHtml = `
            <div class="message-actions">
              <button class="tts-action-btn copy-btn">📋 Copy</button>
              <button class="tts-action-btn tts-btn">🔊 Listen</button>
            </div>
          `;
        }

        div.innerHTML = `${attachmentsHtml}<div class="message-content">${bodyHtml}</div>${actionsHtml}`;

        div.querySelectorAll('.agenda-task-row input').forEach(cb => {
          cb.addEventListener('change', (e) => {
            SoundFX.click(e.target.checked ? 1.18 : 0.85);
            e.target.closest('.agenda-task-row').classList.toggle('done', e.target.checked);
          });
        });

        if (msg.role === 'assistant' && msg.content !== '__THINKING__') {
          const copyBtn = div.querySelector('.copy-btn');
          if (copyBtn) {
            copyBtn.onclick = (e) => {
              SoundFX.click(1.1);
              navigator.clipboard.writeText(msg.content);
              e.target.textContent = '✓ Copied';
              setTimeout(() => e.target.textContent = '📋 Copy', 1500);
            };
          }

          const ttsBtn = div.querySelector('.tts-btn');
          if (ttsBtn) {
            ttsBtn.onclick = async () => {
              SoundFX.click(1.0);
              ttsBtn.textContent = '⏳ Loading...';
              try {
                const res = await fetch(`${WORKER_URL}/tts`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    text: msg.content,
                    model: userSettings.ttsModel || "canopylabs/orpheus-v1-english",
                    voice: userSettings.ttsVoice || "troy"
                  })
                });
                if (!res.ok) throw new Error('TTS failed');
                const blob = await res.blob();
                const audio = new Audio(URL.createObjectURL(blob));
                audio.play();
                ttsBtn.textContent = '🔊 Playing...';
                audio.onended = () => ttsBtn.textContent = '🔊 Listen';
              } catch {
                ttsBtn.textContent = '❌ Error';
                setTimeout(() => ttsBtn.textContent = '🔊 Listen', 2000);
              }
            };
          }
        }
        chatBox.appendChild(div);
      });
      chatBox.scrollTop = chatBox.scrollHeight;
    }

    async function handleSend(e) {
      if (e) e.preventDefault();
      let text = userInput.value.trim();
      if (!text && pendingAttachments.length === 0) return;

      if (text.toUpperCase() === 'GAMING' && pendingAttachments.length === 0) {
        userInput.value = '';
        triggerGamingMode(3);
        return;
      }

      SoundFX.send();
      text = await executeCustomExtensions(text);

      const chat = chats.find(c => c.id === currentChatId);
      if (!chat) return;

      if (chat.title === 'New Chat') chat.title = (text || pendingAttachments[0].name).slice(0, 28);
      const attachmentsCopy = [...pendingAttachments];
      pendingAttachments = [];
      attachmentPreview.classList.add('hidden');
      attachmentPreview.innerHTML = '';
      userInput.value = '';

      chat.messages.push({ role: 'user', content: text || 'Analyze attached file.', attachments: attachmentsCopy });
      renderMessages();
      await saveChat(chat);
      await requestAIResponse(chat);
    }

    async function requestAIResponse(chat) {
      const apiMessages = [{ role: 'system', content: SYSTEM_PROMPT }];

      const totalMessages = chat.messages.length;
      chat.messages.forEach((m, idx) => {
        let textContent = m.content;
        const images = [];
        const isLatest = idx === totalMessages - 1;

        if (m.attachments) {
          m.attachments.forEach(att => {
            if (att.type === 'text') textContent += `\n\n--- File: ${att.name} ---\n${att.content}`;
            else if (att.type === 'image' && isLatest) images.push({ type: 'image_url', image_url: { url: att.dataUrl } });
          });
        }

        if (images.length > 0) {
          apiMessages.push({ role: m.role, content: [{ type: 'text', text: textContent }, ...images] });
        } else {
          apiMessages.push({ role: m.role, content: String(textContent) });
        }
      });

      chat.messages.push({ role: 'assistant', content: '__THINKING__' });
      renderMessages();

      try {
        const res = await fetch(`${WORKER_URL}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: modelSelect.value,
            messages: apiMessages,
            temperature: Number(userSettings.temperature),
            webSearchEnabled: userSettings.extensions?.webSearch ?? true
          })
        });
        const data = await res.json();
        const replyText = data.choices?.[0]?.message?.content || data.error?.message || data.error || 'Error response.';
        chat.messages[chat.messages.length - 1].content = replyText;
        renderMessages();
        SoundFX.receive();
        await saveChat(chat);
      } catch (err) {
        chat.messages[chat.messages.length - 1].content = 'Network error reaching AI: ' + err.message;
        renderMessages();
      }
    }

    function setupSpeechRecognition() {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) { micBtn.style.display = 'none'; return; }
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      micBtn.onclick = () => {
        if (micBtn.classList.contains('recording')) {
          SoundFX.click(0.85);
          recognition.stop();
        } else {
          SoundFX.click(1.2);
          recognition.start();
          micBtn.classList.add('recording');
        }
      };
      recognition.onresult = (e) => { userInput.value = (userInput.value + ' ' + e.results[0][0].transcript).trim(); };
      recognition.onend = () => micBtn.classList.remove('recording');
    }

    function setupEvents() {
      chatForm.addEventListener('submit', handleSend);
      newChatBtn.addEventListener('click', () => createNewChat(true));
      attachBtn.addEventListener('click', () => {
        SoundFX.click(1.0);
        fileInput.click();
      });

      modelSelect.addEventListener('change', () => SoundFX.click(1.05));
      sfxToggle.addEventListener('change', () => {
        userSettings.sfxEnabled = sfxToggle.checked;
        if (sfxToggle.checked) SoundFX.click(1.15);
      });

      fileInput.addEventListener('change', async (e) => {
        for (const file of e.target.files) {
          const reader = new FileReader();
          if (file.name.endsWith('.ag.ext') || file.name.endsWith('.json')) {
            reader.onload = (ev) => {
              try {
                const extData = JSON.parse(ev.target.result);
                if (!userSettings.customExtensions) userSettings.customExtensions = [];
                userSettings.customExtensions.push({
                  name: extData.name || file.name,
                  description: extData.description || 'Imported .ag.ext workflow.',
                  enabled: true,
                  script: extData.script || ''
                });
                renderCustomExtensions();
                SoundFX.receive();
                alert('Custom .ag.ext extension loaded successfully!');
              } catch {
                alert('Invalid .ag.ext file format.');
              }
            };
            reader.readAsText(file);
          } else if (file.type.startsWith('image/')) {
            reader.onload = (ev) => {
              pendingAttachments.push({ type: 'image', name: file.name, dataUrl: ev.target.result });
              renderAttachments();
              SoundFX.click(1.1);
            };
            reader.readAsDataURL(file);
            modelSelect.value = 'qwen/qwen3.8-27b';
          } else {
            reader.onload = (ev) => {
              pendingAttachments.push({ type: 'text', name: file.name, content: ev.target.result.slice(0, 15000) });
              renderAttachments();
              SoundFX.click(1.1);
            };
            reader.readAsText(file);
          }
        }
        fileInput.value = '';
      });

      importExtensionBtn.onclick = () => { SoundFX.click(1.0); importExtensionFile.click(); };
      importExtensionFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const extData = JSON.parse(ev.target.result);
            if (!userSettings.customExtensions) userSettings.customExtensions = [];
            userSettings.customExtensions.push({
              name: extData.name || file.name,
              description: extData.description || 'Imported custom extension.',
              enabled: true,
              script: extData.script || ''
            });
            renderCustomExtensions();
            SoundFX.receive();
            alert('Custom extension imported successfully!');
          } catch {
            alert('Invalid extension JSON format.');
          }
        };
        reader.readAsText(file);
        importExtensionFile.value = '';
      });

      fetchGitHubExtBtn.onclick = async () => {
        SoundFX.click(1.05);
        fetchGitHubExtBtn.textContent = '⏳ Fetching...';
        try {
          const res = await fetch('https://api.github.com/repos/davidbfdiawseriosly-source/agenda-ai/contents/extensions');
          if (!res.ok) throw new Error('Failed to fetch from GitHub repository.');
          const files = await res.json();

          let addedCount = 0;
          if (!userSettings.customExtensions) userSettings.customExtensions = [];

          for (const file of files) {
            if (file.name.endsWith('.json') && file.download_url) {
              const fileRes = await fetch(file.download_url);
              const extData = await fileRes.json();

              if (!userSettings.customExtensions.some(ex => ex.name === extData.name)) {
                userSettings.customExtensions.push({
                  name: extData.name || file.name,
                  description: extData.description || 'Fetched from GitHub repo.',
                  enabled: true,
                  script: extData.script || ''
                });
                addedCount++;
              }
            }
          }
          renderCustomExtensions();
          SoundFX.receive();
          alert(`Successfully loaded ${addedCount} new extension(s) from GitHub!`);
        } catch (err) {
          alert('Could not fetch GitHub extensions: ' + err.message);
        } finally {
          fetchGitHubExtBtn.textContent = '🔄 Fetch from GitHub';
        }
      };

      document.querySelectorAll('.suggestion-chip').forEach(chip => {
        chip.onclick = () => {
          SoundFX.click(1.05);
          userInput.value = chip.textContent;
          handleSend();
        };
      });

      document.getElementById('toggle-sidebar-btn').onclick = () => {
        const sidebar = document.getElementById('sidebar');
        const willCollapse = !sidebar.classList.contains('collapsed');
        SoundFX.slide(willCollapse ? 'out' : 'in');
        sidebar.classList.toggle('collapsed');
      };

      openSettingsBtn.onclick = () => {
        SoundFX.slide('in');
        settingsOverlay.classList.remove('hidden');
      };
      closeSettingsBtn.onclick = () => {
        SoundFX.slide('out');
        settingsOverlay.classList.add('hidden');
      };
      saveSettingsBtn.onclick = () => {
        SoundFX.click(1.12);
        userSettings.theme = themeSelect.value;
        userSettings.sfxEnabled = sfxToggle.checked;
        userSettings.temperature = tempSelect.value;
        userSettings.ttsModel = ttsModelSelect.value;
        userSettings.ttsVoice = ttsVoiceSelect.value;
        userSettings.extensions = {
          webSearch: extWebSearch.checked,
          fileCards: extFileCards.checked,
          checklists: extChecklists.checked
        };

        customExtensionsList.querySelectorAll('input[type="checkbox"]').forEach(cb => {
          const idx = Number(cb.dataset.customIdx);
          if (userSettings.customExtensions[idx]) {
            userSettings.customExtensions[idx].enabled = cb.checked;
          }
        });

        localStorage.setItem('agenda_ai_settings', JSON.stringify(userSettings));
        applyTheme(userSettings.theme);
        settingsOverlay.classList.add('hidden');
        renderMessages();
      };

      exportBtn.onclick = () => {
        SoundFX.click(1.0);
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(chats, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", "agenda_ai_chats.json");
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
      };

      clearAllBtn.onclick = () => {
        SoundFX.click(0.8);
        if (confirm("Are you sure you want to delete all chat history?")) {
          chats = [];
          localStorage.removeItem('agenda_ai_chats');
          createNewChat(false);
          settingsOverlay.classList.add('hidden');
        }
      };

      openAuthBtn.onclick = () => {
        SoundFX.slide('in');
        authError.textContent = '';
        authOverlay.classList.remove('hidden');
      };
      closeAuthBtn.onclick = () => {
        SoundFX.slide('out');
        authOverlay.classList.add('hidden');
      };
      guestBtn.onclick = () => {
        SoundFX.slide('out');
        authOverlay.classList.add('hidden');
      };

      tabSignin.onclick = () => setAuthMode('signin');
      tabSignup.onclick = () => setAuthMode('signup');

      authForm.onsubmit = async (e) => {
        e.preventDefault();
        SoundFX.click(1.0);
        authError.style.color = '#ff6b6b';
        authError.textContent = '';

        if (!supabase) {
          authError.textContent = 'Supabase is not initialized.';
          return;
        }

        const email = authEmailInput.value.trim();
        const password = authPasswordInput.value;
        const fullName = authNameInput.value.trim();

        authSubmitBtn.disabled = true;
        authSubmitBtn.textContent = authMode === 'signin' ? 'Signing in...' : 'Creating account...';

        try {
          if (authMode === 'signin') {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;
            SoundFX.receive();
            authOverlay.classList.add('hidden');
          } else {
            const { data, error } = await supabase.auth.signUp({
              email,
              password,
              options: { data: fullName ? { full_name: fullName } : {} }
            });
            if (error) throw error;
            if (data.session) {
              SoundFX.receive();
              authOverlay.classList.add('hidden');
            } else {
              SoundFX.receive();
              authError.style.color = '#4ade80';
              authError.textContent = 'Account created! Check your email to confirm before signing in.';
            }
          }
        } catch (err) {
          authError.textContent = err.message || 'Authentication failed.';
        } finally {
          authSubmitBtn.disabled = false;
          authSubmitBtn.textContent = authMode === 'signin' ? 'Sign In' : 'Create Account';
        }
      };

      githubLoginBtn.onclick = async () => {
        SoundFX.click(1.0);
        if (!supabase) return;
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'github',
          options: { redirectTo: window.location.origin + window.location.pathname }
        });
        if (error) {
          authError.style.color = '#ff6b6b';
          authError.textContent = error.message;
        }
      };

      logoutBtn.onclick = async () => {
        SoundFX.click(0.85);
        if (supabase) await supabase.auth.signOut();
        currentUser = null;
        updateUserUI();
        loadChats();
      };
    }

    function renderAttachments() {
      if (pendingAttachments.length === 0) { attachmentPreview.classList.add('hidden'); return; }
      attachmentPreview.classList.remove('hidden');
      attachmentPreview.innerHTML = pendingAttachments.map((att, idx) => `
        <div class="file-card"><span>${att.type === 'image' ? '🖼️' : '📄'}</span><span class="file-card-name">${att.name}</span><button type="button" class="file-card-remove" data-idx="${idx}">×</button></div>
      `).join('');
      attachmentPreview.querySelectorAll('.file-card-remove').forEach(btn => {
        btn.onclick = () => {
          SoundFX.click(0.8);
          pendingAttachments.splice(Number(btn.dataset.idx), 1);
          renderAttachments();
        };
      });
    }

    init();
  </script>
</body>
</html>
