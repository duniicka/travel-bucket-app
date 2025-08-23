const bcrypt = require("bcrypt");
const UserModel = require("../models/userModel.js");
const JournalEntryModel = require("../models/journalEntryModel.js");
const TravelListModel = require("../models/listModel.js");
const DestinationModel = require("../models/destinationModel.js");
const {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
} = require("../utils/jwt.js");
const {
    sendUnlockAccountEmail,
    sendForgotPasswordEmail,
} = require("../utils/sendMail.js");
const config = require("../config/config.js");
const SERVER_URL = config.SERVER_URL;
const CLIENT_URL = config.CLIENT_URL;
const MAX_ATTEMPTS = 3;
const LOCK_TIME = 10 * 60 * 1000;

exports.getAll = async () => {
    return await UserModel.find()
        .select("-password")
};

exports.getOne = async (id) => {
    return await UserModel.findById(id)
        .select("-password")
        .populate("journals")
        .populate("lists");
}

exports.getByEmail = async (email) => {
    return await UserModel.find({ email: email }).select("-password");
}

exports.register = async (payload) => {
    try {
        const { email } = payload;
        const dublicateUser = await UserModel.findOne({ email });
        if (dublicateUser) {
            return {
                success: false,
                message: "Email already exists",
            };
        }

        return {
            success: true,
            data: await UserModel.create(payload),
        };
    } catch (error) {
        let message = "Internal server error";
        if (error && typeof error === "object" && "message" in error) {
            message = error.message;
        }
        return message;
    }
};

exports.login = async (email, password) => {

    const user = await UserModel.findOne({ email });

    if (!user) throw new Error("Invalid credentials");

    if (!user.isVerified) throw new Error("User should be verified first");

    // Check if account is locked and if the lock time has expired
    if (user.lockUntil) {
        if (user.lockUntil > new Date()) {
            // Account is still locked
            const unlockTime = new Date(user.lockUntil).toLocaleString();
            throw new Error(`Account is locked. Try again after ${unlockTime}`);
        } else {
            // Lock time has expired, automatically unlock the account
            user.loginAttempts = 0;
            user.lockUntil = null;
            await user.save();
        }
    }

    if (user.provider == "google") {
        throw new Error(
            "This account has been created with Google, please try sign in with Google"
        );
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
        user.loginAttempts = (user.loginAttempts || 0) + 1;

        if (user.loginAttempts >= MAX_ATTEMPTS) {
            user.lockUntil = new Date(Date.now() + LOCK_TIME);
            await user.save();

            const token = generateAccessToken(
                {
                    id: user._id,
                    email: user.email,
                    fullName: user.fullName,
                },
                "6h"
            );

            const unlockAccountLink = `${SERVER_URL}/auth/unlock-account?token=${token}`;
            sendUnlockAccountEmail(
                user.email,
                user.fullName,
                user.lockUntil,
                unlockAccountLink
            );

            throw new Error(
                "Too many login attempts. Account locked for 10 minutes. Check your email"
            );
        }

        await user.save();
        throw new Error("Invalid credentials");
    }

    user.loginAttempts = 0;
    user.lockUntil = null;
    user.isBanned = false;
    user.lastLogin = new Date();

    await user.save();

    const populatedUser = await UserModel.findById(user._id)
        .select("-password")
        .populate("journals")
        .populate({
            path: "lists",
            populate: {
                path: "destinations",
                model: "Destination"
            }
        });

    const accessToken = generateAccessToken({
        id: populatedUser._id,
        email: populatedUser.email,
        fullName: populatedUser.fullName,
        profileImage: populatedUser.profileImage,
        premium: populatedUser.premium || false,
        lists: populatedUser.lists || [],
        journals: populatedUser.journals || [],
        lastLogin: populatedUser.lastLogin,
        loginAttempts: populatedUser.loginAttempts || 0,
        lockUntil: populatedUser.lockUntil,
        isVerified: populatedUser.isVerified || false,
        provider: populatedUser.provider || 'local',
        providerId: populatedUser.providerId,
        createdAt: populatedUser.createdAt,
        updatedAt: populatedUser.updatedAt,
    });

    const refreshToken = generateRefreshToken({
        id: populatedUser._id,
        email: populatedUser.email,
        fullName: populatedUser.fullName,
        profileImage: populatedUser.profileImage,
        premium: populatedUser.premium || false,
        lists: populatedUser.lists || [],
        journals: populatedUser.journals || [],
        lastLogin: populatedUser.lastLogin,
        loginAttempts: populatedUser.loginAttempts || 0,
        lockUntil: populatedUser.lockUntil,
        isVerified: populatedUser.isVerified || false,
        provider: populatedUser.provider || 'local',
        providerId: populatedUser.providerId,
        createdAt: populatedUser.createdAt,
        updatedAt: populatedUser.updatedAt,
    });

    return {
        message: "User login successfully!",
        accessToken: accessToken,
        refreshToken: refreshToken,
    };
};

