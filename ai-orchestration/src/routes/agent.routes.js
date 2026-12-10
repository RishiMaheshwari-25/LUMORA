import {Router} from "express"
import agent from "../agents/code.agent.js";
const agentRouter=Router();

// Writes text as one SSE frame (every line needs its own "data:" prefix)
const sse=(text)=>`${String(text).replace(/\n+$/,"").split("\n").map((l)=>`data:${l}`).join("\n")}\n\n`

// The final assistant message is the last AI message that has no tool calls
function finalAnswer(messages=[]){
    for(let i=messages.length-1;i>=0;i--){
        const m=messages[i]
        const type=m.type ?? m._getType?.()
        if(type!=="ai" || m.tool_calls?.length) continue
        const c=m.content
        const text=typeof c==="string" ? c : Array.isArray(c) ? c.map((p)=>p?.text ?? "").join("") : ""
        if(text.trim()) return text
    }
    return ""
}

agentRouter.post("/invoke",async(req,res)=>{
    try{
     const {message,projectId}=req.body;
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
    });
     const writer=(text)=>res.write(sse(text))
     const response=await agent.stream({messages:[{
        role:"user",
        content: message
     }]
    },
    {
    context:{
             projectId,
             writer
        },
    streamMode:["custom","values"]
    }

);
 let lastState
 for await(const [mode,chunk] of response){
    if(mode==="custom"){
        console.log(chunk);
        res.write(sse(chunk))
    }
    else if(mode==="values"){
        lastState=chunk
    }
 }

 const answer=finalAnswer(lastState?.messages)
 if(answer) res.write(sse(answer))
 res.end()
    }
    catch(err){
      console.error("Error invoking agent:",err)
      if(res.headersSent){
        res.write(sse(`Error: ${err?.message || "Failed to invoke agent"}`))
        res.end()
      }
      else{
        res.status(500).json({
          error:"Failed to invoke agent"
        })
      }
    }
})

export default agentRouter;
