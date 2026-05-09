---
theme: default
title: "GraphQL: Ask for Exactly What You Need"
author: Abbott Ubeine
colorSchema: dark
highlighter: shiki
lineNumbers: false
transition: slide-left
drawings:
  persist: false
mdc: true
---

# GraphQL

<br>

**Programming Languages — Emerging Language Presentation**

Abbott Tubeine · Spring 2026

<!--
Welcome everyone. Today I'm presenting on GraphQL — a query language I chose as my emerging language for this course. I'll start with the problem it was built to solve, walk through its core features, and show you how I applied it in a real project.
-->

---
layout: section
---

# Part 1
## The Problem GraphQL Was Born to Solve

---
layout: two-cols
---

## How REST APIs Work

You have a course dashboard. You need:
- The course title
- The instructor's name
- How many modules it has

So you call `/api/courses/123`

::right::

```json
{
  "_id": "course-123",
  "title": "Intro to Biblical Hermeneutics",
  "price": 49.99,
  "publicationStatus": "published",
  "slug": { "current": "intro-to-biblical-hermeneutics" },
  "createdAt": "2024-01-15T00:00:00Z",
  "updatedAt": "2026-01-03T00:00:00Z",
  "description": "A deep dive into the...",
  "previewVideoUrl": "https://...",
  "instructor": {
    "_id": "inst-1",
    "name": "Dr. Marcus Webb",
    "bio": "Dr. Webb holds a PhD in...",
    "photo": { "asset": { "_ref": "..." } },
    "email": "...",
    "socialLinks": [...]
  },
  "category": { ... },
  "modules": [ ... 50 fields each ... ]
}
```

<!--
Here's the classic REST situation. You want 3 fields from a course. REST gives you... everything. This is called over-fetching.
-->

---
layout: two-cols
---

## Two Classic REST Problems

### Over-fetching
Server returns way more data than the client needs

- Wastes bandwidth
- Larger payloads
- Client has to filter

<br>

### Under-fetching
One endpoint isn't enough — you need multiple trips

<v-click>

```
GET /courses/123
GET /courses/123/instructor
GET /courses/123/modules
GET /courses/123/enrollments
```

Each request adds latency. The "**N+1 problem**."

</v-click>

::right::

<v-click>

### The REST Mismatch

```
What you need:        What REST gives you:
─────────────────     ────────────────────
title          ✓      title               ✓
instructor.name✓      instructor.name     ✓
moduleCount    ✓      instructor.bio      ✗
                      instructor.photo    ✗
                      instructor.email    ✗
                      price               ✗
                      slug                ✗
                      createdAt           ✗
                      updatedAt           ✗
                      description         ✗
                      previewVideoUrl     ✗
                      ... 30 more fields  ✗
```

</v-click>

<!--
Two classic problems: getting too much data, or having to make multiple requests to get enough data. Facebook engineers hit both of these hard in 2012 when building the Facebook mobile app.
-->

---
layout: statement
---

# What if the **client** could specify exactly what data it needs — and the server responded with precisely that?

<!--
This is the core insight of GraphQL. Flip the control. Let the client drive the query.
-->

---
layout: section
---

# Part 2
## What Is GraphQL?

---

## GraphQL: A Language, Not a Library

<v-clicks>

- Created at **Facebook in 2012** to power the Facebook mobile app
- Open-sourced in **2015**
- Now maintained by the **GraphQL Foundation** (Linux Foundation)
- Used at: GitHub, Twitter, Shopify, Netflix, Airbnb, PayPal

</v-clicks>

<v-click>

<br>

> **GraphQL is a query language for your API, and a server-side runtime for executing those queries using a type system you define.**
>
> — graphql.org

</v-click>

<v-click>

<br>

Key distinction: GraphQL is a **specification**, not an implementation.  
Any server in any language can implement it.

</v-click>

<!--
GraphQL is not a database query language like SQL. It's a query language for APIs — a specification for how clients ask servers for data. Facebook built it because REST wasn't meeting the demands of their complex mobile app data needs.
-->

