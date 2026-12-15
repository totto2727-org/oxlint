import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noWebHttp } from './no-web-http.ts'

runRuleTest('no-web-http', noWebHttp, {
  invalid: [
    {
      code: "new Request('https://example.com')",
      errors: [
        {
          message:
            /Effect provides `effect\/http`.*HttpServerRequest.*HttpServerResponse.*Never compromise.*Suppress this rule only/u,
        },
      ],
    },
    { code: "new Response('ok', { status: 200 })", errors: 1 },
    { code: "new Headers({ authorization: 'Bearer token' })", errors: 1 },
    { code: 'Response.json({ ok: true })', errors: 1 },
    { code: "Response.redirect('https://example.com')", errors: 1 },
    { code: 'Response.error()', errors: 1 },
    { code: 'value instanceof Request', errors: 1 },
    { code: 'value instanceof Response', errors: 1 },
    { code: 'value instanceof Headers', errors: 1 },
    { code: 'const Req = Request; new Req("https://example.com")', errors: 1 },
    { code: 'new globalThis.Headers()', errors: 1 },
    { code: 'globalThis.Response.json({ ok: true })', errors: 1 },
    { code: "new window.Request('https://example.com')", errors: 1 },
    { code: "self['Response'].error()", errors: 1 },
    { code: 'new globalThis[`Headers`]()', errors: 1 },
    { code: "new (globalThis as typeof globalThis).Request('https://example.com')", errors: 1, filename: 'app.ts' },
    { code: 'const { Request, Response } = globalThis', errors: 2 },
    { code: '({ Headers: WebHeaders } = self)', errors: 1 },
    {
      code: "new Request('https://example.com')",
      errors: 1,
      languageOptions: { env: { browser: true } },
    },
  ],
  valid: [
    { code: "import { Headers } from 'effect/http'; Headers.set(Headers.empty, 'x-test', '1')" },
    { code: 'const Request = class {}; new Request()' },
    { code: 'function local(Response, Headers) { return [Response, Headers] }' },
    {
      code: 'function local(globalThis, self, window, global) { return [globalThis.Request, self.Response, window.Headers, global.Request] }',
    },
    {
      code: 'const object = { Request: 1, Response: 2, Headers: 3 }; object.Request; object["Response"]; const { Headers } = object',
    },
    {
      code: `export const fetch = (request: Request): Promise<Response> => handler(request);
        interface GatewayInput { request: Request; headers: Headers; next: (req: Request) => Promise<Response> }
        type GlobalHeaders = globalThis.Headers;
        type ResponseCtor = typeof Response;
        export type { Request };`,
      filename: 'worker.ts',
    },
  ],
})
