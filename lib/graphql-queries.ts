export const GET_ALL_COURSES = `
  query GetAllCourses {
    allCourse {
      _id
      title
      description
      price
      publicationStatus
      slug { current }
      instructor { _id name }
      category { _id name }
      modules { _id title }
    }
  }
`;

export const GET_ALL_MODULES = `
  query GetAllModules {
    allModule {
      _id
      title
      lessons { _id title }
    }
  }
`;

export const GET_ALL_LESSONS = `
  query GetAllLessons {
    allLesson {
      _id
      title
      description
      videoUrl
      loomUrl
      duration
    }
  }
`;

export const GET_CATEGORIES = `
  query GetCategories {
    allCategory {
      _id
      name
    }
  }
`;

export const GET_INSTRUCTORS = `
  query GetInstructors {
    allInstructor {
      _id
      name
    }
  }
`;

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

export async function sanityMutate(
  action: "create" | "update" | "delete",
  documentType: string,
  data?: Record<string, unknown>,
  id?: string
) {
  const res = await fetch("/api/sanity/mutations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, documentType, id, data }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Mutation failed");
  }

  return res.json();
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
