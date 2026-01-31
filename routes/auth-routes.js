const express = require("express");
const router = express.Router();
const {
  loginUser,
  registerUser,
  changePassword,
} = require("../controllers/authentication");
const authMiddleware = require("../middleware/auth-middleware");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/change-password", authMiddleware, changePassword);

module.exports = router;
