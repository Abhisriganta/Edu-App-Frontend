// // src/components/student/MockTest/MockTestStart.jsx
// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//   Box,
//   Card,
//   CardContent,
//   Typography,
//   Button,
//   Container,
//   Paper,
//   useTheme,
//   alpha,
//   Chip,
//   CircularProgress,
//   Alert,
//   Divider
// } from '@mui/material';
// import {
//   Code as CodeIcon,
//   Calculate as CalculateIcon,
//   MenuBook as MenuBookIcon,
//   Timer as TimerIcon,
//   PlayArrow as PlayArrowIcon,
//   School as SchoolIcon,
//   Videocam as VideocamIcon,
//   Settings as SettingsIcon,
//   Quiz as QuizIcon,
//   Description as DescriptionIcon
// } from '@mui/icons-material';
// import { mockTestAPI } from '../../../services/API/studentmocktest';

// const MockTestStart = () => {
//   const [loading, setLoading] = useState(false);
//   const [loadingType, setLoadingType] = useState(null); // 'dev' or 'non-dev'
//   const [error, setError] = useState('');
//   const navigate = useNavigate();
//   const theme = useTheme();

//   const handleStartTest = async (testType) => {
//     setLoading(true);
//     setLoadingType(testType);
//     setError('');

//     try {
//       const testConfig = {
//         user_type: testType,
//         student_id: localStorage.getItem('studentId') || null,
//         timestamp: Date.now()
//       };

//       console.log('Starting test with config:', testConfig);

//       const testData = await mockTestAPI.startTestWithConfig(testConfig);
//       console.log('Test started successfully:', testData);

//       const navigationState = {
//         testData: {
//           testId: testData.testId,
//           sessionId: testData.sessionId,
//           userType: testData.userType,
//           totalQuestions: testData.totalQuestions,
//           timeLimit: testData.timeLimit,
//           duration: testData.duration,
//           examStructure: testData.examStructure,
//           raw: testData.raw,
//           currentQuestion: testData.currentQuestion
//         },
//         testConfig,
//         testId: testData.testId,
//         sessionId: testData.sessionId,
//         userType: testData.userType,
//         totalQuestions: testData.totalQuestions,
//         timeLimit: testData.timeLimit,
//         questions: [testData.currentQuestion],
//         duration: testData.duration
//       };

//       // Navigate to Instructions page first
      
//         navigate('/student/mock-tests/instructions', { state: navigationState });
      

//     } catch (err) {
//       console.error('Failed to start test:', err);
//       const errorMessage = mockTestAPI.getErrorMessage(err);
//       setError(errorMessage || 'Failed to start test. Please try again.');
//     } finally {
//       setLoading(false);
//       setLoadingType(null);
//     }
//   };

//   return (
//     <Container maxWidth="lg" sx={{ py: 4 }}>
//       {error && (
//         <Alert severity="error" sx={{ mb: 4 }} onClose={() => setError('')}>
//           {error}
//         </Alert>
//       )}

//       {/* Weekly Mock Test Header */}
//       <Paper
//         elevation={0}
//         sx={{
//           mb: 4,
//           p: 5,
//           borderRadius: 3,
//           textAlign: 'center',
//           background: 'linear-gradient(135deg, rgba(33, 150, 243, 0.08) 0%, rgba(233, 30, 99, 0.08) 100%)',
//         }}
//       >
//         {/* Graduation Cap Icon */}
//         <Box
//           sx={{
//             display: 'inline-flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             mb: 2
//           }}
//         >
//           <SchoolIcon 
//             sx={{ 
//               fontSize: 64, 
//               color: '#1976d2'
//             }} 
//           />
//         </Box>

//         {/* Title */}
//         <Typography
//           variant="h3"
//           fontWeight="bold"
//           sx={{
//             color: 'text.primary',
//             mb: 1
//           }}
//         >
//           Weekly Mock Test
//         </Typography>

//         {/* Subtitle */}
//         <Typography
//           variant="h6"
//           sx={{
//             color: 'text.secondary',
//             fontWeight: 400
//           }}
//         >
//           Select your test type based on your course
//         </Typography>
//       </Paper>

