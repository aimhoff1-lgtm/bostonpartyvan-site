import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const script = await readFile(new URL("../script.js", import.meta.url), "utf8");
const helpers = script.slice(script.indexOf("function readTripStops("), script.indexOf("if (estimateForm && estimateResult)"));
const { readTripStops, readEstimateMileage, readEstimateWaypoints, suggestedDriveShare, formatTripStay } = vm.runInNewContext(
  `${helpers}\n({ readTripStops, readEstimateMileage, readEstimateWaypoints, suggestedDriveShare, formatTripStay })`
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
    stopArrival: ["", "17:45"],
    stopStay: ["90", "15"],
    stopMain: ["0", "1"],
  });
  const [stop] = readTripStops(data);
  assert.equal(readTripStops(data).length, 1);
  assert.equal(stop.location, "TD Garden");
  assert.equal(stop.arrival, "17:45");
  assert.equal(stop.stay, 15);
  assert.equal(stop.main, true);
});

test("a marked event replaces the simple destination without reordering stops", () => {
  const data = entries({
    pickup: "Office", dropoff: "Unused simple destination", tripDirection: "roundTrip",
    stopLocation: ["Dinner", "Main event", "Late stop"], stopMain: ["0", "1", "0"],
    stopStay: ["30", "75", "15"], destinationStay: "90", finalDropoff: "Hotel", miles: 12, hours: 4,
  });
  assert.deepEqual(Array.from(readEstimateWaypoints(data)), ["Office", "Dinner", "Main event", "Late stop", "Hotel"]);
  assert.equal(suggestedDriveShare(data).stopMinutes, 120);
  assert.equal(formatTripStay(75), "1 hr 15 min");
  data.delete("stopMain");
  assert.deepEqual(Array.from(readEstimateWaypoints(data)), ["Office", "Dinner", "Main event", "Late stop", "Unused simple destination", "Hotel"]);
  assert.equal(suggestedDriveShare(data).stopMinutes, 210);
  data.delete("finalDropoff");
  assert.equal(readEstimateWaypoints(data).at(-1), "Office");
});

test("round-trip mileage doubles one-way entries but not total-route entries", () => {
  const data = entries({ miles: 12, tripDirection: "roundTrip" });
  assert.equal(readEstimateMileage(data), 24);
  data.set("totalRouteMiles", "on");
  assert.equal(readEstimateMileage(data), 12);
});

test("mileage and stop time can suggest all four driving shares", () => {
  for (const [miles, stay, share] of [[20, 120, 25], [40, 84, 50], [60, 36, 75], [85, 10, 100]]) {
    const data = entries({ miles, hours: 3, stopLocation: "Any destination", stopStay: stay });
    assert.equal(suggestedDriveShare(data).share, share);
  }
  assert.equal(suggestedDriveShare(entries({ miles: 40, hours: 3 })), null);
});
