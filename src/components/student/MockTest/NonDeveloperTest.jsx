// // src/components/student/MockTest/NonDeveloperTest.jsx
// // FIXED: Now properly gets and passes evaluation results from backend

// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import {
//   Box,
//   Card,
//   CardContent,
//   Typography,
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
//   Radio,
//   RadioGroup,
//   FormControlLabel,
//   FormControl,
//   Stepper,
//   Step,
//   StepLabel,
//   StepConnector,
//   TextField,
//   Divider,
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
//   Timer as TimerIcon,
//   CheckCircle as CheckCircleIcon,
//   Warning as WarningIcon,
//   NavigateNext as NavigateNextIcon,
//   NavigateBefore as NavigateBeforeIcon,
//   Send as SendIcon,
//   Quiz as QuizIcon,
//   Calculate as CalculateIcon,
//   PlayArrow as PlayArrowIcon,
//   SkipNext as SkipNextIcon,
//   Edit as EditIcon,
//   Help as HelpIcon,
//   AccessTime as AccessTimeIcon,
//   Assignment as AssignmentIcon,
//   Cancel as CancelIcon,
//   EmojiEvents as TrophyIcon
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

// // Section configurations - 2 sections for Non-Developer (NO CODING!)
// const SECTIONS = {
//   aptitude: {
//     name: 'Aptitude',
//     icon: CalculateIcon,
//     color: '#2196f3',
//     description: 'Logical reasoning & problem solving',
//     questionCount: 10,
//     timePerQuestion: 120
//   },
//   mcq: {
//     name: 'MCQ',
//     icon: QuizIcon,
//     color: '#9c27b0',
//     description: 'SAP & Business content questions',
//     questionCount: 20,
//     timePerQuestion: 75
//   }
// };

// const SECTION_ORDER = ['aptitude', 'mcq'];

// // Calculate total test time
// const calculateTotalTestTime = () => {
//   return (SECTIONS.aptitude.questionCount * SECTIONS.aptitude.timePerQuestion) +
//          (SECTIONS.mcq.questionCount * SECTIONS.mcq.timePerQuestion);
// };

// const totalTestTimeSeconds = calculateTotalTestTime();

// // Determine section from question number
// const getSectionFromQuestionNumber = (qNum) => {
//   if (qNum <= 10) return 'aptitude';
//   return 'mcq';
// };

// // Get section start question number
// const getSectionStartQuestion = (sectionName) => {
//   if (sectionName === 'aptitude') return 1;
//   return 11;
// };

// const NonDeveloperTest = () => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const theme = useTheme();

//   // Get test data from navigation state
//   const testData = location.state?.testData || location.state;
//   const testId = testData?.testId || testData?.test_id || testData?.sessionId || testData?.session_id || testData?.raw?.test_id || testData?.raw?.testId;
//   const totalQuestions = testData?.totalQuestions || testData?.total_questions || testData?.raw?.total_questions || 30;

//   // Verify this is a non-developer test
//   const userType = testData?.userType || testData?.user_type || 'non_dev';
  
//   // Check if state is valid
//   const isValidState = !!(location.state && (testData || testId));

//   // Initialize question helper
//   const initializeQuestion = () => {
//     if (!testData) {
//       return {
//         question: '',
//         questionNumber: 1,
//         questionType: 'aptitude',
//         options: [],
//         timeLimit: 60,
//         title: ''
//       };
//     }
//     const q = testData?.currentQuestion || testData?.raw || testData;
//     const qNum = q.questionNumber || q.question_number || 1;
//     let qType = q.questionType || q.question_type || getSectionFromQuestionNumber(qNum);
    
//     return {
//       question: q.questionHtml || q.question_html || q.question || '',
//       questionNumber: qNum,
//       questionType: qType,
//       options: q.options || [],
//       timeLimit: q.timeLimit || q.time_limit || 60,
//       title: q.title || ''
//     };
//   };

//   // ============ ALL HOOKS MUST BE HERE - BEFORE ANY CONDITIONAL RETURNS ============
  
//   const [currentQuestion, setCurrentQuestion] = useState(initializeQuestion);
//   const [currentSection, setCurrentSection] = useState(getSectionFromQuestionNumber(currentQuestion.questionNumber));
//   const [completedSections, setCompletedSections] = useState([]);
//   const [answer, setAnswer] = useState('');
//   const [selectedOption, setSelectedOption] = useState('');
//   const [timeLeft, setTimeLeft] = useState(currentQuestion.timeLimit);
//   const [loading, setLoading] = useState(false);
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState('');
//   const [showTimeWarning, setShowTimeWarning] = useState(false);
//   const [showSubmitDialog, setShowSubmitDialog] = useState(false);
//   const [showSectionDialog, setShowSectionDialog] = useState(false);
//   const [nextSectionData, setNextSectionData] = useState(null);
//   const [previousSection, setPreviousSection] = useState(null);
//   const [testCompleted, setTestCompleted] = useState(false);
//   const [results, setResults] = useState(null);
//   const [testTerminated, setTestTerminated] = useState(false);
//   const [terminationReason, setTerminationReason] = useState('');

//   const [testStartTime] = useState(Date.now());
//   const [totalTimeUsed, setTotalTimeUsed] = useState(0);
//   const [totalTimeRemaining, setTotalTimeRemaining] = useState(totalTestTimeSeconds);

//   const questionCacheRef = useRef({});
//   const [userAnswers, setUserAnswers] = useState({});
//   const [visitedQuestions, setVisitedQuestions] = useState(new Set([1]));
//   const [skippedQuestions, setSkippedQuestions] = useState(new Set());

//   const currentSectionConfig = SECTIONS[currentSection] || SECTIONS.mcq;

//   // Log test type on mount
//   useEffect(() => {
//     console.log('🟠 NON-DEVELOPER TEST COMPONENT LOADED');
//     console.log('📋 Test ID:', testId);
//     console.log('📋 User Type:', userType);
//     console.log('📋 Total Questions:', totalQuestions);
//   }, []);

//   // ============ EFFECT: Handle invalid state - redirect immediately ============
//   useEffect(() => {
//     if (!isValidState) {
//       console.log('❌ Invalid state detected, redirecting to mock tests...');
//       navigate('/student/mock-tests', { replace: true });
//     }
//   }, [isValidState, navigate]);

//   // ============ EFFECT: Check if test was already submitted ============
//   useEffect(() => {
//     if (testId) {
//       const isTestSubmitted = sessionStorage.getItem(`test_submitted_${testId}`);
//       if (isTestSubmitted === 'true') {
//         console.log('Test already submitted, redirecting...');
//         navigate('/student/mock-tests', { replace: true });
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

//   // ============ EFFECT: Cache initial question ============
//   useEffect(() => {
//     if (currentQuestion.question && currentQuestion.questionNumber && isValidState) {
//       questionCacheRef.current[currentQuestion.questionNumber] = { ...currentQuestion };
//     }
//   }, [isValidState, currentQuestion.question, currentQuestion.questionNumber]);

//   // ============ EFFECT: Total test time tracking ============
//   useEffect(() => {
//     if (!isValidState) return;

//     const totalTimer = setInterval(() => {
//       const elapsed = Math.floor((Date.now() - testStartTime) / 1000);
//       setTotalTimeUsed(elapsed);
//       setTotalTimeRemaining(Math.max(0, totalTestTimeSeconds - elapsed));
//     }, 1000);

//     return () => clearInterval(totalTimer);
//   }, [testStartTime, isValidState]);

//   // ============ EFFECT: Per-question timer ============
//   useEffect(() => {
//     if (!isValidState || testCompleted || loading || !testId || showSectionDialog || showSubmitDialog) return;

//     const timer = setInterval(() => {
//       setTimeLeft((prev) => {
//         if (prev <= 1) {
//           handleSkipQuestion();
//           return 0;
//         }
//         if (prev === 30) {
//           setShowTimeWarning(true);
//           setTimeout(() => setShowTimeWarning(false), 3000);
//         }
//         return prev - 1;
//       });
//     }, 1000);

//     return () => clearInterval(timer);
//   }, [isValidState, testCompleted, loading, currentQuestion.questionNumber, testId, showSectionDialog, showSubmitDialog]);

//   // ============ EFFECT: Reset timer and restore answer ============
//   useEffect(() => {
//     if (!isValidState) return;

//     setTimeLeft(currentQuestion.timeLimit || 60);
//     setVisitedQuestions(prev => new Set([...prev, currentQuestion.questionNumber]));
    
