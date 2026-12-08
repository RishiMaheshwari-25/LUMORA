import "dotenv/config"
import {ChatGoogle} from "@langchain/google"
import { listFiles,readFiles,updateFiles } from "./tools.js";
import { createAgent } from "langchain";

const model = new ChatGoogle({
    model: "gemini-3.5-flash-lite",
    temperature: 0,
    apiKey: process.env.GEMINI_API_KEY
});
const agent=createAgent({
    model,
    tools:[listFiles,readFiles,updateFiles]
})
await agent.invoke({
    messages:[
        {
            role: "user",
            content :"create the simple snake game  in the project using react and css"
        }
    ]
})