import { defineField, defineType } from "sanity";

export const quizAnswerType = defineType({
  name: "quizAnswer",
  title: "Quiz Answer",
  type: "object",
  fields: [
    defineField({ name: "questionIndex", title: "Question Index", type: "number" }),
    defineField({ name: "selectedAnswer", title: "Selected Answer", type: "string" }),
    defineField({ name: "isCorrect", title: "Is Correct", type: "boolean" }),
  ],
});

export const quizQuestionType = defineType({
  name: "quizQuestion",
  title: "Quiz Question",
  type: "object",
  fields: [
    defineField({
      name: "question",
      title: "Question",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "questionType",
      title: "Question Type",
      type: "string",
      options: {
        list: [
          { title: "Multiple Choice", value: "multipleChoice" },
          { title: "True / False", value: "trueFalse" },
        ],
      },
      initialValue: "multipleChoice",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "options",
      title: "Options",
      type: "array",
      of: [{ type: "string" }],
      description:
        "Answer options. For True/False questions, leave empty (True/False are generated automatically).",
    }),
    defineField({
      name: "correctAnswer",
      title: "Correct Answer",
      type: "string",
      description:
        'The correct answer text. Must match one of the options exactly (or "True"/"False" for T/F questions).',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "explanation",
      title: "Explanation",
      type: "text",
      description: "Optional explanation shown after the student answers.",
    }),
  ],
  preview: {
    select: { question: "question", questionType: "questionType" },
    prepare({ question, questionType }) {
      return {
        title: question || "Untitled Question",
        subtitle: questionType === "trueFalse" ? "True / False" : "Multiple Choice",
      };
    },
  },
});

export const quizAttemptType = defineType({
  name: "quizAttempt",
  title: "Quiz Attempt",
  type: "document",
  fields: [
    defineField({
      name: "student",
      title: "Student",
      type: "reference",
      to: [{ type: "student" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "lesson",
      title: "Lesson",
      type: "reference",
      to: [{ type: "lesson" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "answers",
      title: "Answers",
      type: "array",
      of: [{ type: "quizAnswer" }],
    }),
    defineField({
      name: "score",
      title: "Score (%)",
      type: "number",
    }),
    defineField({
      name: "passed",
      title: "Passed",
      type: "boolean",
    }),
    defineField({
      name: "completedAt",
      title: "Completed At",
      type: "datetime",
    }),
  ],
  preview: {
    select: { lessonTitle: "lesson.title", score: "score", passed: "passed" },
    prepare({ lessonTitle, score, passed }) {
      return {
        title: lessonTitle || "Lesson Quiz",
        subtitle: `Score: ${score ?? 0}% — ${passed ? "Passed" : "Failed"}`,
      };
    },
  },
});
