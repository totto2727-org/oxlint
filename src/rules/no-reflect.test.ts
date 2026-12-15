import { runRuleTest } from '#src/__fixtures__/run-rule-test.ts'

import { noReflect } from './no-reflect.ts'

runRuleTest('no-reflect', noReflect, {
  invalid: [
    {
      code: "Reflect.get(target, 'value')",
      errors: [
        {
          message: /Effect provides .*Schema.*Record.*Cloudflare\.InferEnv.*Never compromise.*Suppress this rule only/u,
        },
      ],
    },
    { code: "Reflect.set(target, 'value', 1)", errors: 1 },
    { code: 'Reflect.apply(fn, target, args)', errors: 1 },
    { code: "Reflect.has(target, 'value')", errors: 1 },
    { code: "Reflect.deleteProperty(target, 'value')", errors: 1 },
    { code: 'Reflect.construct(Target, args)', errors: 1 },
    { code: 'Reflect.ownKeys(target)', errors: 1 },
    { code: "Reflect['get'](target, 'value')", errors: 1 },
    { code: 'Reflect[method](target, key)', errors: 1 },
    { code: "Reflect?.get(target, 'value')", errors: 1 },
    { code: 'const { get } = Reflect; get(target, key)', errors: 1 },
    { code: 'const { apply: call } = Reflect; call(fn, target, args)', errors: 1 },
    { code: 'const reflectApi = Reflect; reflectApi.get(target, key)', errors: 1 },
    { code: 'const helpers = { Reflect }; helpers.Reflect.get(target, key)', errors: 1 },
    { code: 'globalThis.Reflect.get(target, key)', errors: 1 },
    { code: 'window?.["Reflect"]?.apply(fn, target, args)', errors: 1 },
    { code: 'globalThis[`Reflect`].set(target, key, value)', errors: 1 },
    { code: '(globalThis as typeof globalThis).Reflect.ownKeys(target)', errors: 1, filename: 'app.ts' },
    { code: "const { ['Reflect']: reflectApi } = self; reflectApi.has(target, key)", errors: 1 },
    { code: 'const { Reflect: { get } } = globalThis; get(target, key)', errors: 1 },
    { code: '({ Reflect: reflectApi } = global)', errors: 1 },
    { code: 'Reflect.get(target, key)', errors: 1, languageOptions: { env: { es2024: true } } },
  ],
  valid: [
    { code: 'const Reflect = { get: (target, key) => target[key] }; Reflect.get(obj, "a")' },
    { code: 'function local(Reflect) { return Reflect.get(target, key) }' },
    {
      code: 'function local(globalThis, self, window, global) { return [globalThis.Reflect, self.Reflect, window.Reflect, global.Reflect] }',
    },
    { code: "import { Reflect } from './reflect.ts'; Reflect.get(target, key)" },
    {
      code: 'const object = { Reflect: fake }; object.Reflect.get(target, key); object["Reflect"]; const { Reflect } = object',
    },
    { code: 'const { [field]: api } = globalThis; globalThis[field]; object.Reflect' },
    {
      code: `type ReflectNamespace = typeof Reflect;
        type GlobalReflect = typeof globalThis.Reflect;
        type Holder = { Reflect: typeof Reflect };
        interface Container { Reflect: string; }`,
      filename: 'types.ts',
    },
  ],
})
