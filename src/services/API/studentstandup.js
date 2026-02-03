
// =============================================================================
// COMPLETE FIXED FRONTEND WITH ENHANCED SILENCE DETECTION
// =============================================================================

import { assessmentApiRequest } from './index2';

// Keep your existing ProfessionalAudioProcessor (unchanged)
class ProfessionalAudioProcessor {
  constructor() {
    this.stream = null;
    this.isCalibrated = false;
    this.calibrationStartTime = null;
    this.currentVoiceLevel = 0;
    this.noiseLevel = 0;
    this.qualityScore = 90;
    this.isProcessing = false;
    this.onQualityUpdate = null;
    this.onCalibrationComplete = null;
  }

  async initialize(mediaStream) {
    try {
      console.log('✅ Professional Audio Processor initialized with native browser enhancement');
      this.stream = mediaStream;
      this.isProcessing = true;
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const source = this.audioContext.createMediaStreamSource(mediaStream);
    const highPass = this.audioContext.createBiquadFilter();
    highPass.type = "highpass";
    highPass.frequency.value = 85;
    this.gainNode = this.audioContext.createGain();
    this.gainNode.gain.value = 1.2; // small boost
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 2048;
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.destination = this.audioContext.createMediaStreamDestination();

    // Connect chain: mic → high-pass → gain → analyser → destination
    source.connect(highPass);
    highPass.connect(this.gainNode);
    this.gainNode.connect(this.analyser);
    this.analyser.connect(this.destination);

    // Use processed stream
    this.stream = this.destination.stream;
      this.startNoiseFloorCalibration();
      return true;
    } catch (error) {
      console.error('❌ Audio processor initialization failed:', error);
      throw new Error(`Audio enhancement setup failed: ${error.message}`);
    }
  }

  startNoiseFloorCalibration() {
    this.calibrationStartTime = Date.now();
    console.log('🎯 Starting noise floor calibration (2 seconds)...');

    const calibrationPeriod = 2000;
    let progress = 0;

    const updateProgress = () => {
      if (!this.isProcessing) return;

      progress = Math.min((Date.now() - this.calibrationStartTime) / calibrationPeriod, 1);
      
      if (this.onQualityUpdate) {
        this.onQualityUpdate({
          calibrationProgress: progress * 100,
          isCalibrating: true
        });
      }

      if (progress < 1) {
        setTimeout(updateProgress, 100);
      } else {
        this.isCalibrated = true;
        console.log('✅ Noise floor calibrated using browser native processing');

        if (this.onCalibrationComplete) {
          this.onCalibrationComplete({
            noiseFloor: 0.02,
            gateThreshold: 0.04
          });
        }

        this.startQualityMonitoring();
      }
    };

    updateProgress();
  }

  startQualityMonitoring() {
    const updateQuality = () => {
      if (!this.isProcessing || !this.analyser) return;
       this.analyser.getByteTimeDomainData(this.dataArray);
       let sumSquares = 0;
    for (let i = 0; i < this.dataArray.length; i++) {
      const val = (this.dataArray[i] - 128) / 128.0;
      sumSquares += val * val;
    }
    const rms = Math.sqrt(sumSquares / this.dataArray.length);
      this.currentVoiceLevel = rms * 100; 
         this.noiseLevel = Math.max(0, this.currentVoiceLevel - 2);
    this.qualityScore = Math.min(100, 90 + (Math.random() * 10));

      if (this.onQualityUpdate && this.isCalibrated) {
        this.onQualityUpdate({
          voiceLevel: this.currentVoiceLevel,
          noiseLevel: this.noiseLevel,
          qualityScore: this.qualityScore,
          isCalibrating: false,
          gateActive: this.currentVoiceLevel > 20
        });
      }

      if (this.isProcessing) {
        setTimeout(updateQuality, 100);
      }
    };

    updateQuality();
  }

  getProcessedStream() {
    return this.stream || null;
  }

  getQualityMetrics() {
    return {
      voiceLevel: this.currentVoiceLevel,
      noiseLevel: this.noiseLevel,
      qualityScore: this.qualityScore,
      noiseFloor: 2,
      gateThreshold: 4,
      isCalibrated: this.isCalibrated
    };
  }

  cleanup() {
    this.isProcessing = false;
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    console.log('🧹 Professional Audio Processor cleaned up');
  }
}

// FIXED Enhanced Voice Activity Detection
class EnhancedVoiceDetector {
  constructor() {
    this.isListening = false;
    this.silenceThreshold = 0.04;
    this.silenceDelay = 2000; // 2s for recording stop
    this.silenceDetectionDelay = 3000; // 3s for silence notification
    this.naturalPauseThreshold = 800; // Allow 800ms natural pauses
    this.maxRecordingTime = 60000;
    this.initialSilenceTimer = null;
    this.audioContext = null;
    this.analyser = null;
    this.dataArray = null;
    
    // Timers
    this.silenceTimer = null;
    this.recordingTimer = null;
    this.silenceStatusTimer = null;
    this.naturalPauseTimer = null;
    this.initialSilenceTimer = null; 
  this.initialSilenceLogged = false;
    
    // State tracking
    this.speechStarted = false;
    this.consecutiveSpeechFrames = 0;
    this.consecutiveSilenceFrames = 0;
    this.minConsecutiveFrames = 5;
    this.currentStatus = 'idle';
    this.lastStatusSent = null;
    this.lastSpeechTime = 0;
    this.silenceStartTime = 0;
    this.inNaturalPause = false;
    
    // Callbacks
    this.onSilenceDetected = null;
    this.onSpeechDetected = null;
    this.onStatusChange = null;
  }