---
layout: section
---

# Part 3
## Core Features of the Language

---
layout: two-cols
---

## Feature 1: Declarative Queries

You describe the **shape** of the data you want.
The response matches that shape **exactly**.

```graphql
query GetCoursePreview {
  Course(id: "course-123") {
    title
    instructor {
      name
    }
    modules {
      title
    }
  }
}
```

::right::

<v-click>

Response — nothing more, nothing less:

```json
{
  "data": {
    "Course": {
      "title": "Intro to Biblical Hermaneutics",
      "instructor": {
        "name": "Dr. Marcus Webb"
      },
      "modules": [
        { "title": "Week 1: Foundations" },
        { "title": "Week 2: Posture" }
      ]
    }
  }
}
```

</v-click>

<!--
This is the core power. I describe exactly what I want using the same structure as the response. No filtering on the client. No wasted bytes over the network. The query IS the response shape.
-->

---
layout: two-cols
---

## Feature 2: The Type System

GraphQL APIs are defined by a **Schema** written in SDL  
(Schema Definition Language)

```graphql
type Course {
  _id: ID!
  title: String!
  price: Float
  publicationStatus: String
  description: String
  instructor: Instructor
  modules: [Module!]
  category: Category!
}

type Instructor {
  _id: ID!
  name: String!
  bio: String
}

type Module {
  _id: ID!
  title: String!
  lessons: [Lesson!]
}
```

::right::

<v-click>

### Why Types Matter

- `!` means **non-nullable** — server guarantees this field exists
- Arrays like `[Module!]` define lists
- Every field has a known type before runtime

</v-click>

<v-click>

<br>

### The Schema is a Contract

```graphql
type Query {
  allCourse: [Course]
  Course(id: ID!): Course
}

type Mutation {
  createCourse(input: CourseInput!): Course
  deleteCourse(id: ID!): Boolean
}
```

The schema defines **everything** the API can do.  
Client and server both live by it.

</v-click>

<!--
The type system is one of GraphQL's greatest strengths. Before you even run a query, you can validate it against the schema. IDEs can autocomplete. Tools can generate TypeScript types from it. It's a living contract.
-->

---

## Feature 3: The Three Operations

<div class="grid grid-cols-3 gap-6 mt-4">

<div>

### Query
**Read** data

```graphql
query GetLessons {
  allLesson {
    _id
    title
    duration
    videoUrl
  }
}
```

Used for fetching.  
Safe, idempotent.

</div>

<div>

### Mutation
**Write** data

```graphql
mutation CreateLesson {
  createLesson(input: {
    title: "Week 1"
    duration: 25
    videoUrl: "https://..."
  }) {
    _id
    title
  }
}
```

For create, update, delete.

</div>

<div>

### Subscription
**Real-time** data

```graphql
subscription OnNewEnrollment {
  newEnrollment {
    student {
      firstName
    }
    course {
      title
    }
  }
}
```

WebSocket-based live updates.

</div>

</div>

<!--
GraphQL has exactly three operation types. Queries for reading, mutations for writing, and subscriptions for real-time data streams. Each is clearly labeled — no more guessing whether a POST endpoint modifies state or not.
-->

---
layout: two-cols
---

## Feature 4: Introspection

GraphQL APIs are **self-documenting**.

Any client can ask the API what operations and types it supports — at runtime.

```graphql
{
  __schema {
    types {
      name
      fields {
        name
        type {
          name
        }
      }
    }
  }
}
```

::right::

<v-click>

### Why This Is Powerful

- Tools like **GraphiQL** and the **Sanity Vision tool** use introspection to provide autocomplete
- No need to read separate API docs
- Type generation tools (`graphql-codegen`) use it to produce TypeScript types automatically

</v-click>

<v-click>

<br>

```json
{
  "__schema": {
    "types": [
      { "name": "Course" },
      { "name": "Module" },
      { "name": "Lesson" },
      { "name": "Instructor" },
      { "name": "Query" },
      { "name": "Mutation" }
    ]
  }
}
```

