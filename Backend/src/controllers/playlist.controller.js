import mongoose from "mongoose";
import { Playlist } from "../models/Playlists.model.js";
import { apierror } from "../utils/ApiError.js";
import { apiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createPlaylist = asyncHandler(async (req, res) => {
    const { name, description } = req.body;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to create playlists");
    }

    if (!name?.trim()) {
        throw new apierror(400, "Playlist name is required");
    }

    const playlist = await Playlist.create({
        name: name.trim(),
        description: description?.trim(),
        owner: req.user._id,
        videos: [],
    });

    return res
        .status(201)
        .json(new apiResponse(201, playlist, "Playlist created successfully"));
});

const getUserPlaylists = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
        throw new apierror(400, "Invalid userId provided");
    }

    const playlists = await Playlist.find({ owner: userId })
        .sort({ updatedAt: -1 })
        .lean();

    return res
        .status(200)
        .json(
            new apiResponse(
                200,
                { results: playlists, count: playlists.length },
                "Playlists fetched successfully",
            ),
        );
});

const getPlaylistById = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;

    if (!mongoose.isValidObjectId(playlistId)) {
        throw new apierror(400, "Invalid playlistId provided");
    }

    const playlist = await Playlist.findById(playlistId)
        .populate({
            path: "videos",
            populate: { path: "owner", select: "username avatar" },
        })
        .populate("owner", "username avatar")
        .lean();

    if (!playlist) {
        throw new apierror(404, "Playlist not found");
    }

    return res
        .status(200)
        .json(new apiResponse(200, playlist, "Playlist fetched successfully"));
});

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to update playlists");
    }

    if (!mongoose.isValidObjectId(playlistId) || !mongoose.isValidObjectId(videoId)) {
        throw new apierror(400, "Invalid playlistId or videoId provided");
    }

    const playlist = await Playlist.findOneAndUpdate(
        { _id: playlistId, owner: req.user._id },
        { $addToSet: { videos: videoId } },
        { new: true },
    )
        .populate("videos")
        .lean();

    if (!playlist) {
        throw new apierror(
            404,
            "Playlist not found or you are not authorized to update it",
        );
    }

    return res.status(200).json(
        new apiResponse(
            200,
            playlist,
            "Video added to playlist successfully",
        ),
    );
});

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to update playlists");
    }

    if (!mongoose.isValidObjectId(playlistId) || !mongoose.isValidObjectId(videoId)) {
        throw new apierror(400, "Invalid playlistId or videoId provided");
    }

    const playlist = await Playlist.findOneAndUpdate(
        { _id: playlistId, owner: req.user._id },
        { $pull: { videos: videoId } },
        { new: true },
    )
        .populate("videos")
        .lean();

    if (!playlist) {
        throw new apierror(
            404,
            "Playlist not found or you are not authorized to update it",
        );
    }

    return res.status(200).json(
        new apiResponse(
            200,
            playlist,
            "Video removed from playlist successfully",
        ),
    );
});

const deletePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to delete playlists");
    }

    if (!mongoose.isValidObjectId(playlistId)) {
        throw new apierror(400, "Invalid playlistId provided");
    }

    const playlist = await Playlist.findOneAndDelete({
        _id: playlistId,
        owner: req.user._id,
    }).lean();

    if (!playlist) {
        throw new apierror(
            404,
            "Playlist not found or you are not authorized to delete it",
        );
    }

    return res
        .status(200)
        .json(new apiResponse(200, playlist, "Playlist deleted successfully"));
});

const updatePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;
    const { name, description } = req.body;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to update playlists");
    }

    if (!mongoose.isValidObjectId(playlistId)) {
        throw new apierror(400, "Invalid playlistId provided");
    }

    const updatePayload = {};
    if (name?.trim()) {
        updatePayload.name = name.trim();
    }
    if (description !== undefined) {
        updatePayload.description = description?.trim();
    }

    if (Object.keys(updatePayload).length === 0) {
        throw new apierror(400, "No updateable fields supplied");
    }

    const playlist = await Playlist.findOneAndUpdate(
        { _id: playlistId, owner: req.user._id },
        { $set: updatePayload },
        { new: true, runValidators: true },
    ).lean();

    if (!playlist) {
        throw new apierror(
            404,
            "Playlist not found or you are not authorized to update it",
        );
    }

    return res
        .status(200)
        .json(new apiResponse(200, playlist, "Playlist updated successfully"));
});

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist,
};
