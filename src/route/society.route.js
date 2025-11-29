import { Router } from "express";
import { addSociety, deleteSociety } from "../controller/society.controller.js";
const societyRouter = Router()
societyRouter.route('/addSociety').post(addSociety)
societyRouter.route('/removesociety').delete(deleteSociety)

export {societyRouter}