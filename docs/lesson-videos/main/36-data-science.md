# Applied Data Science & Knowledge Discovery: Python, Data Mining, Machine Learning & Predictive Models

**DGG Academy — AI avatar lesson video scripts (HeyGen / Synthesia)**

Replace `[PRESENTER NAME]` with the course rep's name. Each scene = one avatar scene; put the **On-screen** text on the slide/background and paste the **Voiceover** into the avatar script box. Pace estimates assume ~150 words per minute.

## Module 1: (Basic Tier): Python for Data Science: NumPy, Pandas & Data Wrangling

### M1-L1 — The Data Science Workflow & Python Toolkit

*8 scenes · ~520 words · ~3:28 min*

**Scene 1**

> On-screen: Module 1 · Lesson 1 · The Data Science Workflow & Python Toolkit · What data scientists do, and setting up Python, Jupyter and Colab

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 1, Lesson 1: The Data Science Workflow and Python Toolkit — what data scientists do, and setting up Python, Jupyter and Colab. By the end of this lesson, you'll be able to describe the data science lifecycle and roles, set up Python with Jupyter, versus Code or Google Colab, use core Python data types, loops and functions for data work and organise a reproducible data science project. Let's get started.

**Scene 2**

> On-screen: What Is Data Science?

Now let's talk about What Is Data Science. Data science turns raw data into knowledge and predictions that drive decisions — which customers will churn, which loans will default, how much fuel a fleet will need next month. It combines programming, statistics and business understanding. The table on screen covers Data Analyst, Data Scientist, Machine Learning Engineer and Data Engineer. Did you know: Nigerian banks use credit-scoring models, telcos predict churn, fintechs detect fraud and agritech firms forecast yields — all built by data scientists.

**Scene 3**

> On-screen: The Data Science Lifecycle

Moving on to The Data Science Lifecycle. Here are the key steps. One: Business understanding. Two: Data acquisition. Three: Data wrangling. Four: Exploration. Pro tip: This follows CRISP-DM, the most widely used data mining methodology. You'll meet it again in Module 3.

**Scene 4**

> On-screen: Setting Up Your Toolkit

Let's look at Setting Up Your Toolkit. Follow along with the example on screen. The table on screen covers Google Colab, Anaconda or Miniconda plus JupyterLab, versus Code plus Jupyter extension and Kaggle Notebooks. Pro tip: Data costs matter in Nigeria. Colab and Kaggle run in the cloud, so heavy computation doesn't use your laptop or much bandwidth beyond the browser.

**Scene 5**

> On-screen: Python Essentials for Data

Next: Python Essentials for Data. Follow along with the example on screen. Be careful: Python is case-sensitive and indentation matters. Most beginner errors are typos, wrong indentation or mixing strings and numbers ("5" plus 5).

**Scene 6**

> On-screen: Reproducible Projects

Now let's talk about Reproducible Projects. Follow along with the example on screen. Key points to remember. One: Keep raw data untouched; save cleaned data separately. Two: Pin package versions in requirements.txt. Three: Use Git; don't commit large or sensitive data. Four: Restart and 'Run All' before sharing a notebook. In the industry: Hiring managers often open your GitHub notebooks. A clean, well-documented project that runs top to bottom is more impressive than a complex but messy one.

**Scene 7**

> On-screen: Class Work & Practical · Set up and warm up

In class, you'll do a quick activity: Lifecycle mapping. Then it's your turn with the practical: Set up and warm up. You'll set up Colab or a local JupyterLab environment, create the project folder structure and a GitHub repo and write Python functions for mean, minimum, maximum and percentage change. What you'll submit: A notebook in GitHub that runs top to bottom, plus the README.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — NumPy: Fast Numerical Computing.

Let's recap. Today we covered what data science is, the data science lifecycle, setting up your toolkit, python essentials and reproducible projects. Remember: never edit raw data, restart and Run All before sharing and use Colab on low-spec machines. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: NumPy: Fast Numerical Computing. See you there!

### M1-L2 — NumPy: Fast Numerical Computing

*8 scenes · ~367 words · ~2:27 min*

**Scene 1**

> On-screen: Module 1 · Lesson 2 · NumPy: Fast Numerical Computing · Arrays, vectorisation and the maths behind data science

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 1, Lesson 2: NumPy: Fast Numerical Computing — arrays, vectorisation and the maths behind data science. By the end of this lesson, you'll be able to create and inspect NumPy arrays, index, slice and filter arrays, use vectorised operations and broadcasting and compute statistics and generate random data. Let's get started.

**Scene 2**

> On-screen: Why NumPy?

Moving on to Why NumPy. NumPy is the foundation of Python data science. Pandas, scikit-learn and most ML libraries are built on it. Its arrays are fast because operations run in optimised C code instead of slow Python loops. Did you know: Summing a million numbers with NumPy is typically 50 to 100× faster than a plain Python loop.

**Scene 3**

> On-screen: Indexing, Slicing & Filtering

Let's look at Indexing, Slicing and Filtering. Follow along with the example on screen.

**Scene 4**

> On-screen: Vectorisation & Broadcasting

Next: Vectorisation and Broadcasting. Vectorisation means writing operations on whole arrays instead of loops. Broadcasting lets NumPy combine arrays of different but compatible shapes automatically.

**Scene 5**

> On-screen: Statistics & Aggregation

Now let's talk about Statistics and Aggregation. Follow along with the example on screen. Be careful: 5) isn't. Always check both on real data like incomes or transaction values.

**Scene 6**

> On-screen: Random Numbers & Simulation

Moving on to Random Numbers and Simulation. Follow along with the example on screen. In the industry: Simulation (Monte Carlo) is used in risk, insurance and supply-chain planning. Setting a random seed makes your results reproducible — reviewers will expect it.

**Scene 7**

> On-screen: Class Work & Practical · NumPy sales analysis

In class, you'll do a quick activity: Loop versus vector race. Then it's your turn with the practical: NumPy sales analysis. You'll simulate 365 days of sales for 4 branches as a 365×4 array, compute per-branch mean, median, std and best day and find days where any branch sold above the 95th percentile. What you'll submit: notebook with outputs and a short findings summary.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Pandas: DataFrames for Real-World Data.

Let's recap. Today we covered why NumPy, indexing, slicing and filtering, vectorisation and broadcasting, statistics and aggregation and random numbers and simulation. Remember: avoid Python loops on data, compare mean and median and always set a random seed. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Pandas: DataFrames for Real-World Data. See you there!

### M1-L3 — Pandas: DataFrames for Real-World Data

*8 scenes · ~350 words · ~2:20 min*

**Scene 1**

> On-screen: Module 1 · Lesson 3 · Pandas: DataFrames for Real-World Data · Loading, selecting, filtering and summarising tabular data

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 1, Lesson 3: Pandas: DataFrames for Real-World Data — loading, selecting, filtering and summarising tabular data. By the end of this lesson, you'll be able to load data from CSV, Excel and SQL into DataFrames, inspect, select and filter data, create new columns and sort data and group and aggregate to answer business questions. Let's get started.

**Scene 2**

> On-screen: Series & DataFrames

Let's look at Series and DataFrames. Pandas is the workhorse of data science — think Excel with superpowers, code and reproducibility. A DataFrame is a table; each column is a Series.

**Scene 3**

> On-screen: Selecting & Filtering

Next: Selecting and Filtering. Follow along with the example on screen. Pro tip: loc uses labels, iloc uses integer positions. Mixing them up is one of the most common pandas mistakes.

**Scene 4**

> On-screen: New Columns & Sorting

Now let's talk about New Columns and Sorting. Follow along with the example on screen. Be careful: If you see SettingWithCopyWarning, you're modifying a slice.

**Scene 5**

> On-screen: Group By & Aggregation

Moving on to Group By and Aggregation. Group-by follows split to apply to combine: split rows into groups, apply a calculation, combine results into a new table. Most business questions are a group-by in disguise.

**Scene 6**

> On-screen: Method Chaining & Saving

Let's look at Method Chaining and Saving. Follow along with the example on screen. In the industry: ' Practise group-bys until they're second nature.

**Scene 7**

> On-screen: Class Work & Practical · Retail analysis with pandas

In class, you'll do a quick activity: Question to code. Then it's your turn with the practical: Retail analysis with pandas. You'll load a public retail or e-commerce dataset, inspect with head, info and describe; list three data issues you notice and answer 6 business questions using filters, new columns and group-bys. What you'll submit: notebook with code, outputs and a written findings summary.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Data Wrangling: Cleaning, Merging & Reshaping.

Let's recap. Today we covered series and DataFrames, selecting and filtering, new columns and sorting, group by and aggregation and method chaining and saving. Remember: know loc versus iloc, use.copy() for subsets and think in group-bys. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Data Wrangling: Cleaning, Merging and Reshaping. See you there!

### M1-L4 — Data Wrangling: Cleaning, Merging & Reshaping

*8 scenes · ~405 words · ~2:42 min*

**Scene 1**

> On-screen: Module 1 · Lesson 4 · Data Wrangling: Cleaning, Merging & Reshaping · Turning messy real-world data into analysis-ready tables

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 1, Lesson 4: Data Wrangling: Cleaning, Merging and Reshaping — turning messy real-world data into analysis-ready tables. By the end of this lesson, you'll be able to detect and handle missing values, duplicates and wrong types, clean text, dates and categorical data, merge and concatenate datasets and reshape data between wide and long formats. Let's get started.

**Scene 2**

> On-screen: Why Wrangling Matters

Next: Why Wrangling Matters. Real data is messy: 'Lagos', 'lagos ', 'LAG' and 'Lagos State' all in one column; phone numbers as floats; dates in three formats; missing incomes. Garbage in, garbage out — your models are only as good as your cleaning. The table on screen covers Missing values, Duplicates, Inconsistent categories and Wrong data types.

**Scene 3**

> On-screen: Missing Values & Duplicates

Now let's talk about Missing Values and Duplicates. Follow along with the example on screen. Pro tip: Missingness itself can be informative — customers who skip the income field may behave differently. A flag column preserves that signal.

**Scene 4**

> On-screen: Cleaning Types, Text & Dates

Moving on to Cleaning Types, Text and Dates. Follow along with the example on screen. Be careful: Excel often turns phone numbers like 08031234567 into 8031234567.

**Scene 5**

> On-screen: Merging & Concatenating

Let's look at Merging and Concatenating. Follow along with the example on screen. The table on screen covers inner, left, right and outer. Pro tip: Always check row counts before and after a merge.

**Scene 6**

> On-screen: Reshaping Data

Next: Reshaping Data. Tidy data: each variable is a column, each observation is a row. Most plotting and modelling tools expect tidy (long) data. In the industry: Writing cleaning steps as reusable functions in src or means next month's data can be cleaned in seconds. Document every cleaning decision — stakeholders will ask why numbers changed.

**Scene 7**

> On-screen: Class Work & Practical · Clean and combine

In class, you'll do a quick activity: Spot the mess. Then it's your turn with the practical: Clean and combine. You'll take a messy dataset, write a clean and merge with a second table and validate the result. What you'll submit: clean dataset, reusable cleaning function and cleaning log in GitHub.

**Scene 8**

> On-screen: Recap · Next: Module 2 — Exploratory Data Analysis (EDA) & Applied Statistical Inference.