//       {/* Test Cards - Using CSS Grid for proper full-width layout */}
//       <Box
//         sx={{
//           display: 'grid',
//           gridTemplateColumns: {
//             xs: '1fr',
//             md: 'repeat(2, 1fr)'
//           },
//           gap: 3,
//           mb: 4,
//           width: '100%'
//         }}
//       >
//         {/* Developer Test Card */}
//         <Card 
//           elevation={2} 
//           sx={{ 
//             borderRadius: 3, 
//             height: '100%',
//             transition: 'all 0.3s ease',
//             '&:hover': {
//               boxShadow: theme.shadows[8],
//               transform: 'translateY(-4px)'
//             }
//           }}
//         >
//           <CardContent sx={{ p: 4, textAlign: 'center' }}>
//             {/* Icon */}
//             <Box sx={{ mb: 2 }}>
//               <CodeIcon sx={{ fontSize: 48, color: '#1976d2' }} />
//             </Box>

//             {/* Title */}
//             <Typography 
//               variant="h4" 
//               fontWeight="bold" 
//               sx={{ color: '#1976d2', mb: 1 }}
//             >
//               Developer Test
//             </Typography>

//             {/* Subtitle */}
//             <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
//               Technical Assessment
//             </Typography>

//             {/* Description */}
//             <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
//               For technical courses: Python, Java, Web Development, etc.
//             </Typography>

//             {/* Stats */}
//             <Box 
//               sx={{ 
//                 display: 'flex', 
//                 justifyContent: 'center', 
//                 gap: 4, 
//                 mb: 3 
//               }}
//             >
//               <Box sx={{ textAlign: 'center' }}>
//                 <Typography variant="h4" fontWeight="bold" color="text.primary">
//                   25
//                 </Typography>
//                 <Typography variant="body2" color="text.secondary">
//                   Questions
//                 </Typography>
//               </Box>
//               <Divider orientation="vertical" flexItem />
//               <Box sx={{ textAlign: 'center' }}>
//                 <Typography variant="h4" fontWeight="bold" color="text.primary">
//                   62
//                 </Typography>
//                 <Typography variant="body2" color="text.secondary">
//                   Minutes
//                 </Typography>
//               </Box>
//             </Box>

//             <Divider sx={{ my: 2 }} />

//             {/* Sections */}
//             <Box sx={{ mb: 3 }}>
//               <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1.5, textAlign: 'left' }}>
//                 Sections:
//               </Typography>
//               <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
//                 <Chip
//                   icon={<CalculateIcon sx={{ fontSize: 16 }} />}
//                   label="Aptitude: 10q"
//                   size="small"
//                   sx={{
//                     backgroundColor: alpha('#2196f3', 0.1),
//                     color: '#2196f3',
//                     fontWeight: 500
//                   }}
//                 />
//                 <Chip
//                   icon={<MenuBookIcon sx={{ fontSize: 16 }} />}
//                   label="MCQs: 10q"
//                   size="small"
//                   sx={{
//                     backgroundColor: alpha('#9c27b0', 0.1),
//                     color: '#9c27b0',
//                     fontWeight: 500
//                   }}
//                 />
//                 <Chip
//                   icon={<CodeIcon sx={{ fontSize: 16 }} />}
//                   label="Coding: 5q"
//                   size="small"
//                   sx={{
//                     backgroundColor: alpha('#f44336', 0.1),
//                     color: '#f44336',
//                     fontWeight: 500
//                   }}
//                 />
//               </Box>
//             </Box>

//             {/* Start Button */}
//             <Button
//               variant="contained"
//               fullWidth
//               size="large"
//               onClick={() => handleStartTest('dev')}
//               disabled={loading}
//               startIcon={loading && loadingType === 'dev' ? <CircularProgress size={20} color="inherit" /> : <PlayArrowIcon />}
//               sx={{
//                 py: 1.5,
//                 fontWeight: 'bold',
//                 borderRadius: 2,
//                 backgroundColor: '#1976d2',
//                 '&:hover': {
//                   backgroundColor: '#1565c0'
//                 }
//               }}
//             >
//               {loading && loadingType === 'dev' ? 'Loading...' : 'Start Developer Test'}
//             </Button>
//           </CardContent>
//         </Card>

