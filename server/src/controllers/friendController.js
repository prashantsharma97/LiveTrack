
const User = require("../models/User");
const FriendRequest = require("../models/FriendRequest");
const Friendship = require("../models/Friendship");

// SEARCH USERS
exports.searchUsers = async (req, res) => {
  try {
    const { email } = req.query;

    if (!email || email.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Enter at least 3 characters"
      });
    }

    const users = await User.find({
      email: {
        $regex: email.trim(),
        $options: "i"
      },
      _id: { $ne: req.user.id },
      isActive: true
    })
      .select("name email profileImage")
      .limit(10);

    res.json({
      success: true,
      users
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "User search failed"
    });
  }
};

// SEND FRIEND REQUEST
exports.sendRequest = async (req, res) => {
  try {
    const { receiverId } = req.body;
    const senderId = req.user.id;

    if (!receiverId || senderId === receiverId) {
      return res.status(400).json({
        success: false,
        message: "Invalid friend request"
      });
    }

    const receiver = await User.findOne({
      _id: receiverId,
      isActive: true
    });

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const alreadyFriends = await Friendship.findOne({
      users: { $all: [senderId, receiverId] }
    });

    if (alreadyFriends) {
      return res.status(409).json({
        success: false,
        message: "Already friends"
      });
    }

    const existingRequest = await FriendRequest.findOne({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId }
      ]
    });

    if (existingRequest) {
      return res.status(409).json({
        success: false,
        message: "Friend request already exists"
      });
    }

    const request = await FriendRequest.create({
      sender: senderId,
      receiver: receiverId
    });

    res.status(201).json({
      success: true,
      message: "Friend request sent",
      request
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Request failed"
    });
  }
};

// GET RECEIVED REQUESTS
exports.getRequests = async (req, res) => {
  try {
    const requests = await FriendRequest.find({
      receiver: req.user.id,
      status: "pending"
    }).populate("sender", "name email profileImage");

    res.json({
      success: true,
      requests
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch requests"
    });
  }
};

// ACCEPT OR REJECT REQUEST
exports.respondRequest = async (req, res) => {
  try {
    const { requestId, action } = req.body;

    if (!["accept", "reject"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Invalid action"
      });
    }

    const request = await FriendRequest.findOne({
      _id: requestId,
      receiver: req.user.id,
      status: "pending"
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (action === "reject") {
      request.status = "rejected";
      await request.save();

      return res.json({
        success: true,
        message: "Request rejected"
      });
    }

    const sortedUsers = [
      request.sender,
      request.receiver
    ].map(id => id.toString()).sort();

    await Friendship.create({
      users: sortedUsers
    });

    request.status = "accepted";
    await request.save();

    res.json({
      success: true,
      message: "Friend request accepted"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to process request"
    });
  }
};

// GET FRIENDS LIST
exports.getFriends = async (req, res) => {
  try {
    const friendships = await Friendship.find({
      users: req.user.id
    }).populate("users", "name email profileImage");

    const friends = friendships.map(friendship =>
      friendship.users.find(
        user => user._id.toString() !== req.user.id
      )
    ).filter(Boolean);

    res.json({
      success: true,
      friends
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch friends"
    });
  }
};

// REMOVE FRIEND
exports.removeFriend = async (req, res) => {
  try {
    const { friendId } = req.params;

    const result = await Friendship.findOneAndDelete({
      users: { $all: [req.user.id, friendId] }
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Friendship not found"
      });
    }

    res.json({
      success: true,
      message: "Friend removed successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to remove friend"
    });
  }
};
