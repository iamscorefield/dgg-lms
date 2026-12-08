# Database Engineering & Administration: Relational Modeling, Advanced SQL, Security & Performance

**DGG Academy — AI avatar lesson video scripts (HeyGen / Synthesia)**

Replace `[PRESENTER NAME]` with the course rep's name. Each scene = one avatar scene; put the **On-screen** text on the slide/background and paste the **Voiceover** into the avatar script box. Pace estimates assume ~150 words per minute.

## Module 1: (Basic Tier): Relational Database Architecture, ERDs & Schema Design

### M1-L1 — Relational Databases & Setting Up PostgreSQL

*8 scenes · ~475 words · ~3:10 min*

**Scene 1**

> On-screen: Module 1 · Lesson 1 · Relational Databases & Setting Up PostgreSQL · How RDBMSs work and getting your environment ready

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 1, Lesson 1: Relational Databases and Setting Up PostgreSQL — how RDBMSs work and getting your environment ready. By the end of this lesson, you'll be able to explain what a relational database and an RDBMS are, compare popular database systems in 2026, install PostgreSQL and a client tool and create your first database and run a query. Let's get started.

**Scene 2**

> On-screen: Why Databases Matter

Next: Why Databases Matter. Every bank transfer, Jumia order, JAMB registration and ride you book is stored in a database. Database engineers and administrators design, secure and tune these systems so data stays correct, fast and safe — one of the most dependable careers in tech. The table on screen covers Database, Relational database, RDBMS and SQL.

**Scene 3**

> On-screen: Popular Database Systems

Now let's talk about Popular Database Systems. The table on screen covers PostgreSQL, MySQL or MariaDB, Microsoft SQL Server and Oracle Database. Did you know: PostgreSQL has topped developer surveys as the most used and most admired database in recent years. This course uses PostgreSQL throughout, but the SQL skills transfer to MySQL, SQL Server and Oracle.

**Scene 4**

> On-screen: How an RDBMS Works

Moving on to How an RDBMS Works. Key points to remember. One: Client. Two: Query parser and planner decide the best way to run it. Three: Executor reads or writes data pages on disk and in memory. Four: Transaction manager keeps data consistent when many users write at once. Pro tip: You don't need to know every internal detail yet — but knowing the planner and WAL exist will make performance (Module 6) and backups (Module 7) much easier to understand.

**Scene 5**

> On-screen: Installing PostgreSQL

Let's look at Installing PostgreSQL. Follow along with the example on screen. The table on screen covers PostgreSQL installer plus pgAdmin, Docker, Supabase or Neon free tier and DBeaver or pgAdmin or TablePlus.

**Scene 6**

> On-screen: Database Careers

Next: Database Careers. The table on screen covers Database Developer or SQL Developer, Database Administrator, Data Engineer and Backend Engineer. In the industry: Nigerian banks, fintechs (payments, lending, wallets) and telcos all run large databases and hire DBAs and SQL developers — and these skills are in demand for remote international roles too.

**Scene 7**

> On-screen: Class Work & Practical · Environment setup

In class, you'll do a quick activity: Spot the database. Then it's your turn with the practical: Environment setup. You'll install PostgreSQL and pgAdmin or DBeaver, create a database called school_db and run SELECT version. What you'll submit: screenshots of your running database and query results, plus the repo link.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Tables, Data Types & Keys.

Let's recap. Today we covered why databases matter, popular systems, how an RDBMS works, installing PostgreSQL and database careers. Remember: use cloud Postgres if your laptop is slow, keep your work in GitHub and SQL skills transfer across systems. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Tables, Data Types and Keys. See you there!

### M1-L2 — Tables, Data Types & Keys

*8 scenes · ~389 words · ~2:36 min*

**Scene 1**

> On-screen: Module 1 · Lesson 2 · Tables, Data Types & Keys · Choosing the right columns and identifying rows uniquely

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 1, Lesson 2: Tables, Data Types and Keys — choosing the right columns and identifying rows uniquely. By the end of this lesson, you'll be able to create tables with appropriate data types, choose types for money, dates, text and IDs, define primary keys (natural versus surrogate) and understand candidate, composite and foreign keys. Let's get started.

**Scene 2**

> On-screen: Tables, Rows & Columns

Now let's talk about Tables, Rows and Columns. A table represents one kind of thing (an entity): students, customers, orders. Each row is one instance and each column is an attribute. Getting columns and types right at the start saves painful fixes later.

**Scene 3**

> On-screen: Choosing Data Types

Moving on to Choosing Data Types. The table on screen covers Whole numbers, Money, Text and True or false. Be careful: 3). Fintechs typically store amounts as NUMERIC or as integers in the smallest unit (kobo or cents).

**Scene 4**

> On-screen: Primary Keys

Let's look at Primary Keys. The table on screen covers Surrogate, Surrogate, Natural and Composite. Pro tip: Use a surrogate primary key for most tables, and add UNIQUE constraints on natural identifiers like email or matric number.

**Scene 5**

> On-screen: Candidate & Foreign Keys

Next: Candidate and Foreign Keys. Follow along with the example on screen. Key points to remember. One: Candidate key. Two: Primary key. Three: Alternate key. Four: Foreign key.

**Scene 6**

> On-screen: Naming Conventions

Now let's talk about Naming Conventions. Key points to remember. One: snake_case for tables and columns. Two: Plural table names. Three: Primary keys. Four: Foreign keys match the referenced column name. In the industry: Consistent naming is a sign of a professional schema. Reviewers in interviews and code reviews notice immediately.

**Scene 7**

> On-screen: Class Work & Practical · Create core tables

In class, you'll do a quick activity: Pick the type. Then it's your turn with the practical: Create core tables. You'll in school_db, create departments, students and lecturers tables, use appropriate types and surrogate primary keys and add UNIQUE on email and matric_no. What you'll submit: schema.sql in your repo and screenshots of the tables with data.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Relationships: One-to-One, One-to-Many & Many-to-Many.

Let's recap. Today we covered tables, rows and columns, data types, primary keys, candidate and foreign keys and naming conventions. Remember: never FLOAT for money, use TIMESTAMPTZ and surrogate PK plus UNIQUE natural keys. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Relationships: One-to-One, One-to-Many and Many-to-Many. See you there!

### M1-L3 — Relationships: One-to-One, One-to-Many & Many-to-Many

*8 scenes · ~397 words · ~2:39 min*

**Scene 1**

> On-screen: Module 1 · Lesson 3 · Relationships: One-to-One, One-to-Many & Many-to-Many · Linking tables correctly with foreign keys

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 1, Lesson 3: Relationships: One-to-One, One-to-Many and Many-to-Many — linking tables correctly with foreign keys. By the end of this lesson, you'll be able to identify 1:1, 1:N and M:N relationships, implement each with foreign keys, build junction (bridge) tables and choose ON DELETE behaviour. Let's get started.

**Scene 2**

> On-screen: Relationship Types

Moving on to Relationship Types. Relationships describe how entities connect. Modelling them correctly prevents duplicated data and makes queries natural. Every relationship you'll ever design is one of three types. The table on screen covers One-to-one, One-to-many and Many-to-many.

**Scene 3**

> On-screen: One-to-Many

Let's look at One-to-Many. Follow along with the example on screen. Pro tip: The foreign key always goes on the 'many' side. ' — if yes, Y gets the X_id column.

**Scene 4**

> On-screen: Many-to-Many with Junction Tables

Next: Many-to-Many with Junction Tables. Follow along with the example on screen. Did you know: Junction tables often carry their own data — like grade, enrolled_at or quantity. In e-commerce, order_items is the junction between orders and products, storing quantity and unit price.

**Scene 5**

> On-screen: One-to-One

Now let's talk about One-to-One. Follow along with the example on screen. Key points to remember. One: Use when splitting optional or sensitive data. Two: Implement with a foreign key that is also UNIQUE. Three: Keeps the main table lean and lets you restrict access to sensitive. Four: If data is always needed together, consider just one table.

**Scene 6**

> On-screen: ON DELETE & Referential Integrity

Moving on to ON DELETE and Referential Integrity. The table on screen covers RESTRICT or NO ACTION, CASCADE, SET NULL and SET DEFAULT. Be careful: CASCADE on the wrong relationship can wipe out thousands of rows with one DELETE. Never cascade from customers to transactions in a financial system.

**Scene 7**

> On-screen: Class Work & Practical · Relationships in school_db

In class, you'll do a quick activity: Name the relationship. Then it's your turn with the practical: Relationships in school_db. You'll add courses and an enrollments junction table, link students to departments and add a 1. What you'll submit: updated schema.sql and a short note explaining each relationship and ON DELETE choice.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — ER Modelling & Schema Design.

Let's recap. Today we covered relationship types, one-to-many, many-to-many junction tables, one-to-one and ON DELETE options. Remember: FK goes on the many side, junction tables carry extra data and be careful with CASCADE. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: ER Modelling and Schema Design. See you there!

### M1-L4 — ER Modelling & Schema Design

*8 scenes · ~419 words · ~2:48 min*

**Scene 1**

> On-screen: Module 1 · Lesson 4 · ER Modelling & Schema Design · From business requirements to a clean database diagram

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 1, Lesson 4: ER Modelling and Schema Design — from business requirements to a clean database diagram. By the end of this lesson, you'll be able to gather data requirements from business rules, draw Entity-Relationship Diagrams (ERDs) with crow's foot notation, convert an ERD into a PostgreSQL schema and review a schema for common design mistakes. Let's get started.

**Scene 2**

> On-screen: From Requirements to Entities

Let's look at From Requirements to Entities. Good databases start on paper. ER modelling turns business rules ('a customer can have many orders') into entities, attributes and relationships before any SQL is written. Here are the key steps. One: Interview stakeholders and collect forms, spreadsheets and reports. Two: Underline nouns to candidate entities. Three: Identify attributes for each entity. Four: Find relationships from verbs.

**Scene 3**

> On-screen: ERD Notation

Next: ERD Notation. The table on screen covers Rectangle, List inside rectangle, Line and or . Did you know: Chen notation (diamonds for relationships) is common in university exams, while crow's foot notation is what you'll see in industry tools like dbdiagram, Lucidchart and DBeaver.

**Scene 4**

> On-screen: Diagramming Tools

Now let's talk about Diagramming Tools. Follow along with the example on screen. The table on screen covers dbdiagram.io, drawSQL, Lucidchart or draw.io and DBeaver or pgAdmin ERD tool.

**Scene 5**

> On-screen: Case Study: E-commerce Schema

Moving on to Case Study: E-commerce Schema. Follow along with the example on screen. Pro tip: Store unit_price on order_items. Product prices change — the order must remember what the customer actually paid.

**Scene 6**

> On-screen: Common Design Mistakes

Let's look at Common Design Mistakes. The table on screen covers Comma-separated lists in a column, Repeating columns, Storing derived totals that drift and No foreign keys. In the industry: Schema design questions ('design the database for a ride-hailing app') are standard in backend and database interviews. Practise drawing ERDs quickly and explaining trade-offs.

