// src/components/student/MockTest/StudentMockTestsList.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Container,
  Paper
} from '@mui/material';
import {
  Quiz as QuizIcon,
  Timer as TimerIcon,
  TrendingUp as TrendingUpIcon,
  School as SchoolIcon,
  PlayArrow as PlayArrowIcon,
  AutoAwesome as AutoAwesomeIcon
} from '@mui/icons-material';

const StudentMockTestsList = () => {
  const navigate = useNavigate();

  const handleStartMockTest = () => {
    navigate('/student/mock-tests/start');
  };

  // 🔒 DATA KEPT EXACTLY SAME
  const mockTestStats = [
    {
      icon: <QuizIcon color="primary" />,
      title: 'Total Tests',
      value: '25+',
      description: 'Available mock tests'
    },
    {
      icon: <TimerIcon color="success" />,
      title: 'Average Duration',
      value: '30 min',
      description: 'Per test session'
    },
    {
      icon: <TrendingUpIcon color="secondary" />,
      title: 'Success Rate',
      value: '78%',
      description: 'Student average'
    },
    {
      icon: <SchoolIcon color="warning" />,
      title: 'Skill Level',
      value: 'All Levels',
      description: 'Beginner to Expert'
    }
  ];

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f8fafc', py: 3,overflow:'hidden' }}>
      <Container maxWidth="lg">

        {/* HERO SECTION */}
        <Paper
          elevation={0}
          sx={{
            textAlign: 'center',
            p: 6,
            mb: 6,
            borderRadius: 4,
            backgroundColor: '#ffffff'
          }}
        >
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: 3,
              mx: 'auto',
              mb: 3,
              backgroundColor: '#e0e7ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <AutoAwesomeIcon sx={{ fontSize: 36, color: '#4f46e5' }} />
          </Box>

          <Typography variant="h4" fontWeight={700} gutterBottom>
            Mock Test
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ maxWidth: 600, mx: 'auto' }}
          >
            Test your knowledge with AI-generated questions tailored to your skill
            level and expertise. Push your boundaries and track your growth with
            real-time analytics.
          </Typography>

          <Box
            sx={{
              display: 'inline-block',
              mt: 2,
              px: 2,
              py: 0.5,
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 600,
              backgroundColor: '#eef2ff',
              color: '#4338ca'
            }}
          >
            NEW FEATURE AVAILABLE
          </Box>
        </Paper>

        {/* STATS */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', md: 'repeat(4,1fr)' },
            gap: 3,
            mb: 6
          }}
        >
          {mockTestStats.map((stat, index) => (
            <Card key={index} elevation={0} sx={{ borderRadius: 3 }}>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <Box sx={{ mb: 1 }}>{stat.icon}</Box>

                <Typography variant="h5" fontWeight={700}>
                  {stat.value}
                </Typography>

                <Typography variant="subtitle1" fontWeight={600}>
                  {stat.title}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  {stat.description}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* CTA */}
        <Box textAlign="center">
          <Button
            variant="contained"
            size="large"
            startIcon={<PlayArrowIcon />}
            onClick={handleStartMockTest}
            sx={{
              px: 6,
              py: 1.6,
              fontSize: '1rem',
              fontWeight: 600,
              borderRadius: 3,
              backgroundColor: '#2563eb',
              '&:hover': {
                backgroundColor: '#1d4ed8'
              }
            }}
          >
            Start Mock Test
          </Button>
        </Box>

      </Container>
    </Box>
  );
};

export default StudentMockTestsList;
