//@ts-check
import Booking from "../../models/Booking.js";
import Member from "../../models/Member.js";
import Caddie from "../../models/Caddie.js";
import validator from "validator";
import Rating from "../../models/Review.js";
import User from "../../models/User.js";
import mongoose from "mongoose";

const getBookings = async (req, res) => {
  try {
    const filter = {};
    if (req.query.caddieId) {
      filter.caddieId = req.query.caddieId;
    }
    if (req.query.memberId) {
      filter.memberId = req.query.memberId;
    }
    if (req.query.date) {
      filter.date = req.query.date;
    }
    if (req.query.time) {
      filter.time = req.query.time;
    }
    if (
      req.query.status &&
      validator.isIn(req.query.status, [
        "pending",
        "accepted",
        "rejected",
        "completed",
        "cancelled",
      ])
    ) {
      filter.status = req.query.status;
    }
    if (req.query.price) {
      filter.price = req.query.price;
    }
    if (req.query.paymentStatus) {
      filter.paymentStatus = req.query.paymentStatus;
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

      // Find caddies and members linked to those users
      const [matchingCaddies, matchingMembers] = await Promise.all([
        Caddie.find({ userId: { $in: userMatchIds } }).select("_id"),
        Member.find({ userId: { $in: userMatchIds } }).select("_id"),
      ]);

      const caddieIds = matchingCaddies.map((c) => c._id);
      const memberIds = matchingMembers.map((m) => m._id);

      const searchConditions = [
        { time: { $regex: searchTerm, $options: "i" } },
        { status: { $regex: searchTerm, $options: "i" } },
        { paymentStatus: { $regex: searchTerm, $options: "i" } },
        { location: { $regex: searchTerm, $options: "i" } },
        { notes: { $regex: searchTerm, $options: "i" } },
        { caddieId: { $in: caddieIds } },
        { memberId: { $in: memberIds } },
      ];

      if (/^[0-9a-fA-F]{24}$/.test(searchTerm)) {
        //@ts-ignore
        searchConditions.push({ _id: searchTerm });
      }

      filter.$or = searchConditions;
    }

    if (req.caddieId) {
      filter.caddieId = req.caddieId;
    }
    if (req.memberId) {
      filter.memberId = req.memberId;
    }

    const bookings = await Booking.find(filter)
      .populate({
        path: "caddieId",
        populate: [
          {
            path: "userId",
            select: "-password",
          },
          {
            path: "characterIds",
          },
        ],
      })
      .populate({
        path: "memberId",
        populate: {
          path: "userId",
          select: "-password",
        },
      })
      .populate({
        path: "reviewId",
      })
      .sort({
        createdAt: -1,
      });
    res.status(200).json({
      data: bookings,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const getBooking = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) {
      return res.status(400).json({
        message: "Id is required",
      });
    }
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({
        message: "Booking not found!",
      });
    }
    res.status(200).json({
      data: booking,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const createBooking = async (req, res) => {
  try {
    const { caddieId, memberId, date, time, location, notes } = req.body;

    let memberUUID = memberId;

    if (req.role === "member") {
      const reqMemberId = req.memberId;
      if (!reqMemberId || !validator.isMongoId(reqMemberId)) {
        return res.status(400).json({
          message: "Invalid memberId",
        });
      }
      memberUUID = reqMemberId;
    }
    if (req.role === "caddie") {
      return res.status(400).json({
        message: "Unauthorized!",
      });
    }
    if (!caddieId || !validator.isMongoId(caddieId)) {
      return res.status(400).json({
        message: "Invalid caddieId",
      });
    }
    if (!memberUUID || !validator.isMongoId(memberUUID)) {
      return res.status(400).json({
        message: "Invalid memberId",
      });
    }
    if (!date || !validator.isDate(date)) {
      return res.status(400).json({
        message: "Invalid date",
      });
    }
    if (!time || !validator.isTime(time)) {
      return res.status(400).json({
        message: "Invalid time",
      });
    }

    // if (!location || !validator.isLength(location, { min: 3 })) {
    //   return res.status(400).json({
    //     message: "Invalid location",
    //   });
    // }
    const [caddie, member] = await Promise.all([
      Caddie.findById(caddieId),
      Member.findById(memberUUID),
    ]);
    if (!caddie || !member) {
      return res.status(404).json({
        message: "Caddie or member not found!",
      });
    }

    const booking = await Booking.create({
      caddieId: caddie.id,
      memberId: member.id,
      price: caddie.price,
      date,
      time,
      location: location || "",
      notes: notes || "",
    });
    res.status(201).json({
      data: booking,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const updateBooking = async (req, res) => {
  try {
    const id = req.params.id;
    const { date, time, location, notes } = req.body;
    if (!id) {
      return res.status(400).json({
        message: "Id is required",
      });
    }
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({
        message: "Booking not found!",
      });
    }
    booking.updateOne({
      date,
      time,
      location,
      notes: notes || "",
    });
    await booking.save();
    res.status(201).json({
      data: booking,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const acceptOrRejectBooking = async (req, res) => {
  try {
    const id = req.params.id;
    const { status } = req.body;
    if (!id) {
      return res.status(400).json({
        message: "Id is required",
      });
    }
    if (
      !status ||
      !validator.isIn(status, [
        "accepted",
        "rejected",
        "completed",
        "cancelled",
      ])
    ) {
      return res.status(400).json({
        message: "Invalid status",
      });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({
        message: "Booking not found!",
      });
    }
    // Define invalid status transitions
    const invalidTransitions = {
      accepted: ["rejected", "accepted"],
      rejected: ["accepted", "rejected"],
      completed: ["cancelled", "completed"],
      cancelled: ["completed", "rejected", "cancelled"],
    };

    // Check if transition is invalid
    if (invalidTransitions[status]?.includes(booking.status)) {
      const messages = {
        accepted: "Booking already accepted!",
        rejected: "Booking already rejected!",
        completed: "Booking already completed!",
        cancelled:
          booking.status === "completed"
            ? "Booking already completed!"
            : booking.status === "rejected"
            ? "Booking already rejected!"
            : "Booking already cancelled!",
      };

      return res.status(400).json({
        message:
          messages[booking.status] || `Booking already ${booking.status}!`,
      });
    }

    await booking.updateOne({
      status,
    });
    await booking.save();
    res.status(201).json({
      data: booking,
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const deleteBooking = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) {
      return res.status(400).json({
        message: "Id is required",
      });
    }
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({
        message: "Booking not found!",
      });
    }
    await booking.deleteOne();
    res.status(200).json({
      message: "Booking deleted successfully!",
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const rateBooking = async (req, res) => {
  try {
    const id = req.params.id;
    const { rating, comment } = req.body;
    if (!id) {
      return res.status(400).json({
        message: "Id is required",
      });
    }

    if (
      !rating ||
      !validator.isFloat(rating.toString()) ||
      rating < 1 ||
      rating > 5
    ) {
      return res.status(400).json({
        message: "Rating is required",
      });
    }

    const [booking, existingReview] = await Promise.all([
      Booking.findById(id),
      Rating.findOne({ bookingId: id }),
    ]);
    if (!booking) {
      return res.status(404).json({
        message: "Booking not found!",
      });
    }
    if (existingReview) {
      return res.status(400).json({
        message: "Review already exists!",
      });
    }
    const review = await Rating.create({
      caddieId: booking.caddieId,
      memberId: booking.memberId,
      bookingId: booking.id,
      rating,
      comment: comment || "",
    });
    await booking.updateOne({
      reviewId: review.id,
    });
    await booking.save();
    //get all reviews for a caddie
    const [reviews, caddie] = await Promise.all([
      Rating.find({ caddieId: booking.caddieId }),
      Caddie.findById(booking.caddieId),
    ]);
    const totalRating = reviews.reduce((acc, review) => acc + review.rating, 0);
    const averageRating = totalRating / reviews.length;
    if (caddie) {
      await caddie.updateOne({
        rating: averageRating,
      });
      await caddie.save();
    }

    res.status(201).json({
      data: review,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const memberAnalytics = async (req, res) => {
  try {
    const member = await Member.findById(req.memberId);
    if (!member) {
      return res.status(404).json({
        message: "Member not found!",
      });
    }
    const [analytics, recentBookings] = await Promise.all([
      Booking.aggregate([
        {
          $match: {
            memberId: mongoose.Types.ObjectId.createFromHexString(member.id),
          },
        },
        {
          $group: {
            _id: null,
            totalBookings: { $sum: 1 },
            pendingBookings: {
              $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
            },
            completedBookings: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
            },
            totalRevenue: { $sum: "$price" },
            averageRating: { $avg: "$rating" },
          },
        },
      ]),
      Booking.find({
        memberId: mongoose.Types.ObjectId.createFromHexString(member.id),
      })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("_id date time status price createdAt")
        .populate({
          path: "caddieId",
          populate: {
            path: "userId",
            select: "-password",
          },
        }),
    ]);
    res.status(200).json({
      data: {
        ...analytics[0],
        recentBookings,
      },
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};
const caddyAnalytics = async (req, res) => {
  try {
    const caddy = await Caddie.findById(req.caddyId);
    if (!caddy) {
      return res.status(404).json({
        message: "Caddy not found!",
      });
    }
    const [analytics, recentBookings, reviewCount] = await Promise.all([
      Booking.aggregate([
        {
          $match: {
            caddieId: mongoose.Types.ObjectId.createFromHexString(caddy.id),
          },
        },
        {
          $group: {
            _id: null,
            totalBookings: { $sum: 1 },
            pendingBookings: {
              $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
            },
            completedBookings: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
            },
            upcomingBookings: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gt: ["$date", new Date()] },
                      { $eq: ["$status", "accepted"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            totalRevenue: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, "$price", 0] },
            },
            monthlyRevenue: {
              $sum: {
                $cond: [
                  { $eq: [{ $month: "$date" }, new Date().getMonth()] },
                  { $cond: [{ $eq: ["$status", "completed"] }, "$price", 0] },
                  0,
                ],
              },
            },
            averageRating: { $avg: "$rating" },
          },
        },
      ]),
      Booking.find({
        caddieId: mongoose.Types.ObjectId.createFromHexString(caddy.id),
      })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("_id date time status price createdAt")
        .populate({
          path: "caddieId",
          populate: [
            {
              path: "userId",
              select: "-password",
            },
            {
              path: "characterIds",
            },
          ],
        }),
      Rating.aggregate([
        {
          $match: {
            caddieId: mongoose.Types.ObjectId.createFromHexString(caddy.id),
          },
        },
        {
          $group: {
            _id: null,
            reviewCount: { $sum: 1 },
          },
        },
      ]),
    ]);
    res.status(200).json({
      data: {
        ...analytics[0],
        recentBookings,
        reviewCount: reviewCount[0] || 0,
        caddy,
      },
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};
const adminAnalytics = async (req, res) => {
  try {
    const [analytics, members, caddies, numberOfUsers, recentBookings] =
      await Promise.all([
        Booking.aggregate([
          {
            $group: {
              _id: null,
              totalBookings: { $sum: 1 },
              totalRevenue: {
                $sum: {
                  $cond: [{ $eq: ["$status", "completed"] }, "$price", 0],
                },
              },
              averageRating: { $avg: "$rating" },
              monthlyRevenue: {
                $sum: {
                  $cond: [
                    { $eq: [{ $month: "$date" }, new Date().getMonth()] },
                    { $cond: [{ $eq: ["$status", "completed"] }, "$price", 0] },
                    0,
                  ],
                },
              },

              pendingBookings: {
                $sum: {
                  $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
                },
              },
              completedBookings: {
                $sum: {
                  $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
                },
              },
            },
          },
        ]),
        Member.aggregate([
          {
            $group: {
              _id: null,
              totalMembers: { $sum: 1 },
            },
          },
        ]),
        Caddie.aggregate([
          {
            $group: {
              _id: null,
              totalCaddies: { $sum: 1 },
            },
          },
        ]),
        User.aggregate([
          {
            $group: {
              _id: null,
              totalUsers: { $sum: 1 },
            },
          },
        ]),
        Booking.find({
          createdAt: {
            $gte: new Date(new Date().setDate(new Date().getDate() - 7)),
          },
        })
          .sort({ createdAt: -1 })
          .limit(5)
          .select("_id date time status price createdAt")
          .populate({
            path: "caddieId",
            populate: [
              {
                path: "userId",
                select: "-password",
              },
              {
                path: "characterIds",
              },
            ],
          })
          .populate({
            path: "memberId",
            populate: {
              path: "userId",
              select: "-password",
            },
          }),
      ]);

    res.status(200).json({
      data: {
        ...analytics[0],
        members: members[0].totalMembers || 0,
        caddies: caddies[0].totalCaddies || 0,
        numberOfUsers: numberOfUsers[0].totalUsers || 0,
        recentBookings: recentBookings,
      },
    });
  } catch (err) {
    res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

export {
  getBookings,
  getBooking,
  createBooking,
  updateBooking,
  acceptOrRejectBooking,
  deleteBooking,
  rateBooking,
  memberAnalytics,
  caddyAnalytics,
  adminAnalytics,
};