**Scene 7**

> On-screen: Class Work & Practical · ERD and schema

In class, you'll do a quick activity: Noun hunt. Then it's your turn with the practical: ERD and schema. You'll choose a domain, write 10 business rules and draw the ERD in dbdiagram.io with PKs, FKs and cardinality. What you'll submit: business rules, ERD image, schema.sql in GitHub and a design note.

**Scene 8**

> On-screen: Recap · Next: Module 2 — Database Normalization (1NF–3NF), Constraints & Core SQL CRUD.

Let's recap. Today we covered requirements to entities, ERD notation, diagramming tools, E-commerce case study and common mistakes. Remember: model before you code, store prices on order lines and enforce FKs in the database. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 2, Database Normalization (1NF–3NF), Constraints and Core SQL CRUD. See you there!

## Module 2: (Basic Tier): Database Normalization (1NF–3NF), Constraints & Core SQL CRUD

### M2-L1 — Database Normalization: 1NF, 2NF & 3NF

*8 scenes · ~413 words · ~2:45 min*

**Scene 1**

> On-screen: Module 2 · Lesson 1 · Database Normalization: 1NF, 2NF & 3NF · Removing redundancy and update anomalies

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 2, Lesson 1: Database Normalization: 1NF, 2NF and 3NF — removing redundancy and update anomalies. By the end of this lesson, you'll be able to explain why redundancy causes anomalies, apply 1NF, 2NF and 3NF step by step, identify functional dependencies and know when to denormalize deliberately. Let's get started.

**Scene 2**

> On-screen: Why Normalize?

Next: Why Normalize. Normalization organises data so each fact is stored once. Without it, the same customer's phone number might appear in 500 order rows — and when it changes, some rows get updated and others don't. That's how data becomes untrustworthy. The table on screen covers Update anomaly, Insert anomaly, Delete anomaly and Redundancy.

**Scene 3**

> On-screen: First Normal Form (1NF)

Now let's talk about First Normal Form (1NF). Key points to remember. One: Each column holds a single. Two: No repeating groups. Three: Each row is unique. Four: Column values are of one type.

**Scene 4**

> On-screen: Second Normal Form (2NF)

Moving on to Second Normal Form (2NF). 2NF applies to tables with composite keys: every non-key column must depend on the whole key, not just part of it.

**Scene 5**

> On-screen: Third Normal Form (3NF)

Let's look at Third Normal Form (3NF). 3NF removes transitive dependencies: non-key columns must depend only on the key — 'the key, the whole key and nothing but the key'. Did you know: Higher forms exist (BCNF, 4NF, 5NF), but most production schemas aim for 3NF or BCNF — beyond that the benefits are rare in practice.

**Scene 6**

> On-screen: When to Denormalize

Next: When to Denormalize. The table on screen covers unit_price on order_items, Cached order_total, Reporting or analytics tables and Materialized views. Pro tip: Normalize first, then denormalize only for a measured reason — and document it. Accidental redundancy is a bug; deliberate redundancy is a design decision. In the industry: 'Normalize this table to 3NF' is a classic interview and exam exercise. Practise explaining each step out loud using dependencies.

**Scene 7**

> On-screen: Class Work & Practical · Normalize a flat table

In class, you'll do a quick activity: Spot the anomalies. Then it's your turn with the practical: Normalize a flat table. You'll take the provided flat 'school_records' sheet, convert to 1NF, then 2NF, then 3NF and draw the final ERD. What you'll submit: step-by-step normalization document, ERD and schema.sql.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Constraints & Data Integrity.

Let's recap. Today we covered anomalies, 1NF, 2NF, 3NF and deliberate denormalization. Remember: one fact, one place, key, whole key, nothing but the key and document denormalization. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Constraints and Data Integrity. See you there!

### M2-L2 — Constraints & Data Integrity

*8 scenes · ~432 words · ~2:53 min*

**Scene 1**

> On-screen: Module 2 · Lesson 2 · Constraints & Data Integrity · NOT NULL, UNIQUE, CHECK, DEFAULT and foreign keys

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 2, Lesson 2: Constraints and Data Integrity — NOT NULL, UNIQUE, CHECK, DEFAULT and foreign keys. By the end of this lesson, you'll be able to apply NOT NULL, UNIQUE, CHECK and DEFAULT constraints, enforce referential integrity with foreign keys, add and modify constraints on existing tables and use constraints to encode business rules. Let's get started.

**Scene 2**

> On-screen: Why Constraints?

Now let's talk about Why Constraints. Applications have bugs; people make typos; scripts go wrong. Constraints are the database's last line of defence — rules it enforces on every write, no matter which app or person sends the data. The table on screen covers NOT NULL, UNIQUE, PRIMARY KEY and FOREIGN KEY.

**Scene 3**

> On-screen: Constraints in Action

Moving on to Constraints in Action. Follow along with the example on screen. Pro tip: Name your constraints (CONSTRAINT wallets_balance_nonnegative CHECK …). Clear names make error messages and migrations much easier.

**Scene 4**

> On-screen: Business Rules as Constraints

Let's look at Business Rules as Constraints. The table on screen covers Exam scores 0 to 100, End date after start date, Nigerian phone format and One active wallet per user. Did you know: Paystack and Flutterwave can send the same webhook more than once. A UNIQUE constraint on the payment reference stops duplicate credits — a real-world fintech safeguard.

**Scene 5**

> On-screen: Adding Constraints to Existing Tables

Next: Adding Constraints to Existing Tables. Follow along with the example on screen. Be careful: Adding a constraint fails if existing data breaks it.

**Scene 6**

> On-screen: NULL Handling

Now let's talk about NULL Handling. Key points to remember. One: NULL means 'unknown or missing'. Two: NULL equals NULL is not true; use IS NULL or IS NOT. Three: UNIQUE allows multiple NULLs in Postgres. Four: Aggregates like AVG ignore NULLs. In the industry: Database engineers push business rules into constraints because every app, script and admin tool is then forced to respect them. It prevents whole classes of production incidents.

**Scene 7**

> On-screen: Class Work & Practical · Constrain your schema

In class, you'll do a quick activity: Break the rules. Then it's your turn with the practical: Constrain your schema. You'll add NOT NULL, UNIQUE, CHECK and DEFAULT constraints to your school_db, encode at least 6 business rules as named constraints and write a test script of invalid inserts that should fail. What you'll submit: updated schema.sql, constraint test script and error screenshots.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — INSERT & SELECT: Adding and Querying Data.

Let's recap. Today we covered why constraints, constraints in action, business rules, altering constraints and NULL handling. Remember: name constraints, UNIQUE payment references and use IS NULL. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: INSERT and SELECT: Adding and Querying Data. See you there!

### M2-L3 — INSERT & SELECT: Adding and Querying Data

*8 scenes · ~420 words · ~2:48 min*

**Scene 1**

> On-screen: Module 2 · Lesson 3 · INSERT & SELECT: Adding and Querying Data · Writing clean queries to add and retrieve data

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 2, Lesson 3: INSERT and SELECT: Adding and Querying Data — writing clean queries to add and retrieve data. By the end of this lesson, you'll be able to insert single and multiple rows safely, write SELECT queries with filtering and sorting, use operators: comparison, LIKE, IN, BETWEEN and limit and paginate results. Let's get started.

**Scene 2**

> On-screen: CRUD Overview

Moving on to CRUD Overview. CRUD — Create, Read, Update, Delete — covers most of what applications do with data. In SQL these are INSERT, SELECT, UPDATE and DELETE. Clean CRUD is the foundation for everything else in this course. The table on screen covers Create, Read, Update and Delete.

**Scene 3**

> On-screen: INSERT

Let's look at INSERT. Follow along with the example on screen. Pro tip: Always list column names in INSERT. It keeps working when someone adds a new column to the table.

**Scene 4**

> On-screen: SELECT Basics

Next: SELECT Basics. Follow along with the example on screen. The table on screen covers equals , <>, <, >, BETWEEN, IN and LIKE or ILIKE.

**Scene 5**

> On-screen: Expressions, Aliases & DISTINCT

Now let's talk about Expressions, Aliases and DISTINCT. Follow along with the example on screen. Did you know: SQL runs clauses in a logical order — FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT — which is why you can't use a SELECT alias inside WHERE.

**Scene 6**

> On-screen: Pagination & Good Habits

Moving on to Pagination and Good Habits. Key points to remember. One: Avoid SELECT * in applications. Two: LIMIT or OFFSET for simple pagination. Three: Keyset pagination for large tables. Four: Always ORDER BY when paginating. Be careful: Building SQL by joining strings with user input opens the door to SQL injection (Module 5). ) from your app or driver. In the industry: SQL screening tests (HackerRank, StrataScratch-style) start with filtering and sorting. Fast, accurate SELECTs are the first thing hiring managers check.

**Scene 7**

> On-screen: Class Work & Practical · Seed and query

In class, you'll do a quick activity: Query drill. Then it's your turn with the practical: Seed and query. You'll write a seed.sql inserting at least 50 realistic Nigerian rows across, use multi-row INSERT and RETURNING and write one upsert with ON CONFLICT. What you'll submit: seed.sql and queries.sql in GitHub with result screenshots.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — UPDATE, DELETE & Aggregation.

Let's recap. Today we covered CRUD overview, INSERT and upsert, SELECT basics, expressions and CASE and pagination. Remember: list columns in INSERT, avoid SELECT * in apps and use parameters. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: UPDATE, DELETE and Aggregation. See you there!

### M2-L4 — UPDATE, DELETE & Aggregation

*8 scenes · ~369 words · ~2:28 min*

**Scene 1**

> On-screen: Module 2 · Lesson 4 · UPDATE, DELETE & Aggregation · Changing data safely and summarising it

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 2, Lesson 4: UPDATE, DELETE and Aggregation — changing data safely and summarising it. By the end of this lesson, you'll be able to update and delete rows safely, use soft deletes where appropriate, summarise data with COUNT, SUM, AVG, MIN, MAX and group results with GROUP BY and filter groups with HAVING. Let's get started.

**Scene 2**

> On-screen: UPDATE Safely

Let's look at UPDATE Safely. UPDATE and DELETE are where real damage happens. A missing WHERE clause can change every row in a table. Professionals follow a safe change routine every time.

**Scene 3**

> On-screen: DELETE & Soft Deletes

Next: DELETE and Soft Deletes. Follow along with the example on screen. Be careful: Never run UPDATE or DELETE without a WHERE clause on production unless you truly mean every row. Many tools (like DBeaver) can warn you — turn that on.

**Scene 4**

> On-screen: Aggregate Functions

Now let's talk about Aggregate Functions. Follow along with the example on screen. The table on screen covers COUNT, COUNT, SUM and AVG.

**Scene 5**

> On-screen: GROUP BY & HAVING

Moving on to GROUP BY and HAVING. Follow along with the example on screen. Pro tip: WHERE filters rows before grouping; HAVING filters groups after aggregation. Every non-aggregated column in SELECT must be in GROUP BY.

**Scene 6**

