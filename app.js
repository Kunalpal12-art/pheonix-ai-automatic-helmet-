// PHOENIX X Assistant Logic Engine

// Base State Management
const state = {
  aiName: "Nova",
  wakeWord: "Hey Nova",
  voiceGender: "female",
  accentCode: "en-US",
  pitch: 1.0,
  speakingSpeed: 1.0,
  personality: "Friendly",
  customPersonalityText: "",
  responseLength: "standard",
  privacyMode: "online", // offline, online, hybrid
  latency: 24,
  isListening: false,
  isSpeaking: false,
  hudSpeed: 45,
  hudBattery: 84,
  cameraRecording: false,
  musicPlaying: false,
  musicTrack: "None (Paused)",
  gpsStatus: "LOCK (19.07, 72.87)",
  gpsActive: true,
  sosActive: false,
  sosCountdown: 10,
  sosTimerId: null,
  navActive: false,
  alertActive: false,
  
  // Custom Command database
  customCommands: [
    {
      phrase: "start my ride",
      actions: ["camera_on", "start_ride", "play_music"],
      speechResponse: "Roger that. Helm camera is recording. Speed tracking initialized and Highway Rock playlist is playing. Have a safe ride!",
      isSystem: true
    },
    {
      phrase: "turn on camera",
      actions: ["camera_on"],
      speechResponse: "Camera recording initiated.",
      isSystem: true
    },
    {
      phrase: "call Dad",
      actions: ["say_phrase"],
      speechResponse: "Calling Dad. Connecting via helmet bluetooth link.",
      isSystem: true
    },
    {
      phrase: "I'm home",
      actions: ["stop_ride", "camera_off"],
      speechResponse: "Welcome back! Ride tracking finalized. Camera saved to local storage. Your trip summary is ready on the dashboard.",
      isSystem: true
    }
  ]
};

// Available Mock Music Playlist
const PLAYLIST = [
  "Ride Like the Wind - Christopher Cross",
  "Kickstart My Heart - Mötley Crüe",
  "Born to be Wild - Steppenwolf",
  "Highway to Hell - AC/DC",
  "Radar Love - Golden Earring",
  "Speed King - Deep Purple"
];

// Available SpeechSynthesis Voices list
let speechVoices = [];

// DOM Elements
const elements = {
  aiNameSelect: document.getElementById("ai-name-select"),
  customNameRow: document.getElementById("custom-name-row"),
  aiCustomNameInput: document.getElementById("ai-custom-name"),
  wakeWordInput: document.getElementById("wake-word-input"),
  wakeWordExample: document.getElementById("wake-word-example"),
  voiceGenderRadios: document.getElementsByName("voice-gender"),
  voiceAccentSelect: document.getElementById("voice-accent"),
  pitchSlider: document.getElementById("pitch-slider"),
  pitchVal: document.getElementById("pitch-val"),
  speedSlider: document.getElementById("speed-slider"),
  speedVal: document.getElementById("speed-val"),
  testVoiceBtn: document.getElementById("test-voice-btn"),
  personalitySelect: document.getElementById("personality-select"),
  customPersonalityRow: document.getElementById("custom-personality-row"),
  customPersonalityInput: document.getElementById("custom-personality-input"),
  responseLengthSelect: document.getElementById("response-length"),
  
  // HUD Elements
  hudSpeed: document.getElementById("hud-speed"),
  hudAssistState: document.getElementById("hud-assist-state"),
  hudWakeWordHint: document.getElementById("hud-wake-word-hint"),
  hudStatBattery: document.getElementById("hud-stat-battery"),
  hudStatGps: document.getElementById("hud-stat-gps"),
  hudStatCamera: document.getElementById("hud-stat-camera"),
  hudStatMusic: document.getElementById("hud-stat-music"),
  hudNavOverlay: document.getElementById("hud-nav-overlay"),
  hudNavInstruction: document.getElementById("hud-nav-instruction"),
  hudNavDest: document.getElementById("hud-nav-dest"),
  hudAlertOverlay: document.getElementById("hud-alert-overlay"),
  hudAlertTitle: document.getElementById("hud-alert-title"),
  hudAlertDesc: document.getElementById("hud-alert-desc"),
  hudSosOverlay: document.getElementById("hud-sos-overlay"),
  sosCountdown: document.getElementById("sos-countdown"),
  cancelSosBtn: document.getElementById("cancel-sos-btn"),
  visualizerCanvas: document.getElementById("visualizer-canvas"),
  
  // Privacy Card
  privacyOffline: document.getElementById("privacy-offline"),
  privacyOnline: document.getElementById("privacy-online"),
  privacyHybrid: document.getElementById("privacy-hybrid"),
  connectionPill: document.getElementById("connection-pill"),
  connectionText: document.getElementById("connection-text"),
  latencyDisplay: document.getElementById("latency-display"),
  pingMs: document.getElementById("ping-ms"),
  
  // Chat console
  consoleLog: document.getElementById("console-log"),
  chatInput: document.getElementById("chat-input"),
  sendChatBtn: document.getElementById("send-chat-btn"),
  voiceRecBtn: document.getElementById("voice-rec-btn"),
  micStatus: document.getElementById("mic-status"),
  clearConsoleBtn: document.getElementById("clear-console-btn"),
  
  // Custom Commands
  commandList: document.getElementById("command-list"),
  addCommandBtn: document.getElementById("add-command-trigger"),
  customCommandModal: document.getElementById("custom-command-modal"),
  modalCloseBtn: document.getElementById("modal-close-btn"),
  modalCancelBtn: document.getElementById("modal-cancel-btn"),
  customCommandForm: document.getElementById("custom-command-form"),
  customCommandPhrase: document.getElementById("custom-command-phrase"),
  modalWakeWord: document.getElementById("modal-wake-word"),
  actionSayPhraseCheck: document.getElementById("action-say-phrase-check"),
  customSayPhraseGroup: document.getElementById("custom-say-phrase-group"),
  customResponseSpeech: document.getElementById("custom-response-speech")
};

