const {
    getAll,
    getOne,
    login,
    register,
    verifyEmail,
    forgotPassword: forgotPasswordService,
    resetPass,
    unlockAcc,
    updateUserImage,
    deleteUserImage,
    updateProfile,       
    changePassword,     
    deleteAccount   
} = require("../services/userService.js");
const UserModel = require("../models/userModel.js");
const cloudinary = require('cloudinary').v2;

const formatMongoData = require("../utils/formatMongoData.js");
const bcrypt = require("bcrypt");
const { generateAccessToken } = require("../utils/jwt.js");
const { sendVerificationEmail } = require("../utils/sendMail.js");
const config = require("../config/config.js");

const SERVER_URL = config.SERVER_URL;

exports.getUsers = async (_, res, next) => {
    try {
        const users = await getAll();
        res.status(200).json({ message: "Users retrieved successfully!", data: formatMongoData(users) });
    } catch (error) { next(error); }
};

exports.getUserById = async (req, res, next) => {
    try {
        const user = await getOne(req.params.id);
        if (!user) return res.status(404).json({ message: "No such user found!", data: null });
        res.status(200).json({ message: "User retrieved successfully!", data: user });
    } catch (error) { next(error); }
};

exports.registerUser = async (req, res, next) => {
    try {
        const { password, email, ...otherData } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const userData = { ...otherData, email, password: hashedPassword };
        const response = await register(userData);

        if (!response.success) throw new Error(response.message);

        const token = generateAccessToken({ id: response.data._id, email, fullName: req.body.fullName }, "6h");
        const verificationLink = `${SERVER_URL}/auth/verify-email?token=${token}`;
        sendVerificationEmail(email, req.body.fullName, verificationLink);

        res.status(201).json({ message: "User registered successfully | Verify your email", data: response.data });
    } catch (error) { next(error); }
};

exports.verifyUserEmail = async (req, res, next) => {
    try {
        const { token } = req.query;
        if (!token) return res.redirect(`${config.CLIENT_URL}/auth/email-verified?error=Missing verification token`);
        const response = await verifyEmail(token);

        if (response.success) res.redirect(`${config.CLIENT_URL}/auth/email-verified?message=${encodeURIComponent(response.message)}`);
        else res.redirect(`${config.CLIENT_URL}/auth/email-verified?error=${encodeURIComponent(response.message)}`);
    } catch (error) {
        console.error(error);
        res.redirect(`${config.CLIENT_URL}/auth/email-verified?error=${encodeURIComponent(error.message)}`);
    }
};

exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const response = await login(email, password);
        res.cookie("refreshToken", response.refreshToken, { httpOnly: true, secure: true, sameSite: "strict", path: "/auth/refresh", maxAge: 7*24*60*60*1000 });
        res.status(200).json({ message: "User successfully logged in", token: response.accessToken });
    } catch (error) { res.status(500).json({ message: error.message || "Internal server error" }); }
};

exports.forgotPassword = async (req, res, next) => {
    try { await forgotPasswordService(req.body.email); res.status(200).json({ message: "Reset password email was sent!" }); } 
    catch (error) { next(error); }
};

exports.resetPassword = async (req, res, next) => {
    try { await resetPass(req.body.newPassword, req.body.email); res.status(200).json({ message: "Password reset successfully!" }); } 
    catch (error) { next(error); }
};

exports.unlockAccount = async (req, res, next) => {
    try {
        const response = await unlockAcc(req.query.token);
        res.redirect(`${config.CLIENT_URL}/?message=${response.message}`);
    } catch (error) { next(error); }
};

exports.uploadImage = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }
        const user = await updateUserImage(req.params.id, req.file);
        res.status(200).json({ message: "Image uploaded successfully", data: { imageUrl: user.profileImage.url } });
    } catch (error) {
        next(error);
    }
};


exports.deleteImage = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const user = await UserModel.findById(userId);
    if (!user) throw new Error("User not found");

    user.profileImage = { url: null, public_id: null };
    await user.save();

    res.status(200).json({ message: "Profile image removed successfully" });
  } catch (error) {
    next(error);
  }
};

exports.updateUserProfile = async (req, res, next) => {
    console.log('🚀 CONTROLLER REACHED - updateUserProfile');
    console.log('🚀 Request method:', req.method);
    console.log('🚀 Request URL:', req.url);
    
    try {
        console.log('=== UPDATE PROFILE START ===');
        console.log('User from token:', req.user);
        console.log('Request body:', req.body);
        
        const userId = req.user.id;
        
        console.log('🔥 Calling updateProfile service...');
        const response = await updateProfile(userId, req.body);
        
        console.log('Update successful:', response);
        
        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: response.data
        });
    } catch (error) {
        console.error('=== UPDATE PROFILE ERROR ===');
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        console.error('========================');
        
        res.status(500).json({
            success: false,
            message: error.message || "Error updating profile"
        });
    }
};

exports.changeUserPassword = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { currentPassword, newPassword } = req.body;
        const response = await changePassword(userId, currentPassword, newPassword);
        res.status(200).json(response);
    } catch (error) {
        next(error);
    }
};

exports.deleteUserAccount = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const response = await deleteAccount(userId);
        res.status(200).json(response);
    } catch (error) {
        next(error);
    }
};