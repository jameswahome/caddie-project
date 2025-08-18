//@ts-check
import User from "../../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotEnv from "dotenv";
import { validateEmail } from "../../helpers/validation.js";
import validator from "validator";
import Member from "../../models/Member.js";
import Caddie from "../../models/Caddie.js";
import mongoose from "mongoose";
import Character from "../../models/Character.js";
dotEnv.config();

const getUsers = async (req, res) => {
  try {
    const users = await User.find(
      {},
      {
        password: 0,
      }
    );

    res.status(200).json({
      data: users,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const getUser = async (req, res) => {
  try {
    const id = req.params.id;

    if (!id) {
      return res.status(404).json({
        message: "Id is required",
      });
    }

    const user = await User.findById(id, {
      password: 0,
    });
    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }

    res.status(200).json({
      data: user,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      gender,
      yearOfBirth,
      password,
      confirmPassword,
      role,
      level,
      price,
      bio,
      characterIds,
    } = req.body;

    if (!email || !validator.isEmail(email)) {
      return res.status(400).json({
        message: "A valid Email is required",
      });
    }
    if (
      !gender ||
      !validator.isIn(gender.toLowerCase(), ["male", "female", "other"])
    ) {
      return res.status(400).json({
        message: "A valid gender is required",
      });
    }

    if (!password || !validator.isLength(password, { min: 6 })) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      });
    }

    if (!confirmPassword || !validator.isLength(confirmPassword, { min: 6 })) {
      return res.status(400).json({
        message: "Confirm Password must be at least 6 characters long",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Password does not match",
      });
    }
    if (!role || !validator.isIn(role, ["member", "admin", "caddie"])) {
      return res.status(400).json({
        message: "Invalid role",
      });
    }
    if (!name || !validator.isLength(name, { min: 3 })) {
      return res.status(400).json({
        message: "Name must be at least 3 characters long",
      });
    }
    if (!phone || !validator.isLength(phone, { min: 10 })) {
      return res.status(400).json({
        message: "Phone must be at least 10 characters long",
      });
    }
    if (
      !yearOfBirth ||
      !validator.isLength(yearOfBirth.toString(), { min: 4 }) ||
      !validator.isLength(yearOfBirth.toString(), { max: 4 }) ||
      !validator.isInt(yearOfBirth.toString()) ||
      yearOfBirth < 1900 ||
      yearOfBirth > new Date().getFullYear()
    ) {
      return res.status(400).json({
        message: "Year of birth must be 4 characters long",
      });
    }

    const lowerLaceEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: lowerLaceEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exist",
      });
    }
    if (role === "member") {
      if (
        !level ||
        !validator.isIn(level, [
          "beginner",
          "High Handicap",
          "Low Handicap",
          "Mid Handicap",
          "Scratch Golfer",
          "Professional",
        ])
      ) {
        return res.status(400).json({
          message: "Invalid level",
        });
      }
    }
    if (role === "caddie") {
      if (!price || !validator.isFloat(price.toString())) {
        return res.status(400).json({
          message: "Invalid price",
        });
      }
      if (characterIds.length > 0) {
        const characters = await Character.find({
          _id: { $in: characterIds },
        });
        if (characters.length !== characterIds.length) {
          return res.status(400).json({
            message: "Invalid Characters",
          });
        }
      }
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: lowerLaceEmail,
      phone,
      gender: gender.toLowerCase(),
      yearOfBirth,
      password: hashedPassword,
      role,
    });
    if (role === "member") {
      await Member.create({
        userId: user.id,
        level,
      });
    }
    if (role === "caddie") {
      const caddiePayload = {
        userId: user.id,
        rating: 5.0,
        price: price,
        bio: bio || "",
      };

      if (characterIds.length > 0) {
        caddiePayload.characterIds = characterIds;
      }

      await Caddie.create(caddiePayload);
    }

    res.status(201).json({
      data: user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      gender,
      yearOfBirth,
      level,
      price,
      bio,
      characterIds,
    } = req.body;
    const id = req.userId;
    if (!id) {
      return res.status(400).json({
        message: "Id is required",
      });
    }

    if (!email || !validator.isEmail(email)) {
      return res.status(400).json({
        message: "A valid Email is required",
      });
    }
    if (
      !gender ||
      !validator.isIn(gender.toLowerCase(), ["male", "female", "other"])
    ) {
      return res.status(400).json({
        message: "A valid gender is required",
      });
    }
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }
    const role = user.role;

    if (!role || !validator.isIn(role, ["member", "admin", "caddie"])) {
      return res.status(400).json({
        message: "Invalid role",
      });
    }
    if (!name || !validator.isLength(name, { min: 3 })) {
      return res.status(400).json({
        message: "Name must be at least 3 characters long",
      });
    }
    if (!phone || !validator.isLength(phone, { min: 10 })) {
      return res.status(400).json({
        message: "Phone must be at least 10 characters long",
      });
    }
    if (
      !yearOfBirth ||
      !validator.isLength(yearOfBirth.toString(), { min: 4 }) ||
      !validator.isLength(yearOfBirth.toString(), { max: 4 }) ||
      !validator.isInt(yearOfBirth.toString()) ||
      yearOfBirth < 1900 ||
      yearOfBirth > new Date().getFullYear()
    ) {
      return res.status(400).json({
        message: "Year of birth must be 4 characters long",
      });
    }

    const lowerLaceEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: lowerLaceEmail,
      _id: { $ne: id },
    });

    if (existingUser) {
      return res.status(400).json({
        message: "You can't update to this email",
      });
    }
    if (role === "member") {
      if (
        !level ||
        !validator.isIn(level, [
          "beginner",
          "High Handicap",
          "Low Handicap",
          "Mid Handicap",
          "Scratch Golfer",
          "Professional",
        ])
      ) {
        return res.status(400).json({
          message: "Invalid level",
        });
      }
    }
    if (role === "caddie") {
      if (!price || !validator.isFloat(price.toString())) {
        return res.status(400).json({
          message: "Invalid price",
        });
      }
      if (characterIds.length > 0) {
        const characters = await Character.find({
          _id: { $in: characterIds },
        });
        if (characters.length !== characterIds.length) {
          return res.status(400).json({
            message: "Invalid Characters",
          });
        }
      }
    }

    const emailLowerCase = email.toLowerCase().trim();

    await user.updateOne({
      email: emailLowerCase,
      name,
      phone,
      gender,
      yearOfBirth,
    });
    await user.save();
    if (role === "member") {
      const member = await Member.findOne({
        userId: user.id,
      });
      if (!member) {
        return res.status(404).json({
          message: "Member not found!",
        });
      }
      await member.updateOne({
        level,
      });
      await member.save();
    }
    if (role === "caddie") {
      const caddie = await Caddie.findOne({
        userId: user.id,
      });
      if (!caddie) {
        return res.status(404).json({
          message: "Caddie not found!",
        });
      }
      await caddie.updateOne({
        price,
        bio,
      });
      await caddie.save();
      if (characterIds.length > 0) {
        await caddie.updateOne({
          characterIds,
        });
        await caddie.save();
      }
    }

    res.status(200).json({
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!req.userId) {
      return res.status(400).json({
        message: "User id is required",
      });
    }
    if (!currentPassword || currentPassword.trim().length === 0) {
      return res.status(400).json({
        message: "Current password is required",
      });
    }
    if (!newPassword || newPassword.trim().length === 0) {
      return res.status(400).json({
        message: "New password is required",
      });
    }
    if (!confirmPassword || confirmPassword.trim().length === 0) {
      return res.status(400).json({
        message: "Confirm password is required",
      });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New password and confirm password do not match",
      });
    }
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }
    const isEqual = await bcrypt.compare(currentPassword, user.password);
    if (!isEqual) {
      return res.status(400).json({
        message: "Invalid current password",
      });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await user.updateOne({
      password: hashedPassword,
    });
    await user.save();
    res.status(200).json({
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) {
      return res.status(400).json({
        message: "Id is required",
      });
    }
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        message: "user not found!",
      });
    }
    await user.deleteOne();
    res.status(200).json({
      message: "user deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !validator.isEmail(email)) {
      return res.status(400).json({
        message: "A valid Email is required",
      });
    }
    if (!password || password.trim().length === 0) {
      return res.status(400).json({
        message: "Password is required",
      });
    }
    if (!process.env.JWT_KEY) {
      return res.status(500).json({
        message: "Something went wrong!",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });
    if (!user) {
      return res.status(400).json({
        message: "invalid credentials",
      });
    }
    const isEqual = await bcrypt.compare(password, user.password);
    if (!isEqual) {
      return res.status(400).json({
        message: "invalid credentials",
      });
    }
    let payload = {
      userId: user.id,
      email: user.email,
      memberId: "",
      caddyId: "",
    };

    let caddy = null;
    let member = null;
    if (user.role === "member") {
      member = await Member.findOne({
        userId: user.id,
      });
      if (!member) {
        return res.status(400).json({
          message: "invalid credentials",
        });
      }
      payload.memberId = member.id;
    }
    if (user.role === "caddie") {
      caddy = await Caddie.findOne({
        userId: user.id,
      });
      if (!caddy) {
        return res.status(400).json({
          message: "invalid credentials",
        });
      }
      payload.caddyId = caddy.id;
    }
    const token = jwt.sign(payload, process.env.JWT_KEY, {
      expiresIn: "2d",
    });
    const returnedUser = user.toObject();
    //@ts-ignore
    delete returnedUser.password;

    res.status(200).json({
      data: {
        token,
        user: returnedUser,
        member,
        caddy,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const getMembers = async (req, res) => {
  try {
    const members = await Member.find().populate("userId", {
      password: 0,
    });

    res.status(200).json({
      data: members,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const getMember = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) {
      return res.status(400).json({
        message: "Id is required",
      });
    }
    const member = await Member.findById(id).populate("userId", {
      password: 0,
    });
    if (!member) {
      return res.status(404).json({
        message: "Member not found!",
      });
    }

    res.status(200).json({
      data: member,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const getCaddies = async (req, res) => {
  try {
    const filter = {};
    if (req.query.rating) {
      const rating = Number(req.query.rating);

      if (validator.isFloat(rating.toString())) {
        filter.rating = { $gte: rating };
      }
    }

    if (req.query["priceRange[]"]) {
      const priceRange = req.query["priceRange[]"];

      // Convert string array to numbers
      const minPrice = Number(priceRange[0]);
      const maxPrice = Number(priceRange[1]);

      if (
        validator.isInt(minPrice.toString()) &&
        validator.isInt(maxPrice.toString())
      ) {
        filter.price = {
          $gte: minPrice,
          $lte: maxPrice,
        };
      }
    }
    if (
      req.query.gender &&
      validator.isIn(req.query.gender.toLowerCase(), ["male", "female"])
    ) {
      const users = await User.find({
        gender: req.query.gender.toLowerCase(),
      });

      filter.userId = { $in: users.map((user) => user._id) };
    }
    let searchTerm = req.query.searchTerm;
    if (searchTerm) {
      // Find matching users
      const users = await User.find({
        $or: [
          { name: { $regex: searchTerm, $options: "i" } },
          { email: { $regex: searchTerm, $options: "i" } },
          { phone: { $regex: searchTerm, $options: "i" } },
        ],
      }).select("_id");

      const userMatchIds = users.map((u) => u._id);

      const searchConditions = [
        { userId: { $in: userMatchIds } },
        { rating: { $regex: searchTerm, $options: "i" } },
        { price: { $regex: searchTerm, $options: "i" } },
        { bio: { $regex: searchTerm, $options: "i" } },
      ];

      if (/^[0-9a-fA-F]{24}$/.test(searchTerm)) {
        //@ts-ignore
        searchConditions.push({ _id: searchTerm });
      }

      filter.$or = searchConditions;
    }

    const caddies = await Caddie.aggregate([
      {
        $lookup: {
          from: "ratings",
          localField: "_id",
          foreignField: "caddieId",
          as: "ratings",
        },
      },

      {
        $lookup: {
          from: "bookings",
          localField: "_id",
          foreignField: "caddieId",
          as: "bookings",
          pipeline: [
            {
              $match: {
                //accepted or completed
                $or: [{ status: "accepted" }, { status: "completed" }],
              },
            },
          ],
        },
      },
      {
        $addFields: {
          reviewCount: { $size: "$ratings" },
          bookingCount: { $size: "$bookings" },
        },
      },
      {
        $project: {
          ratings: 0,
          bookings: 0,
          "userId.password": 0,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "userId",
        },
      },
      {
        $lookup: {
          from: "characters",
          localField: "characterIds",
          foreignField: "_id",
          as: "characterIds",
        },
      },
      { $unwind: "$userId" },
      {
        $match: filter,
      },
    ]);

    res.status(200).json({
      data: caddies,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const getCaddy = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) {
      return res.status(400).json({
        message: "Id is required",
      });
    }
    const caddy = await Caddie.aggregate([
      {
        $lookup: {
          from: "ratings",
          localField: "_id",
          foreignField: "caddieId",
          as: "ratings",
        },
      },

      {
        $lookup: {
          from: "bookings",
          localField: "_id",
          foreignField: "caddieId",
          as: "bookings",
          pipeline: [
            {
              $match: {
                //accepted or completed
                $or: [{ status: "accepted" }, { status: "completed" }],
              },
            },
          ],
        },
      },
      {
        $addFields: {
          reviewCount: { $size: "$ratings" },
          bookingCount: { $size: "$bookings" },
          reviews: "$ratings",
        },
      },
      {
        $project: {
          ratings: 0,
          bookings: 0,
          "userId.password": 0,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "userId",
        },
      },
      {
        $lookup: {
          from: "characters",
          localField: "characterIds",
          foreignField: "_id",
          as: "characterIds",
        },
      },
      { $unwind: "$userId" },
      {
        $match: { _id: mongoose.Types.ObjectId.createFromHexString(id) },
      },
    ]);
    if (caddy.length === 0) {
      return res.status(404).json({
        message: "Caddy not found!",
      });
    }

    res.status(200).json({
      data: caddy[0],
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const currentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }
    let member = null;
    let caddy = null;
    if (user.role === "member") {
      member = await Member.findOne({ userId: user.id });
      if (!member) {
        return res.status(404).json({
          message: "Something went wrong!",
        });
      }
    }
    if (user.role === "caddie") {
      caddy = await Caddie.findOne({ userId: user.id });
      if (!caddy) {
        return res.status(404).json({
          message: "Something went wrong!",
        });
      }
    }
    res.status(200).json({
      data: {
        user,
        member,
        caddy,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

export {
  getUser,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  loginUser,
  getMembers,
  getCaddies,
  getCaddy,
  getMember,
  updatePassword,
  currentUser,
};