> On-screen: Reporting Patterns

Let's look at Reporting Patterns. The table on screen covers Sales per month, Top 5 products, Customers with 3+ orders and Pass rate per course. In the industry: ' — come down to filtered, grouped aggregates. These queries are daily work for DB developers and analysts.

**Scene 7**

> On-screen: Class Work & Practical · Data changes and reports

In class, you'll do a quick activity: Safe change drill. Then it's your turn with the practical: Data changes and reports. You'll add soft delete to one table and update queries to respect it, write 5 safe UPDATE or DELETE scripts using transactions and write 8 aggregate reports. What you'll submit: changes.sql, reports.sql and result screenshots.

**Scene 8**

> On-screen: Recap · Next: Lesson 5 — Mini-Project: Design & Build a Normalized Database.

Let's recap. Today we covered safe UPDATE, DELETE and soft deletes, aggregate functions, GROUP BY and HAVING and reporting patterns. Remember: preview, transact, verify, WHERE before, HAVING after and consider soft deletes. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Mini-Project: Design and Build a Normalized Database. See you there!

### M2-L5 — Mini-Project: Design & Build a Normalized Database

*8 scenes · ~474 words · ~3:10 min*

**Scene 1**

> On-screen: Module 2 · Lesson 5 · Mini-Project: Design & Build a Normalized Database · An e-commerce database for a Lagos online store

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 2, Lesson 5: Mini-Project: Design and Build a Normalized Database — an e-commerce database for a Lagos online store. By the end of this lesson, you'll be able to turn business requirements into a 3NF schema, enforce business rules with constraints, seed realistic data and answer business questions with SQL. Let's get started.

**Scene 2**

> On-screen: Project Brief

Next: Project Brief. Client: 'Mama Put Market', a Lagos online grocery store delivering across Lagos, Ogun and Oyo. They currently run everything in Excel and WhatsApp. Your job: design and build their PostgreSQL database and answer the owner's key business questions. Key points to remember. One: Customers can have multiple delivery addresses. Two: Products belong to one or more categories and have stock levels. Three: Orders contain many products; prices must be preserved per order. Four: Payments come via Paystack, transfer or pay-on-delivery; references must be unique.

**Scene 3**

> On-screen: Deliverables

Now let's talk about Deliverables. The table on screen covers ERD, Normalization notes, schema.sql and seed.sql. Pro tip: Commit after each stage (ERD, schema, seed, queries). A clean Git history shows employers how you work.

**Scene 4**

> On-screen: Business Questions to Answer

Moving on to Business Questions to Answer. Here are the key steps. One: Total revenue this month. Two: Revenue by state. Three: Top 10 products by quantity sold. Four: Customers with 3 or more orders. Did you know: Some of these questions need joins across several tables — you'll master joins fully in Module 3. Use simple joins now, or answer with what you know and revisit later.

**Scene 5**

> On-screen: Quality Checklist

Let's look at Quality Checklist. Key points to remember. One: Every table has a primary key. Two: All relationships enforced with foreign keys. Three: Money stored as NUMERIC or kobo integers. Four: Timestamps use TIMESTAMPTZ. Be careful: Use realistic but fictional data. Don't use real people's phone numbers, emails or addresses.

**Scene 6**

> On-screen: Presenting Your Database

Next: Presenting Your Database. For example: sql ## Sample results — revenue by state, top products (screenshots) ## Next steps — indexes, views, security (coming modules) In the industry: A well-documented schema project on GitHub is concrete proof of skill. Recruiters and interviewers frequently ask candidates to walk through a schema they designed.

**Scene 7**

> On-screen: Class Work & Practical · Mini-project submission

In class, you'll do a quick activity: Design review. Then it's your turn with the practical: Mini-project submission. You'll draw the ERD and write normalization notes, build schema.sql with named constraints and write seed.sql with 100+ rows. What you'll submit: gitHub repo with ERD, schema.sql, seed.sql, queries.sql and README.

**Scene 8**

> On-screen: Recap · Next: Module 3 — Advanced SQL Querying: Joins, Subqueries, CTEs & Window Functions.

Let's recap. Today we covered project brief, deliverables, business questions, quality checklist and presenting your database. Remember: commit after each stage, fictional seed data and document design decisions. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 3, Advanced SQL Querying: Joins, Subqueries, CTEs and Window Functions. See you there!

## Module 3: (Standard Tier): Advanced SQL Querying: Joins, Subqueries, CTEs & Window Functions

### M3-L1 — Mastering Joins

*8 scenes · ~382 words · ~2:33 min*

**Scene 1**

> On-screen: Module 3 · Lesson 1 · Mastering Joins · INNER, LEFT, RIGHT, FULL, CROSS and self joins

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 3, Lesson 1: Mastering Joins — INNER, LEFT, RIGHT, FULL, CROSS and self joins. By the end of this lesson, you'll be able to combine tables with INNER and LEFT joins, use RIGHT, FULL, CROSS and self joins appropriately, join three or more tables correctly and avoid row multiplication and other join pitfalls. Let's get started.

**Scene 2**

> On-screen: Why Joins?

Now let's talk about Why Joins. Normalized data is spread across many tables. ' needs customers, addresses, orders, order_items and products together. The table on screen covers INNER JOIN, LEFT JOIN, RIGHT JOIN and FULL OUTER JOIN.

**Scene 3**

> On-screen: INNER & LEFT Joins

Moving on to INNER and LEFT Joins. Follow along with the example on screen. Pro tip: id IS NULL finds 'missing' relationships — for example customers who have never ordered.

**Scene 4**

> On-screen: Multi-Table Joins

Let's look at Multi-Table Joins. Follow along with the example on screen. Did you know: Short table aliases (o, c, oi) keep multi-join queries readable. Always qualify columns with the alias when more than one table is involved.

**Scene 5**

> On-screen: Self, CROSS & FULL Joins

Next: Self, CROSS and FULL Joins. Follow along with the example on screen. In the industry: FULL JOIN reconciliation — matching bank statements against payment records — is a real daily task in Nigerian fintechs and finance teams.

**Scene 6**

> On-screen: Join Pitfalls

Now let's talk about Join Pitfalls. The table on screen covers Row multiplication, Filtering LEFT JOIN in WHERE, Missing join condition and Joining on wrong column. Be careful: Summing order totals after joining to order_items multiplies each order by its number of items. Sum at the right level of detail.

**Scene 7**

> On-screen: Class Work & Practical · Join challenge

In class, you'll do a quick activity: Predict the rows. Then it's your turn with the practical: Join challenge. You'll using your Mama Put Market database, write 12 join queries, include at least and revisit Module 2 business questions that needed joins and complete them. What you'll submit: joins.sql with outputs and a note on the fan-out fix.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Subqueries.

Let's recap. Today we covered join types, INNER and LEFT, multi-table joins, self, CROSS and FULL joins and join pitfalls. Remember: anti-join with LEFT plus IS NULL, right-side filters in ON and watch for fan-out. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Subqueries. See you there!

### M3-L2 — Subqueries

*8 scenes · ~386 words · ~2:34 min*

**Scene 1**

> On-screen: Module 3 · Lesson 2 · Subqueries · Scalar, IN, EXISTS and correlated subqueries

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 3, Lesson 2: Subqueries — scalar, IN, EXISTS and correlated subqueries. By the end of this lesson, you'll be able to write scalar and list subqueries, use EXISTS and NOT EXISTS, understand correlated subqueries and choose between subqueries and joins. Let's get started.

**Scene 2**

> On-screen: What Is a Subquery?

Moving on to What Is a Subquery. A subquery is a query inside another query. It lets you answer questions in steps — 'products priced above the average price' needs the average first. The table on screen covers Scalar, List, Table and Correlated.

**Scene 3**

> On-screen: Scalar & IN Subqueries

Let's look at Scalar and IN Subqueries. Follow along with the example on screen. Be careful: NOT IN with a subquery that returns any NULL returns no rows at all. Prefer NOT EXISTS for 'not in' logic.

**Scene 4**

> On-screen: EXISTS & NOT EXISTS

Next: EXISTS and NOT EXISTS. Follow along with the example on screen. Pro tip: ' questions. SELECT 1 inside is conventional — the columns don't matter.

**Scene 5**

> On-screen: Correlated Subqueries & Derived Tables

Now let's talk about Correlated Subqueries and Derived Tables. Follow along with the example on screen. Did you know: PostgreSQL's planner often rewrites subqueries into joins automatically — but correlated subqueries in SELECT can still run once per row and become slow on large tables.

**Scene 6**

> On-screen: Subquery or Join?

Moving on to Subquery or Join. The table on screen covers Need columns from both tables, 'Does a related row exist?', Compare to an aggregate and Multi-step logic, readability. In the industry: Interviewers love 'find customers who never…' and 'above average' questions. Knowing EXISTS versus IN versus JOIN — and why — signals real SQL maturity.

**Scene 7**

> On-screen: Class Work & Practical · Subquery set

In class, you'll do a quick activity: Rewrite three ways. Then it's your turn with the practical: Subquery set. You'll write 10 subquery-based queries on your project database, include scalar, IN, EXISTS, NOT EXISTS, correlated and derived-table examples and rewrite two of them as joins and compare EXPLAIN output. What you'll submit: subqueries.sql with results and comparison notes.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Common Table Expressions (CTEs).

Let's recap. Today we covered subquery types, scalar and IN, EXISTS, correlated and derived tables and subquery versus join. Remember: prefer NOT EXISTS over NOT IN, EXISTS for 'any' questions and watch correlated subquery cost. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Common Table Expressions (CTEs). See you there!

### M3-L3 — Common Table Expressions (CTEs)

*8 scenes · ~358 words · ~2:23 min*

**Scene 1**

> On-screen: Module 3 · Lesson 3 · Common Table Expressions (CTEs) · Readable multi-step queries and recursive CTEs

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 3, Lesson 3: Common Table Expressions (CTEs) — readable multi-step queries and recursive CTEs. By the end of this lesson, you'll be able to write queries with WITH clauses, chain multiple CTEs for step-by-step logic, use recursive CTEs for hierarchies and use data-modifying CTEs carefully. Let's get started.

**Scene 2**

> On-screen: What Is a CTE?

Let's look at What Is a CTE. A Common Table Expression (WITH clause) names a temporary result you can use in the main query. CTEs turn complicated nested subqueries into readable, step-by-step logic — like writing a recipe.

**Scene 3**

> On-screen: Chaining CTEs

Next: Chaining CTEs. Follow along with the example on screen. Pro tip: Name each CTE after what it contains (customer_spend, segmented). Anyone reading the query can follow the logic top to bottom.

**Scene 4**

> On-screen: Recursive CTEs

Now let's talk about Recursive CTEs. Follow along with the example on screen.

**Scene 5**

> On-screen: CTEs vs Subqueries vs Temp Tables

Moving on to CTEs versus Subqueries versus Temp Tables. Key points to remember. One: Since PostgreSQL 12, simple CTEs are inlined. Two: Use WITH … AS MATERIALIZED to force computing once. Three: Use AS NOT MATERIALIZED to force inlining.