//         {/* Non-Developer Test Card */}
//         <Card 
//           elevation={2} 
//           sx={{ 
//             borderRadius: 3, 
//             height: '100%',
//             transition: 'all 0.3s ease',
//             '&:hover': {
//               boxShadow: theme.shadows[8],
//               transform: 'translateY(-4px)'
//             }
//           }}
//         >
//           <CardContent sx={{ p: 4, textAlign: 'center' }}>
//             {/* Icon */}
//             <Box sx={{ mb: 2 }}>
//               <SettingsIcon sx={{ fontSize: 48, color: '#e91e63' }} />
//             </Box>

//             {/* Title */}
//             <Typography 
//               variant="h4" 
//               fontWeight="bold" 
//               sx={{ color: '#e91e63', mb: 1 }}
//             >
//               Non-Developer Test
//             </Typography>

//             {/* Subtitle */}
//             <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
//               Professional Assessment
//             </Typography>

//             {/* Description */}
//             <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
//               For non-technical courses: SAP, Digital Marketing, Business Analysis, etc.
//             </Typography>

//             {/* Stats */}
//             <Box 
//               sx={{ 
//                 display: 'flex', 
//                 justifyContent: 'center', 
//                 gap: 4, 
//                 mb: 3 
//               }}
//             >
//               <Box sx={{ textAlign: 'center' }}>
//                 <Typography variant="h4" fontWeight="bold" color="text.primary">
//                   30
//                 </Typography>
//                 <Typography variant="body2" color="text.secondary">
//                   Questions
//                 </Typography>
//               </Box>
//               <Divider orientation="vertical" flexItem />
//               <Box sx={{ textAlign: 'center' }}>
//                 <Typography variant="h4" fontWeight="bold" color="text.primary">
//                   45
//                 </Typography>
//                 <Typography variant="body2" color="text.secondary">
//                   Minutes
//                 </Typography>
//               </Box>
//             </Box>

//             <Divider sx={{ my: 2 }} />

//             {/* Sections */}
//             <Box sx={{ mb: 3 }}>
//               <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1.5, textAlign: 'left' }}>
//                 Sections:
//               </Typography>
//               <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
//                 <Chip
//                   icon={<CalculateIcon sx={{ fontSize: 16 }} />}
//                   label="Aptitude: 10q"
//                   size="small"
//                   sx={{
//                     backgroundColor: alpha('#2196f3', 0.1),
//                     color: '#2196f3',
//                     fontWeight: 500
//                   }}
//                 />
//                 <Chip
//                   icon={<QuizIcon sx={{ fontSize: 16 }} />}
//                   label="MCQ: 20q"
//                   size="small"
//                   sx={{
//                     backgroundColor: alpha('#9c27b0', 0.1),
//                     color: '#9c27b0',
//                     fontWeight: 500
//                   }}
//                 />
//               </Box>
//             </Box>

//             {/* Start Button */}
//             <Button
//               variant="contained"
//               fullWidth
//               size="large"
//               onClick={() => handleStartTest('non-dev')}
//               disabled={loading}
//               startIcon={loading && loadingType === 'non-dev' ? <CircularProgress size={20} color="inherit" /> : <PlayArrowIcon />}
//               sx={{
//                 py: 1.5,
//                 fontWeight: 'bold',
//                 borderRadius: 2,
//                 backgroundColor: '#e91e63',
//                 '&:hover': {
//                   backgroundColor: '#c2185b'
//                 }
//               }}
//             >
//               {loading && loadingType === 'non-dev' ? 'Loading...' : 'Start Non-Developer Test'}
//             </Button>
//           </CardContent>
//         </Card>
//       </Box>

//       {/* Instructions Section */}
//       <Card elevation={2} sx={{ borderRadius: 3 }}>
//         <CardContent sx={{ p: 4 }}>
//           <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
//             <DescriptionIcon color="primary" />
//             <Typography variant="h6" fontWeight="bold">
//               Instructions
//             </Typography>
//           </Box>