</v-click>

<!--
Introspection is what makes the ecosystem feel magical. Once I deployed my GraphQL schema, any compatible client could discover all 18 types in my schema without reading a single line of documentation.
-->

---
layout: two-cols
---

## Feature 5: Single Endpoint

REST has many endpoints:
```
GET  /courses
GET  /courses/:id
GET  /courses/:id/modules
GET  /instructors/:id
POST /courses
PUT  /courses/:id
DELETE /courses/:id
```

<v-click>

GraphQL has **one**:
```
POST /graphql
```

The query body defines what you get.

</v-click>

::right::

<v-click>

### Fetch a Course, Its Modules, and Instructor — One Request

```graphql
query Dashboard {
  allCourse(
    where: { publicationStatus: { eq: "published" } }
    limit: 10
    sort: [{ title: ASC }]
  ) {
    _id
    title
    price
    instructor { name }
    category { name }
    modules {
      title
      lessons { title duration }
    }
  }
}
```

In REST, this would be 3+ separate requests.

</v-click>

<!--
The single endpoint feels strange at first — how do you bookmark it? But the power is that the query body IS the routing. Filtering, sorting, pagination, and nested data all happen in a single trip.
-->

---
layout: section
---

# Part 4
## Applied: Building with Sanity + GraphQL

---
layout: two-cols
---

## The Project: Antioch LMS

A full-stack **Learning Management System** built with:

- **Next.js 15** — fullstack React framework
- **Sanity CMS** — headless content backend
- **Clerk** — authentication
- **Stripe** — payments
- **TailwindCSS** — styling

<v-click>

The problem I wanted to solve:

> To create a course, I had to log into Sanity Studio separately — a completely different interface.  
> Why not expose the same data through an **Admin Studio** right inside the dashboard?

</v-click>

::right::

<v-click>

### What I built

```
/admin/studio
├── Courses tab  → Create, read, update, delete
├── Modules tab  → With lesson multi-select picker  
└── Lessons tab  → Title, video URL, duration, etc.

All powered by GraphQL for reads
and Sanity Mutation API for writes
```

</v-click>

<!--
Antioch LMS is a real project — it's a course platform for a church ministry. The goal for this assignment was to use GraphQL as the data layer for an admin-facing content management tool.
-->

---

## How Sanity Generates a GraphQL API

Sanity has built-in GraphQL support. You define your content schema in TypeScript, then run one command:

```bash
pnpm sanity graphql deploy
```

<v-click>

Sanity inspects all 18 of my schema types and generates a complete GraphQL API:

```
✓ Deploying GraphQL API
URL: https://pcse9a9s.api.sanity.io/v2023-08-01/graphql/production/default
✓ Deployed!
```

</v-click>

<v-click>

The generated schema auto-creates two query types per document:

| Schema Type | Generated Queries |
|---|---|
| `course` | `allCourse(where, sort, limit, offset)` + `Course(id)` |
| `module` | `allModule(where, sort, limit, offset)` + `Module(id)` |
| `lesson` | `allLesson(where, sort, limit, offset)` + `Lesson(id)` |
| `student` | `allStudent(...)` + `Student(id)` |

</v-click>

<!--
This was one of the most satisfying moments of the project. I ran one CLI command, and suddenly a fully-typed, introspectable GraphQL API existed over my entire CMS schema. No hand-coding resolvers. It just worked.

One thing I had to fix: GraphQL requires all object types to be named at the top level. I had two anonymous inline objects — an address type and a quiz answer type — that I had to extract into named schema types before deploy would succeed.
-->

---
layout: two-cols
---

## The API Architecture

```
Browser (Admin Studio UI)
         │
         │ POST /api/sanity/graphql
         ▼
Next.js API Route (Server)
   - Checks admin auth (Clerk)
   - Proxies query
         │
         │ POST graphql/production/default
         ▼
Sanity GraphQL Endpoint
   - Executes query
   - Returns typed JSON
         │
         ▼
Browser renders the data
```

