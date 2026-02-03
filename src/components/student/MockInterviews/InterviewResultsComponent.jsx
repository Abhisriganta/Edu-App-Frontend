// InterviewResults.jsx - Professional UI with detailed evaluation
// Shows results for: Introduction -> Communication -> Technical -> HR flow
// src/components/student/MockInterviews/InterviewResults.jsx

import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Container, Card, CardContent, Grid, Chip, Button, Alert,
  CircularProgress, LinearProgress, Paper, Divider,
  Accordion, AccordionSummary, AccordionDetails
} from '@mui/material';
import {
  ArrowBack, Download, Assessment, ChatBubbleOutline, SettingsOutlined,
  EmojiEventsOutlined, PersonOutline, FavoriteBorder, AccessTime, HelpOutline,
  CheckCircle, Handshake, Code, ExpandMore
} from '@mui/icons-material';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { interviewOperationsAPI } from '../../../services/API/studentmockinterview';

// Round configuration matching backend
const ROUND_CONFIG = {
  communication: { duration: 10, maxQuestions: 10, label: 'Communication', color: '#475569', bgColor: '#f1f5f9' },
  technical: { duration: 25, maxQuestions: 10, label: 'Technical', color: '#64748b', bgColor: '#f8fafc' },
  hr: { duration: 10, maxQuestions: 10, label: 'HR/Behavioral',  color: '#334155', bgColor: '#f1f5f9' }
};

// Evaluation criteria configuration (matching backend weights)
const EVALUATION_CRITERIA_CONFIG = {
  communication_score: { label: 'Communication', weight: 25, icon: <ChatBubbleOutline sx={{ color: '#6366f1' }} />, description: 'Clarity, articulation, and confidence in expression.', color: '#6366f1', bgColor: '#eef2ff' },
  technical_score: { label: 'Technical', weight: 30, icon: <SettingsOutlined sx={{ color: '#f59e0b' }} />, description: 'Conceptual understanding and problem-solving skills.', color: '#f59e0b', bgColor: '#fffbeb' },
  leadership_score: { label: 'Leadership', weight: 15, icon: <EmojiEventsOutlined sx={{ color: '#eab308' }} />, description: 'Initiative, collaboration, and decision-making.', color: '#eab308', bgColor: '#fefce8' },
  behaviour_score: { label: 'Behaviour', weight: 15, icon: <PersonOutline sx={{ color: '#8b5cf6' }} />, description: 'Professional maturity and ethical judgment.', color: '#8b5cf6', bgColor: '#f5f3ff' },
  confidence_score: { label: 'Confidence', weight: 15, icon: <FavoriteBorder sx={{ color: '#10b981' }} />, description: 'Self-awareness and composure under pressure.', color: '#10b981', bgColor: '#ecfdf5' }
};

// Round display configuration
const ROUND_DISPLAY_CONFIG = {
  communication: { 
    title: 'Communication Assessment', 
    icon: <ChatBubbleOutline sx={{ color: '#6366f1' }} />, 
    color: '#6366f1', 
    bgColor: '#eef2ff',
    questionBgColor: '#f0f4ff'
  },
  technical: { 
    title: 'Technical Assessment', 
    icon: <Code sx={{ color: '#f59e0b' }} />, 
    color: '#f59e0b', 
    bgColor: '#fffbeb',
    questionBgColor: '#fef9e7'
  },
  hr: { 
    title: 'HR/Behavioral Assessment', 
    icon: <Handshake sx={{ color: '#10b981' }} />, 
    color: '#10b981', 
    bgColor: '#ecfdf5',
    questionBgColor: '#e8f8f0'
  }
};

const getBackendBaseUrl = () => {
  return 'https://192.168.48.201:8090';
};