//     const savedAnswer = userAnswers[currentQuestion.questionNumber];
//     if (savedAnswer !== undefined && savedAnswer !== '') {
//       const hasMCQOptions = currentQuestion.options && currentQuestion.options.length > 0;
//       if (hasMCQOptions) {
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
//   }, [currentQuestion.questionNumber, currentQuestion.timeLimit, currentQuestion.options, userAnswers, isValidState]);

//   // ============ EFFECT: Update current section ============
//   useEffect(() => {
//     if (!isValidState) return;
//     setCurrentSection(getSectionFromQuestionNumber(currentQuestion.questionNumber));
//   }, [currentQuestion.questionNumber, isValidState]);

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

//   // Helper functions
//   const formatTime = (seconds) => {
//     if (seconds < 0) seconds = 0;
//     const mins = Math.floor(seconds / 60);
//     const secs = seconds % 60;
//     return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
//   };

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

//   const hasMCQOptions = () => {
//     return currentQuestion.options && currentQuestion.options.length > 0;
//   };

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

//   const handleOptionDoubleClick = (optionValue) => {
//     if (selectedOption === optionValue) {
//       setSelectedOption('');
//       setUserAnswers(prev => {
//         const newAnswers = { ...prev };
//         delete newAnswers[currentQuestion.questionNumber];
//         return newAnswers;
//       });
//     }
//   };

//   const getAnswerToSubmit = () => {
//     if (hasMCQOptions()) {
//       return selectedOption;
//     }
//     return answer.trim();
//   };

//   const hasAnswer = () => {
//     if (hasMCQOptions()) {
//       return selectedOption !== '';
//     }
//     return answer.trim() !== '';
//   };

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
//           section: getSectionFromQuestionNumber(q)
//         });
//       }
//     }
    
//     return { answered, unanswered, unansweredList };
//   };

//   const getSectionProgress = () => {
//     const sectionStart = getSectionStartQuestion(currentSection);
//     const sectionTotal = SECTIONS[currentSection]?.questionCount || 10;
    
//     let answeredInSection = 0;
//     for (let q = sectionStart; q < sectionStart + sectionTotal; q++) {
//       if (userAnswers[q] && userAnswers[q] !== '') {
//         answeredInSection++;
//       }
//     }
    
//     return (answeredInSection / sectionTotal) * 100;
//   };

//   const getSectionQuestionDisplay = () => {
//     const sectionStart = getSectionStartQuestion(currentSection);
//     const sectionTotal = SECTIONS[currentSection]?.questionCount || 10;
//     const currentInSection = currentQuestion.questionNumber - sectionStart + 1;
//     return `${currentInSection}/${sectionTotal}`;
//   };

//   const getSectionIndex = () => {
//     return SECTION_ORDER.indexOf(currentSection);
//   };

//   const handlePreviousQuestion = () => {
//     if (currentQuestion.questionNumber <= 1) return;
    
//     if (!hasAnswer()) {
//       setSkippedQuestions(prev => new Set([...prev, currentQuestion.questionNumber]));
//     }
    
//     const prevQuestionNum = currentQuestion.questionNumber - 1;
//     const cachedQuestion = questionCacheRef.current[prevQuestionNum];
    
//     if (cachedQuestion) {
//       setCurrentQuestion({ ...cachedQuestion });
//     } else {
//       setError('Previous question not available in cache.');
//     }
//   };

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
//       const currentSec = getSectionFromQuestionNumber(currentQuestion.questionNumber);
//       const nextSec = getSectionFromQuestionNumber(nextQuestionNum);
      
//       if (currentSec !== nextSec) {
//         setPreviousSection(currentSec);
//         setCompletedSections(prev => {
//           if (!prev.includes(currentSec)) {
//             return [...prev, currentSec];
//           }
//           return prev;
//         });
//         setNextSectionData({
//           question: cachedNextQuestion,
//           section: nextSec,
//           completedSection: currentSec
//         });
//         setShowSectionDialog(true);
//       } else {
//         setCurrentQuestion({ ...cachedNextQuestion });
//       }
//     } else {
//       setSubmitting(true);
//       setError('');

//       try {
//         const response = await mockTestAPI.submitAnswerWithData(
//           testId,
//           currentQuestion.questionNumber,
//           userAnswers[currentQuestion.questionNumber] || '__SKIPPED__'
//         );

//         if (response.testCompleted || response.test_completed) {
//           // ════════════════════════════════════════════════════════════
//           // FIXED: Use actual API response for results
//           // ════════════════════════════════════════════════════════════
//           handleTestComplete(response);
//         } else if (response.nextQuestion || response.next_question) {
//           handleNextQuestion(response.nextQuestion || response.next_question, response);
//         }
//       } catch (error) {
//         console.error('Failed to skip:', error);
//         setError(`Failed to navigate: ${error.message}`);
//       } finally {
//         setSubmitting(false);
//       }
//     }
//   };

//   const handleSubmitAnswer = async () => {
//     if (!testId) {
//       setError('Test ID is missing.');
//       return;
//     }

//     const answerToSubmit = getAnswerToSubmit();

//     if (!answerToSubmit) {
//       setError('Please provide an answer before submitting.');
//       return;
//     }

//     setSubmitting(true);
//     setError('');

//     try {
//       setUserAnswers(prev => ({
//         ...prev,
//         [currentQuestion.questionNumber]: answerToSubmit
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
//         answer: answerToSubmit,
//         time_taken: timeTaken
//       });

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
//             const currentSec = getSectionFromQuestionNumber(currentQuestion.questionNumber);
//             const nextSec = getSectionFromQuestionNumber(nextQuestionNum);
            
//             if (currentSec !== nextSec) {
//               setPreviousSection(currentSec);
//               setCompletedSections(prev => [...prev, currentSec]);
//               setNextSectionData({
//                 question: cachedQuestion,
//                 section: nextSec,
//                 completedSection: currentSec
//               });
//               setShowSectionDialog(true);
//             } else {
//               setCurrentQuestion({ ...cachedQuestion });
//             }
//           } else {
//             setShowSubmitDialog(true);
//           }
//         }
//       }
//     } catch (err) {
//       console.error('Submit error:', err);
//       setError(`Failed to submit: ${err.message}`);
//     } finally {
//       setSubmitting(false);
//     }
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
//       raw: response  // Keep raw response for debugging
//     };
    
//     console.log('📊 Final Results to pass:', finalResults);
    
//     setTestCompleted(true);
//     setResults(finalResults);
    
//     // Navigate to results page with actual evaluation data
//     navigate('/student/mock-tests/results', {
//       state: {
//         results: finalResults,
//         testType: 'non-developer',
//         testData: testData
//       },
//       replace: true
//     });
//   };

//   const handleNextQuestion = (nq, response) => {
//     const nextQNum = nq.questionNumber || nq.question_number || currentQuestion.questionNumber + 1;
//     const nextType = nq.questionType || nq.question_type || getSectionFromQuestionNumber(nextQNum);

//     const nextQuestionData = {
//       question: nq.questionHtml || nq.question_html || nq.question || '',
//       questionNumber: nextQNum,
//       questionType: nextType,
//       options: nq.options || [],
//       timeLimit: nq.timeLimit || nq.time_limit || 60,
//       title: nq.title || ''
//     };

//     questionCacheRef.current[nextQuestionData.questionNumber] = { ...nextQuestionData };

//     const currentSec = getSectionFromQuestionNumber(currentQuestion.questionNumber);
//     const nextSec = getSectionFromQuestionNumber(nextQNum);

//     if (currentSec !== nextSec) {
//       setPreviousSection(currentSec);
//       setCompletedSections(prev => {
//         if (!prev.includes(currentSec)) {
//           return [...prev, currentSec];
//         }
//         return prev;
//       });
//       setNextSectionData({
//         question: nextQuestionData,
//         section: nextSec,
//         completedSection: currentSec
//       });
//       setShowSectionDialog(true);
//     } else {
//       setCurrentQuestion(nextQuestionData);
//     }
//   };

//   const handleContinueToNextSection = () => {
//     if (nextSectionData) {
//       setCurrentQuestion(nextSectionData.question);
//       setCurrentSection(nextSectionData.section);
//       setShowSectionDialog(false);
//       setNextSectionData(null);
//     }
//   };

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
//           handleTestComplete({
//             testCompleted: true,
//             score: 0,
//             totalQuestions: totalQuestions,
//             scorePercentage: 0,
//             sectionScores: {},
//             analytics: 'Results are being processed. Please check back later.'
//           });
//         }
//       }
//     } catch (error) {
//       console.error('Failed to submit test:', error);
//       setError(`Failed to submit test: ${error.message}`);
//       setSubmitting(false);
//     }
//   };

