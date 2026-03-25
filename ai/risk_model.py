"""
ChainPulse AI lightweight risk model.
This file mirrors the JavaScript risk logic for teams that want to extend
into Python-based experimentation without changing the demo architecture.
"""

from dataclasses import dataclass


@dataclass
class RiskInput:
    traffic: int
    weather: int
    delay_history: int


def clamp(value: float, low: int = 0, high: int = 100) -> float:
    return max(low, min(high, value))


def calculate_risk(data: RiskInput) -> dict:
    risk_score = round((data.traffic * 0.4) + (data.weather * 0.4) + (data.delay_history * 0.2))

    if risk_score > 70:
        status = "CRITICAL"
    elif risk_score > 40:
        status = "WARNING"
    else:
        status = "SAFE"

    return {
        "riskScore": clamp(risk_score),
        "status": status,
        "reason": f"Traffic {data.traffic} | Weather {data.weather} | DelayHistory {data.delay_history}",
    }


if __name__ == "__main__":
    sample = RiskInput(traffic=64, weather=52, delay_history=41)
    print(calculate_risk(sample))
