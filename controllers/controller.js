import bcrypt from "bcryptjs";
import { validationResult, matchedData } from "express-validator";
import validators from "../validators/validators.js";
import { ensureAuthenticated } from "../validators/auth.js";
import passport from "passport";
import db from "../db/queries.js";
import multer from "multer";
import path from "node:path";
import supabase from "../lib/supabase.js";
import { randomUUID } from "node:crypto";

// =========== GET ===========

const indexGet = async (req, res, next) => {
  // if user logged in, redirect to top folder
  if (req.user) {
    return res.redirect("/folder");
  }
  return res.render("index", {
    title: "",
  });
};

const folderGet = [
  validators.validateFolderGet,
  async (req, res, next) => {
    console.log(req.session.errors);
    const valErrors = validationResult(req);
    if (!valErrors.isEmpty()) {
      const errorMsg = valErrors.array()[0].msg;
      console.log("Invalid param: ", req.method, req.originalUrl, errorMsg);
      return res.status(403).send(errorMsg);
    }

    const userId = req.user.id;
    const folderId = Number(req.params.id) || null;
    const currentFolder = folderId
      ? await db.getUserFolder({ userId, folderId })
      : null;

    const { newFolderName } = req.session.newFolder || {};
    delete req.session.newFolder;
    const pageErrors = req.session.errors || {};
    delete req.session.errors;

    // Update lastFolderId locally (res.locals) and globally (req.sesion)
    res.locals.lastFolderId = folderId;
    req.session.lastFolderId = folderId;

    return res.render("folder", {
      title: currentFolder ? currentFolder.name : "",
      vault: await db.getUserFolderContents({ userId, folderId }),
      currentFolder,
      hideNewFolder: !(
        pageErrors &&
        pageErrors.length &&
        typeof newFolderName === "string"
      ), // no errors -> hide.
      errors: pageErrors || {},
      newFolderName,
    });
  },
];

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
  delete req.session.upload;
  const userId = req.user.id;
  const folderId = Number(req.params.id) || null;

  return res.render("upload", {
    title: "Upload",
    errors: upload.errors || [],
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

const fileDownloadGet = [
  // TODO: add validation. Users must only download their own files.
  async (req, res, next) => {
    const id = Number(req.params.id);
    const userId = req.user.id;
    const { storageKey, name } = await db.getFile({ id, userId });
    const downloadLink = await supabase.getDownloadLink({
      storageKey,
      filename: name,
    });
    res.redirect(downloadLink);
  },
];

const fileDetailsGet = [
  // TODO: add validation
  async (req, res, next) => {
    const id = Number(req.params.id);
    const userId = req.user.id;
    const { name, type, size, uploadDate } = await db.getFile({ id, userId });
    res.render("details", {
      title: "File details",
      data: { name, type, size, uploadDate },
    });
  },
];

const fileShareGet = [
  // TODO: add validation
  async (req, res, next) => {
    const userId = req.user.id;
    const id = Number(req.params.id);
    const file = await db.getFile({ id, userId });
    if (!file) {
      throw new Error("Access denied or file does not exist.");
    }
    res.render("share", {
      title: "Share",
      file,
      shareLink: null,
      selectedTtl: null,
    });
  },
];

// ============= POST =============

const fileSharePost = [
  // TODO: add validation
  async (req, res, next) => {
    const userId = req.user.id;
    const id = Number(req.params.id);
    const ttl = Number(req.body.ttl);
    const file = await db.getFile({ id, userId });
    if (!file) {
      throw new Error("Access denied or file does not exist.");
    }
    const { storageKey, name } = file;
    const shareLink = await supabase.getDownloadLink({
      storageKey,
      filename: name,
      ttl,
    });
    const options = {
      3600: "1 hour",
      86400: "24 hours",
      604800: "7 days",
      1209600: "14 days",
      2592000: "30 days",
      31536000: "1 year",
    };
    res.render("share", {
      title: "Share",
      file,
      shareLink,
      selectedTtl: ttl,
      ttlText: options[ttl],
    });
  },
];

const signupPost = [
  validators.validateSignUp,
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
  // Hard limits to avoid abuse/ddos, but more lower limits are in validators.js
  // Upload requests get loaded into the server's RAM, but this shortcircuits it once 100MB are loaded.
  limits: {
    fileSize: 100 * 1000 * 1000, // 100MB
    files: 20,
  },
});

const uploadPost = [
  upload.array("file-upload"), // file-upload is the html input name
  validators.validateFileUpload,
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log("Invalid file upload: ", req.method, req.originalUrl);
      // Use req.session to save/access state
      req.session.upload = {
        errors: errors.array(),
      };
      return res.redirect("/upload");
    }

    // Generate storageKey for each file, to avoid invalid characters in supabase
    const items = req.files.map((file) => ({
      file: file,
      storageKey: randomUUID(),
    }));

    // Upload to supabase
    // Files uploaded in parallel
    const results = await Promise.all(
      // Wrapped in promise.all to save all results together
      items.map(({ file, storageKey }) =>
        supabase.uploadFile(file, storageKey),
      ),
    );

    // List keys, filter out errors
    const storageKeys = items
      .filter((_, i) => !results[i].error)
      .map((i) => i.storageKey);

    // Errors returned by supabase trigger a roll-back of the uploads
    if (results.some((result) => result.error)) {
      await supabase.removeFiles(storageKeys);
      return res.status(502).send("Storage upload failed");
      // TODO: consider a cleaner return, like an alert or an error page with details
    }

    // Store file metadata in database
    const userId = req.user.id;
    const folderId = Number(req.session.lastFolderId) || null;
    const redirectUrl = folderId ? `/folder/${folderId}` : "/folder";
    try {
      await db.createFiles({ items, userId, folderId });
      return res.redirect(redirectUrl);
      // TODO: show upload success message before redirecting
    } catch (err) {
      await supabase.removeFiles(storageKeys);
      throw err;
    }
  },
];

