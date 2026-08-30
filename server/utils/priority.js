/**
 * Calculate dynamic priority and score for a complaint.
 * 
 * Formula:
 * priorityScore = upvotes * 2 + daysSinceCreated
 * 
 * Thresholds:
 * - score < 5   -> "Low"
 * - score 5-15  -> "Medium"
 * - score 16-30 -> "High"
 * - score > 30  -> "Critical"
 * 
 * @param {number} upvotes
 * @param {string|Date} createdAt
 * @returns {{ priority: string, priorityScore: number }}
 */
export const calculatePriority = (upvotes = 0, createdAt = new Date()) => {
  const createdDate = new Date(createdAt);
  const now = new Date();
  
  const diffTime = Math.max(0, now.getTime() - createdDate.getTime());
  const daysSinceCreated = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  const priorityScore = (Number(upvotes) || 0) * 2 + daysSinceCreated;

  let priority = 'Low';
  if (priorityScore > 30) {
    priority = 'Critical';
  } else if (priorityScore >= 16) {
    priority = 'High';
  } else if (priorityScore >= 5) {
    priority = 'Medium';
  } else {
    priority = 'Low';
  }

  return {
    priority,
    priorityScore,
  };
};

/**
 * Helper to attach priority and priorityScore to a complaint object or lean doc.
 * @param {Object} complaint 
 * @returns {Object}
 */
export const attachPriority = (complaint) => {
  if (!complaint) return complaint;
  const obj = typeof complaint.toObject === 'function' ? complaint.toObject() : { ...complaint };
  const { priority, priorityScore } = calculatePriority(obj.upvotes, obj.createdAt);
  obj.priority = priority;
  obj.priorityScore = priorityScore;
  return obj;
};