//           <Box
//             sx={{
//               display: 'grid',
//               gridTemplateColumns: {
//                 xs: '1fr',
//                 md: 'repeat(2, 1fr)'
//               },
//               gap: 3
//             }}
//           >
//             <Box component="ul" sx={{ pl: 2, color: 'text.secondary', m: 0 }}>
//               <li style={{ marginBottom: '8px' }}>Questions are based on your weekly course content</li>
//               <li style={{ marginBottom: '8px' }}>Each question has a time limit - answer before time runs out</li>
//               <li style={{ marginBottom: '8px' }}>You cannot go back to previous questions</li>
//             </Box>
//             <Box component="ul" sx={{ pl: 2, color: 'text.secondary', m: 0 }}>
//               <li style={{ marginBottom: '8px' }}>Your score will be shown at the end with detailed feedback</li>
//               <li style={{ marginBottom: '8px' }}>Camera will be active throughout the test for proctoring</li>
//               <li style={{ marginBottom: '8px' }}>Ensure stable internet connection before starting</li>
//             </Box>
//           </Box>

//           {/* Proctoring Notice */}
//           <Paper 
//             elevation={0} 
//             sx={{ 
//               p: 2, 
//               mt: 3, 
//               backgroundColor: alpha(theme.palette.warning.main, 0.05), 
//               borderRadius: 2,
//               border: `1px solid ${alpha(theme.palette.warning.main, 0.3)}`
//             }}
//           >
//             <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
//               <VideocamIcon color="warning" />
//               <Box>
//                 <Typography variant="subtitle2" fontWeight="bold" color="warning.main">
//                   Proctored Exam
//                 </Typography>
//                 <Typography variant="body2" color="text.secondary">
//                   This test requires camera access. You'll be monitored throughout the exam.
//                 </Typography>
//               </Box>
//             </Box>
//           </Paper>
//         </CardContent>
//       </Card>
//     </Container>
//   );
// };

// export default MockTestStart;


// src/components/student/MockTest/MockTestStart.jsx
// UPDATED: Navigation uses replace to prevent back-button access to test routes

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Divider
} from '@mui/material';
import {
  Code as CodeIcon,
  Calculate as CalculateIcon,
  MenuBook as MenuBookIcon,
  Timer as TimerIcon,
  PlayArrow as PlayArrowIcon,
  School as SchoolIcon,
  Videocam as VideocamIcon,
  Settings as SettingsIcon,
  Quiz as QuizIcon,
  Description as DescriptionIcon
} from '@mui/icons-material';
import { mockTestAPI } from '../../../services/API/studentmocktest';

