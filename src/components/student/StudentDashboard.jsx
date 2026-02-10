import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  Chip,
  Avatar,
  Button,
  Divider,
  Badge,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  VideoLibrary,
  Schedule,
  CheckCircle,
  Notifications,
  Download,
  PlayArrow,
  Star,
  AccessTime,
  School,
  Assignment as TaskIcon,
  ArrowForward,
  CalendarToday,
  DescriptionOutlined,
  PlayCircleOutline,
  EmojiEvents,
  TimerOutlined,
  TrendingUp,
  PersonOutline
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { Grid } from '@mui/material';

/* ——— Inject keyframes once ——— */
const _kf = document.getElementById('dash-kf-v2') || (() => {
  const s = document.createElement('style');
  s.id = 'dash-kf-v2';
  s.textContent = `
    @keyframes fadeUp {
      0%   { opacity: 0; transform: translateY(16px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes barGrow {
      0%   { width: 0%; }
      100% { width: var(--bar-w); }
    }
    @keyframes pulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(14,165,233,0.18); }
      50%      { box-shadow: 0 0 0 8px rgba(14,165,233,0); }
    }
    @keyframes gradientShift {
      0%   { background-position: 0% 50%; }
      50%  { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }
  `;
  document.head.appendChild(s);
  return s;
})();

/* ——— Design tokens ——— */
const colors = {
  navyDark: '#172554',
  navy: '#1e3a8a',
  skyBlue: '#0ea5e9',
  skyDarkBlue: '#0284c7',
  pastelBlue: '#bfdbfe',
  teal: '#0d9488',
  mint: '#5eead4',
  heading: '#0f172a',
  label: '#475569',
  subtitle: '#64748b',
  muted: '#94a3b8',
  white: '#ffffff',
  cardBg: 'rgba(255,255,255,0.70)',
  cardBorder: 'rgba(255,255,255,0.40)',
  inputBg: 'rgba(255,255,255,0.50)',
};

const font = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

/* ——— Glass card base ——— */
const glassCard = {
  borderRadius: '16px',
  background: colors.cardBg,
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  border: `1px solid ${colors.cardBorder}`,
  boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
  overflow: 'hidden',
  transition: 'box-shadow 0.25s ease, transform 0.25s ease',
  '&:hover': {
    boxShadow: '0 8px 32px rgba(0,0,0,0.10)',
    transform: 'translateY(-2px)',
  },
};

