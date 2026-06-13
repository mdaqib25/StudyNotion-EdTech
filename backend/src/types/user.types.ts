export type AccountType = "Admin" | "Student" | "Instructor";

export interface ProfileRow {
    id: number;
    gender: string | null;
    date_of_birth: Date | null;
    about: string | null;
    contact_number: string | null;
    created_at: Date;
    updated_at: Date;
}

export interface UserRow {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    account_type: AccountType;
    profile_id: number | null;
    image: string | null;
    is_verified: boolean;
    reset_password_token: string | null;
    reset_password_expires: Date | null;
    created_at: Date;
    updated_at: Date;
}

export interface OtpRow {
    id: number;
    email: string;
    otp: string;
    purpose: string;
    attempts: number;
    created_at: Date;
}

export interface SafeUser {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    accountType: AccountType;
    image: string | null;
    isVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
    additionalDetails?: {
        id: number;
        gender: string | null;
        dateOfBirth: Date | null;
        about: string | null;
        contactNumber: string | null;
        createdAt: Date;
        updatedAt: Date;
    } | null;
}

export const toSafeUser = (
    user: UserRow,
    profile?: ProfileRow | null
): SafeUser => ({
    id: user.id,
    firstName: user.first_name,
    lastName: user.last_name,
    email: user.email,
    accountType: user.account_type,
    image: user.image,
    isVerified: user.is_verified,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
    additionalDetails: profile
        ? {
              id: profile.id,
              gender: profile.gender,
              dateOfBirth: profile.date_of_birth,
              about: profile.about,
              contactNumber: profile.contact_number,
              createdAt: profile.created_at,
              updatedAt: profile.updated_at,
          }
        : null,
});
