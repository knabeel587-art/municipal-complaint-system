import Anthropic from '@anthropic-ai/sdk';
import { calculateOfficerStats } from '../services/officerStats.js';

/**
 * Generate a deterministic, well-structured fallback summary from raw statistics
 * @param {Object} stats 
 * @returns {string}
 */
export const generateFallbackSummary = (stats) => {
  const parts = [];

  parts.push(
    `There are currently ${stats.totalComplaints} total civic complaints recorded in the system, with ${stats.newToday} new cases submitted today and ${stats.overdue} overdue cases requiring operational attention.`
  );

  if (stats.topCategories && stats.topCategories.length > 0) {
    const categoriesStr = stats.topCategories.map((c) => `${c.category} (${c.count})`).join(', ');
    parts.push(`Leading complaint categories are ${categoriesStr}.`);
  }

  if (stats.hotspotAreas && stats.hotspotAreas.length > 0) {
    const hotspotsStr = stats.hotspotAreas.map((h) => `${h.area} (${h.city})`).join(', ');
    parts.push(`Primary grievance hotspots include ${hotspotsStr}.`);
  }

  if (stats.avgSatisfaction > 0) {
    parts.push(
      `Citizen satisfaction across resolved complaints currently averages ${stats.avgSatisfaction} out of 5 stars.`
    );
  } else {
    parts.push(
      `Citizen feedback ratings will aggregate as resolved cases receive verified citizen reviews.`
    );
  }

  return parts.join(' ');
};

// @desc    Generate AI operational briefing for municipal officers
// @route   POST /api/ai/officer-summary
// @access  Private (Officer only)
export const getOfficerSummary = async (req, res) => {
  let stats = {
    totalComplaints: 0,
    newToday: 0,
    overdue: 0,
    resolvedThisWeek: 0,
    avgSatisfaction: 0,
    topCategories: [],
    hotspotAreas: [],
  };

  try {
    stats = await calculateOfficerStats();
  } catch (err) {
    console.error('Error fetching statistics for AI briefing:', err.message);
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  // If no API key is provided, return fallback summary gracefully
  if (!apiKey || !apiKey.trim()) {
    return res.status(200).json({
      summary: generateFallbackSummary(stats),
      source: 'fallback',
    });
  }

  try {
    const anthropic = new Anthropic({ apiKey: apiKey.trim() });
    const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';

    const response = await anthropic.messages.create({
      model,
      max_tokens: 300,
      system:
        'You are a concise government operations assistant. Summarize these civic complaint statistics in 3-5 plain English sentences for a busy municipal officer. Highlight urgent workload, overdue complaints, major complaint categories, hotspot locations, and citizen satisfaction when relevant. No preamble, no markdown, just the summary.',
      messages: [
        {
          role: 'user',
          content: JSON.stringify(stats),
        },
      ],
    });

    const summaryText = response.content?.[0]?.text?.trim();

    if (summaryText) {
      return res.status(200).json({
        summary: summaryText,
        source: 'ai',
      });
    } else {
      return res.status(200).json({
        summary: generateFallbackSummary(stats),
        source: 'fallback',
      });
    }
  } catch (aiError) {
    // Log AI failure securely without exposing keys or crashing
    console.warn('Anthropic API request failed, falling back to rule-based summary:', aiError.message);

    return res.status(200).json({
      summary: generateFallbackSummary(stats),
      source: 'fallback',
    });
  }
};
