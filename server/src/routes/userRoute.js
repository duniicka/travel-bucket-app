const express = require("express");
const userValidate = require("../middleware/userValidate.js");
const uploadMiddleware = require("../middleware/uploadMiddleware.js");
const authenticateToken = require("../middleware/authenticateToken.js"); // ✅ Mövcud fayl
const {
  getUserById,
  getUsers,
  loginUser,
  registerUser,
  verifyUserEmail,
  forgotPassword,
  resetPassword,
  unlockAccount,
  uploadImage,
  deleteImage,
  updateUserProfile,
  changeUserPassword,
  deleteUserAccount
} = require("../controllers/userController.js");

const userRouter = express.Router();
const upload = uploadMiddleware("profileImage");

userRouter.get("/", getUsers);
userRouter.post("/register", userValidate, registerUser);
userRouter.post("/login", loginUser);
userRouter.get("/verify-email", verifyUserEmail);
userRouter.post("/forgot-password", forgotPassword);
userRouter.post("/reset-password", resetPassword);
userRouter.get("/unlock-account", unlockAccount);

// Image upload
userRouter.post("/me/:id/upload-image", upload.single("avatar"), uploadImage);
userRouter.delete("/me/:id/delete-image", deleteImage);

userRouter.put("/profile", authenticateToken, updateUserProfile)
userRouter.put("/profile", (req, res, next) => {
    console.log('🎯 ROUTE HIT: PUT /profile');
    console.log('🎯 Request body:', req.body);
    next();
}, authenticateToken, updateUserProfile);
userRouter.put("/password", authenticateToken, changeUserPassword);
userRouter.delete("/account", authenticateToken, deleteUserAccount);

userRouter.get("/user/:id", getUserById);

module.exports = userRouter;