const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./reviews.js");


// Image subdocument schema
const imageSchema = new Schema({
    filename: {
         type: String, 
        },
    url: { 
        type: String,
    }
});

// Listing schema

const listingSchema = new mongoose.Schema({
    title: String,
    description: String,
    location: String,
    country: String,
    price: Number,
    image: {
        url: String,
        filename: String
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    geometry: { // store coordinates
        type: {
            type: String,
            enum: ["Point"],
            required: true
        },
        coordinates: {
            type: [Number], // [lng, lat]
            required: true
        }
    },
    reviews: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Review"
        }
    ]
});

// Delete all reviews when a listing is deleted
listingSchema.post("findOneAndDelete", async (listing) => {
    if (listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } });
    }
});

module.exports = mongoose.model("Listing", listingSchema);
