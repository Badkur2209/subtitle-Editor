//correctionAssignmentRoute.js
import express from "express";
import ActivityData from "../models/ActivityData.js";
import Prediction10Days from "../models/Prediction10Days.js";
import PredictionDaily from "../models/predictionsData.js";

import { Op } from "sequelize";
// import { sequelize, activities } from "../db/index.js"; // ✅

const router = express.Router();
//activities assign routes
// router.get("/getCorrectionActivities", async (req, res) => {
//   try {
//     const { status, date, assignedTo } = req.query;
//     const conditions = {};

//     // Add filters only if they exist
//     if (status) conditions.status = status;
//     if (date) conditions.Date = date;
//     if (assignedTo) conditions.assigned_to = assignedTo;

//     // Fetch all activities if no conditions, or filtered activities
//     const activities = await ActivityData.findAll({
//       where: Object.keys(conditions).length > 0 ? conditions : {},
//       order: [["Date", "DESC"]], // Add ordering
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
router.get("/getCorrectionActivities", async (req, res) => {
  try {
    const { fromDate, toDate, targetLanguage } = req.query;
    const conditions = {};

    // Validate required fields
    if (!targetLanguage) {
      return res.status(400).json({
        success: false,
        message: "Missing targetLanguage parameter",
      });
    }

    const validLanguages = ["en", "hi", "gu", "mr", "te", "bn"];
    if (!validLanguages.includes(targetLanguage)) {
      return res.status(400).json({
        success: false,
        message: `Invalid targetLanguage. Allowed: ${validLanguages.join(
          ", "
        )}`,
      });
    }

    // Validate fromDate and toDate as required
    if (!fromDate || !toDate) {
      return res.status(400).json({
        success: false,
        message: "Both fromDate and toDate are required",
      });
    }

    // Dynamically construct the status field for the target language
    const statusField = `status_${targetLanguage}`;

    // Add filter conditions for Date range and status_<targetLanguage>
    conditions.Date = {
      [Op.gte]: fromDate, // fromDate
      [Op.lte]: toDate, // toDate
    };

    // Filter by status_<targetLanguage> being null or "pending"
    conditions[statusField] = {
      [Op.or]: [null, "pending"],
    };

    // Fetch activities based on the constructed conditions
    const activities = await ActivityData.findAll({
      where: conditions,
      order: [["Date", "DESC"]], // Order by Date DESC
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

router.post("/assignCorrectionActivities", async (req, res) => {
  try {
    const { userId, taskCount, targetLanguage } = req.body;

    const sanitizedTargetLang = (targetLanguage || "").toString().trim();

    // ✅ Correct validation
    if (!userId || !taskCount || !sanitizedTargetLang) {
      return res.status(400).json({
        error: "Missing userId, taskCount, or targetLanguage",
      });
    }

    // ✅ Validate language codes
    const validLanguages = ["en", "hi", "gu", "mr", "te", "bn"];
    if (!validLanguages.includes(sanitizedTargetLang)) {
      return res.status(400).json({
        error: `Invalid targetLanguage. Allowed: ${validLanguages.join(", ")}`,
      });
    }

    // Fetch user
    const User = (await import("../models/User.js")).default;
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const username = user.username;
    const statusField = `status_${sanitizedTargetLang}`;
    const assignedToField = `assigned_to_${sanitizedTargetLang}`;

    // Fetch unassigned activities
    const activities = await ActivityData.findAll({
      [statusField]: {
        [Op.or]: [null, "pending"],
      },
      limit: parseInt(taskCount, 10),
    });

    if (activities.length === 0) {
      return res
        .status(404)
        .json({ error: "No unassigned activities rows available" });
    }

    // ✅ Build correct field name: e.g. "status_mr"

    // ✅ Update activities with "assigned"
    await Promise.all(
      activities.map((a) =>
        a.update({
          [assignedToField]: username,
          status: "working",
          [statusField]: "assigned_correction",
        })
      )
    );

    res.status(200).json({
      message: `✅ Assigned Correction ${activities.length} activities to ${username} with ${statusField} = "assigned".`,
    });
  } catch (error) {
    console.error("❌ Error assigning activities:", error);
    res.status(500).json({ error: error.message });
  }
});

//prediction Assign routes
router.post("/assignCorrectionPrediction", async (req, res) => {
  try {
    const { userId, taskCount, targetLanguage } = req.body;

    const sanitizedTargetLang = (targetLanguage || "").toString().trim();

    // ✅ Correct validation
    if (!userId || !taskCount || !sanitizedTargetLang) {
      return res.status(400).json({
        error: "Missing userId, taskCount, or targetLanguage",
      });
    }

    // ✅ Validate language codes
    const validLanguages = ["en", "hi", "gu", "mr", "te", "bn"];
    if (!validLanguages.includes(sanitizedTargetLang)) {
      return res.status(400).json({
        error: `Invalid targetLanguage. Allowed: ${validLanguages.join(", ")}`,
      });
    }

    // Fetch user
    const User = (await import("../models/User.js")).default;
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const username = user.username;
    const statusField = `status_${sanitizedTargetLang}`;
    const assignedToField = `assigned_to_${sanitizedTargetLang}`;

    // Fetch unassigned prediction
    const prediction = await PredictionDaily.findAll({
      [statusField]: {
        [Op.or]: ["corrected"],
      },
      limit: parseInt(taskCount, 10),
    });

    if (prediction.length === 0) {
      return res
        .status(404)
        .json({ error: "No unassigned prediction rows available" });
    }

    // ✅ Build correct field name: e.g. "status_mr"

    // ✅ Update prediction with "assigned"
    await Promise.all(
      prediction.map((a) =>
        a.update({
          [assignedToField]: username,
          status: "working",
          [statusField]: "assigned_translate",
        })
      )
    );
    console.log({
      [assignedToField]: username,
      status: "working",
      [statusField]: "assigned_translate",
    });
    res.status(200).json({
      message: `✅ Assigned Correction ${prediction.length} prediction to ${username} with ${statusField} = "assigned".`,
    });
  } catch (error) {
    console.error("❌ Error assigning prediction:", error);
    res.status(500).json({ error: error.message });
  }
});
router.get("/getCorrectionPrediction", async (req, res) => {
  try {
    const { fromDate, toDate, targetLanguage } = req.query;
    const conditions = {};

    // Validate required fields
    if (!targetLanguage) {
      return res.status(400).json({
        success: false,
        message: "Missing targetLanguage parameter",
      });
    }

    const validLanguages = ["en", "hi", "gu", "mr", "te", "bn"];
    if (!validLanguages.includes(targetLanguage)) {
      return res.status(400).json({
        success: false,
        message: `Invalid targetLanguage. Allowed: ${validLanguages.join(
          ", "
        )}`,
      });
    }

    // Validate fromDate and toDate as required
    if (!fromDate || !toDate) {
      return res.status(400).json({
        success: false,
        message: "Both fromDate and toDate are required",
      });
    }

    // Dynamically construct the status field for the target language
    const statusField = `status_${targetLanguage}`;

    // Add filter conditions for Date range and status_<targetLanguage>
    conditions.fromdate = {
      [Op.gte]: fromDate, // fromDate
      [Op.lte]: toDate, // toDate
    };

    // Filter by status_<targetLanguage> being null or "pending"
    conditions[statusField] = {
      [Op.or]: ["corrected"],
    };

    // Fetch Prediction based on the constructed conditions
    const Prediction = await PredictionDaily.findAll({
      where: conditions,
      order: [["fromdate", "DESC"]], // Order by Date DESC
    });

    res.status(200).json({
      success: true,
      count: Prediction.length,
      Prediction: Prediction,
    });
  } catch (error) {
    console.error("Error fetching Prediction:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching Prediction",
      error: error.message,
    });
  }
});
//prediction 10 days Assign
router.post("/assignCorrectionPrediction10days", async (req, res) => {
  try {
    const { userId, taskCount, targetLanguage } = req.body;

    const sanitizedTargetLang = (targetLanguage || "").toString().trim();

    // ✅ Correct validation
    if (!userId || !taskCount || !sanitizedTargetLang) {
      return res.status(400).json({
        error: "Missing userId, taskCount, or targetLanguage",
      });
    }

    // ✅ Validate language codes
    const validLanguages = ["en", "hi", "gu", "mr", "te", "bn"];
    if (!validLanguages.includes(sanitizedTargetLang)) {
      return res.status(400).json({
        error: `Invalid targetLanguage. Allowed: ${validLanguages.join(", ")}`,
      });
    }

    // Fetch user
    const User = (await import("../models/User.js")).default;
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const username = user.username;
    const statusField = `status_${sanitizedTargetLang}`;
    const assignedToField = `assigned_to_${sanitizedTargetLang}`;

    // Fetch unassigned prediction
    const prediction = await Prediction10Days.findAll({
      [statusField]: {
        [Op.or]: ["corrected"],
      },
      limit: parseInt(taskCount, 10),
    });

    if (prediction.length === 0) {
      return res
        .status(404)
        .json({ error: "No unassigned prediction rows available" });
    }

    // ✅ Build correct field name: e.g. "status_mr"

    // ✅ Update prediction with "assigned"
    await Promise.all(
      prediction.map((a) =>
        a.update({
          [assignedToField]: username,
          status: "working",
          [statusField]: "assigned_translate",
        })
      )
    );

    res.status(200).json({
      message: `✅ Assigned Correction ${prediction.length} prediction to ${username} with ${statusField} = "assigned".`,
    });
  } catch (error) {
    console.error("❌ Error assigning prediction:", error);
    res.status(500).json({ error: error.message });
  }
});
router.get("/getCorrectionPrediction10days", async (req, res) => {
  try {
    const { fromDate, toDate, targetLanguage } = req.query;
    const conditions = {};

    // Validate required fields
    if (!targetLanguage) {
      return res.status(400).json({
        success: false,
        message: "Missing targetLanguage parameter",
      });
    }
//add lang as we add 
    const validLanguages = ["en", "hi", "gu", "mr", "te", "bn"];
    if (!validLanguages.includes(targetLanguage)) {
      return res.status(400).json({
        success: false,
        message: `Invalid targetLanguage. Allowed: ${validLanguages.join(
          ", "
        )}`,
      });
    }

    // Validate fromDate and toDate as required
    if (!fromDate || !toDate) {
      return res.status(400).json({
        success: false,
        message: "Both fromDate and toDate are required",
      });
    }

    // Dynamically construct the status field for the target language
    const statusField = `status_${targetLanguage}`;

    // Add filter conditions for Date range and status_<targetLanguage>
    conditions.fromdate = {
      [Op.gte]: fromDate, // fromDate
      [Op.lte]: toDate, // toDate
    };

    // Filter by status_<targetLanguage> being null or "pending"
    conditions[statusField] = {
      [Op.or]: ["corrected"],
    };

    // Fetch Prediction based on the constructed conditions
    const Prediction = await Prediction10Days.findAll({
      where: conditions,
      order: [["fromdate", "DESC"]], // Order by Date DESC
    });

    res.status(200).json({
      success: true,
      count: Prediction.length,
      Prediction: Prediction,
    });
  } catch (error) {
    console.error("Error fetching Prediction:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching Prediction",
      error: error.message,
    });
  }
});

export default router;
