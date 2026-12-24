const mongoose = require("mongoose");
const { addSampleProducts } = require("../seed");

const connectDatabase = () => {
  mongoose
    .connect(process.env.DB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      //useCreateIndex: true,
    })
    .then((data) => {
      console.log(`Mongodb connected with server: ${data.connection.host}`);
      // The shop works without them, so a failure here is only noted
      return addSampleProducts().catch((err) => console.log(`Sample products not added: ${err.message}`));
    });
};

module.exports = connectDatabase;