const InterviewResults = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => { fetchInterviewResults(); }, [testId, retryCount]);

  const fetchInterviewResults = async () => {
    setLoading(true);
    setError(null);
    try {
      let evaluationData = location.state?.evaluation;
      if (!evaluationData) {
        const storedData = localStorage.getItem(`interview_results_${testId}`);
        if (storedData) { 
          try { evaluationData = JSON.parse(storedData); } 
          catch (e) { console.warn('Failed to parse localStorage data:', e); } 
        }
      }
      if (!evaluationData) { 
        evaluationData = await interviewOperationsAPI.evaluateInterview(testId); 
      }
      if (!evaluationData) { throw new Error('No interview results found.'); }
      
      console.log('Raw evaluation data:', evaluationData);
      const processedResults = processEvaluationData(evaluationData);
      console.log('Processed results:', processedResults);
      
      setResults(processedResults);
      localStorage.setItem(`interview_results_${testId}`, JSON.stringify(processedResults));
    } catch (err) {
      console.error('Error fetching results:', err);
      setError(err.message || 'Failed to load interview results');
    } finally { setLoading(false); }
  };

  const processEvaluationData = (data) => {
    const evaluation = data.evaluation || data.text || '';
    const scores = data.scores || {};
    const analytics = data.analytics || data.interview_analytics || {};
    
    // Process scores
    const processedScores = {};
    ['communication_score', 'technical_score', 'leadership_score', 'behaviour_score', 'confidence_score', 'weighted_overall'].forEach(key => {
      const value = scores[key];
      if (typeof value === 'number') processedScores[key] = value;
      else if (typeof value === 'string') processedScores[key] = parseFloat(value) || 0;
      else if (typeof value === 'object' && value?.score !== undefined) processedScores[key] = parseFloat(value.score) || 0;
      else processedScores[key] = 0;
    });

    // Parse the evaluation text into round-based feedback
    const parsedRounds = parseEvaluationByRounds(evaluation);
    
    // Extract question counts from parsed data or analytics
    let questionsPerRound = {};
    const rawQPR = analytics.questions_per_round || analytics.questionsPerRound || data.questions_per_round || {};
    
    if (typeof rawQPR === 'object' && rawQPR !== null && Object.keys(rawQPR).length > 0) {
      Object.entries(rawQPR).forEach(([key, value]) => {
        const nKey = key.toLowerCase().replace(/[^a-z]/g, '');
        if (nKey.includes('communication')) questionsPerRound.communication = parseInt(value) || 0;
        else if (nKey.includes('technical')) questionsPerRound.technical = parseInt(value) || 0;
        else if (nKey.includes('hr') || nKey.includes('behavioral')) questionsPerRound.hr = parseInt(value) || 0;
      });
    }
    
    // If no question counts from analytics, extract from parsed rounds
    if (Object.keys(questionsPerRound).length === 0 || Object.values(questionsPerRound).every(v => v === 0)) {
      Object.entries(parsedRounds).forEach(([roundType, roundData]) => {
        if (roundData.questions && roundData.questions.length > 0) {
          questionsPerRound[roundType] = roundData.questions.length;
        }
      });
    }

    console.log('Questions per round:', questionsPerRound);
    console.log('Parsed rounds:', parsedRounds);
    
    return {
      evaluation,
      parsedRounds,
      scores: processedScores,
      analytics: { 
        duration_minutes: analytics.duration_minutes || analytics.durationMinutes || 0, 
        questions_per_round: questionsPerRound, 
        ...analytics 
      },
      test_id: testId, 
      student_name: analytics.student_name || analytics.studentName || 'Student'
    };
  };

  // Parse evaluation text that uses === ROUND FEEDBACK === format
  const parseEvaluationByRounds = (evaluationText) => {
    if (!evaluationText || typeof evaluationText !== 'string') {
      return { communication: { questions: [] }, technical: { questions: [] }, hr: { questions: [] } };
    }

    const rounds = {
      communication: { questions: [], rawContent: '' },
      technical: { questions: [], rawContent: '' },
      hr: { questions: [], rawContent: '' }
    };

    // Split by round headers (=== COMMUNICATION ROUND FEEDBACK ===)
    const roundPatterns = [
      { type: 'communication', regex: /={3,}\s*COMMUNICATION\s*ROUND\s*FEEDBACK\s*={3,}([\s\S]*?)(?=={3,}\s*(?:TECHNICAL|HR|BEHAVIORAL)|$)/i },
      { type: 'technical', regex: /={3,}\s*TECHNICAL\s*ROUND\s*FEEDBACK\s*={3,}([\s\S]*?)(?=={3,}\s*(?:HR|BEHAVIORAL)\s*ROUND|$)/i },
      { type: 'hr', regex: /={3,}\s*(?:HR|BEHAVIORAL|HR\/BEHAVIORAL)\s*ROUND\s*FEEDBACK\s*={3,}([\s\S]*?)(?=={3,}|$)/i }
    ];

    roundPatterns.forEach(({ type, regex }) => {
      const match = evaluationText.match(regex);
      if (match && match[1]) {
        rounds[type].rawContent = match[1].trim();
        rounds[type].questions = parseQuestionsFromRoundText(match[1]);
      }
    });

    // If no rounds found with === format, try alternative parsing
    if (Object.values(rounds).every(r => r.questions.length === 0)) {
      // Try splitting by "COMMUNICATION ROUND FEEDBACK" without ===
      const altPatterns = [
        { type: 'communication', regex: /COMMUNICATION\s*(?:ROUND)?\s*FEEDBACK[:\s]*([\s\S]*?)(?=TECHNICAL\s*(?:ROUND)?\s*FEEDBACK|$)/i },
        { type: 'technical', regex: /TECHNICAL\s*(?:ROUND)?\s*FEEDBACK[:\s]*([\s\S]*?)(?=(?:HR|BEHAVIORAL)\s*(?:ROUND)?\s*FEEDBACK|$)/i },
        { type: 'hr', regex: /(?:HR|BEHAVIORAL|HR\/BEHAVIORAL)\s*(?:ROUND)?\s*FEEDBACK[:\s]*([\s\S]*?)$/i }
      ];

      altPatterns.forEach(({ type, regex }) => {
        const match = evaluationText.match(regex);
        if (match && match[1]) {
          rounds[type].rawContent = match[1].trim();
          rounds[type].questions = parseQuestionsFromRoundText(match[1]);
        }
      });
    }

    return rounds;
  };

  // Parse individual questions from round text
  const parseQuestionsFromRoundText = (roundText) => {
    if (!roundText) return [];
    
    const questions = [];
    
    // Pattern: Q1. AI Question: ... User Answer: ... Feedback: ...
    // Split by Q followed by number and period
    const questionBlocks = roundText.split(/(?=Q\d+\.\s*AI\s*Question:)/i);
    
    questionBlocks.forEach(block => {
      if (!block.trim()) return;
      
      // Extract question number
      const qNumMatch = block.match(/Q(\d+)\./i);
      const questionNum = qNumMatch ? parseInt(qNumMatch[1]) : null;
      
      // Extract AI Question
      const aiQuestionMatch = block.match(/AI\s*Question:\s*([^\n]+)/i);
      const aiQuestion = aiQuestionMatch ? aiQuestionMatch[1].trim() : '';
      
      // Extract User Answer
      const userAnswerMatch = block.match(/User\s*Answer:\s*([^\n]+)/i);
      const userAnswer = userAnswerMatch ? userAnswerMatch[1].trim() : '';
      
      // Extract Feedback - everything after "Feedback:" until next separator or end
      const feedbackMatch = block.match(/Feedback:\s*([\s\S]*?)(?=-{3,}|Q\d+\.|$)/i);
      let feedback = feedbackMatch ? feedbackMatch[1].trim() : '';
      
      // Clean up feedback - remove trailing dashes
      feedback = feedback.replace(/-{3,}\s*$/, '').trim();
      
      if (aiQuestion || feedback) {
        questions.push({
          questionNum,
          question: aiQuestion,
          userAnswer,
          feedback
        });
      }
    });
    
    return questions;
  };

  const handleDownloadPDF = async () => {
    setDownloadingPdf(true);
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');
      
      // Try the API method first
      if (interviewOperationsAPI.downloadResults) {
        try {
          const response = await interviewOperationsAPI.downloadResults(testId);
          if (response instanceof Blob) {
            const url = window.URL.createObjectURL(response);
            const link = document.createElement('a');
            link.href = url;
            link.download = `interview_results_${testId}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
            return;
          }
        } catch (apiError) {
          console.warn('API download failed, trying direct fetch:', apiError);
        }
      }
      
      // Direct fetch as fallback
      const response = await fetch(`${getBackendBaseUrl()}/weekly_interview/download_results/${testId}`, {
        method: 'GET',
        headers: { 
          'Authorization': token ? `Bearer ${token}` : '',
          'Accept': 'application/pdf'
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('PDF download error:', errorText);
        throw new Error(`Download failed: ${response.status} - ${response.statusText}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/pdf')) {
        console.warn('Response is not PDF, content-type:', contentType);
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `interview_results_${testId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('PDF download error:', error);
      alert(`PDF download failed: ${error.message}\n\nPlease check if the backend supports PDF generation.`);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const getTotalQuestions = () => {
    if (!results?.analytics?.questions_per_round) return 0;
    return Object.values(results.analytics.questions_per_round).reduce((sum, c) => sum + (parseInt(c) || 0), 0);
  };

  const getReliabilityIndex = () => results?.scores?.weighted_overall ? Math.round((results.scores.weighted_overall / 10) * 100) : 0;

  const getPerformanceSummary = () => {
    const score = results?.scores?.weighted_overall || 0;
    if (score >= 8) return "A very strong performance overall, characterized by high confidence and effective communication.";
    if (score >= 6) return "A solid performance with good fundamentals. Some areas show room for improvement.";
    if (score >= 4) return "An average performance with notable areas requiring development and practice.";
    return "Performance indicates significant areas for improvement across multiple dimensions.";
  };

  // Render loading state
  if (loading) return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>Loading your interview results...</Typography>
      </Box>
    </Container>
  );

  // Render error state
  if (error) return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
      <Box display="flex" gap={2}>
        <Button variant="contained" onClick={() => setRetryCount(p => p + 1)}>Retry</Button>
        <Button variant="outlined" startIcon={<ArrowBack />} onClick={() => navigate('/student/mock-interviews')}>Back</Button>
      </Box>
    </Container>
  );

  // Render no results state
  if (!results) return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Alert severity="warning">No results found for: {testId}</Alert>
      <Button variant="outlined" startIcon={<ArrowBack />} onClick={() => navigate('/student/mock-interviews')} sx={{ mt: 2 }}>Back</Button>
    </Container>
  );

  const scoreOrder = ['communication_score', 'technical_score', 'leadership_score', 'behaviour_score', 'confidence_score'];
  const roundOrder = ['communication', 'technical', 'hr'];
  const questionsPerRound = results.analytics?.questions_per_round || {};
  const totalQuestions = getTotalQuestions();

  return (
    <Box sx={{ bgcolor: '#f8fafc', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        {/* Header Navigation */}
        <Box 
          onClick={() => navigate('/student/mock-interviews')} 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1, 
            mb: 3, 
            cursor: 'pointer', 
            color: '#6366f1', 
            '&:hover': { color: '#4f46e5' } 
          }}
        >
          <ArrowBack sx={{ fontSize: 18 }} />
          <Typography variant="body2" sx={{ fontWeight: 500, letterSpacing: 0.5 }}>
            RETURN TO ASSESSMENTS
          </Typography>
        </Box>

        {/* Title Section */}
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>
          <Box display="flex" alignItems="center" gap={2}>
            <Box sx={{ 
              width: 48, 
              height: 48, 
              borderRadius: 2, 
              bgcolor: '#eef2ff', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}>
              <Assessment sx={{ color: '#6366f1', fontSize: 28 }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 600, color: '#1e293b' }}>
                Interview Performance
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b' }}>
                Analysis for <span style={{ fontWeight: 500 }}>{results.student_name}</span> • ID: 
                <code style={{ backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: 4, marginLeft: 4 }}>
                  {testId}
                </code>
              </Typography>
            </Box>
          </Box>
          <Button 
            variant="outlined" 
            startIcon={downloadingPdf ? <CircularProgress size={18} /> : <Download />} 
            onClick={handleDownloadPDF} 
            disabled={downloadingPdf}
            sx={{ 
              borderRadius: 2, 
              borderColor: '#e2e8f0', 
              color: '#475569', 
              textTransform: 'none', 
              fontWeight: 500 
            }}
          >
            {downloadingPdf ? 'Downloading...' : 'Download Executive Report'}
          </Button>
        </Box>

        {/* Score Cards Section */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Composite Evaluation Card */}
          <Grid item xs={12} md={4}>
            <Card sx={{ 
              height: '100%', 
              background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', 
              borderRadius: 3, 
              color: 'white' 
            }}>
              <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Typography variant="overline" sx={{ color: '#94a3b8', letterSpacing: 1, mb: 2 }}>
                  COMPOSITE EVALUATION
                </Typography>
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <Typography variant="h2" sx={{ fontWeight: 300 }}>
                    {(results.scores.weighted_overall || 0).toFixed(1)}
                    <Typography component="span" variant="h5" sx={{ color: '#94a3b8', ml: 0.5 }}>
                      / 10
                    </Typography>
                  </Typography>
                </Box>
                <Box sx={{ mt: 'auto' }}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2" sx={{ color: '#94a3b8' }}>Reliability Index</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{getReliabilityIndex()}%</Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={getReliabilityIndex()} 
                    sx={{ 
                      height: 6, 
                      borderRadius: 3, 
                      bgcolor: 'rgba(255,255,255,0.1)', 
                      '& .MuiLinearProgress-bar': { bgcolor: '#22c55e', borderRadius: 3 } 
                    }} 
                  />
                  <Typography variant="caption" sx={{ color: '#94a3b8', mt: 2, display: 'block', fontStyle: 'italic' }}>
                    "{getPerformanceSummary()}"
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Individual Score Cards */}
          <Grid item xs={12} md={8}>
            <Grid container spacing={2}>
              {scoreOrder.map((scoreKey) => {
                const config = EVALUATION_CRITERIA_CONFIG[scoreKey];
                const score = results.scores[scoreKey] || 0;
                return (
                  <Grid item xs={6} sm={4} key={scoreKey}>
                    <Card sx={{ borderRadius: 2, height: '100%' }}>
                      <CardContent sx={{ p: 2.5 }}>
                        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                          {config.icon}
                          <Chip 
                            label={`${config.weight}%`} 
                            size="small" 
                            sx={{ height: 20, fontSize: '0.7rem', bgcolor: '#f1f5f9', color: '#64748b' }} 
                          />
                        </Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#1e293b', mb: 0.5 }}>
                          {config.label}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', mb: 2, minHeight: 32 }}>
                          {config.description}
                        </Typography>
                        <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e293b', mb: 1 }}>
                          {score.toFixed(1)}
                        </Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={(score / 10) * 100} 
                          sx={{ 
                            height: 4, 
                            borderRadius: 2, 
                            bgcolor: '#f1f5f9', 
                            '& .MuiLinearProgress-bar': { bgcolor: config.color, borderRadius: 2 } 
                          }} 
                        />
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
              
              {/* Duration & Questions Card */}
              <Grid item xs={6} sm={4}>
                <Card sx={{ borderRadius: 2, height: '100%' }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box display="flex" gap={3}>
                      <Box>
                        <Box display="flex" alignItems="center" sx={{ gap: 0.5, mb: 0.5 }}>
                          <AccessTime sx={{ fontSize: 16, color: '#64748b' }} />
                          <Typography variant="caption" sx={{ color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            Duration
                          </Typography>
                        </Box>
                        <Typography variant="h5" sx={{ fontWeight: 600, color: '#1e293b' }}>
                          {Math.round(results.analytics.duration_minutes || 45)}m
                        </Typography>
                      </Box>
                      <Box>
                        <Box display="flex" alignItems="center" sx={{ gap: 0.5, mb: 0.5 }}>
                          <HelpOutline sx={{ fontSize: 16, color: '#64748b' }} />
                          <Typography variant="caption" sx={{ color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            Queries
                          </Typography>
                        </Box>
                        <Typography variant="h5" sx={{ fontWeight: 600, color: '#1e293b' }}>
                          {totalQuestions}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Grid>
        </Grid>

        {/* Interview Round Breakdown */}
        <Card sx={{ mb: 4, borderRadius: 2 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b', mb: 0.5 }}>
              Interview Round Breakdown
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748b', mb: 3 }}>
              {totalQuestions} total questions asked across all rounds
            </Typography>
            
            {/* Flow indicator */}
            <Paper sx={{ p: 2, mb: 3, bgcolor: '#f8fafc', borderRadius: 2 }}>
              <Box display="flex" alignItems="center" justifyContent="center" flexWrap="wrap" gap={1}>
                <Chip 
                  icon={<span style={{ marginLeft: 8 }}>👋</span>} 
                  label="Introduction" 
                  size="small" 
                  sx={{ bgcolor: '#f1f5f9', color: '#64748b' }} 
                />
                <Typography sx={{ color: '#cbd5e1' }}>›</Typography>
                {roundOrder.map((round, index) => {
                  const config = ROUND_CONFIG[round];
                  return (
                    <React.Fragment key={round}>
                      <Chip 
                        icon={<span style={{ marginLeft: 8 }}>{config.icon}</span>} 
                        label={`${config.label} (${questionsPerRound[round] || 0}Q)`} 
                        size="small" 
                        sx={{ bgcolor: config.bgColor, color: config.color, fontWeight: 500 }} 
                      />
                      {index < roundOrder.length - 1 && <Typography sx={{ color: '#cbd5e1' }}>›</Typography>}
                    </React.Fragment>
                  );
                })}
                <Typography sx={{ color: '#cbd5e1' }}>›</Typography>
                <Chip 
                  icon={<CheckCircle sx={{ color: '#22c55e', fontSize: 16, ml: 0.5 }} />} 
                  label="Complete" 
                  size="small" 
                  sx={{ bgcolor: '#dcfce7', color: '#22c55e', fontWeight: 500 }} 
                />
              </Box>
            </Paper>

            {/* Round cards */}
            <Grid container spacing={3}>
              {roundOrder.map((round) => {
                const config = ROUND_CONFIG[round];
                const questionCount = questionsPerRound[round] || 0;
                return (
                  <Grid item xs={12} sm={4} key={round}>
                    <Paper sx={{ p: 3, textAlign: 'center', borderRadius: 2 }}>
                      <Typography variant="h3" gutterBottom>{config.icon}</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: config.color, mb: 0.5 }}>
                        {config.label}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', mb: 2 }}>
                        {config.duration} minutes allocated
                      </Typography>
                      <Typography variant="h3" sx={{ fontWeight: 700, color: '#1e293b', mb: 0.5 }}>
                        {questionCount}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#64748b', mb: 2 }}>
                        questions asked
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={Math.min((questionCount / config.maxQuestions) * 100, 100)} 
                        sx={{ 
                          height: 6, 
                          borderRadius: 3, 
                          bgcolor: '#f1f5f9', 
                          '& .MuiLinearProgress-bar': { bgcolor: config.color, borderRadius: 3 } 
                        }} 
                      />
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </CardContent>
        </Card>

        {/* In-Depth Qualitative Analysis - Separate cards for each round */}
        <Box sx={{ mb: 4 }}>
          <Box display="flex" alignItems="center" gap={1} mb={3}>
            <PersonOutline sx={{ fontSize: 18, color: '#64748b' }} />
            <Typography 
              variant="overline" 
              sx={{ 
                color: '#94a3b8', 
                letterSpacing: 2, 
                fontWeight: 700, 
                fontSize: '0.7rem' 
              }}
            >
              IN-DEPTH QUALITATIVE ANALYSIS
            </Typography>
          </Box>

         {/* Render each round as a collapsible accordion */}
          {roundOrder.map((roundType, roundIndex) => {
            const config = ROUND_DISPLAY_CONFIG[roundType];
            const roundConfig = ROUND_CONFIG[roundType];
            const roundData = results.parsedRounds?.[roundType];
            const questions = roundData?.questions || [];
            const questionCount = questionsPerRound[roundType] || questions.length || 0;
            
            // Skip if no questions for this round
            if (questions.length === 0 && !roundData?.rawContent) return null;

            return (
              <Accordion 
                key={roundType}
                defaultExpanded={roundIndex === 0}
                sx={{ 
                  borderRadius: '16px !important',
                  mb: 2,
                  overflow: 'hidden',
                  border: '1px solid #e2e8f0',
                  boxShadow: 'none',
                  '&:before': { display: 'none' },
                  '&.Mui-expanded': {
                    margin: '0 0 16px 0',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                  }
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMore sx={{ color: '#64748b' }} />}
                  sx={{
                    px: 3,
                    py: 1,
                    minHeight: '72px',
                    '& .MuiAccordionSummary-content': {
                      margin: '12px 0'
                    },
                    '&:hover': {
                      bgcolor: '#fafbfc'
                    }
                  }}
                >
                  <Box display="flex" alignItems="center" justifyContent="space-between" width="100%" pr={2}>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box 
                        sx={{ 
                          width: 44, 
                          height: 44, 
                          borderRadius: 2, 
                          bgcolor: config.bgColor, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center' 
                        }}
                      >
                        {config.icon}
                      </Box>
                      <Box>
                        <Typography 
                          variant="subtitle1" 
                          sx={{ 
                            fontWeight: 700, 
                            color: '#0f172a',
                            fontSize: '1rem'
                          }}
                        >
                          {config.title}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                          {questions.length} questions with feedback
                        </Typography>
                      </Box>
                    </Box>
                    <Chip 
                      label={`${questions.length}Q`}
                      size="small" 
                      sx={{ 
                        bgcolor: config.bgColor, 
                        color: config.color, 
                        fontWeight: 700, 
                        fontSize: '0.75rem'
                      }} 
                    />
                  </Box>
                </AccordionSummary>
                
                <AccordionDetails sx={{ p: 0 }}>
                  <Divider />
                  <Box sx={{ p: 3, bgcolor: 'white' }}>
                    {questions.length > 0 ? (
                      questions.map((item, index) => (
                        <Box key={index} sx={{ mb: index < questions.length - 1 ? 4 : 0 }}>
                          {/* Question Box */}
                          {item.question && (
                            <Box 
                              sx={{ 
                                borderLeft: `3px solid ${config.color}`,
                                bgcolor: config.questionBgColor || '#f8fafc',
                                pl: 2,
                                py: 1.5,
                                mb: 2,
                                borderRadius: '0 8px 8px 0'
                              }}
                            >
                              <Typography 
                                sx={{ 
                                  color: '#64748b', 
                                  fontWeight: 600, 
                                  textTransform: 'uppercase', 
                                  letterSpacing: 1,
                                  fontSize: '0.7rem',
                                  mb: 0.5
                                }}
                              >
                                Question {index + 1}
                              </Typography>
                              <Typography 
                                sx={{ 
                                  color: '#1e293b', 
                                  fontWeight: 500,
                                  fontSize: '0.9rem'
                                }}
                              >
                                {item.question}
                              </Typography>
                            </Box>
                          )}
                          
                          {/* User Answer */}
                          {item.userAnswer && !item.userAnswer.includes('[SILENT') && item.userAnswer.toLowerCase() !== 'silence' && (
                            <Box sx={{ mb: 2, pl: 2 }}>
                              <Typography 
                                sx={{ 
                                  color: '#94a3b8', 
                                  fontWeight: 600, 
                                  fontSize: '0.7rem',
                                  textTransform: 'uppercase',
                                  letterSpacing: 0.5,
                                  mb: 0.5
                                }}
                              >
                                Your Response:
                              </Typography>
                              <Typography 
                                sx={{ 
                                  color: '#64748b', 
                                  fontStyle: 'italic',
                                  fontSize: '0.875rem',
                                  lineHeight: 1.6,
                                  pl: 1.5,
                                  borderLeft: '2px solid #e2e8f0'
                                }}
                              >
                                "{item.userAnswer}"
                              </Typography>
                            </Box>
                          )}
                          
                          {/* Feedback */}
                          {item.feedback && (
                            <Box sx={{ pl: 2 }}>
                              <Typography 
                                sx={{ 
                                  color: '#94a3b8', 
                                  fontWeight: 600, 
                                  fontSize: '0.7rem',
                                  textTransform: 'uppercase',
                                  letterSpacing: 0.5,
                                  mb: 0.5
                                }}
                              >
                                Feedback:
                              </Typography>
                              <Typography 
                                sx={{ 
                                  color: '#475569', 
                                  lineHeight: 1.8,
                                  fontSize: '0.9rem'
                                }}
                              >
                                {item.feedback}
                              </Typography>
                            </Box>
                          )}
                          
                          {/* Divider between questions */}
                          {index < questions.length - 1 && (
                            <Divider sx={{ mt: 3, borderColor: '#f1f5f9' }} />
                          )}
                        </Box>
                      ))
                    ) : (
                      // Fallback to raw content
                      <Box>
                        {roundData?.rawContent?.replace(/={3,}/g, '').replace(/-{3,}/g, '').trim().split('\n').map((line, i) => (
                          <Typography 
                            key={i}
                            sx={{ 
                              color: '#475569', 
                              lineHeight: 1.9,
                              fontSize: '0.9rem',
                              mb: 1
                            }}
                          >
                            {line || '\u00A0'}
                          </Typography>
                        )) || (
                          <Typography sx={{ color: '#94a3b8', fontStyle: 'italic' }}>
                            No feedback available for this round.
                          </Typography>
                        )}
                      </Box>
                    )}
                  </Box>
                </AccordionDetails>
              </Accordion>
            );
          })}

          {/* Fallback: Show full evaluation if no rounds were parsed */}
          {(!results.parsedRounds || Object.values(results.parsedRounds).every(r => r.questions.length === 0 && !r.rawContent)) && results.evaluation && (
            <Card 
              sx={{ 
                borderRadius: 6, 
                mb: 4,
                border: '1px solid #f1f5f9',
                transition: 'all 0.3s ease',
                '&:hover': {
                  borderColor: '#e2e8f0',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
                }
              }}
            >
              <CardContent sx={{ p: 0 }}>
                <Box 
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    px: 4,
                    py: 3,
                    borderBottom: '1px solid #f8fafc'
                  }}
                >
                  <Box display="flex" alignItems="center" gap={2}>
                    <Typography sx={{ fontSize: '1.75rem' }}>📋</Typography>
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontWeight: 700, 
                        color: '#0f172a',
                        fontSize: '1.1rem'
                      }}
                    >
                      Detailed Evaluation
                    </Typography>
                  </Box>
                  <Chip 
                    label="COMPREHENSIVE FEEDBACK" 
                    size="small" 
                    sx={{ 
                      bgcolor: '#f8fafc', 
                      color: '#94a3b8', 
                      fontWeight: 700, 
                      fontSize: '0.6rem',
                      letterSpacing: 1.5,
                      borderRadius: 4
                    }} 
                  />
                </Box>
                <Box sx={{ p: 4, bgcolor: 'white' }}>
                  {results.evaluation.split('\n').map((line, i) => (
                    <Typography 
                      key={i}
                      sx={{ 
                        color: '#475569', 
                        lineHeight: 1.9, 
                        fontSize: '0.95rem',
                        mb: 2,
                        '&:last-child': { mb: 0 }
                      }}
                    >
                      {line || '\u00A0'}
                    </Typography>
                  ))}
                </Box>
              </CardContent>
            </Card>
          )}
        </Box>

        {/* Footer Buttons */}
        <Box display="flex" justifyContent="center" gap={2} mt={4} mb={2}>
          <Button 
            variant="outlined" 
            onClick={() => navigate('/student/dashboard')} 
            sx={{ 
              borderRadius: 2, 
              px: 4, 
              py: 1.5, 
              borderColor: '#e2e8f0', 
              color: '#475569', 
              textTransform: 'none', 
              fontWeight: 500 
            }}
          >
            Return to Dashboard
          </Button>
          <Button 
            variant="contained" 
            onClick={() => navigate('/student/mock-interviews')} 
            sx={{ 
              borderRadius: 2, 
              px: 4, 
              py: 1.5, 
              bgcolor: '#1e293b', 
              textTransform: 'none', 
              fontWeight: 500, 
              '&:hover': { bgcolor: '#334155' } 
            }}
          >
            Initiate New Assessment
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default InterviewResults;