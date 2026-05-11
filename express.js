import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs"

import Farmer from "./farmer.js";

dotenv.config();

const app = express();

app.use(express.json());


// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("DB Connected");
    })
    .catch((err) => {
        console.log(err);
    });


// Home Route
app.get("/", (req, res) => {

    res.status(200).json({
        message: "App working fine"
    });

});


// GET all farmers
app.get("/farmers", async (req, res) => {

    try {

        const farmers = await Farmer.find();

        res.status(200).json({
            success: true,
            farmers
        });

    }
    catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

});


// POST farmer
app.post("/farmers", async (req, res) => {

    try {

        const { name } = req.body;

        const farmer = await Farmer.create({
            name
        });

        console.log(farmer);

        res.status(201).json({
            success: true,
            farmer
        });

    }
    catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

});


// GET farmer by ID
app.get("/farmers/:id", async (req, res) => {

    try {

        const id = req.params.id;

        const farmer = await Farmer.findById(id);

        res.status(200).json({
            success: true,
            farmer
        });

    }
    catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

});



app.listen(3000, () => {
    console.log("App listening on port 3000");
});