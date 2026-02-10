// // src/components/student/MockTest/DeveloperTest.jsx
// // FIXED: Now properly gets and passes evaluation results from backend (like NonDeveloperTest)

// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import {
//   Box,
//   Card,
//   CardContent,
//   Typography,
//   TextField,
//   Button,
//   Container,
//   LinearProgress,
//   Paper,
//   Chip,
//   useTheme,
//   alpha,
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   Alert,
//   CircularProgress,
//   Stepper,
//   Step,
//   StepLabel,
//   StepConnector,
//   Divider,
//   Radio,
//   RadioGroup,
//   FormControlLabel,
//   FormControl,
//   List,
//   ListItem,
//   ListItemButton,
//   ListItemIcon,
//   ListItemText,
//   Badge,
//   Grid
// } from '@mui/material';
// import { styled } from '@mui/material/styles';
// import {
//   Code as CodeIcon,
//   Timer as TimerIcon,
//   CheckCircle as CheckCircleIcon,
//   Warning as WarningIcon,
//   NavigateNext as NavigateNextIcon,
//   NavigateBefore as NavigateBeforeIcon,
//   Send as SendIcon,
//   Calculate as CalculateIcon,
//   MenuBook as MenuBookIcon,
//   EmojiEvents as TrophyIcon,
//   SkipNext as SkipNextIcon,
//   Edit as EditIcon,
//   Help as HelpIcon,
//   AccessTime as AccessTimeIcon,
//   Assignment as AssignmentIcon,
//   Cancel as CancelIcon
// } from '@mui/icons-material';
// import { mockTestAPI } from '../../../services/API/studentmocktest';
// import ProctorCamera from './ProctorCamera';

// // Custom Stepper Connector
// const ColorlibConnector = styled(StepConnector)(({ theme }) => ({
//   alternativeLabel: {
//     top: 22,
//   },
//   '& .MuiStepConnector-line': {
//     height: 3,
//     border: 0,
//     backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[800] : '#eaeaf0',
//     borderRadius: 1,
//   },
//   '&.Mui-active .MuiStepConnector-line': {
//     backgroundImage: `linear-gradient(95deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
//   },
//   '&.Mui-completed .MuiStepConnector-line': {
//     backgroundImage: `linear-gradient(95deg, ${theme.palette.success.main} 0%, ${theme.palette.success.light} 100%)`,
//   },
// }));

// // Section configurations - Updated to match backend section names
// const SECTIONS = {
//   aptitude: {
//     name: 'Aptitude',
//     icon: CalculateIcon,
//     color: '#2196f3',
//     description: 'Logical reasoning & problem solving',
//     nextSection: 'mcq',
//     isMCQ: true
//   },
//   mcq: {
//     name: 'Theory',
//     icon: MenuBookIcon,
//     color: '#9c27b0',
//     description: 'Conceptual understanding',
//     nextSection: 'coding',
//     isMCQ: true
//   },
//   theory: {
//     name: 'Theory',
//     icon: MenuBookIcon,
//     color: '#9c27b0',
//     description: 'Conceptual understanding',
//     nextSection: 'coding',
//     isMCQ: true
//   },
//   coding: {
//     name: 'Coding',
//     icon: CodeIcon,
//     color: '#f44336',
//     description: 'Programming challenges',
//     nextSection: null,
//     isMCQ: false
//   }
// };

// // Helper to normalize section name (backend uses 'mcq', frontend might expect 'theory')
// const normalizeSectionName = (section) => {
//   if (section === 'theory') return 'mcq';
//   return section || 'aptitude';
// };

// const DeveloperTest = () => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const theme = useTheme();
  
//   // Extract test data from navigation state
//   const navigationState = location.state || {};
//   const testData = navigationState.testData || navigationState;
  
//   // Test configuration
//   const testId = testData?.testId || testData?.raw?.test_id || navigationState.testId;
//   const userType = testData?.userType || testData?.raw?.user_type || 'dev';
//   const totalQuestions = testData?.totalQuestions || testData?.raw?.total_questions || 25;
//   const examStructure = testData?.examStructure || testData?.raw?.exam_structure || {
//     sections: {
//       aptitude: { question_count: 10, time_per_question_sec: 90 },
//       mcq: { question_count: 10, time_per_question_sec: 90 },
//       coding: { question_count: 5, time_per_question_sec: 300 }
//     }
//   };
  
//   // Calculate total test time in seconds
//   const calculateTotalTestTime = () => {
//     const sections = examStructure?.sections || {};
//     let totalSeconds = 0;
//     Object.values(sections).forEach(section => {
//       const questionCount = section.question_count || 0;
//       const timePerQuestion = section.time_per_question_sec || 90;
//       totalSeconds += questionCount * timePerQuestion;
//     });
//     return totalSeconds || (totalQuestions * 90);
//   };

//   const totalTestTimeSeconds = calculateTotalTestTime();

//   // Initialize current question state
//   const initializeCurrentQuestion = () => {
//     if (testData?.currentQuestion) {
//       return {
//         question: testData.currentQuestion.questionHtml || '',
//         questionNumber: testData.currentQuestion.questionNumber || 1,
//         questionType: normalizeSectionName(testData.currentQuestion.questionType || 'aptitude'),
//         options: testData.currentQuestion.options || null,
//         isMCQ: testData.currentQuestion.isMcq !== undefined ? testData.currentQuestion.isMcq : true,
//         timeLimit: testData.currentQuestion.timeLimit || 90
//       };
//     } else if (testData?.raw) {
//       return {
//         question: testData.raw.question_html || '',
//         questionNumber: testData.raw.question_number || 1,
//         questionType: normalizeSectionName(testData.raw.question_type || 'aptitude'),
//         options: testData.raw.options || null,
//         isMCQ: testData.raw.is_mcq !== undefined ? testData.raw.is_mcq : true,
//         timeLimit: testData.raw.time_limit || 90
//       };
//     } else if (testData?.questionHtml || testData?.question_html) {
//       return {
//         question: testData.questionHtml || testData.question_html || '',
//         questionNumber: testData.questionNumber || testData.question_number || 1,
//         questionType: normalizeSectionName(testData.questionType || testData.question_type || 'aptitude'),
//         options: testData.options || null,
//         isMCQ: testData.isMcq !== undefined ? testData.isMcq : (testData.is_mcq !== undefined ? testData.is_mcq : true),
//         timeLimit: testData.timeLimit || testData.time_limit || 90
//       };
//     }
//     return {
//       question: '',
//       questionNumber: 1,
//       questionType: 'aptitude',
//       options: null,
//       isMCQ: true,
//       timeLimit: 90
//     };
//   };

//   // Initialize section question counts from exam structure
//   const initializeSectionCounts = () => {
//     const sections = examStructure?.sections || {};
//     return {
//       aptitude: { 
//         answered: 0, 
//         total: sections.aptitude?.question_count || 10 
//       },
//       mcq: { 
//         answered: 0, 
//         total: sections.mcq?.question_count || sections.theory?.question_count || 10 
//       },
//       coding: { 
//         answered: 0, 
//         total: sections.coding?.question_count || 5 
//       }
//     };
//   };

//   const [currentQuestion, setCurrentQuestion] = useState(initializeCurrentQuestion);
//   const [answer, setAnswer] = useState('');
//   const [selectedOption, setSelectedOption] = useState('');
//   const [timeLeft, setTimeLeft] = useState(currentQuestion.timeLimit);
//   const [showSubmitDialog, setShowSubmitDialog] = useState(false);
//   const [showSectionCompleteDialog, setShowSectionCompleteDialog] = useState(false);
//   const [submitting, setSubmitting] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [testCompleted, setTestCompleted] = useState(false);
//   const [results, setResults] = useState(null);
//   const [navigating, setNavigating] = useState(false);
  
//   // Section tracking
//   const [currentSection, setCurrentSection] = useState(normalizeSectionName('aptitude'));
//   const [completedSections, setCompletedSections] = useState([]);
//   const [previousSection, setPreviousSection] = useState(null);
//   const [nextSectionName, setNextSectionName] = useState(null);
//   const [sectionScores, setSectionScores] = useState({});
//   const [sectionQuestionCount, setSectionQuestionCount] = useState(initializeSectionCounts);
  
//   // Test termination state
//   const [testTerminated, setTestTerminated] = useState(false);
//   const [terminationReason, setTerminationReason] = useState('');
  
//   // ============ TOTAL TEST TIME TRACKING ============
//   const [testStartTime] = useState(Date.now());
//   const [totalTimeUsed, setTotalTimeUsed] = useState(0);
//   const [totalTimeRemaining, setTotalTimeRemaining] = useState(totalTestTimeSeconds);
  
//   // ============ CLIENT-SIDE CACHING FOR NAVIGATION ============
//   const questionCacheRef = useRef({});
//   const [userAnswers, setUserAnswers] = useState({});
//   const [visitedQuestions, setVisitedQuestions] = useState(new Set([1]));
//   const [skippedQuestions, setSkippedQuestions] = useState(new Set());
//   const [highestQuestionReached, setHighestQuestionReached] = useState(1);

//   // Check if state is valid
//   const isValidState = !!(location.state && (testData || testId));

//   // Log test type on mount
//   useEffect(() => {
//     console.log('🔵 DEVELOPER TEST COMPONENT LOADED');
//     console.log('📋 Test ID:', testId);
//     console.log('📋 User Type:', userType);
//     console.log('📋 Total Questions:', totalQuestions);
//     console.log('📋 Exam Structure:', examStructure);
//   }, []);

//   // ============ EFFECT: Handle invalid state - redirect immediately ============
//   useEffect(() => {
//     if (!isValidState) {
//       console.log('❌ Invalid state detected, redirecting to mock tests...');
//       navigate('/student/mock-tests', { replace: true });
//     }
//   }, [isValidState, navigate]);

//   // ============ BROWSER BACK NAVIGATION PREVENTION ============
//   useEffect(() => {
//     if (testId) {
//       const isTestSubmitted = sessionStorage.getItem(`test_submitted_${testId}`);
//       if (isTestSubmitted === 'true') {
//         console.log('Test already submitted, redirecting to mock tests page');
//         navigate('/student/mock-tests', { replace: true });
//         return;
//       }
//     }
//   }, [testId, navigate]);

//   // ============ EFFECT: Prevent browser back navigation ============
//   useEffect(() => {
//     if (!isValidState || testTerminated) return;

//     window.history.pushState({ page: 'test' }, '', window.location.href);

//     const handlePopState = (event) => {
//       console.log('🔙 Back button pressed - terminating test');
      
//       if (testId) {
//         sessionStorage.setItem(`test_terminated_${testId}`, 'true');
//       }
      
//       setTerminationReason('You pressed the browser back button, which is not allowed during an active test.');
//       setTestTerminated(true);
//     };

//     window.addEventListener('popstate', handlePopState);

//     return () => {
//       window.removeEventListener('popstate', handlePopState);
//     };
//   }, [isValidState, testId, testTerminated]);

//   // Cache the initial question
//   useEffect(() => {
//     if (currentQuestion.question && currentQuestion.questionNumber && isValidState) {
//       questionCacheRef.current[currentQuestion.questionNumber] = { ...currentQuestion };
//       console.log('Cached question:', currentQuestion.questionNumber, questionCacheRef.current);
//     }
//   }, [isValidState, currentQuestion.question, currentQuestion.questionNumber]);

//   // Determine if current question is MCQ
//   const isCurrentMCQ = () => {
//     if (currentQuestion.options && currentQuestion.options.length > 0) {
//       return true;
//     }
//     if (currentQuestion.isMCQ !== undefined && currentQuestion.isMCQ !== null) {
//       return currentQuestion.isMCQ;
//     }
//     const sectionConfig = SECTIONS[currentQuestion.questionType];
//     return sectionConfig?.isMCQ ?? false;
//   };

//   // Get section start question number
//   const getSectionStartQuestion = (sectionName) => {
//     const normalized = normalizeSectionName(sectionName);
//     if (normalized === 'aptitude') return 1;
//     if (normalized === 'mcq') return (sectionQuestionCount.aptitude?.total || 10) + 1;
//     if (normalized === 'coding') return (sectionQuestionCount.aptitude?.total || 10) + (sectionQuestionCount.mcq?.total || 10) + 1;
//     return 1;
//   };

//   // Get section for a question number
//   const getSectionForQuestion = (questionNum) => {
//     const aptitudeEnd = sectionQuestionCount.aptitude?.total || 10;
//     const mcqEnd = aptitudeEnd + (sectionQuestionCount.mcq?.total || 10);
    
//     if (questionNum <= aptitudeEnd) return 'aptitude';
//     if (questionNum <= mcqEnd) return 'mcq';
//     return 'coding';
//   };

//   // Calculate section progress based on answered questions
//   const getSectionProgress = () => {
//     const normalizedSection = normalizeSectionName(currentSection);
//     const sectionConfig = sectionQuestionCount[normalizedSection];
//     if (!sectionConfig) return 0;
    
//     let answeredInSection = 0;
//     const sectionStart = getSectionStartQuestion(normalizedSection);
//     const sectionEnd = sectionStart + sectionConfig.total - 1;
    
//     for (let q = sectionStart; q <= sectionEnd; q++) {
//       if (userAnswers[q] && userAnswers[q] !== '') {
//         answeredInSection++;
//       }
//     }
    
//     return (answeredInSection / sectionConfig.total) * 100;
//   };

//   // Get current section index for stepper
//   const getSectionIndex = () => {
//     const sections = ['aptitude', 'mcq', 'coding'];
//     const normalizedSection = normalizeSectionName(currentSection);
//     return sections.indexOf(normalizedSection);
//   };

//   // Get section display order for stepper
//   const getStepperSections = () => {
//     return [
//       { key: 'aptitude', ...SECTIONS.aptitude },
//       { key: 'mcq', ...SECTIONS.mcq },
//       { key: 'coding', ...SECTIONS.coding }
//     ];
//   };

//   // Get answered and unanswered question counts
//   const getQuestionStats = () => {
//     let answered = 0;
//     let unanswered = 0;
//     const unansweredList = [];
    
//     for (let q = 1; q <= totalQuestions; q++) {
//       if (userAnswers[q] && userAnswers[q] !== '') {
//         answered++;
//       } else {
//         unanswered++;
//         unansweredList.push({
//           questionNumber: q,
//           section: getSectionForQuestion(q)
//         });
//       }
//     }
    
//     return { answered, unanswered, unansweredList };
//   };

//   // Format time as MM:SS or HH:MM:SS
//   const formatTime = (seconds) => {
//     if (seconds < 0) seconds = 0;
//     const hrs = Math.floor(seconds / 3600);
//     const mins = Math.floor((seconds % 3600) / 60);
//     const secs = seconds % 60;
    
//     if (hrs > 0) {
//       return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
//     }
//     return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
//   };

//   // Format time for display with labels
//   const formatTimeWithLabels = (seconds) => {
//     if (seconds < 0) seconds = 0;
//     const hrs = Math.floor(seconds / 3600);
//     const mins = Math.floor((seconds % 3600) / 60);
//     const secs = seconds % 60;
    
//     let parts = [];
//     if (hrs > 0) parts.push(`${hrs}h`);
//     if (mins > 0) parts.push(`${mins}m`);
//     if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);
    
//     return parts.join(' ');
//   };

//   // Total test time tracking
//   useEffect(() => {
//     if (!isValidState) return;

//     const totalTimer = setInterval(() => {
//       const elapsed = Math.floor((Date.now() - testStartTime) / 1000);
//       setTotalTimeUsed(elapsed);
//       setTotalTimeRemaining(Math.max(0, totalTestTimeSeconds - elapsed));
//     }, 1000);

//     return () => clearInterval(totalTimer);
//   }, [testStartTime, totalTestTimeSeconds, isValidState]);

//   // Per-question timer effect
//   useEffect(() => {
//     if (!isValidState || testCompleted || loading || !testId || showSectionCompleteDialog || navigating || showSubmitDialog) return;

