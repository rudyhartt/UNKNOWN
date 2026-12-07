export type Reading = { title: string; author: string; url: string; note: string };
export type Video = { id: string; title: string; channel: string; url: string; sourceUrl: string; verifiedOn: string };
export type Lesson = { id: string; title: string; question: string; overview: string; concepts: string[]; video: Video; activity: string; seminar: string[]; reading: Reading };
export type Module = { id: string; stage: number; title: string; subtitle: string; description: string; outcomes: string[]; prerequisites: string[]; estimatedHours: number; assessment: {title: string; brief: string; wordCount: number; criteria: string[]}; readings: Reading[]; lessons: Lesson[] };
