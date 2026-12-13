# EVENTA CRM
### Smart Customer Relationship Management for Music Events

**A data-driven CRM platform designed to centralise customer information, resolve identities, manage audiences and improve marketing decisions for the music events industry.**

---

## About the Project

EVENTA is a CRM platform developed for a fictional music events company. Its purpose is to transform fragmented customer information into a centralised, structured and actionable database.

The platform integrates customer records from different sources, identifies duplicate identities, manages consent preferences and provides tools to organise marketing audiences and customer journeys.

The project focuses on three main objectives:

- **Data Integration:** Consolidate customer information from multiple sources into one central database.
- **Identity Resolution:** Detect and manage duplicate records through automated matching rules and manual review.
- **Marketing Activation:** Create customer segments, manage campaigns and simulate automated customer journeys while respecting consent preferences.

## Key Features

### 1. Customer Management
A centralised contact database providing an overview of customer profiles, lifecycle stages, contact details and interaction history.

### 2. Identity Resolution
An identity matching system that detects whether records from different sources belong to the same person.

The system implements five matching scenarios:

| Matching Rule | Behaviour |
|---|---|
| Exact normalised email | Automatic match |
| Exact phone without email | Automatic match |
| Same phone, different email | Manual review |
| Same full name | Manual review |
| No matching information | Create a new contact |

Manual review decisions can be approved or rejected through the application in the contacts tab.

### 3. Customer Segmentation
Create and manage customer segments based on customer attributes and behavioural information, helping EVENTA identify relevant audiences for marketing activities.

### 4. Campaign Management
Organise marketing campaigns, associate them with customer segments and review their potential audiences and eligibility.

### 5. Customer Journeys
Simulate automated customer journeys using entry conditions, exclusions and treatment/control groups.

### 6. Data Quality Dashboard
Monitor the quality and reliability of the customer database through six key indicators:

- Data completeness
- Email validity
- Duplicate-free rate
- Identity resolution
- Consent coverage
- Data consistency

### 7. Consent Management
Store customer consent preferences and use them when determining eligibility for marketing communications.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling and responsive design |
| Supabase | Database and backend services |
| PostgreSQL | Relational database |
| GitHub | Version control and repository |
| Vercel | Application deployment |

---

## Database Architecture

EVENTA uses a relational database in Supabase, organised around three original data sources and a centralised customer database.

### Data Sources

The application integrates three independent sources:

- **Ticketing:** Customer information from ticket purchases.
- **Website:** Information collected through website registrations.
- **Registration:** Attendee information from event registrations.

### Core Database Tables

| Table | Description |
|---|---|
| `source_ticketing` | Original ticketing records |
| `source_website` | Original website records |
| `source_registration` | Original event registration records |
| `contacts` | Centralised customer profiles |
| `contact_source_link` | Links contacts to their original source records |
| `identity_review_queue` | Records requiring manual identity verification |
| `interactions` | Customer interactions and activities |
| `consents` | Customer marketing permissions |
| `segments` | Saved customer audiences |
| `campaigns` | Marketing campaign information |
| `journeys` | Automated journey configurations |
| `journey_entries` | Customer participation in journeys |

The original source records are preserved, while the centralised contact database provides a unified view of each customer.

---

## Identity Resolution Logic

Identity resolution is one of the core components of EVENTA.

When new records are imported, the system evaluates them against existing contacts using a sequence of matching rules.

**Automatic matching** is applied when a unique exact email or phone match is found under the defined conditions.

**Manual review** is required when the system identifies potentially related records but cannot safely confirm that they belong to the same person.

If no matching information is found, a new contact is created.

This approach helps reduce duplicate customer profiles while avoiding potentially incorrect automatic merges.

---

## Data Quality

The Data Quality section provides an overview of the reliability of the database.

It evaluates six dimensions:

1. Completeness of customer information.
2. Validity of email addresses.
3. Duplicate customer records.
4. Identity resolution coverage.
5. Consent information coverage.
6. Consistency of customer data.

These indicators help identify data issues and assess the overall quality of the CRM database.

---

## Application Structure

The application is organised into the following main sections:

| Section | Purpose |
|---|---|
| Dashboard | Overview of CRM activity and key indicators |
| Contacts | Customer database and identity management |
| Interactions | Customer activity history |
| Segments | Audience creation and management |
| Campaigns | Marketing campaign planning |
| Journeys | Automated journey simulation |
| Data Quality | Database quality monitoring |


---

## AI Log

Artificial Intelligence tools, particularly ChatGPT, were used throughout the development of EVENTA as support tools for planning, technical implementation and problem-solving.

AI assistance was used for:

- **Project Planning:** Structuring the CRM architecture and translating the assignment requirements into functional components.
- **Database Design:** Supporting the design of the PostgreSQL database, table relationships and identity resolution logic.
- **SQL Development:** Drafting and reviewing SQL queries, database functions and matching rules.
- **Application Development:** Assisting with the creation of Next.js pages, React components and TypeScript functionality.
- **Debugging:** Identifying and resolving errors related to Supabase, Next.js, TypeScript and deployment.
- **Documentation:** Supporting the preparation of the README and database documentation.

I was responsible for defining the project requirements, executing SQL commands, integrating the code, testing the application, reviewing the results and making final implementation decisions.