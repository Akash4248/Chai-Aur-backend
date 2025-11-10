import express, { urlencoded } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import userRouter from './routes/user.routes.js';
import videoRouter from './routes/videos.routes.js';
import likeRouter from './routes/likes.routes.js';
import commentRouter from './routes/comments.routes.js';
import playlistRouter from './routes/playlists.routes.js';
import tweetRouter from './routes/tweets.routes.js';
import subscriptionRouter from './routes/subscriptions.routes.js';

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
}));

app.use(express.json({ limit: "16kb" }));
app.use(urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static('public')); // optional: serve files publicly

app.use('/api/v1/users', userRouter);
app.use('/api/v1/videos', videoRouter);
app.use('/api/v1/likes', likeRouter);
app.use('/api/v1/comments', commentRouter);
app.use('/api/v1/playlists', playlistRouter);
app.use('/api/v1/tweets', tweetRouter);
app.use('/api/v1/subscriptions', subscriptionRouter);

export { app };
