const { z } = require('zod');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const claimService = require('../services/claimService');

const submitClaimSchema = z.object({
  itemId: z.string().uuid('Valid item ID is required'),
  description: z.string().trim().min(10, 'Claim description must be at least 10 characters').max(1500),
  verificationDetails: z
    .string()
    .trim()
    .min(5, 'Private verification details must be at least 5 characters')
    .max(1500),
});

const reviewClaimSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewNote: z.string().trim().max(1000).nullable().optional(),
});

const submitClaim = asyncHandler(async (req, res) => {
  const parsed = submitClaimSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      'Validation failed',
      400,
      parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    );
  }

  const claim = await claimService.submitClaim({
    claimant: req.user,
    ...parsed.data,
  });

  res.status(201).json({
    success: true,
    message: 'Ownership claim submitted for review',
    data: { claim },
  });
});

const listMyClaims = asyncHandler(async (req, res) => {
  const claims = await claimService.listMyClaims(req.user.id);
  res.status(200).json({
    success: true,
    data: { claims },
  });
});

const listClaimsForItem = asyncHandler(async (req, res) => {
  const claims = await claimService.listClaimsForItem({
    itemId: req.params.itemId,
    user: req.user,
  });

  res.status(200).json({
    success: true,
    data: { claims },
  });
});

const reviewClaim = asyncHandler(async (req, res) => {
  const parsed = reviewClaimSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      'Validation failed',
      400,
      parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    );
  }

  const claim = await claimService.reviewClaim({
    claimId: req.params.id,
    reviewer: req.user,
    status: parsed.data.status,
    reviewNote: parsed.data.reviewNote || null,
  });

  res.status(200).json({
    success: true,
    message: `Claim ${parsed.data.status.toLowerCase()}`,
    data: { claim },
  });
});

module.exports = {
  submitClaim,
  listMyClaims,
  listClaimsForItem,
  reviewClaim,
};
