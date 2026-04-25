import React from "react";
import "./App.css";
import {
  Stage,
  Layer,
  Line,
  Text,
  Rect,
  Ellipse,
  Group,
  Circle,
} from "react-konva";
import { KonvaEventObject } from "konva/lib/Node";
import Konva from "konva";

type ToolType = "pen" | "line" | "rectangle" | "ellipse" | "polygon";

type InkType = {
  points: number[];
};

type LineType = {
  start: [number, number];
  end: [number, number];
};

type PolygonType = LineType[];

type RectShape = {
  x: number;
  y: number;
  width: number;
  height: number;
  id: string;
};

type EllipseShape = {
  startX: number;
  startY: number;
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  id: string;
};

const App = () => {
  const [tool, setTool] = React.useState<ToolType>("pen");
  const [rects, setRects] = React.useState<RectShape[]>([]);
  const [ellipses, setEllipses] = React.useState<EllipseShape[]>([]);
  const [inks, setInks] = React.useState<InkType[]>([]);
  const [lines, setLines] = React.useState<LineType[]>([]);
  const [polygons, setPolygons] = React.useState<PolygonType[]>([]);
  const [isStartPointOfPolygon, setIsStartPointOfPolygon] =
    React.useState(false);
  const isDrawing = React.useRef(false);

  const handleMouseDown = (e: KonvaEventObject<MouseEvent, Konva.Stage>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    if (tool === "pen") {
      isDrawing.current = true;
      setInks([...inks, { points: [pos.x, pos.y] }]);
      return;
    }

    if (tool === "line") {
      if (isDrawing.current) {
        isDrawing.current = false;
        return;
      }
      isDrawing.current = true;
      setLines([...lines, { start: [pos.x, pos.y], end: [pos.x, pos.y] }]);
      return;
    }

    if (tool === "rectangle") {
      isDrawing.current = true;
      const rect = {
        x: pos.x,
        y: pos.y,
        width: 0,
        height: 0,
        id: "rect-" + Math.random().toString(36).substring(2, 9),
      };
      setRects([...rects, rect]);
      return;
    }

    if (tool === "ellipse") {
      isDrawing.current = true;
      const ellipse = {
        startX: pos.x,
        startY: pos.y,
        x: pos.x,
        y: pos.y,
        radiusX: 0,
        radiusY: 0,
        id: "ellipse-" + Math.random().toString(36).substring(2, 9),
      };
      setEllipses([...ellipses, ellipse]);
      return;
    }

    if (tool === "polygon") {
      if (isDrawing.current) {
        const lastPolygon = polygons[polygons.length - 1];
        const firstPos = lastPolygon[0].start;

        const polygonIndex = polygons.length - 1;
        const lines = polygons[polygonIndex];

        if (lines.length === 0) return;

        if (pos.x === firstPos[0] && pos.y === firstPos[1]) {
          isDrawing.current = false;
          return;
        }

        if (isStartPointOfPolygon) {
          const lineIndex = lines.length - 1;
          const lastLine = lines[lineIndex];
          setPolygons((prev) => {
            return [
              ...prev.slice(0, polygonIndex),
              [
                ...lastPolygon.slice(0, lineIndex),
                {
                  ...lastLine,
                  end: firstPos,
                },
              ],
            ];
          });
          setIsStartPointOfPolygon(false);
          e.target.scale({ x: 1, y: 1 });
          isDrawing.current = false;
          return;
        }

        setPolygons((prev) => {
          return [
            ...prev.slice(0, polygonIndex),
            [
              ...lines,
              {
                start: [pos.x, pos.y],
                end: [pos.x, pos.y],
              },
            ],
          ];
        });
        return;
      }
      isDrawing.current = true;
      setPolygons((prev) => [
        ...prev,
        [{ start: [pos.x, pos.y], end: [pos.x, pos.y] }],
      ]);
      return;
    }
  };

  const handleMouseMove = (e: KonvaEventObject<MouseEvent, Konva.Stage>) => {
    if (!isDrawing.current) {
      return;
    }
    const stage = e.target.getStage();
    if (!stage) return;
    const point = stage.getPointerPosition();
    if (!point) return;

    if (tool === "pen") {
      setInks((prev) => {
        if (prev.length === 0) {
          return prev;
        }
        const index = prev.length - 1;
        const lastLine = prev[index];
        return [
          ...prev.slice(0, index),
          {
            ...lastLine,
            points: [...lastLine.points, point.x, point.y],
          },
        ];
      });
      return;
    }

    if (tool === "line") {
      setLines((prev) => {
        if (prev.length === 0) {
          return prev;
        }
        const index = prev.length - 1;
        const lastLine = prev[index];
        return [
          ...prev.slice(0, index),
          {
            ...lastLine,
            end: [point.x, point.y],
          },
        ];
      });
      return;
    }

    if (tool === "rectangle") {
      setRects((prev) => {
        if (prev.length === 0) {
          return prev;
        }
        const index = prev.length - 1;
        const lastRect = prev[index];
        return [
          ...prev.slice(0, index),
          {
            ...lastRect,
            width: point.x - lastRect.x,
            height: point.y - lastRect.y,
          },
        ];
      });
      return;
    }

    if (tool === "ellipse") {
      setEllipses((prev) => {
        if (prev.length === 0) {
          return prev;
        }
        const index = prev.length - 1;
        const lastEllipse = prev[index];
        const radiusX = Math.abs(point.x - lastEllipse.startX) / 2;
        const radiusY = Math.abs(point.y - lastEllipse.startY) / 2;
        const x = (lastEllipse.startX + point.x) / 2;
        const y = (lastEllipse.startY + point.y) / 2;
        return [
          ...prev.slice(0, index),
          {
            ...lastEllipse,
            x,
            y,
            radiusX,
            radiusY,
          },
        ];
      });
      return;
    }

    if (tool === "polygon") {
      const polygonIndex = polygons.length - 1;
      const lastPolygon = polygons[polygonIndex];

      if (lastPolygon.length === 0) return;

      const lineIndex = lastPolygon.length - 1;
      const lastLine = lastPolygon[lineIndex];

      setPolygons((prev) => {
        return [
          ...prev.slice(0, polygonIndex),
          [
            ...lastPolygon.slice(0, lineIndex),
            {
              ...lastLine,
              end: [point.x, point.y],
            },
          ],
        ];
      });
      return;
    }
  };

  const handleMouseUp = () => {
    if (tool === "line") return;
    if (tool === "polygon") return;
    isDrawing.current = false;
  };

  return (
    <div>
      <select
        value={tool}
        onChange={(e) => {
          setTool(e.target.value as ToolType);
        }}
      >
        <option value="pen">Pen</option>
        <option value="line">Line</option>
        <option value="rectangle">Rectangle</option>
        <option value="ellipse">Ellipse</option>
        <option value="polygon">Polygon</option>
      </select>
      <Stage
        width={window.innerWidth}
        height={window.innerHeight}
        onMouseDown={handleMouseDown}
        onMousemove={handleMouseMove}
        onMouseup={handleMouseUp}
      >
        <Layer>
          <Text text="Just start drawing" x={5} y={30} fill="white" />
          {inks.map((ink, i) => (
            <Line
              key={i}
              points={ink.points}
              stroke="#df4b26"
              strokeWidth={5}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
              globalCompositeOperation="source-over"
            />
          ))}
          {lines.map((line, i) => (
            <Line
              key={i}
              points={[...line.start, ...line.end]}
              stroke="#df4b26"
              strokeWidth={5}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
              globalCompositeOperation="source-over"
            />
          ))}
          {rects.map((rect) => (
            <Rect
              key={rect.id}
              x={rect.x}
              y={rect.y}
              width={rect.width}
              height={rect.height}
              stroke="red"
              strokeWidth={2}
            />
          ))}
          {ellipses.map((ellipse) => (
            <Ellipse
              key={ellipse.id}
              x={ellipse.x}
              y={ellipse.y}
              radiusX={ellipse.radiusX}
              radiusY={ellipse.radiusY}
              stroke="blue"
              strokeWidth={2}
            />
          ))}
          {polygons.map((polygon, i) => (
            <Group key={i}>
              {polygon.map((line, j) => (
                <Line
                  key={`line-${j}`}
                  points={[...line.start, ...line.end]}
                  stroke="#df4b26"
                  strokeWidth={5}
                  tension={0.5}
                  lineCap="round"
                  lineJoin="round"
                  globalCompositeOperation="source-over"
                  listening={false}
                />
              ))}
              {polygon.map((line, j) => (
                <Circle
                  key={`circle-${j}`}
                  x={line.start[0]}
                  y={line.start[1]}
                  radius={5}
                  fill="blue"
                  stroke="white"
                  hitStrokeWidth={5}
                  onMouseOver={(e) => {
                    console.log("onMouseOver Circle", j);
                    if (j !== 0) return;
                    if (!isDrawing.current) return;
                    if (polygon.length <= 2) return;
                    setIsStartPointOfPolygon(true);
                    e.target.scale({ x: 3, y: 3 });
                  }}
                  onMouseOut={(e) => {
                    if (j !== 0) return;
                    if (!isDrawing.current) return;
                    if (polygon.length <= 2) return;
                    setIsStartPointOfPolygon(false);
                    e.target.scale({ x: 1, y: 1 });
                  }}
                />
              ))}
            </Group>
          ))}
        </Layer>
      </Stage>
    </div>
  );
};

export default App;
