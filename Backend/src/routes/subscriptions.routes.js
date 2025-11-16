import { Router } from "express";
import {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels,
} from "../controllers/subscriptions.controller.js";
import { verifyJwt } from "../middlewares/auth.middlewaer.js";

const router = Router();

// Public routes
router.get("/channel/:channelId/subscribers", getUserChannelSubscribers);
router.get("/user/:subscriberId", getSubscribedChannels);

// Protected route
router.post("/toggle/:channelId", verifyJwt, toggleSubscription);

export default router;


