import { Router } from "express";
import controller from "../controllers/controller.js";

const router = Router();

// GET
router.get("/", controller.indexGet);
router.get("/folder{/:id}", controller.folderGet);
router.get("/logout", controller.logoutGet);
router.get("/login", controller.loginGet);
router.get("/signup", controller.signupGet);
router.get("/upload{/:id}", controller.uploadGet);
router.get("/file/:id/download", controller.fileDownloadGet);
router.get("/file/:id/details", controller.fileDetailsGet);
router.get("/file/:id/share", controller.fileShareGet);

// POST
router.post("/sign-up", controller.signupPost, controller.loginPost);
router.post("/login", controller.loginPost);
router.post("/upload", controller.uploadPost);
router.post("/new-folder", controller.newFolderPost);
router.post("/file/:id/share", controller.fileSharePost);

// PATCH (update part of a resource)
router.patch("/file/:id/rename", controller.fileRenamePatch);
router.patch("/folder/:id/rename", controller.folderRenamePatch);

// DELETE
router.delete("/file/:id/delete", controller.fileDelete);
router.delete("/folder/:id/delete", controller.folderDelete);

// Fallback
router.all("{*splat}", (req, res) => {
  console.log("404 triggered by:", req.method, req.originalUrl);
  res.status(404).render("404");
});

export default router;
