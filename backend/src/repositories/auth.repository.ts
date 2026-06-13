import { pool } from "../config/db.js";
import type {
    AccountType,
    OtpRow,
    ProfileRow,
    UserRow,
} from "../types/user.types.js";

export const findUserByEmail = async (
    email: string,
    includePassword = false
): Promise<UserRow | null> => {
    const columns = includePassword
        ? "*"
        : `id, first_name, last_name, email, account_type, profile_id, image,
           is_verified, reset_password_token, reset_password_expires,
           created_at, updated_at`;

    const result = await pool.query<UserRow>(
        `SELECT ${columns} FROM users WHERE email = $1 LIMIT 1`,
        [email.toLowerCase()]
    );

    return result.rows[0] ?? null;
};

export const findUserById = async (
    id: string,
    includePassword = false
): Promise<UserRow | null> => {
    const columns = includePassword
        ? "*"
        : `id, first_name, last_name, email, account_type, profile_id, image,
           is_verified, reset_password_token, reset_password_expires,
           created_at, updated_at`;

    const result = await pool.query<UserRow>(
        `SELECT ${columns} FROM users WHERE id = $1 LIMIT 1`,
        [id]
    );

    return result.rows[0] ?? null;
};

export const findUserByResetToken = async (
    hashedToken: string
): Promise<UserRow | null> => {
    const result = await pool.query<UserRow>(
        `SELECT * FROM users
         WHERE reset_password_token = $1
           AND reset_password_expires > NOW()
         LIMIT 1`,
        [hashedToken]
    );

    return result.rows[0] ?? null;
};

export const findProfileById = async (
    profileId: number
): Promise<ProfileRow | null> => {
    const result = await pool.query<ProfileRow>(
        `SELECT * FROM profiles WHERE id = $1 LIMIT 1`,
        [profileId]
    );

    return result.rows[0] ?? null;
};

export const createProfile = async (
    contactNumber: string | null
): Promise<ProfileRow> => {
    const result = await pool.query<ProfileRow>(
        `INSERT INTO profiles (contact_number)
         VALUES ($1)
         RETURNING *`,
        [contactNumber]
    );

    return result.rows[0]!;
};

export const createUser = async (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    accountType: AccountType;
    profileId: number;
    image: string;
}): Promise<UserRow> => {
    const result = await pool.query<UserRow>(
        `INSERT INTO users
            (first_name, last_name, email, password, account_type, profile_id, image, is_verified)
         VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)
         RETURNING id, first_name, last_name, email, account_type, profile_id, image,
                   is_verified, reset_password_token, reset_password_expires,
                   created_at, updated_at`,
        [
            data.firstName,
            data.lastName,
            data.email.toLowerCase(),
            data.password,
            data.accountType,
            data.profileId,
            data.image,
        ]
    );

    return result.rows[0]!;
};

export const updateUserPassword = async (
    userId: number,
    hashedPassword: string
): Promise<void> => {
    await pool.query(
        `UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2`,
        [hashedPassword, userId]
    );
};

export const setResetPasswordToken = async (
    userId: number,
    hashedToken: string,
    expiresAt: Date
): Promise<void> => {
    await pool.query(
        `UPDATE users
         SET reset_password_token = $1,
             reset_password_expires = $2,
             updated_at = NOW()
         WHERE id = $3`,
        [hashedToken, expiresAt, userId]
    );
};

export const clearResetPasswordToken = async (
    userId: number,
    hashedPassword: string
): Promise<void> => {
    await pool.query(
        `UPDATE users
         SET password = $1,
             reset_password_token = NULL,
             reset_password_expires = NULL,
             updated_at = NOW()
         WHERE id = $2`,
        [hashedPassword, userId]
    );
};

export const createOtp = async (email: string, otp: string): Promise<void> => {
    await pool.query(
        `INSERT INTO otps (email, otp, purpose) VALUES ($1, $2, 'signup')`,
        [email.toLowerCase(), otp]
    );
};

export const findLatestOtp = async (email: string): Promise<OtpRow | null> => {
    const result = await pool.query<OtpRow>(
        `SELECT * FROM otps
         WHERE email = $1
         ORDER BY created_at DESC
         LIMIT 1`,
        [email.toLowerCase()]
    );

    return result.rows[0] ?? null;
};

export const deleteOtpsByEmail = async (email: string): Promise<void> => {
    await pool.query(`DELETE FROM otps WHERE email = $1`, [email.toLowerCase()]);
};