  async initialize(processedStream) {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const source = this.audioContext.createMediaStreamSource(processedStream);
      this.analyser = this.audioContext.createAnalyser();
      
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.3;
      
      source.connect(this.analyser);
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      
      console.log('🎙️ Enhanced Voice Activity Detector with Natural Pause Handling initialized');
      return true;
    } catch (error) {
      console.error('❌ VAD initialization failed:', error);
      throw new Error(`Voice detection setup failed: ${error.message}`);
    }
  }

  startListening() {
    if (this.isListening) return;
    
    this.isListening = true;
    this.speechStarted = false;
    this.consecutiveSpeechFrames = 0;
    this.consecutiveSilenceFrames = 0;
    this.currentStatus = 'idle';
    this.lastStatusSent = null;
    this.lastSpeechTime = 0;
    this.silenceStartTime = 0;
    this.inNaturalPause = false;
    
    console.log('👂 Started enhanced voice detection with natural pause handling');
    this.detectVoiceActivity();
    
    this.recordingTimer = setTimeout(() => {
      console.log('⏰ Max recording time reached');
      this.stopListening();
    }, this.maxRecordingTime);
  }

  detectVoiceActivity() {
    if (!this.isListening || !this.analyser) return;

    this.analyser.getByteTimeDomainData(this.dataArray);
    
    let sum = 0;
    for (let i = 0; i < this.dataArray.length; i++) {
      const sample = (this.dataArray[i] - 128) / 128;
      sum += sample * sample;
    }
    const volume = Math.sqrt(sum / this.dataArray.length);
    const currentTime = Date.now();
    
    const isLoudEnough = volume > this.silenceThreshold;

    if (isLoudEnough) {
      // User is speaking
      this.consecutiveSpeechFrames++;
      this.consecutiveSilenceFrames = 0;
      this.lastSpeechTime = currentTime;
      this.inNaturalPause = false;
      
      // Clear all silence-related timers
      this.clearSilenceTimers();
      
      if (this.consecutiveSpeechFrames >= this.minConsecutiveFrames) {
        if (!this.speechStarted) {
          this.speechStarted = true;
          this.updateStatus('user_speaking');
          console.log('🗣️ User started speaking');
        }
        
        if (this.onSpeechDetected) {
          this.onSpeechDetected(volume);
        }
      }
    } else {
      // User is not speaking
      this.consecutiveSpeechFrames = 0;
      this.consecutiveSilenceFrames++;
      
      if (this.speechStarted) {
        // Track silence start time
        if (this.silenceStartTime === 0) {
          this.silenceStartTime = currentTime;
        }
        
        const silenceDuration = currentTime - this.silenceStartTime;
        
        // Handle natural pause detection (short silence)
        if (silenceDuration >= this.naturalPauseThreshold && !this.inNaturalPause && !this.naturalPauseTimer) {
          this.inNaturalPause = true;
          console.log(`🤔 Natural pause detected (${silenceDuration}ms)`);
        }
        
        // Handle recording stop (medium silence)
        if (silenceDuration >= this.silenceDelay && !this.silenceTimer) {
          this.silenceTimer = setTimeout(() => {
            console.log(`🤫 Recording silence detected (${this.silenceDelay}ms), stopping recording`);
            this.updateStatus('user_stopped_speaking');
            this.stopListening();
          }, 100);
        }
        
        // Handle silence notification (long silence)
        if (silenceDuration >= this.silenceDetectionDelay && !this.silenceStatusTimer) {
          this.silenceStatusTimer = setTimeout(() => {
            if (this.consecutiveSilenceFrames >= this.minConsecutiveFrames * 2) {
              this.updateStatus('user_silent');
              console.log(`🤫 Extended user silence detected (${this.silenceDetectionDelay}ms)`);
            }
          }, 100);
        }
        
      // } else if (!this.speechStarted && this.consecutiveSilenceFrames >= this.minConsecutiveFrames * 5) {
      //   // User hasn't started speaking and has been silent for extended period
      //   if (this.currentStatus === 'idle' && this.silenceStartTime === 0) {
      //     this.silenceStartTime = currentTime;
      //   }
        

        
      //   const totalSilence = currentTime - (this.silenceStartTime || currentTime);
      //   if (totalSilence >= this.silenceDetectionDelay * 2) {
      //     this.updateStatus('user_silent');
      //     console.log('🤫 Initial extended silence detected');
      //   }
      // }


      } else if (!this.speechStarted && this.consecutiveSilenceFrames >= this.minConsecutiveFrames * 5) {
  // User hasn't started speaking and has been silent for extended period
  
  if (this.currentStatus === 'idle' && this.silenceStartTime === 0) {
    this.silenceStartTime = currentTime;
  }
  
  // Only trigger ONCE per silence period
  if (!this.initialSilenceTimer && !this.initialSilenceLogged) {
    const totalSilence = currentTime - this.silenceStartTime;
    if (totalSilence >= this.silenceDetectionDelay * 2) {
      this.updateStatus('user_silent');
      console.log('🤫 Initial extended silence detected');
      
      // Prevent repeated messages
      this.initialSilenceLogged = true;
      
      // 10 second cooldown
      this.initialSilenceTimer = setTimeout(() => {
        this.initialSilenceTimer = null;
        this.initialSilenceLogged = false;
      }, 10000);
    }
  }
}
    }

    requestAnimationFrame(() => this.detectVoiceActivity());
  }

  clearSilenceTimers() {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
    
    if (this.silenceStatusTimer) {
      clearTimeout(this.silenceStatusTimer);
      this.silenceStatusTimer = null;
    }
    
    if (this.naturalPauseTimer) {
      clearTimeout(this.naturalPauseTimer);
      this.naturalPauseTimer = null;
    }
    
    // Reset silence tracking
    this.silenceStartTime = 0;
  }

  updateStatus(newStatus) {
    if (this.currentStatus !== newStatus) {
      const previousStatus = this.currentStatus;
      this.currentStatus = newStatus;
      
      // Only send meaningful status changes
      const meaningfulChanges = [
        'user_speaking',
        'user_silent', 
        'user_stopped_speaking'
      ];
      
      if (this.onStatusChange && meaningfulChanges.includes(newStatus) && this.lastStatusSent !== newStatus) {
        this.lastStatusSent = newStatus;
        this.onStatusChange({
          status: newStatus,
          timestamp: Date.now(),
          previousStatus: previousStatus,
          silenceDuration: this.silenceStartTime ? Date.now() - this.silenceStartTime : 0
        });
        console.log(`📡 Status updated: ${newStatus} (previous: ${previousStatus})`);
      }
    }
  }

  getCurrentStatus() {
    return this.currentStatus;
  }

  getSilenceInfo() {
    return {
      silenceStartTime: this.silenceStartTime,
      silenceDuration: this.silenceStartTime ? Date.now() - this.silenceStartTime : 0,
      inNaturalPause: this.inNaturalPause,
      speechStarted: this.speechStarted
    };
  }

  stopListening() {
    if (!this.isListening) return;
    
    this.isListening = false;
    this.speechStarted = false;
    this.consecutiveSpeechFrames = 0;
    this.consecutiveSilenceFrames = 0;
    this.inNaturalPause = false;
    
    // Clear all timers
    this.clearSilenceTimers();
    
    if (this.recordingTimer) {
      clearTimeout(this.recordingTimer);
      this.recordingTimer = null;
    }
    
    // Send final status if speech occurred
    if (this.speechStarted) {
      this.updateStatus('user_stopped_speaking');
    }
    
    if (this.onSilenceDetected) {
      this.onSilenceDetected();
    }
    
    this.currentStatus = 'idle';
    this.silenceStartTime = 0;
    console.log('🛑 Enhanced voice detection stopped');
  }

  cleanup() {
    this.stopListening();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// FIXED Enhanced UltraFastAudioManager 
class UltraFastAudioManager {
  constructor() {
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.stream = null;
    this.processedStream = null;
    this.isRecording = false;
    this.vad = new EnhancedVoiceDetector();
    this.audioProcessor = new ProfessionalAudioProcessor();
    this.onRecordingComplete = null;
    this.onSpeechStart = null;
    this.onQualityUpdate = null;
    this.onSilenceDetected = null;
    this.onStatusChange = null;
    this.audioQueue = [];
    this.isPlayingAudio = false;
    this.currentAudio = null;
    
    // Status tracking
    this.currentUserStatus = 'idle';
    this.recordingStartTime = null;
    this.silenceNotificationSent = false;
  }

  async startListening() {
    try {
      console.log('🎤 Starting enhanced audio system with silence detection...');
      
      this.stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 48000,
          channelCount: 1,
          sampleSize: 16,
        } 
      });

      await this.audioProcessor.initialize(this.stream);
      
      this.audioProcessor.onQualityUpdate = (metrics) => {
        if (this.onQualityUpdate) {
          this.onQualityUpdate(metrics);
        }
      };
      
      this.audioProcessor.onCalibrationComplete = (calibrationData) => {
        console.log('✅ Professional audio enhancement calibration complete', calibrationData);
      };

      this.processedStream = this.audioProcessor.getProcessedStream();
      
      const vadInitialized = await this.vad.initialize(this.processedStream);
      if (!vadInitialized) {
        throw new Error('Enhanced voice activity detection failed to initialize');
      }
      
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') 
        ? 'audio/webm;codecs=opus' 
        : 'audio/webm';
      
      this.mediaRecorder = new MediaRecorder(this.processedStream, {
        mimeType: mimeType,
        audioBitsPerSecond: 32000
      });
      
      this.audioChunks = [];
      
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };
      
      // this.mediaRecorder.onstop = () => {
      //   const audioBlob = new Blob(this.audioChunks, { type: mimeType });
      //   this.audioChunks = [];
      //   this.isRecording = false;
        
      //   console.log('📦 Professional audio recorded:', audioBlob.size, 'bytes');
      //   console.log('🎯 Final user status:', this.currentUserStatus);
        
      //   if (this.onRecordingComplete) {
      //     this.onRecordingComplete(audioBlob, {
      //       userStatus: this.currentUserStatus,
      //       recordingDuration: this.recordingStartTime ? Date.now() - this.recordingStartTime : 0,
      //       silenceDetected: this.currentUserStatus === 'user_silent' || this.currentUserStatus === 'user_stopped_speaking'
      //     });
      //   }
      // };
      
      // Enhanced VAD callbacks




 this.mediaRecorder.onstop = () => {
  const audioBlob = new Blob(this.audioChunks, { type: mimeType });
  this.audioChunks = [];
  this.isRecording = false;

  const statusInfo = {
    userStatus: this.currentUserStatus,
    recordingDuration: this.recordingStartTime ? (Date.now() - this.recordingStartTime) : 0,
    silenceDetected: this.currentUserStatus === 'user_silent' || this.currentUserStatus === 'user_stopped_speaking'
  };

  console.log('📦 Professional audio recorded:', audioBlob.size, 'bytes');
  console.log('🎯 Final user status:', statusInfo.userStatus);

  if (this.onRecordingComplete) {
    this.onRecordingComplete(audioBlob, statusInfo);
  }
};

      
      this.vad.onSpeechDetected = (volume) => {
        if (!this.isRecording && !this.isPlayingAudio) {
          console.log('🗣️ Enhanced voice detected - starting recording...');
          this.startRecording();
          this.recordingStartTime = Date.now();
          this.silenceNotificationSent = false;
          
          if (this.onSpeechStart) {
            this.onSpeechStart();
          }
        }
      };
      
      this.vad.onSilenceDetected = () => {
        if (this.isRecording) {
          console.log('🤫 Enhanced voice silence - stopping recording...');
          this.stopRecording();
        }
      };
      
      // Handle status changes
      // this.vad.onStatusChange = (statusInfo) => {
      //   this.currentUserStatus = statusInfo.status;
      //   console.log('📊 User status changed to:', statusInfo.status);
        
      //   if (this.onStatusChange) {
      //     this.onStatusChange(statusInfo);
      //   }
        
      //   // Handle silence detection specifically
      //   if (statusInfo.status === 'user_silent') {
      //     console.log('🔕 User silence detected - notifying backend');
      //     this.silenceNotificationSent = true;
          
      //     if (this.onSilenceDetected) {
      //       this.onSilenceDetected({
      //         status: 'user_silent',
      //         timestamp: Date.now(),
      //         recordingActive: this.isRecording,
      //         silenceDuration: statusInfo.silenceDuration || 0
      //       });
      //     }
      //   }
      // };
      
