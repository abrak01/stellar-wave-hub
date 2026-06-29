"use client";

interface SparklineProps {
	/** Numeric data points — order matters (oldest → newest). */
	data: number[];
	width?: number;
	height?: number;
	/** Tailwind/CSS color value for the line, e.g. "var(--nova)" */
	color?: string;
	className?: string;
}

/**
 * Lightweight inline-SVG sparkline. Zero external dependencies.
 * Renders a polyline through the provided data points with a subtle
 * filled gradient beneath.
 */
export default function Sparkline({
	data,
	width = 80,
	height = 28,
	color = "var(--nova)",
	className = "",
}: SparklineProps) {
	// Need at least 2 points to draw a line
	if (!data || data.length < 2) return null;

	const min = Math.min(...data);
	const max = Math.max(...data);
	const range = max - min || 1; // avoid division by zero when all values equal

	const padX = 1;
	const padY = 2;
	const innerW = width - padX * 2;
	const innerH = height - padY * 2;

	const points = data.map((v, i) => {
		const x = padX + (i / (data.length - 1)) * innerW;
		const y = padY + (1 - (v - min) / range) * innerH;
		return `${x.toFixed(2)},${y.toFixed(2)}`;
	});

	const polylineStr = points.join(" ");

	// Close the fill polygon: go to bottom-right, then bottom-left
	const lastPoint = points[points.length - 1];
	const firstPoint = points[0];
	const [lastX] = lastPoint.split(",");
	const [firstX] = firstPoint.split(",");
	const fillStr = `${polylineStr} ${lastX},${(padY + innerH).toFixed(2)} ${firstX},${(padY + innerH).toFixed(2)}`;

	const gradientId = `sparkline-grad-${Math.random().toString(36).slice(2, 8)}`;

	return (
		<svg
			width={width}
			height={height}
			viewBox={`0 0 ${width} ${height}`}
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
			className={className}
			style={{ display: "block", overflow: "visible" }}
		>
			<defs>
				<linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor={color} stopOpacity="0.25" />
					<stop offset="100%" stopColor={color} stopOpacity="0" />
				</linearGradient>
			</defs>

			{/* Gradient fill */}
			<polygon
				points={fillStr}
				fill={`url(#${gradientId})`}
			/>

			{/* Trend line */}
			<polyline
				points={polylineStr}
				stroke={color}
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
			/>

			{/* Last-point dot */}
			{(() => {
				const [lx, ly] = lastPoint.split(",").map(Number);
				return (
					<circle
						cx={lx}
						cy={ly}
						r="2"
						fill={color}
					/>
				);
			})()}
		</svg>
	);
}
