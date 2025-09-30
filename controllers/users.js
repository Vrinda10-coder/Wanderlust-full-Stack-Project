const User = require("../models/users.js");

module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
}


 module.exports.signup = async (req, res, next) => {
    try {
        const { username, email, password, confirmPassword } = req.body;

        // check confirm password
        if (password !== confirmPassword) {
            req.flash("error", "Passwords do not match");
            return res.redirect("/signup");
        }

        const newUser = new User({ username, email });

        // register user with passport-local-mongoose
        const registeredUser = await User.register(newUser, password);

        // login after signup
        req.login(registeredUser, (err) => {
            if (err) return next(err);
            req.flash("success", "Welcome to Wanderlust!");
            res.redirect("/listings");
        });

    } catch (err) {
        req.flash("error", err.message);
        res.redirect("/signup");
    }
}


module.exports.renderLoginForm =  (req, res) => {
    res.render("users/login.ejs");
}

module.exports.login =  (req, res) => {
        req.flash("success", "Welcome back!");
        const redirectUrl = res.locals.redirectUrl || "/listings"; // ✅ fallback to /listings
        res.redirect(redirectUrl);
    }

module.exports.logout = (req,res, next) => {
    req.logout((err) => {
        if(err){
            return next();
        }
    req.flash("success", "Your logged out!");
    res.redirect("/listings"); 

    });

}