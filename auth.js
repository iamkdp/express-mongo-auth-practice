import express from "express"
import User from "./user.js"
import jwt from "jsonwebtoken"
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

dotenv.config();
const app = express();
app.use(express.json());
app.use(cookieParser());

// MongoDB Connection
mongoose.connect("mongodb://localhost:27017/authDB")
    .then(() => {
        console.log("DB Connected");
    })
    .catch((err) => {
        console.log(err);
    });
const generateToken = (id) => {
    return jwt.sign(
        { id },
        process.env.SECRET_KEY,
        { expiresIn: "7d" }
    )
}
const protect = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({
        message: "no token"
    })
    try {
        const decoded = jwt.verify(token, process.env.SECRET_KEY)
        const user = await User.findById(decoded.id)
        req.user = user
        next()
    }
    catch (error) {
        res.status(401).json({ message: 'invalid token' })
        
    }
}
app.post("/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existed = await User.findOne({ email })
        if (existed) {
            res.status(400).json(
                {
                    message: "user already exists"
                }
            )
        }
        const hashed = await bcrypt.hash(password, 12);
        const user = await User.create(
            {
                name: name,
                email: email,
                password: hashed
            }
        )
        res.status(201).json(
            {
                message: "user created ",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email
                }
            }
        )
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        });

    }
})

app.post("/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json(
                {
                    message: "Invalid credentials"
                }
            )
        }
        const check = await bcrypt.compare(password, user.password);
        if (!check) {
            return res.status(400).json(
                {
                    message: "Invalid credentials"
                }
            )
        }
        const refreshToken = jwt.sign(
            {id:user._id},
            process.env.SECRET_KEY,
            {expiresIn:"30d"}
        )
        res.cookie("refreshToken",refreshToken,
            {
                httpOnly :true,
                secure :true,
                samesite:"strict",

            }
        )
        res.status(200).json(
            {
                message: "login successful",
                token: generateToken(user._id),
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email
                }
            }
        )
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        })
    }

})

app.post("/auth/refresh", (req, res) => {

    const token = req.cookies.refreshToken;

    if (!token) {
        return res.status(401).json({
            message: "No refresh token"
        });
    }

    try {

        const decoded = jwt.verify(
            token,
            process.env.REFRESH_SECRET
        );

        const accessToken = jwt.sign(
            { id: decoded.id },
            process.env.SECRET_KEY,
            { expiresIn: "15m" }
        );

        res.json({
            accessToken
        });

    }
    catch (error) {

        res.status(401).json({
            message: "Invalid refresh token"
        });

    }

});

app.get("/auth/me", protect, (req, res) => {
    return res.status(200).json(
        {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email
        }
    )
})

app.listen(3000,
    () => {
        console.log("listening on port 3000");
    }
)