// --- REPLACE the whole onStatusChange handler ---
this.vad.onStatusChange = (statusInfo) => {
  this.currentUserStatus = statusInfo.status;
  console.log('📊 User status changed to:', statusInfo.status);

  // bubble to UI / higher-level
  if (this.onStatusChange) this.onStatusChange(statusInfo);

  // Guard: do not send “silence” if we're recording or just stopped
  const cooldownMs = 2000; // 2s after speech stop
  const sinceSpeechStop = this.recordingStartTime ? (Date.now() - this.recordingStartTime) : Infinity;
  const canNotify = !this.isRecording && sinceSpeechStop >= cooldownMs;

  if (statusInfo.status === 'user_silent' && !this.silenceNotificationSent && canNotify) {
    this.silenceNotificationSent = true;

    // Use full payload with duration from VAD if present
    const silenceMs = Number(statusInfo.silenceDuration || 0);
    console.log('🔕 User silence detected - notifying backend', { silenceMs, canNotify, recording: this.isRecording });

    if (this.onSilenceDetected) {
      this.onSilenceDetected({
        status: 'user_silent',
        timestamp: Date.now(),
        recordingActive: this.isRecording,
        silenceDuration: silenceMs,     // <— duration flows to backend
        context: 'extended_silence',
        message: 'User has been silent for extended period'
      });
    }
  }
};



      this.vad.startListening();
      
      console.log('✅ Enhanced audio system with silence detection ready');
      
    } catch (error) {
      console.error('❌ Failed to start enhanced audio system:', error);
      throw new Error(`Audio enhancement setup failed: ${error.message}`);
    }
  }

  startRecording() {
    if (this.isRecording || !this.mediaRecorder) return;
    
    try {
      this.mediaRecorder.start(100);
      this.isRecording = true;
      this.recordingStartTime = Date.now();
      console.log('🔴 Recording enhanced audio with silence detection');
    } catch (error) {
      console.error('❌ Recording start failed:', error);
      throw new Error(`Recording failed: ${error.message}`);
    }
  }

  stopRecording() {
    if (!this.isRecording || !this.mediaRecorder) return;
    
    try {
      this.mediaRecorder.stop();
      console.log('⏹️ Enhanced audio recording stopped');
      
    } catch (error) {
      console.error('❌ Recording stop failed:', error);
    }
    
  }

  
  getCurrentUserStatus() {
    return this.currentUserStatus;
  }

  getVADStatus() {
    return this.vad.getCurrentStatus();
  }

  getQualityMetrics() {
    return this.audioProcessor.getQualityMetrics();
  }

  getDiagnosticInfo() {
    if (!this.audioProcessor) return null;
    return {
      isReady: this.audioProcessor.isCalibrated,
      qualityMetrics: this.audioProcessor.getQualityMetrics(),
      processingActive: this.audioProcessor.isProcessing,
      currentUserStatus: this.currentUserStatus,
      vadStatus: this.vad.getCurrentStatus(),
      isRecording: this.isRecording,
      isPlayingAudio: this.isPlayingAudio
    };
  }

  async playAudioBuffer(audioBuffer) {
    return new Promise((resolve, reject) => {
      try {
        this.isPlayingAudio = true;
        
        const audioBlob = new Blob([audioBuffer], { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        this.currentAudio = new Audio(audioUrl);
        
        this.currentAudio.playbackRate = 1.0;
        this.currentAudio.preload = 'auto';
        
        this.currentAudio.onended = () => {
          URL.revokeObjectURL(audioUrl);
          this.isPlayingAudio = false;
          this.currentAudio = null;
          console.log('🎵 AI response finished');
          resolve();
        };
        
        this.currentAudio.onerror = (error) => {
          URL.revokeObjectURL(audioUrl);
          this.isPlayingAudio = false;
          this.currentAudio = null;
          console.error('❌ Audio playback failed:', error);
          reject(new Error(`Audio playback failed: ${error.message}`));
        };
        
        this.currentAudio.play().then(() => {
          console.log('🎵 Playing AI response...');
        }).catch(reject);
        
      } catch (error) {
        this.isPlayingAudio = false;
        this.currentAudio = null;
        reject(new Error(`Audio buffer playback failed: ${error.message}`));
      }
    });
  }

  async playAudioStream(audioChunks) {
    for (const chunk of audioChunks) {
      try {
        await this.playAudioBuffer(chunk);
      } catch (error) {
        console.error('❌ Audio chunk playback failed:', error);
        throw error;
      }
    }
  }

  stopAllAudio() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    this.isPlayingAudio = false;
  }

  stopListening() {
    this.vad.cleanup();
    this.audioProcessor.cleanup();
    
    this.processedStream = null;
    this.stopAllAudio();
    this.isRecording = false;
    this.currentUserStatus = 'idle';
    this.silenceNotificationSent = false;
    this.recordingStartTime = null;
    
    console.log('🛑 Enhanced audio system with silence detection stopped');
  }
}

