import bcrypt from "bcryptjs";
import { validationResult, matchedData } from "express-validator";
import { validateSignUp } from "../validators/validators.js";
import { ensureAuthenticated } from "../validators/auth.js";
import passport from "passport";
import db from "../db/queries.js";
import multer from "multer";
import path from "node:path";
import { supabase } from "../lib/supabase.js";
import { randomUUID } from "node:crypto";

// =========== GET ===========

const indexGet = async (req, res, next) => {
  return res.render("index", {
    title: "",
  });
};

const loginGet = async (req, res, next) => {
  const login = req.session.login || {};
  return res.render("login", {
    title: "Log in",
    errors: login.errors || [],
    data: login.data || {},
  });
};

const signupGet = async (req, res, next) => {
  // Uses req.session to save/access state
  const signup = req.session.signup || {};
  // Delete, to avoid stale data lingering
  delete req.session.signup;

  return res.render("signup", {
    title: "Sign up",
    errors: signup.errors || [],
    data: signup.data || {},
  });
};

const uploadGet = async (req, res, next) => {
  const upload = req.session.upload || {};
  return res.render("upload", {
    title: "Upload",
    errors: upload.errors || [],
    data: upload.data || {},
  });
};

const logoutGet = [
  ensureAuthenticated,
  (req, res, next) => {
    req.logout((err) => {
      if (err) {
        return next(err);
      }
      res.redirect("/");
    });
  },
];

// ============= POST =============

const signupPost = [
  validateSignUp,
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log("Invalid input body: ", req.method, req.originalUrl);
      // Strip password from req.body
      const { username } = req.body;
      // Use req.session to save/access state
      req.session.signup = {
        errors: errors.array(),
        data: { username },
      };
      return res.redirect("/signup");
    }

    // Hash password and assemble fully processed credentials.
    const { username, password } = matchedData(req);
    const hashedPassword = await bcrypt.hash(password, 10);
    const credentials = { username, hashedPassword };

    // Add new user to database and return that user.
    const user = await db.createUser(credentials);

    // Automatically log in after sign up.
    req.login(user, (err) => {
      if (err) {
        return next(err);
      }
      return res.redirect("/");
    });
  },
];

const loginPost = passport.authenticate("local", {
  successRedirect: "/",
  failureRedirect: "/login",
  failureMessage: true,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1000 * 1000 }, // 50MB
});

const BUCKET = process.env.BUCKET;

const uploadPost = [
  upload.array("file-upload", 10), // file-upload is the input name, 10=maxcount of files to upload
  async (req, res, next) => {
    // Generate storage_key for each file, to avoid invalid characters in supabase
    const items = req.files.map((file) => ({
      file: file,
      storage_key: `${randomUUID()}${path.extname(file.originalname)}`,
    }));

    // Upload to supabase
    const results = await Promise.all(
      items.map(({ file, storage_key }) =>
        supabase.storage.from(BUCKET).upload(storage_key, file.buffer, {
          contentType: file.mimetype,
        }),
      ),
    );

    // List keys, filter out errors
    const storageKeys = items
      .filter((_, i) => !results[i].error)
      .map((i) => i.storage_key);

    // Errors returned by supabase trigger a roll-back of the uploads
    if (results.some((result) => result.error)) {
      await supabase.storage.from(BUCKET).remove(storageKeys);
      return res.status(502).send("Storage upload failed");
      // TODO: consider a cleaner return, like an alert or an error page with details
    }

    // Store metadata in database
    const userId = req.user.id;
    try {
      await db.createFiles({ items, userId });
      return res.redirect("/");
      // TODO: show upload success message before redirecting
    } catch (err) {
      await supabase.storage.from(BUCKET).remove(storageKeys);
      throw err;
    }
  },
];

// =========== Exports ===========

export default {
  indexGet,
  loginGet,
  signupGet,
  uploadGet,
  logoutGet,
  signupPost,
  loginPost,
  uploadPost,
};
