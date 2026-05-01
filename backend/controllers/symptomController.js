const checkSymptoms = (req, res) => {
  const { symptoms } = req.body; // Expecting an array of strings or a single string
  
  if (!symptoms) {
    return res.status(400).json({ message: "No symptoms provided." });
  }

  const symptomsStr = Array.isArray(symptoms) ? symptoms.join(' ').toLowerCase() : symptoms.toLowerCase();

  let diagnosis = "It is difficult to determine exactly what the issue is based on these symptoms.";
  let department = "General Physician";
  let priority = "normal";
  let emergencyAlert = false;

  // Emergency Heuristics
  if (
    symptomsStr.includes("chest pain") || 
    symptomsStr.includes("heart") || 
    symptomsStr.includes("breathing") || 
    symptomsStr.includes("stroke") || 
    symptomsStr.includes("bleeding heavily") ||
    symptomsStr.includes("unconscious")
  ) {
    diagnosis = "CRITICAL WARNING: These symptoms may indicate a life-threatening emergency (such as a heart attack or severe respiratory distress).";
    department = "Cardiology / Emergency";
    priority = "emergency";
    emergencyAlert = true;
  }
  // Cardiology
  else if (symptomsStr.includes("palpitation") || symptomsStr.includes("dizziness") || symptomsStr.includes("high blood pressure")) {
    diagnosis = "These symptoms could relate to cardiovascular issues.";
    department = "Cardiology";
    priority = "high";
  }
  // Neurology
  else if (symptomsStr.includes("headache") || symptomsStr.includes("migraine") || symptomsStr.includes("numbness") || symptomsStr.includes("seizure")) {
    diagnosis = "These symptoms suggest potential neurological conditions.";
    department = "Neurology";
    priority = "high";
  }
  // Orthopedics
  else if (symptomsStr.includes("bone") || symptomsStr.includes("joint") || symptomsStr.includes("fracture") || symptomsStr.includes("back pain") || symptomsStr.includes("sprain")) {
    diagnosis = "These symptoms are indicative of musculoskeletal issues.";
    department = "Orthopedics";
    priority = "normal";
  }
  // Pediatrics (just an example if keyword child is used)
  else if (symptomsStr.includes("child") || symptomsStr.includes("infant") || symptomsStr.includes("baby")) {
    diagnosis = "Based on the age profile mentioned, specialized pediatric care is recommended.";
    department = "Pediatrics";
    priority = "normal";
  }
  // ENT
  else if (symptomsStr.includes("throat") || symptomsStr.includes("ear") || symptomsStr.includes("nose") || symptomsStr.includes("cough")) {
    diagnosis = "These symptoms suggest an Ear, Nose, and Throat (ENT) or mild respiratory infection.";
    department = "General Physician";
    priority = "normal";
  }
  // Dermatology
  else if (symptomsStr.includes("skin") || symptomsStr.includes("rash") || symptomsStr.includes("itchy") || symptomsStr.includes("acne")) {
    diagnosis = "These symptoms are skin-related issues.";
    department = "Dermatology";
    priority = "normal";
  }

  res.json({
    diagnosis,
    recommendedDepartment: department,
    suggestedPriority: priority,
    emergencyAlert
  });
};

module.exports = {
  checkSymptoms
};
