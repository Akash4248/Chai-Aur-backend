import { Router } from "express";
import {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist,
} from "../controllers/playlist.controller.js";
import { verifyJwt } from "../middlewares/auth.middlewaer.js";

const router = Router();

// Public routes
router.get("/user/:userId", getUserPlaylists);
router.get("/:playlistId", getPlaylistById);

// Protected routes
router.post("/", verifyJwt, createPlaylist);
router.patch("/:playlistId", verifyJwt, updatePlaylist);
router.delete("/:playlistId", verifyJwt, deletePlaylist);
router.post("/:playlistId/video/:videoId", verifyJwt, addVideoToPlaylist);
router.delete(
    "/:playlistId/video/:videoId",
    verifyJwt,
    removeVideoFromPlaylist,
);

export default router;


