const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const { listingSchema } = require("./schema.js");
const ExpressError = require("./utils/ExpressError");


const MONGO_URL = 'mongodb://127.0.0.1:27017/wanderlust';

main().then(() => {
    console.log("connected to db")
}).catch(err => {
    console.log(err)
})

async function main() {
    await mongoose.connect(MONGO_URL);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(methodOverride('_method'));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

app.get("/", (req, res) => {
    res.send("hi i am a  root");
});

const validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);
        if (error) {
            const msg = error.details.map(el => el.message).join(",");
            console.log("VALIDATION ERROR:", msg);
            return next(new ExpressError(msg, 400));
        } else{
            next();
        }
        
};

app.get("/listings", wrapAsync(async(req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", {allListings});
    }));

    app.get("/listings/new", async(req, res) => {
        res.render("listings/new.ejs");
    });

    app.get("/listings/:id", wrapAsync(async(req, res) => {
        let {id} = req.params;
        const listing =  await Listing.findById(id)
        res.render("listings/show.ejs", {listing});
    }));

    app.post("/listings", validateListing, wrapAsync(async(req, res, next) => {
        let listingData = req.body.listing;
        if (!listingData) {
            return next(new ExpressError("Listing data is required", 400));
        }
        // If image is empty, let Mongoose use the default
        if (!listingData.image || listingData.image.trim() === "") {
            delete listingData.image;
        }
        const newListing = new Listing(listingData);
        await newListing.save();
        res.redirect("/listings");

    }));

    

// app.get("/testListing", async (req, res) => {
   
//         let sampleListing = new Listing({
//             title: "My New Villa",
//             description: "By the beach",
//             price: 1200,
//             location: "Calangute, Goa",
//             country: "India"
//         });

//         const saved = await sampleListing.save();
//         console.log("sample saved");
//         res.send("successfull testing");
// });

app.get("/listings/:id/edit", wrapAsync(async(req, res) => {
    const {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs", {listing});
}));

app.put("/listings/:id",  validateListing, wrapAsync(async(req, res) => {
    const {id} = req.params;
    let updateData = {...req.body.listing};
    // If image is empty, let Mongoose keep the existing one or use default
    if (!updateData.image || updateData.image.trim() === "") {
        delete updateData.image;
    }
    const updatedListing = await Listing.findByIdAndUpdate(id, updateData);
    res.redirect(`/listings/${updatedListing._id}`);
}));

app.delete("/listings/:id", wrapAsync(async(req, res) => {
    const {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    res.redirect("/listings");
}));

app.use((err, req, res, next) => {
    const { statusCode = 500 } = err;
    if (!err.message) err.message = 'Something went wrong';
    res.render("error.ejs", {message: err.message, statusCode});
    // res.status(statusCode).send(err.message);
});

app.listen(3002, () => {
    console.log("server is listening to port 3002");
});