//   const canGoPrevious = currentQuestion.questionNumber > 1;
//   const isCurrentAnswered = userAnswers[currentQuestion.questionNumber] && userAnswers[currentQuestion.questionNumber] !== '';
//   const isCurrentSkipped = skippedQuestions.has(currentQuestion.questionNumber);
//   const questionStats = getQuestionStats();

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

//   return (
//     <Container maxWidth="lg" sx={{ py: 4 }}>
//       {/* NON-DEVELOPER BADGE */}
//       <Paper 
//         elevation={1} 
//         sx={{ 
//           p: 1.5, 
//           mb: 2, 
//           borderRadius: 2, 
//           backgroundColor: alpha('#ff9800', 0.1),
//           border: `2px solid #ff9800`,
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           gap: 1
//         }}
//       >
//         <Typography variant="subtitle1" fontWeight="bold" color="#ff9800">
//           🟠 NON-DEVELOPER TRACK - SAP/Business Questions (No Coding)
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

//       {/* Section Stepper - Only 2 sections for Non-Developer */}
//       <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
//         <Stepper 
//           activeStep={getSectionIndex()} 
//           alternativeLabel 
//           connector={<ColorlibConnector />}
//         >
//           {SECTION_ORDER.map((key) => {
//             const section = SECTIONS[key];
//             const Icon = section.icon;
//             return (
//               <Step key={key} completed={completedSections.includes(key)}>
//                 <StepLabel
//                   StepIconComponent={() => (
//                     <Box
//                       sx={{
//                         width: 50,
//                         height: 50,
//                         borderRadius: '50%',
//                         display: 'flex',
//                         alignItems: 'center',
//                         justifyContent: 'center',
//                         backgroundColor: completedSections.includes(key) 
//                           ? theme.palette.success.main 
//                           : currentSection === key 
//                             ? section.color 
//                             : theme.palette.grey[300],
//                         color: 'white',
//                         transition: 'all 0.3s ease'
//                       }}
//                     >
//                       {completedSections.includes(key) ? (
//                         <CheckCircleIcon />
//                       ) : (
//                         <Icon />
//                       )}
//                     </Box>
//                   )}
//                 >
//                   <Typography 
//                     variant="subtitle1" 
//                     fontWeight={currentSection === key ? 'bold' : 'normal'}
//                     color={currentSection === key ? section.color : 'text.secondary'}
//                   >
//                     {section.name}
//                   </Typography>
//                   <Typography variant="caption" color="text.secondary">
//                     {section.questionCount} questions
//                   </Typography>
//                 </StepLabel>
//               </Step>
//             );
//           })}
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
//               {React.createElement(currentSectionConfig.icon)}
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

//       {/* Time Warning */}
//       {showTimeWarning && (
//         <Alert severity="warning" sx={{ mb: 2 }} icon={<WarningIcon />}>
//           Only 30 seconds remaining!
//         </Alert>
//       )}

//       {/* Question Card */}
//       <Card elevation={3} sx={{ mb: 4, borderRadius: 3, borderTop: `4px solid ${currentSectionConfig.color}` }}>
//         <CardContent sx={{ p: 4 }}>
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
//                 label={hasMCQOptions() ? 'MCQ' : 'Text'}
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

//           {currentQuestion.title && (
//             <Typography variant="subtitle1" color="text.secondary" gutterBottom>
//               {currentQuestion.title}
//             </Typography>
//           )}

//           <Box 
//             sx={{ 
//               mb: 4, 
//               lineHeight: 1.8,
//               fontSize: '1.1rem',
//               '& pre': { 
//                 backgroundColor: alpha(theme.palette.primary.main, 0.05),
//                 p: 2,
//                 borderRadius: 1,
//                 overflow: 'auto'
//               },
//               '& code': {
//                 backgroundColor: alpha(theme.palette.primary.main, 0.1),
//                 padding: '2px 6px',
//                 borderRadius: 1
//               }
//             }}
//             dangerouslySetInnerHTML={{ __html: currentQuestion.question }}
//           />

//           {hasMCQOptions() ? (
//             <FormControl component="fieldset" sx={{ width: '100%' }}>
//               <RadioGroup
//                 value={selectedOption}
//                 onChange={handleOptionSelect}
//               >
//                 {currentQuestion.options.map((option, index) => {
//                   const optionLetter = String.fromCharCode(65 + index);
//                   const optionValue = option.value || option.text || option;
//                   const optionText = option.text || option.label || option;

//                   return (
//                     <Paper
//                       key={index}
//                       elevation={selectedOption === optionValue ? 3 : 1}
//                       onDoubleClick={() => handleOptionDoubleClick(optionValue)}
//                       sx={{
//                         mb: 2,
//                         p: 0,
//                         borderRadius: 2,
//                         border: selectedOption === optionValue 
//                           ? `2px solid ${currentSectionConfig.color}` 
//                           : '1px solid #e0e0e0',
//                         backgroundColor: selectedOption === optionValue 
//                           ? alpha(currentSectionConfig.color, 0.05) 
//                           : 'white',
//                         transition: 'all 0.2s ease',
//                         cursor: 'pointer',
//                         userSelect: 'none',
//                         '&:hover': {
//                           backgroundColor: alpha(currentSectionConfig.color, 0.08),
//                           borderColor: currentSectionConfig.color
//                         }
//                       }}
//                     >
//                       <FormControlLabel
//                         value={optionValue}
//                         control={
//                           <Radio 
//                             sx={{ 
//                               color: currentSectionConfig.color,
//                               '&.Mui-checked': { color: currentSectionConfig.color }
//                             }} 
//                           />
//                         }
//                         label={
//                           <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1 }}>
//                             <Chip 
//                               label={optionLetter} 
//                               size="small"
//                               sx={{ 
//                                 fontWeight: 'bold',
//                                 backgroundColor: selectedOption === optionValue 
//                                   ? currentSectionConfig.color 
//                                   : '#e0e0e0',
//                                 color: selectedOption === optionValue ? 'white' : 'inherit'
//                               }}
//                             />
//                             <Typography variant="body1">{optionText}</Typography>
//                           </Box>
//                         }
//                         sx={{ 
//                           m: 0, 
//                           p: 2, 
//                           width: '100%',
//                           '& .MuiFormControlLabel-label': { width: '100%' }
//                         }}
//                       />
//                     </Paper>
//                   );
//                 })}
//               </RadioGroup>
//               <Typography variant="caption" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic' }}>
//                 💡 Tip: Double-click on a selected answer to unselect it
//               </Typography>
//             </FormControl>
//           ) : (
//             <TextField
//               fullWidth
//               multiline
//               rows={4}
//               variant="outlined"
//               placeholder="Type your answer here..."
//               value={answer}
//               onChange={handleAnswerChange}
//               sx={{
//                 '& .MuiOutlinedInput-root': {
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

//           {isCurrentSkipped && !isCurrentAnswered && (
//             <Alert severity="warning" sx={{ mt: 2 }}>
//               You skipped this question earlier. You can now provide an answer.
//             </Alert>
//           )}
          
//           {isCurrentAnswered && (
//             <Alert severity="info" sx={{ mt: 2 }} icon={<EditIcon />}>
//               You can change your answer anytime before finishing the test.
//             </Alert>
//           )}
//         </CardContent>
//       </Card>

//       {/* Navigation Buttons */}
//       <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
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
//             }
//           }}
//         >
//           Previous
//         </Button>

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
//             }
//           }}
//         >
//           {currentQuestion.questionNumber === totalQuestions ? 'Skip & Review' : 'Skip'}
//         </Button>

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
//         open={showSectionDialog} 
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
//               {SECTIONS[nextSectionData?.completedSection]?.name || 'Section'} Complete!
//             </Typography>
//           </Box>
//         </DialogTitle>
//         <DialogContent sx={{ textAlign: 'center', pb: 2 }}>
//           <Typography variant="body1" sx={{ mb: 3 }}>
//             Great job! You've completed the {SECTIONS[nextSectionData?.completedSection]?.name || 'previous'} section.
//           </Typography>
          
//           <Divider sx={{ my: 3 }} />
          