//     const timer = setInterval(() => {
//       setTimeLeft((prev) => {
//         if (prev <= 1) {
//           handleSkipQuestion();
//           return 0;
//         }
//         return prev - 1;
//       });
//     }, 1000);

//     return () => clearInterval(timer);
//   }, [isValidState, testCompleted, loading, currentQuestion.questionNumber, testId, showSectionCompleteDialog, navigating, showSubmitDialog]);

//   // Reset timer and restore answer when question changes
//   useEffect(() => {
//     if (!isValidState) return;

//     setTimeLeft(currentQuestion.timeLimit || 90);
//     setVisitedQuestions(prev => new Set([...prev, currentQuestion.questionNumber]));
    
//     const savedAnswer = userAnswers[currentQuestion.questionNumber];
//     if (savedAnswer !== undefined && savedAnswer !== '') {
//       const isMCQ = (currentQuestion.options && currentQuestion.options.length > 0) || 
//                     currentQuestion.isMCQ === true;
      
//       if (isMCQ) {
//         setSelectedOption(savedAnswer);
//         setAnswer('');
//       } else {
//         setAnswer(savedAnswer);
//         setSelectedOption('');
//       }
//     } else {
//       setAnswer('');
//       setSelectedOption('');
//     }
//   }, [currentQuestion.questionNumber, currentQuestion.timeLimit, currentQuestion.options, currentQuestion.isMCQ, userAnswers, isValidState]);

//   // Update current section based on question type
//   useEffect(() => {
//     if (!isValidState) return;
//     if (currentQuestion.questionType) {
//       setCurrentSection(normalizeSectionName(currentQuestion.questionType));
//     }
//   }, [currentQuestion.questionType, isValidState]);

//   // Update highest question reached
//   useEffect(() => {
//     if (currentQuestion.questionNumber > highestQuestionReached) {
//       setHighestQuestionReached(currentQuestion.questionNumber);
//     }
//   }, [currentQuestion.questionNumber]);

//   // ============ CONDITIONAL RETURNS - ONLY AFTER ALL HOOKS ============

//   if (!isValidState) {
//     return (
//       <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
//         <CircularProgress sx={{ mb: 3 }} />
//         <Typography variant="h6" color="text.secondary">
//           Redirecting...
//         </Typography>
//       </Container>
//     );
//   }

//   // ============ TEST TERMINATED SCREEN ============
//   if (testTerminated) {
//     return (
//       <Container maxWidth="sm" sx={{ py: 8 }}>
//         <Paper 
//           elevation={3} 
//           sx={{ 
//             p: 4, 
//             textAlign: 'center', 
//             borderRadius: 3,
//             borderTop: `4px solid ${theme.palette.error.main}`
//           }}
//         >
//           <Box
//             sx={{
//               width: 80,
//               height: 80,
//               borderRadius: '50%',
//               backgroundColor: alpha(theme.palette.error.main, 0.1),
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               margin: '0 auto',
//               mb: 3
//             }}
//           >
//             <CancelIcon sx={{ fontSize: 48, color: theme.palette.error.main }} />
//           </Box>
          
//           <Typography variant="h4" fontWeight="bold" color="error.main" gutterBottom>
//             Test Terminated
//           </Typography>
          
//           <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
//             <Typography variant="body1" fontWeight="medium" gutterBottom>
//               Your test session has been terminated.
//             </Typography>
//             <Typography variant="body2">
//               {terminationReason || 'The test was terminated due to a violation of test rules.'}
//             </Typography>
//           </Alert>

//           <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
//             <Button
//               variant="contained"
//               size="large"
//               onClick={() => navigate('/student/mock-tests', { replace: true })}
//               sx={{ py: 1.5 }}
//             >
//               Go to Mock Tests
//             </Button>
//             <Button
//               variant="outlined"
//               size="large"
//               onClick={() => navigate('/student/dashboard', { replace: true })}
//             >
//               Go to Dashboard
//             </Button>
//           </Box>
//         </Paper>
//       </Container>
//     );
//   }

//   const handleAnswerChange = (event) => {
//     const newAnswer = event.target.value;
//     setAnswer(newAnswer);
//     setUserAnswers(prev => ({
//       ...prev,
//       [currentQuestion.questionNumber]: newAnswer
//     }));
//     if (newAnswer) {
//       setSkippedQuestions(prev => {
//         const newSet = new Set([...prev]);
//         newSet.delete(currentQuestion.questionNumber);
//         return newSet;
//       });
//     }
//   };

//   const handleOptionSelect = (event) => {
//     const newOption = event.target.value;
//     setSelectedOption(newOption);
//     setUserAnswers(prev => ({
//       ...prev,
//       [currentQuestion.questionNumber]: newOption
//     }));
//     setSkippedQuestions(prev => {
//       const newSet = new Set([...prev]);
//       newSet.delete(currentQuestion.questionNumber);
//       return newSet;
//     });
//   };

//   // Handle double-click to unselect an option
//   const handleOptionDoubleClick = (optionIndex) => {
//     if (selectedOption === optionIndex) {
//       setSelectedOption('');
//       setUserAnswers(prev => {
//         const newAnswers = { ...prev };
//         delete newAnswers[currentQuestion.questionNumber];
//         return newAnswers;
//       });
//     }
//   };

//   const getAnswerToSubmit = () => {
//     if (isCurrentMCQ()) {
//       const optionIndex = parseInt(selectedOption);
//       if (!isNaN(optionIndex) && currentQuestion.options && currentQuestion.options[optionIndex] !== undefined) {
//         const answerText = currentQuestion.options[optionIndex];
//         console.log(`MCQ Answer: Index ${selectedOption} -> Text "${answerText}"`);
//         return answerText;
//       }
//       return selectedOption;
//     }
//     return answer.trim();
//   };

//   const hasAnswer = () => {
//     if (isCurrentMCQ()) {
//       return selectedOption !== '';
//     }
//     return answer.trim() !== '';
//   };

//   // ════════════════════════════════════════════════════════════
//   // FIXED: New function to handle test completion with API data
//   // ════════════════════════════════════════════════════════════
//   const handleTestComplete = (response) => {
//     console.log('🎯 Test completed! API Response:', response);
    
//     sessionStorage.setItem(`test_submitted_${testId}`, 'true');
    
//     // Build results from API response (this is the ACTUAL evaluation from backend)
//     const finalResults = {
//       testId: testId,
//       test_id: testId,
//       userType: userType,
//       user_type: userType,
//       score: response.score || 0,
//       totalQuestions: response.totalQuestions || response.total_questions || totalQuestions,
//       total_questions: response.totalQuestions || response.total_questions || totalQuestions,
//       scorePercentage: response.scorePercentage || response.score_percentage || 0,
//       score_percentage: response.scorePercentage || response.score_percentage || 0,
//       analytics: response.analytics || response.evaluation_report || '',
//       sectionScores: response.sectionScores || response.section_scores || {},
//       section_scores: response.sectionScores || response.section_scores || {},
//       sectionDetails: response.sectionDetails || response.section_details || {},
//       section_details: response.sectionDetails || response.section_details || {},
//       timeUsed: totalTimeUsed,
//       warningCount: response.warningCount || response.warning_count || 0,
//       terminatedByWarnings: response.terminatedByWarnings || response.terminated_by_warnings || false,
//       summary: response.summary || {},
//       codingResults: response.codingResults || response.coding_results || {},
//       coding_results: response.codingResults || response.coding_results || {},
//       raw: response  // Keep raw response for debugging
//     };
    
//     console.log('📊 Final Results to pass:', finalResults);
    
//     setTestCompleted(true);
//     setResults(finalResults);
    
//     // Navigate to results page with actual evaluation data
//     navigate('/student/mock-tests/results', {
//       state: {
//         results: finalResults,
//         testType: 'developer',
//         testData: testData
//       },
//       replace: true
//     });
//   };

//   // ============ PREVIOUS BUTTON - Client-side navigation ============
//   const handlePreviousQuestion = () => {
//     if (currentQuestion.questionNumber <= 1) return;
    
//     if (!hasAnswer()) {
//       setSkippedQuestions(prev => new Set([...prev, currentQuestion.questionNumber]));
//     }
    
//     const prevQuestionNum = currentQuestion.questionNumber - 1;
//     const cachedQuestion = questionCacheRef.current[prevQuestionNum];
    
//     if (cachedQuestion) {
//       console.log('Navigating to cached question:', prevQuestionNum, cachedQuestion);
//       setCurrentQuestion({ ...cachedQuestion });
//     } else {
//       setError('Previous question not available in cache.');
//     }
//   };

//   // ============ SKIP BUTTON - Just navigate forward without submitting ============
//   const handleSkipQuestion = async () => {
//     setSkippedQuestions(prev => new Set([...prev, currentQuestion.questionNumber]));
    
//     if (!hasAnswer()) {
//       setUserAnswers(prev => {
//         const newAnswers = { ...prev };
//         delete newAnswers[currentQuestion.questionNumber];
//         return newAnswers;
//       });
//     }

//     const nextQuestionNum = currentQuestion.questionNumber + 1;
    
//     if (nextQuestionNum > totalQuestions) {
//       setShowSubmitDialog(true);
//       return;
//     }
    
//     const cachedNextQuestion = questionCacheRef.current[nextQuestionNum];

//     if (cachedNextQuestion) {
//       console.log('Skipping to cached question:', nextQuestionNum);
      
//       const currentSec = getSectionForQuestion(currentQuestion.questionNumber);
//       const nextSec = getSectionForQuestion(nextQuestionNum);
      
//       if (currentSec !== nextSec) {
//         setPreviousSection(currentSec);
//         setNextSectionName(nextSec);
//         setCompletedSections(prev => {
//           if (!prev.includes(currentSec)) {
//             return [...prev, currentSec];
//           }
//           return prev;
//         });
//         setShowSectionCompleteDialog(true);
//       }
      
//       setCurrentQuestion({ ...cachedNextQuestion });
//     } else {
//       setSubmitting(true);
//       setError('');

//       try {
//         const response = await mockTestAPI.submitAnswerWithData(
//           testId,
//           currentQuestion.questionNumber,
//           userAnswers[currentQuestion.questionNumber] || '__SKIPPED__'
//         );

//         console.log('Skip/Navigate response:', response);

//         // ════════════════════════════════════════════════════════════
//         // FIXED: Check for test completion and use API response
//         // ════════════════════════════════════════════════════════════
//         if (response.testCompleted || response.test_completed) {
//           handleTestComplete(response);
//         } else if (response.nextQuestion || response.next_question) {
//           handleNextQuestion(response.nextQuestion || response.next_question, response);
//         }
//       } catch (error) {
//         console.error('Failed to get next question:', error);
//         setError(`Failed to navigate: ${mockTestAPI.getErrorMessage(error)}`);
//       } finally {
//         setSubmitting(false);
//       }
//     }
//   };

//   // ============ SUBMIT/SAVE ANSWER ============
//   const handleSubmitAnswer = async (isAutoSubmit = false) => {
//     if (!testId) {
//       setError('Test ID is missing. Cannot submit answer.');
//       return;
//     }

//     const answerToSubmit = getAnswerToSubmit();

//     if (!isAutoSubmit && !answerToSubmit) {
//       setError('Please provide an answer before submitting.');
//       return;
//     }

//     setSubmitting(true);
//     setError('');

//     try {
//       setUserAnswers(prev => ({
//         ...prev,
//         [currentQuestion.questionNumber]: answerToSubmit || ''
//       }));

//       setSkippedQuestions(prev => {
//         const newSet = new Set([...prev]);
//         newSet.delete(currentQuestion.questionNumber);
//         return newSet;
//       });

//       const timeTaken = currentQuestion.timeLimit - timeLeft;

//       const response = await mockTestAPI.submitAnswer({
//         test_id: testId,
//         question_number: currentQuestion.questionNumber,
//         answer: answerToSubmit || 'No answer provided',
//         time_taken: timeTaken
//       });

//       console.log('Submit response:', response);

//       // ════════════════════════════════════════════════════════════
//       // FIXED: Check for test completion and use API response
//       // ════════════════════════════════════════════════════════════
//       if (response.testCompleted || response.test_completed || response.isComplete || response.is_complete) {
//         handleTestComplete(response);
//         return;
//       }

//       const nq = response.nextQuestion || response.next_question || response;
//       if (nq && (nq.questionHtml || nq.question_html || nq.question)) {
//         handleNextQuestion(nq, response);
//       } else {
//         const nextQuestionNum = currentQuestion.questionNumber + 1;
//         if (nextQuestionNum > totalQuestions) {
//           setShowSubmitDialog(true);
//         } else {
//           const cachedQuestion = questionCacheRef.current[nextQuestionNum];
//           if (cachedQuestion) {
//             const currentSec = getSectionForQuestion(currentQuestion.questionNumber);
//             const nextSec = getSectionForQuestion(nextQuestionNum);
            
//             if (currentSec !== nextSec) {
//               setPreviousSection(currentSec);
//               setNextSectionName(nextSec);
//               setCompletedSections(prev => {
//                 if (!prev.includes(currentSec)) {
//                   return [...prev, currentSec];
//                 }
//                 return prev;
//               });
//               setShowSectionCompleteDialog(true);
//             }
            
//             setCurrentQuestion({ ...cachedQuestion });
//           } else {
//             setShowSubmitDialog(true);
//           }
//         }
//       }
//     } catch (error) {
//       console.error('Failed to submit answer:', error);
//       setError(`Failed to submit answer: ${mockTestAPI.getErrorMessage(error)}`);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   // ============ NAVIGATE TO SPECIFIC QUESTION (from final dialog) ============
//   const navigateToQuestion = (questionNum) => {
//     const cachedQuestion = questionCacheRef.current[questionNum];
//     if (cachedQuestion) {
//       setShowSubmitDialog(false);
//       setCurrentQuestion({ ...cachedQuestion });
//     } else {
//       setError(`Question ${questionNum} is not available. Please navigate sequentially.`);
//     }
//   };

//   // ════════════════════════════════════════════════════════════
//   // FIXED: Final submit now properly calls backend and uses response
//   // ════════════════════════════════════════════════════════════
//   const handleFinalSubmit = async () => {
//     setSubmitting(true);
//     setError('');

//     try {
//       // Submit the last answer if there is one
//       const answerToSubmit = getAnswerToSubmit();
      
//       console.log('📤 Final submit - submitting last answer...');
      
//       const response = await mockTestAPI.submitAnswer({
//         test_id: testId,
//         question_number: currentQuestion.questionNumber,
//         answer: answerToSubmit || '__FINAL_SUBMIT__'
//       });

//       console.log('📥 Final submit response:', response);

//       // The response should contain the evaluation results
//       if (response.testCompleted || response.test_completed) {
//         handleTestComplete(response);
//       } else {
//         // If not completed yet, try to get results directly
//         console.log('⚠️ Test not marked complete, fetching results...');
//         try {
//           const resultsResponse = await mockTestAPI.getTestResults(testId);
//           console.log('📊 Fetched results:', resultsResponse);
          
//           handleTestComplete({
//             ...resultsResponse,
//             testCompleted: true
//           });
//         } catch (fetchError) {
//           console.error('Failed to fetch results:', fetchError);
//           // Fallback to basic completion
//           const stats = getQuestionStats();
//           handleTestComplete({
//             testCompleted: true,
//             score: 0,
//             totalQuestions: totalQuestions,
//             scorePercentage: 0,
//             sectionScores: {},
//             analytics: 'Results are being processed. Please check back later.',
//             answered: stats.answered,
//             unanswered: stats.unanswered
//           });
//         }
//       }
//     } catch (error) {
//       console.error('Failed to submit test:', error);
//       setError(`Failed to submit test: ${mockTestAPI.getErrorMessage(error)}`);
//       setSubmitting(false);
//     }
//   };

//   // ============ HELPER: Handle next question ============
//   const handleNextQuestion = (nextQuestion, response) => {
//     const nextQuestionType = normalizeSectionName(
//       nextQuestion.questionType || nextQuestion.question_type || 'mcq'
//     );
//     const nextIsMCQ = nextQuestion.isMcq !== undefined ? nextQuestion.isMcq : 
//                      nextQuestion.is_mcq !== undefined ? nextQuestion.is_mcq :
//                      (nextQuestion.options && nextQuestion.options.length > 0);
    