// Web Audio API Synth context for chimes/SOS alarms
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

// Play notification sound
function playChime(type) {
  try {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === "listen") {
      // Futuristic ascending chime
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.15);
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.15);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } else if (type === "respond") {
      // Soft descending chime
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1000, audioCtx.currentTime);
      osc.frequency.setValueAtTime(800, audioCtx.currentTime + 0.05);
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.2);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.2);
    } else if (type === "sos") {
      // Piercing warning alarm tone
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(900, audioCtx.currentTime);
      osc.frequency.linearRampToValueAtTime(400, audioCtx.currentTime + 0.35);
      gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.4);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.4);
    }
  } catch (e) {
    console.warn("AudioContext failed or blocked by autoplay permissions", e);
  }
}

// Generate Speech responses based on Personality settings
function formatResponseByPersonality(baseSpeech) {
  const p = state.personality;
  
  if (p === "Professional") {
    return `Status: ${baseSpeech}`;
  } else if (p === "Friendly") {
    return `${baseSpeech} Let me know if you need anything else!`;
  } else if (p === "Minimal") {
    // Trim down to core instruction
    return baseSpeech.split(".")[0] + ".";
  } else if (p === "Humorous") {
    const jokes = [
      "Keep both hands on the handlebar, I'm not doing the steering here!",
      "Helmet assistant active. No, I cannot autopilot you out of a traffic ticket.",
      "Safety is 99% logic, and 1% avoiding black cats on the highway."
    ];
    const randJoke = jokes[Math.floor(Math.random() * jokes.length)];
    return `${baseSpeech} And remember, ${randJoke}`;
  } else if (p === "Motivational") {
    return `${baseSpeech} You're doing great! Keep pushing, enjoy the wind, and ride safe!`;
  } else if (p === "Calm") {
    return `Breathe in. ${baseSpeech} Take it easy out there today.`;
  } else if (p === "Military") {
    return `Affirmative. ${baseSpeech.toUpperCase()} MISSION ON-TRACK. OUT.`;
  } else if (p === "custom") {
    const customPrompt = state.customPersonalityText || "helpful voice assistant";
    return `[Personality: ${customPrompt}] ${baseSpeech}`;
  }
  return baseSpeech;
}

