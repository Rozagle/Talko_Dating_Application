import express from 'express';
import { protectRoute } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.js';
import { updateProfileSchema } from '../validators/user.validator.js';
import { friendRequestSchema } from '../validators/friend.validator.js';
import {
  getRecomendedUsers,
  updateProfile,
  getMyfriends,
  sendFriendRequest,
  acceptFriendRequest,
  getFriendRequest,
  outgoingFriendRequest,
  rejectFriendRequest,
  passUser,
  getCloudinarySignature
} from '../controllers/user.controller.js';
import { upload } from '../middleware/multer.middleware.js';

const router = express.Router();

router.get("/signature", protectRoute, getCloudinarySignature);
router.get("/", protectRoute, getRecomendedUsers);
router.put("/profile", protectRoute, upload.single('profilePicture'), validate(updateProfileSchema, 'body'), updateProfile);
router.get("/friends", protectRoute, getMyfriends);

router.get("/friend-requests/incoming", protectRoute, getFriendRequest);
router.get("/friend-requests/outgoing", protectRoute, outgoingFriendRequest);

router.post("/friend-requests/:id", protectRoute, validate(friendRequestSchema, 'params'), sendFriendRequest);
router.put("/friend-requests/:id/accept", protectRoute, validate(friendRequestSchema, 'params'), acceptFriendRequest);
router.put("/friend-requests/:id/reject", protectRoute, validate(friendRequestSchema, 'params'), rejectFriendRequest);
router.post("/pass/:id", protectRoute, passUser);

export default router;