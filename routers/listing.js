const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const {isLoggedIn, isOwner,validateListing} = require("../middleware.js");
const multer  = require('multer');
const { storage } = require("../cloudconfig.js");
const upload = multer({ storage });

const listingController = require("../controllers/listings.js");

//New route

router.get("/new",  isLoggedIn ,listingController.renderNewForm);

//router.router//
router.route("/")
    .get(wrapAsync (listingController.index))
    .post(
        isLoggedIn,
        upload.single('image'),
        validateListing, 
        wrapAsync (listingController.createListing)
    );
//Sarch route//
router.route("/search")
.get( isLoggedIn,    wrapAsync(listingController.searchOption));

router.route("/:id")
.get( wrapAsync(listingController.showListing))
.put( isLoggedIn,
    isOwner,
    upload.single('image'),
    validateListing,
    wrapAsync(listingController.updateListing))
.delete(  isLoggedIn, isOwner,wrapAsync(listingController.destroyListing));


//Edit route

router.route("/:id/edit")
.get( isLoggedIn, isOwner , wrapAsync (listingController.renderEditForm));

module.exports = router;