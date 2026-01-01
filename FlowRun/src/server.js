import express, { urlencoded } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config({
  path: './.env'
})
import axios from 'axios'


const app = express()
app.use(cors({
    origin:process.env.CORS_ORIGIN
}))

app.use(express.json())
app.use(urlencoded({extended:true}))

// POST route
app.post('/api/run', async (req, res) => {
  const apiList = req.body; // array of API calls
  const results = [];
    console.log(req.body)
  for (let i = 0; i < apiList.length; i++) {
    const api = apiList[i];
    try {
      const response = await axios({
        method: api.method || 'GET',
        url: api.url,
        data: api.data || null
      });
      results.push({
        step: i + 1,
        url: api.url,
        status: response.status,
        data: response.data
      });
    } catch (error) {
      results.push({
        step: i + 1,
        url: api.url,
        status: error.response ? error.response.status : 'Failed',
        error: error.message
      });
    }
  }
  console.log(results)

  res.json({ results });
});



app.listen(process.env.PORT||8000,()=>{
    console.log('app is listening to port ',8000);
    
})


export {app}