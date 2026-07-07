import { useState } from "react";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import VideoLibraryRoundedIcon from "@mui/icons-material/VideoLibraryRounded";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import Logo from "./Logo";
import { logout } from "../features/auth/authSlice";

const SIDEBAR_WIDTH = 264;

const NAV_ITEMS = [
  { label: "Dashboard", to: "/", icon: DashboardRoundedIcon },
  { label: "Meetings", to: "/meetings", icon: GroupsRoundedIcon },
  { label: "Join Meeting", to: "/join", icon: LoginRoundedIcon },
  { label: "Calendar", to: "/calendar", icon: CalendarMonthRoundedIcon },
  { label: "Recordings", to: "/recordings", icon: VideoLibraryRoundedIcon },
  { label: "Settings", to: "/settings", icon: SettingsRoundedIcon },
];

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function SidebarContent({ pathname, token, user, onNavigate, onLogout }) {
  return (
    <Stack sx={{ height: "100%", p: 2.5 }} spacing={2.5}>
      <Box sx={{ px: 0.5 }}>
        <Logo />
      </Box>

      <List sx={{ flex: 1 }} disablePadding>
        <Stack spacing={0.5}>
          {NAV_ITEMS.map((item) => {
            const isActive = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <ListItemButton
                key={item.to}
                component={Link}
                to={item.to}
                onClick={onNavigate}
                selected={isActive}
                sx={{
                  borderRadius: 2.5,
                  py: 1.1,
                  color: isActive ? "#fff" : "text.secondary",
                  background: isActive ? "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)" : "transparent",
                  boxShadow: isActive ? "0 8px 20px rgba(99,102,241,0.35)" : "none",
                  "&:hover": {
                    background: isActive
                      ? "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)"
                      : "rgba(255,255,255,0.06)",
                  },
                  "&.Mui-selected": {
                    background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
                  },
                  "&.Mui-selected:hover": {
                    background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 38, color: "inherit" }}>
                  <Icon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontWeight: isActive ? 700 : 500, fontSize: "0.92rem" }}
                />
              </ListItemButton>
            );
          })}
        </Stack>
      </List>

      <Box
        sx={{
          p: 2,
          borderRadius: 3,
          background: "linear-gradient(160deg, rgba(99,102,241,0.16), rgba(139,92,246,0.14))",
          border: "1px solid rgba(139,92,246,0.28)",
        }}
      >
        <Stack spacing={1} alignItems="flex-start">
          <WorkspacePremiumRoundedIcon sx={{ color: "secondary.main" }} />
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            Upgrade Plan
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Unlock premium features and advanced controls.
          </Typography>
          <Button component={Link} to="/settings" onClick={onNavigate} size="small" variant="contained" color="secondary" fullWidth>
            Upgrade Now
          </Button>
        </Stack>
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

      {token && user ? (
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Avatar sx={{ bgcolor: "primary.main", width: 38, height: 38, fontSize: "0.85rem", fontWeight: 700 }}>
            {getInitials(user.name)}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user.name}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user.email}
            </Typography>
          </Box>
          <IconButton size="small" onClick={onLogout} sx={{ color: "text.secondary" }}>
            <LogoutRoundedIcon fontSize="small" />
          </IconButton>
        </Stack>
      ) : (
        <Stack spacing={1}>
          <Button component={Link} to="/login" onClick={onNavigate} variant="outlined" color="secondary" fullWidth>
            Login
          </Button>
          <Button component={Link} to="/register" onClick={onNavigate} variant="contained" color="primary" fullWidth>
            Register
          </Button>
        </Stack>
      )}
    </Stack>
  );
}

function AppShell({ children }) {
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, user } = useSelector((state) => state.auth);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const isBareRoute =
    location.pathname.startsWith("/room/") ||
    ["/login", "/register", "/auth/success"].includes(location.pathname);

  if (isBareRoute) {
    return <>{children}</>;
  }

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: SIDEBAR_WIDTH,
            boxSizing: "border-box",
            border: "none",
            borderRight: "1px solid rgba(255,255,255,0.08)",
          },
        }}
      >
        <SidebarContent pathname={location.pathname} token={token} user={user} onLogout={handleLogout} />
      </Drawer>

      <Drawer
        variant="temporary"
        open={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: SIDEBAR_WIDTH, boxSizing: "border-box" },
        }}
      >
        <SidebarContent
          pathname={location.pathname}
          token={token}
          user={user}
          onNavigate={() => setIsMobileNavOpen(false)}
          onLogout={() => {
            setIsMobileNavOpen(false);
            handleLogout();
          }}
        />
      </Drawer>

      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            display: { xs: "flex", md: "none" },
            bgcolor: "rgba(15, 23, 42, 0.85)",
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Toolbar sx={{ gap: 1 }}>
            <IconButton edge="start" color="inherit" onClick={() => setIsMobileNavOpen(true)}>
              <MenuRoundedIcon />
            </IconButton>
            <Box sx={{ flex: 1 }}>
              <Logo size={32} textVariant="subtitle2" />
            </Box>
            {token && user ? (
              <Badge color="success" variant="dot" overlap="circular" anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
                <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: "0.75rem", fontWeight: 700 }}>
                  {getInitials(user.name)}
                </Avatar>
              </Badge>
            ) : (
              <Button component={Link} to="/login" size="small" variant="outlined" color="secondary">
                Login
              </Button>
            )}
          </Toolbar>
        </AppBar>

        <Box sx={{ flex: 1, minWidth: 0, p: { xs: 1.5, sm: 2, md: 3 } }}>{children}</Box>
      </Box>
    </Box>
  );
}

export default AppShell;
