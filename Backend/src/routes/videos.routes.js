import { Router } from "express";
import {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus,
} from "../controllers/videos.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJwt } from "../middlewares/auth.middlewaer.js";

const router = Router();

// Public routes
router.get("/", getAllVideos);
router.get("/:videoId", getVideoById);

// Protected routes
router.post(
    "/publish",
    verifyJwt,
    upload.fields([
        { name: "video", maxCount: 1 },
        { name: "videoFile", maxCount: 1 },
        { name: "thumbnail", maxCount: 1 },
    ]),
    publishAVideo,
);

router.patch(
    "/:videoId",
    verifyJwt,
    upload.single("thumbnail"),
    updateVideo,
);

router.delete("/:videoId", verifyJwt, deleteVideo);
router.patch("/toggle/publish/:videoId", verifyJwt, togglePublishStatus);

export default router;

