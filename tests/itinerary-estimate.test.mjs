import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import bpvQuotePricing from "../assets/quote-pricing.js";

const script = await readFile(new URL("../script.js", import.meta.url), "utf8");
const helpers = script.slice(script.indexOf("function readTripStops("), script.indexOf("if (estimateForm && estimateResult)"));
const { readTripStops, readFinalDropoff, readEstimateWaypoints, suggestedDriveShare, formatTripStay } = vm.runInNewContext(
  `${helpers}\n({ readTripStops, readFinalDropoff, readEstimateWaypoints, suggestedDriveShare, formatTripStay })`,
  { bpvQuotePricing },
);

function entries(values) {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) {
    for (const entry of [value].flat()) data.append(name, entry);
  }
  return data;
}

test("blank rows are ignored without misaligning stop times or the main event", () => {
  const data = entries({
    stopLocation: ["", " TD Garden "],
    stopEventStart: "17:45",
    stopStay: ["90", "15"],
    stopMain: ["0", "1"],
  });
  const [stop] = readTripStops(data);
  assert.equal(readTripStops(data).length, 1);
  assert.equal(stop.location, "TD Garden");
  assert.equal(stop.eventStart, "17:45");
  assert.equal(stop.stay, 15);
  assert.equal(stop.main, true);
});

test("a main venue is independent of the final drop-off and stop order", () => {
  const data = entries({
    pickup: "Office", dropoff: "Hotel",
    stopLocation: ["Dinner", "Main event", "Late stop"], stopMain: ["0", "1", "0"],
    stopStay: ["30", "75", "15"], miles: 12, hours: 4,
  });
  assert.deepEqual(Array.from(readEstimateWaypoints(data)), ["Office", "Dinner", "Main event", "Late stop", "Hotel"]);
  assert.equal(suggestedDriveShare(data).stopMinutes, 120);
  assert.equal(formatTripStay(75), "1 hr 15 min");
  data.delete("stopMain");
  assert.deepEqual(Array.from(readEstimateWaypoints(data)), ["Office", "Dinner", "Main event", "Late stop", "Hotel"]);
  data.set("returnToPickup", "on");
  assert.equal(readEstimateWaypoints(data).at(-1), "Office");
  assert.equal(readFinalDropoff(data), "Office");
  data.delete("returnToPickup");
  data.delete("dropoff");
  assert.equal(readFinalDropoff(data), "Late stop");
  assert.deepEqual(Array.from(readEstimateWaypoints(data)), ["Office", "Dinner", "Main event", "Late stop"]);
});

test("returning to pickup does not double manually entered total mileage", () => {
  const data = entries({ pickup: "Office", miles: 12, hours: 3, stopLocation: "Event", stopStay: 60, returnToPickup: "on" });
  assert.equal(suggestedDriveShare(data).drivingMinutes, 29);
});

test("mileage and stop time can suggest all four driving shares", () => {
  for (const [miles, stay, share] of [[20, 120, 25], [40, 84, 50], [60, 36, 75], [85, 10, 100]]) {
    const data = entries({ miles, hours: 3, stopLocation: "Any destination", stopStay: stay });
    assert.equal(suggestedDriveShare(data).share, share);
  }
  assert.equal(suggestedDriveShare(entries({ miles: 40, hours: 3 })), null);
});