Let's recap. Today we covered why wrangling matters, missing values and duplicates, cleaning types, text and dates, merging and concatenating and reshaping data. Remember: read IDs as strings, validate merges and log every cleaning decision. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 2, Exploratory Data Analysis (EDA) and Applied Statistical Inference. See you there!

## Module 2: (Basic Tier): Exploratory Data Analysis (EDA) & Applied Statistical Inference

### M2-L1 — Exploratory Data Analysis & Visualisation

*8 scenes · ~412 words · ~2:45 min*

**Scene 1**

> On-screen: Module 2 · Lesson 1 · Exploratory Data Analysis & Visualisation · Understanding a dataset before you model it

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 2, Lesson 1: Exploratory Data Analysis and Visualisation — understanding a dataset before you model it. By the end of this lesson, you'll be able to follow a structured EDA process, analyse univariate, bivariate and multivariate patterns, create clear plots with Matplotlib and Seaborn and spot outliers, skew and data quality issues. Let's get started.

**Scene 2**

> On-screen: What EDA Is For

Now let's talk about What EDA Is For. Exploratory Data Analysis (EDA) is how you get to know your data — its shape, quirks, patterns and problems — before trusting it for decisions or models. Skipping EDA is how analysts end up presenting confident nonsense. Here are the key steps. One: Understand structure. Two: Univariate. Three: Bivariate. Four: Multivariate.

**Scene 3**

> On-screen: Univariate Analysis

Moving on to Univariate Analysis. Follow along with the example on screen. The table on screen covers Skew, Outliers, Rare categories and Impossible values.

**Scene 4**

> On-screen: Bivariate Analysis

Let's look at Bivariate Analysis. Follow along with the example on screen. The table on screen covers Numeric versus numeric, Categorical versus numeric, Categorical versus categorical and Time versus numeric.

**Scene 5**

> On-screen: Correlation & Multivariate Views

Next: Correlation and Multivariate Views. Follow along with the example on screen. Pro tip: Pearson correlation only captures straight-line relationships. Always plot the data — a correlation near 0 can hide a strong curved pattern.

**Scene 6**

> On-screen: Making Plots That Communicate

Now let's talk about Making Plots That Communicate. Key points to remember. One: A clear title that states the insight. Two: Labelled axes with units. Three: Readable number formats. Four: Sorted bars; limited colours; highlight what matters. In the industry: Stakeholders rarely read notebooks. The 3 to 5 charts you choose to show, with one-line takeaways, are often what decides whether your work is acted on.

**Scene 7**

> On-screen: Class Work & Practical · EDA on a churn dataset

In class, you'll do a quick activity: Chart critique. Then it's your turn with the practical: EDA on a churn dataset. You'll load a telecom or bank churn dataset, run univariate analysis for every column and note issues and plot churn rate against 5 features and rank which look most related. What you'll submit: EDA notebook with labelled charts and a written insights section.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Descriptive Statistics & Distributions.

Let's recap. Today we covered purpose of EDA, univariate analysis, bivariate analysis, correlation and multivariate views and plots that communicate. Remember: always plot before modelling, correlation isn't causation and title charts with the insight. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Descriptive Statistics and Distributions. See you there!

### M2-L2 — Descriptive Statistics & Distributions

*8 scenes · ~419 words · ~2:48 min*

**Scene 1**

> On-screen: Module 2 · Lesson 2 · Descriptive Statistics & Distributions · Summarising data with the right numbers

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 2, Lesson 2: Descriptive Statistics and Distributions — summarising data with the right numbers. By the end of this lesson, you'll be able to calculate and interpret measures of centre and spread, use percentiles, IQR and z-scores, recognise common probability distributions and detect outliers with statistical rules. Let's get started.

**Scene 2**

> On-screen: Measures of Centre

Moving on to Measures of Centre. Descriptive statistics summarise data in a few numbers. Picking the wrong summary can mislead — 'average income' in a city with a few billionaires tells you little about ordinary residents. The table on screen covers Mean, Median and Mode. For example: Nine staff earn 250 thousand to 400 thousand naira monthly; the MD earns 6 million naira.

**Scene 3**

> On-screen: Measures of Spread

Let's look at Measures of Spread. Follow along with the example on screen. The table on screen covers Range, Variance, Standard deviation and IQR.

**Scene 4**

> On-screen: Percentiles & Z-Scores

Next: Percentiles and Z-Scores. A percentile tells you the value below which a given percentage falls — 'your score is in the 90th percentile' means you beat 90% of people. Pro tip: Use the IQR rule for skewed data and z-scores for roughly normal data. Then investigate outliers — don't just delete them. In fraud detection, outliers are the point.

**Scene 5**

> On-screen: Common Distributions

Now let's talk about Common Distributions. The table on screen covers Normal, Log-normal, Binomial and Poisson. Did you know: 7% within 3 SD.

**Scene 6**

> On-screen: Transformations

Moving on to Transformations. Log transforms make right-skewed data more symmetric, which helps both visualisation and many models. Report results back in original units (naira) for stakeholders. In the industry: Reports from the National Bureau of Statistics often use medians and percentiles for income and expenditure data. Choosing robust statistics is a sign of a careful analyst.

**Scene 7**

> On-screen: Class Work & Practical · Statistical profile

In class, you'll do a quick activity: Mean or median?. Then it's your turn with the practical: Statistical profile. You'll pick 4 numeric columns from your dataset, report mean, median, SD, IQR, skew and percentiles for each and identify outliers with both IQR and z-score rules and investigate 5. What you'll submit: notebook with a summary statistics table, outlier investigation and distribution notes.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Probability, Sampling & the Central Limit Theorem.

Let's recap. Today we covered measures of centre, measures of spread, percentiles and z-scores, common distributions and transformations. Remember: median for skewed data, investigate outliers before removing and log-transform right-skewed variables. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Probability, Sampling and the Central Limit Theorem. See you there!

### M2-L3 — Probability, Sampling & the Central Limit Theorem

*8 scenes · ~453 words · ~3:01 min*

**Scene 1**

> On-screen: Module 2 · Lesson 3 · Probability, Sampling & the Central Limit Theorem · Reasoning from samples to populations

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 2, Lesson 3: Probability, Sampling and the Central Limit Theorem — reasoning from samples to populations. By the end of this lesson, you'll be able to apply core probability rules including conditional probability, use Bayes' theorem in practical problems, distinguish sampling methods and sampling bias and explain the Central Limit Theorem and standard error. Let's get started.

**Scene 2**

> On-screen: Probability Basics

Let's look at Probability Basics. Probability is the language of uncertainty — and data science is decision-making under uncertainty. Every prediction a model makes is really a probability. The table on screen covers Complement, Addition, Multiplication and Conditional.

**Scene 3**

> On-screen: Bayes' Theorem

Next: Bayes' Theorem. For example: 5% of transactions are fraud. A fraud model flags 90% of real fraud, but also flags 5% of legitimate ones. 3%. Most alerts are false alarms — because fraud is rare. Pro tip: This 'base rate' effect explains why rare-event models (fraud, disease screening) need careful thresholds and follow-up checks.

**Scene 4**

> On-screen: Populations & Samples

Now let's talk about Populations and Samples. The table on screen covers Simple random, Stratified, Cluster and Convenience. Be careful: An online survey on Twitter or X about Nigerian spending habits over-represents young, urban, connected people. Sampling bias can't be fixed by a bigger sample.

**Scene 5**

> On-screen: The Central Limit Theorem

Moving on to The Central Limit Theorem. The Central Limit Theorem (CLT) says: if you take many random samples of a reasonable size (often n ≥ 30) and calculate each sample's mean, those means form an approximately normal distribution — even if the original data is skewed. Did you know: The CLT is why confidence intervals and many hypothesis tests work on real-world, non-normal business data.

**Scene 6**

> On-screen: Standard Error & Confidence Intervals

Let's look at Standard Error and Confidence Intervals. Follow along with the example on screen. In the industry: Reporting 'average basket 8,450 naira (95% CI 8,100 to 8,800 naira)' is far more honest than a single number. Decision-makers can see how precise the estimate really is.

**Scene 7**

> On-screen: Class Work & Practical · Simulate the CLT

In class, you'll do a quick activity: Bayes by hand. Then it's your turn with the practical: Simulate the CLT. You'll create a skewed 'population' of transaction values, draw sample means for n equals 5, 30 and 200; plot each and compute the standard error for each n and compare with theory. What you'll submit: notebook with simulations, plots and interpretation.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Hypothesis Testing & A/B Experiments.

Let's recap. Today we covered probability basics, bayes' theorem, populations and samples, central Limit Theorem and standard error and confidence intervals. Remember: mind the base rate, bigger samples don't fix bias and report intervals, not just averages. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Hypothesis Testing and A or B Experiments. See you there!

### M2-L4 — Hypothesis Testing & A/B Experiments

*8 scenes · ~433 words · ~2:53 min*

**Scene 1**

> On-screen: Module 2 · Lesson 4 · Hypothesis Testing & A/B Experiments · Deciding whether differences are real or just noise

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 2, Lesson 4: Hypothesis Testing and A or B Experiments — deciding whether differences are real or just noise. By the end of this lesson, you'll be able to set up null and alternative hypotheses, interpret p-values, significance and errors correctly, choose and run common tests (t-test, chi-square, correlation) and design and analyse A or B tests. Let's get started.

**Scene 2**

> On-screen: The Logic of Hypothesis Testing

Next: The Logic of Hypothesis Testing. The marketing team says the new SMS campaign increased sales. Did it really, or was it random variation? Hypothesis testing gives a disciplined way to answer. The table on screen covers Null hypothesis, Alternative, Significance level and p-value.

**Scene 3**

> On-screen: Interpreting p-values & Errors

Now let's talk about Interpreting p-values and Errors. The table on screen covers Reject H₀ and Don't reject H₀. Pro tip: Statistical significance ≠ business significance. 1% conversion lift may be 'significant' with millions of users but not worth the engineering cost.

**Scene 4**

> On-screen: Choosing a Test

Moving on to Choosing a Test. The table on screen covers Do two groups differ in mean?, Before versus after, same customers?, Do 3+ groups differ? and Are two categorical variables related?.

**Scene 5**

> On-screen: A/B Testing

Let's look at A or B Testing. Follow along with the example on screen. Here are the key steps. One: Define one primary metric. Two: Calculate the sample size needed for the smallest effect worth detecting. Three: Randomly assign users. Four: Run for the planned duration. Be careful: 05 — this inflates false positives. Decide sample size and duration in advance.

**Scene 6**

> On-screen: Common Pitfalls

Next: Common Pitfalls. Key points to remember. One: Multiple testing. Two: Simpson's paradox. Three: Novelty effect. Four: Non-random assignment. In the industry: Nigerian e-commerce, fintech and telco product teams run A or B tests on pricing, onboarding and messaging. Analysts who can design and interpret them correctly are trusted with big decisions.

**Scene 7**

> On-screen: Class Work & Practical · Analyse an A/B test

In class, you'll do a quick activity: Pick the test. Then it's your turn with the practical: Analyse an A or B test. You'll use a public A or B test dataset, check randomisation balance between groups and run the appropriate test; report effect size, CI and p-value. What you'll submit: notebook plus one-page recommendation memo.