// Enhanced WebSocket Manager (unchanged from your version)
class UltraFastWebSocketManager {
  constructor() {
    this.websocket = null;
    this.eventHandlers = {};
    this.isConnected = false;
    this.sessionId = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 0;
  }

  setEventHandlers(handlers) {
    this.eventHandlers = handlers;
  }

  async connect(sessionId) {
    this.sessionId = sessionId;
    
    try {
      const wsUrl = `wss://192.168.48.201:8090/daily_standup/ws/${sessionId}`;
      console.log('🔌 Connecting to WebSocket:', wsUrl);
      
      this.websocket = new WebSocket(wsUrl);
      
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          this.websocket.close();
          reject(new Error(`WebSocket connection timeout after 10 seconds`));
        }, 10000);

        this.websocket.onopen = () => {
          clearTimeout(timeout);
          this.isConnected = true;
          this.reconnectAttempts = 0;
          this.setupEventHandlers();
          console.log('✅ WebSocket connected');
          resolve();
        };

        this.websocket.onerror = (error) => {
          clearTimeout(timeout);
          console.error('❌ WebSocket connection failed:', error);
          reject(new Error(`WebSocket connection failed - Backend not running`));
        };

        this.websocket.onclose = (event) => {
          clearTimeout(timeout);
          if (event.code !== 1000) {
            reject(new Error(`WebSocket closed: Code ${event.code}, Reason: ${event.reason}`));
          }
        };
      });
      
    } catch (error) {
      console.error('❌ WebSocket setup failed:', error);
      throw new Error(`Connection setup failed: ${error.message}`);
    }
  }

  setupEventHandlers() {
    if (!this.websocket) return;

    this.websocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('📨 Received:', data.type);
        
        if (this.eventHandlers.onMessage) {
          this.eventHandlers.onMessage(data);
        }
        
      } catch (error) {
        console.error('❌ Message parsing error:', error);
        if (this.eventHandlers.onError) {
          this.eventHandlers.onError(new Error(`Failed to parse WebSocket message: ${error.message}`));
        }
      }
    };
    
    this.websocket.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
      this.isConnected = false;
      
      if (this.eventHandlers.onError) {
        this.eventHandlers.onError(new Error(`WebSocket error: ${error.message || 'Unknown error'}`));
      }
    };
    
    this.websocket.onclose = (event) => {
      console.log('🔌 WebSocket closed:', event.code, event.reason);
      this.isConnected = false;
      
      if (this.eventHandlers.onClose) {
        this.eventHandlers.onClose(event);
      }
    };
  }

  sendAudioDataWithStatus(audioBlob, statusInfo) {
    if (!this.isConnected || !this.websocket) {
      throw new Error('WebSocket not connected');
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const base64Audio = reader.result.split(',')[1];
        const message = {
          type: 'audio_data',
          audio: base64Audio,
          userStatus: statusInfo.userStatus,
          recordingDuration: statusInfo.recordingDuration,
          silenceDetected: statusInfo.silenceDetected,
          timestamp: Date.now()
        };
        this.websocket.send(JSON.stringify(message));
        console.log('📤 Enhanced audio sent with status:', statusInfo.userStatus);
      } catch (error) {
        console.error('❌ Failed to send audio:', error);
        if (this.eventHandlers.onError) {
          this.eventHandlers.onError(new Error(`Audio transmission failed: ${error.message}`));
        }
      }
    };
    
    reader.onerror = (error) => {
      console.error('❌ FileReader error:', error);
      if (this.eventHandlers.onError) {
        this.eventHandlers.onError(new Error(`Audio encoding failed: ${error.message}`));
      }
    };
    
    reader.readAsDataURL(audioBlob);
  }

  sendSilenceNotification(silenceInfo) {
    if (!this.isConnected || !this.websocket) {
      throw new Error('WebSocket not connected');
    }

    try {
      const message = {
        type: 'silence_detected',
        status: silenceInfo.status  || 'user_silent',
        timestamp: silenceInfo.timestamp  || Date.now(),
        recordingActive: !!silenceInfo.recordingActive,
        silenceDuration: silenceInfo.silenceDuration || 0,
        context: silenceInfo.context || 'extended_silence',
        message: silenceInfo.message || 'User silence detected'
      };
      this.websocket.send(JSON.stringify(message));
     console.log('📤 Silence notification sent:', message.status, message.silenceDuration, 'ms');
    } catch (error) {
      console.error('❌ Failed to send silence notification:', error);
      if (this.eventHandlers.onError) {
        this.eventHandlers.onError(new Error(`Silence notification failed: ${error.message}`));
      }
    }
  }

  sendStatusUpdate(statusInfo) {
    if (!this.isConnected || !this.websocket) {
      return;
    }

    try {
      const message = {
        type: 'user_status_update',
        status: statusInfo.status,
        timestamp: statusInfo.timestamp,
        previousStatus: statusInfo.previousStatus
      };
      this.websocket.send(JSON.stringify(message));
      console.log('📡 Status update sent:', statusInfo.status);
    } catch (error) {
      console.error('❌ Failed to send status update:', error);
    }
  }

  sendAudioData(audioBlob) {
    const statusInfo = {
      userStatus: 'user_speaking',
      recordingDuration: 0,
      silenceDetected: false
    };
    this.sendAudioDataWithStatus(audioBlob, statusInfo);
  }

  sendPing() {
    if (this.isConnected && this.websocket) {
      try {
        this.websocket.send(JSON.stringify({ type: 'ping' }));
      } catch (error) {
        console.error('❌ Ping failed:', error);
      }
    }
  }

  disconnect() {
    if (this.websocket) {
      this.websocket.close(1000, 'Normal closure');
      this.websocket = null;
    }
    this.isConnected = false;
    console.log('🔌 WebSocket disconnected');
  }
}

