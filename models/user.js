const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const passportLocalMongoose=require("passport-local-mongoose").default;

userSchema=new Schema({
    email:{
        type:String,
    },
});

userSchema.plugin(passportLocalMongoose);

module.exports=mongoose.model("user",userSchema);