/* ——— Section header ——— */
const SectionHeader = ({ icon, title, subtitle, action, iconBg }) => (
  <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
    <Box display="flex" alignItems="center" gap={1.2} sx={{ minWidth: 0, flex: 1 }}>
      <Box
        sx={{
          width: 36,
          height: 36,
          minWidth: 36,
          borderRadius: '10px',
          background: iconBg || `linear-gradient(135deg, ${colors.navy} 0%, ${colors.skyBlue} 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {React.cloneElement(icon, { sx: { color: '#fff', fontSize: 18 } })}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          noWrap
          sx={{
            fontSize: '0.92rem',
            fontWeight: 700,
            color: colors.heading,
            letterSpacing: '-0.01em',
            fontFamily: font,
            lineHeight: 1.3,
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            noWrap
            sx={{ fontSize: '0.7rem', color: colors.muted, fontFamily: font, lineHeight: 1.2, mt: 0.15 }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
    {action && (
      <Button
        size="small"
        onClick={action.onClick}
        endIcon={<ArrowForward sx={{ fontSize: '13px !important' }} />}
        sx={{
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.76rem',
          color: colors.skyBlue,
          borderRadius: '8px',
          px: 1.5,
          flexShrink: 0,
          whiteSpace: 'nowrap',
          ml: 1,
          '&:hover': { bgcolor: 'rgba(14,165,233,0.06)' },
        }}
      >
        {action.label}
      </Button>
    )}
  </Box>
);

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ────── Mock data (untouched) ────── */
  useEffect(() => {
    const mockData = {
      student: {
        name: 'Alice Johnson',
        email: 'alice.johnson@email.com',
        course: 'Full Stack Development',
        enrollmentDate: '2024-01-01',
        avatar: '/avatars/alice.jpg',
        progress: 68,
        level: 'Intermediate',
        totalHours: 156
      },
      stats: {
        tasksCompleted: 12,
        totalTasks: 18,
        documentsViewed: 24,
        recordingsWatched: 15,
        averageGrade: 85
      },
      recentTasks: [
        { id: 1, title: 'Build React To-Do App', course: 'Full Stack Development', dueDate: '2024-01-25', status: 'submitted', grade: 88, priority: 'high' },
        { id: 2, title: 'JavaScript ES6 Features Quiz', course: 'Full Stack Development', dueDate: '2024-01-20', status: 'graded', grade: 92, priority: 'medium' },
        { id: 3, title: 'CSS Grid Layout Assignment', course: 'Full Stack Development', dueDate: '2024-01-30', status: 'pending', grade: null, priority: 'high' }
      ],
      recentDocuments: [
        { id: 1, title: 'React Hooks Guide', type: 'PDF', uploadedAt: '2024-01-15', size: '2.4 MB', views: 156 },
        { id: 2, title: 'JavaScript Best Practices', type: 'PDF', uploadedAt: '2024-01-12', size: '1.8 MB', views: 203 },
        { id: 3, title: 'API Design Principles', type: 'DOC', uploadedAt: '2024-01-10', size: '856 KB', views: 98 }
      ],
      recentRecordings: [
        { id: 1, title: 'React Fundamentals - Session 1', duration: '2:30:45', uploadedAt: '2024-01-15', watched: true, progress: 100 },
        { id: 2, title: 'JavaScript Advanced Concepts', duration: '1:45:30', uploadedAt: '2024-01-12', watched: false, progress: 0 },
        { id: 3, title: 'API Integration Workshop', duration: '3:15:20', uploadedAt: '2024-01-10', watched: true, progress: 65 }
      ],
      announcements: [
        { id: 1, title: 'New Assignment: Database Design', message: 'A new assignment has been posted for Backend Development course.', date: '2024-01-22', type: 'assignment', read: false },
        { id: 2, title: 'Mock Interview Scheduled', message: 'Your mock interview is scheduled for January 25th at 2:00 PM.', date: '2024-01-20', type: 'interview', read: true }
      ],
      upcomingEvents: [
        { id: 1, title: 'React Advanced Patterns', type: 'Live Session', date: '2024-01-25', time: '10:00 AM', instructor: 'John Trainer' },
        { id: 2, title: 'Project Review Meeting', type: 'Meeting', date: '2024-01-26', time: '2:00 PM', instructor: 'Sarah Mentor' }
      ]
    };
    setTimeout(() => { setDashboardData(mockData); setLoading(false); }, 1000);
  }, []);

  /* ────── Status / Priority / Grade helpers (untouched logic) ────── */
  const getTaskStatusColor = (status) => {
    switch (status) {
      case 'completed': case 'graded': return 'success';
      case 'submitted': return 'info';
      case 'pending': return 'warning';
      case 'overdue': return 'error';
      default: return 'default';
    }
  };
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };
  const getGradeColor = (grade) => {
    if (grade >= 90) return 'success';
    if (grade >= 80) return 'info';
    if (grade >= 70) return 'warning';
    return 'error';
  };

  /* ────── Navigation handlers (untouched) ────── */
  const handleViewTask = (taskId) => navigate(`/student/tasks/view/${taskId}`);
  const handleViewDocument = (docId) => navigate(`/student/documents/view/${docId}`);
  const handleViewRecording = (recordingId) => navigate(`/student/recordings/view/${recordingId}`);

  /* ────── Loading state ────── */
  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
        flexDirection="column"
        gap={2}
      >
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '14px',
            background: `linear-gradient(135deg, ${colors.navy} 0%, ${colors.skyBlue} 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'pulse 1.5s ease-in-out infinite',
          }}
        >
          <School sx={{ color: '#fff', fontSize: 24 }} />
        </Box>
        <Typography sx={{ fontSize: '0.88rem', color: colors.subtitle, fontFamily: font }}>
          Loading dashboard…
        </Typography>
      </Box>
    );
  }

  const { student, stats, recentTasks, recentDocuments, recentRecordings, announcements, upcomingEvents } = dashboardData;

  /* ——— Stat card data ——— */
  const statCards = [
    {
      icon: <CheckCircle />,
      value: `${stats.tasksCompleted}/${stats.totalTasks}`,
      label: 'Tasks Done',
      change: '+3 this week',
      gradient: `linear-gradient(135deg, ${colors.teal} 0%, ${colors.mint} 100%)`,
    },
    {
      icon: <EmojiEvents />,
      value: `${stats.averageGrade}%`,
      label: 'Avg Grade',
      change: '+2.5% from last month',
      gradient: `linear-gradient(135deg, ${colors.navy} 0%, ${colors.skyBlue} 100%)`,
    },
    {
      icon: <PlayCircleOutline />,
      value: `${stats.recordingsWatched}`,
      label: 'Videos Watched',
      change: null,
      gradient: `linear-gradient(135deg, ${colors.skyBlue} 0%, ${colors.mint} 100%)`,
    },
    {
      icon: <TimerOutlined />,
      value: `${student.totalHours}h`,
      label: 'Study Hours',
      change: '+12h this week',
      gradient: `linear-gradient(135deg, ${colors.navyDark} 0%, ${colors.navy} 100%)`,
    },
  ];

  return (
    <Box
      sx={{
        fontFamily: font,
        width: '100%',
        maxWidth: '100%',
        overflowX: 'hidden',
        minHeight: '100vh',
        /* Subtle background pattern to match login page feel */
        background: `
          radial-gradient(ellipse at 10% 20%, rgba(14,165,233,0.04) 0%, transparent 50%),
          radial-gradient(ellipse at 90% 80%, rgba(13,148,136,0.04) 0%, transparent 50%),
          #f0f5fa
        `,
        px: { xs: 1.5, sm: 2, md: 3 },
        py: { xs: 2, sm: 2.5 },
      }}
    >
      {/* ═══════════ WELCOME HERO BANNER ═══════════ */}
      <Box
        sx={{
          mb: { xs: 2.5, sm: 3 },
          p: { xs: 2.5, sm: 3.5 },
          borderRadius: '20px',
          background: `linear-gradient(135deg, ${colors.navy} 0%, ${colors.skyBlue} 55%, ${colors.teal} 100%)`,
          backgroundSize: '200% 200%',
          animation: 'fadeUp 0.5s ease-out both, gradientShift 8s ease infinite',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative elements */}
        <Box sx={{ position: 'absolute', top: -60, right: -30, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', display: { xs: 'none', sm: 'block' } }} />
        <Box sx={{ position: 'absolute', bottom: -40, right: 100, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: { xs: 'none', sm: 'block' } }} />
        <Box sx={{ position: 'absolute', top: 20, left: '40%', width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.02)', display: { xs: 'none', md: 'block' } }} />

        <Box display="flex" alignItems="center" justifyContent="space-between" position="relative" zIndex={1} gap={2}>
          {/* Left: Avatar + Info */}
          <Box display="flex" alignItems="center" gap={{ xs: 2, sm: 3 }} sx={{ minWidth: 0, flex: 1 }}>
            <Avatar
              src={student.avatar}
              sx={{
                width: { xs: 48, sm: 58 },
                height: { xs: 48, sm: 58 },
                fontSize: { xs: '1rem', sm: '1.2rem' },
                fontWeight: 700,
                background: `linear-gradient(135deg, ${colors.mint} 0%, ${colors.pastelBlue} 100%)`,
                color: colors.heading,
                border: '3px solid rgba(255,255,255,0.25)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                flexShrink: 0,
              }}
            >
              {student.name.charAt(0)}
            </Avatar>

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                noWrap
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: '1.1rem', sm: '1.4rem', md: '1.6rem' },
                  color: '#fff',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.2,
                  fontFamily: font,
                }}
              >
                Welcome back, {student.name.split(' ')[0]}!
              </Typography>
              <Box display="flex" alignItems="center" gap={1} mt={0.6} flexWrap="wrap">
                <Box display="flex" alignItems="center" gap={0.5}>
                  <School sx={{ fontSize: 14, color: 'rgba(255,255,255,0.6)' }} />
                  <Typography
                    noWrap
                    sx={{
                      fontSize: { xs: '0.75rem', sm: '0.82rem' },
                      color: 'rgba(255,255,255,0.7)',
                      fontWeight: 500,
                      fontFamily: font,
                    }}
                  >
                    {student.course}
                  </Typography>
                </Box>
                <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.3)', display: { xs: 'none', sm: 'block' } }} />
                <Box
                  sx={{
                    px: 1,
                    py: 0.2,
                    borderRadius: '50px',
                    bgcolor: 'rgba(255,255,255,0.10)',
                    border: '1px solid rgba(255,255,255,0.20)',
                  }}
                >
                  <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, color: colors.mint, letterSpacing: '0.07em', textTransform: 'uppercase', fontFamily: font }}>
                    {student.level}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>

          {/* Right: Notification bell */}
          <Tooltip title="Notifications">
            <IconButton
              sx={{
                color: 'rgba(255,255,255,0.75)',
                width: 42,
                height: 42,
                borderRadius: '12px',
                bgcolor: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                flexShrink: 0,
                transition: 'all 0.2s',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.15)', color: '#fff' },
              }}
            >
              <Badge
                badgeContent={announcements.filter(a => !a.read).length}
                sx={{
                  '& .MuiBadge-badge': {
                    bgcolor: '#ef4444',
                    color: '#fff',
                    fontSize: '0.6rem',
                    minWidth: 18,
                    height: 18,
                    fontWeight: 700,
                  },
                }}
              >
                <Notifications sx={{ fontSize: 22 }} />
              </Badge>
            </IconButton>
          </Tooltip>
        </Box>

        {/* Progress bar */}
        <Box mt={2.5} position="relative" zIndex={1}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.8}>
            <Typography sx={{ fontSize: '0.68rem', fontWeight: 600, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: font }}>
              Course Progress
            </Typography>
            <Typography sx={{ fontSize: '0.92rem', fontWeight: 800, color: colors.mint, fontFamily: font }}>
              {student.progress}%
            </Typography>
          </Box>
          <Box sx={{ height: 7, borderRadius: 10, bgcolor: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
            <Box
              sx={{
                height: '100%',
                '--bar-w': `${student.progress}%`,
                width: `${student.progress}%`,
                borderRadius: 10,
                background: `linear-gradient(90deg, ${colors.mint} 0%, ${colors.pastelBlue} 100%)`,
                animation: 'barGrow 1.2s cubic-bezier(0.4, 0, 0.2, 1) both',
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* ═══════════ STAT CARDS ROW ═══════════ */}
      <Box sx={{ mb: { xs: 2.5, sm: 3 } }}>
        <Grid container spacing={{ xs: 1.5, sm: 2 }}>
          {statCards.map((stat, idx) => (
            <Grid item xs={6} sm={3} key={stat.label}>
              <Box sx={{ animation: 'fadeUp 0.5s ease-out both', animationDelay: `${0.1 + idx * 0.08}s` }}>
                <Card sx={{ ...glassCard, height: '100%' }}>
                  <Box sx={{ height: '3px', background: stat.gradient }} />
                  <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
                    <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap={1}>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography sx={{ fontSize: '0.62rem', fontWeight: 600, color: colors.muted, letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: font, mb: 0.5 }}>
                          {stat.label}
                        </Typography>
                        <Typography
                          noWrap
                          sx={{
                            fontSize: { xs: '1.3rem', sm: '1.55rem', md: '1.75rem' },
                            fontWeight: 800,
                            color: colors.heading,
                            letterSpacing: '-0.03em',
                            lineHeight: 1,
                            fontFamily: font,
                          }}
                        >
                          {stat.value}
                        </Typography>
                        {stat.change && (
                          <Typography sx={{ fontSize: '0.66rem', fontWeight: 600, color: colors.teal, mt: 0.8, fontFamily: font }}>
                            {stat.change}
                          </Typography>
                        )}
                      </Box>
                      <Box
                        sx={{
                          width: { xs: 36, sm: 40 },
                          height: { xs: 36, sm: 40 },
                          minWidth: { xs: 36, sm: 40 },
                          borderRadius: '12px',
                          background: stat.gradient,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 4px 14px rgba(0,0,0,0.08)',
                          flexShrink: 0,
                        }}
                      >
                        {React.cloneElement(stat.icon, { sx: { color: '#fff', fontSize: { xs: 18, sm: 20 } } })}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* ═══════════ MAIN CONTENT GRID ═══════════ */}
      <Grid container spacing={{ xs: 2, sm: 2.5 }}>

        {/* ──────────── LEFT COLUMN ──────────── */}
        <Grid item xs={12} md={7} lg={8}>

          {/* ── Recent Tasks ── */}
          <Card sx={{ ...glassCard, mb: { xs: 2, sm: 2.5 }, animation: 'fadeUp 0.5s ease-out both', animationDelay: '0.3s' }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
              <SectionHeader
                icon={<TaskIcon />}
                iconBg={`linear-gradient(135deg, ${colors.navy} 0%, ${colors.skyBlue} 100%)`}
                title="Recent Tasks"
                subtitle={`${stats.totalTasks - stats.tasksCompleted} pending`}
                action={{ label: 'View All', onClick: () => navigate('/student/tasks') }}
              />

              <List disablePadding>
                {recentTasks.map((task, index) => (
                  <React.Fragment key={task.id}>
                    <ListItem
                      onClick={() => handleViewTask(task.id)}
                      disableGutters
                      sx={{
                        px: { xs: 1.2, sm: 1.5 },
                        py: { xs: 1.3, sm: 1.6 },
                        borderRadius: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.2,
                        '&:hover': { bgcolor: 'rgba(14,165,233,0.04)' },
                      }}
                    >
                      {/* Task icon */}
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          minWidth: 36,
                          borderRadius: '10px',
                          bgcolor: task.status === 'graded' ? 'rgba(13,148,136,0.08)' : task.status === 'submitted' ? 'rgba(14,165,233,0.07)' : 'rgba(234,179,8,0.08)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <TaskIcon sx={{ fontSize: 18, color: task.status === 'graded' ? colors.teal : task.status === 'submitted' ? colors.skyBlue : '#eab308' }} />
                      </Box>

                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                          noWrap
                          sx={{
                            fontSize: { xs: '0.84rem', sm: '0.88rem' },
                            fontWeight: 600,
                            color: colors.heading,
                            mb: 0.5,
                            fontFamily: font,
                          }}
                        >
                          {task.title}
                        </Typography>
                        <Box display="flex" alignItems="center" gap={0.8} flexWrap="wrap">
                          <Chip
                            label={task.status.toUpperCase()}
                            color={getTaskStatusColor(task.status)}
                            size="small"
                            sx={{ height: 22, fontSize: '0.56rem', fontWeight: 700, letterSpacing: '0.04em', borderRadius: '6px' }}
                          />
                          <Chip
                            label={task.priority.toUpperCase()}
                            color={getPriorityColor(task.priority)}
                            size="small"
                            variant="outlined"
                            sx={{ height: 22, fontSize: '0.56rem', fontWeight: 700, letterSpacing: '0.04em', borderRadius: '6px' }}
                          />
                          <Typography sx={{ fontSize: '0.68rem', color: colors.muted, fontFamily: font, whiteSpace: 'nowrap' }}>
                            Due: {new Date(task.dueDate).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </Box>

                      {task.grade && (
                        <Chip
                          label={`${task.grade}%`}
                          color={getGradeColor(task.grade)}
                          size="small"
                          icon={<Star sx={{ fontSize: '13px !important' }} />}
                          sx={{ height: 26, fontWeight: 700, fontSize: '0.73rem', borderRadius: '8px', flexShrink: 0, ml: 0.5 }}
                        />
                      )}
                    </ListItem>
                    {index < recentTasks.length - 1 && (
                      <Divider sx={{ borderColor: 'rgba(14,165,233,0.06)', mx: 1 }} />
                    )}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>

          {/* ── Session Recordings ── */}
          <Card sx={{ ...glassCard, animation: 'fadeUp 0.5s ease-out both', animationDelay: '0.4s' }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
              <SectionHeader
                icon={<VideoLibrary />}
                iconBg={`linear-gradient(135deg, ${colors.skyBlue} 0%, ${colors.mint} 100%)`}
                title="Session Recordings"
                subtitle={`${recentRecordings.filter(r => !r.watched).length} unwatched`}
                action={{ label: 'View All', onClick: () => navigate('/student/recordings') }}
              />

              <List disablePadding>
                {recentRecordings.map((recording, index) => (
                  <React.Fragment key={recording.id}>
                    <ListItem
                      disableGutters
                      onClick={() => handleViewRecording(recording.id)}
                      sx={{
                        px: { xs: 1.2, sm: 1.5 },
                        py: { xs: 1.3, sm: 1.5 },
                        borderRadius: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: { xs: 1.2, sm: 1.5 },
                        '&:hover': { bgcolor: 'rgba(14,165,233,0.04)' },
                      }}
                    >
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          minWidth: 38,
                          borderRadius: '10px',
                          bgcolor: recording.watched && recording.progress === 100 ? 'rgba(13,148,136,0.08)' : 'rgba(14,165,233,0.07)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {recording.watched && recording.progress === 100 ? (
                          <CheckCircle sx={{ fontSize: 20, color: colors.teal }} />
                        ) : (
                          <PlayArrow sx={{ fontSize: 20, color: colors.skyBlue }} />
                        )}
                      </Box>

                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                          noWrap
                          sx={{ fontSize: { xs: '0.84rem', sm: '0.88rem' }, fontWeight: 600, color: colors.heading, mb: 0.4, fontFamily: font }}
                        >
                          {recording.title}
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                          <Box display="flex" alignItems="center" gap={0.4}>
                            <AccessTime sx={{ fontSize: 13, color: colors.muted }} />
                            <Typography sx={{ fontSize: '0.68rem', color: colors.muted, fontFamily: font }}>
                              {recording.duration}
                            </Typography>
                          </Box>
                          {recording.watched ? (
                            <Chip
                              label={`${recording.progress}%`}
                              size="small"
                              sx={{
                                height: 22,
                                fontSize: '0.58rem',
                                fontWeight: 700,
                                borderRadius: '6px',
                                bgcolor: recording.progress === 100 ? 'rgba(13,148,136,0.08)' : 'rgba(14,165,233,0.07)',
                                color: recording.progress === 100 ? colors.teal : colors.skyBlue,
                              }}
                            />
                          ) : (
                            <Chip
                              label="New"
                              size="small"
                              variant="outlined"
                              sx={{ height: 22, fontSize: '0.58rem', fontWeight: 700, borderRadius: '6px', borderColor: 'rgba(14,165,233,0.3)', color: colors.skyBlue }}
                            />
                          )}
                        </Box>
                        {/* Progress bar for partially watched */}
                        {recording.watched && recording.progress > 0 && recording.progress < 100 && (
                          <Box sx={{ mt: 0.8, height: 3, borderRadius: 2, bgcolor: 'rgba(14,165,233,0.08)', overflow: 'hidden' }}>
                            <Box sx={{ height: '100%', width: `${recording.progress}%`, borderRadius: 2, bgcolor: colors.skyBlue, transition: 'width 0.6s ease' }} />
                          </Box>
                        )}
                      </Box>
                    </ListItem>
                    {index < recentRecordings.length - 1 && (
                      <Divider sx={{ borderColor: 'rgba(14,165,233,0.06)', mx: 1 }} />
                    )}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* ──────────── RIGHT COLUMN ──────────── */}
        <Grid item xs={12} md={5} lg={4}>

          {/* ── Announcements ── */}
          <Card sx={{ ...glassCard, mb: { xs: 2, sm: 2.5 }, animation: 'fadeUp 0.5s ease-out both', animationDelay: '0.35s' }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
              <SectionHeader
                icon={<Notifications />}
                iconBg={`linear-gradient(135deg, ${colors.navyDark} 0%, ${colors.navy} 100%)`}
                title="Announcements"
              />

              {announcements.length === 0 ? (
                <Box sx={{ py: 4, textAlign: 'center' }}>
                  <Typography sx={{ fontSize: '0.82rem', color: colors.muted, fontFamily: font }}>No new announcements</Typography>
                </Box>
              ) : (
                <Box display="flex" flexDirection="column" gap={0}>
                  {announcements.map((a, i) => (
                    <React.Fragment key={a.id}>
                      <Box sx={{ py: 1.4 }}>
                        <Box display="flex" alignItems="flex-start" gap={1} mb={0.3}>
                          <Typography
                            sx={{
                              fontSize: '0.85rem',
                              fontWeight: a.read ? 500 : 700,
                              color: colors.heading,
                              flex: 1,
                              lineHeight: 1.4,
                              fontFamily: font,
                            }}
                          >
                            {a.title}
                          </Typography>
                          {!a.read && (
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                flexShrink: 0,
                                mt: 0.6,
                                background: `linear-gradient(135deg, ${colors.skyBlue}, ${colors.mint})`,
                                boxShadow: '0 0 8px rgba(14,165,233,0.4)',
                              }}
                            />
                          )}
                        </Box>
                        <Typography sx={{ fontSize: '0.76rem', color: colors.subtitle, lineHeight: 1.55, mb: 0.4, fontFamily: font }}>
                          {a.message}
                        </Typography>
                        <Typography sx={{ fontSize: '0.68rem', color: colors.muted, fontFamily: font }}>
                          {new Date(a.date).toLocaleDateString()}
                        </Typography>
                      </Box>
                      {i < announcements.length - 1 && (
                        <Divider sx={{ borderColor: 'rgba(14,165,233,0.06)' }} />
                      )}
                    </React.Fragment>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>

          {/* ── Upcoming Events ── */}
          <Card sx={{ ...glassCard, mb: { xs: 2, sm: 2.5 }, animation: 'fadeUp 0.5s ease-out both', animationDelay: '0.45s' }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
              <SectionHeader
                icon={<CalendarToday />}
                iconBg={`linear-gradient(135deg, ${colors.teal} 0%, ${colors.mint} 100%)`}
                title="Upcoming Events"
              />

              {upcomingEvents.length === 0 ? (
                <Box sx={{ py: 4, textAlign: 'center' }}>
                  <Typography sx={{ fontSize: '0.82rem', color: colors.muted, fontFamily: font }}>No upcoming events</Typography>
                </Box>
              ) : (
                <Box display="flex" flexDirection="column" gap={1.2}>
                  {upcomingEvents.map((event) => (
                    <Box
                      key={event.id}
                      sx={{
                        p: { xs: 1.5, sm: 2 },
                        borderRadius: '14px',
                        border: '1px solid rgba(14,165,233,0.08)',
                        bgcolor: 'rgba(14,165,233,0.02)',
                        transition: 'all 0.2s ease',
                        '&:hover': { bgcolor: 'rgba(14,165,233,0.05)', borderColor: 'rgba(14,165,233,0.18)' },
                      }}
                    >
                      <Typography noWrap sx={{ fontSize: '0.86rem', fontWeight: 650, color: colors.heading, mb: 0.6, fontFamily: font }}>
                        {event.title}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={0.8} flexWrap="wrap">
                        <Chip
                          label={event.type.toUpperCase()}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.55rem',
                            fontWeight: 700,
                            borderRadius: '5px',
                            bgcolor: 'rgba(14,165,233,0.08)',
                            color: colors.skyBlue,
                            letterSpacing: '0.04em',
                          }}
                        />
                        <Box display="flex" alignItems="center" gap={0.3}>
                          <PersonOutline sx={{ fontSize: 13, color: colors.muted }} />
                          <Typography sx={{ fontSize: '0.7rem', color: colors.subtitle, fontFamily: font }}>
                            {event.instructor}
                          </Typography>
                        </Box>
                      </Box>
                      <Box display="flex" alignItems="center" gap={0.5} mt={0.8}>
                        <Schedule sx={{ fontSize: 13, color: colors.muted }} />
                        <Typography sx={{ fontSize: '0.68rem', color: colors.muted, fontFamily: font }}>
                          {new Date(event.date).toLocaleDateString()} at {event.time}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>

          {/* ── Recent Documents ── */}
          <Card sx={{ ...glassCard, animation: 'fadeUp 0.5s ease-out both', animationDelay: '0.55s' }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
              <SectionHeader
                icon={<DescriptionOutlined />}
                iconBg={`linear-gradient(135deg, ${colors.skyBlue} 0%, ${colors.skyDarkBlue} 100%)`}
                title="Documents"
                action={{ label: 'View All', onClick: () => navigate('/student/documents') }}
              />

              <Box display="flex" flexDirection="column" gap={0}>
                {recentDocuments.map((doc, i) => (
                  <React.Fragment key={doc.id}>
                    <Box
                      onClick={() => handleViewDocument(doc.id)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.2,
                        px: { xs: 1, sm: 1.2 },
                        py: 1.3,
                        borderRadius: '10px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        '&:hover': { bgcolor: 'rgba(14,165,233,0.04)' },
                      }}
                    >
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          minWidth: 36,
                          borderRadius: '9px',
                          bgcolor: 'rgba(14,165,233,0.07)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Typography sx={{ fontSize: '0.55rem', fontWeight: 800, color: colors.skyBlue, letterSpacing: '0.04em', fontFamily: font }}>
                          {doc.type}
                        </Typography>
                      </Box>

                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography noWrap sx={{ fontSize: '0.83rem', fontWeight: 600, color: colors.heading, lineHeight: 1.3, fontFamily: font }}>
                          {doc.title}
                        </Typography>
                        <Typography sx={{ fontSize: '0.66rem', color: colors.muted, mt: 0.2, fontFamily: font }}>
                          {doc.size} · {doc.views} views
                        </Typography>
                      </Box>

                      <IconButton
                        size="small"
                        onClick={(e) => { e.stopPropagation(); }}
                        sx={{
                          color: colors.muted,
                          width: 32,
                          height: 32,
                          flexShrink: 0,
                          borderRadius: '8px',
                          '&:hover': { color: colors.skyBlue, bgcolor: 'rgba(14,165,233,0.06)' },
                        }}
                      >
                        <Download sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Box>
                    {i < recentDocuments.length - 1 && (
                      <Divider sx={{ borderColor: 'rgba(14,165,233,0.06)' }} />
                    )}
                  </React.Fragment>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default StudentDashboard;