//           <Typography variant="h6" sx={{ mb: 2 }}>
//             Next: {SECTIONS[nextSectionData?.section]?.name || 'Next'} Section
//           </Typography>
//           <Typography variant="body2" color="text.secondary">
//             {SECTIONS[nextSectionData?.section]?.description || ''}
//           </Typography>
//           <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
//             {SECTIONS[nextSectionData?.section]?.questionCount || 0} questions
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
//               backgroundColor: SECTIONS[nextSectionData?.section]?.color || theme.palette.primary.main,
//               '&:hover': {
//                 backgroundColor: alpha(SECTIONS[nextSectionData?.section]?.color || theme.palette.primary.main, 0.8)
//               }
//             }}
//           >
//             Start {SECTIONS[nextSectionData?.section]?.name || 'Next'} Section
//           </Button>
//         </DialogActions>
//       </Dialog>

//       {/* Final Submit/Review Dialog
//       <Dialog 
//         open={showSubmitDialog} 
//         onClose={() => setShowSubmitDialog(false)} 
//         maxWidth="md" 
//         fullWidth
//         PaperProps={{
//           sx: { borderRadius: 3 }
//         }}
//       >
//         <DialogTitle sx={{ pb: 1 }}>
//           <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
//             <AssignmentIcon color="primary" sx={{ fontSize: 32 }} />
//             <Typography variant="h5" component="span" fontWeight="bold">
//               Review & Submit Test
//             </Typography>
//           </Box>
//         </DialogTitle>
//         <DialogContent>
//           <Paper elevation={0} sx={{ p: 3, mb: 3, backgroundColor: alpha(theme.palette.info.main, 0.05), borderRadius: 3 }}>
//             <Grid container spacing={2}>
//               <Grid item xs={6} sm={3}>
//                 <Box sx={{ textAlign: 'center' }}>
//                   <AccessTimeIcon color="info" sx={{ fontSize: 32, mb: 1 }} />
//                   <Typography variant="body2" color="text.secondary">Time Used</Typography>
//                   <Typography variant="h6" fontWeight="bold">{formatTimeWithLabels(totalTimeUsed)}</Typography>
//                 </Box>
//               </Grid>
//               <Grid item xs={6} sm={3}>
//                 <Box sx={{ textAlign: 'center' }}>
//                   <TimerIcon color={totalTimeRemaining < 300 ? 'error' : 'primary'} sx={{ fontSize: 32, mb: 1 }} />
//                   <Typography variant="body2" color="text.secondary">Time Remaining</Typography>
//                   <Typography variant="h6" fontWeight="bold" color={totalTimeRemaining < 300 ? 'error' : 'inherit'}>
//                     {formatTimeWithLabels(totalTimeRemaining)}
//                   </Typography>
//                 </Box>
//               </Grid>
//               <Grid item xs={6} sm={3}>
//                 <Box sx={{ textAlign: 'center' }}>
//                   <CheckCircleIcon color="success" sx={{ fontSize: 32, mb: 1 }} />
//                   <Typography variant="body2" color="text.secondary">Answered</Typography>
//                   <Typography variant="h6" fontWeight="bold" color="success.main">{questionStats.answered}</Typography>
//                 </Box>
//               </Grid>
//               <Grid item xs={6} sm={3}>
//                 <Box sx={{ textAlign: 'center' }}>
//                   <HelpIcon color="warning" sx={{ fontSize: 32, mb: 1 }} />
//                   <Typography variant="body2" color="text.secondary">Unanswered</Typography>
//                   <Typography variant="h6" fontWeight="bold" color="warning.main">{questionStats.unanswered}</Typography>
//                 </Box>
//               </Grid>
//             </Grid>
//           </Paper>

//           <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
//             Section Summary
//           </Typography>
//           <Grid container spacing={2} sx={{ mb: 3 }}>
//             {SECTION_ORDER.map((key) => {
//               const section = SECTIONS[key];
//               const sectionStart = getSectionStartQuestion(key);
//               const sectionTotal = section.questionCount;
//               let answeredInSection = 0;
//               for (let q = sectionStart; q < sectionStart + sectionTotal; q++) {
//                 if (userAnswers[q] && userAnswers[q] !== '') answeredInSection++;
//               }
//               return (
//                 <Grid item xs={12} sm={6} key={key}>
//                   <Paper 
//                     elevation={1} 
//                     sx={{ 
//                       p: 2, 
//                       borderRadius: 2, 
//                       borderLeft: `4px solid ${section.color}`,
//                       backgroundColor: alpha(section.color, 0.02)
//                     }}
//                   >
//                     <Typography variant="subtitle2" color={section.color} fontWeight="bold">
//                       {section.name}
//                     </Typography>
//                     <Typography variant="h5" fontWeight="bold">
//                       {answeredInSection}/{sectionTotal}
//                     </Typography>
//                     <Typography variant="caption" color="text.secondary">
//                       questions answered
//                     </Typography>
//                   </Paper>
//                 </Grid>
//               );
//             })}
//           </Grid>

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
//       </Dialog> */}



//       {/* Final Submit/Review Dialog - UPDATED UI */}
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

//     {/* Section Summary */}
//     <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
//       Section Summary
//     </Typography>
//     <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
//       {SECTION_ORDER.map((key) => {
//         const section = SECTIONS[key];
//         const sectionStart = getSectionStartQuestion(key);
//         const sectionTotal = section.questionCount;
//         let answeredInSection = 0;
//         for (let q = sectionStart; q < sectionStart + sectionTotal; q++) {
//           if (userAnswers[q] && userAnswers[q] !== '') answeredInSection++;
//         }
//         const progressPercent = (answeredInSection / sectionTotal) * 100;
        
//         return (
//           <Paper
//             key={key}
//             elevation={0}
//             sx={{
//               flex: 1,
//               p: 2,
//               borderRadius: 2,
//               border: `1px solid ${alpha(section.color, 0.2)}`,
//               backgroundColor: 'white'
//             }}
//           >
//             <Typography 
//               variant="caption" 
//               sx={{ 
//                 color: section.color, 
//                 fontWeight: 600,
//                 fontSize: '0.75rem',
//                 textTransform: 'uppercase',
//                 letterSpacing: 0.5
//               }}
//             >
//               {section.name}
//             </Typography>
//             <Typography variant="h4" fontWeight="bold" sx={{ my: 0.5, color: theme.palette.text.primary }}>
//               {answeredInSection}/{sectionTotal}
//             </Typography>
//             <LinearProgress
//               variant="determinate"
//               value={progressPercent}
//               sx={{
//                 height: 6,
//                 borderRadius: 3,
//                 backgroundColor: alpha(section.color, 0.15),
//                 mb: 1,
//                 '& .MuiLinearProgress-bar': {
//                   borderRadius: 3,
//                   backgroundColor: section.color
//                 }
//               }}
//             />
//             <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
//               questions answered
//             </Typography>
//           </Paper>
//         );
//       })}
//     </Box>

//     {questionStats.unanswered > 0 && (
//       <>
//         <Alert 
//           severity="warning" 
//           sx={{ 
//             mb: 2, 
//             borderRadius: 2,
//             '& .MuiAlert-message': { width: '100%' }
//           }}
//         >
//           You have {questionStats.unanswered} unanswered question{questionStats.unanswered > 1 ? 's' : ''}. Click on a question below to answer it.
//         </Alert>
        
//         <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>
//           Unanswered Questions (click to answer)
//         </Typography>
//         <Paper 
//           variant="outlined" 
//           sx={{ 
//             maxHeight: 180, 
//             overflow: 'auto', 
//             mb: 2,
//             borderRadius: 2,
//             border: `1px solid ${alpha(theme.palette.divider, 0.5)}`
//           }}
//         >
//           <List dense disablePadding>
//             {questionStats.unansweredList.map((item, index) => {
//               const sectionConfig = SECTIONS[item.section];
//               const isCached = !!questionCacheRef.current[item.questionNumber];
//               return (
//                 <ListItem 
//                   key={item.questionNumber} 
//                   disablePadding
//                   divider={index < questionStats.unansweredList.length - 1}
//                 >
//                   <ListItemButton 
//                     onClick={() => isCached ? navigateToQuestion(item.questionNumber) : null}
//                     disabled={!isCached}
//                     sx={{
//                       py: 1.5,
//                       '&:hover': {
//                         backgroundColor: alpha(sectionConfig?.color || '#000', 0.08)
//                       }
//                     }}
//                   >
//                     <ListItemIcon sx={{ minWidth: 44 }}>
//                       <Badge 
//                         badgeContent={item.questionNumber} 
//                         sx={{ 
//                           '& .MuiBadge-badge': { 
//                             backgroundColor: sectionConfig?.color, 
//                             color: 'white',
//                             fontWeight: 'bold',
//                             fontSize: '0.7rem'
//                           } 
//                         }}
//                       >
//                         <HelpIcon sx={{ color: theme.palette.warning.main }} />
//                       </Badge>
//                     </ListItemIcon>
//                     <ListItemText 
//                       primary={`Question ${item.questionNumber}`}
//                       secondary={`${sectionConfig?.name || item.section} Section`}
//                       primaryTypographyProps={{ fontWeight: 500, fontSize: '0.875rem' }}
//                       secondaryTypographyProps={{ fontSize: '0.75rem' }}
//                     />
//                     {isCached && (
//                       <Chip 
//                         label="Go to Question" 
//                         size="small" 
//                         variant="outlined"
//                         icon={<EditIcon sx={{ fontSize: 14 }} />}
//                         sx={{ 
//                           borderColor: sectionConfig?.color,
//                           color: sectionConfig?.color,
//                           fontSize: '0.7rem',
//                           height: 28,
//                           '& .MuiChip-icon': { color: sectionConfig?.color }
//                         }}
//                       />
//                     )}
//                   </ListItemButton>
//                 </ListItem>
//               );
//             })}
//           </List>
//         </Paper>
//       </>
//     )}

