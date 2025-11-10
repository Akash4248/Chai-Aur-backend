import mongoose from "mongoose";
import { Tweet } from "../models/tweets.model.js";
import { apierror } from "../utils/ApiError.js";
import { apiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createTweet = asyncHandler(async (req, res) => {
    const { content } = req.body;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to create tweets");
    }

    if (!content?.trim()) {
        throw new apierror(400, "Tweet content is required");
    }

    const tweet = await Tweet.create({
        owner: req.user._id,
        content: content.trim(),
    });

    return res
        .status(201)
        .json(new apiResponse(201, tweet, "Tweet created successfully"));
});

const getUserTweets = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
        throw new apierror(400, "Invalid userId provided");
    }

    const tweets = await Tweet.find({ owner: userId })
        .sort({ createdAt: -1 })
        .lean();

    return res
        .status(200)
        .json(
            new apiResponse(
                200,
                { results: tweets, count: tweets.length },
                "Tweets fetched successfully",
            ),
        );
});

const updateTweet = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;
    const { content } = req.body;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to update tweets");
    }

    if (!mongoose.isValidObjectId(tweetId)) {
        throw new apierror(400, "Invalid tweetId provided");
    }

    if (!content?.trim()) {
        throw new apierror(400, "Tweet content is required");
    }

    const tweet = await Tweet.findOneAndUpdate(
        { _id: tweetId, owner: req.user._id },
        { $set: { content: content.trim() } },
        { new: true, runValidators: true },
    ).lean();

    if (!tweet) {
        throw new apierror(
            404,
            "Tweet not found or you are not authorized to update it",
        );
    }

    return res
        .status(200)
        .json(new apiResponse(200, tweet, "Tweet updated successfully"));
});

const deleteTweet = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to delete tweets");
    }

    if (!mongoose.isValidObjectId(tweetId)) {
        throw new apierror(400, "Invalid tweetId provided");
    }

    const tweet = await Tweet.findOneAndDelete({
        _id: tweetId,
        owner: req.user._id,
    }).lean();

    if (!tweet) {
        throw new apierror(
            404,
            "Tweet not found or you are not authorized to delete it",
        );
    }

    return res
        .status(200)
        .json(new apiResponse(200, tweet, "Tweet deleted successfully"));
});

export { createTweet, getUserTweets, updateTweet, deleteTweet };
