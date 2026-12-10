import app from "./src/app.js"
import { connectedToDb } from "./src/config/db.js";

connectedToDb();
app.listen(3000,()=>{
    console.log("Auth server is running on port 3000");
})