**Scene 8**

> On-screen: Recap · Next: Lesson 5 — Mini-Project: EDA & Statistical Insight Report on a Nigerian Dataset.

Let's recap. Today we covered logic of hypothesis testing, p-values and errors, choosing a test, A or B testing and common pitfalls. Remember: report effect sizes and CIs, don't peek and significant isn't always important. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Mini-Project: EDA and Statistical Insight Report on a Nigerian Dataset. See you there!

### M2-L5 — Mini-Project: EDA & Statistical Insight Report on a Nigerian Dataset

*8 scenes · ~413 words · ~2:45 min*

**Scene 1**

> On-screen: Module 2 · Lesson 5 · Mini-Project: EDA & Statistical Insight Report on a Nigerian Dataset · Basic tier project — clean, explore, test and communicate

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 2, Lesson 5: Mini-Project: EDA and Statistical Insight Report on a Nigerian Dataset — basic tier project — clean, explore, test and communicate. By the end of this lesson, you'll be able to apply the full wrangling and EDA workflow to a real dataset, test hypotheses with appropriate statistical methods, communicate findings with clear visuals and recommendations and publish a professional, reproducible portfolio project. Let's get started.

**Scene 2**

> On-screen: Project Brief

Now let's talk about Project Brief. You'll produce an insight report that a real Nigerian organisation could use. Choose a dataset with local relevance, clean it, explore it, test at least three hypotheses and present recommendations. The table on screen covers Food prices across states, Education or WAEC results, Health facilities and Electricity or energy access.

**Scene 3**

> On-screen: Required Deliverables

Moving on to Required Deliverables. The table on screen covers 1. Question, 2. Cleaning, 3. EDA and 4. Statistics.

**Scene 4**

> On-screen: Report Structure

Let's look at Report Structure. Here are the key steps. One: Executive summary. Two: Question and data. Three: Method. Four: Findings. Pro tip: Write the executive summary last but put it first. Busy managers may read nothing else.

**Scene 5**

> On-screen: Quality Checklist

Next: Quality Checklist. Key points to remember. One: Data source cited with licence and date. Two: No personal or sensitive data exposed. Three: Notebook restarts and runs top to bottom. Four: Every chart has an insight title, labelled axes and units. In the industry: A well-presented local dataset project shows employers you can handle messy, real data and communicate with decision-makers — exactly what entry-level data roles demand.

**Scene 6**

> On-screen: Assessment Rubric

Now let's talk about Assessment Rubric. The table on screen covers Question and relevance, Data cleaning, EDA and visualisation and Statistical inference.

**Scene 7**

> On-screen: Class Work & Practical · Submit the Basic mini-project

In class, you'll do a quick activity: Pitch your question. Then it's your turn with the practical: Submit the Basic mini-project. You'll complete all 7 deliverables, publish the repo on GitHub with a polished README and key charts and export the report as a PDF or publish it on Kaggle. What you'll submit: gitHub repo, PDF or published report and a short video walkthrough.

**Scene 8**

> On-screen: Recap · Next: Module 3 — Data Mining Fundamentals: Pattern Discovery, Clustering & Association Rules.

Let's recap. Today we covered project brief, required deliverables, report structure, quality checklist and assessment rubric. Remember: executive summary first, cite your data and avoid causal claims. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 3, Data Mining Fundamentals: Pattern Discovery, Clustering and Association Rules. See you there!

## Module 3: (Standard Tier): Data Mining Fundamentals: Pattern Discovery, Clustering & Association Rules

### M3-L1 — Data Mining, CRISP-DM & Similarity

*8 scenes · ~418 words · ~2:47 min*

**Scene 1**

> On-screen: Module 3 · Lesson 1 · Data Mining, CRISP-DM & Similarity · The knowledge discovery process and how machines measure 'alike'

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 3, Lesson 1: Data Mining, CRISP-DM and Similarity — the knowledge discovery process and how machines measure 'alike'. By the end of this lesson, you'll be able to explain knowledge discovery and the main data mining tasks, apply the CRISP-DM process to a project, distinguish supervised and unsupervised learning and compute distance and similarity measures, and scale features correctly. Let's get started.

**Scene 2**

> On-screen: Knowledge Discovery in Data

Moving on to Knowledge Discovery in Data. Data mining is the discovery of useful, non-obvious patterns in large datasets — customer segments nobody defined, products bought together, transactions that don't fit. It's the 'knowledge discovery' heart of data science. The table on screen covers Clustering, Association rules, Anomaly detection and Classification.

**Scene 3**

> On-screen: CRISP-DM in Practice

Let's look at CRISP-DM in Practice. The table on screen covers Business understanding, Data understanding, Data preparation and Modelling. Pro tip: CRISP-DM is a cycle, not a straight line. Evaluation often sends you back to business understanding or data preparation — that's normal.

**Scene 4**

> On-screen: Supervised vs Unsupervised Learning

Next: Supervised versus Unsupervised Learning. The table on screen covers Has a target label?, Goal, Examples and Evaluation. Did you know: Unsupervised results often feed supervised models — for example, a customer's segment becomes a feature in a churn model.

**Scene 5**

> On-screen: Distance & Similarity

Now let's talk about Distance and Similarity. Follow along with the example on screen. The table on screen covers Euclidean, Manhattan, Cosine similarity and Jaccard.

**Scene 6**

> On-screen: Why Scaling Matters

Moving on to Why Scaling Matters. In the example above, a 2,000 nairaspend difference outweighs a 20-year age gap because of units. Distance-based methods need features on comparable scales. In the industry: Forgetting to scale is one of the most common reasons clustering results look meaningless. '

**Scene 7**

> On-screen: Class Work & Practical · CRISP-DM plan and distances

In class, you'll do a quick activity: Task matching. Then it's your turn with the practical: CRISP-DM plan and distances. You'll write a one-page CRISP-DM plan for segmenting customers of a Nigerian retailer, load a customer dataset and compute distances between 5 customers before and explain how scaling changed which customers look 'similar'. What you'll submit: CRISP-DM plan and notebook with distance comparisons.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — K-Means Clustering & Customer Segmentation.

Let's recap. Today we covered knowledge discovery and mining tasks, CRISP-DM in practice, supervised versus unsupervised, distance and similarity and why scaling matters. Remember: start with the business question, scale before distance methods and match the distance to the data type. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: K-Means Clustering and Customer Segmentation. See you there!

### M3-L2 — K-Means Clustering & Customer Segmentation

*8 scenes · ~406 words · ~2:42 min*

**Scene 1**

> On-screen: Module 3 · Lesson 2 · K-Means Clustering & Customer Segmentation · Discovering natural groups and turning them into business personas

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 3, Lesson 2: K-Means Clustering and Customer Segmentation — discovering natural groups and turning them into business personas. By the end of this lesson, you'll be able to explain how the k-means algorithm works, choose k with the elbow method and silhouette score, build an RFM customer segmentation and profile and name clusters for business use. Let's get started.

**Scene 2**

> On-screen: How K-Means Works

Let's look at How K-Means Works. K-means groups data into k clusters so that points in a cluster are close to its centre. It's simple, fast and the most widely used clustering method in business. Here are the key steps. One: Choose k. Two: Place k centroids. Three: Assign each point to the nearest centroid. Four: Move each centroid to the mean of its points. Be careful: K-means assumes roughly round, similarly sized clusters and is sensitive to outliers and scale. Always scale features and check for extreme values first.

**Scene 3**

> On-screen: Choosing k

Next: Choosing k. Follow along with the example on screen. The table on screen covers Elbow, Silhouette score and Business sense. Pro tip: Statistics suggest k; the business decides. Four actionable segments beat nine confusing ones.

**Scene 4**

> On-screen: RFM Segmentation

Now let's talk about RFM Segmentation. RFM describes customers by Recency (days since last purchase), Frequency (number of purchases) and Monetary value (total spend). It's a classic, powerful basis for segmentation.

**Scene 5**

> On-screen: Profiling & Naming Clusters

Moving on to Profiling and Naming Clusters. Follow along with the example on screen. The table on screen covers Champions, Loyal regulars, At risk and New or low value.

**Scene 6**

> On-screen: Visualising Clusters

Let's look at Visualising Clusters. Follow along with the example on screen. In the industry: Nigerian retailers, banks and fintechs use RFM-style segments to target SMS, email and app campaigns.

**Scene 7**

> On-screen: Class Work & Practical · RFM segmentation project

In class, you'll do a quick activity: Name the segments. Then it's your turn with the practical: RFM segmentation project. You'll use an online retail transactions dataset, clean the data and build RFM features, log-transform and scale them. What you'll submit: notebook, segment profile table and a one-page segment playbook.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Hierarchical Clustering, DBSCAN & Dimensionality Reduction.

Let's recap. Today we covered how k-means works, choosing k, RFM segmentation, profiling and naming clusters and visualising clusters. Remember: scale and log-transform first, let the business choose k and pair segments with actions. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Hierarchical Clustering, DBSCAN and Dimensionality Reduction. See you there!

### M3-L3 — Hierarchical Clustering, DBSCAN & Dimensionality Reduction

*8 scenes · ~503 words · ~3:21 min*

**Scene 1**

> On-screen: Module 3 · Lesson 3 · Hierarchical Clustering, DBSCAN & Dimensionality Reduction · Beyond k-means: flexible clustering, anomalies and PCA

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 3, Lesson 3: Hierarchical Clustering, DBSCAN and Dimensionality Reduction — beyond k-means: flexible clustering, anomalies and PCA. By the end of this lesson, you'll be able to build and read dendrograms from hierarchical clustering, use DBSCAN to find irregular clusters and noise, reduce dimensions with PCA and interpret components and detect anomalies with unsupervised methods. Let's get started.

**Scene 2**

> On-screen: Hierarchical Clustering

Next: Hierarchical Clustering. Hierarchical (agglomerative) clustering starts with each point as its own cluster and repeatedly merges the closest pair, building a tree called a dendrogram. You don't need to choose k in advance — you cut the tree where it makes sense. The table on screen covers Ward, Complete, Average and Single.

**Scene 3**

> On-screen: DBSCAN: Density-Based Clustering

Now let's talk about DBSCAN: Density-Based Clustering. DBSCAN groups points that are densely packed and labels isolated points as noise (−1). It finds clusters of any shape and doesn't need k — but needs two parameters: eps (neighbourhood radius) and min_samples. For example: A Lagos logistics company runs DBSCAN on delivery GPS points to find dense demand hotspots (for example around Computer Village, Yaba, Lekki Phase 1) for placing pickup lockers — while scattered one-off deliveries become noise.

**Scene 4**

> On-screen: Principal Component Analysis (PCA)

Moving on to Principal Component Analysis (PCA). PCA turns many correlated features into a few uncorrelated principal components that capture most of the variation. Use it to visualise high-dimensional data, reduce noise and speed up models. Be careful: Always scale before PCA, and remember components are harder to explain to stakeholders than original features. Use loadings to describe them ('PC1 ≈ overall spending level').

**Scene 5**

> On-screen: Unsupervised Anomaly Detection

