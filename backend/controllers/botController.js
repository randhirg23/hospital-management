const BotRule = require('../models/BotRule');

// @desc    Get bot response
// @route   POST /api/bot/chat
// @access  Public
const getBotResponse = async (req, res) => {
  const { message } = req.body;
  
  if (!message) {
    return res.json({ reply: "I'm sorry, I didn't quite catch that." });
  }

  const text = message.toLowerCase();

  // ----- 1. DYNAMIC DB RULE MATCHING -----
  try {
    const rules = await BotRule.find();
    for (const rule of rules) {
      // Check if any keyword trained heavily matches the user string
      const matched = rule.keywords.some(kw => text.includes(kw.toLowerCase()));
      if (matched) {
        let action = null;
        if (rule.action_type && rule.action_payload) {
             action = { type: rule.action_type, payload: rule.action_payload, label: 'Navigate' };
        }
        return res.json({ reply: rule.response, action });
      }
    }
  } catch(error) {
    console.error("Bot DB Error:", error);
  }

  // ----- 2. FALLBACK DEFAULT HARDCODED NLP RULES -----
  let reply = "I'm not exactly sure how to help with that. Could you try rephrasing?";
  let action = null;

  if (text.includes("emergency") || text.includes("heart attack") || text.includes("severe pain")) {
    reply = "🚨 If this is a medical emergency, please call 911 or visit the nearest emergency room immediately! 🚨";
  } else if (text.includes("book") || text.includes("appointment") || text.includes("see a doctor")) {
    reply = "I can help you with that! Would you like me to take you to the appointment booking page?";
    action = { type: 'NAVIGATE', payload: '/book-appointment', label: 'Go to Booking' };
  } else if (text.includes("record") || text.includes("prescription") || text.includes("history")) {
    reply = "You can view all your allergies, prescriptions, and records on your Profile page.";
    action = { type: 'NAVIGATE', payload: '/patient-profile', label: 'View Health Record' };
  } else if (text.includes("hours") || text.includes("open")) {
    reply = "Our hospital is open 24/7 for emergencies. Outpatient consultations generally run from 8:00 AM to 8:00 PM.";
  } else if (text.includes("hi") || text.includes("hello") || text.includes("hey")) {
    reply = "Hello there! I'm the MediBot. I can help you book appointments, check your health records, or answer general questions. How can I assist you today?";
  }

  res.json({ reply, action });
};

// @desc    Get all trained rules
// @route   GET /api/bot/rules
// @access  Private Admin
const getRules = async (req, res) => {
  try {
    const rules = await BotRule.find().sort({ createdAt: -1 });
    res.json(rules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new trained rule
// @route   POST /api/bot/rules
// @access  Private Admin
const createRule = async (req, res) => {
  try {
    const { keywords, response, action_type, action_payload } = req.body;
    const arrayKeywords = keywords.split(',').map(k => k.trim()).filter(k => k);
    const rule = await BotRule.create({ keywords: arrayKeywords, response, action_type, action_payload });
    res.status(201).json(rule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete trained rule
// @route   DELETE /api/bot/rules/:id
// @access  Private Admin
const deleteRule = async (req, res) => {
  try {
    const rule = await BotRule.findByIdAndDelete(req.params.id);
    res.json({ message: 'Rule removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBotResponse, getRules, createRule, deleteRule
};
