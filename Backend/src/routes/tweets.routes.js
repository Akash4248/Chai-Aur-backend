import { Router } from "express";
import {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet,
} from "../controllers/tweets.controller.js";
import { verifyJwt } from "../middlewares/auth.middlewaer.js";

const router = Router();

// Public route
router.get("/user/:userId", getUserTweets);

// Protected routes
router.post("/", verifyJwt, createTweet);
router.patch("/:tweetId", verifyJwt, updateTweet);
router.delete("/:tweetId", verifyJwt, deleteTweet);

export default router;