Let's look at Unsupervised Anomaly Detection. Follow along with the example on screen. The table on screen covers Statistical rules, DBSCAN noise, Isolation Forest and Local Outlier Factor. In the industry: Nigerian banks and payment companies combine unsupervised anomaly scores with rules and supervised models to flag unusual transactions for review — fraud teams then label them, creating data for future supervised models.

**Scene 6**

> On-screen: Choosing a Clustering Method

Next: Choosing a Clustering Method. The table on screen covers Large dataset, round clusters, known rough k, Small–medium data, want a hierarchy, Irregular shapes, noise, geographic data and Soft membership probabilities. Pro tip: Try two methods and compare. If very different methods find similar groups, you can trust the structure more.

**Scene 7**

> On-screen: Class Work & Practical · Compare methods

In class, you'll do a quick activity: Read the dendrogram. Then it's your turn with the practical: Compare methods. You'll run k-means, hierarchical and DBSCAN on the same scaled dataset, compare cluster counts, sizes and silhouette scores and use PCA to visualise each result in 2D and interpret loadings. What you'll submit: comparison notebook with plots, metrics and a recommendation.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Association Rules & Market Basket Analysis.

Let's recap. Today we covered hierarchical clustering, DBSCAN, PCA, unsupervised anomaly detection and choosing a method. Remember: scale before PCA, use DBSCAN for locations and compare methods for robustness. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Association Rules and Market Basket Analysis. See you there!

### M3-L4 — Association Rules & Market Basket Analysis

*8 scenes · ~412 words · ~2:45 min*

**Scene 1**

> On-screen: Module 3 · Lesson 4 · Association Rules & Market Basket Analysis · Discovering what customers buy together

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 3, Lesson 4: Association Rules and Market Basket Analysis — discovering what customers buy together. By the end of this lesson, you'll be able to explain itemsets, support, confidence and lift, mine frequent itemsets with Apriori or FP-Growth, filter and interpret association rules and turn rules into cross-selling and layout recommendations. Let's get started.

**Scene 2**

> On-screen: What Association Rules Find

Now let's talk about What Association Rules Find. The table on screen covers Itemset, Antecedent to Consequent and Transaction.

**Scene 3**

> On-screen: Support, Confidence & Lift

Moving on to Support, Confidence and Lift. The table on screen covers Support, Confidence and Lift. For example: Of 10,000 baskets, 2,000 contain rice, 1,500 contain tomato paste and 900 contain both. 0 — rice buyers are 3× more likely than average to buy tomato paste.

**Scene 4**

> On-screen: Apriori & FP-Growth in Python

Let's look at Apriori and FP-Growth in Python. Apriori uses the idea that every subset of a frequent itemset must also be frequent, pruning the search. FP-Growth builds a compact tree and is usually much faster on large datasets.

**Scene 5**

> On-screen: Interpreting Rules Carefully

Next: Interpreting Rules Carefully. Key points to remember. One: Set a minimum support so rules aren't based on a handful. Two: Prefer high lift and reasonable confidence. Three: Watch for obvious rules. Four: Very popular items. Be careful: Mining with a very low support threshold on many products can explode into millions of rules. Start high and lower gradually.

**Scene 6**

> On-screen: From Rules to Revenue

Now let's talk about From Rules to Revenue. The table on screen covers Cross-selling, Bundles, Store layout and Promotions. In the industry: Supermarket chains and e-commerce platforms in Nigeria use basket analysis to design promotions and bundles. Test recommendations with A or B tests before rolling them out everywhere.

**Scene 7**

> On-screen: Class Work & Practical · Market basket analysis

In class, you'll do a quick activity: Calculate by hand. Then it's your turn with the practical: Market basket analysis. You'll use a groceries or online retail transactions dataset, build baskets and one-hot encode them and mine frequent itemsets with FP-Growth and generate rules. What you'll submit: notebook, rules table, visual and a recommendations memo.

**Scene 8**

> On-screen: Recap · Next: Module 4 — Feature Engineering & Supervised Regression Modeling.

Let's recap. Today we covered what association rules find, support, confidence and lift, apriori and FP-Growth, interpreting rules carefully and from rules to revenue. Remember: use lift to correct for popular items, start with high support and A or B test recommendations. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 4, Feature Engineering and Supervised Regression Modeling. See you there!

## Module 4: (Standard Tier): Feature Engineering & Supervised Regression Modeling

### M4-L1 — Feature Engineering & Preprocessing Pipelines

*8 scenes · ~430 words · ~2:52 min*

**Scene 1**

> On-screen: Module 4 · Lesson 1 · Feature Engineering & Preprocessing Pipelines · Turning raw columns into signals models can learn from

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 4, Lesson 1: Feature Engineering and Preprocessing Pipelines — turning raw columns into signals models can learn from. By the end of this lesson, you'll be able to explain why feature engineering often matters more than the algorithm, encode categorical variables and transform numeric ones, create date, text, aggregate and domain features and build leak-free preprocessing with scikit-learn Pipelines. Let's get started.

**Scene 2**

> On-screen: Why Features Matter

Moving on to Why Features Matter. A model only sees the columns you give it. Feature engineering — creating, transforming and selecting inputs — is often what separates a mediocre model from a great one. Good features encode domain knowledge. The table on screen covers Ratios, Date parts, Aggregates and Flags. For example: Raw columns: income, loan amount, monthly repayment. This single ratio often predicts default better than either raw column.

**Scene 3**

> On-screen: Encoding Categorical Variables

Let's look at Encoding Categorical Variables. Follow along with the example on screen. The table on screen covers One-hot encoding, Ordinal encoding, Target or mean encoding and Frequency encoding.

**Scene 4**

> On-screen: Numeric Transformations

Next: Numeric Transformations. The table on screen covers Scaling, Log or Box-Cox or Yeo-Johnson, Binning and Polynomial or interaction terms. Pro tip: Tree-based models (random forest, XGBoost) don't need scaling, but linear models, KNN and neural networks do.

**Scene 5**

> On-screen: Pipelines & ColumnTransformer

Now let's talk about Pipelines and ColumnTransformer. Follow along with the example on screen. Be careful: Data leakage: if you scale or impute using the whole dataset before splitting, information from the test set leaks into training and your scores are over-optimistic. Pipelines fit preprocessing on training data only.

**Scene 6**

> On-screen: Feature Selection

Moving on to Feature Selection. The table on screen covers Remove useless, Filter, Wrapper and Embedded. In the industry: In credit scoring, regulators and ethics teams may forbid some features (for example religion, ethnicity) and proxies for them.

**Scene 7**

> On-screen: Class Work & Practical · Build a preprocessing pipeline

In class, you'll do a quick activity: Feature brainstorm. Then it's your turn with the practical: Build a preprocessing pipeline. You'll pick a regression dataset with numeric and categorical columns, engineer at least 5 new features and justify each and build a ColumnTransformer plus Pipeline with imputation, scaling and encoding. What you'll submit: notebook with engineered features, pipeline code and a feature log.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Simple Linear Regression.

Let's recap. Today we covered why features matter, encoding categorical variables, numeric transformations, pipelines and ColumnTransformer and feature selection. Remember: encode domain knowledge as features, preprocess inside pipelines and check features are available at prediction time. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Simple Linear Regression. See you there!

### M4-L2 — Simple Linear Regression

*8 scenes · ~410 words · ~2:44 min*

**Scene 1**

> On-screen: Module 4 · Lesson 2 · Simple Linear Regression · Modelling a straight-line relationship and measuring fit

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 4, Lesson 2: Simple Linear Regression — modelling a straight-line relationship and measuring fit. By the end of this lesson, you'll be able to explain the linear regression equation and least squares, fit and interpret a simple regression, split data into training and test sets and evaluate regression with MAE, RMSE and R². Let's get started.

**Scene 2**

> On-screen: The Regression Idea

Let's look at The Regression Idea. The table on screen covers y, x, β₀ and β₁.

**Scene 3**

> On-screen: Least Squares

Next: Least Squares. Ordinary Least Squares (OLS) chooses the line that minimises the sum of squared residuals. Squaring makes all errors positive and penalises large errors more. For example: If the slope is 45,000, each extra square metre is associated with about 45,000 nairahigher annual rent — within the range of sizes in the data.

**Scene 4**

> On-screen: Train/Test Split

Now let's talk about Train or Test Split. A model must be judged on data it hasn't seen. The training set teaches the model; the test set estimates performance on new data. A model that fits training data perfectly but fails on new data is overfitting. Pro tip: For time-based data (sales, prices over time), split by date — train on the past, test on the future — never randomly.

**Scene 5**

> On-screen: Evaluating Regression

Moving on to Evaluating Regression. Follow along with the example on screen. The table on screen covers MAE, RMSE, MAPE and R².

**Scene 6**

> On-screen: Statistical View with statsmodels

Let's look at Statistical View with statsmodels. scikit-learn focuses on prediction; statsmodels gives statistical inference — p-values and confidence intervals for coefficients. ' In the industry: Property platforms, insurers and pricing teams still rely on regression because they can explain every coefficient to managers and regulators.

**Scene 7**

> On-screen: Class Work & Practical · First regression model

In class, you'll do a quick activity: Line by hand. Then it's your turn with the practical: First regression model. You'll pick a dataset with a numeric target, choose one strong feature from EDA and fit a simple linear regression and evaluate MAE, RMSE and R² on the test set and compare. What you'll submit: notebook with model, metrics, plots and interpretation.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Multiple Regression & Model Diagnostics.

Let's recap. Today we covered the regression idea, least squares, train or test split, evaluating regression and statistical view with statsmodels. Remember: always beat a baseline, split by time for time data and explain MAE in naira. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Multiple Regression and Model Diagnostics. See you there!

### M4-L3 — Multiple Regression & Model Diagnostics

*8 scenes · ~440 words · ~2:56 min*

**Scene 1**

> On-screen: Module 4 · Lesson 3 · Multiple Regression & Model Diagnostics · Many features, honest interpretation and checking assumptions

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 4, Lesson 3: Multiple Regression and Model Diagnostics — many features, honest interpretation and checking assumptions. By the end of this lesson, you'll be able to fit and interpret multiple linear regression, use categorical variables and interactions in regression, check assumptions with residual diagnostics and detect and handle multicollinearity. Let's get started.

**Scene 2**

> On-screen: Multiple Linear Regression

Next: Multiple Linear Regression. Real outcomes depend on many factors. For example: 12 for 'serviced' means serviced flats rent for roughly 12 to 13% more, holding size, bedrooms, age and area constant.

**Scene 3**

> On-screen: Categorical Variables & Interactions

Now let's talk about Categorical Variables and Interactions. Categorical features become dummy variables compared with a reference category. If 'Yaba' is the reference, the coefficient for 'Lekki' is the average difference between Lekki and Yaba, other things equal. Pro tip: An interaction lets the effect of one feature depend on another — for example an extra square metre may be worth more in Ikoyi than in Ikorodu.

**Scene 4**

> On-screen: Regression Assumptions

Moving on to Regression Assumptions. Follow along with the example on screen. The table on screen covers Linearity, Independence, Constant variance and Normal residuals.

**Scene 5**

> On-screen: Multicollinearity

Let's look at Multicollinearity. When features are highly correlated (for example size_sqm and number_of_rooms), coefficients become unstable and hard to interpret, even if predictions are fine. The Variance Inflation Factor (VIF) measures this. Pro tip: VIF above about 5 to 10 signals a problem. Drop one of the correlated features, combine them, or use regularisation (next lesson).

