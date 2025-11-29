// models/user.model.js
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { Admin } from "./admin.model.js";
const societySchema = new mongoose.Schema(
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
        },
       competition: {
        type: [String], // Array of strings
        default: []
    },


    },
    {
        timestamps: true,
        
        },
    
);

export const Society = mongoose.model("Society", societySchema);