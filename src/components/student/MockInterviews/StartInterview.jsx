import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, LinearProgress, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress, Alert, Chip
} from '@mui/material';
import {
  Mic, VolumeUp, Stop,
  Videocam, VideocamOff, Cameraswitch, Warning,
  MicOff, Refresh, Timer, Settings,
  Lightbulb, StopCircle, Headset, CheckCircle
} from '@mui/icons-material';

import {
  createInterviewSession,
  testAPIConnection,
  createInterviewWebSocket,
  sendWebSocketMessage,
  closeWebSocket,
  getWebSocketState,
  processAudioForWebSocket
} from '../../../services/API/index2';

// ============================================================================
// CONFIGURATION - UPDATED TIMING
// ============================================================================
const AUDIO_CONFIG = {
  SILENCE_THRESHOLD: 0.08,
  VOICE_DETECTION_SENSITIVITY: 0.6,
  SILENCE_DURATION: 3000,
  MAX_RECORDING_TIME: 600000,
  MIN_SPEECH_TIME: 300,
  AI_PAUSE_DELAY: 2000,
  NO_VOICE_TIMEOUT: 10000,
  KEEPALIVE_INTERVAL: 25000,
  AUDIO_LEVEL_UPDATE_INTERVAL: 80,
  PLAYBACK_VOLUME: 0.9,
  AI_SPEECH_RATE: 1.0,
};

const WEBSOCKET_CONFIG = {
  RECONNECT_ATTEMPTS: 3,
  RECONNECT_DELAY: 2000,
  CONNECTION_TIMEOUT: 15000,
  PING_INTERVAL: 30000
};

// ============================================================================
// ROUND CONFIGURATION - UPDATED TIMING
// Communication: 10 min, Technical: 25 min, HR: 10 min
// ============================================================================
const ROUND_CONFIG = {
  introduction: { duration: 60, label: 'Introduction', icon: '👋', description: 'Welcome and interview overview' },
  communication: { duration: 600, label: 'Communication', icon: '🗣️', description: 'Clarity, articulation, and confidence' },
  technical: { duration: 1500, label: 'Technical', icon: '💻', description: 'Problem-solving and conceptual understanding' },
  hr: { duration: 600, label: 'HR/Behavioral', icon: '🤝', description: 'Leadership, ethics, and professionalism' }
};

const MAIN_ROUNDS = ['communication', 'technical', 'hr'];

