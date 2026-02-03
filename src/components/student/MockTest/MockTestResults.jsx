// // src/components/student/MockTest/MockTestResults.jsx
// import React, { useState, useEffect } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import {
//   Box,
//   Card,
//   CardContent,
//   Typography,
//   Button,
//   Container,
//   Paper,
//   Chip,
//   useTheme,
//   alpha,
//   CircularProgress,
//   Divider,
//   List,
//   ListItem,
//   ListItemIcon,
//   ListItemText,
//   Alert,
//   Accordion,
//   AccordionSummary,
//   AccordionDetails,
//   LinearProgress,
//   Grid,
//   Tabs,
//   Tab
// } from '@mui/material';
// import {
//   EmojiEvents as TrophyIcon,
//   Timer as TimerIcon,
//   CheckCircle as CheckCircleIcon,
//   Cancel as CancelIcon,
//   Refresh as RefreshIcon,
//   Home as HomeIcon,
//   Code as CodeIcon,
//   TrendingUp as TrendingUpIcon,
//   Assignment as AssignmentIcon,
//   Download as DownloadIcon,
//   Calculate as CalculateIcon,
//   MenuBook as MenuBookIcon,
//   ExpandMore as ExpandMoreIcon,
//   Error as ErrorIcon,
//   Lightbulb as LightbulbIcon,
//   QuestionAnswer as QuestionAnswerIcon
// } from '@mui/icons-material';
// import { mockTestAPI } from '../../../services/API/studentmocktest';

// // Section configurations
// const SECTION_CONFIG = {
//   aptitude: {
//     name: 'Aptitude',
//     icon: CalculateIcon,
//     color: '#2196f3',
//     description: 'Logical reasoning & problem solving'
//   },
//   mcq: {
//     name: 'MCQ/Theory',
//     icon: MenuBookIcon,
//     color: '#9c27b0',
//     description: 'Conceptual understanding'
//   },
//   theory: {
//     name: 'Theory',
//     icon: MenuBookIcon,
//     color: '#9c27b0',
//     description: 'Conceptual understanding'
//   },
//   coding: {
//     name: 'Coding',
//     icon: CodeIcon,
//     color: '#f44336',
//     description: 'Programming challenges'
//   }
// };

// const MockTestResults = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const theme = useTheme();
  
//   const navigationState = location.state || {};
//   const passedResults = navigationState.results;
//   const testType = navigationState.testType || 'developer';
//   const testData = navigationState.testData;

//   const [results, setResults] = useState(passedResults);
//   const [loading, setLoading] = useState(!passedResults);
//   const [error, setError] = useState('');
//   const [downloadingPDF, setDownloadingPDF] = useState(false);
//   const [pdfError, setPdfError] = useState('');
//   const [activeTab, setActiveTab] = useState(0);
//   const [expandedSection, setExpandedSection] = useState('');

//   const testId = results?.testId || results?.test_id || testData?.testId;

//   // Browser back navigation prevention
//   useEffect(() => {
//     window.history.replaceState({ page: 'results' }, '', window.location.href);
//     window.history.pushState({ page: 'results-guard' }, '', window.location.href);

//     const handlePopState = (event) => {
//       navigate('/student/mock-tests', { replace: true });
//     };

//     window.addEventListener('popstate', handlePopState);
//     return () => window.removeEventListener('popstate', handlePopState);
//   }, [navigate, testId]);

//   // Fetch results if not passed
//   useEffect(() => {
//     const fetchResults = async () => {
//       if (passedResults || !testId) {
//         setLoading(false);
//         return;
//       }

//       try {
//         setLoading(true);
//         const apiResults = await mockTestAPI.getTestResults(testId);
//         if (apiResults) {
//           setResults(apiResults);
//         } else {
//           throw new Error('No results data received');
//         }
//       } catch (error) {
//         console.error('Failed to fetch results:', error);
//         setError(`Failed to load results: ${error.message}`);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchResults();
//   }, [testId, passedResults]);

//   const handleDownloadPDF = async () => {
//     if (!testId) {
//       setPdfError('Test ID not found.');
//       return;
//     }

//     try {
//       setDownloadingPDF(true);
//       setPdfError('');
      
//       const pdfBlob = await mockTestAPI.downloadResultsPDF(testId);
      
//       const url = window.URL.createObjectURL(pdfBlob);
//       const link = document.createElement('a');
//       link.href = url;
//       link.download = `mock_test_results_${testId}.pdf`;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       window.URL.revokeObjectURL(url);
//     } catch (error) {
//       console.error('Failed to download PDF:', error);
//       setPdfError('PDF generation failed. Please try again later.');
//     } finally {
//       setDownloadingPDF(false);
//     }
//   };

//   const handleBackToMockTests = () => {
//     navigate('/student/mock-tests', { replace: true });
//   };

//   const handleTakeAnotherTest = () => {
//     navigate('/student/mock-tests/start', { replace: true });
//   };

//   if (loading) {
//     return (
//       <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
//         <CircularProgress size={60} />
//         <Typography variant="h6" sx={{ mt: 2 }}>Loading test results...</Typography>
//       </Container>
//     );
//   }

//   if (error) {
//     return (
//       <Container maxWidth="md" sx={{ py: 8 }}>
//         <Alert severity="error" sx={{ mb: 4 }}>{error}</Alert>
//         <Box sx={{ textAlign: 'center' }}>
//           <Button variant="contained" onClick={handleBackToMockTests}>
//             Go to Mock Tests
//           </Button>
//         </Box>
//       </Container>
//     );
//   }

//   if (!results) {
//     return (
//       <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
//         <Typography variant="h5" color="error" sx={{ mb: 2 }}>
//           No test results found.
//         </Typography>
//         <Button variant="contained" onClick={handleBackToMockTests}>
//           Go to Mock Tests
//         </Button>
//       </Container>
//     );
//   }

//   // Helper functions
//   const getScoreColor = (percentage) => {
//     if (percentage >= 80) return theme.palette.success.main;
//     if (percentage >= 60) return theme.palette.warning.main;
//     return theme.palette.error.main;
//   };

//   const getPerformanceLevel = (percentage) => {
//     if (percentage >= 90) return 'Excellent';
//     if (percentage >= 80) return 'Very Good';
//     if (percentage >= 70) return 'Good';
//     if (percentage >= 60) return 'Average';
//     return 'Needs Improvement';
//   };

