import { Router } from "express";
import {  
   
    login,
  logout,
  signup,
  studentLogin,
  studentLogout,
  studentSignup,
  
} from "../controller/auth.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

// auth.routes.js
const userRouter = Router();

// Public routes
userRouter.route('/signup').post(signup)
userRouter.route('/login').post(login)
userRouter.route('/logout').post(logout)
userRouter.route('/studentSignup').post(studentSignup)
userRouter.route('/studentLogin').post(studentLogin)
userRouter.route('/studentLogout').post(studentLogout)
export { userRouter };