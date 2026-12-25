"use client";

import "mafs/core.css";
import * as React from "react";
import {
  Coordinates,
  Line,
  Mafs,
  MovablePoint,
  Plot,
  Point,
  Polygon,
  Theme,
} from "mafs";
import {
  derivativeAt,
  evalFunction,
  quadraticVertex,
  type Coeffs,
  type FunctionKind,
} from "../math-helpers";

/**
 * Desmos-grade interactive scene powered by **`mafs`** (MIT, Wave TURBO-OSS):
 * the curve, a draggable tangent point that rides the curve, a draggable area
 * endpoint on the x-axis, a draggable vertex (quadratics) that rewrites the
 * coefficients, and live root/vertex/tangent markers — zoom & pan included.
 * Client-only: loaded via next/dynamic(..., { ssr: false }).
 */

export interface MafsCanvasProps {
  kind: FunctionKind;
  coeffs: Coeffs;
  x0: number;
  areaEnd: number;
  showTangent: boolean;
  showArea: boolean;
  onX0Change: (x: number) => void;
  onAreaEndChange: (x: number) => void;
  onVertexDrag: (h: number, k: number) => void;
}

const VIEW_X = 10;
const VIEW_Y = 8;

const clamp = (value: number, low: number, high: number): number =>
  Math.min(Math.max(value, low), high);

function areaPolygon(
  kind: FunctionKind,
  coeffs: Coeffs,
  areaEnd: number,
): Array<[number, number]> {
  const from = Math.min(0, areaEnd);
  const to = Math.max(0, areaEnd);
  const points: Array<[number, number]> = [[from, 0]];
  for (let index = 0; index <= 60; index += 1) {
    const x = from + ((to - from) * index) / 60;
    points.push([x, evalFunction(kind, coeffs, x)]);
  }
  points.push([to, 0]);
  return points;
}

export function MafsCanvas({
  kind,
  coeffs,
  x0,
  areaEnd,
  showTangent,
  showArea,
  onX0Change,
  onAreaEndChange,
  onVertexDrag,
}: MafsCanvasProps) {
  const y0 = evalFunction(kind, coeffs, x0);
  const slope = derivativeAt(kind, coeffs, x0);
  const vertex = kind === "quadratic" ? quadraticVertex(coeffs.a, coeffs.b, coeffs.c) : null;
  const roots = React.useMemo(() => {
    // Numeric scan over the visible domain for the live red markers.
    const roots: number[] = [];
    const samples = 480;
    let previousX = -VIEW_X;
    let previousY = evalFunction(kind, coeffs, previousX);
    for (let index = 1; index <= samples; index += 1) {
      const currentX = -VIEW_X + ((2 * VIEW_X) / samples) * index;
      const currentY = evalFunction(kind, coeffs, currentX);
      if (Number.isFinite(previousY) && Number.isFinite(currentY) && previousY * currentY < 0) {
        let low = previousX;
        let high = currentX;
        for (let step = 0; step < 40; step += 1) {
          const mid = (low + high) / 2;
          if (evalFunction(kind, coeffs, low) * evalFunction(kind, coeffs, mid) <= 0) {
            high = mid;
          } else {
            low = mid;
          }
        }
        roots.push((low + high) / 2);
      }
      previousX = currentX;
      previousY = currentY;
    }
    return roots;
  }, [kind, coeffs]);

  const tangentHalfWidth = 2.5;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white" dir="ltr">
      <Mafs
        viewBox={{ x: [-VIEW_X, VIEW_X], y: [-VIEW_Y, VIEW_Y], padding: 0.25 }}
        pan
        zoom
        preserveAspectRatio={false}
      >
        <Coordinates.Cartesian />
        <Plot.OfX y={(x) => evalFunction(kind, coeffs, x)} color={Theme.blue} weight={3} />

        {showArea && Math.abs(areaEnd) > 0.05 ? (
          <Polygon
            points={areaPolygon(kind, coeffs, areaEnd)}
            color={Theme.green}
            fillOpacity={0.25}
          />
        ) : null}

        {showArea ? (
          <MovablePoint
            point={[areaEnd, 0]}
            color={Theme.green}
            constrain={([x]) => [clamp(x, -9, 9), 0]}
            onMove={([x]) => onAreaEndChange(Number(x.toFixed(1)))}
          />
        ) : null}

        {showTangent && Number.isFinite(slope) ? (
          <>
            <Line.Segment
              point1={[x0 - tangentHalfWidth, y0 - slope * tangentHalfWidth]}
              point2={[x0 + tangentHalfWidth, y0 + slope * tangentHalfWidth]}
              color={Theme.orange}
              style="dashed"
              weight={2}
            />
            <MovablePoint
              point={[x0, y0]}
              color={Theme.orange}
              constrain={([x]) => {
                const clampedX = clamp(x, -9, 9);
                return [clampedX, evalFunction(kind, coeffs, clampedX)];
              }}
              onMove={([x]) => onX0Change(Number(x.toFixed(1)))}
            />
          </>
        ) : null}

        {vertex ? (
          <MovablePoint
            point={[vertex.x, vertex.y]}
            color={Theme.violet}
            constrain={([x, y]) => [clamp(x, -9, 9), clamp(y, -10, 10)]}
            onMove={([x, y]) => onVertexDrag(Number(x.toFixed(1)), Number(y.toFixed(1)))}
          />
        ) : null}

        {roots.map((root, index) => (
          <Point key={`root-${index}`} x={root} y={0} color={Theme.red} />
        ))}
      </Mafs>
    </div>
  );
}

export default MafsCanvas;