// Speech Synthesis Engine
function speakText(text) {
  if (state.privacyMode === "offline" && text.includes("Cloud AI")) {
    text = "Offline Mode enabled. Basic helmet functions only.";
  }

  // Visual feedback on HUD
  state.isSpeaking = true;
  updateHUDUI();
  
  // Terminal log
  addConsoleMessage(state.aiName, text, "ai");

  if ('speechSynthesis' in window) {
    // Cancel any active speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Attempt to match Voice Engine preferences
    if (speechVoices.length > 0) {
      // Find voices matching accent code and gender
      let matchingVoices = speechVoices.filter(voice => voice.lang.startsWith(state.accentCode));
      
      // Attempt gender matching by voice name keywords
      let genderVoice = null;
      if (state.voiceGender === "female") {
        genderVoice = matchingVoices.find(v => v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("zira") || v.name.toLowerCase().includes("hazel") || v.name.toLowerCase().includes("google US English"));
      } else if (state.voiceGender === "male") {
        genderVoice = matchingVoices.find(v => v.name.toLowerCase().includes("male") || v.name.toLowerCase().includes("david") || v.name.toLowerCase().includes("google UK English Male"));
      }
      
      // Fallback to first accent matching voice, or system default
      utterance.voice = genderVoice || matchingVoices[0] || speechVoices[0];
    }
    
    utterance.pitch = state.pitch;
    utterance.rate = state.speakingSpeed;
    
    utterance.onend = () => {
      state.isSpeaking = false;
      updateHUDUI();
    };

    utterance.onerror = () => {
      state.isSpeaking = false;
      updateHUDUI();
    };

    playChime("respond");
    window.speechSynthesis.speak(utterance);
  } else {
    // Fallback if Speech Synthesis is not supported in the browser
    console.warn("Speech Synthesis not supported. Mocking speech audio visualizer.");
    playChime("respond");
    setTimeout(() => {
      state.isSpeaking = false;
      updateHUDUI();
    }, 3000);
  }
}

// Speech Recognition Engine (STT)
let recognition = null;
function setupSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = state.accentCode;

    recognition.onstart = () => {
      state.isListening = true;
      elements.micStatus.innerText = "Listening for Wake Word / Commands...";
      elements.voiceRecBtn.classList.add("listening-rec");
      updateHUDUI();
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();
      addConsoleMessage("You (Voice)", transcript, "rider");
      processSpeechInput(transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech Recognition error", event.error);
      elements.micStatus.innerText = `Error: ${event.error}`;
      stopListening();
    };

    recognition.onend = () => {
      stopListening();
    };
  } else {
    elements.voiceRecBtn.style.opacity = "0.5";
    elements.micStatus.innerText = "Speech Recognition not supported in this browser.";
  }
}

function startListening() {
  if (recognition) {
    initAudio();
    playChime("listen");
    try {
      recognition.start();
    } catch (e) {
      console.warn("Recognition already active", e);
    }
  }
}

function stopListening() {
  state.isListening = false;
  elements.micStatus.innerText = "Microphone Idle";
  elements.voiceRecBtn.classList.remove("listening-rec");
  updateHUDUI();
  if (recognition) {
    try {
      recognition.stop();
    } catch (e) {}
  }
}

// Parse spoken or typed input
function processSpeechInput(input) {
  const lowerInput = input.toLowerCase();
  const wakeTrigger = `hey ${state.aiName.toLowerCase()}`;
  
  // Check if wake word is present
  if (lowerInput.startsWith(wakeTrigger)) {
    // Extract the command following the wake word
    const commandPart = lowerInput.replace(wakeTrigger, "").replace(/^[,\s]+/, "").trim();
    
    if (commandPart.length === 0) {
      speakText(formatResponseByPersonality(`Yes? I'm listening.`));
      return;
    }

    executeCommand(commandPart);
  } else {
    // If wake word is missing, do not respond verbally (as per rules),
    // but put a system log so user knows why the assistant ignored it.
    addSystemLog(`Ignored: Trigger word "${state.wakeWord}" not detected.`);
  }
}

