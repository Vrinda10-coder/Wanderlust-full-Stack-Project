const Listing = require("../models/listing");
const axios = require("axios");

module.exports.index = async (req,res) =>{
    const allListings = await Listing.find({});
    res.render("listings/index.ejs" , {allListings});

}

module.exports.renderNewForm =  (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
    .populate({
        path: "reviews",
        populate: { path: "author" } // ✅ correct syntax
    })
    .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you are looking for does not exist!");
        return res.redirect("/listings"); // <- stop execution here
    }
    res.render("listings/show.ejs", { listing });
}


module.exports.createListing = async (req, res) => {
    try {
        const { listing } = req.body;
        const newListing = new Listing(listing);
        newListing.owner = req.user._id;

        // Cloudinary image
        if (req.file) {
            newListing.image = {
                url: req.file.path,
                filename: req.file.filename
            };
        }

        // Forward geocoding using MapTiler REST API
        const fullAddress = `${listing.location}, ${listing.country}`;
        const mapApiKey = process.env.MAP_API;

        const geoResponse = await axios.get(
            `https://api.maptiler.com/geocoding/${encodeURIComponent(fullAddress)}.json?key=${mapApiKey}`
        );

        if (geoResponse.data.features && geoResponse.data.features.length > 0) {
            const [lng, lat] = geoResponse.data.features[0].geometry.coordinates;
            newListing.geometry = {
                type: "Point",
                coordinates: [lng, lat]
            };
        } else {
            // Default coordinates if geocoding fails
            newListing.geometry = {
                type: "Point",
                coordinates: [81.53204, 23.21494]
            };
        }

        await newListing.save();
        req.flash("success", "New listing created!");
        res.redirect(`/listings/${newListing._id}`);
    } catch (err) {
        console.error("Error creating listing:", err);
        req.flash("error", "Failed to create listing");
        res.redirect("/listings/new");
    }
};


module.exports.renderEditForm = async (req,res) =>{
    let {id} = req.params;
    const listing = await Listing.findById(id);

    if(!listing){
        req.flash("error", "listing you are requested for doesn't exist");
        res.redirect("/listings") ;
    }
    let originalImageUrl = listing.image.url;
    originalImageUrl  = originalImageUrl.replace("/upload" , "/upload/h_300, w_250");
    res.render("listings/edit.ejs", { listing, originalImageUrl: listing.image.url });
}
module.exports.updateListing = async (req, res) => {
    const { id } = req.params
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

      if (typeof req.file !== "undefined") {
        listing.image = {
            url: req.file.path,      // Cloudinary URL
            filename: req.file.filename
        };
    }
    await listing.save();
    req.flash("success", "Listing updated!");
    res.redirect(`/listings/${id}`);
}

module.exports.destroyListing = async (req, res) =>{
    const { id } = req.params;
    let deleteListing = await Listing.findByIdAndDelete(id);
    console.log(deleteListing);
    req.flash("success", " Listing deleted!!");
    res.redirect("/listings");
}

module.exports.searchOption = async (req, res) => {
    try {
        const query = req.query.q?.trim() || "";
        const category = req.query.category?.trim() || "";

        let searchCriteria = {};

        if (query) {
            searchCriteria.$or = [
                { title: { $regex: query, $options: "i" } },
                { location: { $regex: query, $options: "i" } },
                { country: { $regex: query, $options: "i" } }
            ];
        }

        if (category) {
            searchCriteria.category = category; // assuming your Listing model has a "category" field
        }

        const listings = await Listing.find(searchCriteria);
        res.render("listings/searchResults", { listings, query: query || category });
    } catch (err) {
        console.error(err);
        req.flash("error", "Something went wrong while searching!");
        res.redirect("/listings");
    }
};


