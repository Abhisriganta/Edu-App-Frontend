// src/components/student/MockTest/ProctorCamera.jsx
import React, { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import {
  Box,
  Paper,
  IconButton,
  Typography,
  Tooltip,
  Badge,
  Collapse,
  Alert,
  useTheme,
  alpha,
  Snackbar,
  Slide,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip
} from '@mui/material';
import {
  Videocam as VideocamIcon,
  VideocamOff as VideocamOffIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  CameraAlt as CameraAltIcon,
  FiberManualRecord as RecordIcon,
  People as PeopleIcon,
  PhoneAndroid as PhoneIcon,
  VisibilityOff as VisibilityOffIcon,
  RemoveRedEye as EyeIcon,
  MenuBook as BookIcon
} from '@mui/icons-material';

// Violation types configuration
const VIOLATION_TYPES = {
  MULTIPLE_FACES: {
    code: 'multiple_faces',
    title: 'Multiple Faces Detected',
    message: 'More than one person detected in the camera frame.',
    severity: 'high',
    icon: PeopleIcon,
    color: '#f44336'
  },
  FACE_NOT_VISIBLE: {
    code: 'face_not_visible',
    title: 'Face Not Visible',
    message: 'Your face is not visible in the camera. Please adjust your position.',
    severity: 'high',
    icon: VisibilityOffIcon,
    color: '#ff9800'
  },
  LOOKING_AWAY: {
    code: 'looking_away',
    title: 'Looking Away',
    message: 'Please keep your eyes on the screen during the exam.',
    severity: 'medium',
    icon: EyeIcon,
    color: '#ff9800'
  },
  ELECTRONIC_DEVICE: {
    code: 'electronic_device',
    title: 'Electronic Device Detected',
    message: 'A mobile phone or electronic device was detected.',
    severity: 'high',
    icon: PhoneIcon,
    color: '#f44336'
  },
  BOOK_DETECTED: {
    code: 'book_detected',
    title: 'Book Detected',
    message: 'A book or reading material was detected.',
    severity: 'high',
    icon: BookIcon,
    color: '#f44336'
  },
  MULTIPLE_PERSONS: {
    code: 'multiple_persons',
    title: 'Multiple Persons Detected',
    message: 'More than one person detected in the frame.',
    severity: 'high',
    icon: PeopleIcon,
    color: '#f44336'
  },
  LOW_LIGHT: {
    code: 'low_light',
    title: 'Low Light Condition',
    message: 'The lighting is too dim. Please improve the lighting.',
    severity: 'low',
    icon: VisibilityOffIcon,
    color: '#2196f3'
  },
  TAB_SWITCH: {
    code: 'tab_switch',
    title: 'Tab Switch Detected',
    message: 'You switched to another tab or application.',
    severity: 'high',
    icon: WarningIcon,
    color: '#f44336'
  },
  RIGHT_CLICK: {
    code: 'right_click',
    title: 'Right Click Detected',
    message: 'Right-click is not allowed during the exam.',
    severity: 'medium',
    icon: WarningIcon,
    color: '#ff9800'
  }
  
};

// Helper functions
const loadScript = (src) => new Promise((resolve, reject) => {
  if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
  const s = document.createElement('script');
  s.src = src;
  s.onload = resolve;
  s.onerror = reject;
  document.head.appendChild(s);
});

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const ProctorCamera = forwardRef(({ 
  onViolation, 
  captureInterval = 30000,
  showControls = true,
  position = 'bottom-right',
  minimizable = true,
  warningsBeforeTermination = 3,
  onTestTerminate,
  testId
}, ref) => {
  const theme = useTheme();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  
  // AI Model refs
  const faceApiRef = useRef(null);
  const objectDetectorRef = useRef(null);
  const isTerminated = useRef(false);
  const pauseDetection = useRef(false);
  
  // Detection loop control refs
  const faceDetectionRunning = useRef(false);
  const objectDetectionRunning = useRef(false);
  
  // Consecutive detection counters (using refs to persist across renders)
  const noFaceCount = useRef(0);
  const lookAwayCount = useRef(0);
  const multiFaceCount = useRef(0);
  const phoneCount = useRef(0);
  const multiPersonCount = useRef(0);
  const bookCount = useRef(0);
  
  // Last warning time ref (for cooldown)
  const lastWarnTime = useRef({});
  
  
  const [isStreaming, setIsStreaming] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [error, setError] = useState(null);
  const [capturedImages, setCapturedImages] = useState([]);
  const [lastCaptureTime, setLastCaptureTime] = useState(null);
  const [faceDetected, setFaceDetected] = useState(true);
  const [faceCount, setFaceCount] = useState(1);
  const [violations, setViolations] = useState([]);
  const [warningCount, setWarningCount] = useState(0);
  const [currentAlert, setCurrentAlert] = useState(null);
  const [showAlertSnackbar, setShowAlertSnackbar] = useState(false);
  const [showViolationsDialog, setShowViolationsDialog] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState('loading');
  const [modelStatus, setModelStatus] = useState('loading');
  const [debugText, setDebugText] = useState('Loading AI...');
  const [terminated, setTerminated] = useState(false);

  // Position styles
  const positionStyles = {
    'bottom-right': { bottom: 16, right: 16 },
    'bottom-left': { bottom: 16, left: 16 },
    'top-right': { top: 80, right: 16 },
    'top-left': { top: 80, left: 16 }
  };

  // Play warning sound
  const playWarningSound = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.3;
      
      oscillator.start();
      setTimeout(() => {
        oscillator.stop();
        audioContext.close();
      }, 200);
    } catch (e) {
      console.log('Audio not supported');
    }
  }, []);

  // Terminate test
  const doTerminate = useCallback((reason) => {
    if (isTerminated.current) return;
    isTerminated.current = true;
    faceDetectionRunning.current = false;
    objectDetectionRunning.current = false;
    setTerminated(true);
    
    console.log('%c🛑 TEST TERMINATED: ' + reason, 'background:red;color:white;font-size:20px;');
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    
    if (onTestTerminate) {
      onTestTerminate({
        reason,
        violations,
        totalWarnings: warningCount,
        testId
      });
    }
  }, [violations, warningCount, testId, onTestTerminate]);

  // Record violation with cooldown
  const recordViolation = useCallback((violationType) => {
    if (isTerminated.current) return;
    
    const violationConfig = VIOLATION_TYPES[violationType];
    if (!violationConfig) return;

    // 2 second cooldown per violation type
    const now = Date.now();
    if (lastWarnTime.current[violationType] && (now - lastWarnTime.current[violationType]) < 2000) {
      return;
    }
    lastWarnTime.current[violationType] = now;

    const violation = {
      ...violationConfig,
      timestamp: new Date().toISOString(),
      id: now
    };

    setViolations(prev => [...prev, violation]);
    setWarningCount(prev => {
      const newCount = prev + 1;
      
      // Check if should terminate
      if (newCount >= warningsBeforeTermination) {
        doTerminate(`${violationConfig.title} - Warning limit reached`);
      }
      
      return newCount;
    });
    
    setCurrentAlert(violation);
    setShowAlertSnackbar(true);
    
    // Play warning sound for high severity
    if (violationConfig.severity === 'high') {
      playWarningSound();
    }

    // Callback to parent
    if (onViolation) {
      onViolation(violation);
    }

    console.log(`%c⚠️ ${violationConfig.title}`, 'background:orange;color:black;font-size:16px;padding:5px;');
  }, [warningsBeforeTermination, onViolation, playWarningSound, doTerminate]);

  // Load AI Models (TensorFlow, COCO-SSD, Face-API)
  useEffect(() => {
    let isMounted = true;
    
    const loadModels = async () => {
      try {
        console.log('%c📦 LOADING AI MODELS...', 'background:blue;color:white;');
        setDebugText('Loading TensorFlow...');
        
        // Load TensorFlow.js - Use a specific version known to work
        await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@3.18.0/dist/tf.min.js');
        await sleep(500);
        
        if (!isMounted) return;
        console.log('✅ TensorFlow loaded');
        
        // Set TensorFlow backend explicitly
        if (window.tf) {
          await window.tf.setBackend('webgl');
          await window.tf.ready();
        }
        
        // Load COCO-SSD for object detection
        setDebugText('Loading Object Detection...');
        await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.2/dist/coco-ssd.min.js');
        await sleep(500);
        
        if (!isMounted) return;
        
        if (window.cocoSsd) {
          objectDetectorRef.current = await window.cocoSsd.load({ base: 'lite_mobilenet_v2' });
          console.log('✅ COCO-SSD loaded');
        }
        
        // Load Face-API.js - Use version compatible with TF 3.x
        setDebugText('Loading Face Detection...');
        await loadScript('https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js');
        await sleep(500);
        
        if (!isMounted) return;
        
        if (window.faceapi) {
          faceApiRef.current = window.faceapi;
          const modelUrl = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights';
          
          // Only load TinyFaceDetector - skip landmarks to avoid tensor issues
          await window.faceapi.nets.tinyFaceDetector.loadFromUri(modelUrl);
          console.log('✅ Face-API loaded');
        }
        
        if (!isMounted) return;
        
        setModelStatus('ready');
        setDebugText('AI Ready');
        console.log('%c🎉 ALL AI MODELS READY!', 'background:green;color:white;font-size:16px;');
      } catch (err) {
        console.error('❌ Model loading error:', err);
        if (isMounted) {
          setModelStatus('error');
          setDebugText('AI Error');
        }
      }
    };
    
    loadModels();
    
    return () => {
      isMounted = false;
    };
  }, []);

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      setError(null);
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          setIsStreaming(true);
          console.log('✅ Camera started');
        };
      }
    } catch (err) {
      console.error('Camera error:', err);
      if (err.name === 'NotAllowedError') {
        setError('Camera permission denied');
      } else if (err.name === 'NotFoundError') {
        setError('No camera found');
      } else {
        setError('Camera error');
      }
      setIsStreaming(false);
    }
  }, []);

  // Stop camera
  const stopCamera = useCallback(() => {
    faceDetectionRunning.current = false;
    objectDetectionRunning.current = false;
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
  }, []);

  // Tab switch & right-click detection
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && !isTerminated.current) {
        console.log('%c🚨 TAB SWITCH DETECTED!', 'background:red;color:white;font-size:18px;');
        pauseDetection.current = true;
        setTimeout(() => { pauseDetection.current = false; }, 5000);
        recordViolation('TAB_SWITCH');
      }
    };
    
    const onContextMenu = (e) => {
      if (!isTerminated.current) {
        e.preventDefault();
        recordViolation('RIGHT_CLICK');
      }
    };
    
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('contextmenu', onContextMenu);
    
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('contextmenu', onContextMenu);
    };
  }, [recordViolation]);

  // Auto-start camera
  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  // Face Detection Loop - Using recursive setTimeout instead of setInterval
  useEffect(() => {
    if (!isStreaming || modelStatus !== 'ready' || !faceApiRef.current) return;
    
    console.log('%c🔄 FACE DETECTION STARTED', 'background:purple;color:white;');
    faceDetectionRunning.current = true;
    
    const detectFaces = async () => {
      if (!faceDetectionRunning.current || isTerminated.current || !videoRef.current || pauseDetection.current) {
        if (faceDetectionRunning.current && !isTerminated.current) {
          setTimeout(detectFaces, 1500);
        }
        return;
      }
      
      // Check if video is ready
      if (videoRef.current.readyState !== 4) {
        setTimeout(detectFaces, 1500);
        return;
      }
      
      try {
        const faceapi = faceApiRef.current;
        
        // Use simpler detection WITHOUT landmarks to avoid tensor disposal errors
        const detections = await faceapi.detectAllFaces(
          videoRef.current, 
          new faceapi.TinyFaceDetectorOptions({ 
            inputSize: 320, // Smaller size for better performance
            scoreThreshold: 0.4 
          })
        );
        
        const detectedCount = detections.length;
        setFaceCount(detectedCount);
        
        // NO FACE DETECTED
        if (detectedCount === 0) {
          noFaceCount.current++;
          lookAwayCount.current = 0;
          multiFaceCount.current = 0;
          setFaceDetected(false);
          setAnalysisStatus('no_face');
          setDebugText(`No face: ${noFaceCount.current}/3`);
          
          if (noFaceCount.current >= 3) {
            recordViolation('FACE_NOT_VISIBLE');

            doTerminate('Face not visible for multiple attempts');
            noFaceCount.current = 0;
          }
        }
        // MULTIPLE FACES
        else if (detectedCount > 1) {
          multiFaceCount.current++;
          noFaceCount.current = 0;
          lookAwayCount.current = 0;
          setFaceDetected(true);
          setAnalysisStatus('multiple_faces');
          setDebugText(`Faces: ${detectedCount} (${multiFaceCount.current}/3)`);
          
          if (multiFaceCount.current >= 3) {
            recordViolation('MULTIPLE_FACES');
            multiFaceCount.current = 0;
          }
        }
        // SINGLE FACE - Check position for looking away
        else {
          noFaceCount.current = 0;
          multiFaceCount.current = 0;
          setFaceDetected(true);
          
          // Use detection box position to estimate if looking away
          const detection = detections[0];
          const box = detection.box;
          const videoWidth = videoRef.current.videoWidth || 640;
          const faceCenterX = box.x + box.width / 2;
          const videoCenterX = videoWidth / 2;
          const offset = Math.abs(faceCenterX - videoCenterX) / videoWidth;
          
          // LOOKING AWAY (face too far from center)
          if (offset > 0.25) {
            lookAwayCount.current++;
            setAnalysisStatus('looking_away');
            setDebugText(`Look away: ${offset.toFixed(2)} (${lookAwayCount.current}/3)`);
            
            if (lookAwayCount.current >= 3) {
              recordViolation('LOOKING_AWAY');
              lookAwayCount.current = 0;
            }
          } else {
            lookAwayCount.current = 0;
            setAnalysisStatus('monitoring');
            setDebugText(`OK: ${offset.toFixed(2)}`);
          }
        }
      } catch (err) {
        // Silently handle tensor disposal errors - these are expected with face-api.js
        if (!err.message?.includes('disposed') && 
            !err.message?.includes('is not a function') &&
            !err.message?.includes('already disposed')) {
          console.error('Face detection error:', err.message);
        }
      }
      
      // Schedule next detection using setTimeout (not setInterval)
      if (faceDetectionRunning.current && !isTerminated.current) {
        setTimeout(detectFaces, 1500);
      }
    };
    
    // Start detection loop with initial delay
    setTimeout(detectFaces, 1000);
    
    return () => {
      faceDetectionRunning.current = false;
    };
  }, [isStreaming, modelStatus, recordViolation]);

  // Object Detection Loop (phones, books, multiple persons) - Using recursive setTimeout
  useEffect(() => {
    if (!isStreaming || modelStatus !== 'ready' || !objectDetectorRef.current) return;
    
    console.log('%c🔄 OBJECT DETECTION STARTED', 'background:purple;color:white;');
    objectDetectionRunning.current = true;
    
    const detectObjects = async () => {
      if (!objectDetectionRunning.current || isTerminated.current || !videoRef.current) {
        if (objectDetectionRunning.current && !isTerminated.current) {
          setTimeout(detectObjects, 2000);
        }
        return;
      }
      
      // Check if video is ready
      if (videoRef.current.readyState !== 4) {
        setTimeout(detectObjects, 2000);
        return;
      }
      
      try {
        const predictions = await objectDetectorRef.current.detect(videoRef.current);
        
        // Log detected objects
        const items = predictions.filter(p => p.score > 0.35).map(p => `${p.class}(${Math.round(p.score*100)}%)`);
        if (items.length > 0) {
          console.log('🔍 Detected:', items.join(', '));
        }
        
        // PHONE DETECTION
        const phone = predictions.find(p => (p.class === 'cell phone' || p.class === 'remote') && p.score > 0.35);
        if (phone) {
          phoneCount.current++;
          console.log(`📱 PHONE: ${Math.round(phone.score*100)}% (${phoneCount.current}/3)`);
          
          if (phoneCount.current >= 3) {
            recordViolation('ELECTRONIC_DEVICE');
              doTerminate('Electronic device detected');

            phoneCount.current = 0;
          }
        } else {
          phoneCount.current = 0;
        }
        
        // MULTIPLE PERSONS DETECTION
        const persons = predictions.filter(p => p.class === 'person' && p.score > 0.45);
        if (persons.length > 1) {
          multiPersonCount.current++;
          console.log(`👥 PERSONS: ${persons.length} (${multiPersonCount.current}/3)`);
          
          if (multiPersonCount.current >= 3) {
            recordViolation('MULTIPLE_PERSONS');
            multiPersonCount.current = 0;
          }
        } else {
          multiPersonCount.current = 0;
        }
        
        // BOOK DETECTION
        const book = predictions.find(p => p.class === 'book' && p.score > 0.45);
        if (book) {
          bookCount.current++;
          console.log(`📚 BOOK: ${Math.round(book.score*100)}% (${bookCount.current}/3)`);
          
          if (bookCount.current >= 3) {
            recordViolation('BOOK_DETECTED');
            bookCount.current = 0;
          }
        } else {
          bookCount.current = 0;
        }
        
      } catch (err) {
        // Silently handle errors
        if (!err.message?.includes('disposed') && !err.message?.includes('is not a function')) {
          console.error('Object detection error:', err.message);
        }
      }
      
      // Schedule next detection
      if (objectDetectionRunning.current && !isTerminated.current) {
        setTimeout(detectObjects, 2000);
      }
    };
    
    // Start detection loop with initial delay
    setTimeout(detectObjects, 1500);
    
    return () => {
      objectDetectionRunning.current = false;
    };
  }, [isStreaming, modelStatus, recordViolation]);

  // Capture screenshot
  const captureScreenshot = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !isStreaming) return null;

    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    canvas.width = 640;
    canvas.height = 480;
    context.drawImage(videoRef.current, 0, 0, 640, 480);
    
    const imageData = canvas.toDataURL('image/jpeg', 0.7);
    const timestamp = new Date().toISOString();
    
    const capture = {
      image: imageData,
      timestamp,
      id: Date.now(),
      faceDetected,
      faceCount,
      analysisStatus
    };

    setCapturedImages(prev => {
      const updated = [...prev, capture];
      return updated.length > 20 ? updated.slice(-20) : updated;
    });

    setLastCaptureTime(timestamp);
    return capture;
  }, [isStreaming, faceDetected, faceCount, analysisStatus]);

  // Periodic screenshot capture
  useEffect(() => {
    if (!isStreaming || captureInterval <= 0) return;

    const interval = setInterval(() => {
      const capture = captureScreenshot();
      if (capture) {
        console.log('📸 Capture at:', capture.timestamp);
      }
    }, captureInterval);

    return () => clearInterval(interval);
  }, [isStreaming, captureInterval, captureScreenshot]);

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    captureScreenshot,
    getCapturedImages: () => capturedImages,
    getViolations: () => violations,
    getWarningCount: () => warningCount,
    startCamera,
    stopCamera,
    isStreaming
  }), [captureScreenshot, capturedImages, violations, warningCount, startCamera, stopCamera, isStreaming]);

  // Get status color
  const getStatusColor = () => {
    if (!isStreaming) return theme.palette.error.main;
    if (warningCount >= 3) return theme.palette.error.main;
    if (warningCount >= 1) return theme.palette.warning.main;
    if (analysisStatus === 'no_face' || analysisStatus === 'multiple_faces') return theme.palette.error.main;
    if (analysisStatus === 'looking_away') return theme.palette.warning.main;
    return theme.palette.success.main;
  };

  // Get status text
  const getStatusText = () => {
    if (!isStreaming) return 'Off';
    if (modelStatus === 'loading') return 'Loading AI...';
    if (modelStatus === 'error') return 'AI Error';
    if (analysisStatus === 'multiple_faces') return 'Multiple Faces!';
    if (analysisStatus === 'no_face') return 'No Face!';
    if (analysisStatus === 'looking_away') return 'Look Here!';
    return 'Proctoring';
  };

  // Terminated screen
  if (terminated) {
    return (
      <Box sx={{ position: 'fixed', inset: 0, bgcolor: 'rgba(0,0,0,0.95)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 99999 }}>
        <Paper sx={{ p: 4, textAlign: 'center', maxWidth: 400, borderRadius: 3 }}>
          <Typography variant="h4" color="error" gutterBottom>🚫 Test Terminated</Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>Too many proctoring violations detected.</Typography>
          <Box sx={{ my: 2, textAlign: 'left', bgcolor: alpha(theme.palette.error.main, 0.1), p: 2, borderRadius: 1 }}>
            <Typography variant="body2">Total Warnings: {warningCount}/{warningsBeforeTermination}</Typography>
          </Box>
          <Alert severity="error">This incident has been recorded.</Alert>
        </Paper>
      </Box>
    );
  }

  return (
    <>
      <Paper
        elevation={4}
        sx={{
          position: 'fixed',
          ...positionStyles[position],
          zIndex: 1300,
          borderRadius: 2,
          overflow: 'hidden',
          transition: 'all 0.3s ease',
          width: isMinimized ? 48 : 200,
          backgroundColor: theme.palette.background.paper,
          border: `2px solid ${getStatusColor()}`
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 1,
            py: 0.5,
            backgroundColor: alpha(getStatusColor(), 0.1),
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Badge
              variant="dot"
              color={isStreaming ? (warningCount > 0 ? 'warning' : 'success') : 'error'}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              sx={{ '& .MuiBadge-badge': { width: 6, height: 6, minWidth: 6 } }}
            >
              {isStreaming ? (
                <VideocamIcon sx={{ fontSize: 16 }} color={warningCount > 0 ? 'warning' : 'success'} />
              ) : (
                <VideocamOffIcon sx={{ fontSize: 16 }} color="error" />
              )}
            </Badge>
            {!isMinimized && (
              <Typography variant="caption" fontWeight="bold" sx={{ fontSize: '0.6rem', color: getStatusColor() }}>
                {getStatusText()}
              </Typography>
            )}
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
            {warningCount > 0 && !isMinimized && (
              <Tooltip title={`${warningCount} warning(s) - Click to view`}>
                <Chip
                  size="small"
                  label={`${warningCount}/${warningsBeforeTermination}`}
                  color={warningCount >= 2 ? 'error' : 'warning'}
                  onClick={() => setShowViolationsDialog(true)}
                  sx={{ height: 16, fontSize: '0.55rem', cursor: 'pointer', '& .MuiChip-label': { px: 0.5 } }}
                />
              </Tooltip>
            )}
            
            {minimizable && (
              <IconButton size="small" onClick={() => setIsMinimized(!isMinimized)} sx={{ p: 0.25 }}>
                {isMinimized ? <ExpandLessIcon sx={{ fontSize: 14 }} /> : <ExpandMoreIcon sx={{ fontSize: 14 }} />}
              </IconButton>
            )}
          </Box>
        </Box>

        {/* Camera View */}
        <Collapse in={!isMinimized}>
          <Box sx={{ position: 'relative' }}>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                width: '100%',
                height: 150,
                objectFit: 'cover',
                display: isStreaming ? 'block' : 'none',
                transform: 'scaleX(-1)',
                backgroundColor: '#000'
              }}
            />
            
            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {/* Recording indicator */}
            {isStreaming && (
              <Box sx={{ position: 'absolute', top: 4, left: 4, display: 'flex', alignItems: 'center', gap: 0.25, backgroundColor: alpha('#000', 0.6), borderRadius: 0.5, px: 0.5, py: 0.125 }}>
                <RecordIcon sx={{ fontSize: 8, color: 'error.main', animation: 'pulse 1.5s infinite' }} />
                <Typography variant="caption" sx={{ color: 'white', fontSize: '0.55rem' }}>REC</Typography>
              </Box>
            )}

            {/* AI Status */}
            {isStreaming && (
              <Box sx={{ position: 'absolute', top: 4, right: 4, display: 'flex', alignItems: 'center', gap: 0.25, backgroundColor: alpha('#000', 0.6), borderRadius: 0.5, px: 0.5, py: 0.125 }}>
                <Typography variant="caption" sx={{ color: modelStatus === 'ready' ? '#4caf50' : '#ffc107', fontSize: '0.5rem' }}>
                  {modelStatus === 'ready' ? 'AI ✓' : 'AI...'}
                </Typography>
              </Box>
            )}

            {/* Debug text */}
            {isStreaming && (
              <Box sx={{ position: 'absolute', bottom: 24, left: 4, backgroundColor: alpha('#000', 0.6), borderRadius: 0.5, px: 0.5, py: 0.125 }}>
                <Typography variant="caption" sx={{ color: '#0f0', fontFamily: 'monospace', fontSize: '0.5rem' }}>
                  {debugText}
                </Typography>
              </Box>
            )}

            {/* Face status indicator */}
            {isStreaming && (
              <Box sx={{ position: 'absolute', top: 4, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 0.25, backgroundColor: alpha('#000', 0.6), borderRadius: 0.5, px: 0.5, py: 0.125 }}>
                {faceDetected ? (
                  <>
                    <CheckCircleIcon sx={{ fontSize: 10, color: faceCount === 1 ? 'success.main' : 'error.main' }} />
                    {faceCount > 1 && <Typography variant="caption" sx={{ color: 'error.main', fontSize: '0.5rem' }}>{faceCount}</Typography>}
                  </>
                ) : (
                  <WarningIcon sx={{ fontSize: 10, color: 'warning.main' }} />
                )}
              </Box>
            )}

            {/* Warning overlay */}
            {isStreaming && analysisStatus !== 'monitoring' && analysisStatus !== 'loading' && (
              <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: alpha(analysisStatus === 'multiple_faces' || analysisStatus === 'no_face' ? theme.palette.error.main : theme.palette.warning.main, 0.9), py: 0.5, px: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                <WarningIcon sx={{ fontSize: 12, color: 'white' }} />
                <Typography variant="caption" sx={{ color: 'white', fontSize: '0.55rem', fontWeight: 'bold' }}>
                  {analysisStatus === 'no_face' ? '❌ NO FACE' : analysisStatus === 'multiple_faces' ? '❌ MULTIPLE FACES' : '⚠️ LOOK AT SCREEN'}
                </Typography>
              </Box>
            )}

            {/* Error state */}
            {!isStreaming && error && (
              <Box sx={{ p: 1.5, textAlign: 'center', backgroundColor: alpha(theme.palette.error.main, 0.05), height: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <VideocamOffIcon sx={{ fontSize: 24, color: 'text.disabled', mb: 0.5 }} />
                <Typography variant="caption" color="error" sx={{ fontSize: '0.6rem', mb: 0.5 }}>{error}</Typography>
                {showControls && (
                  <Tooltip title="Enable Camera">
                    <IconButton size="small" color="primary" onClick={startCamera} sx={{ p: 0.5, backgroundColor: alpha(theme.palette.primary.main, 0.1) }}>
                      <CameraAltIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            )}

            {/* Loading state */}
            {!isStreaming && !error && (
              <Box sx={{ p: 1.5, textAlign: 'center', backgroundColor: alpha(theme.palette.info.main, 0.05), height: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <VideocamIcon sx={{ fontSize: 24, color: 'text.disabled', mb: 0.5 }} />
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem' }}>Starting camera...</Typography>
              </Box>
            )}
          </Box>

          {/* Footer */}
          {isStreaming && (
            <Box sx={{ px: 1, py: 0.375, backgroundColor: warningCount > 0 ? alpha(theme.palette.warning.main, 0.1) : alpha(theme.palette.background.default, 0.5), borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.5rem' }}>
                {lastCaptureTime ? new Date(lastCaptureTime).toLocaleTimeString() : 'Monitoring'}
              </Typography>
              <Typography variant="caption" color={warningCount >= 2 ? 'error' : warningCount >= 1 ? 'warning.main' : 'success.main'} sx={{ fontSize: '0.5rem', fontWeight: 'bold' }}>
                ⚠ {warningCount}/{warningsBeforeTermination}
              </Typography>
            </Box>
          )}
        </Collapse>

        {/* Minimized state */}
        {isMinimized && (
          <Box sx={{ p: 0.5, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Badge badgeContent={warningCount > 0 ? warningCount : null} color="error" anchorOrigin={{ vertical: 'top', horizontal: 'right' }} sx={{ '& .MuiBadge-badge': { fontSize: '0.5rem', height: 12, minWidth: 12 } }}>
              {isStreaming ? <VideocamIcon sx={{ fontSize: 18 }} color={warningCount > 0 ? 'warning' : 'success'} /> : <VideocamOffIcon sx={{ fontSize: 18 }} color="error" />}
            </Badge>
          </Box>
        )}

        <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }`}</style>
      </Paper>

      {/* Warning Snackbar */}
      <Snackbar open={showAlertSnackbar} autoHideDuration={4000} onClose={() => setShowAlertSnackbar(false)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }} TransitionComponent={Slide}>
        <Alert severity={currentAlert?.severity === 'high' ? 'error' : 'warning'} variant="filled" onClose={() => setShowAlertSnackbar(false)} sx={{ minWidth: 350, boxShadow: 6 }}>
          <Box>
            <Typography variant="subtitle2" fontWeight="bold">{currentAlert?.title}</Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>{currentAlert?.message}</Typography>
            <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', mt: 0.5 }}>Warning {warningCount} of {warningsBeforeTermination}</Typography>
          </Box>
        </Alert>
      </Snackbar>

      {/* Violations Dialog */}
      <Dialog open={showViolationsDialog} onClose={() => setShowViolationsDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningIcon color="warning" />
          Proctoring Warnings ({warningCount}/{warningsBeforeTermination})
        </DialogTitle>
        <DialogContent dividers>
          {violations.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <CheckCircleIcon sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
              <Typography color="text.secondary">No warnings recorded</Typography>
            </Box>
          ) : (
            <List dense>
              {violations.map((violation, index) => {
                const IconComponent = violation.icon || WarningIcon;
                return (
                  <ListItem key={violation.id} sx={{ borderRadius: 1, mb: 1, backgroundColor: alpha(violation.color || theme.palette.warning.main, 0.1), border: `1px solid ${alpha(violation.color || theme.palette.warning.main, 0.3)}` }}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <IconComponent sx={{ color: violation.color }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Typography variant="subtitle2">{violation.title}</Typography><Chip size="small" label={`#${index + 1}`} sx={{ height: 18, fontSize: '0.6rem' }} /></Box>}
                      secondary={<><Typography variant="body2" color="text.secondary">{violation.message}</Typography><Typography variant="caption" color="text.disabled">{new Date(violation.timestamp).toLocaleString()}</Typography></>}
                    />
                  </ListItem>
                );
              })}
            </List>
          )}
          
          {warningCount >= 2 && (
            <Alert severity="error" sx={{ mt: 2 }}>
              <Typography variant="body2"><strong>Warning:</strong> You have {warningCount} warnings. At {warningsBeforeTermination} warnings, your test will be automatically terminated.</Typography>
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowViolationsDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
});

ProctorCamera.displayName = 'ProctorCamera';

export default ProctorCamera;