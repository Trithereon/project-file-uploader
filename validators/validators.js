import { param, body } from "express-validator";
import db from "../db/queries.js";

const validateSignUp = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("Username is required.")
    .toLowerCase()
    .isAlphanumeric("en-US", ["-"])
    .withMessage("Username only accepts letters, numbers and dashes.")
    .isLength({ min: 3, max: 30 })
    .withMessage("Username length must be between 3 and 30 characters.")
    .bail()
    .custom(async (username) => {
      const isTaken = await db.isUsernameTaken(username);
      if (isTaken) {
        throw new Error("Username is already taken. Please try another.");
      }
    }),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isStrongPassword({
      minLength: 8,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 1,
    })
    .withMessage(
      "Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, a number, and a symbol.",
    ),
  body("confirmPassword")
    .notEmpty()
    .withMessage(
      "Password confirmation is required. Please re-type your password in both fields.",
    )
    .custom((confirmPassword, { req }) => {
      const { password } = req.body;
      return confirmPassword === password;
    })
    .withMessage("Passwords must match."),
];

const validateNewFolder = [
  body("name")
    .trim()
    .isString()
    .withMessage("Folder name must be a string")
    .isLength({ min: 1, max: 50 })
    .withMessage("Folder name must be between 1 and 50 characters long"),
];

const validateFolderGet = [
  param("id")
    .optional({ values: "falsy" })
    .isInt()
    .withMessage("Folder id must be an integer.")
    .bail()
    .toInt()
    .custom(async (folderId, { req }) => {
      const userId = req.user.id;
      // returns null if no valid folder is found
      const userFolder = await db.getUserFolder({ folderId, userId });
      if (!userFolder) {
        throw new Error("Access denied.");
      }
      return true;
    }),
];

export default { validateSignUp, validateNewFolder, validateFolderGet };
