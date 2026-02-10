import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
  Typography
} from '@mui/material';
import {
  Dashboard,
  School,
  People,
  Assignment,
  VideoLibrary,
  Description,
  Quiz,
  Analytics,
  MeetingRoom,
  PendingActions,
  VideoCall
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const drawerWidth = 258;

/* ——— keyframes injected once ——— */
const _sidebarKf = document.getElementById('sidebar-keyframes') || (() => {
  const s = document.createElement('style');
  s.id = 'sidebar-keyframes';
  s.textContent = `
    @keyframes sidebarFadeIn {
      0%   { opacity: 0; transform: translateX(-18px); }
      100% { opacity: 1; transform: translateX(0); }
    }
    @keyframes activeIndicator {
      0%   { height: 0; opacity: 0; }
      100% { height: 60%; opacity: 1; }
    }
  `;
  document.head.appendChild(s);
  return s;
})();

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  /* ────── menu definitions (untouched logic) ────── */
  const getMenuItems = () => {
    const baseItems = [
      { text: 'Dashboard', icon: <Dashboard />, path: `/${user?.role}/dashboard` }
    ];

    switch (user?.role) {
      case 'trainer':
        return [
          ...baseItems,
          { text: 'Course Documents', icon: <Description />, path: '/trainer/course-documents' },
          { text: 'Session Recordings', icon: <VideoLibrary />, path: '/trainer/session-recordings' },
          { text: 'Trainer Tasks', icon: <Assignment />, path: '/trainer/tasks' },
          { text: 'Sessions', icon: <MeetingRoom />, path: '/trainer/sessions' },
          { text: 'Mock Interviews', icon: <People />, path: '/trainer/mock-interviews' },
          { text: 'Daily Standups', icon: <PendingActions />, path: '/trainer/daily-standups' },
          { text: 'Mock Tests', icon: <Quiz />, path: '/trainer/mock-tests' },
          { text: 'Student Results', icon: <Analytics />, path: '/trainer/student-results' },
          { text: 'Test Compilation', icon: <School />, path: '/trainer/test-compilation' }
        ];

      case 'mentor':
        return [
          ...baseItems,
          { text: 'Course Documents', icon: <Description />, path: '/mentor/course-documents' },
          { text: 'Session Recordings', icon: <VideoLibrary />, path: '/mentor/session-recordings' },
          { text: 'Trainer Tasks', icon: <Assignment />, path: '/mentor/tasks' },
          { text: 'Task Submissions', icon: <PendingActions />, path: '/mentor/task-submissions' },
          { text: 'Student Results', icon: <Analytics />, path: '/mentor/student-results' },
          { text: 'Mock Interviews', icon: <People />, path: '/mentor/mock-interviews' },
          { text: 'Daily Standups', icon: <PendingActions />, path: '/mentor/daily-standups' },
          { text: 'Mock Tests', icon: <Quiz />, path: '/mentor/mock-tests' }
        ];

      case 'student':
        return [
          ...baseItems,
          { text: 'Course Documents', icon: <Description />, path: '/student/course-documents' },
          { text: 'Session Recordings', icon: <VideoLibrary />, path: '/student/session-recordings' },
          { text: 'Trainer Tasks', icon: <Assignment />, path: '/student/tasks' },
          { text: 'Task Submissions', icon: <PendingActions />, path: '/student/task-submissions' },
          { text: 'Mock Interviews', icon: <People />, path: '/student/mock-interviews' },
          { text: 'Daily Standups', icon: <VideoCall />, path: '/student/daily-standups' },
          { text: 'Mock Tests', icon: <Quiz />, path: '/student/mock-tests' }
        ];

      default:
        return baseItems;
    }
  };

  const menuItems = getMenuItems();

  /* ────── Section grouping for visual separation ────── */
  const getSectionLabel = (index) => {
    if (index === 0) return 'Overview';
    if (index === 1) return 'Learning';
    // Find where "Mock Interviews" or social items start
    const item = menuItems[index];
    if (
      item?.text === 'Mock Interviews' &&
      (index === 0 || menuItems[index - 1]?.text !== 'Mock Interviews')
    )
      return 'Practice';
    if (
      item?.text === 'Student Results' &&
      (index === 0 || menuItems[index - 1]?.text !== 'Student Results')
    )
      return 'Analytics';
    return null;
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
          borderRight: '1px solid rgba(14,165,233,0.08)',
          boxShadow: '4px 0 24px rgba(30,58,138,0.04)',
          overflow: 'hidden',
        },
      }}
    >
      {/* Spacer for fixed AppBar */}
      <Toolbar />

      {/* Subtle top accent line */}
      <Box
        sx={{
          height: '2px',
          background: 'linear-gradient(90deg, #1e3a8a 0%, #0ea5e9 50%, #0d9488 100%)',
          opacity: 0.5,
        }}
      />

      {/* Navigation section label */}
      <Box sx={{ px: 2.5, pt: 2.2, pb: 0.5 }}>
        <Typography
          sx={{
            fontSize: '0.62rem',
            fontWeight: 700,
            color: '#94a3b8',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            fontFamily: "'Segoe UI', 'Helvetica Neue', sans-serif",
          }}
        >
          Navigation
        </Typography>
      </Box>

      {/* Scrollable menu */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          px: 1.2,
          pb: 3,
          '&::-webkit-scrollbar': { width: 4 },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(14,165,233,0.15)',
            borderRadius: 10,
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: 'rgba(14,165,233,0.3)',
          },
        }}
      >
        <List disablePadding>
          {menuItems.map((item, index) => {
            const isActive = location.pathname === item.path;

            return (
              <ListItem
                key={item.text}
                disablePadding
                sx={{
                  animation: 'sidebarFadeIn 0.35s ease-out both',
                  animationDelay: `${index * 0.04}s`,
                }}
              >
                <ListItemButton
                  selected={isActive}
                  onClick={() => navigate(item.path)}
                  sx={{
                    mx: 0.5,
                    my: 0.25,
                    borderRadius: '12px',
                    py: 1,
                    px: 1.8,
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',

                    /* ── Active state ── */
                    '&.Mui-selected': {
                      background: 'linear-gradient(135deg, rgba(30,58,138,0.07) 0%, rgba(14,165,233,0.10) 100%)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, rgba(30,58,138,0.10) 0%, rgba(14,165,233,0.14) 100%)',
                      },
                      /* Left accent bar */
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        top: '20%',
                        width: '3px',
                        height: '60%',
                        borderRadius: '0 4px 4px 0',
                        background: 'linear-gradient(180deg, #1e3a8a 0%, #0ea5e9 100%)',
                        animation: 'activeIndicator 0.3s ease-out',
                      },
                    },

                    /* ── Hover (non-active) ── */
                    '&:not(.Mui-selected):hover': {
                      bgcolor: 'rgba(14,165,233,0.04)',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 38,
                      color: isActive ? '#0ea5e9' : '#94a3b8',
                      transition: 'all 0.25s ease',
                      '& .MuiSvgIcon-root': {
                        fontSize: 21,
                      },
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>

                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      sx: {
                        fontSize: '0.84rem',
                        fontWeight: isActive ? 650 : 500,
                        color: isActive ? '#0f172a' : '#475569',
                        letterSpacing: '-0.005em',
                        transition: 'all 0.25s ease',
                        fontFamily: "'Segoe UI', 'Helvetica Neue', sans-serif",
                      },
                    }}
                  />

                  {/* Active dot indicator */}
                  {isActive && (
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #0ea5e9 0%, #5eead4 100%)',
                        boxShadow: '0 0 8px rgba(14,165,233,0.4)',
                        flexShrink: 0,
                      }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Bottom accent */}
      <Box
        sx={{
          px: 2.5,
          py: 2,
          borderTop: '1px solid rgba(14,165,233,0.06)',
          background: 'rgba(248,250,252,0.8)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.5,
            py: 1,
            borderRadius: '10px',
            background: 'linear-gradient(135deg, rgba(30,58,138,0.04) 0%, rgba(14,165,233,0.06) 100%)',
            border: '1px solid rgba(14,165,233,0.08)',
          }}
        >
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#0d9488',
              boxShadow: '0 0 6px rgba(13,148,136,0.5)',
            }}
          />
          <Typography
            sx={{
              fontSize: '0.7rem',
              fontWeight: 600,
              color: '#64748b',
              fontFamily: "'Segoe UI', 'Helvetica Neue', sans-serif",
            }}
          >
            System Online
          </Typography>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Sidebar;