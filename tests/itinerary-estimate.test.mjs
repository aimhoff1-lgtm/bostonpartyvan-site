import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const script = await readFile(new URL("../script.js", import.meta.url), "utf8");
const helpers = script.slice(script.indexOf("function readTripStops("), script.indexOf("if (estimateForm && estimateResult)"));
const { readTripStops, readEstimateMileage, suggestedDriveShare } = vm.runInNewContext(
  `${helpers}\n({ readTripStops, readEstimateMileage, suggestedDriveShare })`
);

function entries(values) {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) {
    for (const entry of [value].flat()) data.append(name, entry);
  }
  return data;
}

test("blank rows are ignored without misaligning stop times and return legs", () => {
  const data = entries({
    stopLocation: ["", " TD Garden "],
    stopArrival: ["", "17:45"],
    stopStay: ["90", "15"],
    stopLeg: ["outbound", "return"],
  });
  const [stop] = readTripStops(data, true);
  assert.equal(readTripStops(data, true).length, 1);
  assert.equal(stop.location, "TD Garden");
  assert.equal(stop.arrival, "17:45");
  assert.equal(stop.stay, 15);
  assert.equal(stop.leg, "return");
  assert.equal(readTripStops(data, false)[0].leg, "outbound");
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
