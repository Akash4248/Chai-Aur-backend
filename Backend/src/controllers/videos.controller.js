import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apierror } from "../utils/ApiError.js";
import { Video } from "../models/video.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { apiResponse } from "../utils/ApiResponse.js";

const getAllVideos = asyncHandler(async (req, res) => {
    const {
        page = 1,
        limit = 10,
        query = "",
        sortBy = "createdAt",
        sortType = "desc",
        userId,
    } = req.query;

    const pageNumber = Math.max(Number(page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const filters = {};

    if (query?.trim()) {
        filters.$or = [
            { title: { $regex: query.trim(), $options: "i" } },
            { description: { $regex: query.trim(), $options: "i" } },
        ];
    }

    if (userId) {
        if (!mongoose.isValidObjectId(userId)) {
            throw new apierror(400, "Invalid userId provided");
        }
        filters.owner = userId;
    }

    const ownerFilter = filters.owner?.toString();
    if (!req.user?._id || (ownerFilter && req.user._id.toString() !== ownerFilter)) {
        filters.ispublished = true;
    }

    const sortOrder = sortType === "asc" ? 1 : -1;
    const sort = { [sortBy]: sortOrder };

    const [videos, total] = await Promise.all([
        Video.find(filters)
            .sort(sort)
            .skip((pageNumber - 1) * pageSize)
            .limit(pageSize)
            .lean(),
        Video.countDocuments(filters),
    ]);

    return res.status(200).json(
        new apiResponse(
            200,
            {
                results: videos,
                pagination: {
                    page: pageNumber,
                    limit: pageSize,
                    total,
                    totalPages: Math.ceil(total / pageSize),
                },
            },
            "Videos fetched successfully",
        ),
    );
});

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description } = req.body;
    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to publish a video");
    }
    if (!title?.trim() || !description?.trim()) {
        throw new apierror(400, "Title and description are required");
    }

    const videoLocalPath =
        req.files?.video?.[0]?.path ||
        req.files?.videoFile?.[0]?.path ||
        req.file?.path;
    const thumbnailLocalPath =
        req.files?.thumbnail?.[0]?.path ||
        req.files?.thumbnailFile?.[0]?.path ||
        null;

    if (!videoLocalPath) {
        throw new apierror(400, "Video file is required");
    }
    if (!thumbnailLocalPath) {
        throw new apierror(400, "Thumbnail file is required");
    }

    const [uploadedVideo, uploadedThumbnail] = await Promise.all([
        uploadOnCloudinary(videoLocalPath),
        uploadOnCloudinary(thumbnailLocalPath),
    ]);

    if (!uploadedVideo?.url) {
        throw new apierror(500, "Failed to upload video file");
    }
    if (!uploadedThumbnail?.url) {
        throw new apierror(500, "Failed to upload thumbnail file");
    }

    const createdVideo = await Video.create({
        title: title.trim(),
        description: description.trim(),
        videofile: uploadedVideo.url,
        thumbnail: uploadedThumbnail.url,
        duration: uploadedVideo.duration,
        ispublished: true,
        owner: req.user._id,
    });

    return res
        .status(201)
        .json(new apiResponse(201, createdVideo, "Video created successfully"));
});

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!mongoose.isValidObjectId(videoId)) {
        throw new apierror(400, "Invalid videoId provided");
    }
    
    const video = await Video.findById(videoId).lean();
    if (!video) {
        throw new apierror(404, "Video not found");
    }

    return res
        .status(200)
        .json(new apiResponse(200, video, "Video fetched successfully"));
});

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { title, description } = req.body;

    if (!mongoose.isValidObjectId(videoId)) {
        throw new apierror(400, "Invalid videoId provided");
    }

    const updatePayload = {};
    if (title?.trim()) {
        updatePayload.title = title.trim();
    }
    if (description?.trim()) {
        updatePayload.description = description.trim();
    }

    let newThumbnailUrl;
    const thumbnailLocalPath =
        req.files?.thumbnail?.[0]?.path || req.file?.path || null;

    if (thumbnailLocalPath) {
        const thumbnailUpload = await uploadOnCloudinary(thumbnailLocalPath);
        if (!thumbnailUpload?.url) {
            throw new apierror(500, "Failed to upload new thumbnail");
        }
        newThumbnailUrl = thumbnailUpload.url;
        updatePayload.thumbnail = newThumbnailUrl;
    }

    if (Object.keys(updatePayload).length === 0) {
        throw new apierror(400, "No updateable fields supplied");
    }

    const video = await Video.findOneAndUpdate(
        { _id: videoId, owner: req.user?._id },
        { $set: updatePayload },
        { new: true, runValidators: true },
    ).lean();

    if (!video) {
        throw new apierror(
            404,
            "Video not found or you are not authorized to update it",
        );
    }

    return res
        .status(200)
        .json(new apiResponse(200, video, "Video updated successfully"));
});

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!mongoose.isValidObjectId(videoId)) {
        throw new apierror(400, "Invalid videoId provided");
    }

    const deletedVideo = await Video.findOneAndDelete({
        _id: videoId,
        owner: req.user?._id,
    }).lean();

    if (!deletedVideo) {
        throw new apierror(
            404,
            "Video not found or you are not authorized to delete it",
        );
    }

    return res
        .status(200)
        .json(new apiResponse(200, deletedVideo, "Video deleted successfully"));
});

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!mongoose.isValidObjectId(videoId)) {
        throw new apierror(400, "Invalid videoId provided");
    }

    const video = await Video.findOne({
        _id: videoId,
        owner: req.user?._id,
    });

    if (!video) {
        throw new apierror(
            404,
            "Video not found or you are not authorized to update it",
        );
    }

    video.ispublished = !video.ispublished;
    await video.save();

    return res.status(200).json(
        new apiResponse(
            200,
            { ispublished: video.ispublished, id: video._id },
            "Video publish status toggled successfully",
        ),
    );
});

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus,
}