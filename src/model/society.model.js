// models/user.model.js
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { Admin } from "./admin.model.js";
const adminSchema = new mongoose.Schema(
    {
        name:
        {
            type: String,
            required: true,
            trim: true

        },
        code: 
        { 
            type: String, 
            required: true, 
            trim: true, 
            lowercase: true, 
            unique: true, 
            index: true 
        },
        category:{
            type: String,
            
        },
        createdBy:{
            type: mongoose.Types.ObjectId,
            ref: 'Admin'
        }

    },
    {
        timestamps: true,
        
        },
    
);


// instance method to compare password
adminSchema.methods.isPasswordCorrect = async function (plain) {
    return bcrypt.compare(plain, this.password);
};

// instance method to compare refresh token (plain vs hashed)
adminSchema.methods.isRefreshTokenValid = async function (plainRefreshToken) {
    if (!this.refreshToken) return false;
    return bcrypt.compare(plainRefreshToken, this.refreshToken);
};

export const Admin = mongoose.model("Admin", adminSchema);