::right::

<v-click>

```typescript
// app/api/sanity/graphql/route.ts

const GRAPHQL_URL = 
  `https://${projectId}.api.sanity.io/
   v2023-08-01/graphql/${dataset}/default`;

export async function POST(request: NextRequest) {
  const admin = await isAdmin();  // Clerk auth check
  if (!admin) {
    return NextResponse.json(
      { errors: [{ message: "Unauthorized" }] },
      { status: 401 }
    );
  }

  const body = await request.json(); // { query, variables }

  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  return NextResponse.json(await res.json());
}
```

</v-click>

<!--
I proxied the GraphQL calls through a Next.js API route for two reasons: security (keep auth logic server-side) and to prevent CORS issues. The client sends the GraphQL query to my server, my server verifies the user is an admin, then forwards to Sanity.
-->

---
layout: two-cols
---

## Real Query: Fetching Courses in Production

From `lib/graphql-queries.ts`:

```graphql
query GetAllCourses {
  allCourse {
    _id
    title
    description
    price
    publicationStatus
    slug {
      current
    }
    instructor {
      _id
      name
    }
    category {
      _id
      name
    }
    modules {
      _id
      title
    }
  }
}
```

::right::

<v-click>

### The TypeScript fetch helper

```typescript
// lib/graphql-queries.ts

export async function gqlFetch<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T> {
  const res = await fetch("/api/sanity/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  const json = await res.json();

  if (json.errors?.length) {
    throw new Error(json.errors[0].message);
  }

  return json.data as T;
}
```

</v-click>

<v-click>

Used in the component:
```typescript
const data = await gqlFetch<{ allCourse: Course[] }>(
  GET_ALL_COURSES
);
```

</v-click>

<!--
Here's the actual query I use in production. Notice I'm asking for instructor name and category name as nested fields in a single query. In a REST API, this would have required joining data from 3 separate endpoints. GraphQL collapses it to one.
-->

---
layout: two-cols
---

## Mutations: Where GraphQL Stops

One key discovery: **Sanity's GraphQL API is read-only.**

> "Mutations are not exposed through the GraphQL API but rather through our Mutation API."
>
> — Sanity Docs

So writes go through a separate HTTP Mutation API:

```
POST https://{projectId}.api.sanity.io
     /v2023-08-01/data/mutate/{dataset}

Authorization: Bearer <write-token>
```

::right::

<v-click>

### My mutation route

```typescript
// app/api/sanity/mutations/route.ts

export async function POST(request: NextRequest) {
  const admin = await isAdmin();
  if (!admin) return unauthorized();

  const { action, documentType, id, data } =
    await request.json();

  switch (action) {
    case "create":
      return NextResponse.json(
        await adminClient.create({
          _type: documentType, ...data
        })
      );
    case "update":
      return NextResponse.json(
        await adminClient.patch(id).set(data).commit()
      );
    case "delete":
      return NextResponse.json(
        await adminClient.delete(id)
      );
  }
}
```

</v-click>

<!--
This was actually an important learning moment. I assumed GraphQL could do everything — but Sanity deliberately separates reads (GraphQL) from writes (HTTP Mutations). This is a common pattern: GraphQL for flexible reads, REST-like endpoints for transactional writes. The lesson: GraphQL doesn't always replace everything.
-->

---

## The Admin Studio: UI Powered by GraphQL

<div class="grid grid-cols-3 gap-4 mt-2">

<div class="border border-gray-600 rounded-lg p-4">

### Courses Tab
- Live list via `allCourse` query
- Status badge (published / draft / archived)
- Price, instructor, category
- Module checklist in form
- Delete with confirmation

</div>

<div class="border border-gray-600 rounded-lg p-4">

### Modules Tab
- Live list via `allModule` query
- Shows lesson count
- Lesson multi-select picker
- (Lessons fetched via GraphQL too)

</div>

