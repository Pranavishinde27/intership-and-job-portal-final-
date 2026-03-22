// require("dotenv").config(); // MUST be first
// console.log("DEBUG: MONGO_URI =", process.env.MONGO_URI);
// console.log("DEBUG: HF_API_KEY =", process.env.HF_API_KEY);
// console.log("DEBUG: PORT =", process.env.PORT);
// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const bcrypt = require('bcrypt');
// const fetch = (...args) =>
//     import ('node-fetch').then(({ default: fetch }) => fetch(...args));
// const path = require('path');

// // ================= MODELS =================
// const User = require('./models/User');
// const Job = require('./models/Job');
// const Internship = require('./models/Internship');
// const Application = require('./models/Application');
// const Chat = require('./models/Chat');

// // ================= APP SETUP =================
// const app = express();
// app.use(express.json({ limit: '10mb' }));
// app.use(cors());
// app.use(express.static(path.join(__dirname)));

// // ================= MONGODB =================
// mongoose.connect(process.env.MONGO_URI)
//     .then(() => console.log('✅ Connected to MongoDB Atlas'))
//     .catch(err => console.error('❌ MongoDB Connection Error:', err));

// // ================= ROUTES =================
// app.use('/jobs', require('./routes/job'));
// app.use('/internships', require('./routes/internship'));
// app.use('/profile', require('./routes/profile'));
// app.use('/company-login', require('./routes/companyLogin'));

// // ================= HOME =================
// app.get('/', (req, res) => {
//     res.sendFile(path.join(__dirname, 'home.html'));
// });

// // ================= SIGNUP =================
// app.post('/signup', async(req, res) => {
//     try {
//         let { username, email, password, role } = req.body;
//         username = username.trim().toLowerCase();
//         email = email.trim().toLowerCase();

//         const existingUser = await User.findOne({ $or: [{ username }, { email }] });
//         if (existingUser) return res.status(400).json({ message: "Username or Email already exists" });

//         const hashedPassword = await bcrypt.hash(password, 10);
//         const newUser = new User({ username, email, password: hashedPassword, role });
//         await newUser.save();

//         res.status(201).json({ message: "Signup successful!" });
//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ message: "Server error" });
//     }
// });

// // ================= LOGIN =================
// app.post('/login', async(req, res) => {
//     try {
//         let { username, password, role } = req.body;
//         username = username.trim().toLowerCase();

//         const user = await User.findOne({ username });
//         if (!user) return res.status(400).json({ message: "Invalid username or password" });

//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch || user.role !== role) return res.status(400).json({ message: "Invalid username, password or role" });

//         res.json({
//             message: "Login successful!",
//             user: {
//                 id: user._id,
//                 username: user.username,
//                 role: user.role,
//                 email: user.email,
//                 studentDetails: user.studentDetails || null,
//                 companyDetails: user.companyDetails || null
//             }
//         });
//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ message: "Server error" });
//     }
// });

// // ================= APPLY =================
// app.post('/apply', async(req, res) => {
//     try {
//         const { email, type, postId, studentName, name, contact, resume } = req.body;
//         if (!email || !type || !postId) return res.status(400).json({ success: false, message: 'Missing data' });

//         const post = type === 'internship' ? await Internship.findById(postId) : await Job.findById(postId);
//         if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

//         const application = new Application({
//             studentEmail: email,
//             companyEmail: post.companyEmail,
//             postId,
//             postType: type === 'job' ? 'Job' : 'Internship',
//             studentName: studentName || name,
//             contact,
//             resume
//         });
//         await application.save();

//         res.json({ success: true, message: 'Applied successfully!' });
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ success: false, message: 'Server error' });
//     }
// });

// // ================= AI CHATBOT =================
// app.post("/api/chat", async(req, res) => {
//     try {
//         const userMessage = req.body.message;
//         if (!userMessage) return res.json({ reply: "Please type something!" });

//         let botReply = "";

//         // Try Hugging Face
//         try {
//             const response = await fetch("https://api-inference.huggingface.co/models/gpt2", {
//                 method: "POST",
//                 headers: {
//                     "Authorization": `Bearer ${process.env.HF_API_KEY}`,
//                     "Content-Type": "application/json"
//                 },
//                 body: JSON.stringify({ inputs: { text: userMessage } })
//             });
//             const data = await response.json();

