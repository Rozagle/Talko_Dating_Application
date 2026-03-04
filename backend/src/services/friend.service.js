import User from '../models/User.js';
import FriendRequest from '../models/FriendRequest.js';

export class FriendService {

  static async sendFriendRequest(requesterId, recipientId) {
    if (requesterId.toString() === recipientId.toString()) {
      throw new Error("You cannot send a friend request to yourself.");
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) throw new Error("User not found.");

    const existing = await FriendRequest.findOne({
      $or: [
        { requester: requesterId, recipient: recipientId },
        { requester: recipientId, recipient: requesterId }
      ]
    });

    if (existing) {
      if (existing.status === 'pending') 
        throw new Error("A friend request has already been sent to this user.");
      
      if (existing.status === 'accepted') 
        throw new Error("You are already connected with this user.");
      
      if (existing.status === 'rejected') 
        throw new Error("You cannot send a friend request to this user."); 
    }

    const request = new FriendRequest({ requester: requesterId, recipient: recipientId });
    await request.save();

    return { message: "Friend request sent successfully." };
  }

  static async acceptFriendRequest(currentUserId, requesterId) {
    const request = await FriendRequest.findOne({
      requester: requesterId,
      recipient: currentUserId,
      status: "pending"
    });

    if (!request) throw new Error("Friend request not found.");

    request.status = "accepted";
    await request.save();

    await User.updateOne(
      { _id: currentUserId },
      { $addToSet: { friends: requesterId } }
    );

    await User.updateOne(
      { _id: requesterId },
      { $addToSet: { friends: currentUserId } }
    );

    return { message: "Friend request accepted." };
  }

  static async rejectFriendRequest(currentUserId, requesterId) {
    const request = await FriendRequest.findOne({
      requester: requesterId,
      recipient: currentUserId,
      status: "pending"
    });

    if (!request) throw new Error("Friend request not found.");

    request.status = "rejected";
    await request.save();

    return { message: "Friend request rejected." };
  }

  static async getIncomingRequests(userId) {
    return await FriendRequest.find({ recipient: userId, status: "pending" })
      .populate("requester", "fullname profilePicture location age");
  }

  static async getOutgoingRequests(userId) {
    return await FriendRequest.find({ requester: userId, status: "pending" })
      .populate("recipient", "fullname profilePicture location age");
  }
}