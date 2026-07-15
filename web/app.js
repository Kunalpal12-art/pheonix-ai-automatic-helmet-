// PHOENIX X Assistant Simulation Engine

const state = {
  speed: 65,
  battery: 85,
  recording: true,
  listening: false,
  sosActive: false,
  sosTime: 15,
  sosTimerId: null,
  speechSynth: window.speechSynthesis
};

// SVG Dash offset configuration for speedometer ring
const RING_DASH_ARRAY = 263.89; // 2 * Math.PI * 42

// DOM Elements cache
const elements = {
  speedVal: document.getElementById('speed-val'),
  speedFill: document.getElementById('speed-meter-fill'),
  teleBattery: document.getElementById('tele-battery'),
  teleCamera: document.getElementById('tele-camera'),
  
  // Buttons
  btnRecord: document.getElementById('btn-record'),
  iconRecord: document.getElementById('icon-record'),
  labelRecord: document.getElementById('label-record'),
  btnSos: document.getElementById('btn-sos'),
  btnMic: document.getElementById('btn-mic'),
  alertBanner: document.getElementById('alert-banner'),
  
  // Overlays
  sosScreen: document.getElementById('sos-screen'),
  sosTimer: document.getElementById('sos-timer'),
  btnSosAbort: document.getElementById('btn-sos-abort'),
  voiceScreen: document.getElementById('voice-screen'),
  btnVoiceClose: document.getElementById('btn-voice-close'),
  voiceCaption: document.getElementById('voice-caption'),
  voiceSubtitle: document.getElementById('voice-subtitle')
};

// Web Audio API context for synthetic chimes
let audioCtx = null;
function playBeep(frequency, duration, type = "sine") {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + duration);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.warn("AudioContext failed to load due to security policy.", e);
  }
}

// Speak text using Web TTS Speech Synthesis
function speak(text) {
  if (!state.speechSynth) return;
  state.speechSynth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.pitch = 0.85; // Deep mechanical/robotic tone
  utterance.rate = 1.0;
  
  // Try to find a local male voice
  const voices = state.speechSynth.getVoices();
  const voice = voices.find(v => 
    v.name.toLowerCase().includes('google uk english male') || 
    v.name.toLowerCase().includes('microsoft david') ||
    v.name.toLowerCase().includes('male')
  );
  if (voice) utterance.voice = voice;
  state.speechSynth.speak(utterance);
}

// Speedometer drawing
function updateSpeedometer(speed) {
  elements.speedVal.textContent = speed;
  // Map speed range (0 to 120 km/h) to stroke-dashoffset (263.89 to 0)
  const maxSpeed = 120;
  const offset = RING_DASH_ARRAY - (RING_DASH_ARRAY * Math.min(speed, maxSpeed) / maxSpeed);
  elements.speedFill.style.strokeDashoffset = offset;
}

// Fluctuate speed slightly to simulate driving live data
function startSpeedFluctuation() {
  setInterval(() => {
    if (!state.sosActive) {
      const delta = Math.floor(Math.random() * 5) - 2; // -2 to +2
      state.speed = Math.max(55, Math.min(75, state.speed + delta));
      updateSpeedometer(state.speed);
    }
  }, 1200);
}

// Telemetry handlers
function setRecording(active) {
  state.recording = active;
  if (active) {
    elements.teleCamera.innerHTML = '<span class="pulse-rec-dot">🔴</span> On';
    elements.iconRecord.textContent = '⏹️';
    elements.labelRecord.textContent = 'Stop Rec';
    elements.btnRecord.classList.add('border-gold');
  } else {
    elements.teleCamera.textContent = 'Standby';
    elements.iconRecord.textContent = '📹';
    elements.labelRecord.textContent = 'Record';
    elements.btnRecord.classList.remove('border-gold');
  }
}

// Event Listeners Setup
elements.btnRecord.addEventListener('click', () => {
  setRecording(!state.recording);
  playBeep(800, 0.1);
  speak(state.recording ? "Initiating ride video recording." : "Recording stopped. File saved to flash storage.");
});

elements.btnSos.addEventListener('click', () => {
  triggerSosAlert();
});

elements.btnSosAbort.addEventListener('click', () => {
  cancelSosAlert();
});

elements.btnMic.addEventListener('click', () => {
  triggerVoiceAssistant();
});

elements.btnVoiceClose.addEventListener('click', () => {
  dismissVoiceAssistant();
});

elements.alertBanner.addEventListener('click', () => {
  playBeep(400, 0.4, 'sawtooth');
  speak("Warning, collision buffer threat. Vehicle approaching blind spot.");
});

// Emergency SOS handler
function triggerSosAlert() {
  state.sosActive = true;
  state.sosTime = 15;
  elements.sosTimer.textContent = state.sosTime;
  elements.sosScreen.style.display = 'flex';
  
  speak("Caution. Accident telemetry detected. Initializing emergency SOS in 15 seconds. Are you okay, sir?");
  
  state.sosTimerId = setInterval(() => {
    state.sosTime--;
    elements.sosTimer.textContent = state.sosTime;
    
    // Play countdown beep
    playBeep(980, 0.1, 'sine');
    
    if (state.sosTime === 5) {
      speak("Alert. Dispatching GPS coordinates to family contacts in 5 seconds.");
    }
    
    if (state.sosTime <= 0) {
      clearInterval(state.sosTimerId);
      executeSosDispatch();
    }
  }, 1000);
}

function cancelSosAlert() {
  if (state.sosTimerId) {
    clearInterval(state.sosTimerId);
  }
  state.sosActive = false;
  elements.sosScreen.style.display = 'none';
  playBeep(600, 0.15);
  speak("SOS canceled. Resetting IMU tracking sensors. Safe riding, sir.");
}

function executeSosDispatch() {
  elements.sosScreen.style.display = 'none';
  state.sosActive = false;
  speak("Time expired. Alert sent. Live coordinates shared. Dialing national helpline.");
}

// Voice Assistant simulator
function triggerVoiceAssistant() {
  state.listening = true;
  elements.voiceCaption.textContent = "Hey Phoenix";
  elements.voiceSubtitle.textContent = "Listening to Rider...";
  elements.voiceScreen.style.display = 'flex';
  playBeep(880, 0.1, 'triangle');
  
  speak("All systems active. How can I assist you on this ride, sir?");
  
  // Simulate voice command processing after 3 seconds
  setTimeout(() => {
    if (state.listening) {
      elements.voiceCaption.textContent = '"Go to Red Fort"';
      elements.voiceSubtitle.textContent = 'Processing Route...';
      speak("Course mapped to Red Fort. Accessing satellite data feed.");
      
      setTimeout(() => {
        dismissVoiceAssistant();
      }, 2000);
    }
  }, 3200);
}

function dismissVoiceAssistant() {
  state.listening = false;
  elements.voiceScreen.style.display = 'none';
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  updateSpeedometer(state.speed);
  setRecording(state.recording);
  startSpeedFluctuation();
  
  // Make sure voices are loaded
  if (state.speechSynth && state.speechSynth.onvoiceschanged !== undefined) {
    state.speechSynth.onvoiceschanged = () => {};
  }
});