//     const newQuestion = {
//       question: nextQuestion.questionHtml || nextQuestion.question_html || nextQuestion.question || '',
//       questionNumber: nextQuestion.questionNumber || nextQuestion.question_number,
//       questionType: nextQuestionType,
//       options: nextQuestion.options || null,
//       isMCQ: nextIsMCQ,
//       timeLimit: nextQuestion.timeLimit || nextQuestion.time_limit || 90,
//       title: nextQuestion.title || ''
//     };

//     questionCacheRef.current[newQuestion.questionNumber] = { ...newQuestion };
//     console.log('Cached new question:', newQuestion.questionNumber, questionCacheRef.current);

//     const currentSec = getSectionForQuestion(currentQuestion.questionNumber);
//     const nextSec = getSectionForQuestion(newQuestion.questionNumber);
    
//     if (currentSec !== nextSec) {
//       setPreviousSection(currentSec);
//       setNextSectionName(nextSec);
//       setCompletedSections(prev => {
//         if (!prev.includes(currentSec)) {
//           return [...prev, currentSec];
//         }
//         return prev;
//       });
//       setShowSectionCompleteDialog(true);
//     }
    
//     setCurrentQuestion(newQuestion);
//     setAnswer('');
//     setSelectedOption('');
//   };

//   const handleContinueToNextSection = () => {
//     setShowSectionCompleteDialog(false);
//     setCurrentSection(normalizeSectionName(currentQuestion.questionType));
//   };

//   const getSectionIcon = (sectionName) => {
//     const normalizedName = normalizeSectionName(sectionName);
//     const section = SECTIONS[normalizedName];
//     if (!section) return <CodeIcon />;
//     const IconComponent = section.icon;
//     return <IconComponent />;
//   };

//   // Check if we can navigate to previous
//   const canGoPrevious = currentQuestion.questionNumber > 1;
  
//   // Check if current question has an answer
//   const isCurrentAnswered = userAnswers[currentQuestion.questionNumber] && userAnswers[currentQuestion.questionNumber] !== '';
  
//   // Check if current question was skipped
//   const isCurrentSkipped = skippedQuestions.has(currentQuestion.questionNumber);

//   // Get question stats for final dialog
//   const questionStats = getQuestionStats();

//   // Loading state
//   if (loading) {
//     return (
//       <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
//         <CircularProgress size={60} />
//         <Typography variant="h6" sx={{ mt: 2 }}>Processing your answer...</Typography>
//       </Container>
//     );
//   }

//   // Error state - no question
//   if (!currentQuestion.question && !loading) {
//     return (
//       <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
//         <Alert severity="error" sx={{ mb: 4 }}>
//           <Typography variant="h6" sx={{ mb: 2 }}>No Question Data Available</Typography>
//           <Typography variant="body2">Please start a new test.</Typography>
//         </Alert>
//         <Button variant="contained" onClick={() => navigate('/student/mock-tests')}>
//           Start New Test
//         </Button>
//       </Container>
//     );
//   }

//   // Test completed state
//   if (testCompleted && results) {
//     return (
//       <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
//         <TrophyIcon sx={{ fontSize: 80, color: theme.palette.warning.main, mb: 2 }} />
//         <Typography variant="h4" sx={{ mb: 2, color: theme.palette.success.main }}>
//           🎉 Test Completed!
//         </Typography>
//         <Typography variant="h6" sx={{ mb: 2 }}>
//           Score: {results.score || 0} / {totalQuestions}
//         </Typography>
//         <CircularProgress sx={{ mt: 2 }} />
//         <Typography variant="body2" sx={{ mt: 2 }}>Redirecting to results...</Typography>
//       </Container>
//     );
//   }

//   const normalizedCurrentSection = normalizeSectionName(currentSection);
//   const currentSectionConfig = SECTIONS[normalizedCurrentSection] || SECTIONS.aptitude;
//   const showMCQOptions = isCurrentMCQ() && currentQuestion.options && currentQuestion.options.length > 0;

//   // Calculate section question numbers for display
//   const getSectionQuestionDisplay = () => {
//     const sectionStart = getSectionStartQuestion(normalizedCurrentSection);
//     const sectionTotal = sectionQuestionCount[normalizedCurrentSection]?.total || 0;
//     const currentInSection = currentQuestion.questionNumber - sectionStart + 1;
//     return `${currentInSection}/${sectionTotal}`;
//   };

//   return (
//     <Container maxWidth="lg" sx={{ py: 4 }}>
//       {/* DEVELOPER BADGE */}
//       <Paper 
//         elevation={1} 
//         sx={{ 
//           p: 1.5, 
//           mb: 2, 
//           borderRadius: 2, 
//           backgroundColor: alpha('#2196f3', 0.1),
//           border: `2px solid #2196f3`,
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           gap: 1
//         }}
//       >
//         <Typography variant="subtitle1" fontWeight="bold" color="#2196f3">
//           🔵 DEVELOPER TRACK - Aptitude + MCQs + Coding
//         </Typography>
//       </Paper>

//       {/* Error Alert */}
//       {error && (
//         <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
//           {error}
//         </Alert>
//       )}

//       {/* Total Time Display */}
//       <Paper elevation={2} sx={{ p: 2, mb: 2, borderRadius: 2, backgroundColor: alpha(theme.palette.info.main, 0.05) }}>
//         <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
//           <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//             <AccessTimeIcon color="info" />
//             <Typography variant="body2" color="text.secondary">
//               Time Used: <strong>{formatTimeWithLabels(totalTimeUsed)}</strong>
//             </Typography>
//           </Box>
//           <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//             <TimerIcon color={totalTimeRemaining < 300 ? 'error' : 'primary'} />
//             <Typography variant="body2" color={totalTimeRemaining < 300 ? 'error' : 'text.secondary'}>
//               Total Remaining: <strong>{formatTimeWithLabels(totalTimeRemaining)}</strong>
//             </Typography>
//           </Box>
//           <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//             <AssignmentIcon color="success" />
//             <Typography variant="body2" color="text.secondary">
//               Answered: <strong>{questionStats.answered}/{totalQuestions}</strong>
//             </Typography>
//           </Box>
//         </Box>
//       </Paper>

//       {/* Section Stepper */}
//       <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
//         <Stepper 
//           activeStep={getSectionIndex()} 
//           alternativeLabel 
//           connector={<ColorlibConnector />}
//         >
//           {getStepperSections().map(({ key, name, icon, color }) => (
//             <Step key={key} completed={completedSections.includes(key)}>
//               <StepLabel
//                 StepIconComponent={() => (
//                   <Box
//                     sx={{
//                       width: 50,
//                       height: 50,
//                       borderRadius: '50%',
//                       display: 'flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       backgroundColor: completedSections.includes(key) 
//                         ? theme.palette.success.main 
//                         : normalizedCurrentSection === key 
//                           ? color 
//                           : theme.palette.grey[300],
//                       color: 'white',
//                       transition: 'all 0.3s ease'
//                     }}
//                   >
//                     {completedSections.includes(key) ? (
//                       <CheckCircleIcon />
//                     ) : (
//                       React.createElement(icon)
//                     )}
//                   </Box>
//                 )}
//               >
//                 <Typography 
//                   variant="subtitle1" 
//                   fontWeight={normalizedCurrentSection === key ? 'bold' : 'normal'}
//                   color={normalizedCurrentSection === key ? color : 'text.secondary'}
//                 >
//                   {name}
//                 </Typography>
//                 <Typography variant="caption" color="text.secondary">
//                   {sectionQuestionCount[key]?.total || 0} questions
//                 </Typography>
//               </StepLabel>
//             </Step>
//           ))}
//         </Stepper>
//       </Paper>

//       {/* Header with Progress */}
//       <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
//         <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
//           <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
//             <Box
//               sx={{
//                 width: 48,
//                 height: 48,
//                 borderRadius: 2,
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 backgroundColor: alpha(currentSectionConfig.color, 0.1),
//                 color: currentSectionConfig.color
//               }}
//             >
//               {getSectionIcon(currentSection)}
//             </Box>
//             <Box>
//               <Typography variant="h5" sx={{ fontWeight: 'bold', color: currentSectionConfig.color }}>
//                 {currentSectionConfig.name} Section
//               </Typography>
//               <Typography variant="body2" color="text.secondary">
//                 {currentSectionConfig.description}
//               </Typography>
//             </Box>
//           </Box>
          
//           <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
//             <Chip
//               icon={<TimerIcon />}
//               label={formatTime(timeLeft)}
//               color={timeLeft < 30 ? 'error' : timeLeft < 60 ? 'warning' : 'primary'}
//               sx={{ fontSize: '1.2rem', fontWeight: 'bold', px: 2, py: 2.5 }}
//             />
//             <Box sx={{ textAlign: 'right' }}>
//               <Typography variant="body1" fontWeight="bold">
//                 Question {currentQuestion.questionNumber} of {totalQuestions}
//               </Typography>
//               <Typography variant="caption" color="text.secondary">
//                 Section: {getSectionQuestionDisplay()}
//               </Typography>
//             </Box>
//           </Box>
//         </Box>
        
//         {/* Section Progress */}
//         <LinearProgress 
//           variant="determinate" 
//           value={getSectionProgress()} 
//           sx={{ 
//             height: 8, 
//             borderRadius: 4,
//             backgroundColor: alpha(currentSectionConfig.color, 0.1),
//             '& .MuiLinearProgress-bar': {
//               borderRadius: 4,
//               backgroundColor: currentSectionConfig.color
//             }
//           }} 
//         />
//       </Paper>

//       {/* Question Card */}
//       <Card elevation={3} sx={{ mb: 4, borderRadius: 3, borderTop: `4px solid ${currentSectionConfig.color}` }}>
//         <CardContent sx={{ p: 4 }}>
//           {/* Question Header */}
//           <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
//             <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
//               <Chip 
//                 label={`Q${currentQuestion.questionNumber}`}
//                 sx={{ 
//                   backgroundColor: currentSectionConfig.color,
//                   color: 'white',
//                   fontWeight: 'bold'
//                 }}
//               />
//               <Chip 
//                 label={showMCQOptions ? 'MCQ' : 'Coding'}
//                 variant="outlined"
//                 size="small"
//               />
//               {isCurrentAnswered && (
//                 <Chip 
//                   label="Answered"
//                   color="success"
//                   size="small"
//                   icon={<CheckCircleIcon />}
//                 />
//               )}
//               {isCurrentSkipped && !isCurrentAnswered && (
//                 <Chip 
//                   label="Skipped"
//                   color="warning"
//                   size="small"
//                   icon={<SkipNextIcon />}
//                 />
//               )}
//             </Box>
//             {hasAnswer() && (
//               <CheckCircleIcon sx={{ color: theme.palette.success.main, fontSize: 32 }} />
//             )}
//           </Box>

//           {/* Question Title */}
//           {currentQuestion.title && (
//             <Typography variant="subtitle1" color="text.secondary" gutterBottom>
//               {currentQuestion.title}
//             </Typography>
//           )}

//           {/* Question */}
//           <Box 
//             sx={{ 
//               mb: 4, 
//               lineHeight: 1.8,
//               fontSize: '1.1rem',
//               '& pre': { 
//                 backgroundColor: alpha(theme.palette.primary.main, 0.05),
//                 p: 2,
//                 borderRadius: 1,
//                 overflow: 'auto',
//                 fontFamily: 'Monaco, Consolas, monospace'
//               },
//               '& code': {
//                 backgroundColor: alpha(theme.palette.primary.main, 0.1),
//                 padding: '2px 6px',
//                 borderRadius: 1,
//                 fontFamily: 'Monaco, Consolas, monospace'
//               }
//             }}
//             dangerouslySetInnerHTML={{ __html: currentQuestion.question }}
//           />

//           {/* Answer Section */}
//           {showMCQOptions ? (
//             /* MCQ Options - Radio Buttons with double-click to unselect */
//             <FormControl component="fieldset" sx={{ width: '100%' }}>
//               <RadioGroup
//                 value={selectedOption}
//                 onChange={handleOptionSelect}
//               >
//                 {currentQuestion.options.map((option, index) => (
//                   <Paper
//                     key={index}
//                     elevation={selectedOption === String(index) ? 3 : 1}
//                     onDoubleClick={() => handleOptionDoubleClick(String(index))}
//                     sx={{
//                       mb: 2,
//                       p: 0,
//                       borderRadius: 2,
//                       border: selectedOption === String(index) 
//                         ? `2px solid ${currentSectionConfig.color}` 
//                         : '1px solid #e0e0e0',
//                       backgroundColor: selectedOption === String(index) 
//                         ? alpha(currentSectionConfig.color, 0.05) 
//                         : 'white',
//                       transition: 'all 0.2s ease',
//                       cursor: 'pointer',
//                       userSelect: 'none',
//                       '&:hover': {
//                         backgroundColor: alpha(currentSectionConfig.color, 0.08),
//                         borderColor: currentSectionConfig.color
//                       }
//                     }}
//                   >
//                     <FormControlLabel
//                       value={String(index)}
//                       control={
//                         <Radio 
//                           sx={{ 
//                             color: currentSectionConfig.color,
//                             '&.Mui-checked': { color: currentSectionConfig.color }
//                           }} 
//                         />
//                       }
//                       label={
//                         <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1 }}>
//                           <Chip 
//                             label={String.fromCharCode(65 + index)} 
//                             size="small"
//                             sx={{ 
//                               fontWeight: 'bold',
//                               backgroundColor: selectedOption === String(index) 
//                                 ? currentSectionConfig.color 
//                                 : '#e0e0e0',
//                               color: selectedOption === String(index) ? 'white' : 'inherit'
//                             }}
//                           />
//                           <Typography variant="body1">{option}</Typography>
//                         </Box>
//                       }
//                       sx={{ 
//                         m: 0, 
//                         p: 2, 
//                         width: '100%',
//                         '& .MuiFormControlLabel-label': { width: '100%' }
//                       }}
//                     />
//                   </Paper>
//                 ))}
//               </RadioGroup>
//               <Typography variant="caption" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic' }}>
//                 💡 Tip: Double-click on a selected answer to unselect it
//               </Typography>
//             </FormControl>
//           ) : (
//             /* Text Input for Coding */
//             <TextField
//               multiline
//               rows={15}
//               fullWidth
//               placeholder={`// Write your solution here
// function solution() {
//   // Your code here
  
// }

// // Explanation:
// // Time Complexity: O(n)
// // Space Complexity: O(1)
// // Approach: Describe your approach here...`}
//               value={answer}
//               onChange={handleAnswerChange}
//               sx={{
//                 '& .MuiOutlinedInput-root': {
//                   fontFamily: 'Monaco, Consolas, monospace',
//                   fontSize: '0.95rem',
//                   lineHeight: 1.6,
//                   backgroundColor: alpha(currentSectionConfig.color, 0.02),
//                   '&:hover': {
//                     backgroundColor: alpha(currentSectionConfig.color, 0.04),
//                   },
//                   '&.Mui-focused': {
//                     backgroundColor: alpha(currentSectionConfig.color, 0.06),
//                   }
//                 }
//               }}
//             />
//           )}

//           {/* Skipped indicator */}
//           {isCurrentSkipped && !isCurrentAnswered && (
//             <Alert severity="warning" sx={{ mt: 2 }}>
//               You skipped this question earlier. You can now provide an answer.
//             </Alert>
//           )}
          
//           {/* Answer can be changed indicator */}
//           {isCurrentAnswered && (
//             <Alert severity="info" sx={{ mt: 2 }} icon={<EditIcon />}>
//               You can change your answer anytime before finishing the test.
//             </Alert>
//           )}
//         </CardContent>
//       </Card>