// Execute specific Helmet Action sequences
function executeCommand(commandPhrase) {
  // 1. Look for matching custom commands or default configurations
  const commandMatch = state.customCommands.find(c => commandPhrase.includes(c.phrase.toLowerCase()) || c.phrase.toLowerCase().includes(commandPhrase));
  
  if (commandMatch) {
    executeActionsList(commandMatch.actions, commandMatch.speechResponse);
    return;
  }

  // 2. Fallback basic commands parsed directly
  if (commandPhrase.includes("petrol") || commandPhrase.includes("fuel") || commandPhrase.includes("gas station")) {
    showHUDNavigation("Petrol Pump 0.8 km", "Shell Station");
    speakText(formatResponseByPersonality("Found a Shell Petrol Pump 800 meters away. Routing you there."));
  } else if (commandPhrase.includes("hospital") || commandPhrase.includes("emergency clinic")) {
    showHUDNavigation("City Clinic 1.5 km", "Emergency Ward");
    speakText(formatResponseByPersonality("Emergency Hospital detected nearby. Navigation route adjusted. Stay safe."));
  } else if (commandPhrase.includes("battery") || commandPhrase.includes("power")) {
    speakText(formatResponseByPersonality(`Helmet battery is currently at ${state.hudBattery} percent. System status normal.`));
  } else if (commandPhrase.includes("status") || commandPhrase.includes("helmet check")) {
    speakText(formatResponseByPersonality(`Systems check normal. Speed tracking running, camera is ${state.cameraRecording ? 'recording' : 'idle'}. Battery ${state.hudBattery} percent.`));
  } else if (commandPhrase.includes("weather")) {
    speakText(formatResponseByPersonality("The weather is currently clear and sunny. Perfect conditions for a highway ride."));
  } else if (commandPhrase.includes("fatigue") || commandPhrase.includes("yawn")) {
    triggerFatigueAlert();
    speakText(formatResponseByPersonality("Safety Alert: Fatigue detected. Please consider stopping for a coffee break."));
  } else if (commandPhrase.includes("music") || commandPhrase.includes("play")) {
    playRandomMusicTrack();
    speakText(formatResponseByPersonality("Sure, opening your riding playlist."));
  } else if (commandPhrase.includes("stop music") || commandPhrase.includes("pause music")) {
    stopMusic();
    speakText(formatResponseByPersonality("Music paused."));
  } else {
    // If not a basic command, check online connectivity status
    if (state.privacyMode === "offline") {
      speakText("Offline Mode active. That command is unavailable without cloud processing.");
    } else {
      // Simulating a smart conversational response (online mode)
      const mockGeneralResponses = [
        `Connecting to Phoenix Core. Here is what I found: The safest route to your destination has 5 minutes less traffic.`,
        `Based on your riding style, you are saving 12% battery today by maintaining steady speed.`,
        `Analyzing question. The local speed limit on this section is 80 km/h. Please adjust throttle accordingly.`
      ];
      const randResp = mockGeneralResponses[Math.floor(Math.random() * mockGeneralResponses.length)];
      speakText(formatResponseByPersonality(randResp));
    }
  }
}

// Executes multiple actions mapped to a command
function executeActionsList(actions, speechResponse) {
  actions.forEach(act => {
    if (act === "camera_on") {
      state.cameraRecording = true;
      elements.hudStatCamera.innerText = "RECORDING";
      elements.hudStatCamera.classList.add("text-glow-red");
    } else if (act === "camera_off") {
      state.cameraRecording = false;
      elements.hudStatCamera.innerText = "STANDBY";
      elements.hudStatCamera.classList.remove("text-glow-red");
    } else if (act === "start_ride") {
      animateSpeedTracking(0, 75, 4000);
    } else if (act === "stop_ride") {
      animateSpeedTracking(state.hudSpeed, 0, 3000);
    } else if (act === "start_navigation") {
      showHUDNavigation("National Highway NH48", "Home");
    } else if (act === "sos_alert") {
      triggerSOSAlarm();
    } else if (act === "play_music") {
      playRandomMusicTrack();
    }
  });

  speakText(formatResponseByPersonality(speechResponse));
}

// HUD Speed Animation Simulator
let speedAnimInterval = null;
function animateSpeedTracking(start, end, duration) {
  if (speedAnimInterval) clearInterval(speedAnimInterval);
  const steps = 30;
  const stepTime = duration / steps;
  let currentStep = 0;
  
  speedAnimInterval = setInterval(() => {
    currentStep++;
    const progress = currentStep / steps;
    state.hudSpeed = Math.round(start + (end - start) * progress);
    elements.hudSpeed.innerText = state.hudSpeed;
    
    if (currentStep >= steps) {
      clearInterval(speedAnimInterval);
    }
  }, stepTime);
}

// HUD Navigation trigger
function showHUDNavigation(instruction, destination) {
  state.navActive = true;
  elements.hudNavInstruction.innerText = instruction;
  elements.hudNavDest.innerText = `Destination: ${destination}`;
  elements.hudNavOverlay.classList.remove("hidden");
}

