import mongoose  from "mongoose";
import mongooseAggregatepaginate from 'mongoose-aggregate-paginate-v2'

const tweetsSchema = mongoose.Schema({
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    content:{
        type:String,
        required:true
    }
},
{
    timestamps:true
})


export const Tweets= mongoose.model('Tweets',tweetsSchema)