exports.verifyEmail = async (token) => {
    const isValidToken = verifyAccessToken(token);
    if (isValidToken) {
        const { id } = isValidToken;
        const user = await UserModel.findById(id);
        if (user) {
            if (user.isVerified) {
                return {
                    success: false,
                    message: "email already has been verified",
                };
            } else {
                user.isVerified = true;
                await user.save();
                return {
                    success: true,
                    message: "email has been verified successfully!",
                };
            }
        }
    } else {
        throw new Error("invalid or expired token!");
    }
};

exports.unlockAcc = async (token) => {
    const isValidToken = verifyAccessToken(token);

    if (isValidToken && isValidToken.id) {
        const { id } = isValidToken;
        const user = await UserModel.findById(id);

        if (!user) {
            throw new Error("User not found");
        }

        // Check if account is actually locked
        if (user.lockUntil && user.lockUntil > new Date()) {
            // Manually unlock the account
            user.loginAttempts = 0;
            user.lockUntil = null;
            await user.save();

            return {
                message: "Account has been unlocked successfully",
            };
        } else if (user.lockUntil && user.lockUntil <= new Date()) {
            // Account lock has already expired, just reset the fields
            user.loginAttempts = 0;
            user.lockUntil = null;
            await user.save();

            return {
                message: "Account lock has expired and has been cleared",
            };
        } else {
            return {
                message: "Account is not locked",
            };
        }
    } else {
        throw new Error("Invalid or expired token");
    }
};

exports.forgotPassword = async (email) => {
    const user = await UserModel.findOne({ email });
    if (!user) {
        throw new Error("email does not exist!");
    } else {
        const token = generateAccessToken(
            {
                id: user._id,
                email: user.email,
            },
            "30m"
        );
        const resetPasswordLink = `${CLIENT_URL}/auth/reset-password/${token}`;
        sendForgotPasswordEmail(email, user.fullName, resetPasswordLink);
    }
};

exports.resetPass = async (newPassword, email) => {
    const user = await UserModel.findOne({ email: email });
    if (!user) throw new Error("user not found!");

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    user.password = hashedPassword;
    await user.save();
    return user;
};


exports.updateUserImage = async (userId, file) => {
    const user = await UserModel.findById(userId);
    if (!user) throw new Error("User not found");
    user.profileImage = {
        url: file.path,
        public_id: file.filename,
    };

    await user.save();
    return user;
};

exports.deleteUserImage = async (userId) => {
    const user = await UserModel.findById(userId);
    if (!user) throw new Error("User not found");
    user.profileImage = { url: null, public_id: null };
    await user.save();
    return user;
};


exports.updateProfile = async (userId, updateData) => {
    try {
        console.log('=== SERVICE UPDATE START ===');
        console.log('User ID:', userId);
        console.log('Update Data:', updateData);
        
        const { fullName, location, bio, profileImage } = updateData;
        
        const updateFields = {};
        
        if (fullName !== undefined) updateFields.fullName = fullName;
        if (location !== undefined) updateFields.location = location;
        if (bio !== undefined) updateFields.bio = bio;

        if (profileImage) {
            updateFields.profileImage = {
                url: profileImage,
                public_id: null 
            };
        }
        
        console.log('Update Fields:', updateFields);
        
        const user = await UserModel.findByIdAndUpdate(
            userId,
            updateFields,
            { new: true, runValidators: false }  // runValidators false et
        ).select("-password");

        console.log('Updated User:', user);

        if (!user) {
            throw new Error("User not found");
        }

        return {
            success: true,
            data: user
        };
    } catch (error) {
        console.error('=== SERVICE UPDATE ERROR ===');
        console.error('Error message:', error.message);
        console.error('Error details:', error);
        console.error('========================');
        throw error;
    }
};

// Password change function
exports.changePassword = async (userId, currentPassword, newPassword) => {
    try {
        const user = await UserModel.findById(userId);
        
        if (!user) {
            throw new Error("User not found");
        }

        // Check current password
        const isValidPassword = await bcrypt.compare(currentPassword, user.password);
        if (!isValidPassword) {
            throw new Error("Current password is incorrect");
        }

        // Hash new password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
        
        // Update password
        user.password = hashedPassword;
        await user.save();

        return {
            success: true,
            message: "Password updated successfully"
        };
    } catch (error) {
        throw new Error(error.message || "Error updating password");
    }
};

// Delete account function
exports.deleteAccount = async (userId) => {
    try {
        // Delete user's lists
        await TravelListModel.deleteMany({ owner: userId });
        
        // Delete user's journal entries
        await JournalEntryModel.deleteMany({ author: userId });
        
        // Delete user's destinations
        await DestinationModel.deleteMany({ createdBy: userId });
        
        // Delete user
        const deletedUser = await UserModel.findByIdAndDelete(userId);
        
        if (!deletedUser) {
            throw new Error("User not found");
        }

        return {
            success: true,
            message: "Account deleted successfully"
        };
    } catch (error) {
        throw new Error(error.message || "Error deleting account");
    }
};