**Scene 6**

> On-screen: Data-Modifying CTEs

Let's look at Data-Modifying CTEs. Follow along with the example on screen. Be careful: Data-modifying CTEs are powerful — test them on a copy first and run inside a transaction so you can roll back. In the industry: Most analytics and reporting SQL in modern teams is written as chains of CTEs — they're also how tools like dbt structure data models.

**Scene 7**

> On-screen: Class Work & Practical · CTE reports

In class, you'll do a quick activity: Untangle the nest. Then it's your turn with the practical: CTE reports. You'll write a customer segmentation report with chained CTEs, write a month-over-month revenue report using CTEs and build a category tree table and query it with a recursive CTE. What you'll submit: ctes.sql with outputs.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Window Functions.

Let's recap. Today we covered CTE basics, chaining CTEs, recursive CTEs, CTE versus alternatives and data-modifying CTEs. Remember: name CTEs clearly, anchor plus recursive step and test modifying CTEs in transactions. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Window Functions. See you there!

### M3-L4 — Window Functions

*8 scenes · ~370 words · ~2:28 min*

**Scene 1**

> On-screen: Module 3 · Lesson 4 · Window Functions · Rankings, running totals and row comparisons

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 3, Lesson 4: Window Functions — rankings, running totals and row comparisons. By the end of this lesson, you'll be able to explain how window functions differ from GROUP BY, use ROW_NUMBER, RANK and DENSE_RANK, calculate running totals and moving averages and compare rows with LAG and LEAD. Let's get started.

**Scene 2**

> On-screen: What Are Window Functions?

Next: What Are Window Functions. Window functions calculate across a set of related rows while keeping every row. GROUP BY collapses rows into one per group; windows let you show each order *and* the customer's total, rank or running balance alongside it.

**Scene 3**

> On-screen: Ranking Functions

Now let's talk about Ranking Functions. Follow along with the example on screen. The table on screen covers ROW_NUMBER, RANK, DENSE_RANK and NTILE.

**Scene 4**

> On-screen: Running Totals & Moving Averages

Moving on to Running Totals and Moving Averages. Follow along with the example on screen. Pro tip: Add a tiebreaker (like txn_id) to ORDER BY in running totals so rows with the same timestamp are always processed in the same order.

**Scene 5**

> On-screen: LAG, LEAD & Other Functions

Let's look at LAG, LEAD and Other Functions. Follow along with the example on screen. Did you know: FIRST_VALUE, LAST_VALUE and PERCENT_RANK are also window functions. You can name a window once with WINDOW w AS (…) and reuse it to keep queries tidy.

**Scene 6**

> On-screen: Window Use Cases

Next: Window Use Cases. The table on screen covers Top N per group, Remove duplicates, keep latest, Running wallet balance and Month-over-month growth. In the industry: Window functions are the most common 'advanced SQL' interview topic. Deduplication with ROW_NUMBER and top-N-per-group appear constantly.

**Scene 7**

> On-screen: Class Work & Practical · Window function set

In class, you'll do a quick activity: Rank the class. Then it's your turn with the practical: Window function set. You'll top 3 products per category, running wallet balance and 7-day moving average of daily sales. What you'll submit: windows.sql with outputs and explanations.

**Scene 8**

> On-screen: Recap · Next: Module 4 — Views, Stored Procedures, Triggers & ACID Transactions.

Let's recap. Today we covered window basics, ranking functions, running totals and moving averages, LAG and LEAD and use cases. Remember: windows keep every row, add tiebreakers to ORDER BY and ROW_NUMBER for dedup. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 4, Views, Stored Procedures, Triggers and ACID Transactions. See you there!

## Module 4: (Standard Tier): Views, Stored Procedures, Triggers & ACID Transactions

### M4-L1 — Views & Materialized Views

*8 scenes · ~412 words · ~2:45 min*

**Scene 1**

> On-screen: Module 4 · Lesson 1 · Views & Materialized Views · Reusable queries, simplified access and fast reporting

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 4, Lesson 1: Views and Materialized Views — reusable queries, simplified access and fast reporting. By the end of this lesson, you'll be able to create and use views, use views to simplify and restrict access, build and refresh materialized views and choose between views, materialized views and tables. Let's get started.

**Scene 2**

> On-screen: What Is a View?

Now let's talk about What Is a View. A view is a saved query that behaves like a table. It doesn't store data — it runs its query each time. Views hide complexity, give teams a consistent definition of things like 'revenue', and can limit which columns users see.

**Scene 3**

> On-screen: Views for Security & Consistency

Moving on to Views for Security and Consistency. Follow along with the example on screen. Key points to remember. One: Expose only safe columns. Two: Give analysts access to the view, not the base tables. Three: Define business metrics once. Four: Keep app queries stable while base tables evolve.

**Scene 4**

> On-screen: Updatable Views

Let's look at Updatable Views. The table on screen covers Simple, With WITH CHECK OPTION and Joins, GROUP BY, aggregates. Pro tip: Add WITH CHECK OPTION to filtered updatable views so users can't insert rows that would immediately disappear from the view.

**Scene 5**

> On-screen: Materialized Views

Next: Materialized Views. Follow along with the example on screen. Did you know: Materialized views store results on disk, so dashboards read them instantly. The trade-off is staleness — data is only as fresh as the last refresh (often scheduled with pg_cron).

**Scene 6**

> On-screen: Choosing the Right Tool

Now let's talk about Choosing the Right Tool. The table on screen covers View, Materialized view, Summary table plus jobs and Direct query. In the industry: Finance and BI teams often read from materialized views refreshed every few minutes, protecting the main transactional database from heavy reporting queries.

**Scene 7**

> On-screen: Class Work & Practical · Reporting layer

In class, you'll do a quick activity: Hide the sensitive columns. Then it's your turn with the practical: Reporting layer. You'll create 3 views for your project, create an updatable view with WITH CHECK OPTION and build a daily sales materialized view with a unique index. What you'll submit: views.sql, timing comparison and documentation.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Functions & Stored Procedures (PL/pgSQL).

Let's recap. Today we covered views, security and consistency, updatable views, materialized views and choosing the right tool. Remember: hide sensitive columns, security_invoker views and unique index for concurrent refresh. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Functions and Stored Procedures (PL or pgSQL). See you there!

### M4-L2 — Functions & Stored Procedures (PL/pgSQL)

*8 scenes · ~400 words · ~2:40 min*

**Scene 1**

> On-screen: Module 4 · Lesson 2 · Functions & Stored Procedures (PL/pgSQL) · Putting reusable logic inside the database

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 4, Lesson 2: Functions and Stored Procedures (PL or pgSQL) — putting reusable logic inside the database. By the end of this lesson, you'll be able to write SQL and PL or pgSQL functions, create stored procedures with transaction control, use parameters, variables, conditions and exceptions and decide what logic belongs in the database. Let's get started.

**Scene 2**

> On-screen: Functions vs Procedures

Moving on to Functions versus Procedures. PostgreSQL lets you store logic in the database as functions (return values, usable in queries) and procedures (called with CALL, can COMMIT inside). Used well, they enforce rules consistently for every app. The table on screen covers Called, Returns, Use inside queries and COMMIT or ROLLBACK inside.

**Scene 3**

> On-screen: SQL Functions

Let's look at SQL Functions. Follow along with the example on screen. Pro tip: Mark functions IMMUTABLE, STABLE or VOLATILE correctly — it tells the planner whether results can be cached or used in indexes.

**Scene 4**

> On-screen: PL/pgSQL Logic

Next: PL or pgSQL Logic. Follow along with the example on screen.

**Scene 5**

> On-screen: Stored Procedures

Now let's talk about Stored Procedures. Follow along with the example on screen. Did you know: Supabase and PostgREST expose PostgreSQL functions as API endpoints (RPC). Many modern apps call database functions directly from the frontend, protected by RLS.

**Scene 6**

> On-screen: What Belongs in the Database?

Moving on to What Belongs in the Database. The table on screen covers Data integrity rules, Atomic multi-table operations, Audit logging and Reusable calculations. Be careful: SECURITY DEFINER functions run with the owner's privileges. Always SET search_path in them and validate inputs — otherwise they can become privilege-escalation holes. In the industry: Banks and legacy enterprise systems (Oracle PL or SQL, SQL Server T-SQL) rely heavily on stored procedures. PL or pgSQL skills transfer directly to those roles.

**Scene 7**

> On-screen: Class Work & Practical · Database logic layer

In class, you'll do a quick activity: Function warm-up. Then it's your turn with the practical: Database logic layer. You'll write 2 SQL functions, write place_order in PL or pgSQL with stock checks and exceptions and write an archive procedure using CALL. What you'll submit: functions.sql, test script and documentation.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Triggers & Audit Logging.

Let's recap. Today we covered functions versus procedures, SQL functions, PL or pgSQL, stored procedures and where logic belongs. Remember: set volatility correctly, lock rows with FOR UPDATE and secure SECURITY DEFINER functions. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Triggers and Audit Logging. See you there!

### M4-L3 — Triggers & Audit Logging

*8 scenes · ~400 words · ~2:40 min*

**Scene 1**

> On-screen: Module 4 · Lesson 3 · Triggers & Audit Logging · Automatic actions when data changes

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 4, Lesson 3: Triggers and Audit Logging — automatic actions when data changes. By the end of this lesson, you'll be able to create BEFORE and AFTER triggers, use NEW and OLD records, build an audit log with triggers and avoid trigger pitfalls. Let's get started.

**Scene 2**

> On-screen: What Are Triggers?

Let's look at What Are Triggers. A trigger runs a function automatically when rows are inserted, updated or deleted. Triggers enforce rules and record history no matter which app, script or admin makes the change. The table on screen covers BEFORE INSERT or UPDATE, AFTER INSERT or UPDATE or DELETE, INSTEAD and FOR EACH ROW versus STATEMENT.

**Scene 3**

> On-screen: updated_at Trigger

Next: updated_at Trigger. Follow along with the example on screen. Pro tip: In BEFORE triggers you can change NEW before it's saved. Returning NULL from a BEFORE row trigger skips the operation for that row.

**Scene 4**

> On-screen: Building an Audit Log

Now let's talk about Building an Audit Log. Follow along with the example on screen. Did you know: Regulators expect financial institutions to keep records of who changed what and when. Audit triggers are one common way Nigerian fintechs meet these expectations.

**Scene 5**

> On-screen: Validation & Derived Data

Moving on to Validation and Derived Data. Follow along with the example on screen. Key points to remember. One: Use CHECK constraints for simple single-row rules. Two: UPDATE OF column fires only when those columns are updated. Three: WHEN.

**Scene 6**

> On-screen: Trigger Pitfalls

Let's look at Trigger Pitfalls. The table on screen covers Hidden logic surprises developers, Slow bulk operations, Cascading or recursive triggers and Calling external services. In the industry: Audit triggers are standard in finance, health and government systems. Being able to build and explain one is a strong signal in DBA interviews.

