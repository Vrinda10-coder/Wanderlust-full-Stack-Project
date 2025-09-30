
const Listing = require("./models/listing");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema , reviewSchema} = require("./server.js");
const Review = require("./models/reviews.js");

module.exports.isLoggedIn = (req, res , next) => {
    if(!req.isAuthenticated()){
        //redirect to information//
        req.session.redirectUrl = req.originalUrl;
        req.flash("error" , "you must be logged in to create listing!!");
        return res.redirect("/login");
    }
    next();
}

module.exports.saveRedirectUrl = (req, res , next) => {
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
}

module.exports.isOwner =  async (req, res , next) => {
    const { id } = req.params;
    let listing = await Listing.findById(id);
    const currUser = req.user;

   // Check if the logged-in user is the owner
    if (!listing.owner.equals(currUser._id)) {
        req.flash("error", "You are not the owner!");
        return res.redirect(`/listings/${id}`);
    }
    next();
}

module.exports.validateListing = (req, res , next) => {
    let {error} = listingSchema.validate(req.body)
    if(error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else{
        next();
    }
}

module.exports.validateReview = (req, res , next) => {
    let {error} = reviewSchema.validate(req.body)
    if(error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else{
        next();
    }
}



module.exports.isReviewAuthor = async (req, res, next) => {
    const { id, reviewId } = req.params; // id = listingId, reviewId = review._id
    const review = await Review.findById(reviewId);
    const currUser = req.user;

    if (!review) {
        req.flash("error", "Review not found!");
        return res.redirect(`/listings/${id}`);
    }

    // Check if the logged-in user is the author of the review
    if (!currUser || !review.author.equals(currUser._id)) {
        req.flash("error", "You are not the author of this review!");
        return res.redirect(`/listings/${id}`);
    }

    next();
}

