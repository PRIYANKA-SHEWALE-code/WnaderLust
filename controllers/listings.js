const axios = require("axios");
const Listing = require("../models/listing");

module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});

    allListings.forEach((listing) => {
        console.log({
            title: listing.title,
            price: listing.price,
            id: listing._id,
        });
    });

    res.render("listings/index.ejs", { allListings });
}

module.exports.renderNewForm = (req, res) => {
    
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    const listing = await Listing.findById(req.params.id).populate(
        {path: "reviews", populate: { path: "author" },}
    ).populate("owner");
    if(!listing){
        req.flash("error", "Listing you requested for does not exist");
        res.redirect("/listings");
    }

    console.log(listing);
    console.log("REVIEWS =", listing.reviews);
    console.log("FIRST REVIEW =", listing.reviews[0]);

  res.render("listings/show", { listing });
};

module.exports.createListing = async (req, res) => {
    const newListing = new Listing(req.body.listing);

    // Handle image: prefer uploaded file, fallback to URL, fallback to default
    if (req.file) {
        let url = req.file.path;
        let filename = req.file.filename;
        newListing.image = { url, filename };
    } else if (req.body.listing.imageUrl) {
        newListing.image = { url: req.body.listing.imageUrl, filename: "manual-url" };
    }

    const query = `${req.body.listing.location}, ${req.body.listing.country}`;

    const response = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
            params: {
                q: query,
                format: "json",
                limit: 1
            },
            headers: {
                "User-Agent": "WanderLust"
            }
        }
    );

    const lat = parseFloat(response.data[0].lat);
    const lon = parseFloat(response.data[0].lon);

    newListing.geometry = {
        type: "Point",
        coordinates: [lon, lat],
    };

    newListing.owner = req.user._id;

    await newListing.save();

    req.flash("success", "New Listing Created!");

    res.redirect("/listings");
};
   module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }

  let originalImageUrl = listing.image && listing.image.url;
  if (originalImageUrl) {
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
  }
  res.render("listings/edit", { listing, originalImageUrl });
};

    module.exports.updateListing = async (req, res) => {

    let { id } = req.params;

    if (req.body.listing.image.url.trim() === "") {
        req.body.listing.image.url =
            "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&auto=format&fit=crop";
    }

    let listing = await Listing.findByIdAndUpdate(id, req.body.listing);

    if(typeof req.file !== "undefined"){
     let url = req.file.path;
        let filename = req.file.filename;

        listing.image = {url, filename};
        await listing.save();
    }
    req.flash("success", "Listing Updated Successfully!");

    res.redirect(`/listings/${id}`);
};
    module.exports.destroyListing = async (req, res) => {
        let { id } = req.params;
        let deletedListing = await Listing.findByIdAndDelete(id);
        console.log(deletedListing);
         req.flash("success", "Listing Deleted Successfully!");
        res.redirect("/listings");
    };