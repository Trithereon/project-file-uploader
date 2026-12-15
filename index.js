import "dotenv/config";
import express from "express";
import session from "express-session";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import { prisma } from "./lib/prisma.js";
import db from "./db/queries.js";
import path from "node:path";
import router from "./routes/router.js";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcryptjs";
import fa from "./lib/icons.js";
import methodOverride from "method-override";
import { formatSize } from "./public/utils/helpers.js";

const app = express();
const __dirname = import.meta.dirname;

const PORT = process.env.PORT;
const HOST = process.env.HOST;

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
const publicPath = path.join(__dirname, "public");
app.use(express.static(publicPath));
app.use(methodOverride("_method"));
app.use(
  session({
    name: "vault.sid",
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000, // ms
    },
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000, // ms
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,
    }),
  }),
);
app.use(passport.session());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Expose fontawesome icons to EJS e.g. <%- fa('github', { classes: ['icon'] }) %>
app.locals.fa = fa;

// Expose size formatting helper function
app.locals.formatSize = formatSize;

// This middleware makes currentUser available to the entire app.
app.use((req, res, next) => {
  res.locals.currentUser = req.user;
  next();
});
app.use((req, res, next) => {
  res.locals.lastFolderId = req.session?.lastFolderId ?? null;
  next();
});
app.use("/", router);

// Login strategy
passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const user = await db.getUser(username);

      if (!user) {
        return done(null, false, { message: "Incorrect username" });
      }
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        // passwords do not match!
        return done(null, false, { message: "Incorrect password" });
      }

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }),
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await db.getUserById(id);
    done(null, user || false);
  } catch (err) {
    done(err);
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).send(err.message);
});

app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Listening on http://${HOST}:${PORT}`);
});