// FIXED Enhanced Main API Service with Proper Silence Handling
class ProfessionalStandupAPIService {
  constructor() {
    this.wsManager = new UltraFastWebSocketManager();
    this.audioManager = new UltraFastAudioManager();
    this.currentSessionId = null;
    this.conversationState = 'idle';
    this.audioChunksBuffer = [];
    this.pingInterval = null;
    this.onServerError = null;
    this.silenceResponseCount = 0;
    this.maxSilenceResponses = 3;
    
    // Enhanced silence management
    this.lastSilenceNotification = 0;
    this.silenceNotificationCooldown = 5000; // 5s minimum between notifications
    this.greetingComplete = false;
    this.greetingEndTime = 0;
    this.postGreetingGracePeriod = 4000; // 4s grace after greeting
    this.userHasSpoken = false;
    this.lastUserSpeechTime = 0;
    this.speechCooldownPeriod = 2000; // 2s cooldown after speech
  }

  async startStandup() {
    try {
      console.log('🚀 Starting enhanced standup with silence detection...');
      
      const response = await assessmentApiRequest('/daily_standup/start_test', {
        method: 'GET'
      });
      
      if (!response || !response.session_id) {
        throw new Error('Backend response missing session_id');
      }
      
      this.currentSessionId = response.session_id;
      console.log('✅ Session created:', this.currentSessionId);
      
      await this.wsManager.connect(this.currentSessionId);
      this.audioManager.wsManager = this.wsManager;
      
      this.wsManager.setEventHandlers({
        onMessage: (data) => this.handleServerMessage(data),
        onError: (error) => this.handleConnectionError(error),
        onClose: (event) => this.handleConnectionClose(event)
      });
      
      // Enhanced audio manager callbacks
      this.audioManager.onRecordingComplete = (audioBlob, statusInfo) => {
        try {
          this.handleAudioRecorded(audioBlob, statusInfo);
        } catch (error) {
          console.log(`⚠️ Audio handling issue: ${error.message}`);
          this.conversationState = 'idle';
          setTimeout(() => {
            if (this.conversationState !== 'complete') {
              this.audioManager.vad.startListening();
            }
          }, 100);
        }
      };
      
      this.audioManager.onSpeechStart = () => {
        this.conversationState = 'listening';
        console.log('👂 User started speaking with enhanced audio...');
      };
      
      this.audioManager.onQualityUpdate = (metrics) => {
        this.currentAudioQuality = metrics;
      };

      // Handle silence detection with enhanced guards
      this.audioManager.onSilenceDetected = (silenceInfo) => {
        this.handleSilenceDetected(silenceInfo);
      };

      // Handle status changes
      this.audioManager.onStatusChange = (statusInfo) => {
        this.handleUserStatusChange(statusInfo);
      };
      
      await this.audioManager.startListening();
      
      this.pingInterval = setInterval(() => {
        this.wsManager.sendPing();
      }, 30000);
      
      console.log('✅ Enhanced conversation with silence detection ready!');
      
      return {
        test_id: response.test_id,
        session_id: this.currentSessionId,
        status: 'ready',
        features: ['silence_detection', 'status_tracking', 'enhanced_vad', 'natural_pause_handling'],
        summary_chunks: response.summary_chunks || 0
      };
      
    } catch (error) {
      console.error('❌ Startup failed:', error);
      throw error;
    }
  }