//     {questionStats.unanswered === 0 && (
//       <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>
//         🎉 Great job! You have answered all {totalQuestions} questions.
//       </Alert>
//     )}

//     <Typography variant="body2" color="text.secondary" sx={{ mt: 2, fontSize: '0.8rem' }}>
//       Once you submit, you cannot change your answers. Make sure you have reviewed all questions.
//     </Typography>
//   </DialogContent>
//   <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1 }}>
//     <Button 
//       onClick={() => setShowSubmitDialog(false)} 
//       disabled={submitting}
//       startIcon={<CancelIcon />}
//       sx={{ 
//         mr: 'auto',
//         color: theme.palette.text.secondary,
//         '&:hover': { backgroundColor: alpha(theme.palette.grey[500], 0.1) }
//       }}
//     >
//       Continue Test
//     </Button>
//     <Button 
//       onClick={handleFinalSubmit} 
//       variant="contained" 
//       color="success"
//       size="large"
//       startIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
//       disabled={submitting}
//       sx={{ 
//         px: 4,
//         borderRadius: 2,
//         textTransform: 'none',
//         fontWeight: 600
//       }}
//     >
//       {submitting ? 'Submitting...' : 'Submit Test'}
//     </Button>
//   </DialogActions>
// </Dialog>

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

// export default NonDeveloperTest;

// src/components/student/MockTest/NonDeveloperTest.jsx
// FIXED: Now properly gets and passes evaluation results from backend
// UPDATED: Comprehensive navigation blocking - back, forward, refresh, close, keyboard shortcuts

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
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
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  Stepper,
  Step,
  StepLabel,
  StepConnector,
  TextField,
  Divider,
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
  Timer as TimerIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  NavigateNext as NavigateNextIcon,
  NavigateBefore as NavigateBeforeIcon,
  Send as SendIcon,
  Quiz as QuizIcon,
  Calculate as CalculateIcon,
  PlayArrow as PlayArrowIcon,
  SkipNext as SkipNextIcon,
  Edit as EditIcon,
  Help as HelpIcon,
  AccessTime as AccessTimeIcon,
  Assignment as AssignmentIcon,
  Cancel as CancelIcon,
  EmojiEvents as TrophyIcon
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

// Section configurations - 2 sections for Non-Developer (NO CODING!)
const SECTIONS = {
  aptitude: {
    name: 'Aptitude',
    icon: CalculateIcon,
    color: '#2196f3',
    description: 'Logical reasoning & problem solving',
    questionCount: 10,
    timePerQuestion: 120
  },
  mcq: {
    name: 'MCQ',
    icon: QuizIcon,
    color: '#9c27b0',
    description: 'SAP & Business content questions',
    questionCount: 20,
    timePerQuestion: 75
  }
};

const SECTION_ORDER = ['aptitude', 'mcq'];

// Calculate total test time
const calculateTotalTestTime = () => {
  return (SECTIONS.aptitude.questionCount * SECTIONS.aptitude.timePerQuestion) +
         (SECTIONS.mcq.questionCount * SECTIONS.mcq.timePerQuestion);
};

const totalTestTimeSeconds = calculateTotalTestTime();

// Determine section from question number
const getSectionFromQuestionNumber = (qNum) => {
  if (qNum <= 10) return 'aptitude';
  return 'mcq';
};

// Get section start question number
const getSectionStartQuestion = (sectionName) => {
  if (sectionName === 'aptitude') return 1;
  return 11;
};

