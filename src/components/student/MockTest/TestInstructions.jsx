// src/components/student/MockTest/TestInstructions.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Container,
  Paper,
  useTheme,
  alpha,
  Chip,
  CircularProgress,
  Alert,
  Divider,
  Checkbox,
  FormControlLabel,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  Code as CodeIcon,
  Calculate as CalculateIcon,
  MenuBook as MenuBookIcon,
  Timer as TimerIcon,
  PlayArrow as PlayArrowIcon,
  Videocam as VideocamIcon,
  VideocamOff as VideocamOffIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Security as SecurityIcon,
  Assignment as AssignmentIcon,
  Rule as RuleIcon,
  Laptop as LaptopIcon,
  FiberManualRecord as RecordIcon,
  ArrowBack as ArrowBackIcon,
  Face as FaceIcon,
  LightMode as LightModeIcon,
  Block as BlockIcon,
  VolumeUp as VolumeUpIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';

const TestInstructions = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Get test data from navigation state
  const { testData, testConfig } = location.state || {};

  const isDevTest = testConfig?.user_type === 'dev';

const testMeta = isDevTest
  ? {
      totalQuestions: 25,
      totalTime: 62,
      sectionsCount: 3,
      sections: [
        { name: 'Aptitude', count: 10, totalTime: '20 min', icon: CalculateIcon, color: '#2196f3' },
        { name: ' MCQs', count: 10, totalTime: '20 min', icon: MenuBookIcon, color: '#9c27b0' },
        { name: 'Coding', count: 5, totalTime: '25 min', icon: CodeIcon, color: '#f44336' }
      ]
    }
  : {
      totalQuestions: 30,
      totalTime: 45,
      sectionsCount: 2,
      sections: [
        { name: 'Aptitude', count: 10, totalTime: '20 min', icon: CalculateIcon, color: '#2196f3' },
        { name: 'MCQs', count: 20, totalTime: '25 min', icon: MenuBookIcon, color: '#9c27b0' }
      ]
    };


  // States
  const [cameraStatus, setCameraStatus] = useState('pending'); // 'pending', 'checking', 'granted', 'denied', 'error'
  const [cameraError, setCameraError] = useState('');
  const [agreedToRules, setAgreedToRules] = useState(false);
  const [agreedToProctoring, setAgreedToProctoring] = useState(false);
  const [loading, setLoading] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [systemChecks, setSystemChecks] = useState({
    browser: { status: 'pending', message: '' },
    camera: { status: 'pending', message: '' },
    internet: { status: 'pending', message: '' },
    fullscreen: { status: 'pending', message: '' }
  });

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Redirect if no test data
  useEffect(() => {
    if (!testData) {
      navigate('/student/mock-tests/start');
    }
  }, [testData, navigate]);

  // Run system checks when component mounts
  useEffect(() => {
    runSystemChecks();
  }, []);

  const runSystemChecks = async () => {
    // Check browser compatibility
    setSystemChecks(prev => ({
      ...prev,
      browser: { status: 'checking', message: 'Checking browser...' }
    }));
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const isChrome = /Chrome/.test(navigator.userAgent);
    const isFirefox = /Firefox/.test(navigator.userAgent);
    const isEdge = /Edg/.test(navigator.userAgent);
    const isSafari = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
    
    setSystemChecks(prev => ({
      ...prev,
      browser: { 
        status: 'passed', 
        message: `${isChrome ? 'Chrome' : isFirefox ? 'Firefox' : isEdge ? 'Edge' : isSafari ? 'Safari' : 'Browser'} detected` 
      }
    }));

    // Check internet connection
    setSystemChecks(prev => ({
      ...prev,
      internet: { status: 'checking', message: 'Checking internet...' }
    }));
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setSystemChecks(prev => ({
      ...prev,
      internet: { 
        status: navigator.onLine ? 'passed' : 'failed', 
        message: navigator.onLine ? 'Connected' : 'No internet connection' 
      }
    }));

    // Check fullscreen support
    setSystemChecks(prev => ({
      ...prev,
      fullscreen: { status: 'checking', message: 'Checking fullscreen...' }
    }));
    
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const fullscreenSupported = document.fullscreenEnabled || 
                                document.webkitFullscreenEnabled || 
                                document.mozFullScreenEnabled ||
                                document.msFullscreenEnabled;
    
    setSystemChecks(prev => ({
      ...prev,
      fullscreen: { 
        status: fullscreenSupported ? 'passed' : 'warning', 
        message: fullscreenSupported ? 'Supported' : 'Not fully supported' 
      }
    }));
  };

  const startCamera = useCallback(async () => {
    setCameraStatus('checking');
    setCameraError('');
    setVideoReady(false);
    
    setSystemChecks(prev => ({
      ...prev,
      camera: { status: 'checking', message: 'Requesting camera access...' }
    }));

    try {
      // Stop any existing stream first
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640, min: 320 },
          height: { ideal: 480, min: 240 },
          facingMode: 'user',
          frameRate: { ideal: 30, min: 15 }
        },
        audio: false
      });

      streamRef.current = stream;

      // Wait for video element to be ready
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Add event listeners for video ready state
        videoRef.current.onloadedmetadata = () => {
          console.log('Video metadata loaded');
          videoRef.current.play()
            .then(() => {
              console.log('Video playing successfully');
              setVideoReady(true);
              setCameraStatus('granted');
              setSystemChecks(prev => ({
                ...prev,
                camera: { status: 'passed', message: 'Camera working' }
              }));
            })
            .catch(err => {
              console.error('Video play error:', err);
              setCameraError('Failed to play video stream');
              setCameraStatus('error');
            });
        };

        videoRef.current.onerror = (err) => {
          console.error('Video element error:', err);
          setCameraError('Video element error');
          setCameraStatus('error');
        };
      }

    } catch (err) {
      console.error('Camera error:', err);
      
      let errorMessage = 'Failed to access camera';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage = 'Camera permission denied. Please allow camera access in your browser settings.';
        setCameraStatus('denied');
      } else if (err.name === 'NotFoundError') {
        errorMessage = 'No camera found. Please connect a camera.';
        setCameraStatus('error');
      } else if (err.name === 'NotReadableError') {
        errorMessage = 'Camera is being used by another application. Please close other apps using the camera.';
        setCameraStatus('error');
      } else if (err.name === 'OverconstrainedError') {
        errorMessage = 'Camera constraints not supported. Trying with basic settings...';
        // Try again with basic constraints
        try {
          const basicStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          streamRef.current = basicStream;
          if (videoRef.current) {
            videoRef.current.srcObject = basicStream;
            await videoRef.current.play();
            setVideoReady(true);
            setCameraStatus('granted');
            setSystemChecks(prev => ({
              ...prev,
              camera: { status: 'passed', message: 'Camera working (basic mode)' }
            }));
            return;
          }
        } catch (basicErr) {
          errorMessage = 'Failed to access camera with any settings.';
          setCameraStatus('error');
        }
      } else {
        setCameraStatus('error');
      }
      
      setCameraError(errorMessage);
      setSystemChecks(prev => ({
        ...prev,
        camera: { status: 'failed', message: errorMessage }
      }));
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        console.log('Track stopped:', track.kind);
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setVideoReady(false);
  }, []);

  const retryCamera = useCallback(() => {
    stopCamera();
    setTimeout(() => {
      startCamera();
    }, 500);
  }, [stopCamera, startCamera]);

  const handleStartExam = () => {
    if (!agreedToRules || !agreedToProctoring || cameraStatus !== 'granted') {
      return;
    }

    setLoading(true);

    // Stop the preview stream - the test page will create its own
    stopCamera();

    const testType = testConfig?.user_type || 'dev';
    const testRoute = testType === 'dev' 
    
    ? '/student/mock-tests/developer-test' 
    : '/student/mock-tests/non-developer-test';

    // Navigate to test with all data
    navigate(testRoute, {
      state: {
        testData,
        testConfig,
        proctorEnabled: true,
        instructionsAccepted: true,
        startTime: Date.now()
      }
    });
  };

  const handleBack = () => {
    stopCamera();
    navigate('/student/mock-tests/start');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'passed':
        return <CheckCircleIcon color="success" />;
      case 'failed':
        return <ErrorIcon color="error" />;
      case 'warning':
        return <WarningIcon color="warning" />;
      case 'checking':
        return <CircularProgress size={20} />;
      default:
        return <InfoIcon color="disabled" />;
    }
  };

  const allChecksPass = systemChecks.browser.status === 'passed' &&
                        systemChecks.camera.status === 'passed' &&
                        systemChecks.internet.status === 'passed';

  const canStartExam = allChecksPass && agreedToRules && agreedToProctoring && cameraStatus === 'granted';


  {testMeta.sections.map((section, index) => (
  <Chip
    key={index}
    icon={React.createElement(section.icon, { sx: { fontSize: 16 } })}
    label={`${section.name}: ${section.count}Q (${section.totalTime})`}
    sx={{
      backgroundColor: alpha(section.color, 0.1),
      color: section.color,
      fontWeight: 500
    }}
  />
))}


  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          mb: 4, 
          borderRadius: 3,
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)}, ${alpha(theme.palette.secondary.main, 0.1)})`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                color: theme.palette.primary.main
              }}
            >
              <AssignmentIcon sx={{ fontSize: 32 }} />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight="bold">
                Test Instructions
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Please read carefully before starting your exam
              </Typography>
            </Box>
          </Box>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={handleBack}
          >
            Back to Tests
          </Button>
        </Box>
      </Paper>

      {/* Main Content - Two Column Layout */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            lg: '1fr 400px'
          },
          gap: 3,
          width: '100%'
        }}
      >
        {/* Left Column - Instructions */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Test Overview */}
          <Card elevation={2} sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <InfoIcon color="primary" />
                Test Overview
              </Typography>
              
              <Box
  sx={{
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 2,
    mb: 3
  }}
>
  {/* Questions */}
  <Paper
    elevation={0}
    sx={{
      p: 2,
      textAlign: 'center',
      backgroundColor: alpha(theme.palette.primary.main, 0.05),
      borderRadius: 2
    }}
  >
    <Typography variant="h3" fontWeight="bold" color="primary">
      {testMeta.totalQuestions}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      Questions
    </Typography>
  </Paper>

  {/* Time */}
  <Paper
    elevation={0}
    sx={{
      p: 2,
      textAlign: 'center',
      backgroundColor: alpha(theme.palette.secondary.main, 0.05),
      borderRadius: 2
    }}
  >
    <Typography variant="h3" fontWeight="bold" color="secondary">
      {testMeta.totalTime}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      Minutes
    </Typography>
  </Paper>

  {/* Sections */}
  <Paper
    elevation={0}
    sx={{
      p: 2,
      textAlign: 'center',
      backgroundColor: alpha(theme.palette.success.main, 0.05),
      borderRadius: 2
    }}
  >
    <Typography variant="h3" fontWeight="bold" color="success.main">
      {testMeta.sectionsCount}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      Sections
    </Typography>
  </Paper>
</Box>


              {/* Section Breakdown */}
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                Section Breakdown:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {testMeta.sections.map((section, index) => (
                  <Chip
                    key={index}
                    icon={React.createElement(section.icon, { sx: { fontSize: 16 } })}
                    label={`${section.name}: ${section.count}Q (${section.totalTime})`}
                    sx={{
                      backgroundColor: alpha(section.color, 0.1),
                      color: section.color,
                      fontWeight: 500
                    }}
                  />
                ))}
              </Box>
            </CardContent>
          </Card>

          {/* Exam Rules */}
          <Card elevation={2} sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <RuleIcon color="warning" />
                Exam Rules
              </Typography>

              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="success" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Each question has a time limit"
                    secondary="Answer before the timer runs out, auto-submit on timeout"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="success" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="You can go back to previous questions"
                    secondary="Review your answer carefully before submitting"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="success" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Complete each section before moving to next"
                    secondary="Aptitude → Theory → Coding"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <WarningIcon color="warning" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Do not refresh or close the browser"
                    secondary="You may lose your progress"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <WarningIcon color="warning" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Do not switch tabs or windows"
                    secondary="This will be recorded as a violation"
                  />
                </ListItem>
              </List>

              <FormControlLabel
                control={
                  <Checkbox 
                    checked={agreedToRules}
                    onChange={(e) => setAgreedToRules(e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body2">
                    I have read and agree to follow all exam rules
                  </Typography>
                }
                sx={{ mt: 2 }}
              />
            </CardContent>
          </Card>

          {/* Proctoring Guidelines */}
          <Card elevation={2} sx={{ borderRadius: 3, border: `2px solid ${alpha(theme.palette.error.main, 0.2)}` }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1, color: 'error.main' }}>
                <SecurityIcon />
                Proctoring Guidelines
              </Typography>

              <Alert severity="info" sx={{ mb: 2 }}>
                This is a proctored exam. Your camera will be active throughout the test.
              </Alert>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                  gap: 2
                }}
              >
                <Paper elevation={0} sx={{ p: 2, backgroundColor: alpha(theme.palette.success.main, 0.05), borderRadius: 2, height: '100%' }}>
                  <Typography variant="subtitle2" fontWeight="bold" color="success.main" sx={{ mb: 1 }}>
                    ✓ Do's
                  </Typography>
                  <List dense disablePadding>
                    <ListItem disableGutters sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <FaceIcon fontSize="small" color="success" />
                      </ListItemIcon>
                      <ListItemText primary="Keep your face visible" primaryTypographyProps={{ variant: 'body2' }} />
                    </ListItem>
                    <ListItem disableGutters sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <LightModeIcon fontSize="small" color="success" />
                      </ListItemIcon>
                      <ListItemText primary="Ensure good lighting" primaryTypographyProps={{ variant: 'body2' }} />
                    </ListItem>
                    <ListItem disableGutters sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <LaptopIcon fontSize="small" color="success" />
                      </ListItemIcon>
                      <ListItemText primary="Stay in front of camera" primaryTypographyProps={{ variant: 'body2' }} />
                    </ListItem>
                    <ListItem disableGutters sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <VolumeUpIcon fontSize="small" color="success" />
                      </ListItemIcon>
                      <ListItemText primary="Keep environment quiet" primaryTypographyProps={{ variant: 'body2' }} />
                    </ListItem>
                  </List>
                </Paper>
                <Paper elevation={0} sx={{ p: 2, backgroundColor: alpha(theme.palette.error.main, 0.05), borderRadius: 2, height: '100%' }}>
                  <Typography variant="subtitle2" fontWeight="bold" color="error.main" sx={{ mb: 1 }}>
                    ✗ Don'ts
                  </Typography>
                  <List dense disablePadding>
                    <ListItem disableGutters sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <BlockIcon fontSize="small" color="error" />
                      </ListItemIcon>
                      <ListItemText primary="Don't cover the camera" primaryTypographyProps={{ variant: 'body2' }} />
                    </ListItem>
                    <ListItem disableGutters sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <BlockIcon fontSize="small" color="error" />
                      </ListItemIcon>
                      <ListItemText primary="Don't look away frequently" primaryTypographyProps={{ variant: 'body2' }} />
                    </ListItem>
                    <ListItem disableGutters sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <BlockIcon fontSize="small" color="error" />
                      </ListItemIcon>
                      <ListItemText primary="Don't use other devices" primaryTypographyProps={{ variant: 'body2' }} />
                    </ListItem>
                    <ListItem disableGutters sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <BlockIcon fontSize="small" color="error" />
                      </ListItemIcon>
                      <ListItemText primary="Don't talk to others" primaryTypographyProps={{ variant: 'body2' }} />
                    </ListItem>
                  </List>
                </Paper>
              </Box>

              <FormControlLabel
                control={
                  <Checkbox 
                    checked={agreedToProctoring}
                    onChange={(e) => setAgreedToProctoring(e.target.checked)}
                    color="error"
                  />
                }
                label={
                  <Typography variant="body2">
                    I understand that I will be monitored and agree to proctoring terms
                  </Typography>
                }
                sx={{ mt: 2 }}
              />
            </CardContent>
          </Card>
        </Box>

        {/* Right Column - System Check & Camera (Fixed Width) */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* System Check */}
          <Card elevation={2} sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <LaptopIcon color="primary" />
                System Check
              </Typography>

              <List dense>
                <ListItem sx={{ py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    {getStatusIcon(systemChecks.browser.status)}
                  </ListItemIcon>
                  <ListItemText 
                    primary="Browser"
                    secondary={systemChecks.browser.message || 'Checking...'}
                    primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                    secondaryTypographyProps={{ variant: 'caption' }}
                  />
                </ListItem>
                <ListItem sx={{ py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    {getStatusIcon(systemChecks.internet.status)}
                  </ListItemIcon>
                  <ListItemText 
                    primary="Internet"
                    secondary={systemChecks.internet.message || 'Checking...'}
                    primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                    secondaryTypographyProps={{ variant: 'caption' }}
                  />
                </ListItem>
                <ListItem sx={{ py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    {getStatusIcon(systemChecks.camera.status)}
                  </ListItemIcon>
                  <ListItemText 
                    primary="Camera"
                    secondary={systemChecks.camera.message || 'Click button to check'}
                    primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                    secondaryTypographyProps={{ variant: 'caption' }}
                  />
                </ListItem>
                <ListItem sx={{ py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    {getStatusIcon(systemChecks.fullscreen.status)}
                  </ListItemIcon>
                  <ListItemText 
                    primary="Fullscreen"
                    secondary={systemChecks.fullscreen.message || 'Checking...'}
                    primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                    secondaryTypographyProps={{ variant: 'caption' }}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          {/* Camera Setup */}
          <Card 
            elevation={2} 
            sx={{ 
              borderRadius: 3, 
              border: cameraStatus === 'granted' 
                ? `2px solid ${theme.palette.success.main}` 
                : `2px solid ${theme.palette.grey[300]}` 
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <VideocamIcon color={cameraStatus === 'granted' ? 'success' : 'primary'} />
                Camera Setup
                {cameraStatus === 'granted' && videoReady && (
                  <Chip 
                    label="Ready" 
                    size="small" 
                    color="success" 
                    icon={<CheckCircleIcon />}
                    sx={{ ml: 'auto' }}
                  />
                )}
              </Typography>

              {/* Camera Preview - Compact Size */}
              <Paper
                elevation={0}
                sx={{
                  width: '100%',
                  height: 200,
                  mb: 2,
                  borderRadius: 2,
                  overflow: 'hidden',
                  backgroundColor: '#1a1a2e',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}
              >
                {/* Video Element - Always rendered but hidden when not ready */}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: 'scaleX(-1)',
                    display: videoReady ? 'block' : 'none'
                  }}
                />

                {/* Preview indicator when video is ready */}
                {videoReady && cameraStatus === 'granted' && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 8,
                      left: 8,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      backgroundColor: alpha('#000', 0.7),
                      borderRadius: 1,
                      px: 1,
                      py: 0.25
                    }}
                  >
                    <RecordIcon 
                      sx={{ 
                        fontSize: 10, 
                        color: 'success.main', 
                        animation: 'pulse 1.5s infinite' 
                      }} 
                    />
                    <Typography variant="caption" sx={{ color: 'white', fontSize: '0.65rem' }}>
                      PREVIEW
                    </Typography>
                  </Box>
                )}

                {/* Face detection indicator */}
                {videoReady && cameraStatus === 'granted' && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      backgroundColor: alpha('#000', 0.7),
                      borderRadius: 1,
                      px: 0.75,
                      py: 0.25
                    }}
                  >
                    <CheckCircleIcon sx={{ fontSize: 12, color: 'success.main' }} />
                  </Box>
                )}

                {/* Loading state */}
                {cameraStatus === 'checking' && (
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <CircularProgress size={32} sx={{ color: 'white', mb: 1 }} />
                    <Typography variant="caption" sx={{ color: 'grey.400', display: 'block' }}>
                      Accessing camera...
                    </Typography>
                  </Box>
                )}

                {/* Pending state - camera not started */}
                {cameraStatus === 'pending' && (
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <VideocamOffIcon sx={{ fontSize: 40, color: 'grey.600', mb: 0.5 }} />
                    <Typography variant="caption" sx={{ color: 'grey.400', display: 'block' }}>
                      Click "Enable Camera" to start
                    </Typography>
                  </Box>
                )}

                {/* Error/Denied state */}
                {(cameraStatus === 'error' || cameraStatus === 'denied') && !videoReady && (
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <VideocamOffIcon sx={{ fontSize: 40, color: 'error.main', mb: 0.5 }} />
                    <Typography variant="caption" sx={{ color: 'grey.400', display: 'block' }}>
                      Camera access failed
                    </Typography>
                  </Box>
                )}
              </Paper>

              {/* Camera Error */}
              {cameraError && (
                <Alert 
                  severity="error" 
                  sx={{ mb: 2, py: 0.5 }}
                  action={
                    <Button color="inherit" size="small" onClick={retryCamera} startIcon={<RefreshIcon />}>
                      Retry
                    </Button>
                  }
                >
                  <Typography variant="caption">{cameraError}</Typography>
                </Alert>
              )}

              {/* Camera Tips */}
              {cameraStatus !== 'granted' && !cameraError && (
                <Alert severity="info" sx={{ mb: 2, py: 0.5 }}>
                  <Typography variant="caption">
                    Position yourself with good lighting. Face should be visible.
                  </Typography>
                </Alert>
              )}

              {/* Camera Button */}
              {cameraStatus !== 'granted' && (
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={cameraStatus === 'checking' ? <CircularProgress size={18} color="inherit" /> : <VideocamIcon />}
                  onClick={startCamera}
                  disabled={cameraStatus === 'checking'}
                  sx={{ py: 1.25 }}
                >
                  {cameraStatus === 'checking' ? 'Checking...' : 'Enable Camera'}
                </Button>
              )}

              {/* Retry button when granted but video not ready */}
              {cameraStatus === 'granted' && !videoReady && (
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<RefreshIcon />}
                  onClick={retryCamera}
                  sx={{ py: 1.25 }}
                >
                  Retry Camera
                </Button>
              )}

              {cameraStatus === 'granted' && videoReady && (
                <Alert severity="success" sx={{ py: 0.5 }}>
                  <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <CheckCircleIcon fontSize="small" />
                    Camera ready! You're all set.
                  </Typography>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Start Exam Button */}
          <Card 
            elevation={3} 
            sx={{ 
              borderRadius: 3, 
              backgroundColor: canStartExam 
                ? alpha(theme.palette.success.main, 0.05) 
                : alpha(theme.palette.grey[500], 0.05) 
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              {!canStartExam && (
                <Alert severity="warning" sx={{ mb: 2, py: 0.5 }}>
                  <Typography variant="caption" component="div">
                    Please complete:
                    <ul style={{ margin: '4px 0 0 0', paddingLeft: '16px' }}>
                      {cameraStatus !== 'granted' && <li>Enable camera</li>}
                      {cameraStatus === 'granted' && !videoReady && <li>Wait for camera</li>}
                      {!agreedToRules && <li>Accept exam rules</li>}
                      {!agreedToProctoring && <li>Accept proctoring</li>}
                    </ul>
                  </Typography>
                </Alert>
              )}

              <Button
                variant="contained"
                color="success"
                fullWidth
                size="large"
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <PlayArrowIcon />}
                onClick={handleStartExam}
                disabled={!canStartExam || loading}
                sx={{
                  py: 1.5,
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  borderRadius: 2,
                  boxShadow: canStartExam ? theme.shadows[4] : 'none',
                  '&:hover': {
                    transform: canStartExam ? 'translateY(-2px)' : 'none',
                    boxShadow: canStartExam ? theme.shadows[8] : 'none'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                {loading ? 'Starting...' : 'Start Exam'}
              </Button>

              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 1.5 }}>
                By starting, you confirm you're ready for the exam
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* CSS for animations */}
      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.3; }
          }
        `}
      </style>
    </Container>
  );
};

export default TestInstructions;

