/* eslint-disable @typescript-eslint/restrict-plus-operands, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-deprecated */
import { type ReactElement, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View, type LayoutChangeEvent } from "react-native";
import Svg, { Polyline, Circle, Line, Rect, Text as SvgText } from "react-native-svg";

interface Point {
    x: number;
    y: number;
}

interface Props {
    data: Point[];
    width?: number;
    height?: number;
    padding?: number;
    pxPerDay?: number;
    minGap?: number;
    maxGap?: number;
    labelWidth?: number;
}

const DAY = 24 * 60 * 60 * 1000;
const TIP_W = 92;
const TIP_H = 34;

const formatDate = (timestamp: number): string => {
    const d = new Date(timestamp);
    return `${d.getDate()}.${d.getMonth() + 1}`;
};

const formatFullDate = (timestamp: number): string => {
    const d = new Date(timestamp);
    return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
};

// Was adapted for the application needs
// CHANGED: width removed from destructuring (replaced by measured viewWidth)
const Grapth = ({ data, height = 100, padding = 20, pxPerDay = 14, minGap = 12, maxGap = 100, labelWidth = 36 }: Props): ReactElement => {
    const scrollRef = useRef<ScrollView>(null);
    const didInitialScroll = useRef(false);
    const scrollX = useRef(0);
    const contentW = useRef(0); // CHANGED
    const [viewWidth, setViewWidth] = useState(0); // CHANGED: was useState(width)
    const [selected, setSelected] = useState<number | null>(null);

    const chartData: Point[] = useMemo(() => {
        // eslint-disable-next-line react-hooks/purity
        const base = data.length > 0 ? data : [{ x: Date.now(), y: 0 }];
        return [...base].sort((a, b) => a.x - b.x);
    }, [data]);

    const positions = useMemo(() => {
        const pos: number[] = [0];
        for (let i = 1; i < chartData.length; i++) {
            const days = (chartData[i].x - chartData[i - 1].x) / DAY;
            const gap = Math.min(maxGap, Math.max(minGap, days * pxPerDay));
            pos.push(pos[i - 1] + gap);
        }
        return pos;
    }, [chartData, pxPerDay, minGap, maxGap]);

    const contentWidth = positions[positions.length - 1];
    const chartWidth = Math.max(viewWidth, padding * 2 + contentWidth); // CHANGED: was Math.max(width, ...)
    const canScroll = chartWidth > viewWidth;

    const maxY = Math.max(...chartData.map(p => p.y));

    const toX = (i: number): number => padding + positions[i];
    const toY = (y: number): number =>
        height - padding - (y / (maxY || 1)) * (height - padding * 2);

    const points = chartData.map((p, i) => `${toX(i)},${toY(p.y)}`).join(" ");

    const labelIndexes = useMemo(() => {
        const result: number[] = [];
        let lastX = -Infinity;
        chartData.forEach((_, i) => {
            const x = padding + positions[i];
            if (x - lastX >= labelWidth) {
                result.push(i);
                lastX = x;
            }
        });
        return result;
    }, [chartData, positions, padding, labelWidth]);

    const scrollBy = (dir: -1 | 1): void => {
        const target = Math.max(
            0,
            Math.min(chartWidth - viewWidth, scrollX.current + dir * viewWidth * 0.8),
        );
        scrollRef.current?.scrollTo({ x: target, animated: true });
    };

    // CHANGED: initial scroll to the end only when the width is known and there is something to scroll
    const tryInitialScroll = (vw: number, cw: number): void => {
        if (!didInitialScroll.current && vw > 0 && cw > vw) {
            scrollRef.current?.scrollToEnd({ animated: false });
            didInitialScroll.current = true;
        }
    };

    const renderTooltip = (): ReactElement | null => {
        if (selected === null || !chartData[selected]) return null;
        const p = chartData[selected];
        const cx = toX(selected);
        const cy = toY(p.y);
        const tipX = Math.max(2, Math.min(chartWidth - TIP_W - 2, cx - TIP_W / 2));
        const tipY = cy - TIP_H - 10 < 0 ? cy + 10 : cy - TIP_H - 10;
        return (
            <>
                <Rect x={tipX} y={tipY} width={TIP_W} height={TIP_H} rx={6} fill="#1f2937" />
                <SvgText x={tipX + TIP_W / 2} y={tipY + 14} fontSize={11} fill="#fff" textAnchor="middle">
                    {formatFullDate(p.x)}
                </SvgText>
                <SvgText x={tipX + TIP_W / 2} y={tipY + 27} fontSize={11} fill="#a5b4fc" textAnchor="middle">
                    {String(p.y)}
                </SvgText>
            </>
        );
    };

    return (
        <View
            onLayout={(e: LayoutChangeEvent) => {
                // CHANGED: also try the initial scroll once the width is measured
                const w = e.nativeEvent.layout.width;
                setViewWidth(w);
                tryInitialScroll(w, contentW.current);
            }}
        >
            <ScrollView
                ref={scrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={(e) => { scrollX.current = e.nativeEvent.contentOffset.x; }}
                onContentSizeChange={(w) => {
                    // CHANGED: remember content width and use the guarded scroll
                    contentW.current = w;
                    tryInitialScroll(viewWidth, w);
                }}
            >
                <Svg width={chartWidth} height={height} onPress={() => { setSelected(null); }}>
                    <Line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#999" />
                    <Line x1={padding} y1={height - padding} x2={chartWidth - padding} y2={height - padding} stroke="#999" />

                    <SvgText transform={`translate(${padding - 6}, ${toY(0) + 4})`} fontSize={10} fill="#666" textAnchor="end">
                        0
                    </SvgText>
                    {maxY > 0 && (
                        <SvgText transform={`translate(${padding - 6}, ${toY(maxY) + 4})`} fontSize={10} fill="#666" textAnchor="end">
                            {maxY}
                        </SvgText>
                    )}

                    <Polyline points={points} fill="none" stroke="#4f46e5" strokeWidth={2} />

                    {chartData.map((p, i) => (
                        <Circle
                            key={i}
                            cx={toX(i)}
                            cy={toY(p.y)}
                            r={selected === i ? 6 : 4}
                            fill={selected === i ? "#a5b4fc" : "#4f46e5"}
                        />
                    ))}

                    {labelIndexes.map(i => (
                        <SvgText
                            key={`label-${i}`}
                            transform={`translate(${toX(i)}, ${height - padding + 14})`}
                            fontSize={10}
                            fill="#666"
                            textAnchor="middle"
                        >
                            {formatDate(chartData[i].x)}
                        </SvgText>
                    ))}

                    {chartData.map((_, i) => (
                        <Circle
                            key={`hit-${i}`}
                            cx={toX(i)}
                            cy={toY(chartData[i].y)}
                            r={14}
                            fill="transparent"
                            onPress={() => { setSelected(selected === i ? null : i); }}
                        />
                    ))}

                    {renderTooltip()}
                </Svg>
            </ScrollView>

            {canScroll && (
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 4 }}>
                    <Pressable onPress={() => { scrollBy(-1); }} hitSlop={10}>
                        <Text style={{ color: "#a5b4fc", fontSize: 18 }}>◀</Text>
                    </Pressable>
                    <Pressable onPress={() => { scrollBy(1); }} hitSlop={10}>
                        <Text style={{ color: "#a5b4fc", fontSize: 18 }}>▶</Text>
                    </Pressable>
                </View>
            )}
        </View>
    );
};

export default Grapth;
