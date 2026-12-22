
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  searchUsers,
  sendRequest,
  getRequests,
  respondRequest,
  getFriends,
  removeFriend
} = require("../controllers/friendController");

router.use(authMiddleware);

router.get("/search", searchUsers);
router.post("/request", sendRequest);
router.get("/requests", getRequests);
router.post("/respond", respondRequest);
router.get("/list", getFriends);
router.delete("/remove/:friendId", removeFriend);

module.exports = router;
