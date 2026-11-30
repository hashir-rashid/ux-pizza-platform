'use strict';

const themeButton = document.getElementById('theme');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
let preferredTheme;
try { preferredTheme = localStorage.getItem('slice-theme'); } catch {}

function applyTheme() {
  const dark = preferredTheme ? preferredTheme === 'dark' : systemTheme.matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
}
applyTheme();
systemTheme.addEventListener('change', applyTheme);
themeButton.onclick = () => {
  preferredTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('slice-theme', preferredTheme); } catch {}
  applyTheme();
};

const audioControls = (() => {
  const mic = document.getElementById('mic');
  const voice = document.getElementById('voice');
  const note = document.getElementById('audio-note');
  const input = document.getElementById('message');
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = window.speechSynthesis;
  let listening = null;
  let speaking = null;
  let enabled = false;
  let lastReply = '';

  function micState(active) {
    mic.textContent = active ? 'Stop' : 'Mic';
    mic.setAttribute('aria-pressed', String(active));
    mic.setAttribute('aria-label', active ? 'Stop dictation' : 'Start dictation');
  }
  function stopListening() {
    const session = listening;
    listening = null;
    if (session) {
      micState(false);
      note.textContent = '';
      try { session.abort(); } catch {}
    }
  }
  function silence() {
    speaking = null;
    if (synth) synth.cancel();
  }
  function reply(message) {
    lastReply = message;
    if (!enabled || !message) return;
    stopListening();
    silence();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = 'en-CA';
    speaking = utterance;
    utterance.onend = () => {
      if (speaking === utterance) { speaking = null; note.textContent = ''; }
    };
    utterance.onerror = () => {
      if (speaking === utterance) {
        speaking = null;
        note.textContent = 'Playback unavailable. Check your browser’s sound settings.';
      }
    };
    utterance.onstart = () => { if (speaking === utterance) note.textContent = 'Speaking…'; };
    synth.speak(utterance);
  }
  voice.disabled = !(synth && window.SpeechSynthesisUtterance);
  if (voice.disabled) voice.textContent = 'Spoken replies unavailable';
  voice.onclick = () => {
    enabled = !enabled;
    voice.setAttribute('aria-pressed', String(enabled));
    voice.textContent = enabled ? 'Spoken replies on' : 'Spoken replies off';
    if (enabled) reply(lastReply);
    else { silence(); if (!listening) note.textContent = ''; }
  };
  mic.onclick = () => {
    if (listening) {
      try { listening.stop(); } catch { stopListening(); }
      return;
    }
    if (!Recognition || !window.isSecureContext) {
      note.textContent = !Recognition ? 'Dictation unavailable here. Use keyboard dictation or type below.' : 'Open SliceBot on localhost to use the microphone.';
      input.focus();
      return;
    }
    silence();
    const session = new Recognition();
    listening = session;
    session.lang = 'en-CA';
    session.continuous = false;
    session.interimResults = false;
    micState(true);
    note.textContent = 'Starting microphone…';
    session.onstart = () => { if (listening === session) note.textContent = 'Listening…'; };
    session.onresult = event => {
      if (listening !== session) return;
      const transcript = event.results[event.resultIndex || 0][0].transcript.trim();
      input.value = [input.value.trim(), transcript].filter(Boolean).join(' ');
      note.textContent = 'Review your message and press send.';
      input.focus();
    };
    session.onerror = event => {
      if (listening !== session) return;
      listening = null;
      micState(false);
      note.textContent = ({
        'not-allowed':'Allow microphone access in browser settings, then try again.',
        'audio-capture':'Connect a microphone and try again.',
        'network':'The speech service could not connect. Retry or type below.',
        'no-speech':'No speech detected. Tap Mic to try again.'
      })[event.error] || 'Dictation unavailable. Retry or type below.';
    };
    session.onend = () => {
      if (listening !== session) return;
      listening = null;
      micState(false);
      if (['Listening…','Starting microphone…'].includes(note.textContent)) note.textContent = '';
    };
    try { session.start(); } catch { session.onerror({error:'start'}); }
  };
  window.addEventListener('pagehide', () => { stopListening(); silence(); });
  return {reply, stopListening};
})();
