# DIU Job Utsob Analytics

### Recruitment Trends and Career Opportunity Analytics (2023-2026)

An end-to-end data analytics and business intelligence portfolio
project investigating recruitment patterns, employer participation,
industry composition and career opportunities across three observed
DIU Job Utsob events.

> Independent academic portfolio project.
> This aggregate repository candidate is pending publication approval.
> Original recruitment records are not included.

## Project at a Glance

| Indicator | Result |
|---|---:|
| Observed event years | 2023, 2024, 2026 |
| Analyzed job listings | 1,076 |
| Unique participating organizations | 242 |
| Known exact advertised vacancies | 3,354 |
| Computing-related opportunity signals | 238 |
| Early-career title signals | 222 |
| Dedicated internship listings | 107 |
| Internal analytical tables | 143 |
| Internal analytical figures | 16 |
| Dashboard sections | 10 |

## 1. Business Problem

Recruitment information is frequently distributed across documents
with inconsistent employer names, job titles, vacancy formats,
and incomplete salary and experience information.

This project transforms fragmented recruitment documents into
structured analytical information for historical recruitment
analysis and career exploration.

## 2. Project Objectives

- Compare recruitment activity across observed events.
- Analyze employer participation and recurrence.
- Identify industry and career category distributions.
- Examine computing-related and early-career opportunities.
- Evaluate salary disclosure and vacancy concentration.
- Communicate findings through an interactive dashboard.

## 3. Data Sources

| Event | Format | Job listings | Organizations |
|---|---|---:|---:|
| 2023 | PDF | 310 | 85 |
| 2024 | PDF | 452 | 119 |
| 2026 | CSV | 314 | 85 |

No 2025 source data were available.

Structured vacancy and salary information was not collected
from the 2024 source.

Organization counts are not additive across years.

## 4. End-to-End Workflow

```mermaid
flowchart TD
    A[PDF and CSV documents] --> B[Data extraction]
    B --> C[Data cleaning and validation]
    C --> D[Organization identity resolution]
    D --> E[Industry and career classification]
    E --> F[Integrated analytical dataset]
    F --> G[Exploratory data analysis]
    G --> H[Statistical and sensitivity analysis]
    H --> I[Analytical visualizations]
    I --> J[Interactive dashboard]
    J --> K[Aggregate portfolio edition]
```

## 5. Data Engineering and Preprocessing

The private analytical workflow included:

- PDF table and CSV record reconstruction.
- Missing-value preservation.
- Vacancy, salary and experience parsing.
- Organization name normalization and reviewed entity matching.
- Rule-based industry and career classification.
- Career-level and fresher opportunity classification.
- Source provenance and quality indicators.
- Integration into a 1,076-row, 369-column master dataset.

The columns represent original fields, standardized values,
classification outputs and validation indicators. They are not
369 independent predictive model features.

## 6. Analytical Methodology

- Descriptive statistics and historical comparisons.
- Employer recurrence and participation analysis.
- Industry composition and career distributions.
- Computing-related opportunity classification.
- Salary disclosure and comparability analysis.
- Vacancy concentration, HHI and Lorenz curve analysis.
- Bias-corrected Cramer's V for categorical association.
- Classification confidence and sensitivity analysis.
- Industry composition standardization.

This is an exploratory and descriptive project, not a predictive
hiring model. Statistical association does not establish causation.

## 7. Key Findings

### Recruitment Trends

![Recruitment trends](visualizations/01_recruitment_trends.png)

Listing counts increased from 310 in 2023 to 452 in 2024
and declined to 314 in 2026.

These findings do not establish a national labor-market trend.

### Computing-related Opportunities

![CSE opportunities](visualizations/02_cse_opportunities.png)

238 listings contained computing-related opportunity signals,
including 196 high-confidence title-based signals.

These signals do not confirm formal academic eligibility.

### Target Careers

![Target careers](visualizations/03_target_careers.png)

| Career | Primary or additional signals |
|---|---:|
| Software Engineering | 132 |
| Software Quality Assurance | 21 |
| Data Analytics and BI | 11 |
| AI and Machine Learning | 11 |

The four categories cover 172 unique listings.
Career memberships may overlap.

