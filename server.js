require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const passport = require("passport");
const { Strategy: GoogleStrategy } = require("passport-google-oauth20");
const { ExpressPeerServer } = require("peer");
const { Server } = require("socket.io");

const User = require("./models/User");
const authRoutes = require("./routes/authRoutes");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

const port = process.env.PORT || 3030;
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
const users = {};

const peerServer = ExpressPeerServer(server, {
  debug: true,
  path: "/",
});

const connectDatabase = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.warn("MONGODB_URI is not configured. Auth routes will fail until it is set.");
    return;
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB connected");
};

const createGoogleStrategy = () => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    console.warn("Google OAuth credentials are missing. Google login will stay unavailable.");
    return;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: "/api/auth/google/callback",
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const primaryEmail = profile.emails?.[0]?.value;
          let user = await User.findOne({
            $or: [{ googleId: profile.id }, { email: primaryEmail }],
          });

          if (!user) {
            user = await User.create({
              googleId: profile.id,
              name: profile.displayName || primaryEmail?.split("@")[0] || "Google User",
              email: primaryEmail,
            });
          } else if (!user.googleId) {
            user.googleId = profile.id;
            if (!user.name && profile.displayName) {
              user.name = profile.displayName;
            }
            await user.save();
          }

          done(null, user);
        } catch (error) {
          done(error, null);
        }
      }
    )
  );
};

connectDatabase().catch((error) => {
  console.error("MongoDB connection error:", error.message);
});

createGoogleStrategy();

app.use(
  cors({
    origin: clientUrl,
    credentials: false,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(passport.initialize());
app.use("/peerjs", peerServer);
app.use("/api/auth", authRoutes);

const distPath = path.join(__dirname, "client", "dist");
const distIndexPath = path.join(distPath, "index.html");

if (fs.existsSync(distPath) && fs.existsSync(distIndexPath)) {
  app.use(express.static(distPath));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/peerjs") || req.path.startsWith("/socket.io")) {
      return next();
    }

    return res.sendFile(distIndexPath);
  });
} else {
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/peerjs") || req.path.startsWith("/socket.io")) {
      return next();
    }

    return res.redirect(`${clientUrl}${req.originalUrl}`);
  });
}

io.on("connection", (socket) => {
  socket.on("join-room", (roomID, userID, username) => {
    if (users[roomID]) {
      users[roomID].push({ id: userID, name: username, video: true, audio: true });
    } else {
      users[roomID] = [{ id: userID, name: username, video: true, audio: true }];
    }

    socket.join(roomID);
    socket.broadcast.to(roomID).emit("user-connected", userID, username);

    socket.on("message", (message) => {
      io.in(roomID).emit("message", message, userID, username);
    });

    io.in(roomID).emit("participants", users[roomID]);

    socket.on("mute-mic", () => {
      users[roomID]?.forEach((user) => {
        if (user.id === userID) {
          user.audio = false;
        }
      });
      io.in(roomID).emit("participants", users[roomID]);
    });

    socket.on("unmute-mic", () => {
      users[roomID]?.forEach((user) => {
        if (user.id === userID) {
          user.audio = true;
        }
      });
      io.in(roomID).emit("participants", users[roomID]);
    });

    socket.on("stop-video", () => {
      users[roomID]?.forEach((user) => {
        if (user.id === userID) {
          user.video = false;
        }
      });
      io.in(roomID).emit("participants", users[roomID]);
    });

    socket.on("play-video", () => {
      users[roomID]?.forEach((user) => {
        if (user.id === userID) {
          user.video = true;
        }
      });
      io.in(roomID).emit("participants", users[roomID]);
    });

    socket.on("disconnect", () => {
      socket.broadcast.to(roomID).emit("user-disconnected", userID, username);
      users[roomID] = (users[roomID] || []).filter((user) => user.id !== userID);

      if (users[roomID].length === 0) {
        delete users[roomID];
      } else {
        io.in(roomID).emit("participants", users[roomID]);
      }
    });
  });
});

server.listen(port, () => {
  console.log(`App is listening on port ${port}`);
});
