import { asyncHandler } from "../utils/asyncHandler.js"
import { apierror } from '../utils/ApiError.js';
import fs from 'fs'
import { Video } from '../models/video.model.js'
import { uploadOnCloudinary , deleteImageonCloudinary} from '../utils/cloudinary.js'
import { apiResponse } from "../utils/ApiResponse.js";
import { access, accessSync } from "fs";
import jwt from 'jsonwebtoken'
import mongoose from "mongoose";


const getAllVideos = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query
    //TODO: get all videos based on query, sort, pagination

})

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description} = req.body
    // TODO: get videio, upload to cloudinary, create video
    if(!req.user?._id) throw new apierror(400,"user is not found! jwt verification required!")
    const videolocalpath = req.file;
    if(!videolocalpath) throw new apierror(400,"Video is Required! (no Video Found )");
    const video=await uploadOnCloudinary(videolocalpath);
    console.log(video.url);
    if(!video.url) throw new apierror(500,"Failed to upload the video to cloudinary");
   const createdVideo =await  Video.create({
        title:title,
        description:description,
        videofile:video?.url,
        duration:video?.duration,
        ispublished:true,
        owner:req.user?._id
    })

    if(!createdVideo) throw new apierror(500,"Video file creation failed!");
   return res.status(201).json(
        new apiResponse(201,video.url,"Video Created Successfully")
    )

})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: get video by id
    if(!videoId) throw new apierror(400,"video Id  feild is empty!")
    const videourl=await Video.findById(videoId);
    if(!videourl) throw new apierror(500,"Failed to fetch video url");
    return res.status(200).
    json(
        new apiResponse(200,videourl.url,"Video successfully fetched")
    )

})

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    //TODO: update video details like title, description, thumbnail
    const {title,description} = req.body;
    const thumbnail = req.file;
    if(!videoId) throw new apierror(400,"Video id is required for updating the video")
    const video =await Video.findById(videoId);
    if(!video) throw new apierror(500,"failed to find the video ! cannot update try again later");
    if(title)
    video.title= title;
    else console.log("no title is detected!")
     if(description)
        video.description=description;
    else console.log("no description detected")
    if(thumbnail)
    {
        thumbnailoncloud=uploadOnCloudinary(thumbnail);
        if(!thumbnailoncloud) throw new apierror(500,"failed to update the thumbnail on cloudinary")
        video.thumbnail=thumbnailoncloud.url
    }
    else console.log("no thumbnail file is found!")
    return res.status(202)
    .json(
        new apiResponse(200,video.url,"Video updated Successfully!")
    )

})

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: delete video
    if(!videoId) throw new apierror(400,"Video id is required to delete a video!")
        const video = await Video.findById(videoId)
    if(!video) throw new apierror(400,"Failed to fetch the video or invlaid video Id")
    const isdeleted =    await Video.deleteOne(video._id)
    if(!isdeleted)  return res.status(500).json(new apiResponse(500,isdeleted,"falied to delete the video record!"))
        
    return res.status(200).json(
    new apiResponse(200,isdeleted,"Video deleted successfully!"))
})

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
     if(!videoId) throw new apierror(400,"Video id is required to update the status of a video!")
        const video = await Video.findById(videoId)
    if(!video) throw new apierror(400,"falied to fetch the video or invalid Video Id")
        video.ispublished=!video.ispublished;
    return res.status(200).json(
        new apiResponse(200,video,"Successfully toggled the published state")
    )

})

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}