// HUD alert trigger
function triggerFatigueAlert() {
  state.alertActive = true;
  elements.hudAlertTitle.innerText = "FATIGUE WARNING";
  elements.hudAlertDesc = "Drowsiness symptoms detected via interior visor sensors. Recommend immediate rest stop.";
  elements.hudAlertOverlay.classList.remove("hidden");
  
  setTimeout(() => {
    elements.hudAlertOverlay.classList.add("hidden");
    state.alertActive = false;
  }, 7000);
}

// SOS Trigger
function triggerSOSAlarm() {
  state.sosActive = true;
  state.sosCountdown = 10;
  elements.sosCountdown.innerText = state.sosCountdown;
  elements.hudSosOverlay.classList.remove("hidden");
  
  playChime("sos");
  
  state.sosTimerId = setInterval(() => {
    state.sosCountdown--;
    elements.sosCountdown.innerText = state.sosCountdown;
    playChime("sos");
    
    if (state.sosCountdown <= 0) {
      clearInterval(state.sosTimerId);
      elements.hudSosOverlay.querySelector(".sos-desc").innerText = "Emergency Broadcast Complete. Responders dispatched.";
      elements.cancelSosBtn.innerText = "DISMISS ALARM";
      addSystemLog("SOS: GPS coordinates broadcasted to medical dispatch.");
    }
  }, 1000);
}

// Cancel SOS
function cancelSOS() {
  clearInterval(state.sosTimerId);
  state.sosActive = false;
  elements.hudSosOverlay.classList.add("hidden");
  elements.hudSosOverlay.querySelector(".sos-desc").innerText = "Broadcasting location to emergency contacts in 10s...";
  elements.cancelSosBtn.innerText = "CANCEL SOS";
  speakText(formatResponseByPersonality("SOS protocol cancelled safely. System standing down."));
}

// Music functions
function playRandomMusicTrack() {
  state.musicPlaying = true;
  const randomTrack = PLAYLIST[Math.floor(Math.random() * PLAYLIST.length)];
  state.musicTrack = randomTrack;
  elements.hudStatMusic.innerText = randomTrack;
}

function stopMusic() {
  state.musicPlaying = false;
  state.musicTrack = "None (Paused)";
  elements.hudStatMusic.innerText = "None (Paused)";
}

// Privacy Mode Logic & Indicator updates
function updatePrivacyMode(mode) {
  state.privacyMode = mode;
  
  // Reset visual button active classes
  elements.privacyOffline.classList.remove("active");
  elements.privacyOnline.classList.remove("active");
  elements.privacyHybrid.classList.remove("active");
  
  // Set active class
  if (mode === "offline") {
    elements.privacyOffline.classList.add("active");
    elements.connectionPill.className = "status-indicator-pill offline";
    elements.connectionText.innerText = "LOCAL OFFLINE";
    elements.pingMs.innerText = "0";
    elements.latencyDisplay.style.opacity = "0.4";
    addSystemLog("Privacy Mode: Offline. All voice processing completed locally.");
  } else if (mode === "online") {
    elements.privacyOnline.classList.add("active");
    elements.connectionPill.className = "status-indicator-pill online";
    elements.connectionText.innerText = "CLOUD ONLINE";
    elements.latencyDisplay.style.opacity = "1";
    addSystemLog("Privacy Mode: Online. Advanced Cloud AI cognitive parser active.");
    simulateLatencyPing();
  } else if (mode === "hybrid") {
    elements.privacyHybrid.classList.add("active");
    elements.connectionPill.className = "status-indicator-pill hybrid";
    elements.connectionText.innerText = "HYBRID CORE";
    elements.latencyDisplay.style.opacity = "1";
    addSystemLog("Privacy Mode: Hybrid. Switching dynamically based on signal availability.");
    simulateLatencyPing();
  }
}

