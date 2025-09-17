const express = require('express');
const mongoose = require('mongoose');
const passport = require('passport');
const session = require('express-session');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();
require('./config/passport');

const app = express();
const User = require('./models/User');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log("MongoDB connected"))
  .catch(err => console.log("MongoDB error:", err));

// Session setup
app.use(session({
    secret: 'secretkey',
    resave: false,
    saveUninitialized: false
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Home route
app.get('/', (req, res) => {
    res.send('<h1>GitHub OAuth JWT Login</h1><a href="/auth/github">Login with GitHub</a>');
});

// GitHub Authentication
app.get('/auth/github',
    passport.authenticate('github', { scope: ['user:email'] })
);

// GitHub callback
app.get('/auth/github/callback',
    passport.authenticate('github', { failureRedirect: '/' }),
    (req, res) => {
        const payload = {
            id: req.user._id,
            githubId: req.user.githubId,
            username: req.user.username,
            email: req.user.email
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.json({ token });
    }
);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