**Scene 6**

> On-screen: Influential Points & Honest Interpretation

Next: Influential Points and Honest Interpretation. Key points to remember. One: Check Cook's distance for points that strongly change the model. Two: Investigate them. Three: Coefficients describe associations in observational data, not guaranteed causes. Four: Don't extrapolate far beyond the data range. In the industry: Economists and policy analysts in Nigeria use multiple regression to study drivers of inflation, school performance and health outcomes. Careful diagnostics are what make those findings credible.

**Scene 7**

> On-screen: Class Work & Practical · Diagnose your model

In class, you'll do a quick activity: Interpret the table. Then it's your turn with the practical: Diagnose your model. You'll fit a multiple regression with numeric and categorical features, interpret coefficients with confidence intervals and produce residual versus fitted and Q-Q plots; compute VIFs and Cook's distance. What you'll submit: notebook with model summaries, diagnostics and an interpretation section.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Regularisation & Tree-Based Regression.

Let's recap. Today we covered multiple linear regression, categorical variables and interactions, regression assumptions, multicollinearity and influential points and honest interpretation. Remember: interpret 'holding others constant', plot residuals and check VIF. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Regularisation and Tree-Based Regression. See you there!

### M4-L4 — Regularisation & Tree-Based Regression

*8 scenes · ~442 words · ~2:57 min*

**Scene 1**

> On-screen: Module 4 · Lesson 4 · Regularisation & Tree-Based Regression · Ridge, Lasso, decision trees and random forests for numeric targets

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 4, Lesson 4: Regularisation and Tree-Based Regression — ridge, Lasso, decision trees and random forests for numeric targets. By the end of this lesson, you'll be able to explain the bias-variance trade-off and overfitting, apply Ridge, Lasso and Elastic Net regularisation, fit decision tree and random forest regressors and compare models fairly and choose the right one. Let's get started.

**Scene 2**

> On-screen: Bias, Variance & Overfitting

Now let's talk about Bias, Variance and Overfitting. A model that's too simple misses patterns (high bias, underfitting). A model that's too complex memorises noise (high variance, overfitting). Good models balance the two. The table on screen covers Underfitting, Overfitting and Good fit.

**Scene 3**

> On-screen: Ridge, Lasso & Elastic Net

Moving on to Ridge, Lasso and Elastic Net. Follow along with the example on screen. The table on screen covers Ridge, Lasso and Elastic Net. Be careful: Regularised linear models need scaled features — otherwise the penalty unfairly targets features with small units.

**Scene 4**

> On-screen: Decision Tree Regression

Let's look at Decision Tree Regression. ') and predicts the average target in each final leaf. Trees capture non-linear patterns and interactions automatically and are easy to visualise. Pro tip: Unlimited trees overfit badly. Control them with max_depth, min_samples_leaf and pruning.

**Scene 5**

> On-screen: Random Forest & Gradient Boosting Regressors

Next: Random Forest and Gradient Boosting Regressors. A random forest averages many trees trained on random samples of rows and features, cutting variance. Gradient boosting builds trees one after another, each correcting the last. You'll study both in depth in Module 5.

**Scene 6**

> On-screen: Comparing Models Fairly

Now let's talk about Comparing Models Fairly. Key points to remember. One: Same train or test split and preprocessing for all models. Two: Compare against a naive baseline. Three: Use cross-validation for stable comparisons. Four: Weigh accuracy against interpretability, speed and maintenance. In the industry: Teams often deploy a slightly less accurate but explainable model when decisions affect customers' money or access — such as loan limits or insurance premiums.

**Scene 7**

> On-screen: Class Work & Practical · Model shoot-out

In class, you'll do a quick activity: Overfit on purpose. Then it's your turn with the practical: Model shoot-out. You'll using your pipeline, train Linear, Ridge, Lasso, Decision Tree, Random Forest, record MAE, RMSE and R² on the same test set plus and inspect Lasso coefficients that become zero. What you'll submit: comparison table, charts and a model recommendation.

**Scene 8**

> On-screen: Recap · Next: Lesson 5 — Mini-Project: Predictive Pricing Model.

Let's recap. Today we covered bias, variance and overfitting, ridge, Lasso and Elastic Net, decision tree regression, random forest and gradient boosting and comparing models fairly. Remember: scale for regularised models, limit tree depth and balance accuracy with explainability. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Mini-Project: Predictive Pricing Model. See you there!

### M4-L5 — Mini-Project: Predictive Pricing Model

*8 scenes · ~387 words · ~2:35 min*

**Scene 1**

> On-screen: Module 4 · Lesson 5 · Mini-Project: Predictive Pricing Model · Standard tier project — an end-to-end regression model with business value

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 4, Lesson 5: Mini-Project: Predictive Pricing Model — standard tier project — an end-to-end regression model with business value. By the end of this lesson, you'll be able to build an end-to-end regression pipeline on a real dataset, engineer features and compare multiple models, explain model drivers and errors to stakeholders and package the project professionally. Let's get started.

**Scene 2**

> On-screen: Project Brief

Moving on to Project Brief. Build a model that predicts a price or value that matters to a Nigerian business — rent, house price, used car price, product demand or delivery cost — and explain how it can support decisions. The table on screen covers Nigerian property listings, Used car listings, Retail sales and Logistics. Be careful: txt, and remove any personal contact details.

**Scene 3**

> On-screen: Required Deliverables

Let's look at Required Deliverables. The table on screen covers 1. Problem framing, 2. Data prep and EDA, 3. Features and 4. Models.

**Scene 4**

> On-screen: Error Analysis

Next: Error Analysis. Follow along with the example on screen. Pro tip: Error analysis often reveals the next best feature — for example big errors on luxury properties may mean you need 'has_pool' or 'estate_name'.

**Scene 5**

> On-screen: Saving & Using the Model

Now let's talk about Saving and Using the Model. Follow along with the example on screen. In the industry: A pricing model with clear error analysis and a working predict function is a strong portfolio piece for data scientist roles at proptech, e-commerce and fintech companies.

**Scene 6**

> On-screen: Assessment Rubric

Moving on to Assessment Rubric. The table on screen covers Framing and data prep, Feature engineering, Modelling and comparison and Diagnostics and explanation.

**Scene 7**

> On-screen: Class Work & Practical · Submit the Standard mini-project

In class, you'll do a quick activity: Peer model review. Then it's your turn with the practical: Submit the Standard mini-project. You'll complete all 7 deliverables, write a 1-page summary for a business manager and publish the repo with README, requirements and saved model. What you'll submit: gitHub repo, business summary and walkthrough video.

**Scene 8**

> On-screen: Recap · Next: Module 5 — Supervised Classification & Ensemble Machine Learning Algorithms.

Let's recap. Today we covered project brief, required deliverables, error analysis, saving and using the model and assessment rubric. Remember: analyse your worst predictions, explain errors in naira and save the whole pipeline. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 5, Supervised Classification and Ensemble Machine Learning Algorithms. See you there!

## Module 5: (Advance Tier): Supervised Classification & Ensemble Machine Learning Algorithms

### M5-L1 — Classification & Logistic Regression

*8 scenes · ~474 words · ~3:10 min*

**Scene 1**

> On-screen: Module 5 · Lesson 1 · Classification & Logistic Regression · Predicting categories and probabilities

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 5, Lesson 1: Classification and Logistic Regression — predicting categories and probabilities. By the end of this lesson, you'll be able to frame business problems as classification tasks, explain how logistic regression produces probabilities, fit and interpret a logistic regression model and choose a decision threshold for business needs. Let's get started.

**Scene 2**

> On-screen: What Is Classification?

Let's look at What Is Classification. Classification predicts a category: will this customer churn (yes or no)? Is this transaction fraud? Which of five loan risk grades fits this applicant? It's the most common machine learning task in business. The table on screen covers Binary, Multi-class and Multi-label. Did you know: Most classifiers output a probability, not just a label. That probability is often more useful — you can rank customers by churn risk and target the top 10%.

**Scene 3**

> On-screen: How Logistic Regression Works

Next: How Logistic Regression Works. Logistic regression computes a linear score (β₀ plus β₁x₁ plus …) and passes it through the sigmoid function, squeezing it into a probability between 0 and 1. It's trained by maximising the likelihood of the observed labels. Pro tip: Despite its name, logistic regression is a classification algorithm. It remains a strong, explainable baseline — and is still widely used in credit scoring.

**Scene 4**

> On-screen: Fitting & Predicting

Now let's talk about Fitting and Predicting. Follow along with the example on screen.

**Scene 5**

> On-screen: Interpreting Coefficients

Moving on to Interpreting Coefficients. Logistic regression coefficients are in log-odds. 8, holding other features constant. For example: Many lenders convert logistic regression coefficients into points-based scorecards ('+25 points for 3+ years at current employer'), making decisions transparent to staff, customers and regulators.

**Scene 6**

> On-screen: Choosing a Threshold

Let's look at Choosing a Threshold. 5 is just a default. The right threshold depends on the cost of each type of error, which is a business decision. You'll learn to pick it with precision-recall analysis in Module 6. The table on screen covers Fraud screening, Loan approval, Marketing offer and Medical referral. In the industry: Nigerian digital lenders score applicants in seconds using models like these, combined with policy rules and CBN and FCCPC consumer-protection requirements.

**Scene 7**

> On-screen: Class Work & Practical · Churn with logistic regression

In class, you'll do a quick activity: Frame the problem. Then it's your turn with the practical: Churn with logistic regression. You'll use a telco or bank churn dataset, build a pipeline and fit logistic regression with a stratified split and report accuracy and the churn probability distribution. What you'll submit: notebook with model, odds ratio table and threshold comparison.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Decision Trees, KNN & Naive Bayes.

Let's recap. Today we covered what classification is, how logistic regression works, fitting and predicting, interpreting coefficients and choosing a threshold. Remember: stratify your split, use probabilities to rank and thresholds are business decisions. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Decision Trees, KNN and Naive Bayes. See you there!

### M5-L2 — Decision Trees, KNN & Naive Bayes

*8 scenes · ~448 words · ~2:59 min*

**Scene 1**

> On-screen: Module 5 · Lesson 2 · Decision Trees, KNN & Naive Bayes · Three classic classifiers and when to use each

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 5, Lesson 2: Decision Trees, KNN and Naive Bayes — three classic classifiers and when to use each. By the end of this lesson, you'll be able to explain how classification trees split data using impurity, apply k-nearest neighbours with proper scaling, use Naive Bayes for fast, high-dimensional problems and compare classifiers on the same data. Let's get started.

**Scene 2**

> On-screen: Classification Trees

Next: Classification Trees. A classification tree asks a sequence of yes or no questions and assigns the majority class in each leaf. It's intuitive enough to draw on a whiteboard for a branch manager. The table on screen covers Gini impurity, Entropy or information gain, Split and Leaf.

**Scene 3**

> On-screen: Strengths & Weaknesses of Trees

Now let's talk about Strengths and Weaknesses of Trees. The table on screen covers Easy to explain and visualise, Handle non-linearity and interactions, No scaling needed and Mixed feature types. Pro tip: A shallow tree is a great communication tool even when you deploy a more accurate ensemble — it shows the main rules in the data.