### Industry Composition

![Industry composition](visualizations/04_industry_composition.png)

Computing-related opportunities were observed beyond the
ICT and technology sector.

### Early-career Opportunities

![Early-career opportunities](visualizations/05_early_career_opportunities.png)

222 early-career title signals were identified, including
internship, trainee, junior and mixed-level opportunities.

### Salary Disclosure

![Salary disclosure](visualizations/06_salary_disclosure.png)

275 of 624 salary-source listings contained numeric salary
information, representing approximately 44.07 percent.

Disclosure rates do not measure salary growth or confirmed
monthly compensation.

## 8. Interactive Dashboard

The portfolio dashboard provides ten analytical sections:

1. Executive Overview
2. Employer Intelligence
3. Industry Analytics
4. Career Intelligence
5. CSE Opportunities
6. Focus Career Explorer
7. Graduate Opportunities
8. Compensation Analytics
9. Recruitment Concentration
10. Research and Data Quality

The portfolio edition supports independent year, industry,
primary career and career-level filters.

One filter dimension is active at a time.
Category filters expose listing counts only.
Unavailable or unpublished metrics appear as N/A.

The complete internal multidimensional data cube is excluded.

## 9. Technology Stack

| Area | Technology |
|---|---|
| Data processing | Python, Pandas, NumPy |
| PDF extraction | PyMuPDF |
| Entity matching | RapidFuzz and reviewed rules |
| Statistical analysis | Python statistical methods |
| Visualization | Matplotlib |
| Development environment | Google Colab |
| Dashboard | React, TypeScript |
| Interactive charts | Apache ECharts |
| Build tooling | Vite, npm |
| Browser testing | Playwright |
| Planned hosting | GitHub Pages |

## 10. Repository Structure

```text
DIU-Job-Utsob-Analytics/
    README.md
    .gitignore
    .github/workflows/
    dashboard/
    data/
    notebooks/
    analysis/
    visualizations/
    docs/
```

## 11. Run the Dashboard Locally

Install Node.js and npm, then run:

```bash
cd dashboard
npm ci
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

Production output: dashboard/dist.

## 12. Reproduce the Aggregate Analysis

```bash
pip install -r notebooks/requirements.txt
```

Open notebooks/Public_Aggregate_Analysis.ipynb.

The notebook reproduces selected aggregate findings, not the private source-level extraction pipeline.

## 13. Testing and Validation

- Internal dashboard browser tests: 55 passed.
- Internal data engine regression cases: 9 passed.
- Public dashboard browser checks: 35 passed.
- TypeScript compilation: passed.
- Production build: passed.
- Historical KPI reconciliation: passed.
- Missing-value preservation: passed.
- Independent filter behavior: passed.
- Desktop and mobile rendering: passed.
- Browser and resource errors: zero during public validation.
- Last recorded npm audit findings: zero.

These results apply to the tested candidate.
They do not establish complete security, privacy or accessibility.

## 14. Data Limitations

- Only three observed events are represented.
- 2025 data are unavailable.
- Job listings are not equivalent to vacancy counts.
- Advertised vacancies are not confirmed hires.
- Missing information is not treated as zero.
- Title-based classification does not establish degree eligibility.
- Technology mentions are not comprehensive skill requirements.
- Salary disclosure is not confirmed monthly compensation.
- Employer matching includes reviewed group-level decisions.
- Results cannot be generalized to the entire Bangladesh job market.

## 15. Documentation and Data Usage

- [Methodology](docs/Methodology.md)
- [Data limitations and usage](docs/Data_Usage_and_Limitations.md)
- [Metric dictionary](docs/Metric_Dictionary.csv)
- [Analytical findings](analysis/Key_Findings.md)
- [Validation report](docs/Validation_Report.md)

The original datasets, private analysis notebook, internal data
cube, employer-level records and recovery checkpoints are excluded.

Original-source redistribution permission has not been established.
Final disclosure and publication review remains required.

No redistribution license for third-party source data is implied.

## 16. Project Author

GitHub: [shafinahmedbd967-art](https://github.com/shafinahmedbd967-art)

Developed as an independent academic data analytics portfolio
project using AI-assisted development and validation workflows.
