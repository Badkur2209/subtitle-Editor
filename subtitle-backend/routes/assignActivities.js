// //assignActivities.js
// import express from "express";
// import ActivityData from "../models/ActivityData.js";
// import { Op } from "sequelize";
// // import { sequelize, activities } from "../db/index.js"; // ✅

// const router = express.Router();

// router.get("/activities", async (req, res) => {
//   try {
//     const { status, assignedTo, fromDate, toDate } = req.query;
//     const conditions = {};
//     // Add filters only if they exist
//     if (status) {
//       conditions.status = status;
//     }
//     if (assignedTo) {
//       conditions.assigned_to = assignedTo;
//     }
//     if (fromDate && toDate) {
//       conditions.Date = {
//         [Op.between]: [fromDate, toDate],
//       };
//     }

//     // // Add filters only if they exist
//     // if (status) conditions.status = status;
//     // if (date) conditions.Date = date;
//     // if (assignedTo) conditions.assigned_to = assignedTo;

//     // Fetch all activities if no conditions, or filtered activities
//     const activities = await ActivityData.findAll({
//       where: conditions, // Simplified this for clarity
//       order: [["Date", "DESC"]],
//     });

//     res.status(200).json({
//       success: true,
//       count: activities.length,
//       activities: activities,
//     });
//   } catch (error) {
//     console.error("Error fetching activities:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error fetching activities",
//       error: error.message,
//     });
//   }
// });

// router.post("/assignActivities", async (req, res) => {
//   try {
//     const { userId, taskCount, targetLanguage, fromDate, toDate } = req.body;

//     const sanitizedTargetLang = (targetLanguage || "").toString().trim();

//     // ✅ Correct validation
//     if (!userId || !taskCount || !sanitizedTargetLang || !fromDate || !toDate) {
//       return res.status(400).json({
//         error: "Missing userId, taskCount, or targetLanguage",
//       });
//     }

//     // ✅ Validate language codes
//     const validLanguages = ["en", "hi", "gu", "mr", "te", "bn"];
//     if (!validLanguages.includes(sanitizedTargetLang)) {
//       return res.status(400).json({
//         error: `Invalid targetLanguage. Allowed: ${validLanguages.join(", ")}`,
//       });
//     }

//     // Fetch user
//     const User = (await import("../models/User.js")).default;
//     const user = await User.findByPk(userId);
//     if (!user) {
//       return res.status(404).json({ error: "User not found" });
//     }

//     const username = user.username;
//     const statusField = `status_${sanitizedTargetLang}`;

//     // Fetch unassigned activities
//     // const activities = await ActivityData.findAll({
//     //   [statusField]: {
//     //     [Op.or]: [null, "pending"],
//     //   },
//     //   limit: parseInt(taskCount, 10),
//     // });
//     const findConditions = {
//       assigned_to: null, // Still only want unassigned tasks
//       Date: {
//         [Op.between]: [fromDate, toDate], // <-- CRITICAL: Only from the selected date range
//       },
//     };
//     const activitiesToAssign = await ActivityData.findAll({
//       where: findConditions,
//       limit: parseInt(taskCount, 10),
//       order: [["Date", "ASC"]], // Optional: assign older tasks first
//     });

//     if (activitiesToAssign.length === 0) {
//       return res.status(404).json({
//         // Changed to 404 for clarity
//         error: "No unassigned activities available in the specified date range",
//       });
//     }
//     if (activitiesToAssign.length === 0) {
//       return res.status(404).json({
//         error:
//           "No unassigned activities available in the specified date range for this language",
//       });
//     }

//     // ✅ Build correct field name: e.g. "status_mr"

//     // ✅ Update activities with "assigned"
//     await Promise.all(
//       activitiesToAssign.map((activity) =>
//         activity.update({
//           assigned_to: username,
//           status: "working",
//           // [statusField]: "assigned",
//           [statusField]: "assigned_correction",
//         })
//       )
//     );

//     res.status(200).json({
//       message: `✅ Assigned ${activitiesToAssign.length} activities to ${username}.`,
//     });
//   } catch (error) {
//     console.error("❌ Error assigning activities:", error);
//     res.status(500).json({ error: error.message });
//   }
// });
// export default router;

//assignActivities.js
import express from "express";
import ActivityData from "../models/ActivityData.js";
import { Op } from "sequelize";
// import { sequelize, activities } from "../db/index.js"; // ✅

const router = express.Router();

