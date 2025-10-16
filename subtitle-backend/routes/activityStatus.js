// // constants/activityStatus.js
// export const STATUS = {
//   INREVIEW_CORRECTION: "inreview_correction",
//   CORRECTED: "corrected",
//   REJECTED_CORRECTION: "rejected_correction",
//   INREVIEW_TRANSLATE: "inreview_translate",
//   APPROVED: "approved",
// };

// export const TRANSITIONS = {
//   [STATUS.INREVIEW_CORRECTION]: {
//     approved: STATUS.CORRECTED,
//     rejected: STATUS.REJECTED_CORRECTION,
//   },
//   [STATUS.INREVIEW_TRANSLATE]: {
//     approved: STATUS.APPROVED,
//     rejected: STATUS.REJECTED_CORRECTION,
//   },
// };

// constants/activityStatus.js
export const STATUS = {
  INREVIEW_CORRECTION: "inreview_correction",
  CORRECTED: "corrected",
  REJECTED_CORRECTION: "rejected_correction",
  INREVIEW_TRANSLATE: "inreview_translate",
  APPROVED: "approved",
};

export const TRANSITIONS = {
  [STATUS.INREVIEW_CORRECTION]: {
    approved: STATUS.CORRECTED,
    rejected: STATUS.REJECTED_CORRECTION,
  },
  [STATUS.INREVIEW_TRANSLATE]: {
    approved: STATUS.APPROVED,
    rejected: STATUS.REJECTED_CORRECTION,
  },
};
