import { Router } from "express";
import {userRegister ,userLogin, userLogout, refreshAccessToken, updateCurrentPassword, getCurrentUser, updateAccountDetails, updateAvatar, updatecoverImage, getChannelDetails, getWatchHistory} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJwt } from "../middlewares/auth.middlewaer.js";

const router = Router();

// Route for registration
router.post(
  "/register",
  upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  userRegister
);
//secured Routes
router.post('/login',upload.none(),userLogin)
router.route('/logout').post(verifyJwt,userLogout)
router.post('/refresh-token',refreshAccessToken)
router.patch('/reset-password',verifyJwt,updateCurrentPassword)
router.get('/get-current-user',verifyJwt,getCurrentUser)
router.patch('/updateAccount-details', verifyJwt ,updateAccountDetails)
router.patch('/updateAvatar',verifyJwt,upload.single("avatar"),updateAvatar)
router.patch('/updateCoveImage',verifyJwt,upload.single("coverImage"),updatecoverImage)
router.param("/c/:username",verifyJwt,getChannelDetails)
router.get("/watch-history",verifyJwt,getWatchHistory)



export default router;
