const AppError = require('../utils/AppError');
const { sequelize, Claim, Item, User } = require('../models');
const notificationService = require('./notificationService');

const submitClaim = async ({ claimant, itemId, description, verificationDetails }) => {
  const item = await Item.findByPk(itemId);
  if (!item) {
    throw new AppError('Item report not found', 404);
  }

  if (item.userId === claimant.id) {
    throw new AppError('You cannot submit an ownership claim on your own report', 400);
  }

  if (!['OPEN', 'CLAIMED'].includes(item.status)) {
    throw new AppError(`Cannot submit a claim for an item with status ${item.status}`, 400);
  }

  const existingPending = await Claim.findOne({
    where: {
      itemId,
      claimantId: claimant.id,
      status: 'PENDING',
    },
  });

  if (existingPending) {
    throw new AppError('You already have a pending claim for this item', 409);
  }

  const claim = await Claim.create({
    itemId,
    claimantId: claimant.id,
    description,
    verificationDetails,
    status: 'PENDING',
  });

  await notificationService.createNotification({
    userId: item.userId,
    type: 'NEW_CLAIM',
    title: 'New ownership claim submitted',
    message: `${claimant.fullName} submitted a claim for "${item.title}".`,
    referenceType: 'ITEM',
    referenceId: item.id,
  });

  return claim;
};

const listMyClaims = async (userId) => {
  return Claim.findAll({
    where: { claimantId: userId },
    include: [
      {
        model: Item,
        as: 'item',
        attributes: ['id', 'title', 'type', 'status', 'location', 'itemDate'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });
};

const listClaimsForItem = async ({ itemId, user }) => {
  const item = await Item.findByPk(itemId);
  if (!item) {
    throw new AppError('Item report not found', 404);
  }

  // Sensitive verificationDetails must never be exposed publicly
  if (item.userId !== user.id && user.role !== 'ADMIN') {
    throw new AppError('Only the item reporter or an administrator can view item claims', 403);
  }

  return Claim.findAll({
    where: { itemId },
    include: [
      {
        model: User,
        as: 'claimant',
        attributes: ['id', 'fullName', 'email', 'studentIdNumber', 'avatarUrl'],
      },
      {
        model: User,
        as: 'reviewer',
        attributes: ['id', 'fullName'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });
};

const reviewClaim = async ({ claimId, reviewer, status, reviewNote = null }) => {
  if (!['APPROVED', 'REJECTED'].includes(status)) {
    throw new AppError('Claim review decision must be APPROVED or REJECTED', 400);
  }

  const claim = await Claim.findByPk(claimId, {
    include: [{ model: Item, as: 'item' }],
  });

  if (!claim || !claim.item) {
    throw new AppError('Claim not found', 404);
  }

  if (claim.item.userId !== reviewer.id && reviewer.role !== 'ADMIN') {
    throw new AppError('You are not authorized to review this claim', 403);
  }

  if (claim.status !== 'PENDING') {
    throw new AppError('This claim has already been reviewed', 400);
  }

  await sequelize.transaction(async (transaction) => {
    await claim.update(
      {
        status,
        reviewerId: reviewer.id,
        reviewNote,
        reviewedAt: new Date(),
      },
      { transaction }
    );

    if (status === 'APPROVED') {
      await claim.item.update({ status: 'CLAIMED' }, { transaction });
    }
  });

  await notificationService.createNotification({
    userId: claim.claimantId,
    type: status === 'APPROVED' ? 'CLAIM_APPROVED' : 'CLAIM_REJECTED',
    title: status === 'APPROVED' ? 'Ownership claim approved' : 'Ownership claim rejected',
    message:
      status === 'APPROVED'
        ? `Your claim for "${claim.item.title}" was approved. Please coordinate handover.`
        : `Your claim for "${claim.item.title}" was rejected.${reviewNote ? ` Note: ${reviewNote}` : ''}`,
    referenceType: 'ITEM',
    referenceId: claim.item.id,
  });

  return Claim.findByPk(claim.id, {
    include: [
      { model: User, as: 'claimant', attributes: ['id', 'fullName', 'email'] },
      { model: User, as: 'reviewer', attributes: ['id', 'fullName'] },
      { model: Item, as: 'item', attributes: ['id', 'title', 'status', 'type'] },
    ],
  });
};

module.exports = {
  submitClaim,
  listMyClaims,
  listClaimsForItem,
  reviewClaim,
};
