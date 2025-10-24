import mongoose  from "mongoose";
import mongooseAggregatepaginate from 'mongoose-aggregate-paginate-v2'

const likesSchema = mongoose.Schema({
    Comment:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'comments'
    }
    ,video:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Video'
    },tweet:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Tweets'
    }
},
{
    timestamps:true
})

export const likes = mongoose.model('likes',likesSchema)