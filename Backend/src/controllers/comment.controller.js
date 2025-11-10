import mongoose from "mongoose";
import { Comment } from "../models/comments.model.js";
import { apierror } from "../utils/ApiError.js";
import { apiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getVideoComments = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    if (!mongoose.isValidObjectId(videoId)) {
        throw new apierror(400, "Invalid videoId provided");
    }

    const pageNumber = Math.max(Number(page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const filters = { video: videoId };

    const [comments, total] = await Promise.all([
        Comment.find(filters)
            .sort({ createdAt: -1 })
            .skip((pageNumber - 1) * pageSize)
            .limit(pageSize)
            .populate("owner", "username avatar")
            .lean(),
        Comment.countDocuments(filters),
    ]);

    return res.status(200).json(
        new apiResponse(
            200,
            {
                results: comments,
                pagination: {
                    page: pageNumber,
                    limit: pageSize,
                    total,
                    totalPages: Math.ceil(total / pageSize),
                },
            },
            "Comments fetched successfully",
        ),
    );
});

const addComment = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { content } = req.body;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to add comments");
    }

    if (!mongoose.isValidObjectId(videoId)) {
        throw new apierror(400, "Invalid videoId provided");
    }

    if (!content?.trim()) {
        throw new apierror(400, "Comment content is required");
    }

    const comment = await Comment.create({
        video: videoId,
        owner: req.user._id,
        content: content.trim(),
    });

    return res
        .status(201)
        .json(new apiResponse(201, comment, "Comment added successfully"));
});

const updateComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const { content } = req.body;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to update comments");
    }

    if (!mongoose.isValidObjectId(commentId)) {
        throw new apierror(400, "Invalid commentId provided");
    }

    if (!content?.trim()) {
        throw new apierror(400, "Comment content is required");
    }

    const comment = await Comment.findOneAndUpdate(
        { _id: commentId, owner: req.user._id },
        { $set: { content: content.trim() } },
        { new: true, runValidators: true },
    ).lean();

    if (!comment) {
        throw new apierror(
            404,
            "Comment not found or you are not authorized to update it",
        );
    }

    return res
        .status(200)
        .json(new apiResponse(200, comment, "Comment updated successfully"));
});

const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;

    if (!req.user?._id) {
        throw new apierror(401, "Authentication required to delete comments");
    }

    if (!mongoose.isValidObjectId(commentId)) {
        throw new apierror(400, "Invalid commentId provided");
    }

    const comment = await Comment.findOneAndDelete({
        _id: commentId,
        owner: req.user._id,
    }).lean();

    if (!comment) {
        throw new apierror(
            404,
            "Comment not found or you are not authorized to delete it",
        );
    }

    return res
        .status(200)
        .json(new apiResponse(200, comment, "Comment deleted successfully"));
});

export { getVideoComments, addComment, updateComment, deleteComment };