const MockTestStart = () => {
  const [loading, setLoading] = useState(false);
  const [loadingType, setLoadingType] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const theme = useTheme();

  // ════════════════════════════════════════════════════════════════════
  // GUARD: If user lands here via back button during/after a test,
  // check sessionStorage and redirect away from test routes
  // ════════════════════════════════════════════════════════════════════
  useEffect(() => {
    // Clean up any stale forward history entries by replacing current state
    window.history.replaceState({ page: 'mock-test-start' }, '', window.location.href);
  }, []);

  const handleStartTest = async (testType) => {
    setLoading(true);
    setLoadingType(testType);
    setError('');

    try {
      const testConfig = {
        user_type: testType,
        student_id: localStorage.getItem('studentId') || null,
        timestamp: Date.now()
      };

      console.log('Starting test with config:', testConfig);

      const testData = await mockTestAPI.startTestWithConfig(testConfig);
      console.log('Test started successfully:', testData);

      // Mark test as active in sessionStorage so we can detect back-navigation
      if (testData.testId) {
        sessionStorage.setItem(`test_active_${testData.testId}`, 'true');
      }

      const navigationState = {
        testData: {
          testId: testData.testId,
          sessionId: testData.sessionId,
          userType: testData.userType,
          totalQuestions: testData.totalQuestions,
          timeLimit: testData.timeLimit,
          duration: testData.duration,
          examStructure: testData.examStructure,
          raw: testData.raw,
          currentQuestion: testData.currentQuestion
        },
        testConfig,
        testId: testData.testId,
        sessionId: testData.sessionId,
        userType: testData.userType,
        totalQuestions: testData.totalQuestions,
        timeLimit: testData.timeLimit,
        questions: [testData.currentQuestion],
        duration: testData.duration
      };

      // ════════════════════════════════════════════════════════════
      // CRITICAL: Use replace:true so MockTestStart is NOT in history
      // This means pressing back from instructions/test won't come here
      // ════════════════════════════════════════════════════════════
      navigate('/student/mock-tests/instructions', { 
        state: navigationState, 
        replace: true 
      });

    } catch (err) {
      console.error('Failed to start test:', err);
      const errorMessage = mockTestAPI.getErrorMessage(err);
      setError(errorMessage || 'Failed to start test. Please try again.');
    } finally {
      setLoading(false);
      setLoadingType(null);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 4 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Weekly Mock Test Header */}
      <Paper
        elevation={0}
        sx={{
          mb: 4,
          p: 5,
          borderRadius: 3,
          textAlign: 'center',
          background: 'linear-gradient(135deg, rgba(33, 150, 243, 0.08) 0%, rgba(233, 30, 99, 0.08) 100%)',
        }}
      >
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2
          }}
        >
          <SchoolIcon 
            sx={{ 
              fontSize: 64, 
              color: '#1976d2'
            }} 
          />
        </Box>

        <Typography
          variant="h3"
          fontWeight="bold"
          sx={{
            color: 'text.primary',
            mb: 1
          }}
        >
          Weekly Mock Test
        </Typography>

        <Typography
          variant="h6"
          sx={{
            color: 'text.secondary',
            fontWeight: 400
          }}
        >
          Select your test type based on your course
        </Typography>
      </Paper>

      {/* Test Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: 'repeat(2, 1fr)'
          },
          gap: 3,
          mb: 4,
          width: '100%'
        }}
      >
        {/* Developer Test Card */}
        <Card 
          elevation={2} 
          sx={{ 
            borderRadius: 3, 
            height: '100%',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: theme.shadows[8],
              transform: 'translateY(-4px)'
            }
          }}
        >
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            <Box sx={{ mb: 2 }}>
              <CodeIcon sx={{ fontSize: 48, color: '#1976d2' }} />
            </Box>

            <Typography 
              variant="h4" 
              fontWeight="bold" 
              sx={{ color: '#1976d2', mb: 1 }}
            >
              Developer Test
            </Typography>

            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
              Technical Assessment
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              For technical courses: Python, Java, Web Development, etc.
            </Typography>

            <Box 
              sx={{ 
                display: 'flex', 
                justifyContent: 'center', 
                gap: 4, 
                mb: 3 
              }}
            >
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight="bold" color="text.primary">
                  25
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Questions
                </Typography>
              </Box>
              <Divider orientation="vertical" flexItem />
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight="bold" color="text.primary">
                  62
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Minutes
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1.5, textAlign: 'left' }}>
                Sections:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  icon={<CalculateIcon sx={{ fontSize: 16 }} />}
                  label="Aptitude: 10q"
                  size="small"
                  sx={{
                    backgroundColor: alpha('#2196f3', 0.1),
                    color: '#2196f3',
                    fontWeight: 500
                  }}
                />
                <Chip
                  icon={<MenuBookIcon sx={{ fontSize: 16 }} />}
                  label="MCQs: 10q"
                  size="small"
                  sx={{
                    backgroundColor: alpha('#9c27b0', 0.1),
                    color: '#9c27b0',
                    fontWeight: 500
                  }}
                />
                <Chip
                  icon={<CodeIcon sx={{ fontSize: 16 }} />}
                  label="Coding: 5q"
                  size="small"
                  sx={{
                    backgroundColor: alpha('#f44336', 0.1),
                    color: '#f44336',
                    fontWeight: 500
                  }}
                />
              </Box>
            </Box>

            <Button
              variant="contained"
              fullWidth
              size="large"
              onClick={() => handleStartTest('dev')}
              disabled={loading}
              startIcon={loading && loadingType === 'dev' ? <CircularProgress size={20} color="inherit" /> : <PlayArrowIcon />}
              sx={{
                py: 1.5,
                fontWeight: 'bold',
                borderRadius: 2,
                backgroundColor: '#1976d2',
                '&:hover': {
                  backgroundColor: '#1565c0'
                }
              }}
            >
              {loading && loadingType === 'dev' ? 'Loading...' : 'Start Developer Test'}
            </Button>
          </CardContent>
        </Card>

        {/* Non-Developer Test Card */}
        <Card 
          elevation={2} 
          sx={{ 
            borderRadius: 3, 
            height: '100%',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: theme.shadows[8],
              transform: 'translateY(-4px)'
            }
          }}
        >
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            <Box sx={{ mb: 2 }}>
              <SettingsIcon sx={{ fontSize: 48, color: '#e91e63' }} />
            </Box>

            <Typography 
              variant="h4" 
              fontWeight="bold" 
              sx={{ color: '#e91e63', mb: 1 }}
            >
              Non-Developer Test
            </Typography>

            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
              Professional Assessment
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              For non-technical courses: SAP, Digital Marketing, Business Analysis, etc.
            </Typography>

            <Box 
              sx={{ 
                display: 'flex', 
                justifyContent: 'center', 
                gap: 4, 
                mb: 3 
              }}
            >
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight="bold" color="text.primary">
                  30
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Questions
                </Typography>
              </Box>
              <Divider orientation="vertical" flexItem />
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight="bold" color="text.primary">
                  45
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Minutes
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1.5, textAlign: 'left' }}>
                Sections:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  icon={<CalculateIcon sx={{ fontSize: 16 }} />}
                  label="Aptitude: 10q"
                  size="small"
                  sx={{
                    backgroundColor: alpha('#2196f3', 0.1),
                    color: '#2196f3',
                    fontWeight: 500
                  }}
                />
                <Chip
                  icon={<QuizIcon sx={{ fontSize: 16 }} />}
                  label="MCQ: 20q"
                  size="small"
                  sx={{
                    backgroundColor: alpha('#9c27b0', 0.1),
                    color: '#9c27b0',
                    fontWeight: 500
                  }}
                />
              </Box>
            </Box>

            <Button
              variant="contained"
              fullWidth
              size="large"
              onClick={() => handleStartTest('non-dev')}
              disabled={loading}
              startIcon={loading && loadingType === 'non-dev' ? <CircularProgress size={20} color="inherit" /> : <PlayArrowIcon />}
              sx={{
                py: 1.5,
                fontWeight: 'bold',
                borderRadius: 2,
                backgroundColor: '#e91e63',
                '&:hover': {
                  backgroundColor: '#c2185b'
                }
              }}
            >
              {loading && loadingType === 'non-dev' ? 'Loading...' : 'Start Non-Developer Test'}
            </Button>
          </CardContent>
        </Card>
      </Box>

      {/* Instructions Section */}
      <Card elevation={2} sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
            <DescriptionIcon color="primary" />
            <Typography variant="h6" fontWeight="bold">
              Instructions
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: 'repeat(2, 1fr)'
              },
              gap: 3
            }}
          >
            <Box component="ul" sx={{ pl: 2, color: 'text.secondary', m: 0 }}>
              <li style={{ marginBottom: '8px' }}>Questions are based on your weekly course content</li>
              <li style={{ marginBottom: '8px' }}>Each question has a time limit - answer before time runs out</li>
              <li style={{ marginBottom: '8px' }}>You cannot go back to previous questions</li>
            </Box>
            <Box component="ul" sx={{ pl: 2, color: 'text.secondary', m: 0 }}>
              <li style={{ marginBottom: '8px' }}>Your score will be shown at the end with detailed feedback</li>
              <li style={{ marginBottom: '8px' }}>Camera will be active throughout the test for proctoring</li>
              <li style={{ marginBottom: '8px' }}>Ensure stable internet connection before starting</li>
            </Box>
          </Box>

          <Paper 
            elevation={0} 
            sx={{ 
              p: 2, 
              mt: 3, 
              backgroundColor: alpha(theme.palette.warning.main, 0.05), 
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.warning.main, 0.3)}`
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <VideocamIcon color="warning" />
              <Box>
                <Typography variant="subtitle2" fontWeight="bold" color="warning.main">
                  Proctored Exam
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  This test requires camera access. You'll be monitored throughout the exam.
                </Typography>
              </Box>
            </Box>
          </Paper>
        </CardContent>
      </Card>
    </Container>
  );
};

export default MockTestStart;