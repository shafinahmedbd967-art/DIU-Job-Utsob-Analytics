import AdvancedChart from './components/AdvancedChart';
import { useMemo, useState, useEffect, useRef } from 'react';

import {
    LayoutDashboard, Building2, Layers3, BriefcaseBusiness,
    Code2, Target, GraduationCap, Wallet, ChartNoAxesCombined,
    ShieldCheck, ArrowDown, Menu, X, Info, ChevronDown,
    ChevronLeft, ChevronRight, Search, SlidersHorizontal
} from 'lucide-react';

import {
    getMetrics,
    getExactKpiScope,
    getTable,
    groupMetrics,
    filterOptions,
    formatMetric,
    type Filters,
    type FilterField,
    type DataRow,
    type MetricValue
} from './data/engine';

import GlobalFilters from './components/GlobalFiltersAccessible';
import sections from './data/section-specs.json';

const icons = [
    LayoutDashboard, Building2, Layers3,
    BriefcaseBusiness, Code2, Target,
    GraduationCap, Wallet, ChartNoAxesCombined,
    ShieldCheck
];

const focusFields = [
    ['Software_Listings', 'Software Engineering'],
    ['SQA_Listings', 'Software Quality Assurance'],
    ['Data_Analytics_Listings', 'Data Analytics & BI'],
    ['AI_ML_Listings', 'AI & Machine Learning']
];

// Focus career colours. Keep in sync with --chart-* in styles/theme.css
const palette = [
    '#1F2A55',
    '#E89B0C',
    '#0E7C74',
    '#8A4F7D'
];

function labelFor(dimension: FilterField, value: string) {
    return filterOptions[dimension]
        .find(option => option.value === value)
        ?.label ?? value;
}

function metricText(
    metric: string,
    value: MetricValue | undefined
) {
    const percent = metric.endsWith('_Percentage');

    return formatMetric(value, percent ? 2 : 0) +
        (percent && value != null ? '%' : '');
}

function AnimatedValue({
    value,
    metric
}: {
    value: MetricValue | undefined;
    metric: string;
}) {
    const [shown, setShown] = useState<MetricValue | undefined>(
        value == null ? value : 0
    );
    const previous = useRef<MetricValue | undefined>(
        value == null ? value : 0
    );

    useEffect(() => {
        if (
            value == null ||
            previous.current == null ||
            window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches
        ) {
            setShown(value);
            previous.current = value;
            return;
        }

        const from = Number(previous.current);
        const start = performance.now();
        // first reveal is slower, later filter changes are quick
        const duration = from === 0 ? 1100 : 380;

        let frame = 0;

        function animate(now: number) {
            const progress = Math.min(
                1, (now - start) / duration
            );

            const eased = 1 - Math.pow(1 - progress, 3);

            const next = progress < 1
                ? from + (Number(value) - from) * eased
                : Number(value);

            previous.current = next;
            setShown(next);

            if (progress < 1) {
                frame = requestAnimationFrame(animate);
            }
        }

        frame = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(frame);

    }, [value]);

    const display =
        typeof shown === 'number' &&
        shown !== value &&
        !metric.endsWith('_Percentage')
            ? Math.round(shown)
            : shown;

    return <>{metricText(metric, display)}</>;
}

function Brand() {
    return (
        <div className="brand">
            <div className="brand-symbol" aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 34 34">
                    <circle cx="17" cy="17" r="16" fill="#E89B0C" />
                    <circle cx="17" cy="17" r="10.5" fill="none"
                        stroke="#1F2A55" strokeWidth="2"
                        strokeDasharray="3 2.6" />
                    <circle cx="17" cy="17" r="4.5" fill="#1F2A55" />
                </svg>
            </div>
            <div>
                <div className="brand-name">Job Utsob Analytics</div>
                <div className="brand-subtitle">
                    DIU recruitment data, 2023–2026
                </div>
            </div>
        </div>
    );
}

function BarPanel({
    title,
    records,
    note
}: {
    title: string;
    records: {
        label: string;
        value: MetricValue;
        color?: string;
    }[];
    note?: string;
}) {
    const max = Math.max(
        1, ...records.map(item => item.value ?? 0)
    );

    return (
        <article className="panel analysis-panel">

            <h2 className="panel-heading">{title}</h2>

            <p className="panel-subtitle">
                {note ?? 'Current global filter selection'}
            </p>

            {records.length === 0 && (
                <div className="empty-state">
                    No matching records.
                </div>
            )}

            {records.map((record, index) => (
                <div className="career-row" key={record.label}>

                    <div className="career-row-label">
                        <span>{record.label}</span>
                        <strong>{formatMetric(record.value)}</strong>
                    </div>

                    {record.value !== null ? (
                        <div className="bar-track"
                            role="img"
                            aria-label={
                                record.label + ': ' +
                                record.value
                            }>
                            <div
                                className="bar-fill"
                                style={{
                                    width:
                                        record.value /
                                        max * 100 + '%',
                                    background:
                                        record.color ??
                                        palette[index % palette.length]
                                }}
                            />
                        </div>
                    ) : (
                        <div className="unavailable-line">
                            Source unavailable
                        </div>
                    )}

                </div>
            ))}
        </article>
    );
}

