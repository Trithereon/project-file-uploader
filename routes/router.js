const { Router } = require("express");
const router = Router();
const controller = require("../controllers/controller");

// GET
router.get("/", controller.indexGet);
router.get("/logout", controller.logoutGet);

// POST
router.post("/sign-up", controller.signUpPost, controller.loginPost);
router.post("/login", controller.loginPost);

// DELETE

router.all("{*splat}", (req, res) => {
  console.log("404 triggered by:", req.method, req.originalUrl);
  res.status(404).render("404");
});

module.exports = router;
