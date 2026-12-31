const express = require("express");
const {
  getCollections,
  getCollection,
  getAdminCollections,
  createCollection,
  orderCollections,
  updateCollection,
  deleteCollection,
} = require("../controllers/collectionController");
const { isAuthenticatedUser, authorizeRoles } = require("../middleware/auth");

const { forEveryone } = require("../utils/site");

const router = express.Router();
const admin = [isAuthenticatedUser, authorizeRoles("admin")];

router.route("/collections").get(forEveryone, getCollections);
router.route("/collections/:slug").get(forEveryone, getCollection);

router.route("/admin/collections").get(admin, getAdminCollections).post(admin, createCollection);
router.route("/admin/collections/order").put(admin, orderCollections);
router.route("/admin/collections/:id").put(admin, updateCollection).delete(admin, deleteCollection);

module.exports = router;
