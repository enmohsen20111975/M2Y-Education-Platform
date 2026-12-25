import { describe, expect, it } from "vitest";
import {
  UnitConversionError,
  celsiusToKelvin,
  convertUnits,
  isKnownUnit,
  kelvinToCelsius,
  toLitersPerMinute,
  toPascals,
  toWatts,
} from "@/domains/engineering/calculators/core/units";

describe("canonical unit conversions (exact factors)", () => {
  it("converts power W/kW/HP", () => {
    expect(convertUnits(5, "kW", "W")).toBeCloseTo(5000, 9);
    expect(convertUnits(1, "HP", "W")).toBeCloseTo(745.699872, 6);
    expect(convertUnits(745.699872, "W", "HP")).toBeCloseTo(1, 9);
  });

  it("converts pressure Pa/kPa/bar/psi", () => {
    expect(convertUnits(2, "bar", "Pa")).toBeCloseTo(200_000, 9);
    expect(toPascals(140, "bar")).toBeCloseTo(14_000_000, 6);
    expect(convertUnits(1, "bar", "psi")).toBeCloseTo(14.503773773, 6);
    expect(convertUnits(101.325, "kPa", "bar")).toBeCloseTo(1.01325, 9);
  });

  it("converts length mm/m and force N/kN", () => {
    expect(convertUnits(1000, "mm", "m")).toBeCloseTo(1, 12);
    expect(convertUnits(2.5, "m", "mm")).toBeCloseTo(2500, 9);
    expect(convertUnits(5, "kN", "N")).toBeCloseTo(5000, 9);
  });

  it("converts flow m3/h / L/min / GPM / m3/s", () => {
    expect(convertUnits(10, "m3/h", "L/min")).toBeCloseTo(166.6666667, 6);
    expect(toLitersPerMinute(1, "m3/s")).toBeCloseTo(60_000, 9);
    expect(convertUnits(1, "GPM", "L/min")).toBeCloseTo(3.785411784, 9);
    expect(convertUnits(60, "L/min", "m3/h")).toBeCloseTo(3.6, 9);
  });

  it("converts temperature C/K with the exact offset", () => {
    expect(celsiusToKelvin(25)).toBeCloseTo(298.15, 12);
    expect(kelvinToCelsius(0)).toBeCloseTo(-273.15, 12);
    expect(kelvinToCelsius(celsiusToKelvin(-40))).toBeCloseTo(-40, 12);
  });

  it("rejects incompatible families, unknown units and non-finite values explicitly", () => {
    expect(() => convertUnits(1, "kW", "bar")).toThrow(UnitConversionError);
    expect(() => convertUnits(1, "kW", "furlong")).toThrow(UnitConversionError);
    expect(() => convertUnits(NaN, "kW", "W")).toThrow(UnitConversionError);
    expect(() => convertUnits(Infinity, "kW", "W")).toThrow(UnitConversionError);
    expect(isKnownUnit("kW")).toBe(true);
    expect(isKnownUnit("lb")).toBe(false);
  });
});
