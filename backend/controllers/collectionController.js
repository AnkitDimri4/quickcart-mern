const Collection = require("../models/collectionModel");
const Product = require("../models/productModel");
const ErrorHander = require("../utils/errorhander");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");

const ON_A_CARD = "-reviews -description -highlights -specs";
const COVER = 8; // how many products a collection's window shows

const slugFrom = (name) =>
  String(name || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

// Only these can be set, whatever else a request holds
const read = ({ name, slug, line, story, accent, products, position, hidden }) => {
  const given = { name, line, story, accent, products, position, hidden, slug: slug || (name && slugFrom(name)) };
  return Object.fromEntries(Object.entries(given).filter(([, value]) => value !== undefined));
};

// A collection's products in its own order. Deleted ones are skipped.
const withProducts = async (collections) => {
  const ids = collections.flatMap(({ products }) => products);
  const found = await Product.find({ _id: { $in: ids } }).select(ON_A_CARD);
  const byId = new Map(found.map((product) => [String(product._id), product]));
  return collections.map((collection) => ({
    ...collection.toObject(),
    products: collection.products.map((id) => byId.get(String(id))).filter(Boolean),
  }));
};

exports.getCollections = catchAsyncErrors(async (req, res, next) => {
  const collections = await withProducts(await Collection.find({ hidden: false }).sort({ position: 1, _id: 1 }));

  res.status(200).json({
    success: true,
    collections: collections
      .filter(({ products }) => products.length > 0)
      .map(({ products, story, ...collection }) => ({
        ...collection,
        count: products.length,
        cover: products.slice(0, COVER).map(({ _id, name, price, accent, images }) => ({
          _id,
          name,
          price,
          accent,
          image: images[0],
        })),
      })),
  });
});

exports.getCollection = catchAsyncErrors(async (req, res, next) => {
  const found = await Collection.findOne({ slug: String(req.params.slug), hidden: false });
  if (!found) return next(new ErrorHander("Collection not found", 404));

  const [collection] = await withProducts([found]);
  res.status(200).json({ success: true, collection });
});

// Every collection, hidden ones too -- Admin
exports.getAdminCollections = catchAsyncErrors(async (req, res, next) => {
  res.status(200).json({ success: true, collections: await Collection.find().sort({ position: 1, _id: 1 }) });
});

exports.createCollection = catchAsyncErrors(async (req, res, next) => {
  const collection = await Collection.create(read(req.body));
  res.status(201).json({ success: true, collection });
});

exports.updateCollection = catchAsyncErrors(async (req, res, next) => {
  const changes = read(req.body);
  if (!req.body.slug) delete changes.slug; // a new name keeps the old address, so links still work

  const collection = await Collection.findByIdAndUpdate(req.params.id, changes, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!collection) return next(new ErrorHander("Collection not found", 404));
  res.status(200).json({ success: true, collection });
});

// The products themselves stay in the shop
exports.deleteCollection = catchAsyncErrors(async (req, res, next) => {
  const collection = await Collection.findById(req.params.id);
  if (!collection) return next(new ErrorHander("Collection not found", 404));
  await collection.deleteOne();
  res.status(200).json({ success: true });
});