function prettyName(value: string) {
    return value
        .replace(/^df_/, '')
        .replace(/^eda_/, '')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, letter => letter.toUpperCase());
}

function displayCell(value: unknown) {
    if (value === null || value === undefined) {
        return 'N/A';
    }

    if (typeof value === 'number') {
        return new Intl.NumberFormat('en-US', {
            maximumFractionDigits: 4
        }).format(value);
    }

    if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
    }

    return String(value);
}

function AnalyticalTable({
    names
}: {
    names: string[];
}) {
    const [selected, setSelected] = useState(names[0] ?? '');
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(0);

    const active = names.includes(selected)
        ? selected
        : names[0] ?? '';

    const table = active ? getTable(active) : null;

    const rows = useMemo(() => {
        const text = query.trim().toLowerCase();

        return (table?.rows ?? []).filter(row =>
            !text ||
            Object.values(row).some(value =>
                String(value ?? '')
                    .toLowerCase()
                    .includes(text)
            )
        );
    }, [table, query]);

    const pageSize = 10;

    const pageCount = Math.max(
        1,
        Math.ceil(rows.length / pageSize)
    );

    const safePage = Math.min(
        page,
        pageCount - 1
    );

    if (!table) {
        return (
            <article className="panel table-panel">
                <h2 className="panel-heading">
                    Historical reference tables
                </h2>
                <p className="panel-subtitle">
                    No eligible reference table is assigned
                    to this section.
                </p>
            </article>
        );
    }

    return (
        <article className="panel table-panel">

            <div className="table-header">
                <div>
                    <h2 className="panel-heading">
                        Historical reference tables
                    </h2>
                    <p className="panel-subtitle">
                        Precomputed analytical evidence.
                        Global filters do not modify these tables.
                    </p>
                </div>
            </div>

            <div className="table-controls">
                <label>
                    <span>Analytical table</span>

                    <select
                        value={active}
                        onChange={event => {
                            setSelected(event.target.value);
                            setPage(0);
                            setQuery('');
                        }}
                    >
                        {names.map(name => (
                            <option key={name} value={name}>
                                {prettyName(name)}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    <span>Search within table</span>
                    <div className="search-field">
                        <Search size={15} />
                        <input
                            value={query}
                            placeholder="Search records..."
                            onChange={event => {
                                setQuery(event.target.value);
                                setPage(0);
                            }}
                        />
                    </div>
                </label>
            </div>

            <div className="reference-note">
                <Info size={15} />
                <span>
                    Fixed historical scope. Read the year,
                    category, coverage and scenario fields
                    before interpreting results.
                    Cumulative vacancy shares may be
                    stored as fractions.
                </span>
            </div>

            <div className="table-scroll" tabIndex={0}>
                <table>
                    <thead>
                        <tr>
                            {table.columns.map(column => (
                                <th key={column}>
                                    {prettyName(column)}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {rows.slice(
                            safePage * pageSize,
                            (safePage + 1) * pageSize
                        ).map((row: DataRow, index) => (
                            <tr key={index}>
                                {table.columns.map(column => (
                                    <td key={column}>
                                        {displayCell(row[column])}
                                    </td>
                                ))}
                            </tr>
                        ))}

                        {rows.length === 0 && (
                            <tr>
                                <td colSpan={table.columns.length}>
                                    No matching records
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="table-footer">

                <span>
                    {rows.length.toLocaleString()} matching rows
                    {' · '}
                    {table.row_count.toLocaleString()} total
                </span>

                <div className="pagination">
                    <button
                        className="button"
                        disabled={safePage === 0}
                        aria-label="Previous page"
                        onClick={() =>
                            setPage(Math.max(0, safePage - 1))
                        }
                    >
                        <ChevronLeft size={15} />
                    </button>

                    <span>
                        {safePage + 1} / {pageCount}
                    </span>

                    <button
                        className="button"
                        disabled={safePage >= pageCount - 1}
                        aria-label="Next page"
                        onClick={() =>
                            setPage(
                                Math.min(
                                    pageCount - 1,
                                    safePage + 1
                                )
                            )
                        }
                    >
                        <ChevronRight size={15} />
                    </button>
                </div>

            </div>

        </article>
    );
}

function QualityNotes() {
    const notes = [
        [
            'Observed years',
            'Only 2023, 2024 and 2026 are available. ' +
            'The missing 2025 event is not interpolated.'
        ],
        [
            'Vacancy evidence',
            'Advertised positions are not verified hiring outcomes. ' +
            'Structured vacancy data is unavailable for 2024.'
        ],
        [
            'Career classification',
            'CSE relevance and career assignments are rule-based. ' +
            'They do not establish confirmed degree eligibility.'
        ],
        [
            'Compensation',
            'Only explicitly monthly salaries meet the strict ' +
            'monthly comparison definition. Other scenarios ' +
            'must preserve their assumptions.'
        ],
        [
            'Job descriptions',
            'URL presence does not establish complete ' +
            'job-description coverage. External documents ' +
            'were not retrieved.'
        ],
        [
            'Statistical interpretation',
            'Historical descriptive associations are not ' +
            'causal findings or national labour market estimates.'
        ],
        [
            'Publication status',
            'Independent aggregate portfolio candidate. ' +
            'Public redistribution permission is not established.'
        ]
    ];

    return (
        <article className="panel table-panel">
            <h2 className="panel-heading">
                Methodology & limitations
            </h2>

            {notes.map(([title, text]) => (
                <details key={title} className="quality-detail">

                    <summary>
                        {title}
                        <ChevronDown size={15} />
                    </summary>

                    <p>{text}</p>

                </details>
            ))}
        </article>
    );
}

export default function DashboardApp() {

    const [active, setActive] = useState('overview');

    const [filters, setFilters] = useState<Filters>({});

    const [menuOpen, setMenuOpen] = useState(false);

    const section = sections.find(
        item => item.id === active
    ) ?? sections[0];

    const metrics = useMemo(
        () => getMetrics(filters),
        [filters]
    );

    const exact = useMemo(
        () => getExactKpiScope(filters),
        [filters]
    );

    const grouped = useMemo(
        () => groupMetrics(
            section.dimension as FilterField,
            filters
        ),
        [section, filters]
    );

    const bars = grouped.map(item => ({
        label: labelFor(
            section.dimension as FilterField,
            item.key
        ),
        value: item.metrics[section.chartMetric] ?? null
    }));

    if (section.dimension === 'Year') {
        bars.sort(
            (a, b) => a.label.localeCompare(b.label)
        );
    } else {
        bars.sort(
            (a, b) =>
                (b.value ?? -1) - (a.value ?? -1)
        );
    }

    const focus = focusFields.map(
        ([metric, label], index) => ({
            label,
            value: metrics[metric] ?? null,
            color: palette[index]
        })
    );

    const activeCount = Object.values(filters).filter(
        value => value && value !== 'all'
    ).length;

    function navigate(id: string) {
        setActive(id);
        setMenuOpen(false);

        window.scrollTo({ top: 0 });
    }

    useEffect(() => {
        function escape(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setMenuOpen(false);
            }
        }

        window.addEventListener('keydown', escape);

        return () => window.removeEventListener(
            'keydown', escape
        );
    }, []);

    const showEmployers =
        active === 'overview' ||
        active === 'employers';

    const employerValue =
        typeof exact?.Participating_Employers === 'number'
            ? exact.Participating_Employers
            : null;

    return (
        <div className="app-shell full-dashboard">

            {menuOpen && (
                <button
                    className="mobile-overlay"
                    aria-label="Close navigation"
                    onClick={() => setMenuOpen(false)}
                />
            )}

            <aside className={
                'sidebar' + (menuOpen ? ' open' : '')
            }>

                <Brand />

                <button
                    className="button mobile-menu"
                    onClick={() => setMenuOpen(false)}
                >
                    <X size={16} /> Close
                </button>

                <nav aria-label="Dashboard navigation">
                    <div className="nav-label">
                        Sections
                    </div>

                    {sections.map((item, index) => {

                        const Icon = icons[index];

                        return (
                            <button
                                key={item.id}
                                className={
                                    'nav-item' +
                                    (active === item.id
                                        ? ' active'
                                        : '')
                                }
                                aria-current={
                                    active === item.id
                                        ? 'page'
                                        : undefined
                                }
                                onClick={() => navigate(item.id)}
                            >
                                <Icon size={17} />
                                <span>{item.title}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="sidebar-footer">
                    <span className="built-by">Built by</span>
                    <strong>Shafin Ahmed</strong>
                    <div className="footer-links">
                        <a href="https://www.linkedin.com/in/shafin-ahmed-cse2305184/"
                            target="_blank" rel="noreferrer">
                            LinkedIn
                        </a>
                        <a href="https://github.com/shafinahmedbd967-art/DIU-Job-Utsob-Analytics"
                            target="_blank" rel="noreferrer">
                            Source code
                        </a>
                    </div>
                </div>

            </aside>

            <div className="main-area">

                <header className="topbar">

                    <button
                        className="button mobile-menu"
                        aria-label="Open navigation"
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen(true)}
                    >
                        <Menu size={18} />
                    </button>

                    <div className="breadcrumb">
                        Analytics / <strong>{section.title}</strong>
                    </div>

                    <div className="topbar-actions">

                        <span className="status-note">
                            <span className="status-dot" />
                            Historical data
                        </span>

                        <button
                            className="button"
                            onClick={() => navigate('quality')}
                        >
                            <ShieldCheck size={16} />
                            Methodology
                        </button>

                    </div>

                </header>

                <main className="content">

                    <section className="hero-header enter"
                        key={'hero-' + active}>

                        <div className="hero-copy">

                            <h1 aria-label={section.heading}>
                                {section.heading.split(' ').map(
                                    (word, index) => (
                                        <span
                                            className="word"
                                            aria-hidden="true"
                                            key={index}
                                        >
                                            <span style={{
                                                animationDelay:
                                                    index * 70 + 'ms'
                                            }}>
                                                {word}
                                            </span>
                                        </span>
                                    )
                                )}
                            </h1>

                            <p>{section.description}</p>

                        </div>

                        <div className="garland" aria-hidden="true" />

                        <button
                            className="button button-primary"
                            onClick={() =>
                                document.getElementById(
                                    'section-analytics'
                                )?.scrollIntoView({
                                    block: 'start'
                                })
                            }
                        >
                            Jump to the numbers
                            <ArrowDown size={16} />
                        </button>

                    </section>

                    <GlobalFilters
                        filters={filters}
                        onChange={setFilters}
                    />

                    <div className="selection-caption">
                        <SlidersHorizontal size={14} />
                        {activeCount
                            ? 'Single-dimension aggregate view'
                            : 'All observed events'
                        }
                        {', '}
                        no source for 2025
                    </div>

                    <section
                        id="section-analytics"
                        className="dashboard-grid enter"
                        key={active}
                        aria-label="Section analytics"
                    >

                        <div className="kpi-strip">

                        {section.metrics.map(
                            ([metric, label], index) => (
                                <article
                                    key={metric}
                                    className={
                                        'panel kpi-panel ' +
                                        (
                                            index === 0
                                            ? 'featured-kpi'
                                            : [
                                                '',
                                                'tint-sand',
                                                'tint-mint',
                                                'tint-pearl'
                                            ][index % 4]
                                        )
                                    }
                                >

                                    <span className="kpi-label">
                                        {label}
                                    </span>

                                    <strong
                                        className="kpi-value"
                                        aria-label={metricText(
                                            metric,
                                            metrics[metric]
                                        )}
                                    >
                                        <AnimatedValue
                                            value={metrics[metric]}
                                            metric={metric}
                                        />
                                    </strong>

                                    <span className="kpi-note">
                                        {metrics[metric] == null
                                            ? 'Unavailable in this aggregate scope'
                                            : metric.includes('Vacanc')
                                            ? 'Available advertised evidence'
                                            : 'Current filter selection'
                                        }
                                    </span>

                                </article>
                            )
                        )}

                        {showEmployers && (
                            <article className="panel kpi-panel">
                                <Building2 size={20} />

                                <span className="kpi-label">
                                    Participating employers
                                </span>

                                <strong className="kpi-value">
                                    {formatMetric(employerValue)}
                                </strong>

                                <span className="kpi-note">
                                    {exact
                                        ? 'Distinct employer count'
                                        : 'Unavailable for this filter scope'
                                    }
                                </span>
                            </article>
                        )}

                        </div>

                        <AdvancedChart
                            title={section.chartTitle}
                            records={bars}
                        />

                        <AdvancedChart
                            title="Focus career comparison"
                            records={focus}
                            note={
                                'Primary or additional career matches. ' +
                                'Memberships may overlap.'
                            }
                        />

                        <AnalyticalTable
                            key={active}
                            names={section.tables}
                        />

                        {active === 'quality' && (
                            <QualityNotes />
                        )}

                    </section>

                    <div className="scope-note">
                        <Info size={17} />
                        <span>
                            Historical recruitment evidence, not
                            a live job portal. N/A means unavailable
                            information. Single-dimension filters only. N/A may also indicate an unpublished scope. Fixed reference tables
                            retain their original analytical scope.
                        </span>
                    </div>

                    <footer className="page-footer">
                        DIU Job Utsob Analytics is an independent
                        portfolio project by Shafin Ahmed. It is not
                        an official university publication.
                    </footer>

                </main>

            </div>

        </div>
    );
}