//   const formatTimeWithLabels = (seconds) => {
//     if (!seconds || seconds < 0) return 'N/A';
//     const hrs = Math.floor(seconds / 3600);
//     const mins = Math.floor((seconds % 3600) / 60);
//     const secs = seconds % 60;
    
//     let parts = [];
//     if (hrs > 0) parts.push(`${hrs}h`);
//     if (mins > 0) parts.push(`${mins}m`);
//     if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);
    
//     return parts.join(' ');
//   };

//   // Check if text looks like code
//   const isCodeContent = (text) => {
//     if (!text) return false;
//     const codeIndicators = [
//       'def ', 'class ', 'import ', 'from ', 'return ',
//       'print(', 'if ', 'for ', 'while ', 'try:', 'except',
//       '= ', '==', '!=', '>=', '<=', '+=', '-=',
//       'function', 'const ', 'let ', 'var ',
//       '=>', '()', '{}', '[]'
//     ];
//     return codeIndicators.some(indicator => text.includes(indicator));
//   };

//   // Extract data
//   const score = results.score ?? 0;
//   const totalQuestions = results.totalQuestions || results.total_questions || 25;
//   const percentage = results.scorePercentage || results.score_percentage || 
//                      (totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0);
//   const analytics = results.analytics || results.detailed_feedback || '';
//   const sectionScores = results.sectionScores || results.section_scores || {};
//   const sectionDetails = results.sectionDetails || results.section_details || {};
//   const timestamp = results.timestamp || Date.now();
//   const timeUsed = results.timeUsed || results.time_used || 0;

//   // Render question detail card - UPDATED with proper code formatting
//   const renderQuestionDetail = (question, index, sectionKey) => {
//     const isCorrect = question.is_correct || question.correct;
//     const userAnswer = question.user_answer || question.answer || 'No answer';
//     const correctAnswer = question.correct_answer || 'N/A';
//     const explanation = question.explanation || question.feedback || '';
//     const questionText = question.question || '';
    
//     // Check if this is a coding section or if answers look like code
//     const isCodingSection = sectionKey === 'coding';
//     const isCodeAnswer = isCodingSection || isCodeContent(correctAnswer) || isCodeContent(userAnswer);

//     return (
//       <Paper
//         key={index}
//         elevation={1}
//         sx={{
//           p: 2,
//           mb: 2,
//           borderRadius: 2,
//           borderLeft: `4px solid ${isCorrect ? theme.palette.success.main : theme.palette.error.main}`,
//           backgroundColor: isCorrect ? alpha(theme.palette.success.main, 0.02) : alpha(theme.palette.error.main, 0.02)
//         }}
//       >
//         {/* Question Header */}
//         <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
//           {isCorrect ? (
//             <CheckCircleIcon sx={{ color: theme.palette.success.main }} />
//           ) : (
//             <CancelIcon sx={{ color: theme.palette.error.main }} />
//           )}
//           <Typography variant="subtitle1" fontWeight="bold">
//             Q{question.question_number || index + 1}. {isCorrect ? 'Correct' : 'Incorrect'}
//           </Typography>
//           {isCodingSection && (
//             <Chip 
//               label="Coding" 
//               size="small" 
//               icon={<CodeIcon sx={{ fontSize: 14 }} />}
//               sx={{ 
//                 ml: 'auto',
//                 backgroundColor: alpha(SECTION_CONFIG.coding.color, 0.1),
//                 color: SECTION_CONFIG.coding.color
//               }} 
//             />
//           )}
//         </Box>

//         {/* Question Text */}
//         <Typography 
//           variant="body2" 
//           sx={{ 
//             mb: 2, 
//             color: 'text.secondary',
//             backgroundColor: alpha(theme.palette.grey[500], 0.05),
//             p: 1.5,
//             borderRadius: 1
//           }}
//           dangerouslySetInnerHTML={{ 
//             __html: questionText.length > 300 ? questionText.substring(0, 300) + '...' : questionText 
//           }}
//         />

//         {/* Answer Comparison */}
//         <Grid container spacing={2} sx={{ mb: 2 }}>
//           {/* User Answer */}
//           <Grid item xs={12} sm={6}>
//             <Paper 
//               elevation={0} 
//               sx={{ 
//                 p: 1.5, 
//                 backgroundColor: isCorrect ? alpha(theme.palette.success.main, 0.1) : alpha(theme.palette.error.main, 0.1),
//                 borderRadius: 1,
//                 height: '100%'
//               }}
//             >
//               <Typography variant="caption" color="text.secondary" fontWeight="bold" sx={{ display: 'block', mb: 0.5 }}>
//                 Your Answer:
//               </Typography>
//               {isCodeAnswer ? (
//                 <Box
//                   component="pre"
//                   sx={{
//                     margin: 0,
//                     padding: '8px',
//                     backgroundColor: alpha(theme.palette.grey[900], 0.05),
//                     borderRadius: 1,
//                     overflow: 'auto',
//                     maxHeight: 200,
//                     fontSize: '0.8rem',
//                     fontFamily: '"Fira Code", "Consolas", "Monaco", monospace',
//                     whiteSpace: 'pre-wrap',
//                     wordBreak: 'break-word',
//                     color: isCorrect ? theme.palette.success.dark : theme.palette.error.dark,
//                   }}
//                 >
//                   {userAnswer || 'No answer provided'}
//                 </Box>
//               ) : (
//                 <Typography 
//                   variant="body2" 
//                   sx={{ 
//                     color: isCorrect ? theme.palette.success.dark : theme.palette.error.dark,
//                     fontWeight: 'medium'
//                   }}
//                 >
//                   {userAnswer || 'No answer provided'}
//                 </Typography>
//               )}
//             </Paper>
//           </Grid>