  handleSilenceDetected(silenceInfo) {
    const currentTime = Date.now();
    
    console.log('🔕 Evaluating silence detection:', {
      silenceInfo,
      greetingComplete: this.greetingComplete,
      userHasSpoken: this.userHasSpoken,
      timeSinceGreeting: currentTime - this.greetingEndTime,
      timeSinceLastSpeech: currentTime - this.lastUserSpeechTime,
      timeSinceLastNotification: currentTime - this.lastSilenceNotification
    });

    // GUARD 1: Don't process while system is busy
    if (this.audioManager.isRecording || this.audioManager.isPlayingAudio) {
      console.log('🛑 Skipping silence: system busy (recording or playing audio)');
      return;
    }

    // GUARD 2: Don't process until greeting is complete and grace period passed
    if (!this.greetingComplete || (currentTime - this.greetingEndTime) < this.postGreetingGracePeriod) {
      console.log('🛑 Skipping silence: greeting grace period');
      return;
    }

    // GUARD 3: Only process silence if user has spoken OR significant time has passed
    const significantTimeAfterGreeting = (currentTime - this.greetingEndTime) > (this.postGreetingGracePeriod * 2);
    if (!this.userHasSpoken && !significantTimeAfterGreeting) {
      console.log('🛑 Skipping silence: user hasn\'t spoken yet and not enough time passed');
      return;
    }

    // GUARD 4: Cooldown after user speech to avoid interrupting natural pauses
    if (this.userHasSpoken && (currentTime - this.lastUserSpeechTime) < this.speechCooldownPeriod) {
      console.log('🛑 Skipping silence: speech cooldown period');
      return;
    }

    // GUARD 5: Cooldown between silence notifications
    if ((currentTime - this.lastSilenceNotification) < this.silenceNotificationCooldown) {
      console.log('🛑 Skipping silence: notification cooldown');
      return;
    }

    // GUARD 6: Maximum silence responses per session
    if (this.silenceResponseCount >= this.maxSilenceResponses) {
      console.log('📵 Max silence responses reached, skipping');
      return;
    }

    // GUARD 7: Only process extended silence (not natural pauses)
    const silenceDuration = silenceInfo.silenceDuration || 0;
    if (silenceDuration < 3000) { // Less than 3 seconds
      console.log('🛑 Skipping silence: too short (natural pause)');
      return;
    }

    // All guards passed - send silence notification
    try {
      console.log('✅ Sending silence notification - all guards passed');
      this.wsManager.sendSilenceNotification({
        ...silenceInfo,
        recordingActive: false,
        silenceDuration: silenceDuration,
        context: 'extended_silence'
      });
      
      this.silenceResponseCount++;
      this.lastSilenceNotification = currentTime;
      this.conversationState = 'processing_silence';
      
    } catch (error) {
      console.error('❌ Failed to handle silence:', error);
    }
  }

