// import mongoose from "mongoose";
const mongoose = require("mongoose")
// import bcrypt from "bcryptjs";
const bcrypt = require("bcryptjs")

const userSchema = new mongoose.Schema(
{
    email:{type:String,required:true,unique:true,lowercase:true,trim:true},
    password:{type:String,required:true,minlength:6,select:false},
    firstName:{type:String,required:true,trim:true},
    lastName:{type:String,required:true,trim:true},
    role:{type:String,enum:["customer","admin"],default:"customer"},
    isActive:{type:Boolean,default:true},
    phone:{type:String,trim:true},
    address:{
        street:{type:String,trim:true},
        city:{type:String,trim:true},
        state:{type:String,trim:true},
        zip:{type:String,trim:true},
        country:{type:String,trim:true},
    },
    dateOfBirth:{type:Date},
    gender:{type:String,enum:["female","male","prefer-not-to-say"]},
    avatarUrl:{type:String},
},
{timestamps:true}
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.checkPassword=function(plain){
    return bcrypt.compare(plain,this.password);
}
userSchema.set("toJSON",{
    transform:(_doc,ret)=>{
        delete ret.password;
        delete ret.__v;
        ret.avatarUrl = ret.avatarUrl ? "/api/v1/auth/me/avatar" : undefined;
        return ret;
    },
});

module.exports =  mongoose.model("User",userSchema);