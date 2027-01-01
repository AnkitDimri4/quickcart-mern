const Product = require("../models/productModel");
const isIdList = require("../utils/idList");
const ErrorHander = require("../utils/errorhander");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ApiFeatures = require("../utils/apifeatures");
const Collection = require("../models/collectionModel");
const { isPicture, savePicture, removePictures } = require("../utils/pictures");
const { CATEGORIES } = require("../utils/catalog");
const { addMissingSamples } = require("../seed");

// The admin form sends one highlight per line, sizes with commas between them, one spec per line as "Label: value",
// and one colour per line as "Name, #ff5c39, 2", where 2 is its picture
const lines = (text) => text.split("\n").map((line) => line.trim()).filter(Boolean);
const readLists = (body) => {
  if (typeof body.highlights === "string") body.highlights = lines(body.highlights);
  if (typeof body.sizes === "string") {
    body.sizes = [...new Set(body.sizes.split(",").map((size) => size.trim()).filter(Boolean))];
  }
  if (typeof body.tags === "string") {
    body.tags = [...new Set(body.tags.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean))];
  }
  if (typeof body.colors === "string") {
    body.colors = lines(body.colors).map((line) => {
      const [name, hex, picture] = line.split(",").map((part) => part.trim());
      return { name, hex, picture: picture ? Number(picture) - 1 : 0 }; // people count from 1
    });
  }
  if (body.oldPrice === "") body.oldPrice = null; // the offer is over
  if (typeof body.specs === "string") {
    body.specs = lines(body.specs).map((line) => {
      const [label, ...value] = line.split(":");
      return { label: label.trim(), value: value.join(":").trim() };
    });
  }
};

const MOST = 9999; // of one product in stock

// Only these can be set, whatever else a request holds
const FIELDS = ["name", "brand", "description", "highlights", "specs", "price", "oldPrice", "category", "Stock", "colors", "tags", "sizes", "accent", "featured", "turn"];
const readFields = (body) => {
  readLists(body);
  return Object.fromEntries(FIELDS.filter((field) => body[field] !== undefined).map((field) => [field, body[field]]));
};

// The pictures of a product in the order they were sent. One it already has is sent as its address and stays; a new one
// is uploaded. When one of them can't be, the ones before it are taken away again.
const readPictures = async (sent, old = []) => {
  const wanted = [].concat(sent).map((picture) => old.find(({ url }) => url === picture) || picture);
  if (!wanted.every((picture) => picture.url || isPicture(picture))) {
    throw new ErrorHander("One of these files isn't a picture the shop can show. Try a JPG or a PNG.", 400);
  }
  const added = [];
  try {
    const pictures = [];
    for (const picture of wanted) {
      if (!picture.url) added.push(await savePicture(picture, { folder: "products" }));
      pictures.push(picture.url ? picture : added[added.length - 1]);
    }
    return { pictures, added };
  } catch (error) {
    await removePictures(added);
    throw error;
  }
};

// Create Product -- Admin
exports.createProduct = catchAsyncErrors(async (req, res, next) => {
  const sent = [].concat(req.body.images || []);
  const product = new Product({
    ...readFields(req.body),
    user: req.user.id,
    images: sent.map(() => ({ public_id: "to come", url: "to come" })),
  });
  // Checked before anything is uploaded, so a mistake in the form leaves no pictures behind
  await product.validate();

  product.images = (await readPictures(sent)).pictures;
  await product.save();

  res.status(201).json({
    success: true,
    product,
  });
});

// Get All Products
exports.getAllProducts = catchAsyncErrors(async (req, res, next) => {
  const resultPerPage = 13; // one large photo and twelve small ones
  const productsCount = await Product.countDocuments();

  const apiFeature = new ApiFeatures(Product.find(), req.query)
    .search()
    .filter();

  const filteredProductsCount = await Product.countDocuments(apiFeature.query.getFilter());

  apiFeature.sort().pagination(resultPerPage);

  // The list doesn't show reviews, so they aren't sent
  const products = await apiFeature.query.select("-reviews");

  res.status(200).json({
    success: true,
    products,
    productsCount,
    resultPerPage,
    filteredProductsCount,
  });
});

