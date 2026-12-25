const express = require("express");
const {
  getCollections,
  getCollection,
  getAdminCollections,
  createCollection,
  updateCollection,
  deleteCollection,
} = require("../controllers/collectionController");
const { isAuthenticatedUser, authorizeRoles } = require("../middleware/auth");

const router = express.Router();
const admin = [isAuthenticatedUser, authorizeRoles("admin")];

router.route("/collections").get(getCollections);
router.route("/collections/:slug").get(getCollection);

router.route("/admin/collections").get(admin, getAdminCollections).post(admin, createCollection);
router.route("/admin/collections/:id").put(admin, updateCollection).delete(admin, deleteCollection);

module.exports = router;
