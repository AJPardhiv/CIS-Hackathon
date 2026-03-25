function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function calculateRisk({ traffic, weather, delayHistory }) {
  const riskScore = Math.round((traffic * 0.4) + (weather * 0.4) + (delayHistory * 0.2));

  let status = "SAFE";
  if (riskScore >= 70) {
    status = "CRITICAL";
  } else if (riskScore >= 40) {
    status = "WARNING";
  }

  const reasons = [];
  if (traffic >= 70) {
    reasons.push("heavy traffic congestion");
  } else if (traffic >= 40) {
    reasons.push("urban traffic build-up");
  }

  if (weather >= 70) {
    reasons.push("monsoon intensity and rainfall");
  } else if (weather >= 40) {
    reasons.push("adverse weather pockets");
  }

  if (delayHistory >= 60) {
    reasons.push("recurring border/checkpost delays");
  } else if (delayHistory >= 35) {
    reasons.push("historical delay tendency");
  }

  const reason = reasons.length
    ? reasons.join(" + ")
    : "stable corridor with normal movement";

  return {
    riskScore: clamp(riskScore),
    status,
    reason
  };
}

function estimateDelayMinutes(riskScore) {
  if (riskScore <= 40) {
    return 0;
  }
  if (riskScore <= 70) {
    return Math.round((riskScore - 40) * 0.8);
  }
  return Math.round(24 + (riskScore - 70) * 1.4);
}

function delayPredictionLabel(riskScore) {
  if (riskScore <= 40) {
    return "Low risk of delay";
  }
  if (riskScore <= 70) {
    return "Moderate delay possible";
  }
  return "High delay probability";
}

module.exports = {
  calculateRisk,
  estimateDelayMinutes,
  delayPredictionLabel,
  clamp
};
