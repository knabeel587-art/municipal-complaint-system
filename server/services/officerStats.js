import Complaint from '../models/Complaint.js';

/**
 * Reusable service to compute portal-wide officer analytics and operational statistics
 * @returns {Promise<Object>}
 */
export const calculateOfficerStats = async () => {
  // 1. Total complaints count
  const totalComplaints = await Complaint.countDocuments({});

  // 2. New Today: complaints submitted since local/UTC midnight
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const newToday = await Complaint.countDocuments({ createdAt: { $gte: startOfToday } });

  // 3. Overdue: Pending or In Progress complaints older than 3 days
  const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
  const overdue = await Complaint.countDocuments({
    status: { $in: ['Pending', 'In Progress'] },
    createdAt: { $lt: threeDaysAgo },
  });

  // 4. Resolved this week (current week / last 7 days)
  const startOfWeek = new Date();
  const day = startOfWeek.getDay();
  const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Monday
  startOfWeek.setDate(diff);
  startOfWeek.setHours(0, 0, 0, 0);

  const resolvedThisWeek = await Complaint.countDocuments({
    status: 'Resolved',
    updatedAt: { $gte: startOfWeek },
  });

  // 5. Average Satisfaction Rating (Resolved complaints with feedback)
  const satisfactionAgg = await Complaint.aggregate([
    {
      $match: {
        status: 'Resolved',
        feedbackGiven: true,
        feedbackRating: { $exists: true, $ne: null, $gte: 1 },
      },
    },
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$feedbackRating' },
      },
    },
  ]);

  const avgSatisfaction =
    satisfactionAgg.length > 0 && satisfactionAgg[0].avgRating
      ? Math.round(satisfactionAgg[0].avgRating * 10) / 10
      : 0;

  // 6. Top 3 Categories by count
  const topCategories = await Complaint.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 3 },
    { $project: { _id: 0, category: '$_id', count: 1 } },
  ]);

  // 7. Top 3 Hotspot Locations grouped by { city, area }
  const hotspotAreas = await Complaint.aggregate([
    {
      $group: {
        _id: {
          city: { $ifNull: ['$city', 'Quetta'] },
          area: '$area',
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    { $limit: 3 },
    {
      $project: {
        _id: 0,
        city: '$_id.city',
        area: '$_id.area',
        count: 1,
      },
    },
  ]);

  return {
    totalComplaints,
    newToday,
    overdue,
    resolvedThisWeek,
    avgSatisfaction,
    topCategories,
    hotspotAreas,
  };
};

export default calculateOfficerStats;
