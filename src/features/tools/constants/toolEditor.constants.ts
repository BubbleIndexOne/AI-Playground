/**
 * @fileoverview Default boilerplate code and schemas for tool creation and testing.
 */

export const DEFAULT_CLIENT_CODE = `export default async function run(params) {
  return {
    content: {
      received: params,
      processedAt: new Date().toISOString(),
    },
  };
}
`;

export const DEFAULT_SCHEMA_JSON = {
  type: 'object',
  properties: {
    query: {
      type: 'string',
      description: 'Input query string',
    },
  },
  required: ['query'],
} as const;
