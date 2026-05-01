const mongoose = require('mongoose');

const botRuleSchema = new mongoose.Schema({
  keywords: [{
    type: String,
    required: true,
  }],
  response: {
    type: String,
    required: true,
  },
  action_type: {
    type: String,
    default: null
  },
  action_payload: {
    type: String,
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model('BotRule', botRuleSchema);
