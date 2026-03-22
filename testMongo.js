const { MongoClient, ServerApiVersion } = require('mongodb');

// Replace <db_password> with your actual password (URL-encoded)
const uri = "mongodb+srv://shindepranaviit090_db_user:pranavi%402005@cluster02.jaonqju.mongodb.net/?appName=Cluster02";

// Create a MongoClient with Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server
        await client.connect();

        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("✅ Pinged your deployment. You successfully connected to MongoDB!");
    } catch (err) {
        console.error("❌ MongoDB Connection Error:", err);
    } finally {
        // Close the client
        await client.close();
    }
}

run();