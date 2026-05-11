import mongoose from "mongoose";

const farmerSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    location: String,

    phone: String,

    createdAt: {
        type: Date,
        default: Date.now
    }

});

const Farmer = mongoose.model("Farmer", farmerSchema);

export default Farmer;