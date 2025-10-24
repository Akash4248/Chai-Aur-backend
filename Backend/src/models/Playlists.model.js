import mongoose, { mongo }  from "mongoose";
import mongooseAggregatepaginate from 'mongoose-aggregate-paginate-v2'

const playlListSchema = mongoose.Schema({
   name:{
    type:String,
    required:true
   },
   description:{
    type:String,
    required:true
   },
   videos:[
    {
        type:mongoose.Schema.Types.ObjectId,
        ref:"Video"
    }
   ],
   owner:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User"
   }
},
{
    timestamps:true
})


export const Tweets= mongoose.model('Tweets',playlListSchema)