// Simulates networking ping fluctuations
let pingInterval = null;
function simulateLatencyPing() {
  if (pingInterval) clearInterval(pingInterval);
  if (state.privacyMode === "offline") return;

  pingInterval = setInterval(() => {
    if (state.privacyMode === "offline") return;
    
    // Random fluctuation
    const base = state.privacyMode === "hybrid" ? 42 : 22;
    state.latency = Math.floor(base + Math.random() * 15);
    elements.pingMs.innerText = state.latency;
    
    // Random offline signal simulation in Hybrid mode
    if (state.privacyMode === "hybrid" && Math.random() > 0.85) {
      elements.connectionPill.className = "status-indicator-pill offline";
      elements.connectionText.innerText = "HYBRID (OFFLINE)";
      elements.pingMs.innerText = "0";
      elements.latencyDisplay.style.opacity = "0.4";
    } else if (state.privacyMode === "hybrid") {
      elements.connectionPill.className = "status-indicator-pill hybrid";
      elements.connectionText.innerText = "HYBRID ACTIVE";
      elements.latencyDisplay.style.opacity = "1";
    }
  }, 3000);
}

// UI Logger Functions
function addConsoleMessage(sender, text, type) {
  const bubble = document.createElement("div");
  bubble.className = type === "ai" ? "ai-chat-bubble" : "rider-chat-bubble";
  
  const senderSpan = document.createElement("span");
  senderSpan.className = "chat-sender";
  senderSpan.innerText = `${sender}:`;
  
  const textNode = document.createTextNode(text);
  
  bubble.appendChild(senderSpan);
  bubble.appendChild(textNode);
  
  elements.consoleLog.appendChild(bubble);
  elements.consoleLog.scrollTop = elements.consoleLog.scrollHeight;
}

function addSystemLog(text) {
  const log = document.createElement("div");
  log.className = "system-message";
  log.innerText = text;
  elements.consoleLog.appendChild(log);
  elements.consoleLog.scrollTop = elements.consoleLog.scrollHeight;
}

// HUD Visual and Assist text states
function updateHUDUI() {
  elements.hudWakeWordHint.innerText = `"${state.wakeWord}"`;
  
  if (state.isSpeaking) {
    elements.hudAssistState.innerText = "SPEAKING...";
    elements.hudAssistState.className = "hud-assist-status speaking";
  } else if (state.isListening) {
    elements.hudAssistState.innerText = "LISTENING...";
    elements.hudAssistState.className = "hud-assist-status listening";
  } else {
    elements.hudAssistState.innerText = "AWAITING WAKE WORD";
    elements.hudAssistState.className = "hud-assist-status";
  }
}

// UI Update Trigger for AI Companion naming
function updateCompanionIdentity() {
  const nameSelect = elements.aiNameSelect.value;
  if (nameSelect === "custom") {
    elements.customNameRow.classList.remove("hidden");
    state.aiName = elements.aiCustomNameInput.value || "Companion";
  } else {
    elements.customNameRow.classList.add("hidden");
    state.aiName = nameSelect;
  }
  
  // Set Wake Word
  state.wakeWord = `Hey ${state.aiName}`;
  elements.wakeWordInput.value = state.aiName;
  elements.wakeWordExample.innerText = `"${state.wakeWord}"`;
  elements.modalWakeWord.innerText = `Hey ${state.aiName},`;
  updateHUDUI();
  
  addSystemLog(`AI Name configured: ${state.aiName}. Wake Word set to: "${state.wakeWord}".`);
}

// Populates browser's SpeechSynthesis voices in drop-down
function populateVoiceList() {
  if (typeof speechSynthesis === 'undefined') return;
  
  speechVoices = speechSynthesis.getVoices();
  
  // Try to clean/add options based on standard accents
  if (speechVoices.length > 0) {
    elements.voiceAccentSelect.innerHTML = "";
    
    // Group accents
    const supportedLocales = ["en-US", "en-GB", "en-IN", "en-AU", "es-ES", "fr-FR", "de-DE"];
    
    supportedLocales.forEach(loc => {
      const match = speechVoices.find(v => v.lang.startsWith(loc));
      if (match) {
        const option = document.createElement("option");
        option.value = loc;
        option.innerText = `${match.lang} (${match.name.substring(0, 15)})`;
        elements.voiceAccentSelect.appendChild(option);
      }
    });
  }
}