router.get("/activities", async (req, res) => {
  try {
    const { status, date, assignedTo } = req.query;
    const conditions = {};

    // Add filters only if they exist
    if (status) conditions.status = status;
    if (date) conditions.Date = date;
    if (assignedTo) conditions.assigned_to = assignedTo;

    // Fetch all activities if no conditions, or filtered activities
    const activities = await ActivityData.findAll({
      where: Object.keys(conditions).length > 0 ? conditions : {},
      order: [["Date", "DESC"]], // Add ordering
    });

    res.status(200).json({
      success: true,
      count: activities.length,
      activities: activities,
    });
  } catch (error) {
    console.error("Error fetching activities:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching activities",
      error: error.message,
    });
  }
});

// router.post("/assignActivities", async (req, res) => {
//   try {
//     const { userId, taskCount, targetLanguage } = req.body;

//     const sanitizedTargetLang = (targetLanguage || "").toString().trim();

//     // ✅ Correct validation
//     if (!userId || !taskCount || !sanitizedTargetLang) {
//       return res.status(400).json({
//         error: "Missing userId, taskCount, or targetLanguage",
//       });
//     }

//     // ✅ Validate language codes
//     const validLanguages = ["en", "hi", "gu", "mr", "te", "bn"];
//     if (!validLanguages.includes(sanitizedTargetLang)) {
//       return res.status(400).json({
//         error: `Invalid targetLanguage. Allowed: ${validLanguages.join(", ")}`,
//       });
//     }

//     // Fetch user
//     const User = (await import("../models/User.js")).default;
//     const user = await User.findByPk(userId);
//     if (!user) {
//       return res.status(404).json({ error: "User not found" });
//     }

//     const username = user.username;
//     const statusField = `status_${sanitizedTargetLang}`;

//     // Fetch unassigned activities
//     const activities = await ActivityData.findAll({
//       [statusField]: {
//         [Op.or]: [null, "pending"],
//       },
//       limit: parseInt(taskCount, 10),
//     });

//     if (activities.length === 0) {
//       return res
//         .status(404)
//         .json({ error: "No unassigned activities rows available" });
//     }

//     // ✅ Build correct field name: e.g. "status_mr"

//     // ✅ Update activities with "assigned"
//     await Promise.all(
//       activities.map((a) =>
//         a.update({
//           assigned_to: username,
//           status: "working",
//           [statusField]: "assigned",
//         })
//       )
//     );

//     res.status(200).json({
//       message: `✅ Assigned ${activities.length} activities to ${username} with ${statusField} = "assigned".`,
//     });
//   } catch (error) {
//     console.error("❌ Error assigning activities:", error);
//     res.status(500).json({ error: error.message });
//   }
// });

router.post("/assignCorrectionActivities", async (req, res) => {
  try {
    const { userId, taskCount, targetLanguage, fromDate, toDate } = req.body;

    // Validate required fields
    if (!userId || !taskCount || !targetLanguage || !fromDate || !toDate) {
      return res.status(400).json({
        error: "Missing userId, taskCount, targetLanguage, fromDate, or toDate",
      });
    }

    // Validate targetLanguage
    const validLanguages = ["en", "hi", "gu", "mr", "te", "bn"];
    if (!validLanguages.includes(targetLanguage)) {
      return res.status(400).json({
        error: `Invalid targetLanguage. Allowed: ${validLanguages.join(", ")}`,
      });
    }

    // Fetch user from database
    const User = (await import("../models/User.js")).default;
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const username = user.username;

    // Dynamically construct the status and assigned_to fields
    const statusField = `status_${targetLanguage}`;
    const assignedToField = `assigned_to_${targetLanguage}`;

    // Fetch unassigned activities within the date range where status_<targetLanguage> is null or pending
    const activities = await ActivityData.findAll({
      where: {
        Date: {
          [Op.gte]: fromDate, // fromDate
          [Op.lte]: toDate, // toDate
        },
        [statusField]: {
          [Op.or]: [null, "pending"], // status_<targetLanguage> should be null or pending
        },
      },
      limit: parseInt(taskCount, 10), // Limit the number of tasks to assign
    });

    // Check if there are no activities to assign
    if (activities.length === 0) {
      return res.status(404).json({
        error: "No unassigned activities available for the given criteria",
      });
    }

    // Update activities with assigned user
    await Promise.all(
      activities.map((activity) =>
        activity.update({
          [assignedToField]: username, // Assign the activity to the user
          status: "working", // Change overall status to "working"
          [statusField]: "assigned_correction", // Mark status_<targetLanguage> as assigned
        })
      )
    );

    res.status(200).json({
      message: `Successfully assigned ${activities.length} activities to ${username}.`,
    });
  } catch (error) {
    console.error("Error assigning activities:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
