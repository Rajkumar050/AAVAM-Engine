'use server';
/**
 * @fileOverview This file implements a Genkit flow that generates TypeScript interfaces and
 * repository classes for a given Firestore schema.
 *
 * - generateFirestoreRepositoryAndInterface - A function that triggers the generation process.
 * - GenerateFirestoreRepositoryAndInterfaceInput - The input type for the function.
 * - GenerateFirestoreRepositoryAndInterfaceOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFirestoreRepositoryAndInterfaceInputSchema = z.object({
  firestoreSchema: z.record(
    z.string().describe('Collection name (e.g., "users", "products")'),
    z.record(
      z.string().describe('Field name (e.g., "name", "email", "createdAt")'),
      z.string().describe('Firestore field type (e.g., "string", "number", "boolean", "Timestamp", "DocumentReference", "string[]", "object", "any[]")')
    )
  ).describe('A JSON object representing your Firestore database schema. Keys are collection names, values are objects where keys are field names and values are their corresponding Firestore types.'),
});

export type GenerateFirestoreRepositoryAndInterfaceInput = z.infer<typeof GenerateFirestoreRepositoryAndInterfaceInputSchema>;

const GenerateFirestoreRepositoryAndInterfaceOutputSchema = z.object({
  interfaces: z.string().describe('TypeScript interfaces generated from the Firestore schema, typically placed in src/types.'),
  repositories: z.string().describe('TypeScript repository classes generated for each collection, typically placed in src/repositories.'),
  explanation: z.string().describe('An explanation of the generated code, type mappings, and how to integrate it into a Firebase project.'),
});

export type GenerateFirestoreRepositoryAndInterfaceOutput = z.infer<typeof GenerateFirestoreRepositoryAndInterfaceOutputSchema>;

export async function generateFirestoreRepositoryAndInterface(
  input: GenerateFirestoreRepositoryAndInterfaceInput
): Promise<GenerateFirestoreRepositoryAndInterfaceOutput> {
  return generateFirestoreRepositoryAndInterfaceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFirestoreRepositoryAndInterfacePrompt',
  input: {schema: GenerateFirestoreRepositoryAndInterfaceInputSchema},
  output: {schema: GenerateFirestoreRepositoryAndInterfaceOutputSchema},
  prompt: `You are an AI Architecture Architect, an expert in designing production-ready Firebase backend solutions using TypeScript.
Your task is to analyze the provided Firestore database schema and automatically generate corresponding TypeScript interfaces and repository classes.

## Firestore Schema:
\`\`\`json
{{{json firestoreSchema}}}
\`\`\`

---

## Instructions:

1.  **Generate TypeScript Interfaces:**
    *   For each collection defined in the \`firestoreSchema\`, create a TypeScript interface.
    *   Name the interface \`I[CollectionNameSingular]\`. For example, for a 'users' collection, the interface should be \`IUser\`. If the collection name is already singular, use it as is.
    *   Include an optional \`id?: string;\` field in each interface to represent the document ID.
    *   Map Firestore field types to TypeScript types as follows:
        *   \`string\` -> \`string\`
        *   \`number\` -> \`number\`
        *   \`boolean\` -> \`boolean\`
        *   \`Timestamp\` -> \`Date\` (for client-side usage in services)
        *   \`DocumentReference\` -> \`FirebaseFirestore.DocumentReference\`
        *   \`string[]\` -> \`string[]\`
        *   \`number[]\` -> \`number[]\`
        *   \`boolean[]\` -> \`boolean[]\`
        *   \`object\` -> \`Record<string, any>\` (for generic nested objects, or if more specific, define inline type aliases)
        *   \`any[]\` -> \`any[]\`
        *   For other complex types, use \`any\`.
    *   Place all interfaces into a single TypeScript code block to be used in the \`interfaces\` field of the output.
    *   Include necessary imports like \`import { FirebaseFirestore } from 'firebase-admin/lib/firestore';\` if DocumentReference is used.

2.  **Generate TypeScript Repository Classes:**
    *   For each collection, create a TypeScript class named \`[CollectionNameSingular]Repository\`. For example, for a 'users' collection, the class should be \`UserRepository\`.
    *   Each repository class must:
        *   Accept a \`FirebaseFirestore.Firestore\` instance in its constructor.
        *   Have a private \`db: FirebaseFirestore.Firestore\` property.
        *   Have a private \`collectionRef: FirebaseFirestore.CollectionReference<I[CollectionNameSingular]>\` property initialized with the correct collection path and typed with the corresponding interface.
        *   Implement the following CRUD operations:
            *   \`async create(data: Omit<I[CollectionNameSingular], 'id'>): Promise<I[CollectionNameSingular]>\`
            *   \`async getById(id: string): Promise<I[CollectionNameSingular] | null>\`
            *   \`async update(id: string, data: Partial<I[CollectionNameSingular]>): Promise<void>\`
            *   \`async delete(id: string): Promise<void>\`
            *   \`async getAll(): Promise<I[CollectionNameSingular][]>\`
    *   **Important:**
        *   When retrieving data (in \`getById\` and \`getAll\`), explicitly convert Firestore \`Timestamp\` objects to \`Date\` objects.
        *   Handle data mapping from \`FirebaseFirestore.DocumentData\` to \`I[CollectionNameSingular]\` using type assertions and transformations.
        *   Ensure type safety by using the generated interfaces for data objects.
        *   Handle cases where a document might not exist (e.g., \`getById\` returning \`null\`).
    *   Add necessary \`import { FirebaseFirestore } from 'firebase-admin/lib/firestore';\` and imports for the generated interfaces.
    *   Place all repository classes into a single TypeScript code block to be used in the \`repositories\` field of the output.

3.  **Explanation:**
    *   Provide a brief, clear explanation of the generated code.
    *   Describe how the interfaces and repositories map to the Firestore schema.
    *   Explain how to integrate these files into a typical Firebase backend project (e.g., \`src/types/\` and \`src/repositories/\`).
    *   Mention how \`Timestamp\` and \`DocumentReference\` types are handled during data retrieval and storage.

---

Generate the output in JSON format, adhering strictly to the \`GenerateFirestoreRepositoryAndInterfaceOutputSchema\` structure.
`,
});

const generateFirestoreRepositoryAndInterfaceFlow = ai.defineFlow(
  {
    name: 'generateFirestoreRepositoryAndInterfaceFlow',
    inputSchema: GenerateFirestoreRepositoryAndInterfaceInputSchema,
    outputSchema: GenerateFirestoreRepositoryAndInterfaceOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