**Scene 7**

> On-screen: Class Work & Practical · Triggers for your project

In class, you'll do a quick activity: NEW versus OLD. Then it's your turn with the practical: Triggers for your project. You'll add an updated_at trigger to 3 tables, build the generic audit log and attach it to orders and payments and add a status-guard trigger on orders. What you'll submit: triggers.sql, audit log screenshots and documentation.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — ACID Transactions, Isolation & Locking.

Let's recap. Today we covered trigger basics, updated_at trigger, audit logging, validation triggers and pitfalls. Remember: document every trigger, keep triggers light and no external calls in triggers. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: ACID Transactions, Isolation and Locking. See you there!

### M4-L4 — ACID Transactions, Isolation & Locking

*7 scenes · ~352 words · ~2:21 min*

**Scene 1**

> On-screen: Module 4 · Lesson 4 · ACID Transactions, Isolation & Locking · Keeping data correct when many users write at once

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 4, Lesson 4: ACID Transactions, Isolation and Locking — keeping data correct when many users write at once. By the end of this lesson, you'll be able to explain atomicity, consistency, isolation and durability, use BEGIN, COMMIT, ROLLBACK and SAVEPOINT, compare isolation levels and anomalies and prevent race conditions and deadlocks. Let's get started.

**Scene 2**

> On-screen: ACID Explained

Next: ACID Explained. A transaction groups operations into one unit. Moving 50,000 nairafrom Ada's wallet to Bola's must debit *and* credit — never one without the other. ACID properties guarantee this even with crashes and thousands of simultaneous users. The table on screen covers Atomicity, Consistency, Isolation and Durability.

**Scene 3**

> On-screen: Transaction Control

Now let's talk about Transaction Control. Follow along with the example on screen. Pro tip: If any statement fails, PostgreSQL aborts the whole transaction — later statements error until you ROLLBACK. That's atomicity protecting you.

**Scene 4**

> On-screen: Isolation Levels & Anomalies

Moving on to Isolation Levels and Anomalies. The table on screen covers Read Committed, Repeatable Read and Serializable. Did you know: PostgreSQL uses MVCC (multi-version concurrency control): readers see a snapshot and don't block writers. That's why old row versions exist and VACUUM is needed (Module 6).

**Scene 5**

> On-screen: Race Conditions & Locking

Let's look at Race Conditions and Locking. Follow along with the example on screen. Be careful: Deadlocks happen when two transactions lock rows in opposite order. Always lock rows in a consistent order (for example lowest wallet_id first) and keep transactions short.

**Scene 6**

> On-screen: Class Work & Practical · Transaction lab

In class, you'll do a quick activity: Two-terminal race. Then it's your turn with the practical: Transaction lab. You'll write a transfer transaction with savepoints, demonstrate a dirty-read-safe versus non-repeatable read using two sessions and trigger a deadlock deliberately and capture the error. What you'll submit: transactions.sql, screenshots of both sessions and a lab report.

**Scene 7**

> On-screen: Recap · Next: Lesson 5 — Mini-Project: Fintech Wallet Ledger.

Let's recap. Today we covered ACID, transaction control, isolation levels, race conditions and locking and idempotency. Remember: keep transactions short, consistent lock order and retry serialization failures. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Mini-Project: Fintech Wallet Ledger. See you there!

### M4-L5 — Mini-Project: Fintech Wallet Ledger

*8 scenes · ~479 words · ~3:12 min*

**Scene 1**

> On-screen: Module 4 · Lesson 5 · Mini-Project: Fintech Wallet Ledger · A correct, auditable money-movement database

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 4, Lesson 5: Mini-Project: Fintech Wallet Ledger — A correct, auditable money-movement database. By the end of this lesson, you'll be able to design a double-entry wallet ledger, implement transfers with functions and transactions, add audit triggers and reporting views and test correctness under concurrency. Let's get started.

**Scene 2**

> On-screen: Project Brief

Next: Project Brief. Client: 'NairaPocket', a Lagos startup building a wallet app for market traders. Users fund wallets via Paystack, send money to each other and withdraw to bank accounts. Your job: build the database layer so money can never be created, lost or double-spent. The table on screen covers Users and wallets, Ledger, Funding and Transfers.

**Scene 3**

> On-screen: Double-Entry Design

Now let's talk about Double-Entry Design. Follow along with the example on screen. Pro tip: Double-entry means money only ever moves between accounts — it's never created from nothing. Even funding moves money from a 'Paystack clearing' account into the user's wallet.

**Scene 4**

> On-screen: Building the Logic

Moving on to Building the Logic. Key points to remember. One: Schema with constraints. Two: fund_wallet. Three: transfer. Four: request_withdrawal and complete or fail_withdrawal with reversal. Be careful: This is a learning project. Real fintechs must also meet CBN regulations, KYC tiers and security standards — never handle real money with student code.

**Scene 5**

> On-screen: Testing Correctness

Let's look at Testing Correctness. Here are the key steps. One: Fund 10 wallets; confirm the clearing account balance mirrors total funding. Two: Call the same funding reference twice. Three: Run 2 simultaneous transfers that would overdraw. Four: Fail a withdrawal. Did you know: The 'sum of all balances equals zero' check is how real ledgers detect bugs. Many companies run reconciliation queries like this every night.

**Scene 6**

> On-screen: Presenting the Project

Next: Presenting the Project. For example: # NairaPocket Ledger • Double-entry ledger: money never created or lost • Idempotent funding and transfers (unique references) • Concurrency-safe transfers (FOR UPDATE, consistent lock order) • Audit trail via triggers • Tests: duplicate webhook, race condition, reversal, zero-sum invariant • Views for balances and daily volume In the industry: A working, tested ledger with idempotency and concurrency handling is an impressive portfolio piece for fintech backend and database roles in Lagos and remotely.

**Scene 7**

> On-screen: Class Work & Practical · Mini-project submission

In class, you'll do a quick activity: Break my ledger. Then it's your turn with the practical: Mini-project submission. You'll build the double-entry schema with constraints, implement funding, transfer and withdrawal functions and add audit triggers and reporting views. What you'll submit: gitHub repo with schema, functions, triggers, views, tests and README.

**Scene 8**

> On-screen: Recap · Next: Module 5 — Database Security, Role Permissions & Row-Level Security (RLS).

Let's recap. Today we covered project brief, double-entry design, building the logic, testing correctness and presenting the project. Remember: money only moves between accounts, idempotent references and test the zero-sum invariant. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 5, Database Security, Role Permissions and Row-Level Security (RLS). See you there!

## Module 5: (Advance Tier): Database Security, Role Permissions & Row-Level Security (RLS)

### M5-L1 — Roles, Privileges & Least Privilege

*8 scenes · ~418 words · ~2:47 min*

**Scene 1**

> On-screen: Module 5 · Lesson 1 · Roles, Privileges & Least Privilege · Controlling who can do what in PostgreSQL

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 5, Lesson 1: Roles, Privileges and Least Privilege — controlling who can do what in PostgreSQL. By the end of this lesson, you'll be able to create login and group roles, grant and revoke privileges on schemas, tables and functions, apply the principle of least privilege and design a role model for an application. Let's get started.

**Scene 2**

> On-screen: Why Database Security Matters

Now let's talk about Why Database Security Matters. Databases hold the crown jewels: customer identities, balances, health records. Most breaches don't involve genius hackers — they exploit over-privileged accounts, leaked passwords and exposed databases. Security starts with deciding exactly who can do what. The table on screen covers Network, Authentication, Authorization and Encryption.

**Scene 3**

> On-screen: Roles in PostgreSQL

Moving on to Roles in PostgreSQL. Follow along with the example on screen. Pro tip: Grant privileges to group roles, then add people and services to groups. When someone leaves, you remove one membership instead of hunting through dozens of grants.

**Scene 4**

> On-screen: GRANT & REVOKE

Let's look at GRANT and REVOKE. Follow along with the example on screen. Did you know: ALTER DEFAULT PRIVILEGES only affects objects created later by that role. Forgetting it is a common reason new tables are mysteriously inaccessible.

**Scene 5**

> On-screen: Least Privilege in Practice

Next: Least Privilege in Practice. The table on screen covers Application API, Migrations role, Analysts or BI and Support staff. Be careful: Connecting your app as the postgres superuser means any SQL injection bug gives an attacker total control. This is one of the most common — and dangerous — mistakes.

**Scene 6**

> On-screen: Reviewing Access

Now let's talk about Reviewing Access. Follow along with the example on screen. In the industry: Quarterly access reviews are standard in banks and are required by many security frameworks (for example PCI DSS, ISO 27001). DBAs are often responsible for producing these reports.

**Scene 7**

> On-screen: Class Work & Practical · Role model for your project

In class, you'll do a quick activity: Permission denied. Then it's your turn with the practical: Role model for your project. You'll move your project tables into a dedicated schema, create group roles and create login roles for an API, an analyst and a support user. What you'll submit: roles.sql, access review output and a role matrix document.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Encryption, Secrets & SQL Injection Defence.

Let's recap. Today we covered security layers, roles, GRANT and REVOKE, least privilege and access reviews. Remember: grant to groups, not people, never connect apps as superuser and remember default privileges. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Encryption, Secrets and SQL Injection Defence. See you there!

### M5-L2 — Encryption, Secrets & SQL Injection Defence

*8 scenes · ~415 words · ~2:46 min*

**Scene 1**

> On-screen: Module 5 · Lesson 2 · Encryption, Secrets & SQL Injection Defence · Protecting data in transit, at rest and from attackers

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 5, Lesson 2: Encryption, Secrets and SQL Injection Defence — protecting data in transit, at rest and from attackers. By the end of this lesson, you'll be able to enforce encrypted connections with TLS, explain encryption at rest and column-level encryption, hash passwords correctly and manage secrets and prevent SQL injection. Let's get started.

**Scene 2**

> On-screen: Encryption in Transit

Moving on to Encryption in Transit. Data travelling between your app and the database can be intercepted. TLS (SSL) encrypts that connection. Managed services enable it by default, but you must make sure clients actually require it.

**Scene 3**

> On-screen: Encryption at Rest & Column Encryption

Let's look at Encryption at Rest and Column Encryption. Follow along with the example on screen. The table on screen covers Disk or volume encryption, Encrypted backups, Column encryption and Tokenisation.

**Scene 4**

> On-screen: Passwords & Secrets

Next: Passwords and Secrets. Key points to remember. One: Never store user passwords in plain text or with reversible encryption. Two: Hash with bcrypt or Argon2. Three: Database passwords live in a secret manager. Four: Use SCRAM-SHA-256 authentication, not md5. Be careful: env files and connection strings committed to public GitHub repos are a top cause of breaches. gitignore and secret scanning (GitHub push protection).

**Scene 5**

> On-screen: SQL Injection

Now let's talk about SQL Injection. Follow along with the example on screen. The table on screen covers Parameterised queries, ORMs or query builders, Least privilege and Dynamic SQL in PL or pgSQL.

**Scene 6**

> On-screen: Network Exposure

