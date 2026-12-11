import express from "express"
import morgan from "morgan"
import {createPod} from "./kubernetes/pod.js"
import {createService} from "./kubernetes/service.js"
import {v7 as uuid} from "uuid"
import { createSandboxKey } from "./config/redis.js"
const app=express();
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.get("/api/sandbox/health",(req,res)=>{
    res.status(200).json({
        message:"Sandbox server is running",
        status:"success"
    })
})
app.post("/api/sandbox/start",async(req,res)=>{
    const sandboxId=uuid();
    await Promise.all([
        createPod(sandboxId),
        createService(sandboxId),
        createSandboxKey(sandboxId) 
    ])
    res.status(201).json({
        message:"Sandbox started successfully",
        status:"success",
        sandboxId:sandboxId,
        previewUrl:`http://${sandboxId}.preview.localhost`
    })
})
export default app;