const newFolderPost = [
  validators.validateNewFolder,
  async (req, res, next) => {
    const userId = req.user.id;
    const parentId = Number(req.body.parentId) || null;
    const redirectUrl = parentId ? `/folder/${parentId}` : "/folder";
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log("Invalid input body: ", req.method, req.originalUrl);
      req.session.newFolder = {
        newFolderName: req.body.name,
      };
      req.session.errors = errors.array();
      return req.session.save(() => res.redirect(redirectUrl));
    }
    const { name } = matchedData(req);
    await db.createFolder({ name, userId, parentId });
    // Redirect to current folder
    return res.redirect(redirectUrl);
  },
];

// ========== PATCH ==========

const fileRenamePatch = [
  validators.validateRename,
  async (req, res, next) => {
    const folderId = Number(req.session.lastFolderId) || null;
    const redirectUrl = folderId ? `/folder/${folderId}` : "/folder";
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.session.errors = errors.array();
      console.log("Invalid input body: ", req.method, req.originalUrl);
      // Need to explicitly save session to ensure it finishes before redirect
      return req.session.save(() => res.redirect(redirectUrl));
    }
    const uploaderId = req.user.id;
    const id = Number(req.params.id);
    const newName = matchedData(req).name;
    await db.renameFile({ id, uploaderId, newName });
    return res.redirect(redirectUrl);
  },
];
const folderRenamePatch = [
  validators.validateRename,
  async (req, res, next) => {
    const folderId = Number(req.session.lastFolderId) || null;
    const redirectUrl = folderId ? `/folder/${folderId}` : "/folder";
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.session.errors = errors.array();
      console.log("Invalid input body: ", req.method, req.originalUrl);
      // Need to explicitly save session to ensure it finishes before redirect
      return req.session.save(() => res.redirect(redirectUrl));
    }
    const uploaderId = req.user.id;
    const id = Number(req.params.id);
    const newName = matchedData(req).name;
    await db.renameFolder({ id, uploaderId, newName });
    return res.redirect(redirectUrl);
  },
];

// ========= DELETE =========

const fileDelete = [
  // TODO: validate
  async (req, res, next) => {
    const uploaderId = req.user.id;
    const id = Number(req.params.id);
    // Delete metadata from db
    const { storageKey } = await db.deleteFile({ id, uploaderId });
    // Delete data from supabase
    await supabase.removeFiles(storageKey);
    res.sendStatus(204);
  },
];
const folderDelete = [
  // TODO: validate
  async (req, res, next) => {
    const uploaderId = req.user.id;
    const id = Number(req.params.id);
    // Delete metadata from db
    const storageKeys = await db.deleteFolder({ id, uploaderId });
    // Delete data from supabase
    await supabase.removeFiles(storageKeys);
    res.sendStatus(204);
  },
];

// =========== Exports ===========

export default {
  indexGet,
  folderGet,
  loginGet,
  signupGet,
  uploadGet,
  logoutGet,
  fileDownloadGet,
  fileDetailsGet,
  fileShareGet,
  signupPost,
  loginPost,
  uploadPost,
  newFolderPost,
  fileSharePost,
  fileRenamePatch,
  folderRenamePatch,
  fileDelete,
  folderDelete,
};
