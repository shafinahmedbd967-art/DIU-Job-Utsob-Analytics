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

const colors = [
    '#4C6FFF',
    '#18A999',
    '#8B5CF6',
    '#E7A93B',
    '#7296B8',
    '#D98591',
    '#9CAAC4',
    '#78B8A7'
];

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
            animationDuration: 450,
            animationDurationUpdate: 350,
            color: colors,
            aria: { enabled: true },
            textStyle: {
                fontFamily: 'Inter, system-ui, sans-serif',
                color: '#51607A',
                fontSize: 11
            },
            tooltip: {
                trigger: mode === 'donut'
                    ? 'item'
                    : 'axis',
                backgroundColor: '#FFFFFF',
                borderColor: '#E6EBF2',
                borderWidth: 1,
                textStyle: {
                    color: '#172033',
                    fontSize: 12
                },
                extraCssText:
                    'border-radius:12px;' +
                    'box-shadow:0 10px 30px #17203315;',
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
                    color: '#51607A',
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
                        color: '#E6EBF2',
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
                                    ? [7, 7, 0, 0]
                                    : [0, 7, 7, 0]
                            }
                        })
                    ),

                    label: {
                        show: showValues,
                        position: vertical
                            ? 'top'
                            : 'right',
                        color: '#172033',
                        fontSize: 11
                    },

                    emphasis: {
                        itemStyle: {
                            shadowBlur: 12,
                            shadowColor: '#17203320'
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