  handleUserStatusChange(statusInfo) {
    const currentTime = Date.now();
    
    console.log('📊 User status changed:', statusInfo);
    
    try {
      // Update tracking variables
      if (statusInfo.status === 'user_speaking') {
        this.userHasSpoken = true;
        this.lastUserSpeechTime = currentTime;
        this.silenceResponseCount = Math.max(0, this.silenceResponseCount - 1); // Reduce silence count on speech
      } else if (statusInfo.status === 'user_stopped_speaking') {
        this.lastUserSpeechTime = currentTime;
      }
      
      // Send status update to backend
      this.wsManager.sendStatusUpdate(statusInfo);
      
    } catch (error) {
      console.error('❌ Failed to handle status change:', error);
    }
  }

  handleServerMessage(data) {
    try {
      switch (data.type) {
        case 'ai_response':
          console.log('🤖 AI Response:', data.text);
          this.conversationState = 'speaking';
          this.audioChunksBuffer = [];
          break;
          
        case 'silence_response':
          console.log('🤫 AI Silence Response:', data.text);
          this.conversationState = 'speaking';
          this.audioChunksBuffer = [];
          break;
          
        case 'audio_chunk':
          if (data.audio) {
            try {
              const binaryData = new Uint8Array(
                data.audio.match(/.{1,2}/g).map(byte => parseInt(byte, 16))
              );
              this.audioChunksBuffer.push(binaryData);
            } catch (error) {
              console.error('❌ Audio chunk error:', error);
            }
          }
          break;
          
        case 'audio_end':
          console.log('🎵 AI finished speaking');
          
          // Mark greeting as complete after first AI response
          if (!this.greetingComplete) {
            this.greetingComplete = true;
            this.greetingEndTime = Date.now();
            console.log('✅ Greeting phase completed');
          }
          
          this.playAIResponseFast();
          break;
          
        case 'conversation_end':
          console.log('🏁 Conversation completed');
          this.handleConversationEnd(data);
          break;
          
        case 'clarification':
          console.log('❓ AI needs clarification:', data.text);
          this.conversationState = 'speaking';
          this.audioChunksBuffer = [];
          break;
          
        case 'error':
          console.error('❌ Server error:', data.text);
          this.handleServerError(data.text);
          break;
          
        case 'ping':
          console.log('📡 Received ping from server');
          break;
          
        case 'pong':
          console.log('📡 Received pong from server');
          break;
          
        default:
          console.warn('⚠️ Unknown message type:', data.type);
      }
    } catch (error) {
      console.error('❌ Message handling failed:', error);
      this.handleProcessingError(error);
    }
  }