const NonDeveloperTest = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  // Get test data from navigation state
  const testData = location.state?.testData || location.state;
  const testId = testData?.testId || testData?.test_id || testData?.sessionId || testData?.session_id || testData?.raw?.test_id || testData?.raw?.testId;
  const totalQuestions = testData?.totalQuestions || testData?.total_questions || testData?.raw?.total_questions || 30;

  // Verify this is a non-developer test
  const userType = testData?.userType || testData?.user_type || 'non_dev';
  
  // Check if state is valid
  const isValidState = !!(location.state && (testData || testId));

  // Initialize question helper
  const initializeQuestion = () => {
    if (!testData) {
      return {
        question: '',
        questionNumber: 1,
        questionType: 'aptitude',
        options: [],
        timeLimit: 60,
        title: ''
      };
    }
    const q = testData?.currentQuestion || testData?.raw || testData;
    const qNum = q.questionNumber || q.question_number || 1;
    let qType = q.questionType || q.question_type || getSectionFromQuestionNumber(qNum);
    
    return {
      question: q.questionHtml || q.question_html || q.question || '',
      questionNumber: qNum,
      questionType: qType,
      options: q.options || [],
      timeLimit: q.timeLimit || q.time_limit || 60,
      title: q.title || ''
    };
  };

  // ============ ALL HOOKS MUST BE HERE - BEFORE ANY CONDITIONAL RETURNS ============
  
  const [currentQuestion, setCurrentQuestion] = useState(initializeQuestion);
  const [currentSection, setCurrentSection] = useState(getSectionFromQuestionNumber(currentQuestion.questionNumber));
  const [completedSections, setCompletedSections] = useState([]);
  const [answer, setAnswer] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [timeLeft, setTimeLeft] = useState(currentQuestion.timeLimit);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showTimeWarning, setShowTimeWarning] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showSectionDialog, setShowSectionDialog] = useState(false);
  const [nextSectionData, setNextSectionData] = useState(null);
  const [previousSection, setPreviousSection] = useState(null);
  const [testCompleted, setTestCompleted] = useState(false);
  const [results, setResults] = useState(null);
  const [testTerminated, setTestTerminated] = useState(false);
  const [terminationReason, setTerminationReason] = useState('');

  // ============ NAVIGATION VIOLATION TRACKING ============
  const [navigationViolationCount, setNavigationViolationCount] = useState(0);
  const [showNavigationWarning, setShowNavigationWarning] = useState(false);
  const [navigationWarningMessage, setNavigationWarningMessage] = useState('');
  const MAX_NAVIGATION_VIOLATIONS = 3;
  const testActiveRef = useRef(true);

  const [testStartTime] = useState(Date.now());
  const [totalTimeUsed, setTotalTimeUsed] = useState(0);
  const [totalTimeRemaining, setTotalTimeRemaining] = useState(totalTestTimeSeconds);

  const questionCacheRef = useRef({});
  const [userAnswers, setUserAnswers] = useState({});
  const [visitedQuestions, setVisitedQuestions] = useState(new Set([1]));
  const [skippedQuestions, setSkippedQuestions] = useState(new Set());

  const currentSectionConfig = SECTIONS[currentSection] || SECTIONS.mcq;

  // ════════════════════════════════════════════════════════════════════
  // NAVIGATION VIOLATION HANDLER - Central function for all violations
  // ════════════════════════════════════════════════════════════════════
  const handleNavigationViolation = useCallback((reason) => {
    if (!testActiveRef.current) return;
    
    setNavigationViolationCount(prev => {
      const newCount = prev + 1;
      console.log(`⚠️ Navigation violation #${newCount}: ${reason}`);
      
      if (newCount >= MAX_NAVIGATION_VIOLATIONS) {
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
    console.log('🟠 NON-DEVELOPER TEST COMPONENT LOADED');
    console.log('📋 Test ID:', testId);
    console.log('📋 User Type:', userType);
    console.log('📋 Total Questions:', totalQuestions);
  }, []);

  // ============ EFFECT: Handle invalid state - redirect immediately ============
  useEffect(() => {
    if (!isValidState) {
      console.log('❌ Invalid state detected, redirecting to mock tests...');
      navigate('/student/mock-tests', { replace: true });
    }
  }, [isValidState, navigate]);

  // ============ EFFECT: Check if test was already submitted ============
  useEffect(() => {
    if (testId) {
      const isTestSubmitted = sessionStorage.getItem(`test_submitted_${testId}`);
      if (isTestSubmitted === 'true') {
        console.log('Test already submitted, redirecting...');
        navigate('/student/mock-tests', { replace: true });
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
      event.preventDefault();
      event.returnValue = 'You have an active test in progress. If you leave, your test will be terminated. Are you sure?';
      return event.returnValue;
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isValidState, testTerminated, testCompleted]);

  // ════════════════════════════════════════════════════════════════════
  // 3. BLOCK KEYBOARD SHORTCUTS (F5, Ctrl+R, Ctrl+W, Alt+Left/Right, etc.)
  // ════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!isValidState || testTerminated || testCompleted) return;

    const handleKeyDown = (event) => {
      if (!testActiveRef.current) return;
      
      const key = event.key;
      const isCtrl = event.ctrlKey || event.metaKey;
      const isAlt = event.altKey;
      
      let blocked = false;
      let reason = '';

      if (key === 'F5') {
        blocked = true;
        reason = 'F5 (Refresh) is disabled during the test';
      }
      
      if (isCtrl && (key === 'r' || key === 'R')) {
        blocked = true;
        reason = 'Ctrl+R (Refresh) is disabled during the test';
      }
      
      if (isCtrl && (key === 'w' || key === 'W')) {
        blocked = true;
        reason = 'Ctrl+W (Close tab) is disabled during the test';
      }
      
      if (isCtrl && event.shiftKey && (key === 'w' || key === 'W')) {
        blocked = true;
        reason = 'Ctrl+Shift+W (Close window) is disabled during the test';
      }
      
      if (isAlt && key === 'ArrowLeft') {
        blocked = true;
        reason = 'Alt+Left (Browser back) is disabled during the test';
      }
      
      if (isAlt && key === 'ArrowRight') {
        blocked = true;
        reason = 'Alt+Right (Browser forward) is disabled during the test';
      }
      
      if (isCtrl && (key === 'l' || key === 'L')) {
        blocked = true;
        reason = 'Ctrl+L (Address bar) is disabled during the test';
      }
      
      if (isAlt && (key === 'd' || key === 'D')) {
        blocked = true;
        reason = 'Alt+D (Address bar) is disabled during the test';
      }
      
      if (key === 'F6') {
        blocked = true;
        reason = 'F6 (Address bar focus) is disabled during the test';
      }
      
      if (isAlt && key === 'Home') {
        blocked = true;
        reason = 'Alt+Home (Browser home) is disabled during the test';
      }
      
      if (isCtrl && (key === 'n' || key === 'N') && !event.shiftKey) {
        blocked = true;
        reason = 'Ctrl+N (New window) is disabled during the test';
      }
      
      if (isCtrl && (key === 't' || key === 'T') && !event.shiftKey) {
        blocked = true;
        reason = 'Ctrl+T (New tab) is disabled during the test';
      }
      
      if (isCtrl && event.shiftKey && (key === 't' || key === 'T')) {
        blocked = true;
        reason = 'Ctrl+Shift+T (Reopen tab) is disabled during the test';
      }
      
      if (key === 'Backspace') {
        const tagName = event.target.tagName.toLowerCase();
        const isInput = tagName === 'input' || tagName === 'textarea' || event.target.isContentEditable;
        if (!isInput) {
          blocked = true;
          reason = 'Backspace navigation is disabled during the test';
        }
      }

      if (isAlt && key === 'F4') {
        blocked = true;
        reason = 'Alt+F4 (Close window) is disabled during the test';
      }

      if (blocked) {
        event.preventDefault();
        event.stopPropagation();
        console.log(`⌨️ Blocked keyboard shortcut: ${reason}`);
        
        setNavigationWarningMessage(`🚫 ${reason}`);
        setShowNavigationWarning(true);
        
        return false;
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isValidState, testTerminated, testCompleted]);

  // ════════════════════════════════════════════════════════════════════
  // 4. BLOCK RIGHT-CLICK CONTEXT MENU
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
      
      blurTimeout = setTimeout(() => {
        if (document.hidden) return;
        console.log('🪟 Window lost focus');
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
  // 7. BLOCK DRAG AND DROP OF LINKS
  // ════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!isValidState || testTerminated || testCompleted) return;

    const handleDragStart = (event) => {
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

  // ============ EFFECT: Cache initial question ============
  useEffect(() => {
    if (currentQuestion.question && currentQuestion.questionNumber && isValidState) {
      questionCacheRef.current[currentQuestion.questionNumber] = { ...currentQuestion };
    }
  }, [isValidState, currentQuestion.question, currentQuestion.questionNumber]);

  // ============ EFFECT: Total test time tracking ============
  useEffect(() => {
    if (!isValidState) return;

    const totalTimer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - testStartTime) / 1000);
      setTotalTimeUsed(elapsed);
      setTotalTimeRemaining(Math.max(0, totalTestTimeSeconds - elapsed));
    }, 1000);

    return () => clearInterval(totalTimer);
  }, [testStartTime, isValidState]);

  // ============ EFFECT: Per-question timer ============
  useEffect(() => {
    if (!isValidState || testCompleted || loading || !testId || showSectionDialog || showSubmitDialog) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleSkipQuestion();
          return 0;
        }
        if (prev === 30) {
          setShowTimeWarning(true);
          setTimeout(() => setShowTimeWarning(false), 3000);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isValidState, testCompleted, loading, currentQuestion.questionNumber, testId, showSectionDialog, showSubmitDialog]);

  // ============ EFFECT: Reset timer and restore answer ============
  useEffect(() => {
    if (!isValidState) return;

    setTimeLeft(currentQuestion.timeLimit || 60);
    setVisitedQuestions(prev => new Set([...prev, currentQuestion.questionNumber]));
    
    const savedAnswer = userAnswers[currentQuestion.questionNumber];
    if (savedAnswer !== undefined && savedAnswer !== '') {
      const hasMCQOptions = currentQuestion.options && currentQuestion.options.length > 0;
      if (hasMCQOptions) {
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
  }, [currentQuestion.questionNumber, currentQuestion.timeLimit, currentQuestion.options, userAnswers, isValidState]);

  // ============ EFFECT: Update current section ============
  useEffect(() => {
    if (!isValidState) return;
    setCurrentSection(getSectionFromQuestionNumber(currentQuestion.questionNumber));
  }, [currentQuestion.questionNumber, isValidState]);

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

  // Helper functions
  const formatTime = (seconds) => {
    if (seconds < 0) seconds = 0;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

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

  const hasMCQOptions = () => {
    return currentQuestion.options && currentQuestion.options.length > 0;
  };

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

  const handleOptionDoubleClick = (optionValue) => {
    if (selectedOption === optionValue) {
      setSelectedOption('');
      setUserAnswers(prev => {
        const newAnswers = { ...prev };
        delete newAnswers[currentQuestion.questionNumber];
        return newAnswers;
      });
    }
  };

  const getAnswerToSubmit = () => {
    if (hasMCQOptions()) {
      return selectedOption;
    }
    return answer.trim();
  };

  const hasAnswer = () => {
    if (hasMCQOptions()) {
      return selectedOption !== '';
    }
    return answer.trim() !== '';
  };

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
          section: getSectionFromQuestionNumber(q)
        });
      }
    }
    
    return { answered, unanswered, unansweredList };
  };

  const getSectionProgress = () => {
    const sectionStart = getSectionStartQuestion(currentSection);
    const sectionTotal = SECTIONS[currentSection]?.questionCount || 10;
    
    let answeredInSection = 0;
    for (let q = sectionStart; q < sectionStart + sectionTotal; q++) {
      if (userAnswers[q] && userAnswers[q] !== '') {
        answeredInSection++;
      }
    }
    
    return (answeredInSection / sectionTotal) * 100;
  };

  const getSectionQuestionDisplay = () => {
    const sectionStart = getSectionStartQuestion(currentSection);
    const sectionTotal = SECTIONS[currentSection]?.questionCount || 10;
    const currentInSection = currentQuestion.questionNumber - sectionStart + 1;
    return `${currentInSection}/${sectionTotal}`;
  };

  const getSectionIndex = () => {
    return SECTION_ORDER.indexOf(currentSection);
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion.questionNumber <= 1) return;
    
    if (!hasAnswer()) {
      setSkippedQuestions(prev => new Set([...prev, currentQuestion.questionNumber]));
    }
    
    const prevQuestionNum = currentQuestion.questionNumber - 1;
    const cachedQuestion = questionCacheRef.current[prevQuestionNum];
    
    if (cachedQuestion) {
      setCurrentQuestion({ ...cachedQuestion });
    } else {
      setError('Previous question not available in cache.');
    }
  };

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
      const currentSec = getSectionFromQuestionNumber(currentQuestion.questionNumber);
      const nextSec = getSectionFromQuestionNumber(nextQuestionNum);
      
      if (currentSec !== nextSec) {
        setPreviousSection(currentSec);
        setCompletedSections(prev => {
          if (!prev.includes(currentSec)) {
            return [...prev, currentSec];
          }
          return prev;
        });
        setNextSectionData({
          question: cachedNextQuestion,
          section: nextSec,
          completedSection: currentSec
        });
        setShowSectionDialog(true);
      } else {
        setCurrentQuestion({ ...cachedNextQuestion });
      }
    } else {
      setSubmitting(true);
      setError('');

      try {
        const response = await mockTestAPI.submitAnswerWithData(
          testId,
          currentQuestion.questionNumber,
          userAnswers[currentQuestion.questionNumber] || '__SKIPPED__'
        );

        if (response.testCompleted || response.test_completed) {
          handleTestComplete(response);
        } else if (response.nextQuestion || response.next_question) {
          handleNextQuestion(response.nextQuestion || response.next_question, response);
        }
      } catch (error) {
        console.error('Failed to skip:', error);
        setError(`Failed to navigate: ${error.message}`);
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleSubmitAnswer = async () => {
    if (!testId) {
      setError('Test ID is missing.');
      return;
    }

    const answerToSubmit = getAnswerToSubmit();

    if (!answerToSubmit) {
      setError('Please provide an answer before submitting.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      setUserAnswers(prev => ({
        ...prev,
        [currentQuestion.questionNumber]: answerToSubmit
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
        answer: answerToSubmit,
        time_taken: timeTaken
      });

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
            const currentSec = getSectionFromQuestionNumber(currentQuestion.questionNumber);
            const nextSec = getSectionFromQuestionNumber(nextQuestionNum);
            
            if (currentSec !== nextSec) {
              setPreviousSection(currentSec);
              setCompletedSections(prev => [...prev, currentSec]);
              setNextSectionData({
                question: cachedQuestion,
                section: nextSec,
                completedSection: currentSec
              });
              setShowSectionDialog(true);
            } else {
              setCurrentQuestion({ ...cachedQuestion });
            }
          } else {
            setShowSubmitDialog(true);
          }
        }
      }
    } catch (err) {
      console.error('Submit error:', err);
      setError(`Failed to submit: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // ════════════════════════════════════════════════════════════
  // FIXED: New function to handle test completion with API data
  // ════════════════════════════════════════════════════════════
  const handleTestComplete = (response) => {
    console.log('🎯 Test completed! API Response:', response);
    
    testActiveRef.current = false;
    
    sessionStorage.setItem(`test_submitted_${testId}`, 'true');
    
    const finalResults = {
      testId: testId,
      test_id: testId,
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
      navigationViolations: navigationViolationCount,
      raw: response
    };
    
    console.log('📊 Final Results to pass:', finalResults);
    
    setTestCompleted(true);
    setResults(finalResults);
    
    navigate('/student/mock-tests/results', {
      state: {
        results: finalResults,
        testType: 'non-developer',
        testData: testData
      },
      replace: true
    });
  };

  const handleNextQuestion = (nq, response) => {
    const nextQNum = nq.questionNumber || nq.question_number || currentQuestion.questionNumber + 1;
    const nextType = nq.questionType || nq.question_type || getSectionFromQuestionNumber(nextQNum);

    const nextQuestionData = {
      question: nq.questionHtml || nq.question_html || nq.question || '',
      questionNumber: nextQNum,
      questionType: nextType,
      options: nq.options || [],
      timeLimit: nq.timeLimit || nq.time_limit || 60,
      title: nq.title || ''
    };

    questionCacheRef.current[nextQuestionData.questionNumber] = { ...nextQuestionData };

    const currentSec = getSectionFromQuestionNumber(currentQuestion.questionNumber);
    const nextSec = getSectionFromQuestionNumber(nextQNum);

    if (currentSec !== nextSec) {
      setPreviousSection(currentSec);
      setCompletedSections(prev => {
        if (!prev.includes(currentSec)) {
          return [...prev, currentSec];
        }
        return prev;
      });
      setNextSectionData({
        question: nextQuestionData,
        section: nextSec,
        completedSection: currentSec
      });
      setShowSectionDialog(true);
    } else {
      setCurrentQuestion(nextQuestionData);
    }
  };

  const handleContinueToNextSection = () => {
    if (nextSectionData) {
      setCurrentQuestion(nextSectionData.question);
      setCurrentSection(nextSectionData.section);
      setShowSectionDialog(false);
      setNextSectionData(null);
    }
  };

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
      const answerToSubmit = getAnswerToSubmit();
      
      console.log('📤 Final submit - submitting last answer...');
      
      const response = await mockTestAPI.submitAnswer({
        test_id: testId,
        question_number: currentQuestion.questionNumber,
        answer: answerToSubmit || '__FINAL_SUBMIT__'
      });

      console.log('📥 Final submit response:', response);

      if (response.testCompleted || response.test_completed) {
        handleTestComplete(response);
      } else {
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
          handleTestComplete({
            testCompleted: true,
            score: 0,
            totalQuestions: totalQuestions,
            scorePercentage: 0,
            sectionScores: {},
            analytics: 'Results are being processed. Please check back later.'
          });
        }
      }
    } catch (error) {
      console.error('Failed to submit test:', error);
      setError(`Failed to submit test: ${error.message}`);
      setSubmitting(false);
    }
  };

  const canGoPrevious = currentQuestion.questionNumber > 1;
  const isCurrentAnswered = userAnswers[currentQuestion.questionNumber] && userAnswers[currentQuestion.questionNumber] !== '';
  const isCurrentSkipped = skippedQuestions.has(currentQuestion.questionNumber);
  const questionStats = getQuestionStats();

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

      {/* NON-DEVELOPER BADGE */}
      <Paper 
        elevation={1} 
        sx={{ 
          p: 1.5, 
          mb: 2, 
          borderRadius: 2, 
          backgroundColor: alpha('#ff9800', 0.1),
          border: `2px solid #ff9800`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1
        }}
      >
        <Typography variant="subtitle1" fontWeight="bold" color="#ff9800">
          🟠 NON-DEVELOPER TRACK - SAP/Business Questions (No Coding)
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

      {/* Section Stepper - Only 2 sections for Non-Developer */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
        <Stepper 
          activeStep={getSectionIndex()} 
          alternativeLabel 
          connector={<ColorlibConnector />}
        >
          {SECTION_ORDER.map((key) => {
            const section = SECTIONS[key];
            const Icon = section.icon;
            return (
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
                          : currentSection === key 
                            ? section.color 
                            : theme.palette.grey[300],
                        color: 'white',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {completedSections.includes(key) ? (
                        <CheckCircleIcon />
                      ) : (
                        <Icon />
                      )}
                    </Box>
                  )}
                >
                  <Typography 
                    variant="subtitle1" 
                    fontWeight={currentSection === key ? 'bold' : 'normal'}
                    color={currentSection === key ? section.color : 'text.secondary'}
                  >
                    {section.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {section.questionCount} questions
                  </Typography>
                </StepLabel>
              </Step>
            );
          })}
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
              {React.createElement(currentSectionConfig.icon)}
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

      {/* Time Warning */}
      {showTimeWarning && (
        <Alert severity="warning" sx={{ mb: 2 }} icon={<WarningIcon />}>
          Only 30 seconds remaining!
        </Alert>
      )}

      {/* Question Card */}
      <Card elevation={3} sx={{ mb: 4, borderRadius: 3, borderTop: `4px solid ${currentSectionConfig.color}` }}>
        <CardContent sx={{ p: 4 }}>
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
                label={hasMCQOptions() ? 'MCQ' : 'Text'}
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

          {currentQuestion.title && (
            <Typography variant="subtitle1" color="text.secondary" gutterBottom>
              {currentQuestion.title}
            </Typography>
          )}

          <Box 
            sx={{ 
              mb: 4, 
              lineHeight: 1.8,
              fontSize: '1.1rem',
              '& pre': { 
                backgroundColor: alpha(theme.palette.primary.main, 0.05),
                p: 2,
                borderRadius: 1,
                overflow: 'auto'
              },
              '& code': {
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                padding: '2px 6px',
                borderRadius: 1
              }
            }}
            dangerouslySetInnerHTML={{ __html: currentQuestion.question }}
          />

          {hasMCQOptions() ? (
            <FormControl component="fieldset" sx={{ width: '100%' }}>
              <RadioGroup
                value={selectedOption}
                onChange={handleOptionSelect}
              >
                {currentQuestion.options.map((option, index) => {
                  const optionLetter = String.fromCharCode(65 + index);
                  const optionValue = option.value || option.text || option;
                  const optionText = option.text || option.label || option;

                  return (
                    <Paper
                      key={index}
                      elevation={selectedOption === optionValue ? 3 : 1}
                      onDoubleClick={() => handleOptionDoubleClick(optionValue)}
                      sx={{
                        mb: 2,
                        p: 0,
                        borderRadius: 2,
                        border: selectedOption === optionValue 
                          ? `2px solid ${currentSectionConfig.color}` 
                          : '1px solid #e0e0e0',
                        backgroundColor: selectedOption === optionValue 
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
                        value={optionValue}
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
                              label={optionLetter} 
                              size="small"
                              sx={{ 
                                fontWeight: 'bold',
                                backgroundColor: selectedOption === optionValue 
                                  ? currentSectionConfig.color 
                                  : '#e0e0e0',
                                color: selectedOption === optionValue ? 'white' : 'inherit'
                              }}
                            />
                            <Typography variant="body1">{optionText}</Typography>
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
                  );
                })}
              </RadioGroup>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic' }}>
                💡 Tip: Double-click on a selected answer to unselect it
              </Typography>
            </FormControl>
          ) : (
            <TextField
              fullWidth
              multiline
              rows={4}
              variant="outlined"
              placeholder="Type your answer here..."
              value={answer}
              onChange={handleAnswerChange}
              sx={{
                '& .MuiOutlinedInput-root': {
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

          {isCurrentSkipped && !isCurrentAnswered && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              You skipped this question earlier. You can now provide an answer.
            </Alert>
          )}
          
          {isCurrentAnswered && (
            <Alert severity="info" sx={{ mt: 2 }} icon={<EditIcon />}>
              You can change your answer anytime before finishing the test.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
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
            }
          }}
        >
          Previous
        </Button>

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
            }
          }}
        >
          {currentQuestion.questionNumber === totalQuestions ? 'Skip & Review' : 'Skip'}
        </Button>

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
        open={showSectionDialog} 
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
              {SECTIONS[nextSectionData?.completedSection]?.name || 'Section'} Complete!
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', pb: 2 }}>
          <Typography variant="body1" sx={{ mb: 3 }}>
            Great job! You've completed the {SECTIONS[nextSectionData?.completedSection]?.name || 'previous'} section.
          </Typography>
          
          <Divider sx={{ my: 3 }} />
          
          <Typography variant="h6" sx={{ mb: 2 }}>
            Next: {SECTIONS[nextSectionData?.section]?.name || 'Next'} Section
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {SECTIONS[nextSectionData?.section]?.description || ''}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {SECTIONS[nextSectionData?.section]?.questionCount || 0} questions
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
              backgroundColor: SECTIONS[nextSectionData?.section]?.color || theme.palette.primary.main,
              '&:hover': {
                backgroundColor: alpha(SECTIONS[nextSectionData?.section]?.color || theme.palette.primary.main, 0.8)
              }
            }}
          >
            Start {SECTIONS[nextSectionData?.section]?.name || 'Next'} Section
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

    {/* Section Summary */}
    <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
      Section Summary
    </Typography>
    <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
      {SECTION_ORDER.map((key) => {
        const section = SECTIONS[key];
        const sectionStart = getSectionStartQuestion(key);
        const sectionTotal = section.questionCount;
        let answeredInSection = 0;
        for (let q = sectionStart; q < sectionStart + sectionTotal; q++) {
          if (userAnswers[q] && userAnswers[q] !== '') answeredInSection++;
        }
        const progressPercent = (answeredInSection / sectionTotal) * 100;
        
        return (
          <Paper
            key={key}
            elevation={0}
            sx={{
              flex: 1,
              p: 2,
              borderRadius: 2,
              border: `1px solid ${alpha(section.color, 0.2)}`,
              backgroundColor: 'white'
            }}
          >
            <Typography 
              variant="caption" 
              sx={{ 
                color: section.color, 
                fontWeight: 600,
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: 0.5
              }}
            >
              {section.name}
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
                backgroundColor: alpha(section.color, 0.15),
                mb: 1,
                '& .MuiLinearProgress-bar': {
                  borderRadius: 3,
                  backgroundColor: section.color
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

    {questionStats.unanswered > 0 && (
      <>
        <Alert 
          severity="warning" 
          sx={{ 
            mb: 2, 
            borderRadius: 2,
            '& .MuiAlert-message': { width: '100%' }
          }}
        >
          You have {questionStats.unanswered} unanswered question{questionStats.unanswered > 1 ? 's' : ''}. Click on a question below to answer it.
        </Alert>
        
        <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>
          Unanswered Questions (click to answer)
        </Typography>
        <Paper 
          variant="outlined" 
          sx={{ 
            maxHeight: 180, 
            overflow: 'auto', 
            mb: 2,
            borderRadius: 2,
            border: `1px solid ${alpha(theme.palette.divider, 0.5)}`
          }}
        >
          <List dense disablePadding>
            {questionStats.unansweredList.map((item, index) => {
              const sectionConfig = SECTIONS[item.section];
              const isCached = !!questionCacheRef.current[item.questionNumber];
              return (
                <ListItem 
                  key={item.questionNumber} 
                  disablePadding
                  divider={index < questionStats.unansweredList.length - 1}
                >
                  <ListItemButton 
                    onClick={() => isCached ? navigateToQuestion(item.questionNumber) : null}
                    disabled={!isCached}
                    sx={{
                      py: 1.5,
                      '&:hover': {
                        backgroundColor: alpha(sectionConfig?.color || '#000', 0.08)
                      }
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 44 }}>
                      <Badge 
                        badgeContent={item.questionNumber} 
                        sx={{ 
                          '& .MuiBadge-badge': { 
                            backgroundColor: sectionConfig?.color, 
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '0.7rem'
                          } 
                        }}
                      >
                        <HelpIcon sx={{ color: theme.palette.warning.main }} />
                      </Badge>
                    </ListItemIcon>
                    <ListItemText 
                      primary={`Question ${item.questionNumber}`}
                      secondary={`${sectionConfig?.name || item.section} Section`}
                      primaryTypographyProps={{ fontWeight: 500, fontSize: '0.875rem' }}
                      secondaryTypographyProps={{ fontSize: '0.75rem' }}
                    />
                    {isCached && (
                      <Chip 
                        label="Go to Question" 
                        size="small" 
                        variant="outlined"
                        icon={<EditIcon sx={{ fontSize: 14 }} />}
                        sx={{ 
                          borderColor: sectionConfig?.color,
                          color: sectionConfig?.color,
                          fontSize: '0.7rem',
                          height: 28,
                          '& .MuiChip-icon': { color: sectionConfig?.color }
                        }}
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
      <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>
        🎉 Great job! You have answered all {totalQuestions} questions.
      </Alert>
    )}

    <Typography variant="body2" color="text.secondary" sx={{ mt: 2, fontSize: '0.8rem' }}>
      Once you submit, you cannot change your answers. Make sure you have reviewed all questions.
    </Typography>
  </DialogContent>
  <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1 }}>
    <Button 
      onClick={() => setShowSubmitDialog(false)} 
      disabled={submitting}
      startIcon={<CancelIcon />}
      sx={{ 
        mr: 'auto',
        color: theme.palette.text.secondary,
        '&:hover': { backgroundColor: alpha(theme.palette.grey[500], 0.1) }
      }}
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
      sx={{ 
        px: 4,
        borderRadius: 2,
        textTransform: 'none',
        fontWeight: 600
      }}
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

export default NonDeveloperTest;

