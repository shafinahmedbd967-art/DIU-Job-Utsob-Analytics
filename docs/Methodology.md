# Project Methodology

## Source Collection

Three historical DIU Job Utsob sources were used:
2023 PDF, 2024 PDF and 2026 CSV.

Original source files are preserved privately.

## Extraction

PDF tables and CSV records were reconstructed using
source-aware extraction and validation rules.

Original values and source provenance were retained.

## Data Cleaning

Text and numeric fields were standardized.
Vacancy, salary and experience expressions were parsed.
Missing and ambiguous information was not silently imputed.

## Entity Resolution

Organization names were normalized and candidate identity
matches were reviewed.

Selected group-level aliases were consolidated after review.

The integrated registry contains 242 canonical organizations.

## Classification

Rule-based classification assigned 17 industry sectors,
34 defined career categories and nine career levels.

Computing-related, early-career and fresher opportunity signals
were derived while preserving uncertainty indicators.

## Integration

The internal master dataset contains 1,076 records
and 369 columns.

## Exploratory Analysis

Recruitment volume, employer recurrence, industry composition,
career opportunities, salary disclosure, experience evidence
and vacancy concentration were examined.

## Statistical Analysis

The workflow included descriptive categorical association,
HHI, Lorenz curves, composition distances, classification
sensitivity and industry standardization.

No causal inference or predictive hiring model is claimed.

## Dashboard Development

The internal dashboard uses a multidimensional data cube
and 52 reference tables.

The aggregate portfolio edition uses 11 curated reference tables
and independent single-dimension filters.

## Reproducibility

The included public notebook reproduces selected aggregate results.
Full source-level reproduction requires authorized access to
the private sources and original notebook.