//       {/* Navigation Buttons */}
//       <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
//         {/* Previous Button */}
//         <Button
//           variant="outlined"
//           size="large"
//           startIcon={<NavigateBeforeIcon />}
//           onClick={handlePreviousQuestion}
//           disabled={!canGoPrevious || submitting}
//           sx={{ 
//             py: 1.5, 
//             px: 4,
//             fontSize: '1rem',
//             borderColor: theme.palette.grey[400],
//             color: theme.palette.grey[700],
//             '&:hover': {
//               borderColor: theme.palette.grey[600],
//               backgroundColor: alpha(theme.palette.grey[500], 0.1)
//             },
//             '&.Mui-disabled': {
//               borderColor: theme.palette.grey[300],
//               color: theme.palette.grey[400]
//             }
//           }}
//         >
//           Previous
//         </Button>

//         {/* Skip Button */}
//         <Button
//           variant="outlined"
//           size="large"
//           endIcon={<SkipNextIcon />}
//           onClick={handleSkipQuestion}
//           disabled={submitting}
//           sx={{ 
//             py: 1.5, 
//             px: 4,
//             fontSize: '1rem',
//             borderColor: theme.palette.warning.main,
//             color: theme.palette.warning.dark,
//             '&:hover': {
//               borderColor: theme.palette.warning.dark,
//               backgroundColor: alpha(theme.palette.warning.main, 0.1)
//             },
//             '&.Mui-disabled': {
//               borderColor: theme.palette.grey[300],
//               color: theme.palette.grey[400]
//             }
//           }}
//         >
//           {currentQuestion.questionNumber === totalQuestions ? 'Skip & Review' : 'Skip'}
//         </Button>

//         {/* Submit/Next Button */}
//         <Button
//           variant="contained"
//           size="large"
//           endIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <NavigateNextIcon />}
//           onClick={() => {
//             if (currentQuestion.questionNumber === totalQuestions) {
//               setShowSubmitDialog(true);
//             } else {
//               handleSubmitAnswer();
//             }
//           }}
//           disabled={submitting || !hasAnswer()}
//           sx={{ 
//             py: 1.5, 
//             px: 6,
//             fontSize: '1.1rem',
//             backgroundColor: currentSectionConfig.color,
//             '&:hover': {
//               backgroundColor: alpha(currentSectionConfig.color, 0.8)
//             }
//           }}
//         >
//           {submitting ? 'Saving...' : 
//            currentQuestion.questionNumber === totalQuestions ? 'Review & Finish' : 
//            isCurrentAnswered ? 'Update & Next' : 'Save & Next'}
//         </Button>
//       </Box>

//       {/* Section Complete Dialog */}
//       <Dialog 
//         open={showSectionCompleteDialog} 
//         maxWidth="sm" 
//         fullWidth
//         PaperProps={{
//           sx: { borderRadius: 3 }
//         }}
//       >
//         <DialogTitle sx={{ textAlign: 'center', pt: 4 }}>
//           <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
//             <CheckCircleIcon sx={{ fontSize: 60, color: theme.palette.success.main, mb: 2 }} />
//             <Typography variant="h4" component="span" fontWeight="bold">
//               {SECTIONS[previousSection]?.name || 'Section'} Complete!
//             </Typography>
//           </Box>
//         </DialogTitle>
//         <DialogContent sx={{ textAlign: 'center', pb: 2 }}>
//           <Typography variant="body1" sx={{ mb: 3 }}>
//             Great job! You've completed the {SECTIONS[previousSection]?.name || 'previous'} section.
//           </Typography>
          
//           <Divider sx={{ my: 3 }} />
          
//           <Typography variant="h6" sx={{ mb: 2 }}>
//             Next: {SECTIONS[nextSectionName]?.name || 'Next'} Section
//           </Typography>
//           <Typography variant="body2" color="text.secondary">
//             {SECTIONS[nextSectionName]?.description || ''}
//           </Typography>
//           <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
//             {sectionQuestionCount[nextSectionName]?.total || 0} questions • 
//             {nextSectionName === 'coding' ? ' Text input (write code)' : ' Multiple Choice'}
//           </Typography>
//         </DialogContent>
//         <DialogActions sx={{ justifyContent: 'center', pb: 4 }}>
//           <Button
//             variant="contained"
//             size="large"
//             onClick={handleContinueToNextSection}
//             endIcon={<NavigateNextIcon />}
//             sx={{
//               py: 1.5,
//               px: 4,
//               backgroundColor: SECTIONS[nextSectionName]?.color || theme.palette.primary.main,
//               '&:hover': {
//                 backgroundColor: alpha(SECTIONS[nextSectionName]?.color || theme.palette.primary.main, 0.8)
//               }
//             }}
//           >
//             Start {SECTIONS[nextSectionName]?.name || 'Next'} Section
//           </Button>
//         </DialogActions>
//       </Dialog>

      

//           {/* Final Submit/Review Dialog - UPDATED UI */}
// <Dialog 
//   open={showSubmitDialog} 
//   onClose={() => setShowSubmitDialog(false)} 
//   maxWidth="sm" 
//   fullWidth
//   PaperProps={{
//     sx: { borderRadius: 4, overflow: 'hidden' }
//   }}
// >
//   <DialogTitle sx={{ pb: 2, pt: 3, px: 3 }}>
//     <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
//       <AssignmentIcon sx={{ fontSize: 28, color: theme.palette.primary.main }} />
//       <Typography variant="h6" component="span" fontWeight="bold">
//         Review & Submit Test
//       </Typography>
//     </Box>
//   </DialogTitle>
//   <DialogContent sx={{ px: 3, pb: 2 }}>
//     {/* Stats Cards */}
//     <Box 
//       sx={{ 
//         display: 'grid', 
//         gridTemplateColumns: 'repeat(4, 1fr)', 
//         gap: 1.5, 
//         mb: 3 
//       }}
//     >
//       {/* Time Used Card */}
//       <Paper
//         elevation={0}
//         sx={{
//           p: 2,
//           borderRadius: 3,
//           backgroundColor: alpha(theme.palette.info.main, 0.08),
//           textAlign: 'center',
//           display: 'flex',
//           flexDirection: 'column',
//           alignItems: 'center',
//           gap: 0.5
//         }}
//       >
//         <AccessTimeIcon sx={{ fontSize: 28, color: theme.palette.grey[600], mb: 0.5 }} />
//         <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
//           Time Used
//         </Typography>
//         <Typography variant="subtitle1" fontWeight="bold" sx={{ lineHeight: 1.2 }}>
//           {formatTimeWithLabels(totalTimeUsed)}
//         </Typography>
//       </Paper>

//       {/* Time Remaining Card */}
//       <Paper
//         elevation={0}
//         sx={{
//           p: 2,
//           borderRadius: 3,
//           backgroundColor: alpha(theme.palette.info.main, 0.08),
//           textAlign: 'center',
//           display: 'flex',
//           flexDirection: 'column',
//           alignItems: 'center',
//           gap: 0.5
//         }}
//       >
//         <TimerIcon sx={{ fontSize: 28, color: totalTimeRemaining < 300 ? theme.palette.error.main : theme.palette.primary.main, mb: 0.5 }} />
//         <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
//           Time Remaining
//         </Typography>
//         <Typography variant="subtitle1" fontWeight="bold" color={totalTimeRemaining < 300 ? 'error' : 'inherit'} sx={{ lineHeight: 1.2 }}>
//           {formatTimeWithLabels(totalTimeRemaining)}
//         </Typography>
//       </Paper>

//       {/* Answered Card */}
//       <Paper
//         elevation={0}
//         sx={{
//           p: 2,
//           borderRadius: 3,
//           backgroundColor: alpha(theme.palette.success.main, 0.08),
//           textAlign: 'center',
//           display: 'flex',
//           flexDirection: 'column',
//           alignItems: 'center',
//           gap: 0.5
//         }}
//       >
//         <CheckCircleIcon sx={{ fontSize: 28, color: theme.palette.success.main, mb: 0.5 }} />
//         <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
//           Answered
//         </Typography>
//         <Typography variant="subtitle1" fontWeight="bold" color="success.main" sx={{ lineHeight: 1.2 }}>
//           {questionStats.answered}
//         </Typography>
//       </Paper>

//       {/* Unanswered Card */}
//       <Paper
//         elevation={0}
//         sx={{
//           p: 2,
//           borderRadius: 3,
//           backgroundColor: alpha(theme.palette.warning.main, 0.08),
//           textAlign: 'center',
//           display: 'flex',
//           flexDirection: 'column',
//           alignItems: 'center',
//           gap: 0.5
//         }}
//       >
//         <HelpIcon sx={{ fontSize: 28, color: theme.palette.warning.main, mb: 0.5 }} />
//         <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
//           Unanswered
//         </Typography>
//         <Typography variant="subtitle1" fontWeight="bold" color="warning.main" sx={{ lineHeight: 1.2 }}>
//           {questionStats.unanswered}
//         </Typography>
//       </Paper>
//     </Box>


          
//           {/* Section Summary - for DeveloperTest.jsx */}
// <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
//   {getStepperSections().map(({ key, name, color }) => {
//     const sectionStart = getSectionStartQuestion(key);
//     const sectionTotal = sectionQuestionCount[key]?.total || 0;
//     let answeredInSection = 0;
//     for (let q = sectionStart; q < sectionStart + sectionTotal; q++) {
//       if (userAnswers[q] && userAnswers[q] !== '') answeredInSection++;
//     }
//     const progressPercent = sectionTotal > 0 ? (answeredInSection / sectionTotal) * 100 : 0;
    
//     return (
//       <Paper
//         key={key}
//         elevation={0}
//         sx={{
//           flex: 1,
//           p: 2,
//           borderRadius: 2,
//           border: `1px solid ${alpha(color, 0.2)}`,
//           backgroundColor: 'white'
//         }}
//       >
//         <Typography 
//           variant="caption" 
//           sx={{ 
//             color: color, 
//             fontWeight: 600,
//             fontSize: '0.75rem',
//             textTransform: 'uppercase',
//             letterSpacing: 0.5
//           }}
//         >
//           {name}
//         </Typography>
//         <Typography variant="h4" fontWeight="bold" sx={{ my: 0.5, color: theme.palette.text.primary }}>
//           {answeredInSection}/{sectionTotal}
//         </Typography>
//         <LinearProgress
//           variant="determinate"
//           value={progressPercent}
//           sx={{
//             height: 6,
//             borderRadius: 3,
//             backgroundColor: alpha(color, 0.15),
//             mb: 1,
//             '& .MuiLinearProgress-bar': {
//               borderRadius: 3,
//               backgroundColor: color
//             }
//           }}
//         />
//         <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
//           questions answered
//         </Typography>
//       </Paper>
//     );
//   })}
// </Box>

//           {/* Unanswered Questions List */}
//           {questionStats.unanswered > 0 && (
//             <>
//               <Alert severity="warning" sx={{ mb: 2 }}>
//                 You have {questionStats.unanswered} unanswered question{questionStats.unanswered > 1 ? 's' : ''}. 
//                 Click on a question below to answer it.
//               </Alert>
              
//               <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>
//                 Unanswered Questions (click to answer)
//               </Typography>
//               <Paper variant="outlined" sx={{ maxHeight: 200, overflow: 'auto', mb: 2 }}>
//                 <List dense>
//                   {questionStats.unansweredList.map((item) => {
//                     const sectionConfig = SECTIONS[item.section];
//                     const isCached = !!questionCacheRef.current[item.questionNumber];
//                     return (
//                       <ListItem key={item.questionNumber} disablePadding>
//                         <ListItemButton 
//                           onClick={() => isCached ? navigateToQuestion(item.questionNumber) : null}
//                           disabled={!isCached}
//                           sx={{
//                             '&:hover': {
//                               backgroundColor: alpha(sectionConfig?.color || '#000', 0.1)
//                             }
//                           }}
//                         >
//                           <ListItemIcon>
//                             <Badge 
//                               badgeContent={item.questionNumber} 
//                               color="warning"
//                               sx={{ '& .MuiBadge-badge': { backgroundColor: sectionConfig?.color, color: 'white' } }}
//                             >
//                               <HelpIcon color="warning" />
//                             </Badge>
//                           </ListItemIcon>
//                           <ListItemText 
//                             primary={`Question ${item.questionNumber}`}
//                             secondary={`${sectionConfig?.name || item.section} Section`}
//                           />
//                           {isCached ? (
//                             <Chip 
//                               label="Go to Question" 
//                               size="small" 
//                               color="primary" 
//                               variant="outlined"
//                               icon={<EditIcon />}
//                             />
//                           ) : (
//                             <Chip 
//                               label="Not visited yet" 
//                               size="small" 
//                               color="default" 
//                               variant="outlined"
//                             />
//                           )}
//                         </ListItemButton>
//                       </ListItem>
//                     );
//                   })}
//                 </List>
//               </Paper>
//             </>
//           )}

//           {questionStats.unanswered === 0 && (
//             <Alert severity="success" sx={{ mb: 2 }}>
//               🎉 Great job! You have answered all {totalQuestions} questions.
//             </Alert>
//           )}

//           <Divider sx={{ my: 2 }} />
          
//           <Typography variant="body2" color="text.secondary">
//             Once you submit, you cannot change your answers. Make sure you have reviewed all questions.
//           </Typography>
//         </DialogContent>
//         <DialogActions sx={{ px: 3, pb: 3, gap: 2 }}>
//           <Button 
//             onClick={() => setShowSubmitDialog(false)} 
//             disabled={submitting}
//             startIcon={<CancelIcon />}
//             sx={{ mr: 'auto' }}
//           >
//             Continue Test
//           </Button>
//           <Button 
//             onClick={handleFinalSubmit} 
//             variant="contained" 
//             color="success"
//             size="large"
//             startIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
//             disabled={submitting}
//             sx={{ px: 4 }}
//           >
//             {submitting ? 'Submitting...' : 'Submit Test'}
//           </Button>
//         </DialogActions>
//       </Dialog>

//       {/* Webcam Proctoring */}
//       <ProctorCamera
//         testId={testId}
//         enabled={true}
//         position="bottom-right"
//         captureInterval={60000}
//         showControls={true}
//         onCaptureImage={(captureData) => {
//           console.log('📸 Captured image:', captureData.captureNumber);
//         }}
//       />
//     </Container>
//   );
// };

// export default DeveloperTest;