Moving on to Network Exposure. Key points to remember. One: Database not publicly reachable. Two: No default port open to 0.0.0.0 or 0. Three: Admin access via VPN, bastion host or cloud console. Four: Separate dev, staging and production credentials. In the industry: Security researchers regularly find thousands of databases exposed to the internet with weak or no passwords. Basic network hygiene prevents most of these incidents.

**Scene 7**

> On-screen: Class Work & Practical · Security hardening

In class, you'll do a quick activity: Injection demo (local only). Then it's your turn with the practical: Security hardening. You'll require SSL for your app role, hash sample user passwords with bcrypt via pgcrypto and encrypt a sensitive column with pgcrypto using a key passed as. What you'll submit: security.sql, screenshots and a security checklist.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Row-Level Security (RLS).

Let's recap. Today we covered encryption in transit, encryption at rest, passwords and secrets, SQL injection and network exposure. Remember: sslmode equals verify-full, hash, don't encrypt, passwords and always parameterise. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Row-Level Security (RLS). See you there!

### M5-L3 — Row-Level Security (RLS)

*8 scenes · ~453 words · ~3:01 min*

**Scene 1**

> On-screen: Module 5 · Lesson 3 · Row-Level Security (RLS) · Fine-grained access to individual rows

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 5, Lesson 3: Row-Level Security (RLS) — fine-grained access to individual rows. By the end of this lesson, you'll be able to enable RLS and write policies, use USING and WITH CHECK correctly, build multi-tenant and per-user policies and test and debug RLS policies. Let's get started.

**Scene 2**

> On-screen: What Is RLS?

Let's look at What Is RLS. GRANT controls which tables a role can touch. Row-Level Security controls which rows within a table it can see or change — for example a customer sees only their own orders, a branch manager only their branch. The database enforces it on every query. The table on screen covers Users see own data, Multi-tenant SaaS, Branch-based banking staff and Published versus draft content.

**Scene 3**

> On-screen: Enabling RLS & Policies

Next: Enabling RLS and Policies. Follow along with the example on screen. Be careful: Once RLS is enabled with no policies, normal roles see zero rows (default deny). Table owners and superusers bypass RLS unless you use FORCE ROW LEVEL SECURITY.

**Scene 4**

> On-screen: USING vs WITH CHECK

Now let's talk about USING versus WITH CHECK. The table on screen covers USING, WITH CHECK and Both on UPDATE. Pro tip: Without WITH CHECK on UPDATE, a user could change customer_id to someone else's and 'give away' rows. Always pair USING with WITH CHECK for updates.

**Scene 5**

> On-screen: RLS in Supabase & Multi-Tenant Apps

Moving on to RLS in Supabase and Multi-Tenant Apps. Follow along with the example on screen. Did you know: In Supabase, the browser talks to the database through an API using a public key — RLS is what stops one user reading everyone's data.

**Scene 6**

> On-screen: Testing & Performance

Let's look at Testing and Performance. Key points to remember. One: Test as each role. Two: Try reading, inserting, updating and deleting other users' rows. Three: Check that admins or service roles behave as intended. Four: Index the columns used in policies. In the industry: Misconfigured or missing RLS is one of the most common security issues in apps built on Supabase and similar platforms.

**Scene 7**

> On-screen: Class Work & Practical · RLS for your project

In class, you'll do a quick activity: Default deny. Then it's your turn with the practical: RLS for your project. You'll enable RLS on customers, orders and wallet tables, write SELECT or INSERT or UPDATE policies so users only access their and add a support role policy limited to assigned tickets or a region. What you'll submit: rls.sql, test script output and policy documentation.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Auditing, Compliance & Data Protection.

Let's recap. Today we covered what RLS is, policies, USING versus WITH CHECK, supabase and multi-tenant and testing and performance. Remember: default deny, pair USING with WITH CHECK and index policy columns. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Auditing, Compliance and Data Protection. See you there!

### M5-L4 — Auditing, Compliance & Data Protection

*8 scenes · ~421 words · ~2:48 min*

**Scene 1**

> On-screen: Module 5 · Lesson 4 · Auditing, Compliance & Data Protection · Logging access, meeting regulations and handling personal data

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 5, Lesson 4: Auditing, Compliance and Data Protection — logging access, meeting regulations and handling personal data. By the end of this lesson, you'll be able to configure database logging and pgaudit, explain NDPA, GDPR and PCI DSS obligations for databases, apply data minimisation, masking and retention and respond to a suspected data breach. Let's get started.

**Scene 2**

> On-screen: Why Auditing Matters

Next: Why Auditing Matters. ' Auditing answers it. Regulators also require organisations to protect and account for personal data. The table on screen covers PostgreSQL logs, pgaudit extension, Trigger-based audit tables and Cloud audit logs.

**Scene 3**

> On-screen: Configuring Logging

Now let's talk about Configuring Logging. Follow along with the example on screen. Be careful: Logging every SELECT can expose sensitive data in logs and generate huge volumes. Log what you need, protect log access and ship logs to a secure, central system.

**Scene 4**

> On-screen: Regulations & Standards

Moving on to Regulations and Standards. The table on screen covers Nigeria Data Protection Act, GDPR, PCI DSS and CBN guidelines. Did you know: Under the NDPA, organisations must notify the Nigeria Data Protection Commission (NDPC) of certain personal data breaches within 72 hours. DBAs often provide the evidence needed to assess impact.

**Scene 5**

> On-screen: Data Minimisation, Masking & Retention

Let's look at Data Minimisation, Masking and Retention. Follow along with the example on screen. Key points to remember. One: Collect only what you need. Two: Mask data in non-production. Three: Use views that show partial data. Four: Define retention periods; delete or anonymise when expired.

**Scene 6**

> On-screen: Breach Response Basics

Next: Breach Response Basics. Here are the key steps. One: Contain. Two: Preserve evidence. Three: Assess. Four: Notify. In the industry: DBAs in banks and fintechs work closely with security, compliance and audit teams. Being able to produce clear evidence from logs is a highly valued skill.

**Scene 7**

> On-screen: Class Work & Practical · Compliance pack

In class, you'll do a quick activity: Classify the columns. Then it's your turn with the practical: Compliance pack. You'll enable connection, DDL and slow-query logging, create masked views for support staff and write a masking script that creates a safe copy of your data. What you'll submit: logging config, masked views, masking script, retention procedure and breach runbook.

**Scene 8**

> On-screen: Recap · Next: Module 6 — Indexing Strategies, Query Execution Plans & Performance Tuning.

Let's recap. Today we covered auditing sources, logging configuration, regulations, minimisation, masking and retention and breach response. Remember: log what you need, protect logs, mask non-production data and know NDPA breach timelines. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 6, Indexing Strategies, Query Execution Plans and Performance Tuning. See you there!

## Module 6: (Advance Tier): Indexing Strategies, Query Execution Plans & Performance Tuning

### M6-L1 — How Indexes Work & Indexing Strategies

*8 scenes · ~426 words · ~2:50 min*

**Scene 1**

> On-screen: Module 6 · Lesson 1 · How Indexes Work & Indexing Strategies · B-tree, composite, partial, expression and GIN indexes

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 6, Lesson 1: How Indexes Work and Indexing Strategies — B-tree, composite, partial, expression and GIN indexes. By the end of this lesson, you'll be able to explain how a B-tree index speeds up lookups, design single-column, composite and covering indexes, use partial, expression, GIN and BRIN indexes and understand the cost of indexes on writes. Let's get started.

**Scene 2**

> On-screen: Why Indexes?

Now let's talk about Why Indexes. Without an index, finding one customer among 10 million rows means reading every row — a sequential scan. An index is like the index at the back of a textbook: it points straight to the right pages. Good indexing often turns a 5-second query into 5 milliseconds. The table on screen covers B-tree, Hash, GIN and GiST or SP-GiST.

**Scene 3**

> On-screen: Single & Composite Indexes

Moving on to Single and Composite Indexes. Follow along with the example on screen. Pro tip: Column order matters in composite indexes: put equality-filtered columns first, then range or sort columns (the 'leftmost prefix' rule).

**Scene 4**

> On-screen: Partial, Expression & Covering Indexes

Let's look at Partial, Expression and Covering Indexes. Follow along with the example on screen. Did you know: Partial indexes can be tiny compared to full ones. If only 1% of payments are pending, an index on just those rows is ~100× smaller and faster to maintain.

**Scene 5**

> On-screen: GIN, BRIN & Full-Text

Next: GIN, BRIN and Full-Text. Follow along with the example on screen. Pro tip: For 'contains' searches like ILIKE '%rice%', a B-tree won't help. Use the pg_trgm extension with a GIN trigram index.

**Scene 6**

> On-screen: The Cost of Indexes

Now let's talk about The Cost of Indexes. The table on screen covers Slower writes, Storage, Memory pressure and Maintenance. Be careful: Don't index every column 'just in case'. In the industry: Missing foreign-key indexes and unused duplicate indexes are among the first things a DBA checks when called in to fix a slow database.

**Scene 7**

> On-screen: Class Work & Practical · Indexing lab

In class, you'll do a quick activity: Which index?. Then it's your turn with the practical: Indexing lab. You'll generate 1 million+ order rows with generate_series, time 5 key queries with no extra indexes and add appropriate single, composite, partial and expression indexes. What you'll submit: indexing.sql, a before or after timing table and a short analysis.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Reading Query Execution Plans.

Let's recap. Today we covered why indexes, single and composite, partial, expression and covering, GIN, BRIN and full-text and index costs. Remember: index foreign keys, equality columns first and drop unused indexes. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Reading Query Execution Plans. See you there!

### M6-L2 — Reading Query Execution Plans

*8 scenes · ~411 words · ~2:44 min*

**Scene 1**

> On-screen: Module 6 · Lesson 2 · Reading Query Execution Plans · EXPLAIN and EXPLAIN ANALYZE in practice

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 6, Lesson 2: Reading Query Execution Plans — EXPLAIN and EXPLAIN ANALYZE in practice. By the end of this lesson, you'll be able to run EXPLAIN and EXPLAIN ANALYZE safely, identify scan and join node types, spot estimate errors and expensive nodes and use statistics to help the planner. Let's get started.

**Scene 2**

> On-screen: What Is a Query Plan?

Moving on to What Is a Query Plan. Before running a query, PostgreSQL's planner chooses how: which indexes, which join method, which order. EXPLAIN shows that plan; EXPLAIN ANALYZE runs the query and shows what actually happened. It's the single most important performance tool you'll use.

**Scene 3**

> On-screen: Scan Types

Let's look at Scan Types. The table on screen covers Seq Scan, Index Scan, Index Only Scan and Bitmap Index or Heap Scan. Pro tip: A Seq Scan isn't automatically wrong. If the query needs 60% of the table, reading it all is faster than jumping around an index.

**Scene 4**

> On-screen: Join & Other Nodes

Next: Join and Other Nodes. The table on screen covers Nested Loop, Hash Join, Merge Join and Sort. Did you know: 'Sort Method: external merge Disk: 120MB' means the sort spilled to disk because work_mem was too small — a common cause of slow reports.