**Scene 4**

> On-screen: K-Nearest Neighbours (KNN)

Moving on to K-Nearest Neighbours (KNN). KNN classifies a new point by looking at the k most similar training points and taking a vote. There's no real 'training' — it stores the data and compares at prediction time. Be careful: KNN is slow on large datasets, needs scaled features and struggles with many dimensions (the 'curse of dimensionality').

**Scene 5**

> On-screen: Naive Bayes

Let's look at Naive Bayes. Naive Bayes applies Bayes' theorem with the 'naive' assumption that features are independent given the class. Despite this simplification, it works surprisingly well — especially for text. The table on screen covers GaussianNB, MultinomialNB and BernoulliNB. For example: A telco can train MultinomialNB on labelled SMS messages to flag scam texts ('You have won 5,000,000, nairasend your BVN…') in milliseconds.

**Scene 6**

> On-screen: Comparing Classifiers

Next: Comparing Classifiers. Follow along with the example on screen. In the industry: In practice, teams try several simple models first.

**Scene 7**

> On-screen: Class Work & Practical · Classifier comparison

In class, you'll do a quick activity: Build a tree by hand. Then it's your turn with the practical: Classifier comparison. You'll using your churn data, train a shallow tree, KNN, compare with logistic regression using 5-fold cross-validated ROC AUC and visualise the tree and explain its top rules. What you'll submit: notebook with comparison table, tree visual and recommendation.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Ensemble Methods: Random Forests & Gradient Boosting.

Let's recap. Today we covered classification trees, strengths and weaknesses of trees, K-nearest neighbours, naive Bayes and comparing classifiers. Remember: shallow trees explain well, scale for KNN and naive Bayes for text. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Ensemble Methods: Random Forests and Gradient Boosting. See you there!

### M5-L3 — Ensemble Methods: Random Forests & Gradient Boosting

*8 scenes · ~431 words · ~2:52 min*

**Scene 1**

> On-screen: Module 5 · Lesson 3 · Ensemble Methods: Random Forests & Gradient Boosting · Combining many models for state-of-the-art tabular performance

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 5, Lesson 3: Ensemble Methods: Random Forests and Gradient Boosting — combining many models for state-of-the-art tabular performance. By the end of this lesson, you'll be able to explain bagging, boosting and stacking, train and tune random forest classifiers, use gradient boosting libraries (XGBoost, LightGBM, CatBoost) and interpret feature importance carefully. Let's get started.

**Scene 2**

> On-screen: The Wisdom of Crowds

Now let's talk about The Wisdom of Crowds. Ensembles combine many models so their errors cancel out. On tabular business data — customers, loans, transactions — gradient-boosted tree ensembles are usually the most accurate approach, often beating deep learning. The table on screen covers Bagging, Boosting and Stacking.

**Scene 3**

> On-screen: Random Forests

Moving on to Random Forests. Follow along with the example on screen. The table on screen covers n_estimators, max_features, min_samples_leaf or max_depth and class_weight. Pro tip: Random forests are a superb 'first strong model' — robust, hard to badly overfit, and need little tuning.

**Scene 4**

> On-screen: Gradient Boosting

Let's look at Gradient Boosting. Gradient boosting adds small trees one at a time, each fitted to the errors (gradients) of the current ensemble. A learning rate controls how much each tree contributes. The table on screen covers XGBoost, LightGBM, CatBoost and sklearn HistGradientBoosting.

**Scene 5**

> On-screen: Feature Importance — With Care

Next: Feature Importance — With Care. Follow along with the example on screen. Be careful: Built-in 'impurity' importance is biased towards high-cardinality features. Permutation importance on test data is more trustworthy. Importance shows what the model uses — not what causes the outcome.

**Scene 6**

> On-screen: Stacking & When to Stop

Now let's talk about Stacking and When to Stop. Stacking can squeeze out extra accuracy, but adds complexity. Ask whether the gain is worth harder maintenance, slower predictions and weaker explainability. In the industry: XGBoost and LightGBM power many fraud, credit and churn models in African fintechs and banks. Knowing how to tune and explain them is a core data scientist skill.

**Scene 7**

> On-screen: Class Work & Practical · Ensemble challenge

In class, you'll do a quick activity: Bagging versus boosting. Then it's your turn with the practical: Ensemble challenge. You'll train random forest, XGBoost, compare with logistic regression using cross-validated ROC AUC and compute permutation importance for the best model. What you'll submit: comparison table, importance chart and recommendation.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Imbalanced Data, Fraud & Churn Modelling.

Let's recap. Today we covered bagging, boosting and stacking, random forests, gradient boosting libraries, feature importance with care and stacking and when to stop. Remember: random forest as first strong model, lower learning rate, more trees and prefer permutation importance. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Imbalanced Data, Fraud and Churn Modelling. See you there!

### M5-L4 — Imbalanced Data, Fraud & Churn Modelling

*8 scenes · ~463 words · ~3:05 min*

**Scene 1**

> On-screen: Module 5 · Lesson 4 · Imbalanced Data, Fraud & Churn Modelling · Building useful models when the important class is rare

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 5, Lesson 4: Imbalanced Data, Fraud and Churn Modelling — building useful models when the important class is rare. By the end of this lesson, you'll be able to recognise why accuracy fails on imbalanced data, apply class weighting, resampling and SMOTE correctly, build cost-sensitive models and thresholds and design end-to-end fraud and churn modelling workflows. Let's get started.

**Scene 2**

> On-screen: The Imbalance Problem

Moving on to The Imbalance Problem. 7% accurate — and completely useless. Many high-value problems (fraud, default, churn, equipment failure) are imbalanced. The table on screen covers Card or transfer fraud, Loan default, Monthly churn and Insurance claims fraud. Be careful: Never use accuracy alone on imbalanced data. Use precision, recall, F1, PR AUC and cost-based metrics (Module 6).

**Scene 3**

> On-screen: Techniques for Imbalance

Let's look at Techniques for Imbalance. Follow along with the example on screen. The table on screen covers Class weights, Random undersampling, Random oversampling and SMOTE.

**Scene 4**

> On-screen: Cost-Sensitive Decisions

Next: Cost-Sensitive Decisions. Follow along with the example on screen. For example: A missed fraud costs on average 180,000. nairaReviewing a flagged transaction costs 1,500 nairain analyst time and some customer friction. 5.

**Scene 5**

> On-screen: Fraud Modelling Workflow

Now let's talk about Fraud Modelling Workflow. Here are the key steps. One: Engineer behavioural features. Two: Split by time. Three: Train a boosted model with class weights; tune the threshold by cost. Four: Combine with business rules and analyst review queues. Did you know: Fraud labels arrive late — chargebacks and complaints can take weeks. Teams account for this 'label delay' when building training data.

**Scene 6**

> On-screen: Churn Modelling Workflow

Moving on to Churn Modelling Workflow. Key points to remember. One: Define churn precisely. Two: Build features from a observation window and label from a later outcome. Three: Rank customers by churn probability; target the top deciles. Four: Better still, combine churn risk with customer value. In the industry: Telcos, banks and fintechs in Nigeria run churn and fraud models continuously. The best data scientists connect model output to concrete actions and measure the money saved.

**Scene 7**

> On-screen: Class Work & Practical · Fraud detection model

In class, you'll do a quick activity: The 99% accurate model. Then it's your turn with the practical: Fraud detection model. You'll use a public credit card or mobile money fraud dataset, compare class weights, undersampling and SMOTE with a boosted model and evaluate with precision, recall and PR AUC. What you'll submit: notebook with comparison, cost analysis and workflow write-up.

**Scene 8**

> On-screen: Recap · Next: Module 6 — Model Evaluation, Cross-Validation & Hyperparameter Optimization.

Let's recap. Today we covered the imbalance problem, techniques for imbalance, cost-sensitive decisions, fraud modelling workflow and churn modelling workflow. Remember: never trust accuracy alone, resample only training data and choose thresholds by cost. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 6, Model Evaluation, Cross-Validation and Hyperparameter Optimization. See you there!

## Module 6: (Advance Tier): Model Evaluation, Cross-Validation & Hyperparameter Optimization

### M6-L1 — Classification & Regression Metrics

*8 scenes · ~435 words · ~2:54 min*

**Scene 1**

> On-screen: Module 6 · Lesson 1 · Classification & Regression Metrics · Measuring what actually matters

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 6, Lesson 1: Classification and Regression Metrics — measuring what actually matters. By the end of this lesson, you'll be able to read a confusion matrix and compute precision, recall and F1, use ROC AUC and PR AUC appropriately, assess probability calibration and choose metrics that match business goals. Let's get started.

**Scene 2**

> On-screen: The Confusion Matrix

Let's look at The Confusion Matrix. A model is only as good as the metric used to judge it. Choose the wrong metric and you'll optimise the wrong thing — confidently. The table on screen covers Actual positive and Actual negative.

**Scene 3**

> On-screen: Precision, Recall & F1

Next: Precision, Recall and F1. The table on screen covers Accuracy, Precision, Recall and Specificity. For example: If analysts can review only 200 alerts a day, precision matters — each false alarm wastes scarce time. If the regulator demands that most fraud is caught, recall matters. The business context decides the trade-off.

**Scene 4**

> On-screen: ROC AUC & PR AUC

Now let's talk about ROC AUC and PR AUC. The ROC curve plots recall (true positive rate) against false positive rate at every threshold. 0 is perfect. It measures how well the model ranks positives above negatives. Pro tip: On highly imbalanced problems (fraud), PR AUC is more informative than ROC AUC, which can look excellent even when precision is poor.

**Scene 5**

> On-screen: Calibration & Business Metrics

Moving on to Calibration and Business Metrics. A model is calibrated if, among customers given a 20% churn probability, about 20% actually churn. Calibration matters whenever probabilities feed into pricing, provisioning or expected-value calculations. The table on screen covers Lift or gains in top decile, Expected profit or cost, Alerts per day and Approval rate and default rate.

**Scene 6**

> On-screen: Regression Metrics Revisited

Let's look at Regression Metrics Revisited. The table on screen covers MAE, RMSE, MAPE or sMAPE and R². In the industry: ' That's what gets models adopted.

**Scene 7**

> On-screen: Class Work & Practical · Full evaluation report

In class, you'll do a quick activity: Metric match-up. Then it's your turn with the practical: Full evaluation report. You'll take your best classifier from Module 5, produce a confusion matrix, classification report, ROC and PR curves and plot a calibration curve; calibrate if needed. What you'll submit: evaluation notebook and a one-page metric summary for managers.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Cross-Validation & Data Leakage.

Let's recap. Today we covered the confusion matrix, precision, recall and F1, ROC AUC and PR AUC, calibration and business metrics and regression metrics revisited. Remember: pick metrics from error costs, use PR AUC for rare events and translate metrics into naira. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Cross-Validation and Data Leakage. See you there!

### M6-L2 — Cross-Validation & Data Leakage

*8 scenes · ~412 words · ~2:45 min*

**Scene 1**

> On-screen: Module 6 · Lesson 2 · Cross-Validation & Data Leakage · Getting honest estimates of real-world performance

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 6, Lesson 2: Cross-Validation and Data Leakage — getting honest estimates of real-world performance. By the end of this lesson, you'll be able to use k-fold, stratified and group cross-validation, apply time-series cross-validation for temporal data, recognise and prevent common forms of leakage and use train or validation or test splits correctly. Let's get started.