// src/components/student/MockTest/DeveloperTest.jsx
// FIXED: Now properly gets and passes evaluation results from backend (like NonDeveloperTest)
// UPDATED: Comprehensive navigation blocking - back, forward, refresh, close, keyboard shortcuts

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Container,
  LinearProgress,
  Paper,
  Chip,
  useTheme,
  alpha,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  StepConnector,
  Divider,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Badge,
  Grid
} from '@mui/material';
import { styled } from '@mui/material/styles';
import {
  Code as CodeIcon,
  Timer as TimerIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  NavigateNext as NavigateNextIcon,
  NavigateBefore as NavigateBeforeIcon,
  Send as SendIcon,
  Calculate as CalculateIcon,
  MenuBook as MenuBookIcon,
  EmojiEvents as TrophyIcon,
  SkipNext as SkipNextIcon,
  Edit as EditIcon,
  Help as HelpIcon,
  AccessTime as AccessTimeIcon,
  Assignment as AssignmentIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import { mockTestAPI } from '../../../services/API/studentmocktest';
import ProctorCamera from './ProctorCamera';

// Custom Stepper Connector
const ColorlibConnector = styled(StepConnector)(({ theme }) => ({
  alternativeLabel: {
    top: 22,
  },
  '& .MuiStepConnector-line': {
    height: 3,
    border: 0,
    backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[800] : '#eaeaf0',
    borderRadius: 1,
  },
  '&.Mui-active .MuiStepConnector-line': {
    backgroundImage: `linear-gradient(95deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
  },
  '&.Mui-completed .MuiStepConnector-line': {
    backgroundImage: `linear-gradient(95deg, ${theme.palette.success.main} 0%, ${theme.palette.success.light} 100%)`,
  },
}));

// Section configurations - Updated to match backend section names
const SECTIONS = {
  aptitude: {
    name: 'Aptitude',
    icon: CalculateIcon,
    color: '#2196f3',
    description: 'Logical reasoning & problem solving',
    nextSection: 'mcq',
    isMCQ: true
  },
  mcq: {
    name: 'Theory',
    icon: MenuBookIcon,
    color: '#9c27b0',
    description: 'Conceptual understanding',
    nextSection: 'coding',
    isMCQ: true
  },
  theory: {
    name: 'Theory',
    icon: MenuBookIcon,
    color: '#9c27b0',
    description: 'Conceptual understanding',
    nextSection: 'coding',
    isMCQ: true
  },
  coding: {
    name: 'Coding',
    icon: CodeIcon,
    color: '#f44336',
    description: 'Programming challenges',
    nextSection: null,
    isMCQ: false
  }
};

// Helper to normalize section name (backend uses 'mcq', frontend might expect 'theory')
const normalizeSectionName = (section) => {
  if (section === 'theory') return 'mcq';
  return section || 'aptitude';
};

const DeveloperTest = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  
  // Extract test data from navigation state
  const navigationState = location.state || {};
  const testData = navigationState.testData || navigationState;
  
  // Test configuration
  const testId = testData?.testId || testData?.raw?.test_id || navigationState.testId;
  const userType = testData?.userType || testData?.raw?.user_type || 'dev';
  const totalQuestions = testData?.totalQuestions || testData?.raw?.total_questions || 25;
  const examStructure = testData?.examStructure || testData?.raw?.exam_structure || {
    sections: {
      aptitude: { question_count: 10, time_per_question_sec: 90 },
      mcq: { question_count: 10, time_per_question_sec: 90 },
      coding: { question_count: 5, time_per_question_sec: 300 }
    }
  };
  
  // Calculate total test time in seconds
  const calculateTotalTestTime = () => {
    const sections = examStructure?.sections || {};
    let totalSeconds = 0;
    Object.values(sections).forEach(section => {
      const questionCount = section.question_count || 0;
      const timePerQuestion = section.time_per_question_sec || 90;
      totalSeconds += questionCount * timePerQuestion;
    });
    return totalSeconds || (totalQuestions * 90);
  };

  const totalTestTimeSeconds = calculateTotalTestTime();

  // Initialize current question state
  const initializeCurrentQuestion = () => {
    if (testData?.currentQuestion) {
      return {
        question: testData.currentQuestion.questionHtml || '',
        questionNumber: testData.currentQuestion.questionNumber || 1,
        questionType: normalizeSectionName(testData.currentQuestion.questionType || 'aptitude'),
        options: testData.currentQuestion.options || null,
        isMCQ: testData.currentQuestion.isMcq !== undefined ? testData.currentQuestion.isMcq : true,
        timeLimit: testData.currentQuestion.timeLimit || 90
      };
    } else if (testData?.raw) {
      return {
        question: testData.raw.question_html || '',
        questionNumber: testData.raw.question_number || 1,
        questionType: normalizeSectionName(testData.raw.question_type || 'aptitude'),
        options: testData.raw.options || null,
        isMCQ: testData.raw.is_mcq !== undefined ? testData.raw.is_mcq : true,
        timeLimit: testData.raw.time_limit || 90
      };
    } else if (testData?.questionHtml || testData?.question_html) {
      return {
        question: testData.questionHtml || testData.question_html || '',
        questionNumber: testData.questionNumber || testData.question_number || 1,
        questionType: normalizeSectionName(testData.questionType || testData.question_type || 'aptitude'),
        options: testData.options || null,
        isMCQ: testData.isMcq !== undefined ? testData.isMcq : (testData.is_mcq !== undefined ? testData.is_mcq : true),
        timeLimit: testData.timeLimit || testData.time_limit || 90
      };
    }
    return {
      question: '',
      questionNumber: 1,
      questionType: 'aptitude',
      options: null,
      isMCQ: true,
      timeLimit: 90
    };
  };

  // Initialize section question counts from exam structure
  const initializeSectionCounts = () => {
    const sections = examStructure?.sections || {};
    return {
      aptitude: { 
        answered: 0, 
        total: sections.aptitude?.question_count || 10 
      },
      mcq: { 
        answered: 0, 
        total: sections.mcq?.question_count || sections.theory?.question_count || 10 
      },
      coding: { 
        answered: 0, 
        total: sections.coding?.question_count || 5 
      }
    };
  };

  const [currentQuestion, setCurrentQuestion] = useState(initializeCurrentQuestion);
  const [answer, setAnswer] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [timeLeft, setTimeLeft] = useState(currentQuestion.timeLimit);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showSectionCompleteDialog, setShowSectionCompleteDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [testCompleted, setTestCompleted] = useState(false);
  const [results, setResults] = useState(null);
  const [navigating, setNavigating] = useState(false);
  
  // Section tracking
  const [currentSection, setCurrentSection] = useState(normalizeSectionName('aptitude'));
  const [completedSections, setCompletedSections] = useState([]);
  const [previousSection, setPreviousSection] = useState(null);
  const [nextSectionName, setNextSectionName] = useState(null);
  const [sectionScores, setSectionScores] = useState({});
  const [sectionQuestionCount, setSectionQuestionCount] = useState(initializeSectionCounts);
  
  // Test termination state
  const [testTerminated, setTestTerminated] = useState(false);
  const [terminationReason, setTerminationReason] = useState('');
  
  // ============ NAVIGATION VIOLATION TRACKING ============
  const [navigationViolationCount, setNavigationViolationCount] = useState(0);
  const [showNavigationWarning, setShowNavigationWarning] = useState(false);
  const [navigationWarningMessage, setNavigationWarningMessage] = useState('');
  const MAX_NAVIGATION_VIOLATIONS = 3;
  const testActiveRef = useRef(true); // Track if test is still active
  
  // ============ TOTAL TEST TIME TRACKING ============
  const [testStartTime] = useState(Date.now());
  const [totalTimeUsed, setTotalTimeUsed] = useState(0);
  const [totalTimeRemaining, setTotalTimeRemaining] = useState(totalTestTimeSeconds);
  
  // ============ CLIENT-SIDE CACHING FOR NAVIGATION ============
  const questionCacheRef = useRef({});
  const [userAnswers, setUserAnswers] = useState({});
  const [visitedQuestions, setVisitedQuestions] = useState(new Set([1]));
  const [skippedQuestions, setSkippedQuestions] = useState(new Set());
  const [highestQuestionReached, setHighestQuestionReached] = useState(1);

  // Check if state is valid
  const isValidState = !!(location.state && (testData || testId));

  // ════════════════════════════════════════════════════════════════════
  // NAVIGATION VIOLATION HANDLER - Central function for all violations
  // ════════════════════════════════════════════════════════════════════
  const handleNavigationViolation = useCallback((reason) => {
    if (!testActiveRef.current) return;
    
    setNavigationViolationCount(prev => {
      const newCount = prev + 1;
      console.log(`⚠️ Navigation violation #${newCount}: ${reason}`);
      
      if (newCount >= MAX_NAVIGATION_VIOLATIONS) {
        // Terminate test after max violations
        testActiveRef.current = false;
        if (testId) {
          sessionStorage.setItem(`test_terminated_${testId}`, 'true');
        }
        setTerminationReason(
          `Your test has been terminated because you attempted to navigate away ${MAX_NAVIGATION_VIOLATIONS} times. ` +
          `Last violation: ${reason}`
        );
        setTestTerminated(true);
      } else {
        // Show warning
        setNavigationWarningMessage(
          `⚠️ Warning ${newCount}/${MAX_NAVIGATION_VIOLATIONS}: ${reason}. ` +
          `Your test will be terminated after ${MAX_NAVIGATION_VIOLATIONS - newCount} more violation(s).`
        );
        setShowNavigationWarning(true);
      }
      
      return newCount;
    });
  }, [testId]);

  // Log test type on mount
  useEffect(() => {
    console.log('🔵 DEVELOPER TEST COMPONENT LOADED');
    console.log('📋 Test ID:', testId);
    console.log('📋 User Type:', userType);
    console.log('📋 Total Questions:', totalQuestions);
    console.log('📋 Exam Structure:', examStructure);
  }, []);

  // ============ EFFECT: Handle invalid state - redirect immediately ============
  useEffect(() => {
    if (!isValidState) {
      console.log('❌ Invalid state detected, redirecting to mock tests...');
      navigate('/student/mock-tests', { replace: true });
    }
  }, [isValidState, navigate]);

  // ============ BROWSER BACK NAVIGATION PREVENTION ============
  useEffect(() => {
    if (testId) {
      const isTestSubmitted = sessionStorage.getItem(`test_submitted_${testId}`);
      if (isTestSubmitted === 'true') {
        console.log('Test already submitted, redirecting to mock tests page');
        navigate('/student/mock-tests', { replace: true });
        return;
      }
    }
  }, [testId, navigate]);

  // ════════════════════════════════════════════════════════════════════
  // 1. BLOCK BROWSER BACK & FORWARD (popstate) - MAXIMUM STRENGTH
  // Push 50 history entries so even rapid back-button spam can't escape
  // ════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!isValidState || testTerminated || testCompleted) return;

    const HISTORY_FLOOD_COUNT = 50;

    // Flood the history stack with guard entries
    const floodHistory = () => {
      for (let i = 0; i < HISTORY_FLOOD_COUNT; i++) {
        window.history.pushState(
          { page: 'test-guard', index: i, testId: testId },
          '',
          window.location.href
        );
      }
      console.log(`🔒 Flooded history with ${HISTORY_FLOOD_COUNT} guard entries`);
    };

    floodHistory();

    const handlePopState = (event) => {
      if (!testActiveRef.current || testCompleted) return;

      console.log('🔙 Browser navigation detected (back/forward) - blocking & re-flooding');

      // Re-flood history immediately so repeated presses are still caught
      for (let i = 0; i < HISTORY_FLOOD_COUNT; i++) {
        window.history.pushState(
          { page: 'test-guard', index: i, testId: testId },
          '',
          window.location.href
        );
      }

      // Record violation
      handleNavigationViolation('You attempted to use browser back/forward navigation, which is not allowed during the test.');
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isValidState, testTerminated, testCompleted, handleNavigationViolation, testId]);

  // ════════════════════════════════════════════════════════════════════
  // 2. BLOCK TAB/WINDOW CLOSE & REFRESH (beforeunload)
  // ════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!isValidState || testTerminated || testCompleted) return;

    const handleBeforeUnload = (event) => {
      if (!testActiveRef.current) return;
      
      console.log('🚫 Attempting to close/refresh - blocking');
      
      // Standard way to trigger browser's "Leave site?" dialog
      event.preventDefault();
      // Chrome requires returnValue to be set
      event.returnValue = 'You have an active test in progress. If you leave, your test will be terminated. Are you sure?';
      return event.returnValue;
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isValidState, testTerminated, testCompleted]);

  // ════════════════════════════════════════════════════════════════════
  // 3. BLOCK KEYBOARD SHORTCUTS (F5, Ctrl+R, Ctrl+W, Alt+Left/Right, Ctrl+L, etc.)
  // ════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!isValidState || testTerminated || testCompleted) return;

    const handleKeyDown = (event) => {
      if (!testActiveRef.current) return;
      
      const key = event.key;
      const isCtrl = event.ctrlKey || event.metaKey; // metaKey for Mac
      const isAlt = event.altKey;
      
      let blocked = false;
      let reason = '';

      // F5 - Refresh
      if (key === 'F5') {
        blocked = true;
        reason = 'F5 (Refresh) is disabled during the test';
      }
      
      // Ctrl+R / Cmd+R - Refresh
      if (isCtrl && (key === 'r' || key === 'R')) {
        blocked = true;
        reason = 'Ctrl+R (Refresh) is disabled during the test';
      }
      
      // Ctrl+W / Cmd+W - Close tab
      if (isCtrl && (key === 'w' || key === 'W')) {
        blocked = true;
        reason = 'Ctrl+W (Close tab) is disabled during the test';
      }
      
      // Ctrl+Shift+W - Close window
      if (isCtrl && event.shiftKey && (key === 'w' || key === 'W')) {
        blocked = true;
        reason = 'Ctrl+Shift+W (Close window) is disabled during the test';
      }
      
      // Alt+Left - Browser back
      if (isAlt && key === 'ArrowLeft') {
        blocked = true;
        reason = 'Alt+Left (Browser back) is disabled during the test';
      }
      
      // Alt+Right - Browser forward
      if (isAlt && key === 'ArrowRight') {
        blocked = true;
        reason = 'Alt+Right (Browser forward) is disabled during the test';
      }
      
      // Ctrl+L / Cmd+L - Focus address bar
      if (isCtrl && (key === 'l' || key === 'L')) {
        blocked = true;
        reason = 'Ctrl+L (Address bar) is disabled during the test';
      }
      
      // Alt+D - Focus address bar (Windows)
      if (isAlt && (key === 'd' || key === 'D')) {
        blocked = true;
        reason = 'Alt+D (Address bar) is disabled during the test';
      }
      
      // F6 - Focus address bar
      if (key === 'F6') {
        blocked = true;
        reason = 'F6 (Address bar focus) is disabled during the test';
      }
      
      // Alt+Home - Browser home
      if (isAlt && key === 'Home') {
        blocked = true;
        reason = 'Alt+Home (Browser home) is disabled during the test';
      }
      
      // Ctrl+N / Cmd+N - New window
      if (isCtrl && (key === 'n' || key === 'N') && !event.shiftKey) {
        blocked = true;
        reason = 'Ctrl+N (New window) is disabled during the test';
      }
      
      // Ctrl+T / Cmd+T - New tab
      if (isCtrl && (key === 't' || key === 'T') && !event.shiftKey) {
        blocked = true;
        reason = 'Ctrl+T (New tab) is disabled during the test';
      }
      
      // Ctrl+Shift+T - Reopen closed tab
      if (isCtrl && event.shiftKey && (key === 't' || key === 'T')) {
        blocked = true;
        reason = 'Ctrl+Shift+T (Reopen tab) is disabled during the test';
      }
      
      // Backspace - Browser back (when not in input)
      if (key === 'Backspace') {
        const tagName = event.target.tagName.toLowerCase();
        const isInput = tagName === 'input' || tagName === 'textarea' || event.target.isContentEditable;
        if (!isInput) {
          blocked = true;
          reason = 'Backspace navigation is disabled during the test';
        }
      }

      // Alt+F4 - Close window (Windows)
      if (isAlt && key === 'F4') {
        blocked = true;
        reason = 'Alt+F4 (Close window) is disabled during the test';
      }

      if (blocked) {
        event.preventDefault();
        event.stopPropagation();
        console.log(`⌨️ Blocked keyboard shortcut: ${reason}`);
        
        // Show a non-intrusive warning (don't count as violation for keyboard shortcuts)
        setNavigationWarningMessage(`🚫 ${reason}`);
        setShowNavigationWarning(true);
        
        return false;
      }
    };

    // Use capture phase to intercept before any other handler
    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isValidState, testTerminated, testCompleted]);

  // ════════════════════════════════════════════════════════════════════
  // 4. BLOCK RIGHT-CLICK CONTEXT MENU (prevents "Back", "Forward", "Reload")
  // ════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!isValidState || testTerminated || testCompleted) return;

    const handleContextMenu = (event) => {
      if (!testActiveRef.current) return;
      
      event.preventDefault();
      console.log('🖱️ Right-click blocked during test');
      
      setNavigationWarningMessage('🚫 Right-click is disabled during the test to prevent navigation.');
      setShowNavigationWarning(true);
      
      return false;
    };

    window.addEventListener('contextmenu', handleContextMenu, true);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu, true);
    };
  }, [isValidState, testTerminated, testCompleted]);

  // ════════════════════════════════════════════════════════════════════
  // 5. DETECT TAB VISIBILITY CHANGE (switching tabs / minimizing)
  // ════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!isValidState || testTerminated || testCompleted) return;

    const handleVisibilityChange = () => {
      if (!testActiveRef.current) return;
      
      if (document.hidden) {
        console.log('👁️ Tab became hidden - user switched away');
        handleNavigationViolation(
          'You switched away from the test tab. Leaving the test window is not allowed.'
        );
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isValidState, testTerminated, testCompleted, handleNavigationViolation]);

  // ════════════════════════════════════════════════════════════════════
  // 6. DETECT WINDOW BLUR (clicking outside browser window)
  // ════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!isValidState || testTerminated || testCompleted) return;

    let blurTimeout = null;

    const handleWindowBlur = () => {
      if (!testActiveRef.current) return;
      
      // Small delay to avoid false positives from browser UI interactions
      blurTimeout = setTimeout(() => {
        if (document.hidden) {
          // Already handled by visibilitychange
          return;
        }
        console.log('🪟 Window lost focus');
        // Only warn, don't count as violation for window blur alone
        setNavigationWarningMessage(
          '⚠️ Warning: Please stay focused on the test window. Switching to other applications may be flagged.'
        );
        setShowNavigationWarning(true);
      }, 500);
    };

    const handleWindowFocus = () => {
      if (blurTimeout) {
        clearTimeout(blurTimeout);
        blurTimeout = null;
      }
    };

    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      if (blurTimeout) clearTimeout(blurTimeout);
    };
  }, [isValidState, testTerminated, testCompleted]);

  // ════════════════════════════════════════════════════════════════════
  // 7. BLOCK DRAG AND DROP OF LINKS (prevents dropping URLs into address bar)
  // ════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!isValidState || testTerminated || testCompleted) return;

    const handleDragStart = (event) => {
      // Only block drag of links/anchors
      if (event.target.tagName === 'A' || event.target.closest('a')) {
        event.preventDefault();
        console.log('🔗 Link drag blocked during test');
      }
    };

    const handleDrop = (event) => {
      event.preventDefault();
      console.log('📎 Drop blocked during test');
    };

    document.addEventListener('dragstart', handleDragStart, true);
    document.addEventListener('drop', handleDrop, true);

    return () => {
      document.removeEventListener('dragstart', handleDragStart, true);
      document.removeEventListener('drop', handleDrop, true);
    };
  }, [isValidState, testTerminated, testCompleted]);

  // ════════════════════════════════════════════════════════════════════
  // 8. CLEANUP - Mark test as inactive when component unmounts
  // ════════════════════════════════════════════════════════════════════
  useEffect(() => {
    return () => {
      testActiveRef.current = false;
    };
  }, []);

  // Cache the initial question
  useEffect(() => {
    if (currentQuestion.question && currentQuestion.questionNumber && isValidState) {
      questionCacheRef.current[currentQuestion.questionNumber] = { ...currentQuestion };
      console.log('Cached question:', currentQuestion.questionNumber, questionCacheRef.current);
    }
  }, [isValidState, currentQuestion.question, currentQuestion.questionNumber]);

  // Determine if current question is MCQ
  const isCurrentMCQ = () => {
    if (currentQuestion.options && currentQuestion.options.length > 0) {
      return true;
    }
    if (currentQuestion.isMCQ !== undefined && currentQuestion.isMCQ !== null) {
      return currentQuestion.isMCQ;
    }
    const sectionConfig = SECTIONS[currentQuestion.questionType];
    return sectionConfig?.isMCQ ?? false;
  };

  // Get section start question number
  const getSectionStartQuestion = (sectionName) => {
    const normalized = normalizeSectionName(sectionName);
    if (normalized === 'aptitude') return 1;
    if (normalized === 'mcq') return (sectionQuestionCount.aptitude?.total || 10) + 1;
    if (normalized === 'coding') return (sectionQuestionCount.aptitude?.total || 10) + (sectionQuestionCount.mcq?.total || 10) + 1;
    return 1;
  };

  // Get section for a question number
  const getSectionForQuestion = (questionNum) => {
    const aptitudeEnd = sectionQuestionCount.aptitude?.total || 10;
    const mcqEnd = aptitudeEnd + (sectionQuestionCount.mcq?.total || 10);
    
    if (questionNum <= aptitudeEnd) return 'aptitude';
    if (questionNum <= mcqEnd) return 'mcq';
    return 'coding';
  };

  // Calculate section progress based on answered questions
  const getSectionProgress = () => {
    const normalizedSection = normalizeSectionName(currentSection);
    const sectionConfig = sectionQuestionCount[normalizedSection];
    if (!sectionConfig) return 0;
    
    let answeredInSection = 0;
    const sectionStart = getSectionStartQuestion(normalizedSection);
    const sectionEnd = sectionStart + sectionConfig.total - 1;
    
    for (let q = sectionStart; q <= sectionEnd; q++) {
      if (userAnswers[q] && userAnswers[q] !== '') {
        answeredInSection++;
      }
    }
    
    return (answeredInSection / sectionConfig.total) * 100;
  };

  // Get current section index for stepper
  const getSectionIndex = () => {
    const sections = ['aptitude', 'mcq', 'coding'];
    const normalizedSection = normalizeSectionName(currentSection);
    return sections.indexOf(normalizedSection);
  };

  // Get section display order for stepper
  const getStepperSections = () => {
    return [
      { key: 'aptitude', ...SECTIONS.aptitude },
      { key: 'mcq', ...SECTIONS.mcq },
      { key: 'coding', ...SECTIONS.coding }
    ];
  };

  // Get answered and unanswered question counts
  const getQuestionStats = () => {
    let answered = 0;
    let unanswered = 0;
    const unansweredList = [];
    
    for (let q = 1; q <= totalQuestions; q++) {
      if (userAnswers[q] && userAnswers[q] !== '') {
        answered++;
      } else {
        unanswered++;
        unansweredList.push({
          questionNumber: q,
          section: getSectionForQuestion(q)
        });
      }
    }
    
    return { answered, unanswered, unansweredList };
  };

  // Format time as MM:SS or HH:MM:SS
  const formatTime = (seconds) => {
    if (seconds < 0) seconds = 0;
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Format time for display with labels
  const formatTimeWithLabels = (seconds) => {
    if (seconds < 0) seconds = 0;
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    let parts = [];
    if (hrs > 0) parts.push(`${hrs}h`);
    if (mins > 0) parts.push(`${mins}m`);
    if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);
    
    return parts.join(' ');
  };

  // Total test time tracking
  useEffect(() => {
    if (!isValidState) return;

    const totalTimer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - testStartTime) / 1000);
      setTotalTimeUsed(elapsed);
      setTotalTimeRemaining(Math.max(0, totalTestTimeSeconds - elapsed));
    }, 1000);

    return () => clearInterval(totalTimer);
  }, [testStartTime, totalTestTimeSeconds, isValidState]);

  // Per-question timer effect
  useEffect(() => {
    if (!isValidState || testCompleted || loading || !testId || showSectionCompleteDialog || navigating || showSubmitDialog) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleSkipQuestion();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isValidState, testCompleted, loading, currentQuestion.questionNumber, testId, showSectionCompleteDialog, navigating, showSubmitDialog]);

  // Reset timer and restore answer when question changes
  useEffect(() => {
    if (!isValidState) return;

    setTimeLeft(currentQuestion.timeLimit || 90);
    setVisitedQuestions(prev => new Set([...prev, currentQuestion.questionNumber]));
    
    const savedAnswer = userAnswers[currentQuestion.questionNumber];
    if (savedAnswer !== undefined && savedAnswer !== '') {
      const isMCQ = (currentQuestion.options && currentQuestion.options.length > 0) || 
                    currentQuestion.isMCQ === true;
      
      if (isMCQ) {
        setSelectedOption(savedAnswer);
        setAnswer('');
      } else {
        setAnswer(savedAnswer);
        setSelectedOption('');
      }
    } else {
      setAnswer('');
      setSelectedOption('');
    }
  }, [currentQuestion.questionNumber, currentQuestion.timeLimit, currentQuestion.options, currentQuestion.isMCQ, userAnswers, isValidState]);

  // Update current section based on question type
  useEffect(() => {
    if (!isValidState) return;
    if (currentQuestion.questionType) {
      setCurrentSection(normalizeSectionName(currentQuestion.questionType));
    }
  }, [currentQuestion.questionType, isValidState]);

  // Update highest question reached
  useEffect(() => {
    if (currentQuestion.questionNumber > highestQuestionReached) {
      setHighestQuestionReached(currentQuestion.questionNumber);
    }
  }, [currentQuestion.questionNumber]);

  // Auto-dismiss navigation warning after 4 seconds
  useEffect(() => {
    if (showNavigationWarning) {
      const timer = setTimeout(() => {
        setShowNavigationWarning(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [showNavigationWarning]);

  // ============ CONDITIONAL RETURNS - ONLY AFTER ALL HOOKS ============

  if (!isValidState) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress sx={{ mb: 3 }} />
        <Typography variant="h6" color="text.secondary">
          Redirecting...
        </Typography>
      </Container>
    );
  }

  // ============ TEST TERMINATED SCREEN ============
  if (testTerminated) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Paper 
          elevation={3} 
          sx={{ 
            p: 4, 
            textAlign: 'center', 
            borderRadius: 3,
            borderTop: `4px solid ${theme.palette.error.main}`
          }}
        >
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              backgroundColor: alpha(theme.palette.error.main, 0.1),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
              mb: 3
            }}
          >
            <CancelIcon sx={{ fontSize: 48, color: theme.palette.error.main }} />
          </Box>
          
          <Typography variant="h4" fontWeight="bold" color="error.main" gutterBottom>
            Test Terminated
          </Typography>
          
          <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
            <Typography variant="body1" fontWeight="medium" gutterBottom>
              Your test session has been terminated.
            </Typography>
            <Typography variant="body2">
              {terminationReason || 'The test was terminated due to a violation of test rules.'}
            </Typography>
          </Alert>

          {navigationViolationCount > 0 && (
            <Alert severity="warning" sx={{ mb: 3, textAlign: 'left' }}>
              <Typography variant="body2">
                Total navigation violations recorded: <strong>{navigationViolationCount}</strong>
              </Typography>
            </Alert>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/student/mock-tests', { replace: true })}
              sx={{ py: 1.5 }}
            >
              Go to Mock Tests
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/student/dashboard', { replace: true })}
            >
              Go to Dashboard
            </Button>
          </Box>
        </Paper>
      </Container>
    );
  }

  const handleAnswerChange = (event) => {
    const newAnswer = event.target.value;
    setAnswer(newAnswer);
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestion.questionNumber]: newAnswer
    }));
    if (newAnswer) {
      setSkippedQuestions(prev => {
        const newSet = new Set([...prev]);
        newSet.delete(currentQuestion.questionNumber);
        return newSet;
      });
    }
  };

  const handleOptionSelect = (event) => {
    const newOption = event.target.value;
    setSelectedOption(newOption);
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestion.questionNumber]: newOption
    }));
    setSkippedQuestions(prev => {
      const newSet = new Set([...prev]);
      newSet.delete(currentQuestion.questionNumber);
      return newSet;
    });
  };

  // Handle double-click to unselect an option
  const handleOptionDoubleClick = (optionIndex) => {
    if (selectedOption === optionIndex) {
      setSelectedOption('');
      setUserAnswers(prev => {
        const newAnswers = { ...prev };
        delete newAnswers[currentQuestion.questionNumber];
        return newAnswers;
      });
    }
  };

  const getAnswerToSubmit = () => {
    if (isCurrentMCQ()) {
      const optionIndex = parseInt(selectedOption);
      if (!isNaN(optionIndex) && currentQuestion.options && currentQuestion.options[optionIndex] !== undefined) {
        const answerText = currentQuestion.options[optionIndex];
        console.log(`MCQ Answer: Index ${selectedOption} -> Text "${answerText}"`);
        return answerText;
      }
      return selectedOption;
    }
    return answer.trim();
  };

  const hasAnswer = () => {
    if (isCurrentMCQ()) {
      return selectedOption !== '';
    }
    return answer.trim() !== '';
  };

  // ════════════════════════════════════════════════════════════
  // FIXED: New function to handle test completion with API data
  // ════════════════════════════════════════════════════════════
  const handleTestComplete = (response) => {
    console.log('🎯 Test completed! API Response:', response);
    
    // Mark test as inactive so navigation guards stop
    testActiveRef.current = false;
    
    sessionStorage.setItem(`test_submitted_${testId}`, 'true');
    
    // Build results from API response (this is the ACTUAL evaluation from backend)
    const finalResults = {
      testId: testId,
      test_id: testId,
      userType: userType,
      user_type: userType,
      score: response.score || 0,
      totalQuestions: response.totalQuestions || response.total_questions || totalQuestions,
      total_questions: response.totalQuestions || response.total_questions || totalQuestions,
      scorePercentage: response.scorePercentage || response.score_percentage || 0,
      score_percentage: response.scorePercentage || response.score_percentage || 0,
      analytics: response.analytics || response.evaluation_report || '',
      sectionScores: response.sectionScores || response.section_scores || {},
      section_scores: response.sectionScores || response.section_scores || {},
      sectionDetails: response.sectionDetails || response.section_details || {},
      section_details: response.sectionDetails || response.section_details || {},
      timeUsed: totalTimeUsed,
      warningCount: response.warningCount || response.warning_count || 0,
      terminatedByWarnings: response.terminatedByWarnings || response.terminated_by_warnings || false,
      summary: response.summary || {},
      codingResults: response.codingResults || response.coding_results || {},
      coding_results: response.codingResults || response.coding_results || {},
      navigationViolations: navigationViolationCount,
      raw: response  // Keep raw response for debugging
    };
    
    console.log('📊 Final Results to pass:', finalResults);
    
    setTestCompleted(true);
    setResults(finalResults);
    
    // Navigate to results page with actual evaluation data
    navigate('/student/mock-tests/results', {
      state: {
        results: finalResults,
        testType: 'developer',
        testData: testData
      },
      replace: true
    });
  };

  // ============ PREVIOUS BUTTON - Client-side navigation ============
  const handlePreviousQuestion = () => {
    if (currentQuestion.questionNumber <= 1) return;
    
    if (!hasAnswer()) {
      setSkippedQuestions(prev => new Set([...prev, currentQuestion.questionNumber]));
    }
    
    const prevQuestionNum = currentQuestion.questionNumber - 1;
    const cachedQuestion = questionCacheRef.current[prevQuestionNum];
    
    if (cachedQuestion) {
      console.log('Navigating to cached question:', prevQuestionNum, cachedQuestion);
      setCurrentQuestion({ ...cachedQuestion });
    } else {
      setError('Previous question not available in cache.');
    }
  };

  // ============ SKIP BUTTON - Just navigate forward without submitting ============
  const handleSkipQuestion = async () => {
    setSkippedQuestions(prev => new Set([...prev, currentQuestion.questionNumber]));
    
    if (!hasAnswer()) {
      setUserAnswers(prev => {
        const newAnswers = { ...prev };
        delete newAnswers[currentQuestion.questionNumber];
        return newAnswers;
      });
    }

    const nextQuestionNum = currentQuestion.questionNumber + 1;
    
    if (nextQuestionNum > totalQuestions) {
      setShowSubmitDialog(true);
      return;
    }
    
    const cachedNextQuestion = questionCacheRef.current[nextQuestionNum];

    if (cachedNextQuestion) {
      console.log('Skipping to cached question:', nextQuestionNum);
      
      const currentSec = getSectionForQuestion(currentQuestion.questionNumber);
      const nextSec = getSectionForQuestion(nextQuestionNum);
      
      if (currentSec !== nextSec) {
        setPreviousSection(currentSec);
        setNextSectionName(nextSec);
        setCompletedSections(prev => {
          if (!prev.includes(currentSec)) {
            return [...prev, currentSec];
          }
          return prev;
        });
        setShowSectionCompleteDialog(true);
      }
      
      setCurrentQuestion({ ...cachedNextQuestion });
    } else {
      setSubmitting(true);
      setError('');

      try {
        const response = await mockTestAPI.submitAnswerWithData(
          testId,
          currentQuestion.questionNumber,
          userAnswers[currentQuestion.questionNumber] || '__SKIPPED__'
        );

        console.log('Skip/Navigate response:', response);

        // ════════════════════════════════════════════════════════════
        // FIXED: Check for test completion and use API response
        // ════════════════════════════════════════════════════════════
        if (response.testCompleted || response.test_completed) {
          handleTestComplete(response);
        } else if (response.nextQuestion || response.next_question) {
          handleNextQuestion(response.nextQuestion || response.next_question, response);
        }
      } catch (error) {
        console.error('Failed to get next question:', error);
        setError(`Failed to navigate: ${mockTestAPI.getErrorMessage(error)}`);
      } finally {
        setSubmitting(false);
      }
    }
  };

  // ============ SUBMIT/SAVE ANSWER ============
  const handleSubmitAnswer = async (isAutoSubmit = false) => {
    if (!testId) {
      setError('Test ID is missing. Cannot submit answer.');
      return;
    }

    const answerToSubmit = getAnswerToSubmit();

    if (!isAutoSubmit && !answerToSubmit) {
      setError('Please provide an answer before submitting.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      setUserAnswers(prev => ({
        ...prev,
        [currentQuestion.questionNumber]: answerToSubmit || ''
      }));

      setSkippedQuestions(prev => {
        const newSet = new Set([...prev]);
        newSet.delete(currentQuestion.questionNumber);
        return newSet;
      });

      const timeTaken = currentQuestion.timeLimit - timeLeft;

      const response = await mockTestAPI.submitAnswer({
        test_id: testId,
        question_number: currentQuestion.questionNumber,
        answer: answerToSubmit || 'No answer provided',
        time_taken: timeTaken
      });

      console.log('Submit response:', response);

      // ════════════════════════════════════════════════════════════
      // FIXED: Check for test completion and use API response
      // ════════════════════════════════════════════════════════════
      if (response.testCompleted || response.test_completed || response.isComplete || response.is_complete) {
        handleTestComplete(response);
        return;
      }

      const nq = response.nextQuestion || response.next_question || response;
      if (nq && (nq.questionHtml || nq.question_html || nq.question)) {
        handleNextQuestion(nq, response);
      } else {
        const nextQuestionNum = currentQuestion.questionNumber + 1;
        if (nextQuestionNum > totalQuestions) {
          setShowSubmitDialog(true);
        } else {
          const cachedQuestion = questionCacheRef.current[nextQuestionNum];
          if (cachedQuestion) {
            const currentSec = getSectionForQuestion(currentQuestion.questionNumber);
            const nextSec = getSectionForQuestion(nextQuestionNum);
            
            if (currentSec !== nextSec) {
              setPreviousSection(currentSec);
              setNextSectionName(nextSec);
              setCompletedSections(prev => {
                if (!prev.includes(currentSec)) {
                  return [...prev, currentSec];
                }
                return prev;
              });
              setShowSectionCompleteDialog(true);
            }
            
            setCurrentQuestion({ ...cachedQuestion });
          } else {
            setShowSubmitDialog(true);
          }
        }
      }
    } catch (error) {
      console.error('Failed to submit answer:', error);
      setError(`Failed to submit answer: ${mockTestAPI.getErrorMessage(error)}`);
    } finally {
      setSubmitting(false);
    }
  };

  // ============ NAVIGATE TO SPECIFIC QUESTION (from final dialog) ============
  const navigateToQuestion = (questionNum) => {
    const cachedQuestion = questionCacheRef.current[questionNum];
    if (cachedQuestion) {
      setShowSubmitDialog(false);
      setCurrentQuestion({ ...cachedQuestion });
    } else {
      setError(`Question ${questionNum} is not available. Please navigate sequentially.`);
    }
  };

  // ════════════════════════════════════════════════════════════
  // FIXED: Final submit now properly calls backend and uses response
  // ════════════════════════════════════════════════════════════
  const handleFinalSubmit = async () => {
    setSubmitting(true);
    setError('');

    try {
      // Submit the last answer if there is one
      const answerToSubmit = getAnswerToSubmit();
      
      console.log('📤 Final submit - submitting last answer...');
      
      const response = await mockTestAPI.submitAnswer({
        test_id: testId,
        question_number: currentQuestion.questionNumber,
        answer: answerToSubmit || '__FINAL_SUBMIT__'
      });

      console.log('📥 Final submit response:', response);

      // The response should contain the evaluation results
      if (response.testCompleted || response.test_completed) {
        handleTestComplete(response);
      } else {
        // If not completed yet, try to get results directly
        console.log('⚠️ Test not marked complete, fetching results...');
        try {
          const resultsResponse = await mockTestAPI.getTestResults(testId);
          console.log('📊 Fetched results:', resultsResponse);
          
          handleTestComplete({
            ...resultsResponse,
            testCompleted: true
          });
        } catch (fetchError) {
          console.error('Failed to fetch results:', fetchError);
          // Fallback to basic completion
          const stats = getQuestionStats();
          handleTestComplete({
            testCompleted: true,
            score: 0,
            totalQuestions: totalQuestions,
            scorePercentage: 0,
            sectionScores: {},
            analytics: 'Results are being processed. Please check back later.',
            answered: stats.answered,
            unanswered: stats.unanswered
          });
        }
      }
    } catch (error) {
      console.error('Failed to submit test:', error);
      setError(`Failed to submit test: ${mockTestAPI.getErrorMessage(error)}`);
      setSubmitting(false);
    }
  };

  // ============ HELPER: Handle next question ============
  const handleNextQuestion = (nextQuestion, response) => {
    const nextQuestionType = normalizeSectionName(
      nextQuestion.questionType || nextQuestion.question_type || 'mcq'
    );
    const nextIsMCQ = nextQuestion.isMcq !== undefined ? nextQuestion.isMcq : 
                     nextQuestion.is_mcq !== undefined ? nextQuestion.is_mcq :
                     (nextQuestion.options && nextQuestion.options.length > 0);
    
    const newQuestion = {
      question: nextQuestion.questionHtml || nextQuestion.question_html || nextQuestion.question || '',
      questionNumber: nextQuestion.questionNumber || nextQuestion.question_number,
      questionType: nextQuestionType,
      options: nextQuestion.options || null,
      isMCQ: nextIsMCQ,
      timeLimit: nextQuestion.timeLimit || nextQuestion.time_limit || 90,
      title: nextQuestion.title || ''
    };

    questionCacheRef.current[newQuestion.questionNumber] = { ...newQuestion };
    console.log('Cached new question:', newQuestion.questionNumber, questionCacheRef.current);

    const currentSec = getSectionForQuestion(currentQuestion.questionNumber);
    const nextSec = getSectionForQuestion(newQuestion.questionNumber);
    
    if (currentSec !== nextSec) {
      setPreviousSection(currentSec);
      setNextSectionName(nextSec);
      setCompletedSections(prev => {
        if (!prev.includes(currentSec)) {
          return [...prev, currentSec];
        }
        return prev;
      });
      setShowSectionCompleteDialog(true);
    }
    
    setCurrentQuestion(newQuestion);
    setAnswer('');
    setSelectedOption('');
  };

  const handleContinueToNextSection = () => {
    setShowSectionCompleteDialog(false);
    setCurrentSection(normalizeSectionName(currentQuestion.questionType));
  };

  const getSectionIcon = (sectionName) => {
    const normalizedName = normalizeSectionName(sectionName);
    const section = SECTIONS[normalizedName];
    if (!section) return <CodeIcon />;
    const IconComponent = section.icon;
    return <IconComponent />;
  };

  // Check if we can navigate to previous
  const canGoPrevious = currentQuestion.questionNumber > 1;
  
  // Check if current question has an answer
  const isCurrentAnswered = userAnswers[currentQuestion.questionNumber] && userAnswers[currentQuestion.questionNumber] !== '';
  
  // Check if current question was skipped
  const isCurrentSkipped = skippedQuestions.has(currentQuestion.questionNumber);

  // Get question stats for final dialog
  const questionStats = getQuestionStats();

  // Loading state
  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>Processing your answer...</Typography>
      </Container>
    );
  }

  // Error state - no question
  if (!currentQuestion.question && !loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
        <Alert severity="error" sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>No Question Data Available</Typography>
          <Typography variant="body2">Please start a new test.</Typography>
        </Alert>
        <Button variant="contained" onClick={() => navigate('/student/mock-tests')}>
          Start New Test
        </Button>
      </Container>
    );
  }

  // Test completed state
  if (testCompleted && results) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
        <TrophyIcon sx={{ fontSize: 80, color: theme.palette.warning.main, mb: 2 }} />
        <Typography variant="h4" sx={{ mb: 2, color: theme.palette.success.main }}>
          🎉 Test Completed!
        </Typography>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Score: {results.score || 0} / {totalQuestions}
        </Typography>
        <CircularProgress sx={{ mt: 2 }} />
        <Typography variant="body2" sx={{ mt: 2 }}>Redirecting to results...</Typography>
      </Container>
    );
  }

  const normalizedCurrentSection = normalizeSectionName(currentSection);
  const currentSectionConfig = SECTIONS[normalizedCurrentSection] || SECTIONS.aptitude;
  const showMCQOptions = isCurrentMCQ() && currentQuestion.options && currentQuestion.options.length > 0;

  // Calculate section question numbers for display
  const getSectionQuestionDisplay = () => {
    const sectionStart = getSectionStartQuestion(normalizedCurrentSection);
    const sectionTotal = sectionQuestionCount[normalizedCurrentSection]?.total || 0;
    const currentInSection = currentQuestion.questionNumber - sectionStart + 1;
    return `${currentInSection}/${sectionTotal}`;
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      
      {/* ════════ NAVIGATION WARNING BANNER (floating) ════════ */}
      {showNavigationWarning && (
        <Paper
          elevation={6}
          sx={{
            position: 'fixed',
            top: 16,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9999,
            maxWidth: 600,
            width: '90%',
            borderRadius: 3,
            overflow: 'hidden',
            animation: 'slideDown 0.3s ease-out',
            '@keyframes slideDown': {
              from: { opacity: 0, transform: 'translateX(-50%) translateY(-20px)' },
              to: { opacity: 1, transform: 'translateX(-50%) translateY(0)' }
            }
          }}
        >
          <Alert 
            severity="warning" 
            variant="filled"
            onClose={() => setShowNavigationWarning(false)}
            sx={{ 
              fontSize: '0.95rem',
              '& .MuiAlert-message': { width: '100%' }
            }}
          >
            <Typography variant="body2" fontWeight="bold">
              {navigationWarningMessage}
            </Typography>
            {navigationViolationCount > 0 && (
              <Typography variant="caption" sx={{ mt: 0.5, display: 'block', opacity: 0.9 }}>
                Violations: {navigationViolationCount}/{MAX_NAVIGATION_VIOLATIONS} — Test will terminate at {MAX_NAVIGATION_VIOLATIONS} violations
              </Typography>
            )}
          </Alert>
        </Paper>
      )}

      {/* DEVELOPER BADGE */}
      <Paper 
        elevation={1} 
        sx={{ 
          p: 1.5, 
          mb: 2, 
          borderRadius: 2, 
          backgroundColor: alpha('#2196f3', 0.1),
          border: `2px solid #2196f3`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1
        }}
      >
        <Typography variant="subtitle1" fontWeight="bold" color="#2196f3">
          🔵 DEVELOPER TRACK - Aptitude + MCQs + Coding
        </Typography>
      </Paper>

      {/* Violation Counter Banner - persistent if violations > 0 */}
      {navigationViolationCount > 0 && !showNavigationWarning && (
        <Alert 
          severity={navigationViolationCount >= 2 ? 'error' : 'warning'} 
          sx={{ mb: 2 }}
          icon={<WarningIcon />}
        >
          <Typography variant="body2">
            ⚠️ Navigation violations: <strong>{navigationViolationCount}/{MAX_NAVIGATION_VIOLATIONS}</strong>
            {navigationViolationCount >= 2 && ' — One more violation will terminate your test!'}
          </Typography>
        </Alert>
      )}

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Total Time Display */}
      <Paper elevation={2} sx={{ p: 2, mb: 2, borderRadius: 2, backgroundColor: alpha(theme.palette.info.main, 0.05) }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AccessTimeIcon color="info" />
            <Typography variant="body2" color="text.secondary">
              Time Used: <strong>{formatTimeWithLabels(totalTimeUsed)}</strong>
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TimerIcon color={totalTimeRemaining < 300 ? 'error' : 'primary'} />
            <Typography variant="body2" color={totalTimeRemaining < 300 ? 'error' : 'text.secondary'}>
              Total Remaining: <strong>{formatTimeWithLabels(totalTimeRemaining)}</strong>
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AssignmentIcon color="success" />
            <Typography variant="body2" color="text.secondary">
              Answered: <strong>{questionStats.answered}/{totalQuestions}</strong>
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Section Stepper */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
        <Stepper 
          activeStep={getSectionIndex()} 
          alternativeLabel 
          connector={<ColorlibConnector />}
        >
          {getStepperSections().map(({ key, name, icon, color }) => (
            <Step key={key} completed={completedSections.includes(key)}>
              <StepLabel
                StepIconComponent={() => (
                  <Box
                    sx={{
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: completedSections.includes(key) 
                        ? theme.palette.success.main 
                        : normalizedCurrentSection === key 
                          ? color 
                          : theme.palette.grey[300],
                      color: 'white',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {completedSections.includes(key) ? (
                      <CheckCircleIcon />
                    ) : (
                      React.createElement(icon)
                    )}
                  </Box>
                )}
              >
                <Typography 
                  variant="subtitle1" 
                  fontWeight={normalizedCurrentSection === key ? 'bold' : 'normal'}
                  color={normalizedCurrentSection === key ? color : 'text.secondary'}
                >
                  {name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {sectionQuestionCount[key]?.total || 0} questions
                </Typography>
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Header with Progress */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: alpha(currentSectionConfig.color, 0.1),
                color: currentSectionConfig.color
              }}
            >
              {getSectionIcon(currentSection)}
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 'bold', color: currentSectionConfig.color }}>
                {currentSectionConfig.name} Section
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {currentSectionConfig.description}
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Chip
              icon={<TimerIcon />}
              label={formatTime(timeLeft)}
              color={timeLeft < 30 ? 'error' : timeLeft < 60 ? 'warning' : 'primary'}
              sx={{ fontSize: '1.2rem', fontWeight: 'bold', px: 2, py: 2.5 }}
            />
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="body1" fontWeight="bold">
                Question {currentQuestion.questionNumber} of {totalQuestions}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Section: {getSectionQuestionDisplay()}
              </Typography>
            </Box>
          </Box>
        </Box>
        
        {/* Section Progress */}
        <LinearProgress 
          variant="determinate" 
          value={getSectionProgress()} 
          sx={{ 
            height: 8, 
            borderRadius: 4,
            backgroundColor: alpha(currentSectionConfig.color, 0.1),
            '& .MuiLinearProgress-bar': {
              borderRadius: 4,
              backgroundColor: currentSectionConfig.color
            }
          }} 
        />
      </Paper>

      {/* Question Card */}
      <Card elevation={3} sx={{ mb: 4, borderRadius: 3, borderTop: `4px solid ${currentSectionConfig.color}` }}>
        <CardContent sx={{ p: 4 }}>
          {/* Question Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip 
                label={`Q${currentQuestion.questionNumber}`}
                sx={{ 
                  backgroundColor: currentSectionConfig.color,
                  color: 'white',
                  fontWeight: 'bold'
                }}
              />
              <Chip 
                label={showMCQOptions ? 'MCQ' : 'Coding'}
                variant="outlined"
                size="small"
              />
              {isCurrentAnswered && (
                <Chip 
                  label="Answered"
                  color="success"
                  size="small"
                  icon={<CheckCircleIcon />}
                />
              )}
              {isCurrentSkipped && !isCurrentAnswered && (
                <Chip 
                  label="Skipped"
                  color="warning"
                  size="small"
                  icon={<SkipNextIcon />}
                />
              )}
            </Box>
            {hasAnswer() && (
              <CheckCircleIcon sx={{ color: theme.palette.success.main, fontSize: 32 }} />
            )}
          </Box>

          {/* Question Title */}
          {currentQuestion.title && (
            <Typography variant="subtitle1" color="text.secondary" gutterBottom>
              {currentQuestion.title}
            </Typography>
          )}

          {/* Question */}
          <Box 
            sx={{ 
              mb: 4, 
              lineHeight: 1.8,
              fontSize: '1.1rem',
              '& pre': { 
                backgroundColor: alpha(theme.palette.primary.main, 0.05),
                p: 2,
                borderRadius: 1,
                overflow: 'auto',
                fontFamily: 'Monaco, Consolas, monospace'
              },
              '& code': {
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                padding: '2px 6px',
                borderRadius: 1,
                fontFamily: 'Monaco, Consolas, monospace'
              }
            }}
            dangerouslySetInnerHTML={{ __html: currentQuestion.question }}
          />

          {/* Answer Section */}
          {showMCQOptions ? (
            /* MCQ Options - Radio Buttons with double-click to unselect */
            <FormControl component="fieldset" sx={{ width: '100%' }}>
              <RadioGroup
                value={selectedOption}
                onChange={handleOptionSelect}
              >
                {currentQuestion.options.map((option, index) => (
                  <Paper
                    key={index}
                    elevation={selectedOption === String(index) ? 3 : 1}
                    onDoubleClick={() => handleOptionDoubleClick(String(index))}
                    sx={{
                      mb: 2,
                      p: 0,
                      borderRadius: 2,
                      border: selectedOption === String(index) 
                        ? `2px solid ${currentSectionConfig.color}` 
                        : '1px solid #e0e0e0',
                      backgroundColor: selectedOption === String(index) 
                        ? alpha(currentSectionConfig.color, 0.05) 
                        : 'white',
                      transition: 'all 0.2s ease',
                      cursor: 'pointer',
                      userSelect: 'none',
                      '&:hover': {
                        backgroundColor: alpha(currentSectionConfig.color, 0.08),
                        borderColor: currentSectionConfig.color
                      }
                    }}
                  >
                    <FormControlLabel
                      value={String(index)}
                      control={
                        <Radio 
                          sx={{ 
                            color: currentSectionConfig.color,
                            '&.Mui-checked': { color: currentSectionConfig.color }
                          }} 
                        />
                      }
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1 }}>
                          <Chip 
                            label={String.fromCharCode(65 + index)} 
                            size="small"
                            sx={{ 
                              fontWeight: 'bold',
                              backgroundColor: selectedOption === String(index) 
                                ? currentSectionConfig.color 
                                : '#e0e0e0',
                              color: selectedOption === String(index) ? 'white' : 'inherit'
                            }}
                          />
                          <Typography variant="body1">{option}</Typography>
                        </Box>
                      }
                      sx={{ 
                        m: 0, 
                        p: 2, 
                        width: '100%',
                        '& .MuiFormControlLabel-label': { width: '100%' }
                      }}
                    />
                  </Paper>
                ))}
              </RadioGroup>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic' }}>
                💡 Tip: Double-click on a selected answer to unselect it
              </Typography>
            </FormControl>
          ) : (
            /* Text Input for Coding */
            <TextField
              multiline
              rows={15}
              fullWidth
              placeholder={`// Write your solution here
function solution() {
  // Your code here
  
}

// Explanation:
// Time Complexity: O(n)
// Space Complexity: O(1)
// Approach: Describe your approach here...`}
              value={answer}
              onChange={handleAnswerChange}
              sx={{
                '& .MuiOutlinedInput-root': {
                  fontFamily: 'Monaco, Consolas, monospace',
                  fontSize: '0.95rem',
                  lineHeight: 1.6,
                  backgroundColor: alpha(currentSectionConfig.color, 0.02),
                  '&:hover': {
                    backgroundColor: alpha(currentSectionConfig.color, 0.04),
                  },
                  '&.Mui-focused': {
                    backgroundColor: alpha(currentSectionConfig.color, 0.06),
                  }
                }
              }}
            />
          )}

          {/* Skipped indicator */}
          {isCurrentSkipped && !isCurrentAnswered && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              You skipped this question earlier. You can now provide an answer.
            </Alert>
          )}
          
          {/* Answer can be changed indicator */}
          {isCurrentAnswered && (
            <Alert severity="info" sx={{ mt: 2 }} icon={<EditIcon />}>
              You can change your answer anytime before finishing the test.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
        {/* Previous Button */}
        <Button
          variant="outlined"
          size="large"
          startIcon={<NavigateBeforeIcon />}
          onClick={handlePreviousQuestion}
          disabled={!canGoPrevious || submitting}
          sx={{ 
            py: 1.5, 
            px: 4,
            fontSize: '1rem',
            borderColor: theme.palette.grey[400],
            color: theme.palette.grey[700],
            '&:hover': {
              borderColor: theme.palette.grey[600],
              backgroundColor: alpha(theme.palette.grey[500], 0.1)
            },
            '&.Mui-disabled': {
              borderColor: theme.palette.grey[300],
              color: theme.palette.grey[400]
            }
          }}
        >
          Previous
        </Button>

        {/* Skip Button */}
        <Button
          variant="outlined"
          size="large"
          endIcon={<SkipNextIcon />}
          onClick={handleSkipQuestion}
          disabled={submitting}
          sx={{ 
            py: 1.5, 
            px: 4,
            fontSize: '1rem',
            borderColor: theme.palette.warning.main,
            color: theme.palette.warning.dark,
            '&:hover': {
              borderColor: theme.palette.warning.dark,
              backgroundColor: alpha(theme.palette.warning.main, 0.1)
            },
            '&.Mui-disabled': {
              borderColor: theme.palette.grey[300],
              color: theme.palette.grey[400]
            }
          }}
        >
          {currentQuestion.questionNumber === totalQuestions ? 'Skip & Review' : 'Skip'}
        </Button>

        {/* Submit/Next Button */}
        <Button
          variant="contained"
          size="large"
          endIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <NavigateNextIcon />}
          onClick={() => {
            if (currentQuestion.questionNumber === totalQuestions) {
              setShowSubmitDialog(true);
            } else {
              handleSubmitAnswer();
            }
          }}
          disabled={submitting || !hasAnswer()}
          sx={{ 
            py: 1.5, 
            px: 6,
            fontSize: '1.1rem',
            backgroundColor: currentSectionConfig.color,
            '&:hover': {
              backgroundColor: alpha(currentSectionConfig.color, 0.8)
            }
          }}
        >
          {submitting ? 'Saving...' : 
           currentQuestion.questionNumber === totalQuestions ? 'Review & Finish' : 
           isCurrentAnswered ? 'Update & Next' : 'Save & Next'}
        </Button>
      </Box>

      {/* Section Complete Dialog */}
      <Dialog 
        open={showSectionCompleteDialog} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ textAlign: 'center', pt: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <CheckCircleIcon sx={{ fontSize: 60, color: theme.palette.success.main, mb: 2 }} />
            <Typography variant="h4" component="span" fontWeight="bold">
              {SECTIONS[previousSection]?.name || 'Section'} Complete!
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', pb: 2 }}>
          <Typography variant="body1" sx={{ mb: 3 }}>
            Great job! You've completed the {SECTIONS[previousSection]?.name || 'previous'} section.
          </Typography>
          
          <Divider sx={{ my: 3 }} />
          
          <Typography variant="h6" sx={{ mb: 2 }}>
            Next: {SECTIONS[nextSectionName]?.name || 'Next'} Section
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {SECTIONS[nextSectionName]?.description || ''}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {sectionQuestionCount[nextSectionName]?.total || 0} questions • 
            {nextSectionName === 'coding' ? ' Text input (write code)' : ' Multiple Choice'}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 4 }}>
          <Button
            variant="contained"
            size="large"
            onClick={handleContinueToNextSection}
            endIcon={<NavigateNextIcon />}
            sx={{
              py: 1.5,
              px: 4,
              backgroundColor: SECTIONS[nextSectionName]?.color || theme.palette.primary.main,
              '&:hover': {
                backgroundColor: alpha(SECTIONS[nextSectionName]?.color || theme.palette.primary.main, 0.8)
              }
            }}
          >
            Start {SECTIONS[nextSectionName]?.name || 'Next'} Section
          </Button>
        </DialogActions>
      </Dialog>

      

          {/* Final Submit/Review Dialog - UPDATED UI */}
