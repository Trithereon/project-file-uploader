import bcrypt from "bcryptjs";
import { validationResult, matchedData } from "express-validator";
import { validateSignUp } from "../validators/validators.js";
import { ensureAuthenticated } from "../validators/auth.js";
import passport from "passport";

const indexGet = async (req, res, next) => {
  // Uses req.session to save/access state
  const signUpForm = req.session.signUpForm || {};
  // Delete, to avoid stale data lingering
  delete req.session.signUpForm;

  return res.render("index", {
    title: "",
    errors: signUpForm.errors || [],
    data: signUpForm.data || {},
  });
};

// GET ===========

const loginGet = async (req, res, next) => {
  const login = req.session.login || {};
  return res.render("login", {
    title: "Log in",
    errors: login.errors || [],
    data: login.data || {},
  });
};

const signupGet = async (req, res, next) => {
  const signup = req.session.signup || {};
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

// POST =============

const signupPost = [
  validateSignUp,
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log("Invalid input body: ", req.method, req.originalUrl);
      // Strip password from req.body
      const { firstname, lastname, username } = req.body;
      // Use req.session to save/access state
      req.session.signUpForm = {
        errors: errors.array(),
        visibleForm: "signUp",
        data: { firstname, lastname, username },
      };
      return res.redirect("/");
    }

    // Hash password and assemble fully processed credentials.
    const { firstname, lastname, username, password } = matchedData(req);
    const hashedPassword = await bcrypt.hash(password, 10);
    const credentials = { firstname, lastname, username, hashedPassword };

    // Add new user to database and return that user.
    const user = await db.signUp(credentials);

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
  failureRedirect: "/",
  failureMessage: true,
});

const uploadPost = async (req, res, next) => {
  return res.send("Upload successful");
};

// Exports ===========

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