//           {/* Correct Answer */}
//           <Grid item xs={12} sm={6}>
//             <Paper 
//               elevation={0} 
//               sx={{ 
//                 p: 1.5, 
//                 backgroundColor: alpha(theme.palette.success.main, 0.1),
//                 borderRadius: 1,
//                 height: '100%'
//               }}
//             >
//               <Typography variant="caption" color="text.secondary" fontWeight="bold" sx={{ display: 'block', mb: 0.5 }}>
//                 Correct Answer:
//               </Typography>
//               {isCodeAnswer ? (
//                 <Box
//                   component="pre"
//                   sx={{
//                     margin: 0,
//                     padding: '8px',
//                     backgroundColor: alpha(theme.palette.grey[900], 0.9),
//                     borderRadius: 1,
//                     overflow: 'auto',
//                     maxHeight: 250,
//                     fontSize: '0.8rem',
//                     fontFamily: '"Fira Code", "Consolas", "Monaco", monospace',
//                     whiteSpace: 'pre-wrap',
//                     wordBreak: 'break-word',
//                     color: '#4ade80', // Green color for code
//                     lineHeight: 1.6,
//                   }}
//                 >
//                   {correctAnswer}
//                 </Box>
//               ) : (
//                 <Typography 
//                   variant="body2" 
//                   sx={{ 
//                     color: theme.palette.success.dark,
//                     fontWeight: 'medium'
//                   }}
//                 >
//                   {correctAnswer}
//                 </Typography>
//               )}
//             </Paper>
//           </Grid>
//         </Grid>

//         {/* AI Explanation */}
//         {explanation && (
//           <Box 
//             sx={{ 
//               display: 'flex', 
//               alignItems: 'flex-start', 
//               gap: 1,
//               p: 1.5,
//               backgroundColor: alpha(theme.palette.info.main, 0.05),
//               borderRadius: 1,
//               border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`
//             }}
//           >
//             <LightbulbIcon sx={{ color: theme.palette.info.main, fontSize: 20, mt: 0.3 }} />
//             <Box>
//               <Typography variant="caption" color="info.main" fontWeight="bold">
//                 AI Explanation:
//               </Typography>
//               <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
//                 {explanation}
//               </Typography>
//             </Box>
//           </Box>
//         )}
//       </Paper>
//     );
//   };

//   // Render section with questions - UPDATED to pass sectionKey
//   const renderSectionDetails = (sectionKey, sectionData) => {
//     const config = SECTION_CONFIG[sectionKey] || SECTION_CONFIG.mcq;
//     const IconComponent = config.icon;
//     const questions = sectionData?.questions || [];
//     const sectionScore = sectionData?.score || {};
    
//     const correct = sectionScore.correct || 0;
//     const total = sectionScore.total || questions.length;
//     const sectionPct = sectionScore.percentage || (total > 0 ? Math.round((correct / total) * 100) : 0);

//     return (
//       <Accordion 
//         key={sectionKey}
//         expanded={expandedSection === sectionKey}
//         onChange={() => setExpandedSection(expandedSection === sectionKey ? '' : sectionKey)}
//         sx={{ 
//           mb: 2, 
//           '&:before': { display: 'none' },
//           borderRadius: 2,
//           overflow: 'hidden',
//           border: `1px solid ${alpha(config.color, 0.3)}`
//         }}
//       >
//         <AccordionSummary 
//           expandIcon={<ExpandMoreIcon />}
//           sx={{ 
//             backgroundColor: alpha(config.color, 0.05),
//             '&:hover': { backgroundColor: alpha(config.color, 0.1) }
//           }}
//         >
//           <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
//             <Box
//               sx={{
//                 width: 40,
//                 height: 40,
//                 borderRadius: '10px',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 backgroundColor: alpha(config.color, 0.15),
//                 color: config.color
//               }}
//             >
//               <IconComponent />
//             </Box>
//             <Box sx={{ flex: 1 }}>
//               <Typography variant="subtitle1" fontWeight="bold" color={config.color}>
//                 {config.name} Section
//               </Typography>
//               <Typography variant="caption" color="text.secondary">
//                 {config.description}
//               </Typography>
//             </Box>
//             <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//               <Chip 
//                 label={`${correct}/${total}`}
//                 size="small"
//                 sx={{ 
//                   fontWeight: 'bold',
//                   backgroundColor: config.color, 
//                   color: 'white' 
//                 }}
//               />
//               <Chip 
//                 label={`${sectionPct}%`}
//                 size="small"
//                 sx={{ 
//                   fontWeight: 'bold',
//                   backgroundColor: alpha(getScoreColor(sectionPct), 0.15),
//                   color: getScoreColor(sectionPct),
//                   border: `1px solid ${alpha(getScoreColor(sectionPct), 0.3)}`
//                 }}
//               />
//             </Box>
//           </Box>
//         </AccordionSummary>
//         <AccordionDetails sx={{ p: 2, backgroundColor: alpha(config.color, 0.02) }}>
//           {questions.length > 0 ? (
//             questions.map((q, idx) => renderQuestionDetail(q, idx, sectionKey))
//           ) : (
//             <Typography color="text.secondary" textAlign="center" py={2}>
//               No detailed questions available for this section.
//             </Typography>
//           )}
//         </AccordionDetails>
//       </Accordion>
//     );
//   };

//   return (
//     <Container maxWidth="lg" sx={{ py: 4 }}>
//       {/* Header */}
//       <Paper 
//         elevation={3}
//         sx={{ 
//           textAlign: 'center', 
//           mb: 4, 
//           p: 4,
//           background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)}, ${alpha(theme.palette.secondary.main, 0.1)})`,
//           borderRadius: 3
//         }}
//       >
//         <TrophyIcon sx={{ fontSize: 80, color: theme.palette.warning.main, mb: 2 }} />
//         <Typography variant="h3" fontWeight="bold" gutterBottom>
//           Test Completed!
//         </Typography>
//         <Typography variant="h5" color="text.secondary" sx={{ mb: 2 }}>
//           {testType === 'developer' ? 'Developer' : 'Non-Developer'} Assessment Results
//         </Typography>
//         <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
//           <Chip label={new Date(timestamp).toLocaleDateString()} variant="outlined" />
//           {testId && <Chip label={`ID: ${testId.slice(0, 8)}...`} variant="outlined" />}
//           {timeUsed > 0 && <Chip label={`Time: ${formatTimeWithLabels(timeUsed)}`} variant="outlined" icon={<TimerIcon />} />}
//         </Box>
//       </Paper>

//       {/* PDF Error */}
//       {pdfError && (
//         <Alert severity="warning" sx={{ mb: 3 }} onClose={() => setPdfError('')} icon={<ErrorIcon />}>
//           {pdfError}
//         </Alert>
//       )}

