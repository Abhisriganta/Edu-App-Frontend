import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Avatar,
  Box,
  Divider,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  NotificationsOutlined,
  AccountCircle,
  ExitToApp,
  SchoolOutlined,
  PersonOutline,
  SettingsOutlined
} from '@mui/icons-material';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

/* ——— keyframes injected once ——— */
const keyframesStyle = document.getElementById('header-keyframes') || (() => {
  const style = document.createElement('style');
  style.id = 'header-keyframes';
  style.textContent = `
    @keyframes headerSlideDown {
      0% { opacity: 0; transform: translateY(-100%); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes subtlePulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(14,165,233,0); }
      50% { box-shadow: 0 0 0 6px rgba(14,165,233,0.12); }
    }
  `;
  document.head.appendChild(style);
  return style;
})();

const Header = ({ title }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifAnchor, setNotifAnchor] = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    handleMenuClose();
  };

  const getUserInitials = (name) => {
    return name
      ?.split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase();
  };

  const getDynamicTitle = () => {
    if (title) return title;
    if (!user?.role) return 'Dashboard';
    switch (user.role.toLowerCase()) {
      case 'trainer': return 'Trainer Dashboard';
      case 'mentor': return 'Mentor Dashboard';
      case 'student': return 'Student Dashboard';
      default: return 'Dashboard';
    }
  };

  const getRoleBadge = () => {
    if (!user?.role) return null;
    const role = user.role.charAt(0).toUpperCase() + user.role.slice(1);
    return role;
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        background: 'linear-gradient(135deg, #1e3a8a 0%, #0ea5e9 60%, #0d9488 100%)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.10)',
        boxShadow: '0 4px 32px rgba(30,58,138,0.25), 0 1px 0 rgba(255,255,255,0.05) inset',
        animation: 'headerSlideDown 0.5s ease-out',
      }}
    >
      <Toolbar
        sx={{
          minHeight: { xs: 60, sm: 64 },
          px: { xs: 2, sm: 3 },
        }}
      >
        {/* ── Brand ── */}
        <Box
          display="flex"
          alignItems="center"
          gap={1.2}
          sx={{
            cursor: 'pointer',
            transition: 'opacity 0.2s ease',
            '&:hover': { opacity: 0.85 },
          }}
          onClick={() => navigate('/')}
        >
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '11px',
              background: 'rgba(255,255,255,0.15)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.20)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
              '&:hover': {
                background: 'rgba(255,255,255,0.22)',
                transform: 'rotate(-8deg) scale(1.05)',
              },
            }}
          >
            <SchoolOutlined sx={{ color: '#fff', fontSize: 20 }} />
          </Box>

          <Box>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: '1.05rem',
                color: '#fff',
                letterSpacing: '-0.01em',
                lineHeight: 1.2,
                fontFamily: "'Segoe UI', 'Helvetica Neue', sans-serif",
              }}
            >
              iMentora
            </Typography>
          </Box>
        </Box>

        {/* ── Center Title ── */}
        <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center' }}>
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: { xs: '0.9rem', sm: '1rem' },
              color: 'rgba(255,255,255,0.85)',
              letterSpacing: '0.04em',
              fontFamily: "'Segoe UI', 'Helvetica Neue', sans-serif",
              display: { xs: 'none', sm: 'block' },
            }}
          >
            {getDynamicTitle()}
          </Typography>
        </Box>

        {/* ── Right Actions ── */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1.5 } }}>
          {/* Notification Bell */}
          <IconButton
            onClick={(e) => setNotifAnchor(e.currentTarget)}
            sx={{
              color: 'rgba(255,255,255,0.75)',
              width: 38,
              height: 38,
              borderRadius: '10px',
              transition: 'all 0.25s ease',
              '&:hover': {
                color: '#fff',
                bgcolor: 'rgba(255,255,255,0.12)',
              },
            }}
          >
            <Badge
              badgeContent={0}
              color="error"
              sx={{
                '& .MuiBadge-badge': {
                  bgcolor: '#ef4444',
                  fontSize: '0.65rem',
                  minWidth: 18,
                  height: 18,
                },
              }}
            >
              <NotificationsOutlined sx={{ fontSize: 22 }} />
            </Badge>
          </IconButton>

          {/* Divider */}
          <Box
            sx={{
              width: '1px',
              height: 28,
              bgcolor: 'rgba(255,255,255,0.15)',
              display: { xs: 'none', sm: 'block' },
            }}
          />

          {/* User Profile */}
          <Box
            onClick={handleProfileMenuOpen}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              cursor: 'pointer',
              borderRadius: '12px',
              px: { xs: 0.8, sm: 1.5 },
              py: 0.6,
              transition: 'all 0.25s ease',
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.10)',
              },
            }}
          >
            <Avatar
              sx={{
                width: 34,
                height: 34,
                fontSize: '0.8rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #5eead4 0%, #0ea5e9 100%)',
                color: '#0f172a',
                border: '2px solid rgba(255,255,255,0.25)',
                letterSpacing: '0.02em',
                fontFamily: "'Segoe UI', 'Helvetica Neue', sans-serif",
              }}
            >
              {user?.name ? getUserInitials(user.name) : 'U'}
            </Avatar>

            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography
                sx={{
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#fff',
                  lineHeight: 1.2,
                  fontFamily: "'Segoe UI', 'Helvetica Neue', sans-serif",
                }}
              >
                {user?.name || 'User'}
              </Typography>
              {getRoleBadge() && (
                <Typography
                  sx={{
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    color: '#5eead4',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    lineHeight: 1.2,
                  }}
                >
                  {getRoleBadge()}
                </Typography>
              )}
            </Box>
          </Box>
        </Box>

        {/* ── Notification Menu ── */}
        <Menu
          anchorEl={notifAnchor}
          open={Boolean(notifAnchor)}
          onClose={() => setNotifAnchor(null)}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            sx: {
              mt: 1.5,
              borderRadius: '16px',
              background: 'rgba(255,255,255,0.92)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.40)',
              boxShadow: '0 16px 48px rgba(0,0,0,0.15)',
              minWidth: 260,
              overflow: 'visible',
              '&::before': {
                content: '""',
                display: 'block',
                position: 'absolute',
                top: 0,
                right: 18,
                width: 10,
                height: 10,
                bgcolor: 'rgba(255,255,255,0.92)',
                transform: 'translateY(-50%) rotate(45deg)',
                border: '1px solid rgba(255,255,255,0.40)',
                borderBottom: 'none',
                borderRight: 'none',
              },
            },
          }}
        >
          <Box sx={{ px: 2.5, py: 1.5 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>
              Notifications
            </Typography>
            <Typography sx={{ fontSize: '0.75rem', color: '#94a3b8', mt: 0.3 }}>
              You're all caught up
            </Typography>
          </Box>
        </Menu>

        {/* ── Profile Menu ── */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            sx: {
              mt: 1.5,
              borderRadius: '16px',
              background: 'rgba(255,255,255,0.92)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.40)',
              boxShadow: '0 16px 48px rgba(0,0,0,0.15)',
              minWidth: 220,
              overflow: 'visible',
              '&::before': {
                content: '""',
                display: 'block',
                position: 'absolute',
                top: 0,
                right: 18,
                width: 10,
                height: 10,
                bgcolor: 'rgba(255,255,255,0.92)',
                transform: 'translateY(-50%) rotate(45deg)',
                border: '1px solid rgba(255,255,255,0.40)',
                borderBottom: 'none',
                borderRight: 'none',
              },
            },
          }}
        >
          {/* User info header */}
          <Box sx={{ px: 2.5, py: 1.8, textAlign: 'center' }}>
            <Avatar
              sx={{
                width: 48,
                height: 48,
                fontSize: '1rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #1e3a8a 0%, #0ea5e9 100%)',
                color: '#fff',
                mx: 'auto',
                mb: 1,
                boxShadow: '0 4px 14px rgba(14,165,233,0.35)',
              }}
            >
              {user?.name ? getUserInitials(user.name) : 'U'}
            </Avatar>
            <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>
              {user?.name || 'User'}
            </Typography>
            {getRoleBadge() && (
              <Box
                sx={{
                  display: 'inline-block',
                  mt: 0.5,
                  px: 1.5,
                  py: 0.2,
                  borderRadius: '50px',
                  background: 'linear-gradient(90deg, rgba(30,58,138,0.08) 0%, rgba(14,165,233,0.08) 100%)',
                  border: '1px solid rgba(14,165,233,0.15)',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    color: '#0ea5e9',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                  }}
                >
                  {getRoleBadge()}
                </Typography>
              </Box>
            )}
          </Box>

          <Divider sx={{ borderColor: 'rgba(0,0,0,0.06)', mx: 1.5 }} />

          <MenuItem
            onClick={handleMenuClose}
            sx={{
              mx: 1,
              my: 0.5,
              borderRadius: '10px',
              py: 1.2,
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: 'rgba(14,165,233,0.06)',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <PersonOutline sx={{ fontSize: 20, color: '#64748b' }} />
            </ListItemIcon>
            <ListItemText
              primary="Profile"
              primaryTypographyProps={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#0f172a',
              }}
            />
          </MenuItem>

          <MenuItem
            onClick={handleMenuClose}
            sx={{
              mx: 1,
              my: 0.5,
              borderRadius: '10px',
              py: 1.2,
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: 'rgba(14,165,233,0.06)',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <SettingsOutlined sx={{ fontSize: 20, color: '#64748b' }} />
            </ListItemIcon>
            <ListItemText
              primary="Settings"
              primaryTypographyProps={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#0f172a',
              }}
            />
          </MenuItem>

          <Divider sx={{ borderColor: 'rgba(0,0,0,0.06)', mx: 1.5 }} />

          <MenuItem
            onClick={handleLogout}
            sx={{
              mx: 1,
              my: 0.5,
              mb: 1,
              borderRadius: '10px',
              py: 1.2,
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: 'rgba(239,68,68,0.06)',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <ExitToApp sx={{ fontSize: 20, color: '#ef4444' }} />
            </ListItemIcon>
            <ListItemText
              primary="Log Out"
              primaryTypographyProps={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#ef4444',
              }}
            />
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Header;