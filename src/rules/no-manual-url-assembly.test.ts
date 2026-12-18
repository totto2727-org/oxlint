import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noManualUrlAssembly as rule } from './no-manual-url-assembly.ts'

runRuleTest('no-manual-url-assembly', rule, {
  invalid: [
    {
      code: `\`https://api.example.com/users/\${id}\``,
      errors: [
        {
          message:
            'Effect provides `HttpApi` / `HttpApiClient` from `effect/http-api` (for REST endpoints with dynamic path parameters) and `Url`, `UrlParams`, and `HttpClientRequest` from `effect/http` (or structured `new URL` / `URLSearchParams`); always use it instead of manual URL or query-string assembly via template literals or string concatenation. Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress this rule only when application-level changes cannot resolve it, such as an external library type constraint.',
        },
      ],
    },
    { code: `\`http://\${host}:\${port}/v1\``, errors: 1 },
    { code: `\`https://example.com/search?q=\${query}\``, errors: 1 },
    { code: `\`/users?id=\${id}\``, errors: 1 },
    { code: `\`\${base}?page=\${page}&limit=\${limit}\``, errors: 1 },
    { code: `\`?q=\${query}\``, errors: 1 },
    { code: `\`&cursor=\${cursor}\``, errors: 1 },
    { code: `'https://api.example.com/users/' + id`, errors: 1 },
    { code: `'http://' + host + '/health'`, errors: 1 },
    { code: `'/users?id=' + id`, errors: 1 },
    { code: `baseUrl + '?page=' + page + '&limit=' + limit`, errors: 1 },
    { code: `baseUrl + '&tag=' + tag`, errors: 1 },
    { code: `\`https://example.com\` + \`/\${id}\``, errors: 1 },
  ],
  valid: [
    `'https://api.example.com/v1/users'`,
    '`https://api.example.com/v1/users?page=1`',
    `'https://api.example.com' + '/v1/users'`,
    `\`Is \${name} ready?\``,
    `\`What? x=\${value}\``,
    `\`foo & bar=\${value}\``,
    `\`key=\${value}\``,
    `\`Visit https://example.com for \${details}\``,
    `\`https://example.com is \${status}\``,
    `\`Are you sure?\${suffix}\``,
    `sql\`https://example.com/\${id}\``,
    `Url.fromString('/users', 'https://api.example.com')`,
    `HttpClientRequest.get('https://api.example.com/users').pipe(HttpClientRequest.setUrlParam('page', page))`,
  ],
})
