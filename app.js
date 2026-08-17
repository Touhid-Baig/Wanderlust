if(process.env.NODE_ENV !="production"){
    require("dotenv").config();
}
const dns=require("dns");
dns.setServers(["1.1.1.1","8.8.8.8"]);

const express=require("express");
const app=express();
const mongoose=require("mongoose");
const Listing=require("./models/listing.js");
const path=require("path");
const methodOverride=require("method-override");
const ejsMate=require("ejs-mate");
const wrapAsync=require("./utils/wrapAsync.js");
const ExpressError=require("./utils/ExpressError.js");
const Review=require("./models/review.js");
const session=require("express-session");
const {MongoStore,createWebCryptoAdapter}=require("connect-mongo");



const flash=require("connect-flash");
const passport=require("passport");
const LocalStrategy=require("passport-local");
const User=require("./models/user.js");
const {isLoggedIn,saveRedirectUrl,isOwner,isAuthor}=require("./views/middleware/middleware.js");
const listingController=require("./controllers/listing.js");
const reviewController=require("./controllers/review.js");
const userController=require("./controllers/user.js");



app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"public")));

// import MongoStore, { createWebCryptoAdapter } from 'connect-mongo'

const dbUrl=process.env.ATLASDB_URL;



const store= MongoStore.create({
    mongoUrl:dbUrl,
    cryptoAdapter:createWebCryptoAdapter({
        secret:process.env.SESSION_SECRET
    })
})
// store.on("err",()=>{
//     console.log("error in mongo store",err);
// })


const sessionOptions={
    store:store,
    secret:process.env.SESSION_SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
    expires:Date.now()+7*24*60*60*1000,
    maxAge:7*24*60*60*1000,
    httpOnly:true
    },
};


app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()))
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currUser=req.user;
    next();
});


async function main() {
    await mongoose.connect(dbUrl);
}


app.listen(8080,()=>{
    console.log("listening port");
});

main()
    .then(()=>{
        console.log("Database is connected");
    }).catch((err)=>{
        console.log(err);
    });


// app.get("/",(req,res)=>{
//     res.send("server working");
// });

//new route
app.get("/listings/new",isLoggedIn,listingController.new
);

//all listings
app.get("/listings",wrapAsync(listingController.index));

//show route
app.get("/listings/:id",wrapAsync(listingController.showListings));

//create route
app.post("/listings",isLoggedIn,listingController.createListing);

//edit listing
app.get("/listings/:id/edit",isLoggedIn,isOwner,wrapAsync(listingController.editListing));

//update listing
app.put("/listings/:id",isLoggedIn,isOwner,wrapAsync(listingController.updateListing));

//delete listing
app.delete("/listings/:id",isLoggedIn,isOwner,wrapAsync(listingController.deleteListing));

//create review
app.post("/listings/:id/reviews",isLoggedIn,reviewController.createReview);

//delete review
app.delete("/listings/:id/reviews/:reviewId",isLoggedIn,isOwner,reviewController.deleteReview);

//signup paths
app.get("/signup",userController.signupForm);

app.post("/signup",wrapAsync(userController.signup));

//login
app.get("/login",userController.loginForm);

app.post("/login",saveRedirectUrl,
    passport.authenticate("local",{
    failureRedirect:"/login",
    failureFlash:true}),
    userController.login
);

//logout
app.get("/logout",userController.logout)

app.use((err,req,res,next)=>{
    next(new ExpressError(404,"page not found"));
});

app.use((err,req,res,next)=>{
    let {statusCode=500,message="Something went wrong"}=err;
    res.status(statusCode).send(message);
});