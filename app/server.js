let express = require("express");
let path = require("path");
let fs = require("fs");
let MongoClient = require("mongodb").MongoClient;
let bodyParser = require("body-parser");
const cors = require("cors");

let app = express();

app.use(
  cors({
    origin: "*",
  })
);

app.use(
  bodyParser.urlencoded({
    extended: true,
  })
);

// Add headers before the routes are defined
app.use(function (req, res, next) {
  // Website you wish to allow to connect
  res.setHeader("Access-Control-Allow-Origin", "*");

  // Request methods you wish to allow
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS, PUT, PATCH, DELETE"
  );

  // Request headers you wish to allow
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-Requested-With,content-type"
  );

  // Set to true if you need the website to include cookies in the requests sent
  // to the API (e.g. in case you use sessions)
  res.setHeader("Access-Control-Allow-Credentials", true);

  // Pass to next layer of middleware
  next();
});

app.use(bodyParser.json());

app.get("/", function (req, res) {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/profile-picture", function (req, res) {
  let img = fs.readFileSync(path.join(__dirname, "images/profile-1.jpg"));
  res.writeHead(200, { "Content-Type": "image/jpg" });
  res.end(img, "binary");
});

// use when starting application locally with node command
let mongoUrlLocal = "mongodb://admin:password@localhost:27018";

// use when starting application as docker container, part of docker-compose
let mongoUrlDockerCompose = "mongodb://admin:password@mongodb";

// pass these options to mongo client connect request to avoid DeprecationWarning for current Server Discovery and Monitoring engine
let mongoClientOptions = { useNewUrlParser: true, useUnifiedTopology: true };

// "user-account" in demo with docker
let databaseName = "user-account";
let collectionName = "users";

app.get("/get-profile", function (req, res) {
  let response = {};
  // Connect to the db using local application or docker compose variable in connection properties

  try {
    // Check if the environment variable is set to use local or docker compose
    MongoClient.connect(
      mongoUrlDockerCompose,
      mongoClientOptions,
      function (err, client) {
        if (err) {
          console.error(err, "Error connecting to MongoDB ONE ==>");
          throw err;
        }

        let db = client.db(databaseName);

        let myquery = { userid: 1 };

        db.collection(collectionName).findOne(myquery, function (err, result) {
          if (err) {
            console.error(err, "Error finding document in MongoDB TWO ===>");
            throw err;
          }

          response = result;

          client.close();

          // Send response
          res.send(response ? response : {});
        });
      }
    );
  } catch (error) {
    console.error("Error reading environment variable MONGO_URL:", error);
  }
});

app.post("/update-profile", function (req, res) {
  let userObj = req.body;
  // Connect to the db using local application or docker compose variable in connection properties
  MongoClient.connect(
    mongoUrlDockerCompose,
    mongoClientOptions,
    function (err, client) {
      if (err) throw err;

      let db = client.db(databaseName);
      userObj["userid"] = 1;

      let myquery = { userid: 1 };
      let newvalues = { $set: userObj };

      db.collection(collectionName).updateOne(
        myquery,
        newvalues,
        { upsert: true },
        function (err, res) {
          if (err) throw err;
          client.close();
        }
      );
    }
  );
  // Send response
  res.send(userObj);
});

app.listen(3000, function () {
  console.log("app listening on port 3000!");
});
