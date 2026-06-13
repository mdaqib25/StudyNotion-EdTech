import crypto from "crypto";
import mailSender from "../utils/mailSender.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
    clearResetPasswordToken,
    createOtp,
    createProfile,
    createUser,
    deleteOtpsByEmail,
    findLatestOtp,
    findProfileById,
    findUserByEmail,
    findUserById,
    findUserByResetToken,
    setResetPasswordToken,
    updateUserPassword,
} from "../repositories/auth.repository.js";
import { toSafeUser } from "../types/user.types.js";

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const RESET_TOKEN_EXPIRY_MS = 5 * 60 * 1000;

interface SignUpPayload {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    accountType: "Admin" | "Student" | "Instructor";
    contactNumber?: string;
    otp: string;
}

const generateOTP = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

export const sendOtpService = async (email: string): Promise<void> => {
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
        throw new Error("User already registered");
    }

    const otp = generateOTP();
    await createOtp(email, otp);

    const mailSent = await mailSender({
        email,
        title: "Verification Email",
        body: `
      <div>
        <h2>Email Verification</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
        <p>This OTP is valid for 5 minutes.</p>
      </div>
    `,
    });

    if (!mailSent) {
        throw new Error("Failed to send OTP email");
    }
};

export const signUpService = async ({
    firstName,
    lastName,
    email,
    password,
    accountType,
    contactNumber,
    otp,
}: SignUpPayload) => {
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
        throw new Error("user already registered");
    }

    const recentOtp = await findLatestOtp(email);
    if (!recentOtp) {
        throw new Error("Invalid Otp");
    }

    if (recentOtp.otp !== otp) {
        throw new Error("Invalid OTP");
    }

    const otpAge = Date.now() - new Date(recentOtp.created_at).getTime();
    if (otpAge > OTP_EXPIRY_MS) {
        throw new Error("OTP has expired");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const profile = await createProfile(contactNumber || null);

    const user = await createUser({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        accountType,
        profileId: profile.id,
        image: `https://api.dicebear.com/5.x/initials/svg?seed=${firstName} ${lastName}`,
    });

    await deleteOtpsByEmail(email);

    return toSafeUser(user, profile);
};

export const loginService = async (email: string, password: string) => {
    const user = await findUserByEmail(email, true);

    if (!user) {
        throw new Error("User not registered");
    }

    if (!user.is_verified) {
        throw new Error("Email not verified");
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
        throw new Error("Invalid Password");
    }

    const profile = user.profile_id
        ? await findProfileById(user.profile_id)
        : null;

    const token = jwt.sign(
        {
            id: String(user.id),
            email: user.email,
            accountType: user.account_type,
        },
        process.env.JWT_SECRET as string,
        {
            expiresIn: "2h",
        }
    );

    return {
        user: toSafeUser(user, profile),
        token,
    };
};

export const changePasswordService = async (
    userId: string,
    oldPassword: string,
    newPassword: string
) => {
    const user = await findUserById(userId, true);
    if (!user) {
        throw new Error("User not found");
    }

    const isPasswordMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordMatch) {
        throw new Error("Incorrect old password");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await updateUserPassword(user.id, hashedPassword);
};

export const resetPasswordTokenService = async (email: string) => {
    const user = await findUserByEmail(email);
    if (!user) {
        throw new Error("User not registered");
    }

    const resetToken = crypto.randomBytes(20).toString("hex");
    const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    await setResetPasswordToken(
        user.id,
        hashedToken,
        new Date(Date.now() + RESET_TOKEN_EXPIRY_MS)
    );

    const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/update-password/${resetToken}`;

    const mailSent = await mailSender({
        email,
        title: "Password Reset Request",
        body: `
      <div>
        <h2>Reset Your Password</h2>
        <p>Click the link below to reset your password. This link is valid for 5 minutes.</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>If you did not request this, please ignore this email.</p>
      </div>
    `,
    });

    if (!mailSent) {
        throw new Error("Failed to send reset password email");
    }
};

export const resetPasswordService = async (
    token: string,
    password: string,
    confirmPassword: string
) => {
    if (password !== confirmPassword) {
        throw new Error("Password and confirm password do not match");
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await findUserByResetToken(hashedToken);

    if (!user) {
        throw new Error("Token is invalid or has expired");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await clearResetPasswordToken(user.id, hashedPassword);
};