**Scene 2**

> On-screen: Why One Split Isn't Enough

Next: Why One Split Isn't Enough. A single train or test split can be lucky or unlucky. Cross-validation (CV) trains and tests the model several times on different splits, giving a more reliable estimate and a sense of variability. Pro tip: Compare train and validation scores: a large gap signals overfitting.

**Scene 3**

> On-screen: Choosing the Right CV Scheme

Now let's talk about Choosing the Right CV Scheme. The table on screen covers KFold, StratifiedKFold, GroupKFold and TimeSeriesSplit. Be careful: If one customer has 12 monthly rows and some go to training and some to validation, the model 'recognises' the customer and scores look too good. Use GroupKFold.

**Scene 4**

> On-screen: Train, Validation & Test

Moving on to Train, Validation and Test. If you keep checking the test set and adjusting, you're effectively training on it. Lock it away until your choices are final. The table on screen covers Training, Validation and Test.

**Scene 5**

> On-screen: Data Leakage

Let's look at Data Leakage. The table on screen covers Target leakage, Future information, Preprocessing leakage and Duplicate or group leakage. Be careful: 99 on a hard problem), assume leakage until proven otherwise. Check feature importance for suspicious features.

**Scene 6**

> On-screen: Time-Series Validation

Next: Time-Series Validation. Follow along with the example on screen. In the industry: Many models that looked great in notebooks fail in production because of leakage. '

**Scene 7**

> On-screen: Class Work & Practical · Honest validation

In class, you'll do a quick activity: Leak hunt. Then it's your turn with the practical: Honest validation. You'll re-evaluate your Module 5 model with stratified 5-fold CV and report mean, if your data has repeated customers or time order, use GroupKFold and deliberately introduce a leakage feature, show the inflated score, then remove it. What you'll submit: notebook comparing validation schemes with a leakage demonstration.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Hyperparameter Optimisation.

Let's recap. Today we covered why one split isn't enough, choosing the right CV scheme, train, validation and test, data leakage and time-series validation. Remember: lock away the test set, group or time splits when needed and too good to be true equals leakage. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Hyperparameter Optimisation. See you there!

### M6-L3 — Hyperparameter Optimisation

*7 scenes · ~357 words · ~2:23 min*

**Scene 1**

> On-screen: Module 6 · Lesson 3 · Hyperparameter Optimisation · Tuning models efficiently without overfitting the validation set

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 6, Lesson 3: Hyperparameter Optimisation — tuning models efficiently without overfitting the validation set. By the end of this lesson, you'll be able to distinguish parameters from hyperparameters, use grid search and random search with cross-validation, apply Bayesian optimisation with Optuna and use early stopping and nested CV appropriately. Let's get started.

**Scene 2**

> On-screen: Parameters vs Hyperparameters

Now let's talk about Parameters versus Hyperparameters. Parameters are learned from data (regression coefficients, tree splits). Hyperparameters are set before training (tree depth, learning rate, regularisation strength). Tuning them well can noticeably improve performance. The table on screen covers Logistic or Ridge or Lasso, Decision tree, Random forest and XGBoost or LightGBM.

**Scene 3**

> On-screen: Grid Search & Random Search

Moving on to Grid Search and Random Search. Follow along with the example on screen. Pro tip: Random search usually finds good settings much faster than grid search when there are many hyperparameters, because only a few really matter.

**Scene 4**

> On-screen: Bayesian Optimisation with Optuna

Let's look at Bayesian Optimisation with Optuna. Optuna learns from earlier trials which regions look promising, focusing effort there. It also supports pruning unpromising trials early.

**Scene 5**

> On-screen: Early Stopping & Nested CV

Next: Early Stopping and Nested CV. Key points to remember. One: Early stopping. Two: Nested CV. Three: Overfitting the validation set. Be careful: Tuning gains are usually smaller than gains from better features and data. Don't spend a week tuning before fixing data quality.

**Scene 6**

> On-screen: Class Work & Practical · Tune and track

In class, you'll do a quick activity: Search space design. Then it's your turn with the practical: Tune and track. You'll tune your best Module 5 model with RandomizedSearchCV, then with Optuna, log each experiment's parameters and scores in MLflow and compare tuned versus default performance with CV mean ± std. What you'll submit: tuning notebook, experiment log and conclusions.

**Scene 7**

> On-screen: Recap · Next: Lesson 4 — Model Interpretability, Fairness & Responsible AI.

Let's recap. Today we covered parameters versus hyperparameters, grid and random search, bayesian optimisation with Optuna, early stopping and nested CV and practical tuning strategy. Remember: features before tuning, random search over grid and track every experiment. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Model Interpretability, Fairness and Responsible AI. See you there!

### M6-L4 — Model Interpretability, Fairness & Responsible AI

*8 scenes · ~479 words · ~3:12 min*

**Scene 1**

> On-screen: Module 6 · Lesson 4 · Model Interpretability, Fairness & Responsible AI · Explaining predictions and making sure models treat people fairly

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 6, Lesson 4: Model Interpretability, Fairness and Responsible AI — explaining predictions and making sure models treat people fairly. By the end of this lesson, you'll be able to explain models globally and locally with SHAP and partial dependence, measure fairness across groups, recognise sources of bias in data and models and document models responsibly in line with Nigerian data protection law. Let's get started.

**Scene 2**

> On-screen: Why Interpretability Matters

Now let's talk about Why Interpretability Matters. When a model declines a loan or flags a transaction, people deserve to know why — and businesses need to trust and debug their models. Interpretability turns a black box into something stakeholders can question. The table on screen covers Global, Local and Model-intrinsic.

**Scene 3**

> On-screen: SHAP Values

Moving on to SHAP Values. SHAP (SHapley Additive exPlanations) uses game theory to split a prediction into contributions from each feature. Contributions add up from the average prediction to the individual prediction. For example: 'This applicant's predicted default risk is 31% versus an average of 8%. '

**Scene 4**

> On-screen: Partial Dependence

Let's look at Partial Dependence. Follow along with the example on screen. Pro tip: Partial dependence shows how the predicted outcome changes as one feature changes, on average. Look for surprising shapes — they often reveal data problems or leakage.

**Scene 5**

> On-screen: Fairness & Bias

Next: Fairness and Bias. Follow along with the example on screen. The table on screen covers Historical bias, Representation bias, Measurement bias and Proxy features. Be careful: Removing a sensitive column doesn't remove bias if other features act as proxies. Measure outcomes by group and investigate differences.

**Scene 6**

> On-screen: Responsible AI & Documentation

Now let's talk about Responsible AI and Documentation. Key points to remember. One: Lawful basis and purpose for personal data under the Nigeria Data Protection. Two: Data minimisation. Three: Fairness checks across relevant groups. Four: Human review for high-impact decisions and a route for customers to contest. In the industry: Regulators worldwide, and increasingly in Nigeria, expect automated decisions to be explainable and fair. Data scientists who can document and defend models are trusted with the highest-impact work.

**Scene 7**

> On-screen: Class Work & Practical · Explain and audit your model

In class, you'll do a quick activity: Explain this decision. Then it's your turn with the practical: Explain and audit your model. You'll produce SHAP beeswarm and waterfall plots for your best model, create partial dependence plots for the top 3 features and run a fairness check across at least one group attribute with Fairlearn. What you'll submit: interpretability notebook, fairness table and model card.

**Scene 8**

> On-screen: Recap · Next: Module 7 — Text/Time-Series Mining & Predictive Pipeline Deployment Capstone.

Let's recap. Today we covered why interpretability matters, SHAP values, partial dependence, fairness and bias and responsible AI and documentation. Remember: explain globally and locally, watch for proxy features and write a model card. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 7, Text or Time-Series Mining and Predictive Pipeline Deployment Capstone. See you there!

## Module 7: (Advance Tier): Text/Time-Series Mining & Predictive Pipeline Deployment Capstone

### M7-L1 — Text Mining & NLP Fundamentals

*8 scenes · ~471 words · ~3:08 min*

**Scene 1**

> On-screen: Module 7 · Lesson 1 · Text Mining & NLP Fundamentals · Turning reviews, complaints and messages into insight

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 7, Lesson 1: Text Mining and NLP Fundamentals — turning reviews, complaints and messages into insight. By the end of this lesson, you'll be able to preprocess text for analysis, represent text with bag-of-words, TF-IDF and embeddings, build text classifiers and sentiment models and discover topics in large text collections. Let's get started.

**Scene 2**

> On-screen: Why Text Mining?

Moving on to Why Text Mining. Most business data is unstructured text — customer complaints, app reviews, call-centre notes, social media posts, survey comments. Text mining turns it into structured signals you can count, classify and act on. The table on screen covers Classification, Sentiment analysis, Topic modelling and Named entity recognition. Did you know: Nigerian text often mixes English, Pidgin, Yoruba, Hausa and Igbo ('Abeg una app no dey work since morning'). Models trained only on standard English can miss this, so test on real local data.

**Scene 3**

> On-screen: Text Preprocessing

Let's look at Text Preprocessing. Follow along with the example on screen. The table on screen covers Lower-casing, removing noise, Tokenisation, Stop-word removal and Stemming or lemmatisation.

**Scene 4**

> On-screen: Representing Text

Next: Representing Text. Follow along with the example on screen. The table on screen covers Bag of words, TF-IDF, N-grams and Word or sentence embeddings.

**Scene 5**

> On-screen: Sentiment & Topic Modelling

Now let's talk about Sentiment and Topic Modelling. Sentiment can come from a lexicon tool (VADER), a classifier you train on labelled reviews, or a pre-trained transformer. Topic models (NMF, LDA, BERTopic) group documents into themes without labels — great for exploring survey comments. Pro tip: Always read samples from each topic or predicted class. Numbers alone can hide nonsense topics.

**Scene 6**

> On-screen: Using Pre-trained Language Models

Moving on to Using Pre-trained Language Models. Key points to remember. One: Hugging Face Transformers gives access to thousands of pre-trained models for sentiment. Two: Multilingual and African-language models. Three: Sentence embeddings power semantic search and clustering of tickets. Four: LLMs can label data, summarise feedback and extract fields. In the industry: Banks, telcos and e-commerce companies in Nigeria analyse millions of support messages to spot outages, scams and product issues early. Text mining skills are in growing demand.

**Scene 7**

> On-screen: Class Work & Practical · Complaint classifier and topics

In class, you'll do a quick activity: Label and learn. Then it's your turn with the practical: Complaint classifier and topics. You'll use a public complaints or reviews dataset, clean and mask personal data and build a TF-IDF plus logistic regression classifier; report per-class precision and recall. What you'll submit: notebook with classifier, evaluation, topics and error analysis.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Time-Series Analysis & Forecasting.

Let's recap. Today we covered why text mining, text preprocessing, representing text, sentiment and topic modelling and pre-trained language models. Remember: mask personal data, TF-IDF is a strong baseline and read examples, not just scores. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Time-Series Analysis and Forecasting. See you there!

### M7-L2 — Time-Series Analysis & Forecasting

*8 scenes · ~399 words · ~2:40 min*

**Scene 1**

