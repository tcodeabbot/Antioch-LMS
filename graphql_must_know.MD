What was built
Sanity GraphQL deployed at https://pcse9a9s.api.sanity.io/v2023-08-01/graphql/production/default

As part of the deploy, two inline anonymous object types were lifted to proper named types (required by GraphQL):

sanity/schemaTypes/studentAddressType.ts — extracted from Student.address
quizAnswer type — extracted from QuizAttempt.answers[]
New files:

File	Purpose
app/api/sanity/graphql/route.ts	Admin-protected proxy to Sanity GraphQL endpoint
app/api/sanity/mutations/route.ts	Admin-protected create/update/delete via Sanity client
lib/graphql-queries.ts	All GQL query strings + gqlFetch() and sanityMutate() helpers
components/admin/studio/AdminStudio.tsx	Tabbed container with info banner
components/admin/studio/CoursesTab.tsx	Full CRUD — reads via GraphQL, writes via mutation API
components/admin/studio/ModulesTab.tsx	Full CRUD with multi-select lesson picker
components/admin/studio/LessonsTab.tsx	Full CRUD for lessons
app/admin/studio/page.tsx	Admin-protected page
Sidebar: "Admin Studio" link added at /admin/studio with a Clapperboard icon.

Recommended workflow in the UI: Create Lessons → group into Modules → assemble Courses. Each tab shows the live count, supports expand-to-inspect, edit, and delete.