// Custom Command database manager list updates
function renderCommandList() {
  elements.commandList.innerHTML = "";
  state.customCommands.forEach(cmd => {
    const card = document.createElement("div");
    card.className = "command-card";
    
    const isCustom = !cmd.isSystem;
    const badgeHtml = isCustom 
      ? `<span class="badge badge-custom">Custom</span>` 
      : `<span class="badge badge-system">Default</span>`;
      
    // Create summary icons of triggers
    let actionsSummary = "";
    cmd.actions.forEach((act, index) => {
      let icon = "⚙️";
      if (act.includes("camera")) icon = "📹";
      if (act.includes("ride")) icon = "🚴";
      if (act.includes("nav")) icon = "🗺️";
      if (act.includes("sos")) icon = "🚨";
      if (act.includes("music")) icon = "🎵";
      if (act.includes("say")) icon = "💬";
      
      const readable = act.replace("_", " ");
      actionsSummary += `${icon} ${readable}${index < cmd.actions.length - 1 ? " | " : ""}`;
    });

    card.innerHTML = `
      <div class="command-header">
        <span class="command-phrase">"Hey ${state.aiName}, ${cmd.phrase}"</span>
        ${badgeHtml}
      </div>
      <div class="command-actions-summary">${actionsSummary}</div>
      <div class="command-card-footer">
        <button class="btn btn-xs btn-outline btn-simulate" data-trigger="${cmd.phrase}">Simulate</button>
      </div>
    `;
    elements.commandList.appendChild(card);
  });

  // Attach event listeners to new simulation buttons
  document.querySelectorAll(".btn-simulate").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const phrase = e.target.getAttribute("data-trigger");
      addConsoleMessage("Rider", `Hey ${state.aiName}, ${phrase}`, "rider");
      executeCommand(phrase);
    });
  });
}

