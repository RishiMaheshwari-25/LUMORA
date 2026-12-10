import mongoose from "mongoose"
 

export const connectedToDb=async()=>{
    try{
    await mongoose.connect(process.env.MONGO_URI)
    console.log("MongoDb is connected");
}
catch(err){
console.error("MongoDb connection error:",err)
process.exit(1);
    }
}