//       {/* Score Overview */}
// <Grid container spacing={3} sx={{ mb: 4 }}>
//   <Grid item xs={12} md={3}>
//     <Card elevation={3} sx={{ height: '100%' }}>
//       <CardContent sx={{ textAlign: 'center', p: 4 }}>
//         <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
//           Your Score
//         </Typography>
//         <Box sx={{ position: 'relative', display: 'inline-flex', mb: 2 }}>
//           <CircularProgress
//             variant="determinate"
//             value={100}
//             size={140}
//             thickness={6}
//             sx={{ color: alpha(getScoreColor(percentage), 0.2), position: 'absolute' }}
//           />
//           <CircularProgress
//             variant="determinate"
//             value={percentage}
//             size={140}
//             thickness={6}
//             sx={{ color: getScoreColor(percentage) }}
//           />
//           <Box
//             sx={{
//               position: 'absolute',
//               top: 0, left: 0, bottom: 0, right: 0,
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               flexDirection: 'column'
//             }}
//           >
//             <Typography variant="h3" fontWeight="bold" color={getScoreColor(percentage)}>
//               {percentage}%
//             </Typography>
//           </Box>
//         </Box>
//         <Typography variant="h5" fontWeight="bold" sx={{ mb: 1 }}>
//           {score} / {totalQuestions}
//         </Typography>
//         <Chip
//           label={getPerformanceLevel(percentage)}
//           sx={{
//             fontWeight: 'bold',
//             fontSize: '1rem',
//             py: 2,
//             backgroundColor: alpha(getScoreColor(percentage), 0.15),
//             color: getScoreColor(percentage),
//             border: `2px solid ${getScoreColor(percentage)}`
//           }}
//         />
//       </CardContent>
//     </Card>
//   </Grid>

//   <Grid item xs={12} md={9}>
//     <Card elevation={3} sx={{ height: '100%' ,width:'100%'}}>
//       <CardContent sx={{ p: 3 }}>
//         <Typography variant="h6" fontWeight="bold" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
//           <AssignmentIcon color="primary" />
//           Section-wise Performance
//         </Typography>
        
//         {Object.keys(sectionScores).length > 0 ? (
//           <Grid container spacing={2} >
//             {Object.entries(sectionScores).map(([sectionKey, data]) => {
//               const config = SECTION_CONFIG[sectionKey] || SECTION_CONFIG.mcq;
//               const correct = data?.correct || 0;
//               const total = data?.total || 0;
//               const sectionPct = data?.percentage || 0;
//               const IconComponent = config.icon;
//               const sectionCount = Object.keys(sectionScores).length;
//               const gridSize = sectionCount === 2 ? 6 : sectionCount === 1 ? 12 : 4;
              
//               return (
//                 <Grid item xs={3} sm={gridSize} key={sectionKey}>
//                   <Paper
//                     elevation={0}
//                     sx={{
//                       p: 2,
//                       borderRadius: 2,
//                       border: `1px solid ${alpha(config.color, 0.3)}`,
//                       backgroundColor: alpha(config.color, 0.03),
//                       textAlign: 'center',
                      
//                     }}
//                   >
                   

//                     <Box
//   sx={{
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 1,
//     mb: 1
//   }}
// >
//   <Box
//     sx={{
//       width: 36,
//       height: 36,
//       borderRadius: '10px',
//       display: 'flex',
//       alignItems: 'center',
//       justifyContent: 'center',
//       backgroundColor: alpha(config.color, 0.15),
//       color: config.color,
//     }}
//   >
//     <IconComponent fontSize="small" />
//   </Box>
//   <Typography variant="subtitle1" fontWeight="bold" color={config.color}>
//     {config.name}
//   </Typography>
// </Box>

//                     <Typography variant="h4" fontWeight="bold" sx={{ my: 1 }}>
//                       {correct}/{total}
//                     </Typography>
//                     <LinearProgress
//                       variant="determinate"
//                       value={sectionPct}
//                       sx={{
//                         height: 6,
//                         borderRadius: 3,
//                         backgroundColor: alpha(config.color, 0.1),
//                         mb: 1,
//                         '& .MuiLinearProgress-bar': {
//                           borderRadius: 3,
//                           backgroundColor: config.color
//                         }
//                       }}
//                     />
//                     <Chip
//                       label={`${sectionPct}%`}
//                       size="small"
//                       sx={{
//                         fontWeight: 'bold',
//                         backgroundColor: alpha(getScoreColor(sectionPct), 0.15),
//                         color: getScoreColor(sectionPct)
//                       }}
//                     />
//                   </Paper>
//                 </Grid>
//               );
//             })}
//           </Grid>
//         ) : (
//           <Typography color="text.secondary" textAlign="center">
//             Section scores not available.
//           </Typography>
//         )}
//       </CardContent>
//     </Card>
//   </Grid>
// </Grid>

//       {/* Tabs for Detailed View */}
//       <Card elevation={3} sx={{ mb: 4 }}>
//         <Tabs 
//           value={activeTab} 
//           onChange={(e, v) => setActiveTab(v)}
//           sx={{ 
//             borderBottom: 1, 
//             borderColor: 'divider',
//             px: 2,
//             '& .MuiTab-root': { fontWeight: 'bold' }
//           }}
//         >
//           <Tab label="Question Review" icon={<QuestionAnswerIcon />} iconPosition="start" />
//           <Tab label="Detailed Report" icon={<TrendingUpIcon />} iconPosition="start" />
//         </Tabs>

//         {/* Tab 0: Question Review with AI Explanations */}
//         {activeTab === 0 && (
//           <CardContent sx={{ p: 3 }}>
//             <Typography variant="h6" fontWeight="bold" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
//               <QuestionAnswerIcon color="primary" />
//               Detailed Question Review with AI Explanations
//             </Typography>

//             {Object.keys(sectionDetails).length > 0 ? (
//               // NEW FORMAT: section_details with AI explanations
//               Object.entries(sectionDetails).map(([sectionKey, sectionData]) => 
//                 renderSectionDetails(sectionKey, sectionData)
//               )
//             ) : results.raw?.conversation_pairs ? (
//               // FALLBACK: conversation_pairs format
//               <Box>
//                 {['aptitude', 'mcq', 'coding'].map(sectionKey => {
//                   const questions = results.raw.conversation_pairs.filter(
//                     q => q.question_type === sectionKey
//                   );
//                   if (questions.length === 0) return null;
                  
//                   const config = SECTION_CONFIG[sectionKey];
//                   const correct = questions.filter(q => q.correct).length;
                  