// Interactive sound wave visualizer simulator loop
function drawVisualizer() {
  const canvas = elements.visualizerCanvas;
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  
  let animationFrameId;
  let waveOffset = 0;

  function renderLoop() {
    ctx.clearRect(0, 0, width, height);
    
    const centerX = width / 2;
    const centerY = height / 2;
    
    // Choose wave counts and color theme based on active states
    let waveCount = 2;
    let baseRadius = 110;
    let amplitude = 4;
    let waveSpeed = 0.05;
    let strokeColor = "rgba(0, 240, 255, 0.35)"; // Cyan

    if (state.isSpeaking) {
      waveCount = 5;
      amplitude = 12;
      waveSpeed = 0.15;
      strokeColor = "rgba(255, 87, 34, 0.75)"; // Phoenix Orange
      baseRadius = 100 + Math.sin(waveOffset * 2) * 5;
    } else if (state.isListening) {
      waveCount = 4;
      amplitude = 8;
      waveSpeed = 0.25;
      strokeColor = "rgba(57, 255, 20, 0.75)"; // Green
      baseRadius = 112 + Math.sin(waveOffset * 3) * 3;
    }

    // Draw concentric audio waves
    for (let w = 0; w < waveCount; w++) {
      ctx.beginPath();
      const currentRadius = baseRadius + w * 6;
      
      for (let angle = 0; angle <= 360; angle += 2) {
        const radians = (angle * Math.PI) / 180;
        
        // Add waving offsets using sine waves
        const offsetFrequency = 8;
        const waveMod = Math.sin(radians * offsetFrequency + waveOffset + w) * amplitude;
        
        const r = currentRadius + waveMod;
        const x = centerX + Math.cos(radians) * r;
        const y = centerY + Math.sin(radians) * r;
        
        if (angle === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      
      ctx.closePath();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = w === 0 ? 2 : 1.2;
      ctx.stroke();
    }

    waveOffset += waveSpeed;
    animationFrameId = requestAnimationFrame(renderLoop);
  }

  renderLoop();
}

// Initial Configuration setup and Event listeners
function init() {
  setupSpeechRecognition();
  populateVoiceList();
  
  if (typeof speechSynthesis !== 'undefined' && speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = populateVoiceList;
  }

  // Event Listeners: Personalization
  elements.aiNameSelect.addEventListener("change", updateCompanionIdentity);
  elements.aiCustomNameInput.addEventListener("input", updateCompanionIdentity);
  
  document.querySelectorAll('input[name="voice-gender"]').forEach(radio => {
    radio.addEventListener("change", (e) => {
      state.voiceGender = e.target.value;
      addSystemLog(`Voice gender profile switched to: ${state.voiceGender}.`);
    });
  });

  elements.voiceAccentSelect.addEventListener("change", (e) => {
    state.accentCode = e.target.value;
    if (recognition) {
      recognition.lang = state.accentCode;
    }
    addSystemLog(`Language Accent adjusted to: ${state.accentCode}.`);
  });

  elements.pitchSlider.addEventListener("input", (e) => {
    state.pitch = parseFloat(e.target.value);
    elements.pitchVal.innerText = state.pitch.toFixed(1);
  });

  elements.speedSlider.addEventListener("input", (e) => {
    state.speakingSpeed = parseFloat(e.target.value);
    elements.speedVal.innerText = `${state.speakingSpeed.toFixed(1)}x`;
  });

  elements.testVoiceBtn.addEventListener("click", () => {
    speakText(formatResponseByPersonality(`Hello, I am ${state.aiName}. Voice configuration check successful.`));
  });

  elements.personalitySelect.addEventListener("change", (e) => {
    state.personality = e.target.value;
    if (state.personality === "custom") {
      elements.customPersonalityRow.classList.remove("hidden");
    } else {
      elements.customPersonalityRow.classList.add("hidden");
    }
    addSystemLog(`AI personality updated to: ${state.personality}.`);
  });

  elements.customPersonalityInput.addEventListener("input", (e) => {
    state.customPersonalityText = e.target.value;
  });

  elements.responseLengthSelect.addEventListener("change", (e) => {
    state.responseLength = e.target.value;
  });

  // Privacy Mode Buttons
  elements.privacyOffline.addEventListener("click", () => updatePrivacyMode("offline"));
  elements.privacyOnline.addEventListener("click", () => updatePrivacyMode("online"));
  elements.privacyHybrid.addEventListener("click", () => updatePrivacyMode("hybrid"));

  // Chat Console Interaction
  elements.sendChatBtn.addEventListener("click", submitChatInput);
  elements.chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") submitChatInput();
  });
  
  elements.voiceRecBtn.addEventListener("click", () => {
    if (state.isListening) {
      stopListening();
    } else {
      startListening();
    }
  });

  elements.clearConsoleBtn.addEventListener("click", () => {
    elements.consoleLog.innerHTML = "";
    addSystemLog("Console cleared.");
  });

  elements.cancelSosBtn.addEventListener("click", () => {
    if (state.sosActive) {
      cancelSOS();
    }
  });

  // Modal Custom Command triggers
  elements.addCommandBtn.addEventListener("click", () => {
    elements.customCommandModal.classList.remove("hidden");
  });
  
  const closeModal = () => {
    elements.customCommandModal.classList.add("hidden");
    elements.customCommandForm.reset();
    elements.customSayPhraseGroup.classList.add("hidden");
  };
  
  elements.modalCloseBtn.addEventListener("click", closeModal);
  elements.modalCancelBtn.addEventListener("click", closeModal);
  
  elements.actionSayPhraseCheck.addEventListener("change", (e) => {
    if (e.target.checked) {
      elements.customSayPhraseGroup.classList.remove("hidden");
    } else {
      elements.customSayPhraseGroup.classList.add("hidden");
    }
  });

  elements.customCommandForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const phrase = elements.customCommandPhrase.value.trim();
    
    // Gather checked actions
    const selectedActions = [];
    const checkboxes = elements.customCommandForm.querySelectorAll('input[name="actions"]:checked');
    checkboxes.forEach(c => selectedActions.push(c.value));
    
    let speechRes = "Command action completed.";
    if (selectedActions.includes("say_phrase")) {
      speechRes = elements.customResponseSpeech.value.trim() || speechRes;
    }

    if (phrase && selectedActions.length > 0) {
      // Add command
      state.customCommands.push({
        phrase: phrase,
        actions: selectedActions,
        speechResponse: speechRes,
        isSystem: false
      });
      
      renderCommandList();
      closeModal();
      addSystemLog(`Custom trigger created: "Hey ${state.aiName}, ${phrase}"`);
    }
  });

  // Start visualizer animation
  drawVisualizer();
  
  // Set initial online mode chimes
  updatePrivacyMode("online");
  
  // Render command triggers
  renderCommandList();
}

function submitChatInput() {
  const text = elements.chatInput.value.trim();
  if (text.length > 0) {
    addConsoleMessage("Rider", text, "rider");
    elements.chatInput.value = "";
    processSpeechInput(text);
  }
}

// Bootstrap execution
window.onload = init;
