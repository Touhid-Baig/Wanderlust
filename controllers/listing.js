const Listing=require("../models/listing");

module.exports.index=async(req,res)=>{
    const allListings=await Listing.find({});
    res.render("index.ejs",{allListings});
}

module.exports.new=(req,res)=>{
    res.render("new.ejs",{})
}

module.exports.showListings=async(req,res)=>{
    let {id}=req.params;
    const listing=await Listing.findById(id).populate("reviews")
    if(!listing){
        req.flash("error","Listing Does Not Exist!");
        res.redirect("/listings");
    }
    res.render("show.ejs",{listing});
}

module.exports.createListing= async(req,res)=>{
    const newListing=new Listing(req.body.listing);
    newListing.owner=req.user._id;
    await newListing.save();
    req.flash("success","New Listing created!");
    res.redirect("/listings");
}

module.exports.editListing=async(req,res)=>{
    let {id}=req.params;
    const listing=await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing Does Not Exist!");
        res.redirect("/listings");
    }
    res.render("edit.ejs",{listing});
}

module.exports.updateListing=async(req,res)=>{
    let {id}=req.params;
    await Listing.findByIdAndUpdate(id,{...req.body.listing});
    req.flash("success","Listing Updated!");
    res.redirect(`/listings/${id}`);
}

module.exports.deleteListing=async(req,res)=>{
    let {id}=req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success","Listing Deleted!");
    res.redirect("/listings");
}