//                   return renderSectionDetails(sectionKey, {
//                     score: { correct, total: questions.length, percentage: Math.round((correct / questions.length) * 100) },
//                     questions: questions.map(q => ({
//                       question_number: q.question_number,
//                       question: q.question,
//                       user_answer: q.answer,
//                       correct_answer: q.correct_answer,
//                       is_correct: q.correct,
//                       explanation: q.feedback
//                     }))
//                   });
//                 })}
//               </Box>
//             ) : (
//               <Alert severity="info">
//                 Detailed question review is not available for this test. Download the PDF for full results.
//               </Alert>
//             )}
//           </CardContent>
//         )}

//         {/* Tab 1: Detailed Report */}
//         {activeTab === 1 && (
//           <CardContent sx={{ p: 3 }}>
//             <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
//               <TrendingUpIcon color="primary" />
//               Evaluation Report
//             </Typography>
            
//             {analytics ? (
//               <Paper 
//                 sx={{ 
//                   p: 3, 
//                   backgroundColor: alpha(theme.palette.primary.main, 0.02),
//                   borderRadius: 2,
//                   maxHeight: 500,
//                   overflow: 'auto'
//                 }}
//               >
//                 <Typography 
//                   variant="body2" 
//                   component="pre"
//                   sx={{ 
//                     whiteSpace: 'pre-wrap', 
//                     lineHeight: 1.8, 
//                     m: 0,
//                     fontFamily: 'inherit'
//                   }}
//                 >
//                   {analytics}
//                 </Typography>
//               </Paper>
//             ) : (
//               <Alert severity="info">
//                 Detailed report not available. Download the PDF for full evaluation.
//               </Alert>
//             )}
//           </CardContent>
//         )}
//       </Card>

//       {/* Action Buttons */}
//       <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3, flexWrap: 'wrap' }}>
//         {testId && (
//           <Button
//             variant="outlined"
//             size="large"
//             startIcon={downloadingPDF ? <CircularProgress size={16} /> : <DownloadIcon />}
//             onClick={handleDownloadPDF}
//             disabled={downloadingPDF}
//             sx={{ py: 1.5, px: 4, borderRadius: 3, fontWeight: 'bold' }}
//           >
//             {downloadingPDF ? 'Downloading...' : 'Download PDF Report'}
//           </Button>
//         )}
        
//         <Button
//           variant="outlined"
//           size="large"
//           startIcon={<RefreshIcon />}
//           onClick={handleTakeAnotherTest}
//           sx={{ py: 1.5, px: 4, borderRadius: 3, fontWeight: 'bold' }}
//         >
//           Take Another Test
//         </Button>
        
//         <Button
//           variant="contained"
//           size="large"
//           startIcon={<HomeIcon />}
//           onClick={handleBackToMockTests}
//           sx={{ 
//             py: 1.5, 
//             px: 4, 
//             borderRadius: 3, 
//             fontWeight: 'bold',
//             background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`
//           }}
//         >
//           Back to Mock Tests
//         </Button>
//       </Box>
//     </Container>
//   );
// };

// export default MockTestResults;




// src/components/student/MockTest/MockTestResults.jsx
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Container,
  Paper,
  Chip,
  useTheme,
  alpha,
  CircularProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Grid,
  Tabs,
  Tab
} from '@mui/material';
import {
  Timer as TimerIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Refresh as RefreshIcon,
  Home as HomeIcon,
  Code as CodeIcon,
  TrendingUp as TrendingUpIcon,
  Assignment as AssignmentIcon,
  Download as DownloadIcon,
  Calculate as CalculateIcon,
  MenuBook as MenuBookIcon,
  ExpandMore as ExpandMoreIcon,
  Lightbulb as LightbulbIcon,
  Psychology as PsychologyIcon
} from '@mui/icons-material';
import { mockTestAPI } from '../../../services/API/studentmocktest';

// Section configurations
const SECTION_CONFIG = {
  aptitude: {
    name: 'Aptitude',
    icon: CalculateIcon,
    color: '#3b82f6',
    description: 'Logical reasoning & problem solving'
  },
  mcq: {
    name: 'Theory',
    icon: MenuBookIcon,
    color: '#a855f7',
    description: 'Conceptual understanding'
  },
  theory: {
    name: 'Theory',
    icon: MenuBookIcon,
    color: '#a855f7',
    description: 'Conceptual understanding'
  },
  coding: {
    name: 'Coding',
    icon: CodeIcon,
    color: '#ef4444',
    description: 'Programming challenges'
  }
};

const MockTestResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  
  const navigationState = location.state || {};
  const passedResults = navigationState.results;
  const testType = navigationState.testType || 'developer';
  const testData = navigationState.testData;

  const [results, setResults] = useState(passedResults);
  const [loading, setLoading] = useState(!passedResults);
  const [error, setError] = useState('');
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [expandedSection, setExpandedSection] = useState('');

  const testId = results?.testId || results?.test_id || testData?.testId;

  // Browser back navigation prevention
  useEffect(() => {
    window.history.replaceState({ page: 'results' }, '', window.location.href);
    window.history.pushState({ page: 'results-guard' }, '', window.location.href);

    const handlePopState = (event) => {
      navigate('/student/mock-tests', { replace: true });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [navigate, testId]);

  // Fetch results if not passed
  useEffect(() => {
    const fetchResults = async () => {
      if (passedResults || !testId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const apiResults = await mockTestAPI.getTestResults(testId);
        if (apiResults) {
          setResults(apiResults);
        } else {
          throw new Error('No results data received');
        }
      } catch (error) {
        console.error('Failed to fetch results:', error);
        setError(`Failed to load results: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [testId, passedResults]);

  const handleDownloadPDF = async () => {
    if (!testId) {
      setPdfError('Test ID not found.');
      return;
    }

    try {
      setDownloadingPDF(true);
      setPdfError('');
      
      const pdfBlob = await mockTestAPI.downloadResultsPDF(testId);
      
      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `mock_test_results_${testId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download PDF:', error);
      setPdfError('PDF generation failed. Please try again later.');
    } finally {
      setDownloadingPDF(false);
    }
  };

  const handleBackToMockTests = () => {
    navigate('/student/mock-tests', { replace: true });
  };

  const handleTakeAnotherTest = () => {
    navigate('/student/mock-tests/start', { replace: true });
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress size={50} sx={{ color: '#6366f1' }} />
        <Typography sx={{ mt: 2, color: '#64748b' }}>Loading test results...</Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="error" sx={{ mb: 4 }}>{error}</Alert>
        <Box sx={{ textAlign: 'center' }}>
          <Button variant="contained" onClick={handleBackToMockTests} sx={{ bgcolor: '#6366f1' }}>
            Go to Mock Tests
          </Button>
        </Box>
      </Container>
    );
  }

  if (!results) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ mb: 2, color: '#64748b' }}>
          No test results found.
        </Typography>
        <Button variant="contained" onClick={handleBackToMockTests} sx={{ bgcolor: '#6366f1' }}>
          Go to Mock Tests
        </Button>
      </Container>
    );
  }

  // Helper functions
  const getScoreColor = (percentage) => {
    if (percentage >= 70) return '#10b981';
    if (percentage >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const getPerformanceLevel = (percentage) => {
    if (percentage >= 90) return 'Excellent';
    if (percentage >= 80) return 'Very Good';
    if (percentage >= 70) return 'Good';
    if (percentage >= 40) return 'Average';
    return 'Needs Improvement';
  };

  const formatTimeWithLabels = (seconds) => {
    if (!seconds || seconds < 0) return 'N/A';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    let parts = [];
    if (hrs > 0) parts.push(`${hrs}h`);
    if (mins > 0) parts.push(`${mins}m`);
    if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);
    
    return parts.join(' ');
  };

  const isCodeContent = (text) => {
    if (!text) return false;
    const codeIndicators = [
      'def ', 'class ', 'import ', 'from ', 'return ',
      'print(', 'if ', 'for ', 'while ', 'try:', 'except',
      '= ', '==', '!=', '>=', '<=', '+=', '-=',
      'function', 'const ', 'let ', 'var ',
      '=>', '()', '{}', '[]'
    ];
    return codeIndicators.some(indicator => text.includes(indicator));
  };

  // Extract data
  const score = results.score ?? 0;
  const totalQuestions = results.totalQuestions || results.total_questions || 25;
  const percentage = results.scorePercentage || results.score_percentage || 
                     (totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0);
  const analytics = results.analytics || results.detailed_feedback || '';
  const sectionScores = results.sectionScores || results.section_scores || {};
  const sectionDetails = results.sectionDetails || results.section_details || {};
  const timestamp = results.timestamp || Date.now();
  const timeUsed = results.timeUsed || results.time_used || 0;

  // Render individual question detail inside section accordion
  const renderQuestionDetail = (question, index, sectionKey) => {
    const isCorrect = question.is_correct || question.correct;
    const userAnswer = question.user_answer || question.answer || 'No answer';
    const correctAnswer = question.correct_answer || 'N/A';
    const explanation = question.explanation || question.feedback || '';
    const questionText = question.question || '';
    
    const isCodingSection = sectionKey === 'coding';
    const isCodeAnswer = isCodingSection || isCodeContent(correctAnswer) || isCodeContent(userAnswer);

    return (
      <Paper
        key={index}
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          borderRadius: 2,
          border: `1px solid ${isCorrect ? '#bbf7d0' : '#fecaca'}`,
          bgcolor: isCorrect ? '#f0fdf4' : '#fef2f2'
        }}
      >
        {/* Question Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          {isCorrect ? (
            <CheckCircleIcon sx={{ color: '#10b981', fontSize: 20 }} />
          ) : (
            <CancelIcon sx={{ color: '#ef4444', fontSize: 20 }} />
          )}
          <Typography sx={{ fontWeight: 600, color: '#374151' }}>
            Q{question.question_number || index + 1}. {isCorrect ? 'Correct' : 'Incorrect'}
          </Typography>
          {isCodingSection && (
            <Chip 
              label="Coding" 
              size="small" 
              icon={<CodeIcon sx={{ fontSize: 14 }} />}
              sx={{ ml: 'auto', bgcolor: alpha('#ef4444', 0.1), color: '#ef4444', fontSize: '0.7rem' }} 
            />
          )}
        </Box>

        {/* Question Text */}
        <Box sx={{ p: 2, bgcolor: 'white', borderRadius: 1, mb: 2, border: '1px solid #e5e7eb' }}>
          <Typography 
            variant="body2" 
            sx={{ color: '#4b5563', lineHeight: 1.6 }}
            dangerouslySetInnerHTML={{ 
              __html: questionText.length > 500 ? questionText.substring(0, 500) + '...' : questionText 
            }}
          />
        </Box>

        {/* Answer Comparison */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6}>
            <Box sx={{ p: 2, bgcolor: isCorrect ? '#dcfce7' : '#fee2e2', borderRadius: 1 }}>
              <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: '#6b7280', mb: 0.5 }}>
                Your Answer:
              </Typography>
              {isCodeAnswer ? (
                <Box
                  component="pre"
                  sx={{
                    m: 0, p: 1,
                    bgcolor: 'rgba(0,0,0,0.05)',
                    borderRadius: 1,
                    fontSize: '0.75rem',
                    fontFamily: 'monospace',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    color: isCorrect ? '#166534' : '#dc2626',
                    overflow: 'auto',
                    maxHeight: 150
                  }}
                >
                  {userAnswer || 'No answer provided'}
                </Box>
              ) : (
                <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: isCorrect ? '#166534' : '#dc2626' }}>
                  {userAnswer || 'No answer provided'}
                </Typography>
              )}
            </Box>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box sx={{ p: 2, bgcolor: '#dcfce7', borderRadius: 1 }}>
              <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: '#6b7280', mb: 0.5 }}>
                Correct Answer:
              </Typography>
              {isCodeAnswer ? (
                <Box
                  component="pre"
                  sx={{
                    m: 0, p: 1,
                    bgcolor: '#1e293b',
                    borderRadius: 1,
                    fontSize: '0.75rem',
                    fontFamily: 'monospace',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    color: '#4ade80',
                    overflow: 'auto',
                    maxHeight: 200,
                    lineHeight: 1.5
                  }}
                >
                  {correctAnswer}
                </Box>
              ) : (
                <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: '#166534' }}>
                  {correctAnswer}
                </Typography>
              )}
            </Box>
          </Grid>
        </Grid>

        {/* AI Explanation */}
        {explanation && (
          <Box sx={{ p: 2, bgcolor: '#fffbeb', borderRadius: 1, border: '1px solid #fde68a' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
              <LightbulbIcon sx={{ color: '#d97706', fontSize: 16 }} />
              <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: '#92400e' }}>
                AI Explanation:
              </Typography>
            </Box>
            <Typography sx={{ fontSize: '0.875rem', color: '#78716c', fontStyle: 'italic' }}>
              {explanation}
            </Typography>
          </Box>
        )}
      </Paper>
    );
  };

  // Render section accordion with all questions inside
  const renderSectionDetails = (sectionKey, sectionData) => {
    const config = SECTION_CONFIG[sectionKey] || SECTION_CONFIG.mcq;
    const IconComponent = config.icon;
    const questions = sectionData?.questions || [];
    const sectionScore = sectionData?.score || {};
    
    const correct = sectionScore.correct || 0;
    const total = sectionScore.total || questions.length;
    const sectionPct = sectionScore.percentage || (total > 0 ? Math.round((correct / total) * 100) : 0);

    return (
      <Accordion 
        key={sectionKey}
        expanded={expandedSection === sectionKey}
        onChange={() => setExpandedSection(expandedSection === sectionKey ? '' : sectionKey)}
        elevation={0}
        sx={{ 
          mb: 2, 
          '&:before': { display: 'none' },
          borderRadius: '12px !important',
          overflow: 'hidden',
          border: '1px solid #e5e7eb'
        }}
      >
        <AccordionSummary 
          expandIcon={<ExpandMoreIcon sx={{ color: '#6b7280' }} />}
          sx={{ 
            bgcolor: '#f9fafb',
            '&:hover': { bgcolor: '#f3f4f6' },
            minHeight: 64
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha(config.color, 0.1),
                color: config.color
              }}
            >
              <IconComponent />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontWeight: 600, color: '#374151' }}>
                {config.name} Section
              </Typography>
              <Typography sx={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                {config.description}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip 
                label={`${correct}/${total}`}
                size="small"
                sx={{ fontWeight: 600, bgcolor: '#e5e7eb', color: '#374151' }}
              />
              <Chip 
                label={`${sectionPct}%`}
                size="small"
                sx={{ 
                  fontWeight: 600,
                  bgcolor: alpha(getScoreColor(sectionPct), 0.1),
                  color: getScoreColor(sectionPct),
                  border: `1px solid ${alpha(getScoreColor(sectionPct), 0.3)}`
                }}
              />
            </Box>
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ p: 2, bgcolor: 'white' }}>
          {questions.length > 0 ? (
            questions.map((q, idx) => renderQuestionDetail(q, idx, sectionKey))
          ) : (
            <Typography sx={{ color: '#9ca3af', textAlign: 'center', py: 2 }}>
              No detailed questions available for this section.
            </Typography>
          )}
        </AccordionDetails>
      </Accordion>
    );
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      {/* Header Card */}
      <Paper
        elevation={0}
        sx={{
          mb: 3,
          p: 3,
          borderRadius: 3,
          border: '1px solid #e5e7eb',
          position: 'relative',
          overflow: 'hidden',
          textAlign: 'center'
        }}
      >
        {/* Subtle icon */}
        <Box sx={{ position: 'absolute', top: 16, right: 16, opacity: 0.08 }}>
          <PsychologyIcon sx={{ fontSize: 100, color: '#6366f1' }} />
        </Box>

        <Typography variant="h5" sx={{ fontWeight: 700, color: '#1f2937',mb: 0.5 }}>
          Test Completed!
        </Typography>
        <Typography sx={{ color: '#6b7280', mb: 2 }}>
          {testType === 'developer' ? 'Developer' : 'Non-Developer'} Assessment Results
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Chip
            size="small"
            icon={<Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#6366f1', ml: 1 }} />}
            label={new Date(timestamp).toLocaleDateString()}
            sx={{ bgcolor: '#f8fafc', border: '1px solid #e5e7eb', fontSize: '0.8rem' }}
          />
          {testId && (
            <Chip
              size="small"
              label={`ID: ${testId.slice(0, 8)}...`}
              sx={{ bgcolor: '#f8fafc', border: '1px solid #e5e7eb', fontSize: '0.8rem' }}
            />
          )}
          {timeUsed > 0 && (
            <Chip
              size="small"
              icon={<TimerIcon sx={{ fontSize: 16 }} />}
              label={formatTimeWithLabels(timeUsed)}
              sx={{ bgcolor: '#f8fafc', border: '1px solid #e5e7eb', fontSize: '0.8rem' }}
            />
          )}
        </Box>
      </Paper>

      {/* PDF Error */}
      {pdfError && (
        <Alert severity="warning" sx={{ mb: 3 }} onClose={() => setPdfError('')}>
          {pdfError}
        </Alert>
      )}

      {/* Score Cards Row */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Overall Score */}
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #e5e7eb', height: '100%' }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', mb: 3, textAlign: 'center' }}>
              Overall Score
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* Donut Chart */}
              <Box sx={{ position: 'relative', width: 140, height: 140, mb: 2 }}>
                <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="70" cy="70" r="55" fill="none" stroke="#fee2e2" strokeWidth="12" />
                  <circle
                    cx="70" cy="70" r="55" fill="none"
                    stroke={getScoreColor(percentage)}
                    strokeWidth="12"
                    strokeDasharray={345}
                    strokeDashoffset={345 - (345 * percentage) / 100}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                  />
                </svg>
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: getScoreColor(percentage), lineHeight: 1 }}>
                    {percentage}%
                  </Typography>
                  <Typography sx={{ fontSize: '0.875rem', color: '#9ca3af', fontWeight: 500 }}>
                    {score} / {totalQuestions}
                  </Typography>
                </Box>
              </Box>

              <Chip
                label={getPerformanceLevel(percentage)}
                sx={{
                  fontWeight: 600,
                  bgcolor: percentage >= 40 ? '#fef3c7' : '#fee2e2',
                  color: percentage >= 40 ? '#d97706' : '#dc2626',
                  border: `1px solid ${percentage >= 40 ? '#fde68a' : '#fecaca'}`
                }}
              />
            </Box>
          </Paper>
        </Grid>

        {/* Section Performance */}
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #e5e7eb', height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <AssignmentIcon sx={{ color: '#6366f1', fontSize: 20 }} />
              <Typography sx={{ fontWeight: 600, color: '#374151' }}>
                Section Performance
              </Typography>
            </Box>

            {Object.keys(sectionScores).length > 0 ? (
              <Grid container spacing={2}>
                
                    {Object.entries(sectionScores).map(([sectionKey, data]) => {
  const config = SECTION_CONFIG[sectionKey] || SECTION_CONFIG.mcq;
  const correct = data?.correct || 0;
  const total = data?.total || 0;
  const sectionPct = data?.percentage || 0;
  const IconComponent = config.icon;
  
  // Calculate grid size based on number of sections
  const sectionCount = Object.keys(sectionScores).length;
  const gridSize = sectionCount === 2 ? 6 : sectionCount === 1 ? 12 : 4;

  return (
    <Grid item xs={12} sm={gridSize} key={sectionKey}>
      <Box sx={{ p: 2, bgcolor: '#fafafa', borderRadius: 2, border: '1px solid #f1f5f9' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <IconComponent sx={{ fontSize: 18, color: config.color }} />
          <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: config.color }}>
            {config.name}
          </Typography>
        </Box>

        <Typography sx={{ fontSize: '1.75rem', fontWeight: 800, color: '#1f2937', mb: 0.5 }}>
          {correct}<span style={{ fontSize: '1rem', fontWeight: 500, color: '#9ca3af' }}>/{total}</span>
        </Typography>

        <Box sx={{ width: '100%', height: 4, bgcolor: '#e5e7eb', borderRadius: 2, mb: 1 }}>
          <Box sx={{ width: `${sectionPct}%`, height: '100%', bgcolor: config.color, borderRadius: 2, transition: 'width 0.5s' }} />
        </Box>

        <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: getScoreColor(sectionPct) }}>
          {sectionPct}%
        </Typography>
      </Box>
    </Grid>
  );
})}
                       
              </Grid>
            ) : (
              <Typography sx={{ color: '#9ca3af', textAlign: 'center' }}>
                Section scores not available.
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5e7eb', overflow: 'hidden', mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(e, v) => setActiveTab(v)}
          sx={{
            borderBottom: '1px solid #e5e7eb',
            '& .MuiTabs-indicator': { bgcolor: '#6366f1', height: 2 },
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 500,
              color: '#6b7280',
              '&.Mui-selected': { color: '#6366f1', fontWeight: 600 }
            }
          }}
        >
          <Tab label="Question Review" sx={{ flex: 1 }} />
          <Tab label="Detailed Report" sx={{ flex: 1 }} />
        </Tabs>

        <Box sx={{ p: 3, bgcolor: 'white' }}>
          {activeTab === 0 && (
            <Box>
              {Object.keys(sectionDetails).length > 0 ? (
                // Section-based accordions
                Object.entries(sectionDetails).map(([sectionKey, sectionData]) => 
                  renderSectionDetails(sectionKey, sectionData)
                )
              ) : results.raw?.conversation_pairs ? (
                // Fallback: group by section
                <Box>
                  {['aptitude', 'mcq', 'coding'].map(sectionKey => {
                    const questions = results.raw.conversation_pairs.filter(
                      q => q.question_type === sectionKey
                    );
                    if (questions.length === 0) return null;
                    
                    const correct = questions.filter(q => q.correct).length;
                    
                    return renderSectionDetails(sectionKey, {
                      score: { correct, total: questions.length, percentage: Math.round((correct / questions.length) * 100) },
                      questions: questions.map(q => ({
                        question_number: q.question_number,
                        question: q.question,
                        user_answer: q.answer,
                        correct_answer: q.correct_answer,
                        is_correct: q.correct,
                        explanation: q.feedback
                      }))
                    });
                  })}
                </Box>
              ) : (
                <Typography sx={{ color: '#9ca3af', textAlign: 'center', py: 4 }}>
                  Detailed question review not available. Download PDF for full results.
                </Typography>
              )}
            </Box>
          )}

          {activeTab === 1 && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <TrendingUpIcon sx={{ color: '#6366f1', fontSize: 20 }} />
                <Typography sx={{ fontWeight: 600, color: '#374151' }}>
                  Evaluation Report
                </Typography>
              </Box>

              {analytics ? (
                <Box sx={{ p: 3, bgcolor: '#f9fafb', borderRadius: 2, border: '1px solid #e5e7eb', maxHeight: 400, overflow: 'auto' }}>
                  <Typography component="pre" sx={{ whiteSpace: 'pre-wrap', fontSize: '0.875rem', color: '#4b5563', lineHeight: 1.7, m: 0, fontFamily: 'inherit' }}>
                    {analytics}
                  </Typography>
                </Box>
              ) : (
                <Typography sx={{ color: '#9ca3af', textAlign: 'center', py: 4 }}>
                  Detailed report not available. Download PDF for full evaluation.
                </Typography>
              )}
            </Box>
          )}
        </Box>
      </Paper>

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
        {testId && (
          <Button
            variant="outlined"
            startIcon={downloadingPDF ? <CircularProgress size={16} /> : <DownloadIcon />}
            onClick={handleDownloadPDF}
            disabled={downloadingPDF}
            sx={{
              px: 3,
              py: 1.2,
              borderRadius: 2,
              borderColor: '#e5e7eb',
              color: '#374151',
              textTransform: 'none',
              fontWeight: 500,
              '&:hover': { bgcolor: '#f9fafb', borderColor: '#d1d5db' }
            }}
          >
            {downloadingPDF ? 'Downloading...' : 'Download PDF Report'}
          </Button>
        )}

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleTakeAnotherTest}
          sx={{
            px: 3,
            py: 1.2,
            borderRadius: 2,
            borderColor: '#e5e7eb',
            color: '#374151',
            textTransform: 'none',
            fontWeight: 500,
            '&:hover': { bgcolor: '#f9fafb', borderColor: '#d1d5db' }
          }}
        >
          Retake Test
        </Button>

        <Button
          variant="contained"
          startIcon={<HomeIcon />}
          onClick={handleBackToMockTests}
          sx={{
            px: 3,
            py: 1.2,
            borderRadius: 2,
            bgcolor: '#6366f1',
            textTransform: 'none',
            fontWeight: 500,
            boxShadow: 'none',
            '&:hover': { bgcolor: '#4f46e5', boxShadow: 'none' }
          }}
        >
          Back to Dashboard
        </Button>
      </Box>
    </Container>
  );
};

export default MockTestResults;

