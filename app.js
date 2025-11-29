import express from "express"
import cors from "cors"

const app = express()
app.use(cors({
  origin: true, 
  credentials: true
}));

app.use(express.json());

app.use((err, req, res, next) => {
  console.error(err); // log full error
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});


app.get('/', async(req,res)=>{
    res.send("Working")
})

import { userRouter } from "./src/route/auth.route.js";
app.use('/auth', userRouter)

import { societyRouter } from "./src/route/society.route.js";
app.use('/society', societyRouter)
export default app