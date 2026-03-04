import User from "../models/User.js";
import FriendRequest from "../models/FriendRequest.js";
import { upsertUser } from "../lib/stream.js";
import cloudinary from "../lib/cloudinary.js";
import { RecommendationService } from "../services/recommendation.service.js";
import { validate } from "../middleware/validate.js";
import { updateProfileSchema } from "../validators/user.validator.js";
import { FriendService } from '../services/friend.service.js';
import { friendRequestSchema } from '../validators/friend.validator.js';
import { generateSignature} from "../lib/cloudinary.js";
import redisClient from "../lib/redis.js";

export const getRecomendedUsers = async (req, res) => {
  try {
    const recommendedUsers = await RecommendationService.getRecommendedUsers(
      req.user._id,
      req.query
    );
    res.status(200).json(recommendedUsers);
  } catch (error) {
    console.error("Recommendation Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    let { ...rest } = req.body;
    let profilePicture = req.body.profilePicture; 

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { 
        ...rest, 
        profilePicture,
        isOnboarding: true,
        geoCoords: rest.latitude && rest.longitude ? {
          type: 'Point',
          coordinates: [parseFloat(rest.longitude), parseFloat(rest.latitude)]
        } : undefined
      },
      { new: true, runValidators: true }
    );

    if (updatedUser) {
      await upsertUser({
        id: updatedUser._id,
        name: updatedUser.fullname,
        image: updatedUser.profilePicture,
      });

      if (redisClient) {
        const cacheKeys = await redisClient.keys(`recs:${userId}:*`);
        if (cacheKeys.length > 0) {
          await redisClient.del(cacheKeys); 
        }
      }
    }

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Profile Update Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getMyfriends = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("friends")
      .populate("friends", "fullname profilePicture location age");
    res.status(200).json(user?.friends || []);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const sendFriendRequest = [
  validate(friendRequestSchema),
  async (req, res) => {
    try {

      const result = await FriendService.sendFriendRequest(req.user._id, req.params.id);
      
      if (redisClient) {
        const keys = await redisClient.keys(`recs:${req.user._id}:*`);
        if (keys.length > 0) {
          await redisClient.del(keys);
        }
      }
      
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
];

export const acceptFriendRequest = [
  validate(friendRequestSchema),
  async (req, res) => {
    try {
      const result = await FriendService.acceptFriendRequest(req.user._id, req.params.id);
      
      if (redisClient) {
        const keys = await redisClient.keys(`recs:${req.user._id}:*`);
        if (keys.length > 0) await redisClient.del(keys);
      }

      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
];

export const rejectFriendRequest = [
  validate(friendRequestSchema),
  async (req, res) => {
    try {
      const result = await FriendService.rejectFriendRequest(req.user._id, req.params.id);
      
      if (redisClient) {
        const keys = await redisClient.keys(`recs:${req.user._id}:*`);
        if (keys.length > 0) await redisClient.del(keys);
      }

      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
];

export const getFriendRequest = async (req, res) => {
  try {
    const requests = await FriendService.getIncomingRequests(req.user._id);
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const outgoingFriendRequest = async (req, res) => {
  try {
    const requests = await FriendService.getOutgoingRequests(req.user._id);
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const passUser = async (req, res) => {
  try {

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { passedUsers: req.params.id }
    });
    
    if (redisClient) {
      const keys = await redisClient.keys(`recs:${req.user._id}:*`);
      if (keys.length > 0) await redisClient.del(keys);
    }
    
    res.status(200).json({ message: "User passed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getCloudinarySignature = (req, res) => {
  try {
    const { timestamp, signature } = generateSignature();
    res.status(200).json({ 
      timestamp, 
      signature, 
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY
    });
  } catch (error) {
    res.status(500).json({ message: "Signature generation failed" });
  }
};