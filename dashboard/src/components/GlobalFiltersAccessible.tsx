import { RotateCcw, SlidersHorizontal } from 'lucide-react';

import {
    filterOptions,
    type Filters,
    type FilterField
} from '../data/engine';

import './filters.css';

const fields: {
    key: FilterField;
    label: string;
}[] = [
    { key: 'Year', label: 'Event year' },
    {
        key: 'Industry_Sector_ID_Final',
        label: 'Industry sector'
    },
    {
        key: 'Career_Category_ID_Final',
        label: 'Primary career'
    },
    {
        key: 'Career_Level_ID_Final',
        label: 'Career level'
    }
];

type Props = {
    filters: Filters;
    onChange: (filters: Filters) => void;
};

export default function GlobalFilters({
    filters,
    onChange
}: Props) {

    const activeCount = Object.values(filters)
        .filter(value => value && value !== 'all')
        .length;

    return (
        <section className="global-filters">

            <div className="global-filter-heading">

                <span>
                    <SlidersHorizontal size={17} />
                    Explore published aggregate scopes
                </span>

                <button
                    type="button"
                    className="reset-filters"
                    onClick={() => onChange({})}
                    disabled={activeCount === 0}
                >
                    <RotateCcw size={14} />
                    Reset filters
                </button>

            </div>

            <div className="global-filter-grid">

                {fields.map(field => (

                    <label key={field.key}>

                        <span>{field.label}</span>

                        <select
                            aria-label={field.label}
                            id={`global-filter-${field.key}`}
                            value={
                                filters[field.key] ?? 'all'
                            }
                            onChange={event => {

                                const next: Filters = {};

                                if (
                                    event.target.value === 'all'
                                ) {
                                    delete next[field.key];
                                } else {
                                    next[field.key] =
                                        event.target.value;
                                }

                                onChange(next);
                            }}
                        >

                            <option value="all">
                                All
                            </option>

                            {filterOptions[field.key].map(
                                option => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                )
                            )}

                        </select>

                    </label>
                ))}

            </div>

            <div
                className="filter-selection-note"
                aria-live="polite"
            >
                {activeCount === 0
                    ? 'Showing all observed records. Choose one filter at a time.'
                    : 'Single-dimension aggregate selection. Other filters have been reset.'
                }
            </div>

        </section>
    );
}