// Everything in the shop in short: what the search needs to answer while somebody types
exports.getFinds = catchAsyncErrors(async (req, res, next) => {
  const [products, collections] = await Promise.all([
    Product.find().sort({ featured: -1, createdAt: -1, _id: 1 }).select("name brand category tags price oldPrice Stock images").lean(),
    Collection.find({ hidden: false }).sort({ position: 1, _id: 1 }).select("slug name").lean(),
  ]);

  res.status(200).json({
    success: true,
    products: products.map(({ images, ...product }) => ({ ...product, image: images?.[0]?.url })),
    collections: collections.map(({ slug, name }) => ({ slug, name })),
  });
});

// Each kind of product in the shop: how many there are, and one to show for it
exports.getKinds = catchAsyncErrors(async (req, res, next) => {
  const kinds = await Promise.all(
    CATEGORIES.map(async (category) => {
      const [count, example] = await Promise.all([
        Product.countDocuments({ category }),
        Product.findOne({ category }).sort({ featured: -1, createdAt: -1 }).select("name category accent images"),
      ]);
      return { category, count, example };
    })
  );

  res.status(200).json({
    success: true,
    kinds: kinds.filter(({ count }) => count > 0),
  });
});

// Add the sample products and collections that aren't in the shop yet -- Admin
// Products already there are left exactly as they are
exports.addSamples = catchAsyncErrors(async (req, res, next) => {
  const added = await addMissingSamples(req.user._id);

  res.status(201).json({
    success: true,
    added: added.products,
    collections: added.collections,
  });
});

// Get All Product (Admin)
exports.getAdminProducts = catchAsyncErrors(async (req, res, next) => {
  const products = await Product.find().sort({ createdAt: -1, _id: 1 }).select("-reviews");

  res.status(200).json({
    success: true,
    products,
  });
});

// Get Product Details
exports.getProductDetails = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ErrorHander("Product not found", 404));
  }

  res.status(200).json({
    success: true,
    product,
  });
});

const findProduct = async (id) => {
  const product = await Product.findById(id);
  if (!product) throw new ErrorHander("Product not found", 404);
  return product;
};

// Update Product -- Admin
exports.updateProduct = catchAsyncErrors(async (req, res, next) => {
  const product = await findProduct(req.params.id);
  product.set(readFields(req.body));
  await product.validate();

  // Without pictures in the request, the product keeps the ones it has. The old ones only go once the new ones are saved.
  const old = product.images.map(({ public_id, url, _id }) => ({ public_id, url, _id }));
  if (req.body.images !== undefined) product.images = (await readPictures(req.body.images, old)).pictures;
  await product.save();
  const kept = new Set(product.images.map(({ public_id }) => public_id));
  await removePictures(old.filter(({ public_id }) => !kept.has(public_id)));

  res.status(200).json({
    success: true,
    product,
  });
});

// More of a product has arrived. It's added to what's there, so an order that comes in meanwhile still counts -- Admin
exports.addStock = catchAsyncErrors(async (req, res, next) => {
  const add = Number(req.body.add);
  if (!Number.isInteger(add) || add < 1 || add > MOST) {
    return next(new ErrorHander(`Enter a whole number from 1 to ${MOST}`, 400));
  }

  const { _id } = await findProduct(req.params.id);
  const product = await Product.findOneAndUpdate({ _id, Stock: { $lte: MOST - add } }, { $inc: { Stock: add } }, { new: true });
  if (!product) return next(new ErrorHander(`There can't be more than ${MOST} of one product`, 400));

  res.status(200).json({
    success: true,
    Stock: product.Stock,
  });
});

