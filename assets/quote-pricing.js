const bpvQuotePricing = (() => {
  const hourlyRates = { 25: 110, 50: 125, 75: 150, 100: 175 };

  function drivingTier(drivingMinutes, totalMinutes) {
    return Math.min(100, Math.max(25, 25 * Math.round(4 * drivingMinutes / totalMinutes)));
  }

  function estimateStandardQuote({ hours, miles, share, hasMultiStop }) {
    const reservedHours = Math.max(hours, 3);
    const hourlyRate = hourlyRates[share] || 125;
    const mileageBand = Math.ceil(miles / 5) * 5;
    const additionalMiles = Math.max(mileageBand - 40, 0);
    const mileageCost = additionalMiles * 2.25;
    const multiStopAllowance = hasMultiStop ? 35 : 0;
    const subtotal = Math.max(375, reservedHours * hourlyRate + mileageCost + multiStopAllowance);
    return {
      reservedHours, hourlyRate, mileageBand, additionalMiles, mileageCost, multiStopAllowance,
      low: subtotal * 0.94,
      high: subtotal * 1.04,
    };
  }

  return Object.freeze({ drivingTier, estimateStandardQuote });
})();

if (typeof module === "object" && module.exports) module.exports = bpvQuotePricing;
