import { defineConfig } from 'orval';

export default defineConfig({
  melodiy: {
    input: { target: './schema/openapi.json' },
    output: {
      mode: 'tags-split',
      target: './src/generated/endpoints',
      schemas: './src/generated/model',
      client: 'react-query',
      httpClient: 'axios',
      clean: true,
      override: {
        mutator: { path: './src/http/apiClient.ts', name: 'apiClient' }
      }
    }
  }
});