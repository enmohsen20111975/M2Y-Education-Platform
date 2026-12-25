#!/usr/bin/env python3
"""Lenient extractor for staging-sources/sim-plc-ref/catalogs/*.ts.

The staged breaker file is truncated at the end and entries have heterogeneous
fields, so we brace-match each complete object and parse it individually.
Outputs a normalized JSON snapshot to stdout for catalog generation.
"""
import json
import re
import sys
from pathlib import Path

REF = Path("staging-sources/sim-plc-ref/catalogs")


def extract_objects(text: str):
    """Yield parsed JSON objects found by brace matching (string-aware)."""
    objects = []
    depth = 0
    start = None
    in_string = False
    escape = False
    for i, ch in enumerate(text):
        if in_string:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == '"':
                in_string = False
            continue
        if ch == '"':
            in_string = True
        elif ch == "{":
            if depth == 0:
                start = i
            depth += 1
        elif ch == "}":
            if depth > 0:
                depth -= 1
                if depth == 0 and start is not None:
                    chunk = text[start : i + 1]
                    try:
                        objects.append(json.loads(chunk))
                    except json.JSONDecodeError:
                        pass
                    start = None
    return objects


def load(fname: str, export_name: str):
    text = (REF / fname).read_text()
    m = re.search(rf"export const {export_name} =", text)
    body = text[m.end() :] if m else text
    return extract_objects(body)


breakers = load("circuit_breakers.ts", "circuitBreakers")
motors = load("motors.ts", "motors")

out = {
    "breakers": breakers,
    "motors": motors,
    "breaker_types": sorted({d.get("type") for d in breakers if d.get("type")}),
    "breaker_brands": sorted({d.get("brand") for d in breakers if d.get("brand")}),
    "curves": sorted({d.get("trip_curve_type") for d in breakers if d.get("trip_curve_type")}),
    "breaker_fields": sorted({k for d in breakers for k in d}),
}
json.dump(out, sys.stdout, ensure_ascii=False, indent=1)
