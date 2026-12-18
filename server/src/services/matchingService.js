const { Op } = require('sequelize');
const { Item, Category, Campus, ItemImage, User } = require('../models');

const tokenize = (text = '') =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2);

const scoreCandidate = (sourceItem, candidate) => {
  let score = 0;

  if (sourceItem.categoryId === candidate.categoryId) score += 30;
  if (sourceItem.campusId === candidate.campusId) score += 15;

  const sourceTitleTokens = new Set(tokenize(sourceItem.title));
  const candidateTitleTokens = tokenize(candidate.title);
  const titleOverlap = candidateTitleTokens.filter((w) => sourceTitleTokens.has(w)).length;
  score += Math.min(30, titleOverlap * 12);

  const sourceDescTokens = new Set(tokenize(sourceItem.description));
  const candidateDescTokens = tokenize(candidate.description);
  const descOverlap = candidateDescTokens.filter((w) => sourceDescTokens.has(w)).length;
  score += Math.min(15, descOverlap * 4);

  const sourceLocTokens = new Set(tokenize(sourceItem.location));
  const candidateLocTokens = tokenize(candidate.location);
  const locOverlap = candidateLocTokens.filter((w) => sourceLocTokens.has(w)).length;
  if (locOverlap > 0) score += 10;

  if (sourceItem.itemDate && candidate.itemDate) {
    const diffDays = Math.abs(
      (new Date(sourceItem.itemDate) - new Date(candidate.itemDate)) / (1000 * 60 * 60 * 24)
    );
    if (diffDays <= 3) score += 10;
    else if (diffDays <= 14) score += 5;
  }

  return score;
};

const findPossibleMatches = async (itemId, limit = 5) => {
  const sourceItem = await Item.findByPk(itemId);
  if (!sourceItem) return [];

  const oppositeType = sourceItem.type === 'LOST' ? 'FOUND' : 'LOST';

  const candidates = await Item.findAll({
    where: {
      id: { [Op.ne]: sourceItem.id },
      type: oppositeType,
      status: { [Op.in]: ['OPEN', 'CLAIMED'] },
      campusId: sourceItem.campusId,
    },
    include: [
      { model: User, as: 'reporter', attributes: ['id', 'fullName'] },
      { model: Category, as: 'category', attributes: ['id', 'name'] },
      { model: Campus, as: 'campus', attributes: ['id', 'name', 'code'] },
      { model: ItemImage, as: 'images', attributes: ['id', 'imageUrl', 'isPrimary'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: 40,
  });

  return candidates
    .map((candidate) => ({
      item: candidate,
      matchScore: scoreCandidate(sourceItem, candidate),
    }))
    .filter((entry) => entry.matchScore >= 30)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
};

module.exports = {
  findPossibleMatches,
};
