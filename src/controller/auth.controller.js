import mongoose from "mongoose";
import { Admin } from "../model/admin.model.js";
import bcrypt from "bcrypt";
import { asyncHandler } from "../utils/asyncHandler.js";
import { APIError } from "../utils/APIError.js";
import { EMAIL_RE, CONTACT_RE, PASSWORD_MIN, REFRESH_COOKIE_OPTIONS, generateAccessToken, generateRefreshToken } from "../utils/helpers.util.js"
import jwt from "jsonwebtoken";
import { Student } from "../model/student.model.js";

const signup = asyncHandler(async (req, res) => {
  const { name, email, contact, password} = req.body || {};

  // 1️⃣ Presence checks
  if (!name || !email || !contact || !password ) {
    throw new APIError(400, "Missing required field");
  }

  // 2️⃣ Format checks
  if (!EMAIL_RE.test(email)) {
    throw new APIError(400, "Invalid email format");
  }
  if (!CONTACT_RE.test(contact)) {
    throw new APIError(400, "Invalid contact format");
  }
  if (password.length < PASSWORD_MIN) {
    throw new APIError(400, `Password must be at least ${PASSWORD_MIN} characters`);
  }

  const existingStudent= await Admin.exists({name:name,
    email:email,
    contact:contact,
  
  })
if(existingStudent){
    throw new APIError(409,"Admin already exists") 
}
    const hashedPassword = await bcrypt.hash(password, 10)

    // 4️⃣ Create new admin
    const admin = new Admin({
      name,
      email,
      contact,
      password: hashedPassword,
      
    });
    await admin.save();

    // 5️⃣ Generate tokens
    const accessToken = generateAccessToken(admin._id);
    const refreshToken = generateRefreshToken(admin._id);

    // Store hashed refresh token in DB
    admin.refreshToken = refreshToken;
    await admin.save();

    res.status(201).json({
      message: "Admin created successfully."
    });
  

    // 9️⃣ Handle other errors (including our custom gym duplicate error)
    if (err instanceof APIError) {
      throw err;
    }
    throw err;
  });


  const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  // 1️⃣ Field checks
  if (!email || !password) {
    throw new APIError(400, "Email and password are required");
  }

  // 2️⃣ Email format validation
  if (!EMAIL_RE.test(email)) {
    throw new APIError(400, "Invalid email format");
  }

  // 3️⃣ Find admin
  const admin = await Admin.findOne({ email });
  if (!admin) {
    throw new APIError(404, "Admin not found");
  }

  // 4️⃣ Check password
  const isValidPassword = await admin.isPasswordCorrect(password);
  if (!isValidPassword) {
    throw new APIError(401, "Incorrect password");
  }

  // 5️⃣ Generate tokens
  const accessToken = generateAccessToken(admin._id);
  const refreshToken = generateRefreshToken(admin._id);

  // 6️⃣ Store hashed refresh token
  const hashedRefresh = await bcrypt.hash(refreshToken, 10);
  admin.refreshToken = hashedRefresh;
  await admin.save();

  // 7️⃣ Send refresh token in cookie
  res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS);

  res.status(200).json({
    message: "Login successful",
    accessToken,
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      contact: admin.contact,
    }
  });
});
const logout = asyncHandler(async (req, res) => {
  const { adminId } = req.body;

  if (!adminId) {
    throw new APIError(400, "Admin ID is required");
  }

  // 1️⃣ Find admin
  const admin = await Admin.findById(adminId);
  if (!admin) {
    throw new APIError(404, "Admin not found");
  }

  // 2️⃣ Remove refresh token from DB
  admin.refreshToken = null;
  await admin.save();

  // 3️⃣ Clear cookie
  res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS);

  res.status(200).json({
    message: "Logout successful"
  });
});


const studentSignup = asyncHandler(async(req,res)=>{
const { name, email, contact, password, registrationNo} = req.body || {};

  // 1️⃣ Presence checks
  if (!name || !email || !contact || !password || !registrationNo) {
    throw new APIError(400, "Missing required field");
  }

  // 2️⃣ Format checks
  if (!EMAIL_RE.test(email)) {
    throw new APIError(400, "Invalid email format");
  }
  if (!CONTACT_RE.test(contact)) {
    throw new APIError(400, "Invalid contact format");
  }
  if (password.length < PASSWORD_MIN) {
    throw new APIError(400, `Password must be at least ${PASSWORD_MIN} characters`);
  }

  const existingAdmin= await Student.exists({name:name,
    email:email,
    contact:contact
  })
if(existingAdmin){
    throw new APIError(409,"Admin already exists") 
}
    const hashedPassword = await bcrypt.hash(password, 10)

    // 4️⃣ Create new admin
    const student = new Student({
      name,
      email,
      contact,
      password: hashedPassword,
      registationNo:registrationNo
    });
    await student.save();

    // 5️⃣ Generate tokens
    const accessToken = generateAccessToken(student._id);
    const refreshToken = generateRefreshToken(student._id);

    // Store hashed refresh token in DB
    student.refreshToken = refreshToken;
    await student.save();

    res.status(201).json({
      message: "Admin created successfully."
    });
  

    // 9️⃣ Handle other errors (including our custom gym duplicate error)
    if (err instanceof APIError) {
      throw err;
    }
    throw err;
});
const studentLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  // 1️⃣ Validate input
  if (!email || !password) {
    throw new APIError(400, "Email and password are required");
  }

  if (!EMAIL_RE.test(email)) {
    throw new APIError(400, "Invalid email format");
  }

  // 2️⃣ Find student
  const student = await Student.findOne({ email });
  if (!student) {
    throw new APIError(404, "Student not found");
  }

  // 3️⃣ Compare password using model method
  const isCorrect = await student.isPasswordCorrect(password);
  if (!isCorrect) {
    throw new APIError(401, "Incorrect password");
  }

  // 4️⃣ Generate tokens
  const accessToken = generateAccessToken(student._id);
  const refreshToken = generateRefreshToken(student._id);

  // 5️⃣ Hash and store refresh token
  const hashedRefresh = await bcrypt.hash(refreshToken, 10);
  student.refreshToken = hashedRefresh;
  await student.save();

  // 6️⃣ Send cookie
  res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS);

  // 7️⃣ Response
  res.status(200).json({
    message: "Login successful",
    accessToken,
    student: {
      id: student._id,
      name: student.name,
      email: student.email,
      contact: student.contact,
      registrationNo: student.registrationNo,
    }
  });
});

// -----------------------------------------
// STUDENT LOGOUT
// -----------------------------------------
const studentLogout = asyncHandler(async (req, res) => {
  const { studentId } = req.body;

  if (!studentId) {
    throw new APIError(400, "Student ID is required");
  }

  const student = await Student.findById(studentId);
  if (!student) {
    throw new APIError(404, "Student not found");
  }

  // Remove refresh token from DB
  student.refreshToken = null;
  await student.save();

  // Clear cookie
  res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS);

  res.status(200).json({
    message: "Logout successful",
  });
});
export {signup, login,logout, studentSignup, studentLogin,studentLogout}