<Dialog 
  open={showSubmitDialog} 
  onClose={() => setShowSubmitDialog(false)} 
  maxWidth="sm" 
  fullWidth
  PaperProps={{
    sx: { borderRadius: 4, overflow: 'hidden' }
  }}
>
  <DialogTitle sx={{ pb: 2, pt: 3, px: 3 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <AssignmentIcon sx={{ fontSize: 28, color: theme.palette.primary.main }} />
      <Typography variant="h6" component="span" fontWeight="bold">
        Review & Submit Test
      </Typography>
    </Box>
  </DialogTitle>
  <DialogContent sx={{ px: 3, pb: 2 }}>
    {/* Stats Cards */}
    <Box 
      sx={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(4, 1fr)', 
        gap: 1.5, 
        mb: 3 
      }}
    >
      {/* Time Used Card */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 3,
          backgroundColor: alpha(theme.palette.info.main, 0.08),
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 0.5
        }}
      >
        <AccessTimeIcon sx={{ fontSize: 28, color: theme.palette.grey[600], mb: 0.5 }} />
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
          Time Used
        </Typography>
        <Typography variant="subtitle1" fontWeight="bold" sx={{ lineHeight: 1.2 }}>
          {formatTimeWithLabels(totalTimeUsed)}
        </Typography>
      </Paper>

      {/* Time Remaining Card */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 3,
          backgroundColor: alpha(theme.palette.info.main, 0.08),
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 0.5
        }}
      >
        <TimerIcon sx={{ fontSize: 28, color: totalTimeRemaining < 300 ? theme.palette.error.main : theme.palette.primary.main, mb: 0.5 }} />
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
          Time Remaining
        </Typography>
        <Typography variant="subtitle1" fontWeight="bold" color={totalTimeRemaining < 300 ? 'error' : 'inherit'} sx={{ lineHeight: 1.2 }}>
          {formatTimeWithLabels(totalTimeRemaining)}
        </Typography>
      </Paper>

      {/* Answered Card */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 3,
          backgroundColor: alpha(theme.palette.success.main, 0.08),
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 0.5
        }}
      >
        <CheckCircleIcon sx={{ fontSize: 28, color: theme.palette.success.main, mb: 0.5 }} />
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
          Answered
        </Typography>
        <Typography variant="subtitle1" fontWeight="bold" color="success.main" sx={{ lineHeight: 1.2 }}>
          {questionStats.answered}
        </Typography>
      </Paper>

      {/* Unanswered Card */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 3,
          backgroundColor: alpha(theme.palette.warning.main, 0.08),
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 0.5
        }}
      >
        <HelpIcon sx={{ fontSize: 28, color: theme.palette.warning.main, mb: 0.5 }} />
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
          Unanswered
        </Typography>
        <Typography variant="subtitle1" fontWeight="bold" color="warning.main" sx={{ lineHeight: 1.2 }}>
          {questionStats.unanswered}
        </Typography>
      </Paper>
    </Box>


          
          {/* Section Summary - for DeveloperTest.jsx */}
<Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
  {getStepperSections().map(({ key, name, color }) => {
    const sectionStart = getSectionStartQuestion(key);
    const sectionTotal = sectionQuestionCount[key]?.total || 0;
    let answeredInSection = 0;
    for (let q = sectionStart; q < sectionStart + sectionTotal; q++) {
      if (userAnswers[q] && userAnswers[q] !== '') answeredInSection++;
    }
    const progressPercent = sectionTotal > 0 ? (answeredInSection / sectionTotal) * 100 : 0;
    
    return (
      <Paper
        key={key}
        elevation={0}
        sx={{
          flex: 1,
          p: 2,
          borderRadius: 2,
          border: `1px solid ${alpha(color, 0.2)}`,
          backgroundColor: 'white'
        }}
      >
        <Typography 
          variant="caption" 
          sx={{ 
            color: color, 
            fontWeight: 600,
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: 0.5
          }}
        >
          {name}
        </Typography>
        <Typography variant="h4" fontWeight="bold" sx={{ my: 0.5, color: theme.palette.text.primary }}>
          {answeredInSection}/{sectionTotal}
        </Typography>
        <LinearProgress
          variant="determinate"
          value={progressPercent}
          sx={{
            height: 6,
            borderRadius: 3,
            backgroundColor: alpha(color, 0.15),
            mb: 1,
            '& .MuiLinearProgress-bar': {
              borderRadius: 3,
              backgroundColor: color
            }
          }}
        />
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
          questions answered
        </Typography>
      </Paper>
    );
  })}
