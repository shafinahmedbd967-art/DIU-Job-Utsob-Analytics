import { useEffect, useRef, useState } from 'react';

import * as echarts from 'echarts/core';

import {
    BarChart,
    PieChart
} from 'echarts/charts';

import {
    GridComponent,
    TooltipComponent,
    LegendComponent,
    AriaComponent
} from 'echarts/components';

import { CanvasRenderer } from 'echarts/renderers';

import { formatMetric } from '../data/engine';

echarts.use([
    BarChart,
    PieChart,
    GridComponent,
    TooltipComponent,
    LegendComponent,
    AriaComponent,
    CanvasRenderer
]);

type ChartRecord = {
    label: string;
    value: number | null;
    color?: string;
};

type Props = {
    title: string;
    records: ChartRecord[];
    note?: string;
};

// Chart palette. Keep in sync with --chart-* in styles/theme.css
const colors = [
    '#1F2A55',
    '#E89B0C',
    '#0E7C74',
    '#8A4F7D',
    '#6F8FB0',
    '#B9C46A',
    '#A3A8B4',
    '#D9764A'
];

const ink = '#161B2E';
const graphite = '#5B6173';
const rule = '#E3E4DE';

type Mode = 'bar' | 'column' | 'donut';

export default function AdvancedChart({
    title,
    records,
    note
}: Props) {

    const elementRef = useRef<HTMLDivElement>(null);

    const chartRef = useRef<
        ReturnType<typeof echarts.init> | null
    >(null);

    const defaultMode: Mode =
        title.toLowerCase().includes('composition')
            ? 'donut'
            : title.toLowerCase().includes('event')
                ? 'column'
                : 'bar';

    const [mode, setMode] = useState<Mode>(
        defaultMode
    );

    const [showValues, setShowValues] = useState(false);

    const available = records.filter(
        record => record.value !== null
    );

    const unavailable = records.filter(
        record => record.value === null
    );

    const total = available.reduce(
        (sum, record) => sum + (record.value ?? 0),
        0
    );

    const chartHeight =
        mode === 'bar'
            ? Math.max(
                280,
                available.length * 32 + 65
            )
            : 320;

    useEffect(() => {

        const element = elementRef.current;

        if (!element) return;

        const chart = echarts.init(element);

        chartRef.current = chart;

        const observer = new ResizeObserver(
            () => chart.resize()
        );

        observer.observe(element);

        return () => {
            observer.disconnect();
            chart.dispose();
            chartRef.current = null;
        };

    }, []);

    useEffect(() => {

        const chart = chartRef.current;

        if (!chart) return;

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        const base = {
            animation: !reducedMotion,
            animationDuration: 700,
            animationEasing: 'cubicOut' as const,
            animationDurationUpdate: 350,
            color: colors,
            aria: { enabled: true },
            textStyle: {
                fontFamily: "'Instrument Sans Variable', system-ui, sans-serif",
                color: graphite,
                fontSize: 11
            },
            tooltip: {
                trigger: mode === 'donut'
                    ? 'item'
                    : 'axis',
                backgroundColor: '#FFFFFF',
                borderColor: rule,
                borderWidth: 1,
                textStyle: {
                    color: ink,
                    fontSize: 12
                },
                extraCssText:
                    'border-radius:6px;' +
                    'box-shadow:0 8px 24px rgba(22,27,46,.12);',
                confine: true
            }
        };

        if (mode === 'donut') {

            chart.setOption({

                ...base,

                legend: {
                    show: available.length <= 8,
                    bottom: 0,
                    type: 'scroll'
                },

                series: [{
                    type: 'pie',
                    radius: ['48%', '73%'],
                    center: ['50%', '46%'],
                    avoidLabelOverlap: true,

                    data: available.map(
                        (record, index) => ({
                            name: record.label,
                            value: record.value,
                            itemStyle: {
                                color: record.color ??
                                    colors[index % colors.length],
                                borderColor: '#FFFFFF',
                                borderWidth: 2,
                                borderRadius: 5
                            }
                        })
                    ),

                    label: {
                        show: showValues,
                        formatter: '{b}: {c}'
                    },

                    emphasis: {
                        scale: true,
                        scaleSize: 5
                    }
                }]

            }, { notMerge: true });

        } else {

            const vertical = mode === 'column';

            const categoryAxis = {
                type: 'category',
                data: available.map(
                    record => record.label
                ),
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: {
                    color: graphite,
                    fontSize: 10,
                    interval: 0,
                    width: vertical ? 85 : 155,
                    overflow: 'truncate',
                    rotate: vertical &&
                        available.length > 6 ? 35 : 0
                },
                inverse: !vertical
            };

            const valueAxis = {
                type: 'value',
                min: 0,
                minInterval: 1,
                axisLine: { show: false },
                axisTick: { show: false },
                splitLine: {
                    lineStyle: {
                        color: rule,
                        type: 'dashed'
                    }
                }
            };

            chart.setOption({

                ...base,

                grid: {
                    top: 25,
                    left: 12,
                    right: 35,
                    bottom: 18,
                    containLabel: true
                },

                xAxis: vertical
                    ? categoryAxis
                    : valueAxis,

                yAxis: vertical
                    ? valueAxis
                    : categoryAxis,

                series: [{
                    type: 'bar',

                    barMaxWidth: vertical ? 58 : 21,

                    data: available.map(
                        (record, index) => ({
                            value: record.value,

                            itemStyle: {
                                color: record.color ??
                                    colors[index % colors.length],

                                borderRadius: vertical
                                    ? [3, 3, 0, 0]
                                    : [0, 3, 3, 0]
                            }
                        })
                    ),

                    label: {
                        show: showValues,
                        position: vertical
                            ? 'top'
                            : 'right',
                        color: ink,
                        fontSize: 11
                    },

                    emphasis: {
                        itemStyle: {
                            shadowBlur: 12,
                            shadowColor: 'rgba(22,27,46,.18)'
                        }
                    }
                }]

            }, { notMerge: true });
        }

        chart.resize();

    }, [
        records,
        mode,
        showValues,
        chartHeight
    ]);

    return (

        <article className="panel analysis-panel premium-chart">

            <div className="premium-chart-heading">

                <div>

                    <h2 className="panel-heading">
                        {title}
                    </h2>

                    <p className="panel-subtitle">
                        {note ??
                            'Current global filter selection'}
                    </p>

                </div>

            </div>

            <div className="chart-toolbar">

                <div
                    className="chart-mode-control"
                    role="group"
                    aria-label="Chart display mode"
                >

                    {(['bar', 'column', 'donut'] as Mode[])
                    .map(item => {

                        const disabled =
                            item === 'donut' &&
                            (
                                total <= 0 ||
                                available.length > 20 ||
                                title.toLowerCase()
                                    .includes('focus')
                            );

                        return (
                            <button
                                key={item}
                                disabled={disabled}
                                aria-pressed={mode === item}
                                className={
                                    mode === item
                                        ? 'chosen'
                                        : ''
                                }
                                onClick={() => setMode(item)}
                            >
                                {item === 'bar'
                                    ? 'Ranking'
                                    : item === 'column'
                                        ? 'Columns'
                                        : 'Donut'}
                            </button>
                        );
                    })}

                </div>

                <label className="chart-value-toggle">

                    <input
                        type="checkbox"
                        checked={showValues}
                        onChange={event =>
                            setShowValues(event.target.checked)
                        }
                    />

                    Values

                </label>

            </div>

            {available.length === 0 && (
                <div className="chart-empty-message">
                    No available numeric evidence
                    for this selection.
                </div>
            )}

            {available.length > 0 && total === 0 && (
                <div className="chart-empty-message">
                    No positive counts in the current selection.
                </div>
            )}

            <div className="chart-scroll-area">

                <div
                    ref={elementRef}
                    className="interactive-chart"
                    style={{
                        height: chartHeight,
                        display: available.length === 0 ||
                            (mode === 'donut' && total === 0)
                                ? 'none'
                                : 'block'
                    }}
                />

            </div>

            {unavailable.length > 0 && (

                <div className="chart-unavailable">

                    {unavailable.map(record => (
                        <span key={record.label}>
                            {record.label}: N/A
                        </span>
                    ))}

                    <small>
                        Missing evidence is not plotted as zero.
                    </small>

                </div>

            )}

            <details className="chart-data-details">

                <summary>
                    View exact chart values
                </summary>

                {records.map(record => (
                    <div key={record.label}>
                        <span>{record.label}</span>
                        <strong>
                            {formatMetric(record.value)}
                        </strong>
                    </div>
                ))}

            </details>

        </article>
    );
}
