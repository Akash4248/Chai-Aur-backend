import { app } from "./src/server.js";

app.listen('error',(error)=>{
    console.log('something went wrong',error);
})