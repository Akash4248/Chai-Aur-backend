import mongoose from "mongoose";
import { Subscription } from "../models/subscriptions.model.js";
import { apierror } from "../utils/ApiError.js";
import { apiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const toggleSubscription = asyncHandler(async (req, res) => {
    const { channelId } = req.params;

    if (!req.user?._id) {
        throw new apierror(
            401,
            "Authentication required to manage subscriptions",
        );
    }

    if (!mongoose.isValidObjectId(channelId)) {
        throw new apierror(400, "Invalid channelId provided");
    }

    if (req.user._id.toString() === channelId.toString()) {
        throw new apierror(400, "You cannot subscribe to your own channel");
    }

    const existing = await Subscription.findOne({
        subscriber: req.user._id,
        channel: channelId,
    });

    if (existing) {
        await existing.deleteOne();
        return res.status(200).json(
            new apiResponse(
                200,
                { subscribed: false },
                "Channel unsubscribed successfully",
            ),
        );
    }

    await Subscription.create({
        subscriber: req.user._id,
        channel: channelId,
    });

    return res.status(201).json(
        new apiResponse(
            201,
            { subscribed: true },
            "Channel subscribed successfully",
        ),
    );
});

// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    const { channelId } = req.params;

    if (!mongoose.isValidObjectId(channelId)) {
        throw new apierror(400, "Invalid channelId provided");
    }

    const subscribers = await Subscription.find({ channel: channelId })
        .populate("subscriber", "username avatar")
        .lean();

    return res.status(200).json(
        new apiResponse(
            200,
            {
                results: subscribers.map((entry) => entry.subscriber),
                count: subscribers.length,
            },
            "Channel subscribers fetched successfully",
        ),
    );
});

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params;

    if (!mongoose.isValidObjectId(subscriberId)) {
        throw new apierror(400, "Invalid subscriberId provided");
    }

    const channels = await Subscription.find({ subscriber: subscriberId })
        .populate("channel", "username avatar")
        .lean();

    return res.status(200).json(
        new apiResponse(
            200,
            {
                results: channels.map((entry) => entry.channel),
                count: channels.length,
            },
            "Subscribed channels fetched successfully",
        ),
    );
});

export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels,
};
