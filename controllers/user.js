const User=require("../models/user");

module.exports.signupForm=(req,res)=>{
    res.render("signup.ejs");
}

module.exports.signup=async(req,res,next)=>{
    try{
        let {username,email,password}=req.body;
        const newUser=new User({username,email});
        const registeredUser=await User.register(newUser,password);
        req.login(registeredUser,(err)=>{
            if(err){
                return next(err);
            }
        req.flash("success","Welcome To Wanderlust!");
        res.redirect("/listings");
        })
        
        }catch(e){
            req.flash("error",e.message);
            res.redirect("/signup");
    }
}

module.exports.loginForm=(req,res)=>{
    res.render("login.ejs");
}

module.exports.login=async(req,res)=>{
        req.flash("success","Welcome To Wanderlust!");
        let redirect=res.locals.redirectUrl || "/listings";
        res.redirect(redirect);
}

module.exports.logout=(req,res,next)=>{
    req.logout((err)=>{
        if(err){
           return next(err);
        }
            req.flash("success","You logged out successfully!");
            res.redirect("/listings");
    })
}