// Starts an offer for several products, or ends it with 0 percent. A second offer starts from the full price again, so two
// times 20% isn't 36% -- Admin
exports.setOffer = catchAsyncErrors(async (req, res, next) => {
  const { percent, products: ids } = req.body;
  if (!Number.isInteger(percent) || percent < 0 || percent > 90) {
    return next(new ErrorHander("An offer is a whole number from 1 to 90 percent", 400));
  }
  if (!isIdList(ids)) return next(new ErrorHander("Choose the products first", 400));

  const found = await Product.find({ _id: { $in: ids } }).select("price oldPrice");
  const products = found.map(({ _id, price, oldPrice }) => {
    const full = oldPrice || price;
    const now = percent ? Math.min(full, Math.max(1, Math.round((full * (100 - percent)) / 100))) : full;
    return { _id, price: now, oldPrice: now < full ? full : null };
  });
  if (products.length) {
    await Product.bulkWrite(
      products.map(({ _id, ...prices }) => ({ updateOne: { filter: { _id }, update: { $set: prices } } }))
    );
  }

  res.status(200).json({
    success: true,
    products,
  });
});

// Delete Product
exports.deleteProduct = catchAsyncErrors(async (req, res, next) => {
  const product = await findProduct(req.params.id);
  await product.deleteOne();
  await Collection.updateMany({ products: product._id }, { $pull: { products: product._id } });
  await removePictures(product.images);

  res.status(200).json({
    success: true,
    message: "Product Delete Successfully",
  });
});

// Create New Review or Update the review
exports.createProductReview = catchAsyncErrors(async (req, res, next) => {
  const { rating, comment, productId } = req.body;

  const review = {
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  };

  const product = await Product.findById(productId);

  if (!product) {
    return next(new ErrorHander("Product not found", 404));
  }

  const isReviewed = product.reviews.find(
    (rev) => rev.user.toString() === req.user._id.toString(),
  );

  if (isReviewed) {
    product.reviews.forEach((rev) => {
      if (rev.user.toString() === req.user._id.toString())
        ((rev.rating = review.rating), (rev.comment = comment));
    });
  } else {
    product.reviews.push(review);
  }

  product.updateRating();

  // Only what changed is checked, so a bad rating is refused
  await product.save({ validateModifiedOnly: true });

  res.status(200).json({
    success: true,
  });
});

// Get All Reviews of a product
exports.getProductReviews = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.findById(req.query.id);

  if (!product) {
    return next(new ErrorHander("Product not found", 404));
  }

  res.status(200).json({
    success: true,
    reviews: product.reviews,
  });
});

// Finds a review of a product, or says what's missing
const findReview = async (productId, id) => {
  const product = await Product.findById(productId);
  if (!product) throw new ErrorHander("Product not found", 404);
  const review = product.reviews.id(id);
  if (!review) throw new ErrorHander("Review not found", 404);
  return { product, review };
};

// The reviews of all products, newest first -- Admin
exports.getAdminReviews = catchAsyncErrors(async (req, res, next) => {
  const products = await Product.find({ numOfReviews: { $gt: 0 } }).select("name accent category images reviews");
  const reviews = products
    .flatMap(({ _id, name, accent, category, images, reviews: all }) =>
      all.map((review) => ({ ...review.toObject(), product: { _id, name, accent, category, images: images.slice(0, 1) } }))
    )
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  res.status(200).json({
    success: true,
    reviews,
  });
});

// The shop's answer to a review. An empty one takes it away. -- Admin
exports.answerReview = catchAsyncErrors(async (req, res, next) => {
  const { answer } = req.body;
  if (typeof answer !== "string") return next(new ErrorHander("Write an answer first", 400));

  const { product, review } = await findReview(req.params.product, req.params.id);
  review.answer = answer.trim() || undefined;
  review.answeredAt = review.answer && new Date();
  await product.save({ validateModifiedOnly: true });

  res.status(200).json({
    success: true,
    answer: review.answer,
    answeredAt: review.answeredAt,
  });
});

// Delete Review
exports.deleteReview = catchAsyncErrors(async (req, res, next) => {
  const { product, review } = await findReview(req.query.productId, req.query.id);

  if (req.user.role !== "admin" && !review.user.equals(req.user._id)) {
    return next(new ErrorHander("You can only delete your own review", 403));
  }

  review.deleteOne();
  product.updateRating();
  await product.save({ validateModifiedOnly: true });

  res.status(200).json({
    success: true,
  });
});
