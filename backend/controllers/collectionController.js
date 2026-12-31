const Collection = require("../models/collectionModel");
const Product = require("../models/productModel");
const isIdList = require("../utils/idList");
const ErrorHander = require("../utils/errorhander");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");

const ON_A_CARD = "-reviews -description -highlights -specs";
const COVER = 8; // how many products a collection's window shows
const LAST_PLACE = 9999;

const slugFrom = (name) =>
  String(name).toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").slice(0, 55).replace(/^-+|-+$/g, "");

// An address nobody has yet: "game-night", or "game-night-2" when that one is taken. A name in letters that can't be in
// an address gets "collection".
const freeAddress = async (name) => {
  const start = slugFrom(name) || "collection";
  const found = await Collection.find({ slug: new RegExp(`^${start}(-\\d+)?$`) }).select("slug");
  const taken = new Set(found.map(({ slug }) => slug));
  let address = start;
  for (let n = 2; taken.has(address); n++) address = `${start}-${n}`;
  return address;
};

// Only these can be set, whatever else a request holds. The address stays as it is unless it's sent, so links still work.
const read = ({ name, slug, line, story, accent, products, position, hidden }) => {
  const given = { name, slug: slug || undefined, line, story, accent, products, position, hidden };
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

// A new one stands last, unless it's told where
exports.createCollection = catchAsyncErrors(async (req, res, next) => {
  const last = await Collection.findOne().sort({ position: -1 }).select("position");
  const position = Math.min(LAST_PLACE, (last?.position ?? 0) + 10);
  const given = read(req.body);
  if (given.name && !given.slug) given.slug = await freeAddress(given.name);
  const collection = await Collection.create({ position, ...given });
  res.status(201).json({ success: true, collection });
});

// All of them in a new order, first to last -- Admin
exports.orderCollections = catchAsyncErrors(async (req, res, next) => {
  const { collections: ids } = req.body;
  if (!isIdList(ids) || new Set(ids).size !== ids.length) {
    return next(new ErrorHander("Send every collection once, in the new order", 400));
  }

  await Collection.bulkWrite(
    ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { position: (i + 1) * 10 } } } }))
  );
  res.status(200).json({ success: true });
});

exports.updateCollection = catchAsyncErrors(async (req, res, next) => {
  const collection = await Collection.findByIdAndUpdate(req.params.id, read(req.body), {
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
