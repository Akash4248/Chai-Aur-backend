import { Router } from "express";
import {
    toggleVideoLike,
    toggleCommentLike,
    toggleTweetLike,
    getLikedVideos,
} from "../controllers/likes.controller.js";
import { verifyJwt } from "../middlewares/auth.middlewaer.js";

const router = Router();

// All routes require authentication
router.post("/toggle/v/:videoId", verifyJwt, toggleVideoLike);
router.post("/toggle/c/:commentId", verifyJwt, toggleCommentLike);
router.post("/toggle/t/:tweetId", verifyJwt, toggleTweetLike);
router.get("/videos", verifyJwt, getLikedVideos);

export default router;