</Box>

          {/* Unanswered Questions List */}
          {questionStats.unanswered > 0 && (
            <>
              <Alert severity="warning" sx={{ mb: 2 }}>
                You have {questionStats.unanswered} unanswered question{questionStats.unanswered > 1 ? 's' : ''}. 
                Click on a question below to answer it.
              </Alert>
              
              <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>
                Unanswered Questions (click to answer)
              </Typography>
              <Paper variant="outlined" sx={{ maxHeight: 200, overflow: 'auto', mb: 2 }}>
                <List dense>
                  {questionStats.unansweredList.map((item) => {
                    const sectionConfig = SECTIONS[item.section];
                    const isCached = !!questionCacheRef.current[item.questionNumber];
                    return (
                      <ListItem key={item.questionNumber} disablePadding>
                        <ListItemButton 
                          onClick={() => isCached ? navigateToQuestion(item.questionNumber) : null}
                          disabled={!isCached}
                          sx={{
                            '&:hover': {
                              backgroundColor: alpha(sectionConfig?.color || '#000', 0.1)
                            }
                          }}
                        >
                          <ListItemIcon>
                            <Badge 
                              badgeContent={item.questionNumber} 
                              color="warning"
                              sx={{ '& .MuiBadge-badge': { backgroundColor: sectionConfig?.color, color: 'white' } }}
                            >
                              <HelpIcon color="warning" />
                            </Badge>
                          </ListItemIcon>
                          <ListItemText 
                            primary={`Question ${item.questionNumber}`}
                            secondary={`${sectionConfig?.name || item.section} Section`}
                          />
                          {isCached ? (
                            <Chip 
                              label="Go to Question" 
                              size="small" 
                              color="primary" 
                              variant="outlined"
                              icon={<EditIcon />}
                            />
                          ) : (
                            <Chip 
                              label="Not visited yet" 
                              size="small" 
                              color="default" 
                              variant="outlined"
                            />
                          )}
                        </ListItemButton>
                      </ListItem>
                    );
                  })}
                </List>
              </Paper>
            </>
          )}

          {questionStats.unanswered === 0 && (
            <Alert severity="success" sx={{ mb: 2 }}>
              🎉 Great job! You have answered all {totalQuestions} questions.
            </Alert>
          )}

          <Divider sx={{ my: 2 }} />
          
          <Typography variant="body2" color="text.secondary">
            Once you submit, you cannot change your answers. Make sure you have reviewed all questions.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 2 }}>
          <Button 
            onClick={() => setShowSubmitDialog(false)} 
            disabled={submitting}
            startIcon={<CancelIcon />}
            sx={{ mr: 'auto' }}
          >
            Continue Test
          </Button>
          <Button 
            onClick={handleFinalSubmit} 
            variant="contained" 
            color="success"
            size="large"
            startIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
            disabled={submitting}
            sx={{ px: 4 }}
          >
            {submitting ? 'Submitting...' : 'Submit Test'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Webcam Proctoring */}
      <ProctorCamera
        testId={testId}
        enabled={true}
        position="bottom-right"
        captureInterval={60000}
        showControls={true}
        onCaptureImage={(captureData) => {
          console.log('📸 Captured image:', captureData.captureNumber);
        }}
      />
    </Container>
  );
};

export default DeveloperTest;