//             // ✅ Safe access instead of optional chaining
//             if (data && Array.isArray(data) && data[0].generated_text) {
//                 botReply = data[0].generated_text;
//             }
//         } catch (err) {
//             console.error("HF API error:", err);
//         }

//         // Fallback KB
//         if (!botReply) {
//             const kb = [
//                 { keywords: ['register', 'signup'], reply: 'Click Login → Sign Up → Fill details.' },
//                 { keywords: ['login'], reply: 'Go to Login page, enter credentials.' },
//                 { keywords: ['apply'], reply: 'Login as student → Browse jobs/internships → Click Apply.' },
//                 { keywords: ['contact'], reply: 'Email: support@jobportal.com | Phone: +91 98765 43210' },
//             ];
//             const lowerMsg = userMessage.toLowerCase();
//             const found = kb.find(k => k.keywords.some(word => lowerMsg.includes(word)));
//             botReply = found ? found.reply : "Sorry, I could not generate a response.";
//         }

//         await Chat.create({ userMessage, botReply });
//         res.json({ reply: botReply });
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ reply: "⚠️ Server error, try again." });
//     }
// });

// // ================= CHAT HISTORY =================
// app.get("/api/chat-history", async(req, res) => {
//     try {
//         const chats = await Chat.find().sort({ createdAt: -1 }).limit(20);
//         res.json(chats);
//     } catch (err) {
//         res.status(500).json([]);
//     }
// });

// // ================= START SERVER =================
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));require("dotenv").config(); // MUST be firstrequire("dotenv").config(); // MUST be first

// ================= DEBUG .env =================require("dotenv").config(); // MUST be firstrequire("dotenv").config(); // MUST be first

// ================= DEBUG LOGS =================require("dotenv").config();

// ================= IMPORTS =================
require("dotenv").config(); // MUST be first
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

// ✅ FIX: fetch import (VERY IMPORTANT)
const fetch = (...args) =>
    import ('node-fetch').then(({ default: fetch }) => fetch(...args));

const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= SERVE FRONTEND =================
app.use(express.static(path.join(__dirname, '../frontend')));

// ================= ROUTES =================

// HOME
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/home.html'));
});

// ✅ FIX: LOGIN ROUTE
app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/login.html'));
});

// ================= MONGODB =================
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB Atlas'))
    .catch(err => console.error('❌ MongoDB error:', err));

// ================= CHAT SCHEMA =================
const chatSchema = new mongoose.Schema({
    userMessage: String,
    botReply: String,
    createdAt: { type: Date, default: Date.now }
});
const Chat = mongoose.model('Chat', chatSchema);

// ================= AI CHATBOT =================
app.post('/api/chat', async(req, res) => {
    try {
        const userMessage = req.body.message;

        if (!userMessage) {
            return res.json({ reply: "Please type something!" });
        }

        let botReply = "";

        // ================= GEMINI =================
        if (process.env.GEMINI_API_KEY) {
            try {
                const response = await fetch(
                    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            contents: [{
                                parts: [{
                                    text: `You are a helpful student career assistant.\nUser: ${userMessage}`
                                }]
                            }]
                        })
                    }
                );

                const data = await response.json();

                if (
                    data &&
                    data.candidates &&
                    data.candidates.length > 0 &&
                    data.candidates[0].content &&
                    data.candidates[0].content.parts &&
                    data.candidates[0].content.parts.length > 0
                ) {
                    botReply = data.candidates[0].content.parts[0].text;
                }

            } catch (err) {
                console.error("Gemini API error:", err);
            }
        }

        // ================= FALLBACK =================
        if (!botReply) {
            botReply = "👋 Hey! I can help with resume, interviews, and jobs 🚀";
        }

        // ================= SAVE CHAT =================
        await Chat.create({ userMessage, botReply });

        res.json({ reply: botReply });

    } catch (err) {
        console.error(err);
        res.status(500).json({ reply: "⚠️ Server error" });
    }
});

// ================= CHAT HISTORY =================
app.get('/api/chat-history', async(req, res) => {
    try {
        const chats = await Chat.find().sort({ createdAt: 1 });
        res.json(chats);
    } catch (err) {
        res.status(500).json([]);
    }
});

// ================= START SERVER =================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});