**Scene 5**

> On-screen: Reading Estimates vs Actuals

Now let's talk about Reading Estimates versus Actuals. Follow along with the example on screen. Key points to remember. One: cost equals startup..total. Two: rows equals. Three: loops equals. Four: Buffers.

**Scene 6**

> On-screen: Using EXPLAIN Safely

Moving on to Using EXPLAIN Safely. The table on screen covers explain.depesz.com, explain.dalibo.com, pgMustard and auto_explain extension. Be careful: EXPLAIN ANALYZE actually executes the query. For UPDATE or DELETE, wrap it: BEGIN; EXPLAIN ANALYZE UPDATE …; ROLLBACK; — and be careful on production. In the industry: ' is a classic senior database interview question. Practise narrating plans out loud.

**Scene 7**

> On-screen: Class Work & Practical · Plan analysis report

In class, you'll do a quick activity: Plan reading. Then it's your turn with the practical: Plan analysis report. You'll pick 5 slow queries from your 1M-row dataset, capture EXPLAIN and visualise them in explain.dalibo.com or depesz. What you'll submit: before or after plans and a written analysis.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Query Optimisation & Eliminating N+1.

Let's recap. Today we covered query plans, scan types, join and other nodes, estimates versus actuals and using EXPLAIN safely. Remember: compare estimated versus actual rows, seq Scan isn't always bad and roll back EXPLAIN ANALYZE writes. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Query Optimisation and Eliminating N+1. See you there!

### M6-L3 — Query Optimisation & Eliminating N+1

*8 scenes · ~365 words · ~2:26 min*

**Scene 1**

> On-screen: Module 6 · Lesson 3 · Query Optimisation & Eliminating N+1 · Rewriting queries and fixing application access patterns

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 6, Lesson 3: Query Optimisation and Eliminating N+1 — rewriting queries and fixing application access patterns. By the end of this lesson, you'll be able to identify and fix N+1 query patterns, write sargable conditions that use indexes, optimise pagination, aggregation and joins and find the slowest queries with pg_stat_statements. Let's get started.

**Scene 2**

> On-screen: The N+1 Problem

Let's look at The N+1 Problem. N+1 happens when an app runs one query to get a list, then one more query per item. Each is fast alone, but together they make pages crawl — especially over slower networks.

**Scene 3**

> On-screen: Detecting N+1

Next: Detecting N+1. Key points to remember. One: ORM logging shows dozens of near-identical queries per request. Two: pg_stat_statements. Three: APM tools. Four: ORM fixes.

**Scene 4**

> On-screen: Sargable Queries

Now let's talk about Sargable Queries. The table on screen covers WHERE date, WHERE lower, WHERE amount_kobo or 100 > 5000 and WHERE phone LIKE '%4567'. Did you know: 'Sargable' comes from 'Search ARGument ABLE' — a condition the database can satisfy with an index seek.

**Scene 5**

> On-screen: Common Optimisations

Moving on to Common Optimisations. The table on screen covers Deep OFFSET pagination, SELECT * over wide rows, COUNT and OR across different columns. Be careful: Optimise based on evidence. Measure with EXPLAIN ANALYZE and real data volumes — guesses often target the wrong query.

**Scene 6**

> On-screen: Finding Slow Queries

Let's look at Finding Slow Queries. Follow along with the example on screen. In the industry: Fixing the top 5 queries by total time usually delivers most of the gains.

**Scene 7**

> On-screen: Class Work & Practical · Optimisation sprint

In class, you'll do a quick activity: Make it sargable. Then it's your turn with the practical: Optimisation sprint. You'll write a small script, enable pg_stat_statements and run a workload against your dataset and identify the top 5 queries by total time. What you'll submit: scripts, pg_stat_statements output and an optimisation report.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Maintenance, VACUUM & Monitoring.

Let's recap. Today we covered the N+1 problem, detecting N+1, sargable queries, common optimisations and finding slow queries. Remember: eager load related data, keep conditions sargable and work the top of pg_stat_statements. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Maintenance, VACUUM and Monitoring. See you there!

### M6-L4 — Maintenance, VACUUM & Monitoring

*8 scenes · ~428 words · ~2:51 min*

**Scene 1**

> On-screen: Module 6 · Lesson 4 · Maintenance, VACUUM & Monitoring · Keeping a busy database healthy

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 6, Lesson 4: Maintenance, VACUUM and Monitoring — keeping a busy database healthy. By the end of this lesson, you'll be able to explain MVCC, dead tuples and VACUUM, tune autovacuum and handle bloat, use connection pooling and monitor key database health metrics. Let's get started.

**Scene 2**

> On-screen: MVCC & Dead Tuples

Next: MVCC and Dead Tuples. When PostgreSQL updates or deletes a row, it doesn't overwrite it — it creates a new version and marks the old one as dead (MVCC). VACUUM cleans up dead rows so space can be reused. Without it, tables bloat and queries slow down. The table on screen covers VACUUM, VACUUM ANALYZE, VACUUM FULL and Autovacuum.

**Scene 3**

> On-screen: Autovacuum & Bloat

Now let's talk about Autovacuum and Bloat. Follow along with the example on screen. Be careful: Avoid VACUUM FULL on busy production tables — it locks the table. Use pg_repack to remove bloat online instead.

**Scene 4**

> On-screen: Connection Management

Moving on to Connection Management. Key points to remember. One: Each PostgreSQL connection is a process using memory. Two: Serverless functions and autoscaled apps can open connections rapidly. Three: Use a pooler. Four: Transaction pooling mode suits most web apps. Did you know: 'Too many connections' errors during traffic spikes are often fixed with a connection pooler rather than a bigger server.

**Scene 5**

> On-screen: Key Metrics to Monitor

Let's look at Key Metrics to Monitor. Follow along with the example on screen. The table on screen covers CPU, memory, disk I or O, free disk, Active connections, Cache hit ratio and Slow queries or p95 latency.

**Scene 6**

> On-screen: Monitoring Tools & Tuning Basics

Next: Monitoring Tools and Tuning Basics. Key points to remember. One: shared_buffers ~25% of RAM. Two: effective_cache_size ~50 to 75% of RAM. Three: work_mem. Four: random_page_cost lower. In the industry: On-call DBAs live by their dashboards and alerts. Knowing what 'normal' looks like for your database is how you catch problems before customers do.

**Scene 7**

> On-screen: Class Work & Practical · Health check toolkit

In class, you'll do a quick activity: Watch bloat happen. Then it's your turn with the practical: Health check toolkit. You'll write a health-check SQL script, tune autovacuum for one busy table and set up PgBouncer. What you'll submit: health_check.sql, config notes, screenshots and maintenance checklist.

**Scene 8**

> On-screen: Recap · Next: Module 7 — Migrations, Backups, High Availability & Production Database Capstone.

Let's recap. Today we covered MVCC and dead tuples, autovacuum and bloat, connection pooling, key metrics and monitoring and tuning. Remember: avoid VACUUM FULL on busy tables, use a connection pooler and change one setting at a time. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Module 7, Migrations, Backups, High Availability and Production Database Capstone. See you there!

## Module 7: (Advance Tier): Migrations, Backups, High Availability & Production Database Capstone

### M7-L1 — Schema Migrations & Zero-Downtime Changes

*8 scenes · ~474 words · ~3:10 min*

**Scene 1**

> On-screen: Module 7 · Lesson 1 · Schema Migrations & Zero-Downtime Changes · Changing production schemas safely

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 7, Lesson 1: Schema Migrations and Zero-Downtime Changes — changing production schemas safely. By the end of this lesson, you'll be able to manage schema changes with versioned migrations, use migration tools in a CI or CD workflow, apply the expand-and-contract pattern and avoid locking pitfalls on large tables. Let's get started.

**Scene 2**

> On-screen: Why Migrations?

Now let's talk about Why Migrations. Running ALTER TABLE by hand on production is how outages happen. Migrations are versioned, reviewed SQL files applied in order to every environment — dev, staging, production — so the schema is reproducible and every change is tracked in Git. The table on screen covers Flyway or Liquibase, Supabase CLI migrations, Prisma Migrate or Drizzle Kit and Alembic.

**Scene 3**

> On-screen: Migration Workflow

Moving on to Migration Workflow. Follow along with the example on screen. Pro tip: Never edit a migration that has already run in production. Write a new migration to change things — history must stay reproducible.

**Scene 4**

> On-screen: Expand & Contract

Let's look at Expand and Contract. Here are the key steps. One: Expand. Two: Deploy app code that writes to both old and new. Three: Backfill. Four: Switch reads to the new column; verify. Did you know: Renaming a column in one step breaks any running app version still using the old name. Expand-and-contract lets old and new app versions run side by side during deployment.

**Scene 5**

> On-screen: Locking Pitfalls

Next: Locking Pitfalls. Follow along with the example on screen. The table on screen covers CREATE INDEX on a big table, ADD COLUMN … NOT NULL with volatile default, ADD FOREIGN KEY or CHECK and ALTER COLUMN TYPE. Be careful: A migration waiting for a lock blocks every query behind it. Always set lock_timeout so a stuck migration fails fast instead of freezing your app.

**Scene 6**

> On-screen: Rollbacks & Safety Nets

Now let's talk about Rollbacks and Safety Nets. Key points to remember. One: Prefer forward fixes; write down-migrations only where meaningful. Two: Take a backup or snapshot before risky migrations. Three: Run migrations in transactions where possible. Four: Test against production-sized data to catch slow migrations. In the industry: ' is a favourite senior interview question. Expand-and-contract is the answer they're looking for.

**Scene 7**

> On-screen: Class Work & Practical · Migration pipeline

In class, you'll do a quick activity: Plan the change. Then it's your turn with the practical: Migration pipeline. You'll convert your project schema into versioned migrations with a tool, add 3 new migrations and run a batched backfill script. What you'll submit: migrations folder, CI workflow file, backfill script and migration rules.

**Scene 8**

> On-screen: Recap · Next: Lesson 2 — Backups, Restores & Point-in-Time Recovery.

Let's recap. Today we covered why migrations, migration workflow, expand and contract, locking pitfalls and rollbacks and safety nets. Remember: never edit applied migrations, CREATE INDEX CONCURRENTLY and always set lock_timeout. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Backups, Restores and Point-in-Time Recovery. See you there!

### M7-L2 — Backups, Restores & Point-in-Time Recovery

*8 scenes · ~426 words · ~2:50 min*

**Scene 1**

> On-screen: Module 7 · Lesson 2 · Backups, Restores & Point-in-Time Recovery · Making sure data can always be recovered

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 7, Lesson 2: Backups, Restores and Point-in-Time Recovery — making sure data can always be recovered. By the end of this lesson, you'll be able to compare logical and physical backups, use pg_dump and pg_restore, explain WAL archiving and point-in-time recovery and define RPO or RTO and test restores. Let's get started.

**Scene 2**

> On-screen: Backups Are a Promise

