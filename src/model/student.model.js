// models/user.model.js
import mongoose from "mongoose";
import bcrypt from "bcrypt";

const studentSchema = new mongoose.Schema(
    {
        name:
        {
            type: String,
            required: true,
            trim: true

        },
        registationNo:{
            type:String,
            required:true
        },
        email: 
        { 
            type: String, 
            required: true, 
            trim: true, 
            lowercase: true, 
            unique: true, 
            index: true 
        },
        contact: { type: String, required: true, trim: true, unique: true, index: true },
        password: { type: String, required: true, minlength: 8 },
                refreshToken: { type: String }, // hashed refresh token
    },
    {
        timestamps: true,
        
        },
    
);


// instance method to compare password
// instance method to compare password
studentSchema.methods.isPasswordCorrect = async function (plain) {
    return bcrypt.compare(plain, this.password);
};

// instance method to compare refresh token
studentSchema.methods.isRefreshTokenValid = async function (plainRefreshToken) {
    if (!this.refreshToken) return false;
    return bcrypt.compare(plainRefreshToken, this.refreshToken);
};

export const Student = mongoose.model("Student", studentSchema);