<div class="border border-gray-600 rounded-lg p-4">

### Lessons Tab
- Live list via `allLesson` query
- Title, description, duration
- Video URL + Loom URL fields
- Slug auto-generated from title

</div>

</div>

<v-click>

<br>

**Every list is a live GraphQL query.** Click "Create" → form submits to mutation route → refetches via GraphQL to reflect the new state.

```
GraphQL Read → Display → User edits → Mutation Write → GraphQL Read again
```

</v-click>

<!--
The final result is a complete CRUD interface for course content, all inside the admin dashboard. The read/write split is actually clean in practice — GraphQL gives me flexible, nested reads with a great developer experience, and the mutation API handles transactional writes.
-->

---
layout: section
---

# Part 5
## What I Learned

---
layout: two-cols
---

## Key Takeaways

<v-clicks>

**1. The query IS the contract**  
There's no ambiguity about what data an endpoint returns. The query document tells you everything.

**2. Types change how you think**  
Writing the SDL schema first forced me to think about relationships clearly before writing any code.

**3. Over-fetching is a real problem**  
Once I saw REST responses carrying 40+ fields when I needed 4, I understood why Facebook invented this.

**4. One endpoint simplifies routing**  
No `/api/courses`, `/api/modules`, `/api/lessons` — just `/api/sanity/graphql` and the query body does the work.

</v-clicks>

::right::

<v-clicks>

**5. Introspection is a superpower**  
After deploying, my API was self-documented. The Sanity Vision tool could immediately autocomplete my schema.

**6. Not everything is GraphQL**  
Mutations in Sanity still use a REST-like API. Real-world systems mix patterns.

**7. Schema first = better architecture**  
The deploy failed until I extracted anonymous types. That discipline made my schema cleaner.

**8. GraphQL is a language specification**  
The same query syntax works across Sanity, GitHub API, Shopify, and any GraphQL server. Transferable skill.

</v-clicks>

<!--
These are the things that genuinely surprised me or clicked as I worked through the project. The forced schema discipline was probably the biggest architectural benefit — it made me think carefully about my data model before writing any UI code.
-->

---
layout: two-cols
---

## Challenges & Trade-offs

### What's Hard About GraphQL

<v-clicks>

**Caching is more complex**  
REST GET requests cache naturally (by URL). GraphQL POSTs need custom caching strategies.

**N+1 on the server side**  
Nested queries can cause N+1 database problems if the server doesn't implement DataLoader batching.

**Over-permissive queries**  
A client could ask for deeply nested data — without query depth limits, this can hammer your database.

**Learning curve**  
SDL syntax, resolvers, operation types, introspection — it's a lot to absorb compared to "add a route."

</v-clicks>

::right::

<v-click>

### When to Choose GraphQL vs REST

| Scenario | Better Choice |
|---|---|
| Mobile app, bandwidth-sensitive | GraphQL |
| Many different clients need different data shapes | GraphQL |
| Simple CRUD with known data shape | REST |
| Public API (caching is critical) | REST |
| Real-time data | GraphQL (Subscriptions) |
| Your team already knows REST | REST (start there) |

</v-click>

<!--
GraphQL isn't a silver bullet. The caching trade-off is real — HTTP GET caching is something REST gets for free that GraphQL has to work harder for. But for the admin dashboard use case, where I have many different views needing different subsets of the same data, GraphQL was the right call.
-->

---
layout: end
---

# Thank You

<br>

### GraphQL in One Sentence

> A typed query language that puts the client in control of the data it receives — eliminating over-fetching, under-fetching, and endpoint sprawl.

<br>

**Project:** Antioch LMS — Admin Studio powered by Sanity GraphQL  
**Endpoint:** `https://pcse9a9s.api.sanity.io/v2023-08-01/graphql/production/default`  
**Schema Types:** 18 content types, auto-generated GraphQL API

<br>

Questions?

<!--
Questions from the class.
-->

<style>
.slidev-layout.two-cols {
  gap: 3rem;
}
</style>
