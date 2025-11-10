import { isValidObjectId } from "mongoose";
import { Like } from "../models/likes.model.js";
import { apierror } from "../utils/ApiError.js";
import { apiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const toggleVideoLike = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to like a video");
    }

    if (!isValidObjectId(videoId)) {
        throw new apierror(400, "Invalid videoId provided");
    }

    const existing = await Like.findOne({
        video: videoId,
        likedBy: req.user._id,
    });

    if (existing) {
        await existing.deleteOne();
        return res
            .status(200)
            .json(new apiResponse(200, { liked: false }, "Video unliked"));
    }

    await Like.create({
        video: videoId,
        likedBy: req.user._id,
    });

    return res
        .status(201)
        .json(new apiResponse(201, { liked: true }, "Video liked"));
});

const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.params;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to like a comment");
    }

    if (!isValidObjectId(commentId)) {
        throw new apierror(400, "Invalid commentId provided");
    }

    const existing = await Like.findOne({
        comment: commentId,
        likedBy: req.user._id,
    });

    if (existing) {
        await existing.deleteOne();
        return res
            .status(200)
            .json(new apiResponse(200, { liked: false }, "Comment unliked"));
    }

    await Like.create({
        comment: commentId,
        likedBy: req.user._id,
    });

    return res
        .status(201)
        .json(new apiResponse(201, { liked: true }, "Comment liked"));
});

const toggleTweetLike = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to like a tweet");
    }

    if (!isValidObjectId(tweetId)) {
        throw new apierror(400, "Invalid tweetId provided");
    }

    const existing = await Like.findOne({
        tweet: tweetId,
        likedBy: req.user._id,
    });

    if (existing) {
        await existing.deleteOne();
        return res
            .status(200)
            .json(new apiResponse(200, { liked: false }, "Tweet unliked"));
    }

    await Like.create({
        tweet: tweetId,
        likedBy: req.user._id,
    });

    return res
        .status(201)
        .json(new apiResponse(201, { liked: true }, "Tweet liked"));
});

const getLikedVideos = asyncHandler(async (req, res) => {
    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to fetch likes");
    }

    const likedVideos = await Like.find({
        likedBy: req.user._id,
        video: { $ne: null },
    })
        .populate({
            path: "video",
            populate: { path: "owner", select: "username avatar" },
        })
        .lean();

    const videos = likedVideos
        .map((entry) => entry.video)
        .filter(Boolean);

    return res
        .status(200)
        .json(
            new apiResponse(
                200,
                { results: videos, count: videos.length },
                "Liked videos fetched successfully",
            ),
        );
});

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos,
};