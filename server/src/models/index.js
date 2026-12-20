const { Sequelize } = require('sequelize');
const { sequelize } = require('../config/database');

const Campus = require('./Campus')(sequelize);
const User = require('./User')(sequelize);
const Category = require('./Category')(sequelize);
const Item = require('./Item')(sequelize);
const ItemImage = require('./ItemImage')(sequelize);
const PostLike = require('./PostLike')(sequelize);
const PostView = require('./PostView')(sequelize);
const Claim = require('./Claim')(sequelize);
const Conversation = require('./Conversation')(sequelize);
const ConversationParticipant = require('./ConversationParticipant')(sequelize);
const Message = require('./Message')(sequelize);
const Notification = require('./Notification')(sequelize);
const Report = require('./Report')(sequelize);
const Feedback = require('./Feedback')(sequelize);

// Campus associations
Campus.hasMany(User, { foreignKey: 'campusId', as: 'users' });
User.belongsTo(Campus, { foreignKey: 'campusId', as: 'campus' });

Campus.hasMany(Item, { foreignKey: 'campusId', as: 'items' });
Item.belongsTo(Campus, { foreignKey: 'campusId', as: 'campus' });

Campus.hasMany(Conversation, { foreignKey: 'campusId', as: 'conversations' });
Conversation.belongsTo(Campus, { foreignKey: 'campusId', as: 'campus' });

Campus.hasMany(Report, { foreignKey: 'campusId', as: 'reports' });
Report.belongsTo(Campus, { foreignKey: 'campusId', as: 'campus' });

// Category & Item associations
Category.hasMany(Item, { foreignKey: 'categoryId', as: 'items' });
Item.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

// User & Item associations
User.hasMany(Item, { foreignKey: 'userId', as: 'items' });
Item.belongsTo(User, { foreignKey: 'userId', as: 'reporter' });

// Item & ItemImage associations
Item.hasMany(ItemImage, { foreignKey: 'itemId', as: 'images', onDelete: 'CASCADE' });
ItemImage.belongsTo(Item, { foreignKey: 'itemId', as: 'item' });

// Item engagement associations
Item.hasMany(PostLike, { foreignKey: 'itemId', as: 'likes', onDelete: 'CASCADE' });
PostLike.belongsTo(Item, { foreignKey: 'itemId', as: 'item' });
User.hasMany(PostLike, { foreignKey: 'userId', as: 'postLikes', onDelete: 'CASCADE' });
PostLike.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Item.hasMany(PostView, { foreignKey: 'itemId', as: 'views', onDelete: 'CASCADE' });
PostView.belongsTo(Item, { foreignKey: 'itemId', as: 'item' });
User.hasMany(PostView, { foreignKey: 'userId', as: 'postViews', onDelete: 'CASCADE' });
PostView.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Claim associations
Item.hasMany(Claim, { foreignKey: 'itemId', as: 'claims', onDelete: 'CASCADE' });
Claim.belongsTo(Item, { foreignKey: 'itemId', as: 'item' });

User.hasMany(Claim, { foreignKey: 'claimantId', as: 'submittedClaims' });
Claim.belongsTo(User, { foreignKey: 'claimantId', as: 'claimant' });

User.hasMany(Claim, { foreignKey: 'reviewerId', as: 'reviewedClaims' });
Claim.belongsTo(User, { foreignKey: 'reviewerId', as: 'reviewer' });

// Conversation & Message associations
Item.hasMany(Conversation, { foreignKey: 'itemId', as: 'conversations' });
Conversation.belongsTo(Item, { foreignKey: 'itemId', as: 'item' });

Conversation.hasMany(ConversationParticipant, {
  foreignKey: 'conversationId',
  as: 'participants',
  onDelete: 'CASCADE',
});
ConversationParticipant.belongsTo(Conversation, {
  foreignKey: 'conversationId',
  as: 'conversation',
});

User.hasMany(ConversationParticipant, {
  foreignKey: 'userId',
  as: 'conversationMemberships',
  onDelete: 'CASCADE',
});
ConversationParticipant.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Conversation.belongsToMany(User, {
  through: ConversationParticipant,
  foreignKey: 'conversationId',
  otherKey: 'userId',
  as: 'users',
});
User.belongsToMany(Conversation, {
  through: ConversationParticipant,
  foreignKey: 'userId',
  otherKey: 'conversationId',
  as: 'conversations',
});

Conversation.hasMany(Message, {
  foreignKey: 'conversationId',
  as: 'messages',
  onDelete: 'CASCADE',
});
Message.belongsTo(Conversation, { foreignKey: 'conversationId', as: 'conversation' });

User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });

// Notification associations
User.hasMany(Notification, {
  foreignKey: 'userId',
  as: 'notifications',
  onDelete: 'CASCADE',
});
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Report associations
User.hasMany(Report, { foreignKey: 'reporterId', as: 'filedReports' });
Report.belongsTo(User, { foreignKey: 'reporterId', as: 'reporter' });

User.hasMany(Report, { foreignKey: 'reviewedBy', as: 'reviewedReports' });
Report.belongsTo(User, { foreignKey: 'reviewedBy', as: 'reviewer' });

// Feedback associations
User.hasMany(Feedback, {
  foreignKey: 'userId',
  as: 'feedback',
  onDelete: 'SET NULL',
});
Feedback.belongsTo(User, { foreignKey: 'userId', as: 'user', onDelete: 'SET NULL' });

module.exports = {
  sequelize,
  Sequelize,
  Campus,
  User,
  Category,
  Item,
  ItemImage,
  PostLike,
  PostView,
  Claim,
  Conversation,
  ConversationParticipant,
  Message,
  Notification,
  Report,
  Feedback,
};
