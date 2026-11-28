import raw from './public-dashboard.json';

export type FilterField =
    | 'Year'
    | 'Industry_Sector_ID_Final'
    | 'Career_Category_ID_Final'
    | 'Career_Level_ID_Final';

export type Filters = Partial<
    Record<FilterField, string>
>;

export type MetricValue = number | null;

export type Metrics =
    Record<string, MetricValue>;

export type DataRow = Record<
    string,
    string | number | boolean | null
>;

export type DataTable = {
    row_count: number;
    column_count: number;
    columns: string[];
    rows: DataRow[];
};

type Marginal = {
    key: string;
    label: string;
    Job_Listings: number;
};

type PublicData = {
    metadata: Record<string, unknown>;
    pooled: Metrics;
    year_rows: DataRow[];
    marginals: Record<string, Marginal[]>;
    employer_scopes: Record<string, DataRow>;
    precomputed_tables: Record<string, DataTable>;
    filter_options: Record<
        FilterField,
        {value: string; label: string}[]
    >;
    metric_fields: string[];
};

export const payload =
    raw as unknown as PublicData;

export const tables = payload.precomputed_tables;

export const filterOptions = payload.filter_options;

function activeFilters(filters: Filters) {
    return Object.entries(filters).filter(
        ([, value]) => value && value !== 'all'
    );
}

function unavailableMetrics(): Metrics {
    return Object.fromEntries(
        payload.metric_fields.map(
            metric => [metric, null]
        )
    );
}

export function getMetrics(
    filters: Filters = {}
): Metrics {

    const active = activeFilters(filters);

    if (active.length === 0) {
        return { ...payload.pooled };
    }

    if (active.length !== 1) {
        return unavailableMetrics();
    }

    const [field, value] = active[0];

    if (field === 'Year') {

        const row = payload.year_rows.find(
            item => item.Period === value
        );

        if (!row) return unavailableMetrics();

        const result = unavailableMetrics();

        for (const metric of payload.metric_fields) {

            const item = row[metric];

            result[metric] =
                typeof item === 'number'
                    ? item : null;
        }

        return result;
    }

    const match = payload.marginals[field]?.find(
        item => item.key === value
    );

    if (!match) return unavailableMetrics();

    return {
        ...unavailableMetrics(),
        Job_Listings: match.Job_Listings
    };
}

export function getExactKpiScope(
    filters: Filters = {}
): DataRow | null {

    const active = activeFilters(filters);

    if (active.length === 0) {
        return payload.employer_scopes[
            'All observed years'
        ] ?? null;
    }

    if (
        active.length === 1 &&
        active[0][0] === 'Year'
    ) {
        return payload.employer_scopes[
            active[0][1]!
        ] ?? null;
    }

    return null;
}

export function getTable(name: string) {
    return tables[name] ?? null;
}

export function groupMetrics(
    dimension: FilterField,
    filters: Filters = {}
): { key: string; metrics: Metrics }[] {

    const active = activeFilters(filters);

    if (active.length > 1) return [];

    if (
        active.length === 1 &&
        active[0][0] !== dimension
    ) {
        return [];
    }

    if (dimension === 'Year') {

        return payload.year_rows
            .filter(row =>
                !filters.Year ||
                filters.Year === 'all' ||
                row.Period === filters.Year
            )
            .map(row => ({
                key: String(row.Period),
                metrics: getMetrics({
                    Year: String(row.Period)
                })
            }));
    }

    return (payload.marginals[dimension] ?? [])
        .filter(item =>
            !filters[dimension] ||
            filters[dimension] === 'all' ||
            item.key === filters[dimension]
        )
        .map(item => ({
            key: item.key,
            metrics: {
                ...unavailableMetrics(),
                Job_Listings: item.Job_Listings
            }
        }));
}

export function formatMetric(
    value: MetricValue | undefined,
    decimals = 0
): string {

    if (
        value == null ||
        !Number.isFinite(value)
    ) {
        return 'N/A';
    }

    return new Intl.NumberFormat('en-US', {
        maximumFractionDigits: decimals,
        minimumFractionDigits: decimals
    }).format(value);
}

export function formatPercentage(
    value: MetricValue
) {
    return value == null
        ? 'N/A'
        : formatMetric(value, 2) + '%';
}
