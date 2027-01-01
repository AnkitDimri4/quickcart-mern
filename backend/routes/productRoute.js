const express = require("express");
const {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductDetails,
  createProductReview,
  getProductReviews,
  deleteReview,
  getAdminReviews,
  answerReview,
  getAdminProducts,
  getKinds,
  getFinds,
  addSamples,
  addStock,
  setOffer,
} = require("../controllers/productController");
const { isAuthenticatedUser, authorizeRoles } = require("../middleware/auth");

const { forEveryone } = require("../utils/site");
const { customerForm, officeForm } = require("../utils/forms");

const router = express.Router();

router.route("/products").get(forEveryone, getAllProducts);

router.route("/kinds").get(forEveryone, getKinds);

router.route("/finds").get(forEveryone, getFinds);

router
  .route("/admin/products")
  .get(isAuthenticatedUser, authorizeRoles("admin"), getAdminProducts);

router
  .route("/admin/products/offer")
  .put(isAuthenticatedUser, authorizeRoles("admin"), setOffer);

router
  .route("/admin/products/samples")
  .post(isAuthenticatedUser, authorizeRoles("admin"), addSamples);

router
  .route("/admin/product/new")
  .post(isAuthenticatedUser, authorizeRoles("admin"), officeForm, createProduct);

router
  .route("/admin/product/:id/stock")
  .put(isAuthenticatedUser, authorizeRoles("admin"), addStock);

router
  .route("/admin/product/:id")
  .put(isAuthenticatedUser, authorizeRoles("admin"), officeForm, updateProduct)
  .delete(isAuthenticatedUser, authorizeRoles("admin"), deleteProduct);

router.route("/product/:id").get(forEveryone, getProductDetails);

router.route("/review").put(isAuthenticatedUser, customerForm, createProductReview);

router.route("/admin/reviews").get(isAuthenticatedUser, authorizeRoles("admin"), getAdminReviews);
router.route("/admin/reviews/:product/:id").put(isAuthenticatedUser, authorizeRoles("admin"), answerReview);

router
  .route("/reviews")
  .get(getProductReviews)
  .delete(isAuthenticatedUser, deleteReview);

module.exports = router;