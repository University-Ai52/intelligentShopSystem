// import{Router} from "express";
// import{z} from "zod";
// import User from "../models/User.js";
// import { signToken } from "../lib/token.js";
// import { auth } from "../middleware/auth.js";
// import { validate } from "../middleware/validate.js";
// import { ah } from "../middleware/errorHandler.js";
const Router = require("express")
const z = require("zod")
const User = require("../models/user")
const { signToken } = require("../lib/token")
const { auth } = require("../middleware/auth")
const { validate } = require("../middleware/validate")
const { ah } = require("../middleware/errorHandler")
const multer = require("multer")
const fs = require("node:fs/promises")
const path = require("node:path")
const { randomBytes } = require("node:crypto")



const router=Router();
const registerSchema=z.object({
    email:z.string().email(),
    password:z.string().min(6),
    firstName:z.string().min(3),
    lastName:z.string().min(3),
    phone:z.string().optional(),
})

const loginSchema=z.object({
    email:z.string().email(),
    password:z.string().min(1),
});

const profileSchema=z.object({
    firstName:z.string().trim().min(3).max(80),
    lastName:z.string().trim().min(3).max(80),
    email:z.string().trim().email(),
    phone:z.string().trim().max(30).optional(),
    address:z.object({
        street:z.string().trim().max(200),
        city:z.string().trim().max(100),
        state:z.string().trim().max(100),
        zip:z.string().trim().max(30),
        country:z.string().trim().max(100),
    }).optional(),
    dateOfBirth:z.union([
        z.literal(""),
        z.iso.date().refine((date)=>date<=new Date().toISOString().slice(0,10)),
    ]).optional(),
    gender:z.enum(["","female","male","non-binary","prefer-not-to-say"]).optional(),
});

const avatarDirectory=path.join(__dirname,"..","uploads","avatars");
const avatarUpload=multer({
    storage:multer.memoryStorage(),
    limits:{fileSize:5*1024*1024,files:1},
});

const uploadAvatar=(req,res,next)=>{
    avatarUpload.single("avatar")(req,res,(error)=>{
        if(error instanceof multer.MulterError && error.code==="LIMIT_FILE_SIZE"){
            return res.status(413).json({message:"Avatar image must be 5 MB or smaller"});
        }
        if(error instanceof multer.MulterError){
            return res.status(400).json({message:"Invalid avatar upload"});
        }
        if(error) return next(error);
        next();
    });
};

const parseMultipartAddress=(req,res,next)=>{
    if(typeof req.body.address==="string"){
        try{
            req.body.address=JSON.parse(req.body.address);
        }catch{
            return res.status(400).json({message:"Invalid profile address"});
        }
    }
    next();
};

const getAvatarExtension=(buffer)=>{
    if(buffer.length>=8 && buffer.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]))){
        return "png";
    }
    if(buffer.length>=3 && buffer[0]===0xff && buffer[1]===0xd8 && buffer[2]===0xff){
        return "jpg";
    }
    if(buffer.length>=12 && buffer.toString("ascii",0,4)==="RIFF" && buffer.toString("ascii",8,12)==="WEBP"){
        return "webp";
    }
    return null;
};

router.post("/register",validate(registerSchema),ah(async(req,res)=>{
    const email = req.body.email.trim().toLowerCase();
    const exists=await User.findOne({email});
    if(exists) return res.status(409).json({message:"Email already exists"});
    const user=await User.create({...req.body,email});
    res.status(201).json({user:user.toJSON(),accessToken:signToken(user)});
}));

router.post("/login",validate(loginSchema),ah(async(req,res)=>{
    const email = req.body.email.trim().toLowerCase();
    const user=await User.findOne({email}).select("+password");
    if(!user || !user.isActive || !(await user.checkPassword(req.body.password))){
        return res.status(401).json({message:"Invalid email or password"});
    }
    res.json({user:user.toJSON(),accessToken:signToken(user)});
}));

router.post("/logout",auth,(_req,res)=>{
    res.json({message:"Logged out successfully"});
});

router.get("/me",auth,(req,res)=>{
    res.json(req.user.toJSON());
});

router.get("/me/avatar",auth,(req,res,next)=>{
    const avatarMatch=typeof req.user.avatarUrl==="string"
        ? /^\/uploads\/avatars\/([a-f0-9]{24}-[a-f0-9]{32}\.(?:jpg|png|webp))$/i.exec(req.user.avatarUrl)
        : null;
    if(!avatarMatch) return res.status(404).json({message:"Profile avatar not found"});

    res.set({
        "Cache-Control":"private, no-store",
        "X-Content-Type-Options":"nosniff",
    });
    res.sendFile(path.join(avatarDirectory,avatarMatch[1]),(error)=>{
        if(!error) return;
        if(error.code==="ENOENT"){
            return res.status(404).json({message:"Profile avatar not found"});
        }
        next(error);
    });
});

router.patch("/me",auth,uploadAvatar,parseMultipartAddress,validate(profileSchema),ah(async(req,res)=>{
    const email = req.body.email.toLowerCase();
    const existingUser = await User.findOne({
        email,
        _id: { $ne: req.user._id },
    });
    if(existingUser) return res.status(409).json({message:"Email already exists"});

    let newAvatarPath;
    if(req.file){
        const extension=getAvatarExtension(req.file.buffer);
        if(!extension) return res.status(400).json({message:"Avatar must be a valid JPEG, PNG, or WebP image"});
        const fileName=`${req.user._id}-${randomBytes(16).toString("hex")}.${extension}`;
        await fs.mkdir(avatarDirectory,{recursive:true});
        await fs.writeFile(path.join(avatarDirectory,fileName),req.file.buffer,{flag:"wx"});
        newAvatarPath=`/uploads/avatars/${fileName}`;
    }

    const previousAvatarPath=req.user.avatarUrl;
    req.user.firstName = req.body.firstName;
    req.user.lastName = req.body.lastName;
    req.user.email = email;
    req.user.phone = req.body.phone || undefined;
    if(req.body.address){
        const hasAddress=Object.values(req.body.address).some((value)=>value);
        req.user.address=hasAddress ? req.body.address : undefined;
    }
    if(req.body.dateOfBirth!==undefined){
        req.user.dateOfBirth=req.body.dateOfBirth || undefined;
    }
    if(req.body.gender!==undefined){
        req.user.gender=req.body.gender || undefined;
    }
    if(newAvatarPath) req.user.avatarUrl=newAvatarPath;

    try{
        await req.user.save();
    }catch(error){
        if(newAvatarPath){
            await fs.unlink(path.join(avatarDirectory,path.basename(newAvatarPath)));
        }
        throw error;
    }

    const previousAvatarFile=typeof previousAvatarPath==="string"
        ? /^\/uploads\/avatars\/[a-f0-9]{24}-[a-f0-9]{32}\.(jpg|png|webp)$/.exec(previousAvatarPath)
        : null;
    if(newAvatarPath && previousAvatarFile){
        try{
            await fs.unlink(path.join(avatarDirectory,path.basename(previousAvatarPath)));
        }catch(error){
            if(error.code!=="ENOENT") console.error("Could not remove previous profile avatar",error);
        }
    }

    res.json(req.user.toJSON());
}));

module.exports =  router;