> On-screen: Module 7 · Lesson 2 · Time-Series Analysis & Forecasting · Predicting demand, sales and prices over time

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 7, Lesson 2: Time-Series Analysis and Forecasting — predicting demand, sales and prices over time. By the end of this lesson, you'll be able to decompose time series into trend, seasonality and noise, build baseline, statistical and ML forecasting models, validate forecasts with time-based backtesting and communicate forecasts with uncertainty. Let's get started.

**Scene 2**

> On-screen: Time Series Basics

Let's look at Time Series Basics. Forecasting answers questions every business asks: how much stock to order, how many staff to roster, what cash flow to expect. A time series is data recorded in time order — daily sales, monthly inflation, hourly electricity load. The table on screen covers Trend, Seasonality, Cycles and Noise.

**Scene 3**

> On-screen: Exploring & Decomposing

Next: Exploring and Decomposing. Follow along with the example on screen. Pro tip: ). Gaps silently break many forecasting methods.

**Scene 4**

> On-screen: Baselines & Statistical Models

Now let's talk about Baselines and Statistical Models. Follow along with the example on screen. The table on screen covers Naive, Seasonal naive, Moving average and Exponential smoothing. Be careful: Always compare against the seasonal naive baseline. Surprisingly often, complex models fail to beat it.

**Scene 5**

> On-screen: Machine Learning for Forecasting

Moving on to Machine Learning for Forecasting. Gradient-boosted trees with lag, rolling and calendar features are often top performers, especially when forecasting many products or stores at once. Add holidays and promotions as features.

**Scene 6**

> On-screen: Backtesting & Uncertainty

Let's look at Backtesting and Uncertainty. Key points to remember. One: Backtest with rolling origins. Two: Measure MAE, RMSE, MAPE or sMAPE or WAPE per horizon. Three: Provide prediction intervals. Four: Monitor forecasts against actuals and retrain regularly. In the industry: FMCG distributors, pharmacies, airlines and power distribution companies in Nigeria rely on forecasts.

**Scene 7**

> On-screen: Class Work & Practical · Sales forecasting project

In class, you'll do a quick activity: Spot the patterns. Then it's your turn with the practical: Sales forecasting project. You'll use a retail sales dataset, explore and decompose the series and build seasonal naive, Holt-Winters and a gradient boosting model with lag features. What you'll submit: forecasting notebook with backtest table, forecast chart and manager summary.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Deploying Predictive Pipelines & MLOps.

Let's recap. Today we covered time series basics, exploring and decomposing, baselines and statistical models, machine learning for forecasting and backtesting and uncertainty. Remember: beat the seasonal naive, shift before rolling and forecast ranges, not points. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Deploying Predictive Pipelines and MLOps. See you there!

### M7-L3 — Deploying Predictive Pipelines & MLOps

*8 scenes · ~464 words · ~3:06 min*

**Scene 1**

> On-screen: Module 7 · Lesson 3 · Deploying Predictive Pipelines & MLOps · From notebook to a model people can actually use

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 7, Lesson 3: Deploying Predictive Pipelines and MLOps — from notebook to a model people can actually use. By the end of this lesson, you'll be able to refactor notebooks into reproducible training pipelines, serve models through a FastAPI endpoint and a Streamlit app, containerise and deploy a model service and monitor models for data drift and performance decay. Let's get started.

**Scene 2**

> On-screen: From Notebook to Pipeline

Next: From Notebook to Pipeline. A model in a notebook helps nobody. Deployment puts predictions where decisions happen — a loan app, a CRM, a dashboard. MLOps keeps those models reliable over time. Pro tip: train). If it only works by clicking through a notebook, it isn't reproducible.

**Scene 3**

> On-screen: Serving with FastAPI

Now let's talk about Serving with FastAPI. A REST API lets any system — a mobile app, CRM or batch job — request predictions. Pydantic validates inputs so bad data is rejected clearly.

**Scene 4**

> On-screen: Apps, Containers & Hosting

Moving on to Apps, Containers and Hosting. Follow along with the example on screen. The table on screen covers Streamlit Community Cloud or Hugging Face Spaces, Docker plus Render or Railway or Fly.io, AWS SageMaker or GCP Vertex AI or Azure ML and Batch scoring.

**Scene 5**

> On-screen: Monitoring & Retraining

Let's look at Monitoring and Retraining. Tools like Evidently, MLflow and cloud ML platforms help track drift and versions. Set a retraining policy — scheduled (for example monthly) or triggered by drift or performance drops. The table on screen covers Data drift, Prediction drift, Performance and Data quality. Be careful: Naira devaluation and inflation can shift money-based features quickly. A model trained on 2024 prices may misjudge 2026 customers — monitor and retrain.

**Scene 6**

> On-screen: MLOps Practices

Next: MLOps Practices. Key points to remember. One: Version code. Two: Automated tests for data checks and prediction function. Three: CI pipeline that trains or tests on changes. Four: Model cards and approval before production. In the industry: Data scientists who can deploy and monitor their own models are far more valuable than those who stop at notebooks.

**Scene 7**

> On-screen: Class Work & Practical · Deploy your model

In class, you'll do a quick activity: Deployment design. Then it's your turn with the practical: Deploy your model. You'll refactor your best model into src or scripts that train and save, build a FastAPI endpoint with input validation and test it and build a Streamlit app and deploy it free. What you'll submit: repo with scripts, API, Dockerfile, live app link and drift report.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Capstone: End-to-End Predictive Analytics Solution.

Let's recap. Today we covered from notebook to pipeline, serving with FastAPI, apps, containers and hosting, monitoring and retraining and MLOps practices. Remember: train from scripts, validate API inputs and monitor drift after launch. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Capstone: End-to-End Predictive Analytics Solution. See you there!

### M7-L4 — Capstone: End-to-End Predictive Analytics Solution

*8 scenes · ~411 words · ~2:44 min*

**Scene 1**

> On-screen: Module 7 · Lesson 4 · Capstone: End-to-End Predictive Analytics Solution · Advance tier capstone — from business problem to deployed, explained model

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 7, Lesson 4: Capstone: End-to-End Predictive Analytics Solution — advance tier capstone — from business problem to deployed, explained model. By the end of this lesson, you'll be able to deliver a complete data science project for a realistic business problem, combine wrangling, EDA, mining, modelling, evaluation and deployment, explain, audit and document the model responsibly and present results persuasively to technical and business audiences. Let's get started.

**Scene 2**

> On-screen: Capstone Brief

Now let's talk about Capstone Brief. Your capstone is a portfolio-grade project solving a realistic Nigerian business or social problem from start to finish — the kind of project you'll talk about in every interview. The table on screen covers Finance, Telecom or subscription, Retail or FMCG and Agriculture.

**Scene 3**

> On-screen: Requirements

Moving on to Requirements. The table on screen covers Framing, Data, EDA and mining and Modelling.

**Scene 4**

> On-screen: Milestones

Let's look at Milestones. The table on screen covers 1, 2, 3 and 4. Be careful: Use only data you're allowed to use. For workplace data, get written permission and anonymise thoroughly. Never publish personal information.

**Scene 5**

> On-screen: Presenting Your Capstone

Next: Presenting Your Capstone. Here are the key steps. One: The problem and why it matters. Two: The data and its challenges. Three: Key insights from EDA and mining. Four: The model, how it was validated and how good it is. Pro tip: Lead with business impact, not algorithms. 87' — though you should be ready to discuss both.

**Scene 6**

> On-screen: Assessment Rubric

Now let's talk about Assessment Rubric. The table on screen covers Problem framing and data, EDA and data mining, Modelling and validation and Explainability and responsibility. In the industry: Hiring managers often say a single excellent end-to-end project impresses more than ten tutorial notebooks. Your capstone is that project.

**Scene 7**

> On-screen: Class Work & Practical · Submit your capstone

In class, you'll do a quick activity: Capstone pitch. Then it's your turn with the practical: Submit your capstone. You'll complete all requirements in the brief, publish the GitHub repo with README, notebooks, src or, model card and deploy the app or API and include the link. What you'll submit: repo, live app or API, slides, presentation video and executive summary.

**Scene 8**

> On-screen: Recap · Next: Lesson 5 — Launching Your Data Science Career.

Let's recap. Today we covered capstone brief, requirements, milestones, presenting your capstone and assessment rubric. Remember: lead with business impact, get data permission and demo something live. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Launching Your Data Science Career. See you there!

### M7-L5 — Launching Your Data Science Career

*8 scenes · ~439 words · ~2:56 min*

**Scene 1**

> On-screen: Module 7 · Lesson 5 · Launching Your Data Science Career · Portfolio, interviews and finding roles locally and remotely

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Applied Data Science and Knowledge Discovery. Welcome to Module 7, Lesson 5: Launching Your Data Science Career — portfolio, interviews and finding roles locally and remotely. By the end of this lesson, you'll be able to map data science career paths and specialisations, build a portfolio and CV that stand out, prepare for technical and case interviews and plan continuous learning and job search. Let's get started.

**Scene 2**

> On-screen: Career Paths

Moving on to Career Paths. Data science skills are valued across Nigerian banking, fintech, telecoms, FMCG, agritech, health, consulting and government — and by remote employers worldwide. The table on screen covers Junior Data Scientist, Data Scientist, Machine Learning Engineer and Decision or Product Data Scientist. Pro tip: Many people enter through data analyst roles and grow into data science. Domain knowledge — banking, health, agriculture — is a major advantage.

**Scene 3**

> On-screen: Portfolio That Gets Interviews

Let's look at Portfolio That Gets Interviews. Key points to remember. One: 3 to 5 strong projects. Two: Each with a clear README. Three: At least one deployed app or API. Four: Clean, reproducible code. For example: "

**Scene 4**

> On-screen: Interviews

Next: Interviews. The table on screen covers Screening, SQL and Python, Statistics and Machine learning. Pro tip: Practise explaining technical ideas simply. '

**Scene 5**

> On-screen: Finding Roles & Growing

Now let's talk about Finding Roles and Growing. Key points to remember. One: Local. Two: Remote. Three: Communities. Four: Freelance. In the industry: Zindi, the African data science competition platform, has helped many Nigerian data scientists build visible portfolios and get hired. Competitions with African datasets make great talking points.

**Scene 6**

> On-screen: Your 90-Day Plan

Moving on to Your 90-Day Plan. The table on screen covers 1 to 30, 31 to 60 and 61 to 90. Did you know: Consistency beats intensity. One meaningful application, post or practice session every day adds up to a strong pipeline within three months.

**Scene 7**

> On-screen: Class Work & Practical · Career launch pack

In class, you'll do a quick activity: Mock case interview. Then it's your turn with the practical: Career launch pack. You'll polish your GitHub with pinned projects and strong READMEs, rewrite your CV with 5 impact-focused data science bullets and publish a LinkedIn post or blog about your capstone. What you'll submit: portfolio links, updated CV, published post and 90-day plan.

**Scene 8**

> On-screen: Recap

Let's recap. Today we covered career paths, portfolio that gets interviews, interviews, finding roles and growing and your 90-day plan. Remember: quantify impact, explain simply and be consistent. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. And that's the end of the course. Congratulations! Submit your capstone and claim your DGG Academy certificate. I'm proud of the work you've done. See you at the top!
