import { Router } from "express";
import {
    getVideoComments,
    addComment,
    updateComment,
    deleteComment,
} from "../controllers/comment.controller.js";
import { verifyJwt } from "../middlewares/auth.middlewaer.js";

const router = Router();

// Public route
router.get("/video/:videoId", getVideoComments);

// Protected routes
router.post("/video/:videoId", verifyJwt, addComment);
router.patch("/:commentId", verifyJwt, updateComment);
router.delete("/:commentId", verifyJwt, deleteComment);

export default router;