// ============================================================================
// SILENCE DETECTION CONFIGURATION
// ============================================================================
const SILENCE_CONFIG = {
  SILENCE_DURATION_MS: 3000,
  SILENCE_THRESHOLD_ABSOLUTE: 0.05,
  MIN_SPEECH_DURATION_MS: 2500,
  SMOOTHING_WINDOW: 50,
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
const StartInterview = () => {
  const { sessionId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const urlParams = new URLSearchParams(window.location.search);
  const initialTestId = location.state?.testId || urlParams.get('testId');
  const initialStudentName = location.state?.studentName || urlParams.get('studentName') || 'Candidate';

  // Core states
  const [testId, setTestId] = useState(initialTestId);
  const [studentName, setStudentName] = useState(initialStudentName);
  const [currentSessionId, setCurrentSessionId] = useState(sessionId);

  // Connection states
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const [isConnecting, setIsConnecting] = useState(true);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const [systemReady, setSystemReady] = useState(false);

  // Interview states
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [currentMessage, setCurrentMessage] = useState('');
  const [currentStage, setCurrentStage] = useState('introduction');
  const [questionNumber, setQuestionNumber] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(ROUND_CONFIG.introduction.duration);
  const [currentDifficulty, setCurrentDifficulty] = useState('medium');
  const [introductionCompleted, setIntroductionCompleted] = useState(false);

  // Audio states
  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [silenceTimer, setSilenceTimer] = useState(0);
  const [noVoiceTimer, setNoVoiceTimer] = useState(0);
  const [showHeadphoneWarning, setShowHeadphoneWarning] = useState(false);
  const [audioInitialized, setAudioInitialized] = useState(false);
  const [aiSpeechProgress, setAiSpeechProgress] = useState(0);
  const [waitingForVoice, setWaitingForVoice] = useState(false);

  // =========================================================================
  // NEW: Microphone device states (for Bluetooth/headphone support)
  // =========================================================================
  const [availableMicrophones, setAvailableMicrophones] = useState([]);
  const [selectedMicrophone, setSelectedMicrophone] = useState('');

  // Camera states
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [videoStream, setVideoStream] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [availableCameras, setAvailableCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState('');
  const [cameraPermissionDenied, setCameraPermissionDenied] = useState(false);
  const [cameraInitializing, setCameraInitializing] = useState(false);

  // UI states
  const [isEndingInterview, setIsEndingInterview] = useState(false);
  const [showEndConfirmation, setShowEndConfirmation] = useState(false);
  const [showRoundTransition, setShowRoundTransition] = useState(false);
  const [transitionMessage, setTransitionMessage] = useState('');

  // Refs
  const wsRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const silenceTimeoutRef = useRef(null);
  const noVoiceTimeoutRef = useRef(null);
  const audioChunksRef = useRef([]);
  const animationFrameRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const pingIntervalRef = useRef(null);
  const videoRef = useRef(null);
  const videoStreamRef = useRef(null);
  const audioQueueRef = useRef([]);
  const currentAudioRef = useRef(null);
  const gainNodeRef = useRef(null);
  const isPlayingAudioRef = useRef(false);
  const didInitRef = useRef(false);
  const awaitingNextQuestionRef = useRef(false);
  const awaitingServerAnswerRef = useRef(false);

  // NEW: Ref for the media stream audio source node (needed for reconnection)
  const audioSourceNodeRef = useRef(null);
  // NEW: Ref to track selected microphone for use inside callbacks
  const selectedMicrophoneRef = useRef('');

  // =========================================================================
  // FIX: Local question counter per round (source of truth for display)
  // =========================================================================
  const localQuestionCountRef = useRef({
    communication: 0,
    technical: 0,
    hr: 0
  });

  const roundQuestionCountRef = useRef({
    communication: 0,
    technical: 0,
    hr: 0
  });

  const lastQuestionTextRef = useRef('');

  const lastBackendQuestionNumberRef = useRef({
    communication: 0,
    technical: 0,
    hr: 0
  });

  // State sync refs
  const interviewStartedRef = useRef(false);
  const isConnectedRef = useRef(false);
  const waitingForVoiceRef = useRef(false);
  const isRecordingRef = useRef(false);
  const isAIPlayingRef = useRef(false);
  const currentStageRef = useRef('introduction');

  useEffect(() => {
    interviewStartedRef.current = interviewStarted;
    isConnectedRef.current = isConnected;
    waitingForVoiceRef.current = waitingForVoice;
    isRecordingRef.current = isRecording;
    isAIPlayingRef.current = isAIPlaying;
    currentStageRef.current = currentStage;
  }, [interviewStarted, isConnected, waitingForVoice, isRecording, isAIPlaying, currentStage]);

  // Keep selectedMicrophoneRef in sync
  useEffect(() => {
    selectedMicrophoneRef.current = selectedMicrophone;
  }, [selectedMicrophone]);

  // Timer countdown effect
  useEffect(() => {
    if (!interviewStarted || !isConnected) return;

    const timerInterval = setInterval(() => {
      setTimeRemaining(prev => prev <= 0 ? (clearInterval(timerInterval), 0) : prev - 1);
    }, 1000);
    return () => clearInterval(timerInterval);
  }, [interviewStarted, isConnected, currentStage]);

  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;
    if (!window.location.search.includes('skip_headphone_check')) {
      setShowHeadphoneWarning(true);
      return;
    }
    initializeCompleteSystem();
    return cleanup;
  }, []);

  // =========================================================================
  // NEW: Listen for audio device changes (plug in/out headphones, Bluetooth
  // connect/disconnect). Re-enumerate microphones and optionally reconnect.
  // =========================================================================
  useEffect(() => {
    if (!navigator.mediaDevices?.addEventListener) return;

    const handleDeviceChange = async () => {
      console.log('[Audio Devices] Device change detected, re-enumerating microphones...');
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const mics = devices.filter(d => d.kind === 'audioinput');
        setAvailableMicrophones(mics);
        console.log('[Audio Devices] Found', mics.length, 'microphone(s):', mics.map(m => m.label || m.deviceId).join(', '));

        // If the currently selected mic is gone, switch to default
        const currentMicId = selectedMicrophoneRef.current;
        if (currentMicId && !mics.find(m => m.deviceId === currentMicId)) {
          console.log('[Audio Devices] Current microphone disconnected, switching to default...');
          const newMicId = mics.length > 0 ? mics[0].deviceId : '';
          setSelectedMicrophone(newMicId);
          // Only reinitialize audio if we're not in the middle of recording
          if (!isRecordingRef.current && !isAIPlayingRef.current) {
            await setupEnhancedAudioSystem(newMicId);
          }
        }

        // Also refresh camera list
        const videoDevices = devices.filter(d => d.kind === 'videoinput');
        setAvailableCameras(videoDevices);
      } catch (err) {
        console.warn('[Audio Devices] Error handling device change:', err);
      }
    };

    navigator.mediaDevices.addEventListener('devicechange', handleDeviceChange);
    return () => {
      navigator.mediaDevices.removeEventListener('devicechange', handleDeviceChange);
    };
  }, []);

  // Helper functions
  const waitForAudioReady = async (retries = 15, delay = 120) => {
    for (let i = 0; i < retries; i++) {
      const ctx = audioContextRef.current;
      const ready = analyserRef.current && streamRef.current?.active && ctx &&
        (ctx.state === 'running' || (await ctx.resume(), ctx.state === 'running'));
      if (ready) return true;
      await new Promise(r => setTimeout(r, delay));
    }
    return false;
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentRoundIndex = () => {
    const index = MAIN_ROUNDS.indexOf(currentStage);
    return index >= 0 ? index : -1;
  };

  // =========================================================================
  // NEW: Enumerate microphone devices (similar to getCameraDevices)
  // =========================================================================
  const getMicrophoneDevices = async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) {
        console.warn('[Audio Devices] enumerateDevices not supported');
        return [];
      }

      let devices = await navigator.mediaDevices.enumerateDevices();
      let audioDevices = devices.filter(d => d.kind === 'audioinput');

      // If labels are empty, we need to request permission first
      if (audioDevices.length > 0 && !audioDevices[0].label) {
        // We'll get labels after getUserMedia is called in setupEnhancedAudioSystem
        // For now, just return what we have
        console.log('[Audio Devices] Microphone labels not available yet (permission needed)');
      }

      setAvailableMicrophones(audioDevices);
      console.log('[Audio Devices] Found', audioDevices.length, 'microphone(s)');

      // Auto-select: prefer Bluetooth/external over built-in
      if (audioDevices.length > 0 && !selectedMicrophoneRef.current) {
        const preferred = selectPreferredMicrophone(audioDevices);
        setSelectedMicrophone(preferred.deviceId);
        console.log('[Audio Devices] Auto-selected microphone:', preferred.label || preferred.deviceId);
      }

      return audioDevices;
    } catch (error) {
      console.warn('[Audio Devices] Error enumerating microphones:', error);
      return [];
    }
  };

  // =========================================================================
  // NEW: Prefer Bluetooth/external microphones over built-in
  // =========================================================================
  const selectPreferredMicrophone = (devices) => {
    if (!devices || devices.length === 0) return { deviceId: '', label: 'default' };

    // Priority order: Bluetooth > USB/External > Headset > Default/Built-in
    const priorityKeywords = [
      { keywords: ['bluetooth', 'bt ', 'airpod', 'buds', 'jbl', 'sony', 'bose', 'beats'], priority: 4 },
      { keywords: ['usb', 'external'], priority: 3 },
      { keywords: ['headset', 'headphone', 'earphone', 'earbuds', 'wired', 'hands-free', 'handsfree'], priority: 2 },
      { keywords: ['default', 'communications'], priority: 1 },
    ];

    let bestDevice = devices[0];
    let bestPriority = 0;

    for (const device of devices) {
      const label = (device.label || '').toLowerCase();
      for (const { keywords, priority } of priorityKeywords) {
        if (keywords.some(kw => label.includes(kw)) && priority > bestPriority) {
          bestDevice = device;
          bestPriority = priority;
        }
      }
    }

    return bestDevice;
  };

  // System initialization
  const initializeCompleteSystem = async () => {
    try {
      setIsConnecting(true);
      setConnectionError(null);
      await checkBackendConnection();
      await handleSessionCreation();
      await setupMediaSystems();
      await initializeWebSocketConnection();
      setSystemReady(true);
    } catch (error) {
      setConnectionError(`System initialization failed: ${error.message}`);
      setIsConnecting(false);
    }
  };

  const checkBackendConnection = async () => {
    const connectionTest = await testAPIConnection();
    if (connectionTest.status !== 'success') throw new Error(connectionTest.message || 'Backend connection failed');
  };

  const handleSessionCreation = async () => {
    if (currentSessionId && testId) return;
    if (currentSessionId && !testId) return;
    const sessionData = await createInterviewSession();
    if (!sessionData.sessionId || !sessionData.testId) throw new Error('Invalid session data received from backend');
    setCurrentSessionId(sessionData.sessionId);
    setTestId(sessionData.testId);
    setStudentName(sessionData.studentName || 'Candidate');
    window.history.replaceState({ testId: sessionData.testId, studentName: sessionData.studentName }, '', `/student/mock-interviews/session/${sessionData.sessionId}`);
  };

  const setupMediaSystems = async () => {
    try { await getCameraDevices(); } catch (e) { setCameraError('Camera unavailable - continuing with audio only'); }
    // NEW: Enumerate microphones first, then set up audio with preferred device
    await getMicrophoneDevices();
    await setupEnhancedAudioSystem();
  };

  // =========================================================================
  // FIXED: Audio system setup with Bluetooth/headphone compatibility
  //
  // Key changes:
  // 1. Use 'ideal' constraints instead of exact values
  // 2. Accept any sample rate the device supports
  // 3. Don't force low latency (Bluetooth needs higher latency)
  // 4. Use specific deviceId when a microphone is selected
  // 5. Don't hardcode AudioContext sample rate
  // 6. Fallback chain: try preferred constraints → relaxed → bare minimum
  // =========================================================================
  const setupEnhancedAudioSystem = async (micDeviceId = null) => {
    try {
      setAudioInitialized(false);

      // Clean up existing stream and context
      if (audioSourceNodeRef.current) {
        try { audioSourceNodeRef.current.disconnect(); } catch (_) {}
        audioSourceNodeRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        await audioContextRef.current.close();
        audioContextRef.current = null;
      }

      await new Promise(resolve => setTimeout(resolve, 150));

      // Determine which microphone to use
      const targetMicId = micDeviceId || selectedMicrophoneRef.current || '';

      // =====================================================================
      // FIXED: Relaxed audio constraints for Bluetooth/headphone compatibility
      //
      // - Use 'ideal' instead of exact for sampleRate
      // - Remove strict latency requirement (Bluetooth can't do 10ms)
      // - Use deviceId when available to target specific mic
      // - echoCancellation/noiseSuppression/autoGainControl as 'ideal'
      //   so they don't block devices that don't support them
      // =====================================================================
      const buildAudioConstraints = (deviceId) => {
        const constraints = {
          echoCancellation: { ideal: true },
          noiseSuppression: { ideal: true },
          autoGainControl: { ideal: true },
          channelCount: { ideal: 1 },
          sampleRate: { ideal: 44100 },  // 'ideal' not exact — Bluetooth uses 8k/16k
          // No latency constraint — Bluetooth devices need flexibility
        };

        if (deviceId) {
          constraints.deviceId = { exact: deviceId };
        }

        return constraints;
      };

      // Fallback-based stream acquisition
      let stream = null;
      const attempts = [
        // Attempt 1: Preferred mic with ideal constraints
        () => {
          console.log('[Audio Setup] Attempt 1: Preferred mic with ideal constraints, deviceId:', targetMicId || 'default');
          return navigator.mediaDevices.getUserMedia({
            audio: buildAudioConstraints(targetMicId),
            video: false
          });
        },
        // Attempt 2: Preferred mic with minimal constraints
        () => {
          console.log('[Audio Setup] Attempt 2: Preferred mic with minimal constraints');
          const minConstraints = targetMicId
            ? { deviceId: { exact: targetMicId } }
            : true;
          return navigator.mediaDevices.getUserMedia({
            audio: minConstraints,
            video: false
          });
        },
        // Attempt 3: Any mic with ideal constraints (no deviceId lock)
        () => {
          console.log('[Audio Setup] Attempt 3: Any mic with ideal constraints');
          return navigator.mediaDevices.getUserMedia({
            audio: buildAudioConstraints(null),
            video: false
          });
        },
        // Attempt 4: Absolute bare minimum — just give us any audio
        () => {
          console.log('[Audio Setup] Attempt 4: Bare minimum (audio: true)');
          return navigator.mediaDevices.getUserMedia({
            audio: true,
            video: false
          });
        },
      ];

      for (let i = 0; i < attempts.length; i++) {
        try {
          stream = await attempts[i]();
          if (stream && stream.getAudioTracks().length > 0) {
            const track = stream.getAudioTracks()[0];
            const settings = track.getSettings();
            console.log('[Audio Setup] Success on attempt', i + 1);
            console.log('[Audio Setup] Track label:', track.label);
            console.log('[Audio Setup] Track settings:', JSON.stringify({
              deviceId: settings.deviceId,
              sampleRate: settings.sampleRate,
              channelCount: settings.channelCount,
              echoCancellation: settings.echoCancellation,
              noiseSuppression: settings.noiseSuppression,
              autoGainControl: settings.autoGainControl,
            }));
            break;
          }
        } catch (err) {
          console.warn('[Audio Setup] Attempt', i + 1, 'failed:', err.name, err.message);
          stream = null;
          // If it's a permission error, don't retry with different constraints
          if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            throw new Error('Microphone permission denied. Please allow microphone access and try again.');
          }
        }
      }

      if (!stream || stream.getAudioTracks().length === 0) {
        throw new Error('Could not access any microphone. Please check your audio devices and permissions.');
      }

      streamRef.current = stream;

      // =====================================================================
      // FIXED: Create AudioContext WITHOUT hardcoded sample rate
      //
      // Let the browser pick the optimal sample rate for the connected device.
      // For Bluetooth at 16kHz, forcing 44100 caused resampling artifacts
      // and the analyser would read near-zero levels.
      // =====================================================================
      const streamSampleRate = stream.getAudioTracks()[0].getSettings().sampleRate;
      
      // Create AudioContext — let browser choose optimal rate, or match stream if known
      const contextOptions = { latencyHint: 'interactive' };
      // Only suggest sample rate if the stream reported one and it's reasonable
      if (streamSampleRate && streamSampleRate >= 8000 && streamSampleRate <= 96000) {
        contextOptions.sampleRate = streamSampleRate;
        console.log('[Audio Setup] AudioContext using stream sample rate:', streamSampleRate);
      } else {
        console.log('[Audio Setup] AudioContext using browser default sample rate');
      }

      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)(contextOptions);

      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      console.log('[Audio Setup] AudioContext created, actual sampleRate:', audioContextRef.current.sampleRate, 'state:', audioContextRef.current.state);

      // Create gain node for playback
      gainNodeRef.current = audioContextRef.current.createGain();
      gainNodeRef.current.gain.setValueAtTime(AUDIO_CONFIG.PLAYBACK_VOLUME, audioContextRef.current.currentTime);
      gainNodeRef.current.connect(audioContextRef.current.destination);

      // Create analyser with settings appropriate for variable sample rates
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 2048;
      analyserRef.current.smoothingTimeConstant = 0.1;
      analyserRef.current.minDecibels = -90;
      analyserRef.current.maxDecibels = -10;

      // Connect stream to analyser
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      audioSourceNodeRef.current = source;

      // Re-enumerate devices now that we have permission (labels become available)
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const mics = devices.filter(d => d.kind === 'audioinput');
        setAvailableMicrophones(mics);

        // Update selected mic to match what we actually got
        const activeTrack = stream.getAudioTracks()[0];
        const activeDeviceId = activeTrack.getSettings().deviceId;
        if (activeDeviceId) {
          setSelectedMicrophone(activeDeviceId);
          console.log('[Audio Setup] Active microphone deviceId:', activeDeviceId,
            'label:', mics.find(m => m.deviceId === activeDeviceId)?.label || 'unknown');
        }
      } catch (_) { /* enumeration after permission is best-effort */ }

      setAudioInitialized(true);
      console.log('[Audio Setup] Audio system fully initialized');

    } catch (error) {
      setAudioInitialized(false);
      console.error('[Audio Setup] Failed:', error);
      throw new Error(`Enhanced audio setup failed: ${error.message}`);
    }
  };

  const initializeWebSocketConnection = async () => {
    if (!currentSessionId) throw new Error('No session ID available for WebSocket connection');
    const websocket = createInterviewWebSocket(currentSessionId, { onOpen: handleWebSocketOpen, onMessage: handleWebSocketMessage, onError: handleWebSocketError, onClose: handleWebSocketClose });
    wsRef.current = websocket;
    if (pingIntervalRef.current) { clearInterval(pingIntervalRef.current); pingIntervalRef.current = null; }
    pingIntervalRef.current = setInterval(() => { try { if (getWebSocketState(currentSessionId) === 'open') sendWebSocketMessage(currentSessionId, { type: 'ping' }); } catch (_) {} }, WEBSOCKET_CONFIG.PING_INTERVAL);
  };

  const handleWebSocketOpen = () => {
    setIsConnected(true); setIsConnecting(false); setConnectionError(null); setReconnectAttempts(0); setInterviewStarted(true);
    try {
      const participantId = localStorage.getItem('participant_id') || sessionStorage.getItem('participant_id') || null;
      const token = localStorage.getItem('token') || sessionStorage.getItem('token') || null;
      if (currentSessionId) sendWebSocketMessage(currentSessionId, { type: 'init', session_id: currentSessionId, test_id: testId || null, participant_id: participantId, token });
    } catch (e) { console.warn('Init message failed:', e); }
  };

  const handleWebSocketClose = (event) => {
    setIsConnected(false);
    if (pingIntervalRef.current) { clearInterval(pingIntervalRef.current); pingIntervalRef.current = null; }
    if (event.code !== 1000 && event.code !== 1001 && reconnectAttempts < WEBSOCKET_CONFIG.RECONNECT_ATTEMPTS) {
      setReconnectAttempts(prev => prev + 1);
      reconnectTimeoutRef.current = setTimeout(() => { initializeWebSocketConnection().catch(error => setConnectionError(`Reconnection failed: ${error.message}`)); }, WEBSOCKET_CONFIG.RECONNECT_DELAY);
    } else { setConnectionError('Connection lost. Please refresh to reconnect.'); }
  };

  const handleWebSocketMessage = (data) => {
    try {
      switch (data.type) {
        case 'error': setConnectionError(data.text); break;
        case 'fatal_error': setConnectionError(`Fatal Error: ${data.text || data.message}`); setInterviewStarted(false); break;
        case 'ai_response': handleAIResponse(data); break;
        case 'audio_chunk': if (data.audio) playAudioChunk(data.audio); break;
        case 'audio_end': handleAudioStreamEnd(); break;
        case 'round_transition': handleRoundTransition(data); break;
        case 'silence_prompt': handleSilencePrompt(data); break;
        case 'status': handleStatusUpdate(data); break;
        case 'interview_complete': handleInterviewComplete(data); break;
        case 'init_ack': if (data.stage) setCurrentStage(data.stage); break;
        case 'pong': break;
        default: break;
      }
    } catch (error) { console.error('Error handling WebSocket message:', error); }
  };

  const handleWebSocketError = (error) => { setConnectionError(`Connection error: ${error.message}`); };

  // =========================================================================
  // FIXED: Question number tracking (unchanged from your version)
  // =========================================================================
  const handleAIResponse = (data) => {
    stopListening();
    setWaitingForVoice(false);
    waitingForVoiceRef.current = false;
    awaitingNextQuestionRef.current = false;
    awaitingServerAnswerRef.current = false;

    setCurrentMessage(data.text);
    const newStage = data.stage || 'introduction';
    const previousStage = currentStageRef.current;
    setCurrentStage(newStage);

    if (newStage === 'communication' && !introductionCompleted) {
      setIntroductionCompleted(true);
    }

    if (MAIN_ROUNDS.includes(newStage)) {
      const backendSaysRepeat = data.is_repeat === true ||
                                data.is_clarification === true ||
                                data.is_new_question === false;

      const currentText = (data.text || '').trim();
      const previousText = lastQuestionTextRef.current.trim();
      const textIsSame = currentText.length > 0 &&
                         previousText.length > 0 &&
                         (currentText === previousText ||
                          (currentText.length > 50 && previousText.length > 50 &&
                           currentText.substring(0, Math.floor(currentText.length * 0.8)) ===
                           previousText.substring(0, Math.floor(previousText.length * 0.8))));

      const isRepeat = backendSaysRepeat || textIsSame;

      if (previousStage !== newStage) {
        localQuestionCountRef.current[newStage] = 1;
        lastBackendQuestionNumberRef.current[newStage] = data.question_number || 1;
        lastQuestionTextRef.current = currentText;
        setQuestionNumber(1);
        console.log('[Question Tracking] Round transition to ' + newStage + ', starting at Q1');

      } else if (isRepeat) {
        console.log('[Question Tracking] Repeat detected (flags=' + backendSaysRepeat + ', textMatch=' + textIsSame + '), keeping Q' + localQuestionCountRef.current[newStage]);

      } else {
        const newLocalQ = (localQuestionCountRef.current[newStage] || 0) + 1;
        localQuestionCountRef.current[newStage] = newLocalQ;
        lastBackendQuestionNumberRef.current[newStage] = data.question_number || newLocalQ;
        lastQuestionTextRef.current = currentText;
        setQuestionNumber(newLocalQ);
        console.log('[Question Tracking] New question → local Q' + newLocalQ +
                    ' (backend sent Q' + (data.question_number || 'none') + ') in ' + newStage);
      }
    } else {
      lastQuestionTextRef.current = (data.text || '').trim();
    }

    setIsAIPlaying(true);
    isAIPlayingRef.current = true;
    setAiSpeechProgress(0);

    if (data.time_remaining_seconds !== undefined && data.time_remaining_seconds > 0) {
      setTimeRemaining(data.time_remaining_seconds);
    } else if (ROUND_CONFIG[newStage] && previousStage !== newStage) {
      setTimeRemaining(ROUND_CONFIG[newStage].duration);
    }

    if (data.difficulty) setCurrentDifficulty(data.difficulty);
  };

  const handleRoundTransition = (data) => {
    const toStage = data.to_stage || 'communication';
    const toConfig = ROUND_CONFIG[toStage] || ROUND_CONFIG.communication;
    setTransitionMessage(data.text || `Moving to ${toConfig.label} round...`);
    setShowRoundTransition(true);
    setCurrentStage(toStage);

    if (data.from_stage === 'introduction') setIntroductionCompleted(true);
    setTimeRemaining(toConfig.duration);

    localQuestionCountRef.current[toStage] = 0;
    lastBackendQuestionNumberRef.current[toStage] = 0;
    lastQuestionTextRef.current = '';
    setQuestionNumber(0);

    console.log('[Round Transition] Moving to ' + toStage + ', reset question tracking');

    setTimeout(() => setShowRoundTransition(false), 5000);
  };

  const handleSilencePrompt = (data) => { setCurrentMessage(data.text || "Take your time, there's no rush."); setIsAIPlaying(true); };

  const handleStatusUpdate = (data) => {
    if (data.stage) setCurrentStage(data.stage);
    if (data.time_remaining_seconds !== undefined) setTimeRemaining(data.time_remaining_seconds);
    // REMOVED: if (data.questions_asked !== undefined) setQuestionNumber(data.questions_asked);
    if (data.difficulty) setCurrentDifficulty(data.difficulty);
  };

  const handleAudioStreamEnd = () => { setTimeout(() => waitForAudioComplete(), 200); };

  const handleInterviewComplete = (data) => {
    setInterviewStarted(false); stopListening(); if (cameraEnabled) stopCamera();
    setTimeout(() => navigate(`/student/mock-interviews/results/${testId}`, { state: { evaluation: data } }), 1500);
  };

  const waitForAudioComplete = () => {
    if (audioQueueRef.current.length === 0 && !isPlayingAudioRef.current) {
      setIsAIPlaying(false); isAIPlayingRef.current = false; setAiSpeechProgress(100);
      setTimeout(() => startAutoVoiceDetection(), AUDIO_CONFIG.AI_PAUSE_DELAY);
    } else { setTimeout(waitForAudioComplete, 200); }
  };

  // Voice detection with timeout
  const startAutoVoiceDetection = async () => {
    try {
      if (isRecordingRef.current || isAIPlayingRef.current || isPlayingAudioRef.current || audioQueueRef.current.length > 0) {
        setTimeout(startAutoVoiceDetection, 500);
        return;
      }

      // =====================================================================
      // FIXED: Before starting voice detection, verify audio stream is alive.
      // Bluetooth devices can disconnect/reconnect, making the stream inactive.
      // If stream died, reinitialize audio with current preferred mic.
      // =====================================================================
      if (!streamRef.current?.active) {
        console.log('[Voice Detection] Audio stream inactive, reinitializing...');
        try {
          await setupEnhancedAudioSystem();
        } catch (err) {
          console.error('[Voice Detection] Audio reinit failed:', err);
          return;
        }
      }

      if (!(await waitForAudioReady())) {
        await setupEnhancedAudioSystem();
        if (!(await waitForAudioReady())) return;
      }

      if (noVoiceTimeoutRef.current) {
        clearTimeout(noVoiceTimeoutRef.current);
        noVoiceTimeoutRef.current = null;
      }

      await startEnhancedVoiceMonitoring();
      setWaitingForVoice(true);
      waitingForVoiceRef.current = true;
      setNoVoiceTimer(0);

      if (AUDIO_CONFIG.NO_VOICE_TIMEOUT) {
        noVoiceTimeoutRef.current = setTimeout(() => {
          if (waitingForVoiceRef.current && !isRecordingRef.current) {
            console.log('[Interview] No voice detected for timeout period - requesting next question');
            setWaitingForVoice(false);
            waitingForVoiceRef.current = false;
            clearVoiceMonitor();

            if (currentSessionId && getWebSocketState(currentSessionId) === 'open') {
              sendWebSocketMessage(currentSessionId, { type: 'audio_data', audio: '' });
            }
          }
        }, AUDIO_CONFIG.NO_VOICE_TIMEOUT);
      }
    } catch (error) {
      console.error('Auto voice detection failed:', error);
      setWaitingForVoice(false);
    }
  };

  const clearVoiceMonitor = () => {
    if (animationFrameRef.current) {
      clearInterval(animationFrameRef.current);
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  };

  const startEnhancedVoiceMonitoring = async () => {
    if (!(await waitForAudioReady())) return;
    setWaitingForVoice(true); waitingForVoiceRef.current = true;
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    let consecutiveDetections = 0;
    const DETECTION_THRESHOLD = 5, VOICE_THRESHOLD = 0.10;
    if (animationFrameRef.current) { clearInterval(animationFrameRef.current); cancelAnimationFrame(animationFrameRef.current); animationFrameRef.current = null; }
    const monitorVoice = () => {
      if (!waitingForVoiceRef.current) { clearVoiceMonitor(); return; }
      if (isRecordingRef.current || isAIPlayingRef.current) return;
      if (!analyserRef.current) { clearVoiceMonitor(); return; }
      try {
        analyserRef.current.getByteFrequencyData(dataArray);
        const avgVolume = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
        const maxVolume = Math.max(...dataArray);
        const combinedLevel = Math.max(avgVolume / 255, (maxVolume / 255) * 0.6);
        setAudioLevel(combinedLevel);
        if (combinedLevel > VOICE_THRESHOLD) {
          consecutiveDetections++;
          if (consecutiveDetections >= DETECTION_THRESHOLD) {
            if (noVoiceTimeoutRef.current) {
              clearTimeout(noVoiceTimeoutRef.current);
              noVoiceTimeoutRef.current = null;
            }
            setWaitingForVoice(false); waitingForVoiceRef.current = false;
            clearVoiceMonitor();
            setTimeout(startEnhancedRecording, 50);
            return;
          }
        } else { consecutiveDetections = Math.max(0, consecutiveDetections - 2); }
      } catch (error) { console.error('Voice monitoring error:', error); setWaitingForVoice(false); waitingForVoiceRef.current = false; clearVoiceMonitor(); }
    };
    animationFrameRef.current = setInterval(monitorVoice, 50);
  };

  // =========================================================================
  // FIXED: Recording — check stream is active before starting, and use a
  // mime type that works across sample rates
  // =========================================================================
  const startEnhancedRecording = async () => {
    try {
      if (isRecordingRef.current) return;

      // Verify stream is still active (Bluetooth may have disconnected)
      if (!streamRef.current?.active) {
        console.log('[Recording] Stream inactive, reinitializing audio...');
        await setupEnhancedAudioSystem();
        if (!streamRef.current?.active) {
          console.error('[Recording] Cannot record — no active audio stream');
          return;
        }
      }

      audioChunksRef.current = [];

      // Pick a supported mime type — don't assume codec support
      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mimeType = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/webm')) {
        mimeType = 'audio/webm';
      } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
        mimeType = 'audio/ogg;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4';
      }
      console.log('[Recording] Using mime type:', mimeType);

      const mediaRecorder = new MediaRecorder(streamRef.current, { mimeType, audioBitsPerSecond: 128000 });
      mediaRecorder.ondataavailable = (event) => { if (event.data?.size > 0) audioChunksRef.current.push(event.data); };
      mediaRecorder.onstop = handleRecordingComplete;
      mediaRecorder.onerror = (e) => {
        console.error('[Recording] MediaRecorder error:', e);
        setIsRecording(false); setIsListening(false);
      };
      mediaRecorder.start(200);
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true); isRecordingRef.current = true; setIsListening(true); setWaitingForVoice(false); waitingForVoiceRef.current = false;
      setTimeout(startEnhancedSilenceDetection, 100);
      setTimeout(() => { if (mediaRecorderRef.current?.state === 'recording') stopRecording(); }, AUDIO_CONFIG.MAX_RECORDING_TIME);
    } catch (error) { console.error('Enhanced recording failed:', error); setIsRecording(false); setIsListening(false); }
  };

  // Silence detection (unchanged logic)
  const startEnhancedSilenceDetection = () => {
    if (!analyserRef.current) return;
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    let speechDetected = false;
    let speechStartTime = null;
    let silenceStartTime = null;
    let recentLevels = [];

    const { SILENCE_DURATION_MS, SILENCE_THRESHOLD_ABSOLUTE, MIN_SPEECH_DURATION_MS, SMOOTHING_WINDOW } = SILENCE_CONFIG;

    const detectSilenceAndSpeech = () => {
      if (!isRecordingRef.current || mediaRecorderRef.current?.state !== 'recording') return;

      try {
        analyserRef.current.getByteFrequencyData(dataArray);
        const avgVolume = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
        const maxVolume = Math.max(...dataArray);
        const currentLevel = Math.max(avgVolume / 255, (maxVolume / 255) * 0.7);
        setAudioLevel(currentLevel);

        recentLevels.push(currentLevel);
        if (recentLevels.length > SMOOTHING_WINDOW) recentLevels.shift();

        const smoothedLevel = recentLevels.reduce((a, b) => a + b, 0) / recentLevels.length;

        if (!speechDetected && currentLevel > SILENCE_THRESHOLD_ABSOLUTE * 2) {
          speechDetected = true;
          speechStartTime = Date.now();
          silenceStartTime = null;
          console.log('[Silence Detection] Speech started');
        }

        if (speechDetected && Date.now() - speechStartTime > 120000) {
          console.log('[Silence Detection] Max recording time reached');
          stopRecording();
          return;
        }

        if (speechDetected && (Date.now() - speechStartTime) >= MIN_SPEECH_DURATION_MS) {
          const isSilent = smoothedLevel < SILENCE_THRESHOLD_ABSOLUTE &&
                 currentLevel < SILENCE_THRESHOLD_ABSOLUTE * 2 &&
                 recentLevels.every(level => level < SILENCE_THRESHOLD_ABSOLUTE * 1.5);
          if (isSilent) {
            if (!silenceStartTime) {
              silenceStartTime = Date.now();
              console.log('[Silence Detection] Potential silence started, smoothed:', smoothedLevel.toFixed(4), 'current:', currentLevel.toFixed(4));
            }

            const silenceElapsed = Date.now() - silenceStartTime;
            setSilenceTimer(silenceElapsed);

            if (silenceElapsed >= SILENCE_DURATION_MS) {
              console.log('[Silence Detection] ' + (SILENCE_DURATION_MS/1000) + ' seconds of continuous silence confirmed, stopping recording');
              stopRecording();
              return;
            }
          } else {
            if (silenceStartTime) {
              console.log('[Silence Detection] Voice activity detected, resetting silence timer. Level:', currentLevel.toFixed(4));
            }
            silenceStartTime = null;
            setSilenceTimer(0);
          }
        }

        animationFrameRef.current = requestAnimationFrame(detectSilenceAndSpeech);
      } catch (error) {
        console.error('Silence detection error:', error);
      }
    };

    if (animationFrameRef.current) {
      clearInterval(animationFrameRef.current);
      cancelAnimationFrame(animationFrameRef.current);
    }
    animationFrameRef.current = requestAnimationFrame(detectSilenceAndSpeech);
  };

  const stopRecording = () => {
    try {
      if (animationFrameRef.current) { clearInterval(animationFrameRef.current); cancelAnimationFrame(animationFrameRef.current); animationFrameRef.current = null; }
      if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop();
      setIsRecording(false); isRecordingRef.current = false; setIsListening(false); setWaitingForVoice(false); waitingForVoiceRef.current = false; setSilenceTimer(0); setAudioLevel(0); setNoVoiceTimer(0);
    } catch (error) { console.error('Error stopping recording:', error); setIsRecording(false); isRecordingRef.current = false; setIsListening(false); }
  };

  const stopListening = () => {
    setWaitingForVoice(false); waitingForVoiceRef.current = false; setNoVoiceTimer(0); setAudioLevel(0);
    if (noVoiceTimeoutRef.current) { clearTimeout(noVoiceTimeoutRef.current); noVoiceTimeoutRef.current = null; }
    if (animationFrameRef.current) { clearInterval(animationFrameRef.current); cancelAnimationFrame(animationFrameRef.current); animationFrameRef.current = null; }
    stopRecording();
  };

  const handleRecordingComplete = async () => {
    try {
      if (audioChunksRef.current.length === 0) return;
      const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorderRef.current?.mimeType || 'audio/webm' });
      if (audioBlob.size < 100) return;
      const audioMessage = await processAudioForWebSocket(audioBlob);
      if (currentSessionId && getWebSocketState(currentSessionId) === 'open') {
        sendWebSocketMessage(currentSessionId, audioMessage);
        awaitingServerAnswerRef.current = true;
        setTimeout(() => { if (awaitingServerAnswerRef.current && getWebSocketState(currentSessionId) === 'open') sendWebSocketMessage(currentSessionId, { type: 'next_question' }); }, 8000);
      } else { setConnectionError('Connection lost. Please refresh.'); }
    } catch (error) { console.error('Audio processing failed:', error); setConnectionError(`Audio processing failed: ${error.message}`); }
  };

  const playAudioChunk = async (hexAudio) => {
    try {
      if (!hexAudio || !audioContextRef.current || !gainNodeRef.current) return;
      const audioData = new Uint8Array(hexAudio.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16)) || []);
      if (audioData.length === 0) return;
      const audioBuffer = await audioContextRef.current.decodeAudioData(audioData.buffer.slice());
      audioQueueRef.current.push(audioBuffer);
      if (!isPlayingAudioRef.current) playNextInQueue();
    } catch (error) { console.error('Audio chunk play error:', error); }
  };

  const playNextInQueue = () => {
    if (audioQueueRef.current.length === 0 || !audioContextRef.current || !gainNodeRef.current) { isPlayingAudioRef.current = false; return; }
    const buffer = audioQueueRef.current.shift();
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = AUDIO_CONFIG.AI_SPEECH_RATE;
    source.connect(gainNodeRef.current);
    currentAudioRef.current = source;
    isPlayingAudioRef.current = true;
    source.onended = () => { currentAudioRef.current = null; isPlayingAudioRef.current = false; setAiSpeechProgress(prev => Math.min(prev + 15, 95)); if (audioQueueRef.current.length > 0) playNextInQueue(); else setAiSpeechProgress(100); };
    source.start();
  };

  // Camera functions (unchanged)
  const getCameraDevices = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Media devices not supported');
      let devices = await navigator.mediaDevices.enumerateDevices();
      let videoDevices = devices.filter(device => device.kind === 'videoinput');
      if (videoDevices.length > 0 && !videoDevices[0].label) {
        const tempStream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false });
        tempStream.getTracks().forEach(track => track.stop());
        await new Promise(resolve => setTimeout(resolve, 100));
        devices = await navigator.mediaDevices.enumerateDevices();
        videoDevices = devices.filter(device => device.kind === 'videoinput');
      }
      setAvailableCameras(videoDevices);
      if (videoDevices.length > 0 && !selectedCamera) setSelectedCamera(videoDevices[0].deviceId);
      return videoDevices;
    } catch (error) { setCameraError(`Camera access failed: ${error.message}`); setCameraPermissionDenied(true); return []; }
  };

  const startCamera = async (deviceId = null) => {
    setCameraInitializing(true); setCameraError(null);
    try {
      if (videoStreamRef.current) { videoStreamRef.current.getTracks().forEach(track => track.stop()); videoStreamRef.current = null; setVideoStream(null); await new Promise(resolve => setTimeout(resolve, 200)); }
      const constraints = { video: { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 }, ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'user' }) }, audio: false };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (!stream.getVideoTracks()[0]) throw new Error('No video track obtained');
      videoStreamRef.current = stream; setVideoStream(stream); setCameraEnabled(true); setCameraPermissionDenied(false);
    } catch (error) { setCameraError(error.message); setCameraEnabled(false); if (error.name === 'NotAllowedError') setCameraPermissionDenied(true); }
    finally { setCameraInitializing(false); }
  };

  const stopCamera = () => {
    try {
      if (videoStreamRef.current) { videoStreamRef.current.getTracks().forEach(track => track.stop()); videoStreamRef.current = null; }
      if (videoRef.current) { videoRef.current.srcObject = null; videoRef.current.pause(); videoRef.current.load(); }
      setVideoStream(null); setCameraEnabled(false); setCameraInitializing(false); setCameraError(null);
    } catch (error) { console.error('Camera stop error:', error); }
  };

  const switchCamera = async () => {
    if (availableCameras.length <= 1) return;
    const currentIndex = availableCameras.findIndex(camera => camera.deviceId === selectedCamera);
    const nextIndex = (currentIndex + 1) % availableCameras.length;
    setSelectedCamera(availableCameras[nextIndex].deviceId);
    await startCamera(availableCameras[nextIndex].deviceId);
  };

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement || !videoStream) return;
    const setupVideo = async () => {
      try {
        if (videoElement.srcObject) { videoElement.srcObject = null; videoElement.pause(); videoElement.load(); await new Promise(resolve => setTimeout(resolve, 100)); }
        videoElement.srcObject = videoStream; videoElement.muted = true; videoElement.playsInline = true; videoElement.autoplay = true;
        await new Promise(resolve => { if (videoElement.readyState >= 1) resolve(); else videoElement.addEventListener('loadedmetadata', resolve, { once: true }); });
        await videoElement.play();
      } catch (error) { console.error('Video setup error:', error); }
    };
    setupVideo();
  }, [videoStream]);

  useEffect(() => {
    if (interviewStarted && !cameraEnabled && !cameraInitializing) {
      if (availableCameras.length === 0) getCameraDevices().then(() => startCamera());
      else startCamera();
    }
  }, [interviewStarted, cameraEnabled, cameraInitializing]);

  const handleEndInterviewClick = () => setShowEndConfirmation(true);

  const confirmEndInterview = async () => {
    setShowEndConfirmation(false); setIsEndingInterview(true);
    try { await stopInterview(); } catch (error) { console.error('Error ending interview:', error); }
    finally { setIsEndingInterview(false); }
  };

  const stopInterview = async () => {
    try {
      setInterviewStarted(false); setIsConnecting(false); setIsConnected(false);
      stopListening(); if (cameraEnabled) stopCamera();
      if (currentSessionId && getWebSocketState(currentSessionId) === 'open') {
        sendWebSocketMessage(currentSessionId, { type: 'manual_stop', reason: 'user_initiated', timestamp: Date.now() });
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      cleanup(); closeWebSocket(currentSessionId);
      setTimeout(() => navigate('/student/mock-interviews', { state: { message: 'Interview ended by user', type: 'info' } }), 1000);
    } catch (error) { console.error('Stop interview error:', error); setTimeout(() => navigate('/student/mock-interviews'), 1000); }
  };

  const cleanup = useCallback(() => {
    stopListening(); stopCamera();
    [reconnectTimeoutRef, silenceTimeoutRef, noVoiceTimeoutRef, pingIntervalRef].forEach(ref => { if (ref.current) { clearInterval(ref.current); clearTimeout(ref.current); ref.current = null; } });
    if (animationFrameRef.current) { clearInterval(animationFrameRef.current); cancelAnimationFrame(animationFrameRef.current); animationFrameRef.current = null; }
    if (audioSourceNodeRef.current) { try { audioSourceNodeRef.current.disconnect(); } catch (_) {} audioSourceNodeRef.current = null; }
    if (streamRef.current) { streamRef.current.getTracks().forEach(track => track.stop()); streamRef.current = null; }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') { audioContextRef.current.close(); audioContextRef.current = null; }
    audioQueueRef.current = []; isPlayingAudioRef.current = false;
  }, []);

  const handleHeadphoneConfirm = () => { setShowHeadphoneWarning(false); initializeCompleteSystem(); };
  const handleHeadphoneSkip = () => { setShowHeadphoneWarning(false); const newUrl = new URL(window.location); newUrl.searchParams.set('skip_headphone_check', 'true'); window.history.replaceState({}, '', newUrl); initializeCompleteSystem(); };

  const currentRoundIndex = getCurrentRoundIndex();
  const stageConfig = ROUND_CONFIG[currentStage] || ROUND_CONFIG.introduction;
  const isIntroductionPhase = currentStage === 'introduction';

  const getSystemStatus = () => {
    if (isAIPlaying) return { text: 'AI SPEAKING', color: '#6366f1' };
    if (isRecording) return { text: 'RECORDING', color: '#ef4444' };
    if (waitingForVoice) return { text: 'LISTENING', color: '#22c55e' };
    return { text: 'STANDBY', color: '#64748b' };
  };
  const systemStatus = getSystemStatus();

  // ============================================================================
  // RENDER - Headphone Warning
  // ============================================================================
  if (showHeadphoneWarning) {
    return (
      <Box sx={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Dialog open={true} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '16px', p: 2 } }}>
          <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
            <Box sx={{ width: 72, height: 72, borderRadius: '16px', background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Headset sx={{ fontSize: 36, color: '#fff' }} />
            </Box>
            <Typography variant="h5" fontWeight={700}>Headphones Recommended</Typography>
          </DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 3, borderRadius: '10px' }}>
              <Typography variant="body2">For the best experience, use headphones to prevent audio feedback during your interview.</Typography>
            </Alert>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" fontWeight={600} color="success.main" gutterBottom>✓ Recommended</Typography>
              <Typography variant="body2" color="text.secondary">Wired headphones with microphone, earbuds, or over-ear headphones</Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={600} color="error.main" gutterBottom>✕ Not Recommended</Typography>
              <Typography variant="body2" color="text.secondary">Laptop speakers, external speakers without headphones</Typography>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2, flexDirection: 'column' }}>
            <Button variant="contained" fullWidth size="large" onClick={handleHeadphoneConfirm} sx={{ borderRadius: '10px', py: 1.5, background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', textTransform: 'none', fontWeight: 600 }}>I Have Headphones Ready</Button>
            <Button variant="text" fullWidth onClick={handleHeadphoneSkip} sx={{ textTransform: 'none', color: '#64748b' }}>Continue Without Headphones</Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  }

  // ============================================================================
  // RENDER - Connecting State
  // ============================================================================
  if (isConnecting) {
    return (
      <Box sx={{ minHeight: 'calc(100vh - 64px)', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ textAlign: 'center', p: 4 }}>
          <CircularProgress size={56} sx={{ mb: 3, color: '#6366f1' }} />
          <Typography variant="h5" fontWeight={600} gutterBottom>{reconnectAttempts > 0 ? `Reconnecting... (${reconnectAttempts}/${WEBSOCKET_CONFIG.RECONNECT_ATTEMPTS})` : 'Initializing Interview System'}</Typography>
          <Typography variant="body2" color="text.secondary">Setting up audio, camera, and AI connection...</Typography>
        </Box>
      </Box>
    );
  }

  // ============================================================================
  // RENDER - Connection Error
  // ============================================================================
  if (connectionError) {
    return (
      <Box sx={{ minHeight: 'calc(100vh - 64px)', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ textAlign: 'center', p: 4, maxWidth: 480 }}>
          <Box sx={{ width: 72, height: 72, borderRadius: '16px', background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <Warning sx={{ fontSize: 36, color: '#dc2626' }} />
          </Box>
          <Typography variant="h5" fontWeight={600} gutterBottom>Connection Error</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>{connectionError}</Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button variant="outlined" onClick={() => navigate('/student/mock-interviews')} sx={{ borderRadius: '10px', textTransform: 'none' }}>Back to Dashboard</Button>
            <Button variant="contained" onClick={() => window.location.reload()} startIcon={<Refresh />} sx={{ borderRadius: '10px', textTransform: 'none', background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' }}>Retry</Button>
          </Box>
        </Box>
      </Box>
    );
  }

  // ============================================================================
  // RENDER - Main Interview Interface
  // ============================================================================
  return (
    <Box sx={{ minHeight: 'calc(100vh - 64px)', background: '#f8fafc', p: 3, display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes recording-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); } 50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); } }
      `}</style>

      {/* Top Bar - Shows round durations */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff', borderRadius: '16px', p: '16px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {MAIN_ROUNDS.map((roundKey, index) => {
            const config = ROUND_CONFIG[roundKey];
            const isActive = currentStage === roundKey;
            const isCompleted = currentRoundIndex > index;
            return (
              <React.Fragment key={roundKey}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '12px', background: isActive ? '#6366f1' : isCompleted ? '#22c55e' : '#f1f5f9', color: isActive || isCompleted ? '#fff' : '#64748b', transition: 'all 0.3s ease' }}>
                  <Typography variant="caption" fontWeight={600}>{config.label}</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>{Math.floor(config.duration / 60)} min</Typography>
                </Box>
                {index < MAIN_ROUNDS.length - 1 && <Box sx={{ width: '40px', height: '2px', background: isCompleted ? '#22c55e' : '#e2e8f0' }} />}
              </React.Fragment>
            );
          })}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Chip icon={<Timer sx={{ fontSize: 16 }} />} label={`Time: ${formatTime(timeRemaining)}`} size="small" sx={{ background: '#dbeafe', color: '#1d4ed8', fontWeight: 600, '& .MuiChip-icon': { color: '#1d4ed8' } }} />
        </Box>
      </Box>

      {/* Main Content - 50/50 Split */}
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', flex: 1 }}>
        {/* Left Column */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Video Panel */}
          <Box sx={{ background: '#1e293b', borderRadius: '16px', overflow: 'hidden', position: 'relative', flex: 1, minHeight: '320px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
            <Box sx={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'rgba(0,0,0,0.6)', borderRadius: '8px', color: '#fff', fontSize: '12px', fontWeight: 600, backdropFilter: 'blur(10px)', zIndex: 10 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: systemStatus.color, animation: isRecording ? 'pulse 1s infinite' : 'none' }} />
              {systemStatus.text}
            </Box>
            {cameraEnabled && videoStream ? (
              <video ref={videoRef} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b' }}>
                {cameraInitializing ? <CircularProgress sx={{ color: '#fff' }} /> : <Videocam sx={{ fontSize: 72, opacity: 0.3, color: '#fff' }} />}
              </Box>
            )}
            <Box sx={{ position: 'absolute', bottom: '12px', left: '12px', background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', borderRadius: '10px', padding: '10px 14px', color: '#fff', zIndex: 10 }}>
              <Typography variant="caption" fontWeight={600} sx={{ opacity: 0.85, display: 'block', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{isIntroductionPhase ? 'Introduction Round' : `${stageConfig.label} Round`}</Typography>
              <Typography variant="subtitle2" fontWeight={700} sx={{ fontSize: '13px' }}>Q{questionNumber || 1}: Interactive Assessment</Typography>
            </Box>
          </Box>

          {/* Action Area */}
          <Box sx={{ background: '#fff', borderRadius: '16px', p: 3, textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <Box sx={{ width: '56px', height: '56px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', background: isAIPlaying ? 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)' : isRecording ? 'linear-gradient(135deg, #fef2f2 0%, #fecaca 100%)' : waitingForVoice ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' : 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', animation: isRecording ? 'recording-pulse 2s infinite' : 'none' }}>
              {isAIPlaying ? <VolumeUp sx={{ fontSize: 28, color: '#3b82f6' }} /> : isRecording ? <Mic sx={{ fontSize: 28, color: '#dc2626' }} /> : waitingForVoice ? <Mic sx={{ fontSize: 28, color: '#22c55e' }} /> : <MicOff sx={{ fontSize: 28, color: '#64748b' }} />}
            </Box>
            <Typography variant="h6" fontWeight={700} gutterBottom sx={{ fontSize: '18px' }}>{isAIPlaying ? 'AI Speaking...' : isRecording ? 'Recording Your Response' : waitingForVoice ? 'Listening for your response...' : 'Initializing...'}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{isAIPlaying ? 'Please listen to the question carefully' : isRecording ? 'Speak clearly, pause for 2-3 seconds when finished' : waitingForVoice ? 'Start speaking within 5 seconds or skip to next question' : 'Setting up interview system'}</Typography>
            {(isRecording || waitingForVoice) && (
              <Box sx={{ maxWidth: 280, mx: 'auto', mb: 2 }}>
                <LinearProgress variant="determinate" value={Math.min(audioLevel * 100, 100)} sx={{ height: 6, borderRadius: 3, backgroundColor: '#e2e8f0', '& .MuiLinearProgress-bar': { borderRadius: 3, background: audioLevel > AUDIO_CONFIG.SILENCE_THRESHOLD ? 'linear-gradient(90deg, #22c55e 0%, #16a34a 100%)' : 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%)' } }} />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>Microphone Level: {Math.round(audioLevel * 100)}%</Typography>
              </Box>
            )}
            {isRecording && silenceTimer > 0 && (
              <Box sx={{ maxWidth: 280, mx: 'auto', mb: 2 }}>
                <LinearProgress
                  variant="determinate"
                  value={(silenceTimer / SILENCE_CONFIG.SILENCE_DURATION_MS) * 100}
                  sx={{
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: '#fef3c7',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 2,
                      background: 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)'
                    }
                  }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  Silence detected: {(silenceTimer / 1000).toFixed(1)}s / {(SILENCE_CONFIG.SILENCE_DURATION_MS / 1000).toFixed(1)}s
                </Typography>
              </Box>
            )}
            <Button onClick={handleEndInterviewClick} disabled={isEndingInterview} startIcon={<StopCircle sx={{ fontSize: 18 }} />} sx={{ padding: '10px 20px', background: 'transparent', border: '2px solid #fca5a5', borderRadius: '10px', color: '#dc2626', fontWeight: 600, fontSize: '13px', textTransform: 'none', '&:hover': { background: '#fef2f2', borderColor: '#f87171' } }}>Terminate Session</Button>
          </Box>
        </Box>

        {/* Right Column */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Session Diagnostics */}
          <Box sx={{ background: '#fff', borderRadius: '16px', p: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', mb: 2, fontWeight: 700, fontSize: '15px', color: '#1e293b' }}>
              <Settings sx={{ fontSize: 18, color: '#6366f1' }} /> Session Diagnostics
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <Box sx={{ p: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', mb: '4px' }}>Audio Engine</Typography>
                <Typography sx={{ fontSize: '14px', fontWeight: 600, color: audioInitialized ? '#22c55e' : '#f59e0b' }}>{audioInitialized ? 'Ready' : 'Calibrating...'}</Typography>
              </Box>
              <Box sx={{ p: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', mb: '4px' }}>Network Socket</Typography>
                <Typography sx={{ fontSize: '14px', fontWeight: 600, color: isConnected ? '#22c55e' : '#f59e0b' }}>{isConnected ? 'Connected' : 'Connecting...'}</Typography>
              </Box>
              <Box sx={{ p: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', mb: '4px' }}>Microphone</Typography>
                <Typography sx={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>Level: {Math.round(audioLevel * 100)}%</Typography>
              </Box>
              <Box sx={{ p: '12px', background: '#f8fafc', borderRadius: '10px' }}>
                <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', mb: '4px' }}>Difficulty</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: currentDifficulty === 'hard' ? '#ef4444' : currentDifficulty === 'easy' ? '#22c55e' : '#f59e0b' }} />
                  <Typography sx={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{currentDifficulty.toUpperCase()}</Typography>
                </Box>
              </Box>
            </Box>
          </Box>

          {/* Conversation Tip */}
          <Box sx={{ background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)', borderRadius: '12px', p: 2, display: 'flex', gap: '12px', alignItems: 'flex-start', border: '1px solid #bfdbfe' }}>
            <Box sx={{ width: '36px', height: '36px', borderRadius: '10px', background: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
              <Lightbulb sx={{ fontSize: 20 }} />
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom sx={{ fontSize: '14px' }}>Conversation Tip</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5, fontSize: '13px' }}>Try to maintain consistent eye contact with the camera. It demonstrates confidence and engagement.</Typography>
            </Box>
          </Box>

          {/* Interview System Status */}
          <Box sx={{ background: '#fff', borderRadius: '16px', p: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', mb: 2, fontWeight: 700, fontSize: '15px', color: '#1e293b' }}>
              <Box component="span" sx={{ fontSize: '18px' }}>✨</Box> Interview System Status
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', mb: 2, flexWrap: 'wrap' }}>
              <Chip icon={<Timer sx={{ fontSize: 16 }} />} label={`Time: ${formatTime(timeRemaining)}`} size="small" sx={{ background: '#1e40af', color: '#fff', fontWeight: 600, '& .MuiChip-icon': { color: '#fff' } }} />
              <Chip label={`Phase: ${stageConfig.label}`} size="small" sx={{ background: '#16a34a', color: '#fff', fontWeight: 600 }} />
              <Chip icon={<CheckCircle sx={{ fontSize: 16 }} />} label={isConnected ? 'WebSocket: Connected' : 'WebSocket: Disconnected'} size="small" sx={{ background: '#f1f5f9', color: isConnected ? '#475569' : '#dc2626', fontWeight: 600, '& .MuiChip-icon': { color: isConnected ? '#16a34a' : '#dc2626' } }} />
            </Box>
            <Box sx={{ background: '#f0fdf4', borderRadius: '12px', p: '16px', border: '1px solid #bbf7d0' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', mb: '12px', fontWeight: 700, fontSize: '14px', color: '#166534' }}>
                <CheckCircle sx={{ fontSize: 20, color: '#16a34a' }} />
                Natural Conversation Flow:
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px', pl: '28px' }}>
                <Typography sx={{ fontSize: '13px', color: '#15803d' }}>
                  <Box component="span" sx={{ mr: 1 }}>🎯</Box>
                  <Box component="span" sx={{ fontWeight: 600 }}>Waiting:</Box> 5 seconds to start speaking, or auto-skip
                </Typography>
                <Typography sx={{ fontSize: '13px', color: '#15803d' }}>
                  <Box component="span" sx={{ mr: 1 }}>🗣️</Box>
                  <Box component="span" sx={{ fontWeight: 600 }}>Speaking:</Box> Talk as long as you need
                </Typography>
                <Typography sx={{ fontSize: '13px', color: '#15803d' }}>
                  <Box component="span" sx={{ mr: 1 }}>⏹️</Box>
                  <Box component="span" sx={{ fontWeight: 600 }}>Finished:</Box> 2 seconds of silence → Next question
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Round Transition Dialog */}
      <Dialog open={showRoundTransition} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '16px', p: 2 } }}>
        <DialogContent sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h2" gutterBottom>{stageConfig.icon}</Typography>
          <Typography variant="h5" fontWeight={700} gutterBottom>{transitionMessage}</Typography>
          <Typography variant="body1" color="text.secondary">{stageConfig.description}</Typography>
          <CircularProgress sx={{ mt: 3, color: '#6366f1' }} />
        </DialogContent>
      </Dialog>

      {/* End Interview Confirmation Dialog */}
      <Dialog open={showEndConfirmation} onClose={() => setShowEndConfirmation(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '16px', p: 2 } }}>
        <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
          <Box sx={{ width: 72, height: 72, borderRadius: '16px', background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <Warning sx={{ fontSize: 36, color: '#dc2626' }} />
          </Box>
          <Typography variant="h5" fontWeight={700}>End Interview?</Typography>
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ borderRadius: '10px' }}>
            <Typography variant="body2">This action cannot be undone. Your current progress will be saved and you'll be redirected to the results page.</Typography>
          </Alert>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button variant="outlined" onClick={() => setShowEndConfirmation(false)} sx={{ borderRadius: '10px', textTransform: 'none', flex: 1 }}>Continue Interview</Button>
          <Button variant="contained" color="error" onClick={confirmEndInterview} startIcon={<Stop />} sx={{ borderRadius: '10px', textTransform: 'none', flex: 1 }}>End Interview</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StartInterview;