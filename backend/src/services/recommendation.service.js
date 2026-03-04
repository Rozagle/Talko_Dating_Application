import User from '../models/User.js';
import redisClient from '../lib/redis.js';
import FriendRequest from '../models/FriendRequest.js';

const CACHE_TTL = 300; 

export class RecommendationService {
  static async getRecommendedUsers(userId, query = {}) {
    const cacheKey = `recs:${userId}:${JSON.stringify(query)}`;

    let cached = null;
    if (redisClient) {
      cached = await redisClient.get(cacheKey);
    }
    if (cached) return JSON.parse(cached);

    const currentUser = await User.findById(userId);
    if (!currentUser) throw new Error('User not found');

    const excludeIds = await this.getExcludeIds(userId);

    let matchQuery = {
      _id: { $nin: excludeIds },
      isOnboarding: true,
      geoCoords: { $exists: true }
    };

    if (query.interestedIn && query.interestedIn !== "Everyone") {
      matchQuery.gender = query.interestedIn;
    }
    
    if (query.minAge || query.maxAge) {
      matchQuery.age = {};
      if (query.minAge) matchQuery.age.$gte = Number(query.minAge);
      if (query.maxAge) matchQuery.age.$lte = Number(query.maxAge);
    }

    if (query.minHeight || query.maxHeight) {
      matchQuery.height = {};
      if (query.minHeight) matchQuery.height.$gte = Number(query.minHeight);
      if (query.maxHeight) matchQuery.height.$lte = Number(query.maxHeight);
    }

    if (query.minWeight || query.maxWeight) {
      matchQuery.weight = {};
      if (query.minWeight) matchQuery.weight.$gte = Number(query.minWeight);
      if (query.maxWeight) matchQuery.weight.$lte = Number(query.maxWeight);
    }

    if (query.onlyVerified === 'true') {
      matchQuery.isVerified = true;
    }

    const arrayFilters = [
      { queryKey: 'countries', dbKey: 'location' },
      { queryKey: 'nationalities', dbKey: 'nationality' },
      { queryKey: 'languages', dbKey: 'language' },
      { queryKey: 'ethnicity', dbKey: 'ethnicity' },
      { queryKey: 'goals', dbKey: 'relationshipGoal' },
      { queryKey: 'coreValues', dbKey: 'coreValue' },
      { queryKey: 'education', dbKey: 'education' },
      { queryKey: 'maritalStatus', dbKey: 'maritalStatus' },
      { queryKey: 'children', dbKey: 'children' },
      { queryKey: 'pets', dbKey: 'pets' },
      { queryKey: 'drinking', dbKey: 'drinking' },
      { queryKey: 'smoking', dbKey: 'smoking' },
      { queryKey: 'orientation', dbKey: 'orientation' },
      { queryKey: 'zodiac', dbKey: 'zodiac' },
      { queryKey: 'religion', dbKey: 'religion' },
      { queryKey: 'interests', dbKey: 'interests' }
    ];

    arrayFilters.forEach(({ queryKey, dbKey }) => {
      if (query[queryKey]) {
        const values = Array.isArray(query[queryKey]) ? query[queryKey] : [query[queryKey]];
        if (values.length > 0) {
          matchQuery[dbKey] = { $in: values }; 
        }
      }
    });

    const page = Math.max(parseInt(query.page) || 1, 1); 
    const limit = Math.min(parseInt(query.limit) || 500, 1000); 
    const skip = (page - 1) * limit;

    const pipeline = [];

    if (
      query.isNearMe === 'true' &&
      currentUser.geoCoords &&
      currentUser.geoCoords.coordinates[0] !== 0
    ) {
      pipeline.push({
        $geoNear: {
          near: currentUser.geoCoords,
          distanceField: "distance",
          maxDistance: (query.distanceKm || 50) * 1000,
          query: matchQuery,
          spherical: true
        }
      });
    } else {
      pipeline.push({ $match: matchQuery });
    }

    
    const poolSize = skip + limit + 300;
    pipeline.push({ $limit: poolSize });

    pipeline.push({
      $addFields: {
        ageSimilarity: { $abs: { $subtract: ["$age", currentUser.age || 25] } }
      }
    });

    pipeline.push({
      $addFields: {
        score: {
          $add: [
            { $multiply: [{ $ifNull: ["$distance", 999999] }, -0.4] },
            { $multiply: [{ $size: { $setIntersection: ["$interests", currentUser.interests || []] } }, 18] },
            { $multiply: [{ $size: { $setIntersection: ["$coreValue", currentUser.coreValue || []] } }, 22] },
            { $cond: [{ $eq: ["$relationshipGoal", currentUser.relationshipGoal] }, 30, 0] },
            { $multiply: [{ $subtract: [100, "$ageSimilarity"] }, 0.15] }
          ]
        }
      }
    });

    // Apply sorting and pagination
    pipeline.push({ $sort: { score: -1, _id: 1 } }); 
    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: limit });

    pipeline.push({
      $project: {
        fullname: 1, profilePicture: 1, age: 1, bio: 1, distance: 1,
        interests: 1, relationshipGoal: 1, gender: 1, zodiac: 1, location: 1, score: 1,
        height: 1, weight: 1, pronouns: 1, orientation: 1, maritalStatus: 1,
        religion: 1, ethnicity: 1, children: 1, pets: 1, coreValue: 1, isVerified: 1,
        drinking: 1, smoking: 1, education: 1, language: 1, learningLanguages: 1, nationality: 1,
        latitude: 1, longitude: 1, geoCoords: 1 
      }
    });

    const users = await User.aggregate(pipeline);

    if (redisClient) {
      await redisClient.set(cacheKey, JSON.stringify(users), { EX: CACHE_TTL });
    }

    return users;
  }

  static async getExcludeIds(userId) {
    const [userDoc, requests] = await Promise.all([
      User.findById(userId).select('friends passedUsers'), 
      FriendRequest.find({ $or: [{ requester: userId }, { recipient: userId }] })
    ]);

    const exclude = [
      userId, 
      ...(userDoc?.friends || []),
      ...(userDoc?.passedUsers || []) 
    ];
    
    requests.forEach(r => {
      const other =
        r.requester.toString() === userId.toString()
          ? r.recipient
          : r.requester;

      if (!exclude.includes(other)) exclude.push(other);
    });

    return exclude;
  }
}