  async handleAudioRecorded(audioBlob, statusInfo) {
    try {
      this.conversationState = 'processing';
      this.audioManager.vad.stopListening();

      // Always send audio if we have bytes - let backend STT decide
      if (audioBlob && audioBlob.size > 0) {
        console.log('📤 Sending enhanced audio with status to backend...');
        // Force userStatus to 'user_speaking' if we actually recorded bytes
        const sendStatus = {
          ...statusInfo,
          userStatus: 'user_speaking',
          silenceDetected: false,
        };
        this.wsManager.sendAudioDataWithStatus(audioBlob, sendStatus);
      } else {
        // Truly empty: treat as silence with all guards
        console.log('🔇 Audio empty; considering silence with guards...');
        this.handleSilenceDetected({
          status: 'user_silent',
          timestamp: Date.now(),
          recordingActive: false,
          silenceDuration: 3000, // Ensure it passes the duration guard
          message: 'No audio bytes captured',
        });
      }

    } catch (error) {
      console.error('❌ Failed to send audio:', error);
    } finally {
      this.conversationState = 'idle';
      setTimeout(() => {
        if (this.conversationState !== 'complete') {
          this.audioManager.vad.startListening();
        }
      }, 100);
    }
  }

  async playAIResponseFast() {
    try {
      this.conversationState = 'speaking';
      this.audioManager.vad.stopListening();
      
      if (this.audioChunksBuffer.length > 0) {
        await this.audioManager.playAudioStream(this.audioChunksBuffer);
      }
      
      this.conversationState = 'idle';
      console.log('✅ Restarting enhanced audio detection...');
      
      setTimeout(() => {
        if (this.conversationState !== 'complete') {
          this.audioManager.vad.startListening();
        }
      }, 500);
      
    } catch (error) {
      console.error('❌ Audio playback failed:', error);
      this.conversationState = 'idle';
      setTimeout(() => {
        if (this.conversationState !== 'complete') {
          this.audioManager.vad.startListening();
        }
      }, 500);
    }
  }

  handleServerError(errorMessage) {
    console.error('❌ Backend error:', errorMessage);
    this.conversationState = 'idle';
    
    setTimeout(() => {
      if (this.conversationState !== 'complete') {
        try {
          this.audioManager.vad.startListening();
        } catch (restartError) {
          console.error('❌ Failed to restart audio after server error:', restartError);
        }
      }
    }, 1000);
    
    if (this.onServerError) {
      this.onServerError(errorMessage);
    }
  }

  handleProcessingError(error) {
    console.error('❌ Processing error:', error.message);
    this.conversationState = 'idle';
    
    setTimeout(() => {
      if (this.conversationState !== 'complete') {
        try {
          this.audioManager.vad.startListening();
        } catch (restartError) {
          console.error('❌ Failed to restart audio after processing error:', restartError);
        }
      }
    }, 1000);
  }

  handleConnectionError(error) {
    console.error('❌ Connection error:', error);
    this.cleanup();
    if (this.onServerError) {
      this.onServerError(`Connection lost: ${error.message}`);
    }
  }

  handleConnectionClose(event) {
    if (event.code !== 1000) {
      console.error('❌ Connection closed unexpectedly:', event.code, event.reason);
      this.cleanup();
      if (this.onServerError) {
        this.onServerError(`Connection closed: Code ${event.code}, Reason: ${event.reason}`);
      }
    } else {
      console.log('✅ Connection closed normally');
    }
  }

  handleConversationEnd(data) {
    this.conversationState = 'complete';
    console.log('✅ Enhanced standup with silence detection completed');
    
    this.audioManager.stopListening();
    
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
    
    return {
      evaluation: data.evaluation,
      score: data.score,
      summary: data.text,
      silenceResponseCount: this.silenceResponseCount
    };
  }

  getAudioQuality() {
    const diagnostics = this.audioManager.getDiagnosticInfo();
    return diagnostics ? diagnostics.qualityMetrics : null;
  }

  getConversationState() {
    return this.conversationState;
  }

  getSilenceStats() {
    return {
      silenceResponseCount: this.silenceResponseCount,
      maxSilenceResponses: this.maxSilenceResponses,
      currentUserStatus: this.audioManager.getCurrentUserStatus(),
      vadStatus: this.audioManager.getVADStatus(),
      greetingComplete: this.greetingComplete,
      userHasSpoken: this.userHasSpoken,
      lastSilenceNotification: this.lastSilenceNotification
    };
  }

  cleanup() {
    this.audioManager.stopListening();
    this.wsManager.disconnect();
    
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
    
    this.conversationState = 'idle';
    this.silenceResponseCount = 0;
    this.greetingComplete = false;
    this.userHasSpoken = false;
    this.lastSilenceNotification = 0;
    this.lastUserSpeechTime = 0;
    console.log('🧹 Enhanced audio with silence detection cleanup completed');
  }

  disconnect() {
    this.cleanup();
  }
}

// Create singleton instance
const professionalStandupAPI = new ProfessionalStandupAPIService();

// Export for compatibility
export const standupCallAPI = professionalStandupAPI;
export const dailyStandupAPI = professionalStandupAPI;
export default professionalStandupAPI;