Moving on to Backups Are a Promise. Hardware fails, people run DELETE without WHERE, ransomware happens. A backup is only real if you've successfully restored it. ' The table on screen covers RPO, RTO and 3 to 2-1 rule.

**Scene 3**

> On-screen: Logical Backups (pg_dump)

Let's look at Logical Backups (pg_dump). Follow along with the example on screen. Pro tip: pg_dump is great for smaller databases, migrations between versions and copying single tables. For large production databases, physical backups with WAL are faster to restore.

**Scene 4**

> On-screen: Physical Backups & PITR

Next: Physical Backups and PITR. Follow along with the example on screen. Key points to remember. One: Physical backup equals copy of the data files. Two: WAL archiving continuously saves every change after the base backup. Three: Point-in-Time Recovery. Four: Example.

**Scene 5**

> On-screen: Backup Strategy

Now let's talk about Backup Strategy. The table on screen covers Full physical backup, WAL archiving, Logical dumps and Retention. Did you know: Many companies have discovered during a disaster that backups had been silently failing for months. Monitoring backup jobs and testing restores is non-negotiable.

**Scene 6**

> On-screen: Disaster Recovery Runbook

Moving on to Disaster Recovery Runbook. Here are the key steps. One: Declare the incident and stop further damage. Two: Identify the recovery point. Three: Restore to a new instance. Four: Verify data. In the industry: Regulators and auditors (for example for banks and payment companies) ask for evidence of tested backups and documented recovery times. DBAs produce that evidence.

**Scene 7**

> On-screen: Class Work & Practical · Backup and restore drill

In class, you'll do a quick activity: Set the targets. Then it's your turn with the practical: Backup and restore drill. You'll take a custom-format pg_dump of your project database, restore it into a new database and verify row counts and simulate an accidental DELETE and recover the rows from the dump. What you'll submit: backup script, restore evidence (screenshots or counts) and DR runbook.

**Scene 8**

> On-screen: Recap · Next: Lesson 3 — Replication, High Availability & Managed Databases.

Let's recap. Today we covered RPO and RTO, pg_dump and pg_restore, physical backups and PITR, backup strategy and DR runbook. Remember: A backup isn't real until restored, restore to a new instance first and isolate and encrypt backups. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Replication, High Availability and Managed Databases. See you there!

### M7-L3 — Replication, High Availability & Managed Databases

*8 scenes · ~440 words · ~2:56 min*

**Scene 1**

> On-screen: Module 7 · Lesson 3 · Replication, High Availability & Managed Databases · Keeping databases online and scaling reads

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 7, Lesson 3: Replication, High Availability and Managed Databases — keeping databases online and scaling reads. By the end of this lesson, you'll be able to explain streaming and logical replication, compare synchronous and asynchronous replication, describe failover and HA architectures and choose between self-managed and managed databases. Let's get started.

**Scene 2**

> On-screen: Why Replication?

Let's look at Why Replication. A single database server is a single point of failure. Replication keeps copies of data on other servers — for failover when the primary dies, for spreading read traffic, and for keeping a copy in another region. The table on screen covers Streaming, Logical, Synchronous and Asynchronous.

**Scene 3**

> On-screen: Read Replicas & Replication Lag

Next: Read Replicas and Replication Lag. Follow along with the example on screen. Key points to remember. One: Send reports and analytics to replicas to protect the primary. Two: Replicas are read-only. Three: Async replicas can lag. Four: Read your own writes from the primary when freshness matters.

**Scene 4**

> On-screen: High Availability & Failover

Now let's talk about High Availability and Failover. Follow along with the example on screen. Did you know: Several major cloud providers now operate data centre regions in Africa (for example Johannesburg and Cape Town), and local providers operate Lagos data centres — useful for latency and data residency requirements.

**Scene 5**

> On-screen: Managed vs Self-Managed

Moving on to Managed versus Self-Managed. The table on screen covers AWS RDS or Aurora, Google Cloud SQL or AlloyDB, Azure Database for PostgreSQL and Supabase or Neon. Pro tip: Most startups should start on a managed service. Self-managing PostgreSQL in production requires real DBA capacity — that's often why companies hire you.

**Scene 6**

> On-screen: Scaling Beyond One Primary

Let's look at Scaling Beyond One Primary. The table on screen covers Vertical scaling, Read replicas, Table partitioning and Caching. In the industry: Fast-growing Nigerian fintechs often move from a single database to replicas, partitioning and HA clusters as transaction volumes explode — exactly the work senior DBAs lead.

**Scene 7**

> On-screen: Class Work & Practical · Replication lab

In class, you'll do a quick activity: Design the architecture. Then it's your turn with the practical: Replication lab. You'll using Docker, set up a primary and a streaming replica, insert data on the primary and confirm it appears on the replica and measure replication lag under a bulk insert. What you'll submit: docker-compose file, lab screenshots and recommendation document.

**Scene 8**

> On-screen: Recap · Next: Lesson 4 — Capstone: Production Database Deployment.

Let's recap. Today we covered replication types, read replicas and lag, HA and failover, managed versus self-managed and scaling techniques. Remember: read your own writes from primary, use proven HA tools and start managed. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Capstone: Production Database Deployment. See you there!

### M7-L4 — Capstone: Production Database Deployment

*8 scenes · ~435 words · ~2:54 min*

**Scene 1**

> On-screen: Module 7 · Lesson 4 · Capstone: Production Database Deployment · Design, secure, tune and operate a complete database

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 7, Lesson 4: Capstone: Production Database Deployment — design, secure, tune and operate a complete database. By the end of this lesson, you'll be able to deliver a production-ready PostgreSQL database end to end, combine modelling, SQL, security, performance and operations, document and present engineering decisions and demonstrate recovery and operational readiness. Let's get started.

**Scene 2**

> On-screen: Capstone Brief

Next: Capstone Brief. Choose one product: (A) a school results and fees portal for a group of Abuja schools, (B) a multi-vendor marketplace for Lagos traders, or (C) a health clinic booking and records system. Build its database as if it's going live next month. The table on screen covers Design, Logic, Security and Performance.

**Scene 3**

> On-screen: Milestones

Now let's talk about Milestones. Here are the key steps. One: Week 1. Two: Week 2. Three: Week 3. Four: Week 4. Pro tip: Treat each milestone as a pull request. Reviewers (and future employers) can see how the project evolved.

**Scene 4**

> On-screen: Required Evidence

Moving on to Required Evidence. Key points to remember. One: ERD image and design decisions document. Two: migrations or folder applied by CI to a test database. Three: RLS test script proving cross-user access is blocked. Four: Before or after EXPLAIN plans for 5 key queries. Be careful: Never commit real credentials. Use environment variables and GitHub secrets, and use fictional seed data only.

**Scene 5**

> On-screen: Assessment Criteria

Let's look at Assessment Criteria. The table on screen covers Schema design and integrity, SQL quality, Security and Performance evidence. Did you know: A capstone covering design, security, performance and operations mirrors the full scope of a real DBA role — far more convincing than isolated exercises.

**Scene 6**

> On-screen: Presenting Your Capstone

Next: Presenting Your Capstone. For example: 1. Product and key requirements (1 min) 2. ERD and design decisions (2 min) 3. Security: roles, RLS demo (2 min) 4. 4s to 8ms with plan comparison (2 min) 5. In the industry: ' Build those stories into your capstone.

**Scene 7**

> On-screen: Class Work & Practical · Capstone submission

In class, you'll do a quick activity: Peer security review. Then it's your turn with the practical: Capstone submission. You'll complete all milestones and required evidence, deploy to a managed PostgreSQL service via migrations and run and document a restore test. What you'll submit: gitHub repo with all evidence, deployed database (screenshots) and recorded presentation.

**Scene 8**

> On-screen: Recap · Next: Lesson 5 — Your Database Engineering Career.

Let's recap. Today we covered capstone brief, milestones, required evidence, assessment criteria and presenting. Remember: milestones as pull requests, never commit secrets and tell before or after stories. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. Up next: Your Database Engineering Career. See you there!

### M7-L5 — Your Database Engineering Career

*8 scenes · ~451 words · ~3:00 min*

**Scene 1**

> On-screen: Module 7 · Lesson 5 · Your Database Engineering Career · Roles, certifications, portfolio and job search

Hi, I'm [PRESENTER NAME], your DGG Academy tutor for Database Engineering and Administration. Welcome to Module 7, Lesson 5: Your Database Engineering Career — roles, certifications, portfolio and job search. By the end of this lesson, you'll be able to compare database career paths, choose certifications and next skills, build a portfolio and CV that get interviews and prepare for database interviews. Let's get started.

**Scene 2**

> On-screen: Career Paths

Now let's talk about Career Paths. Database skills sit at the heart of every software system, so they open many doors: specialist DBA roles, backend engineering, data engineering and reliability engineering — locally and remotely. The table on screen covers Junior DBA or Database Support, SQL or Database Developer, Database Administrator and Data Engineer.

**Scene 3**

> On-screen: Rough Pay Ranges (2026)

Moving on to Rough Pay Ranges (2026). The table on screen covers Junior or entry, Mid-level and Senior. Be careful: These are rough estimates that vary widely by company, sector (banks versus startups), location and skills. Check current job posts and salary surveys before negotiating.

**Scene 4**

> On-screen: Certifications & Next Skills

Let's look at Certifications and Next Skills. The table on screen covers EDB PostgreSQL Associate or Professional, AWS Certified Database or Cloud certs, Oracle Database SQL or OCA and Microsoft SQL Server or Azure SQL. Pro tip: Certifications help you pass CV filters; projects and interview performance get you hired. Pair one certification with your capstone.

**Scene 5**

> On-screen: Portfolio, CV & Job Search

Next: Portfolio, CV and Job Search. Key points to remember. One: GitHub. Two: Pinned READMEs with diagrams and before or after metrics. Three: CV bullets with results. Four: LinkedIn headline. Did you know: Many Nigerian DBAs start in bank IT support or as SQL report developers, then grow into DBA roles — internal moves are a common path.

**Scene 6**

> On-screen: Interview Preparation

Now let's talk about Interview Preparation. The table on screen covers SQL test, Schema design, Performance and Operations. In the industry: ' Your capstone drills (restore tests, RLS fixes) give you honest stories to tell.

**Scene 7**

> On-screen: Class Work & Practical · Career launch pack

In class, you'll do a quick activity: Mock interview. Then it's your turn with the practical: Career launch pack. You'll polish your GitHub portfolio with 3 pinned projects, rewrite your CV with 6 result-focused database bullets and update your LinkedIn headline and About section. What you'll submit: portfolio link, CV, LinkedIn screenshot, certification plan and application tracker.

**Scene 8**

> On-screen: Recap

Let's recap. Today we covered career paths, pay ranges, certifications and next skills, portfolio and job search and interview preparation. Remember: results-focused CV bullets, one certification plus capstone and pay figures are rough estimates. Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding. And that's the end of the course. Congratulations! Submit your capstone and claim your DGG Academy certificate. I'm proud of the work you've done. See you at the top!
