import { consistentImportExtension } from './rules/consistent-import-extension.ts'
import { effectTracing } from './rules/effect-tracing.ts'
import { forceArrayEmpty } from './rules/force-array-empty.ts'
import { forceIterableEmpty } from './rules/force-iterable-empty.ts'
import { forcePredicate } from './rules/force-predicate.ts'
import { forceStringEmpty } from './rules/force-string-empty.ts'
import { noAwaitPromiseResolve } from './rules/no-await-promise-resolve.ts'
import { noDirectTagAccess } from './rules/no-direct-tag-access.ts'
import { noEffectImportAs } from './rules/no-effect-import-as.ts'
import { noEffectProvide } from './rules/no-effect-provide.ts'
import { noEffectRuntimeRun } from './rules/no-effect-runtime-run.ts'
import { noEffectSubpathImport } from './rules/no-effect-subpath-import.ts'
import { noEmptyObject } from './rules/no-empty-object.ts'
import { noErrorPropertyAccess } from './rules/no-error-property-access.ts'
import { noEslintDisableComments } from './rules/no-eslint-disable-comments.ts'
import { noFetch } from './rules/no-fetch.ts'
import { noForLoops } from './rules/no-for-loops.ts'
import { noGlobalThis } from './rules/no-global-this.ts'
import { noIndexFilename } from './rules/no-index-filename.ts'
import { noInstanceofError } from './rules/no-instanceof-error.ts'
import { noJsDate } from './rules/no-js-date.ts'
import { noJsonParse } from './rules/no-json-parse.ts'
import { noJsxScriptTag } from './rules/no-jsx-script-tag.ts'
import { noLayerMerge } from './rules/no-layer-merge.ts'
import { noLet } from './rules/no-let.ts'
import { noLocalExportList } from './rules/no-local-export-list.ts'
import { noManualUrlAssembly } from './rules/no-manual-url-assembly.ts'
import { noNodeImports } from './rules/no-node-imports.ts'
import { noOptionalErrorCause } from './rules/no-optional-error-cause.ts'
import { noRawCrypto } from './rules/no-raw-crypto.ts'
// oxlint-disable-next-line import/max-dependencies -- This plugin entrypoint registers all rule modules in the exported registry.
import { noReadonly } from './rules/no-readonly.ts'
import { noRedundantAlias } from './rules/no-redundant-alias.ts'
import { noReflect } from './rules/no-reflect.ts'
import { noStringStyle } from './rules/no-string-style.ts'
import { noSwitch } from './rules/no-switch.ts'
import { noSyncDecode } from './rules/no-sync-decode.ts'
import { noTemplatePathConcat } from './rules/no-template-path-concat.ts'
import { noTypePredicate } from './rules/no-type-predicate.ts'
import { noWebHttp } from './rules/no-web-http.ts'
import { preferGlobalThisStringRaw } from './rules/prefer-global-this-string-raw.ts'
import { preferIsNullish } from './rules/prefer-is-nullish.ts'
import { preferNonUnknownDecode } from './rules/prefer-non-unknown-decode.ts'
import { preferSatisfiesOnLiterals } from './rules/prefer-satisfies-on-literals.ts'
import { preferSchemaFormatValidation } from './rules/prefer-schema-format-validation.ts'
import { requireDisableNextLine } from './rules/require-disable-next-line.ts'
import { requireDisableReason } from './rules/require-disable-reason.ts'
import { requireEffectVitest } from './rules/require-effect-vitest.ts'
import { requireImportExtension } from './rules/require-import-extension.ts'
import { requireTaggedData } from './rules/require-tagged-data.ts'
import { requireTaggedError } from './rules/require-tagged-error.ts'
import { requireTopLevelDecoder } from './rules/require-top-level-decoder.ts'
import { requireVitestHooks } from './rules/require-vitest-hooks.ts'
import { noBigintLiterals } from './upstream/effect/no-bigint-literals.ts'
import { noImportFromBarrelPackage } from './upstream/effect/no-import-from-barrel-package.ts'
import { noOpaqueInstanceFields } from './upstream/effect/no-opaque-instance-fields.ts'
import { noUnusedInternal } from './upstream/effect/no-unused-internal.ts'

const plugin = {
  meta: { name: 'rules' },
  rules: {
    'consistent-import-extension': consistentImportExtension,
    'effect-tracing': effectTracing,
    'force-array-empty': forceArrayEmpty,
    'force-iterable-empty': forceIterableEmpty,
    'force-predicate': forcePredicate,
    'force-string-empty': forceStringEmpty,
    'no-await-promise-resolve': noAwaitPromiseResolve,
    'no-bigint-literals': noBigintLiterals,
    'no-direct-tag-access': noDirectTagAccess,
    'no-effect-import-as': noEffectImportAs,
    'no-effect-provide': noEffectProvide,
    'no-effect-runtime-run': noEffectRuntimeRun,
    'no-effect-subpath-import': noEffectSubpathImport,
    'no-empty-object': noEmptyObject,
    'no-error-property-access': noErrorPropertyAccess,
    'no-eslint-disable-comments': noEslintDisableComments,
    'no-fetch': noFetch,
    'no-for-loops': noForLoops,
    'no-global-this': noGlobalThis,
    'no-import-from-barrel-package': noImportFromBarrelPackage,
    'no-index-filename': noIndexFilename,
    'no-instanceof-error': noInstanceofError,
    'no-js-date': noJsDate,
    'no-json-parse': noJsonParse,
    'no-jsx-script-tag': noJsxScriptTag,
    'no-layer-merge': noLayerMerge,
    'no-let': noLet,
    'no-local-export-list': noLocalExportList,
    'no-manual-url-assembly': noManualUrlAssembly,
    'no-node-imports': noNodeImports,
    'no-opaque-instance-fields': noOpaqueInstanceFields,
    'no-optional-error-cause': noOptionalErrorCause,
    'no-raw-crypto': noRawCrypto,
    'no-readonly': noReadonly,
    'no-redundant-alias': noRedundantAlias,
    'no-reflect': noReflect,
    'no-string-style': noStringStyle,
    'no-switch': noSwitch,
    'no-sync-decode': noSyncDecode,
    'no-template-path-concat': noTemplatePathConcat,
    'no-type-predicate': noTypePredicate,
    'no-unused-internal': noUnusedInternal,
    'no-web-http': noWebHttp,
    'prefer-global-this-string-raw': preferGlobalThisStringRaw,
    'prefer-is-nullish': preferIsNullish,
    'prefer-non-unknown-decode': preferNonUnknownDecode,
    'prefer-satisfies-on-literals': preferSatisfiesOnLiterals,
    'prefer-schema-format-validation': preferSchemaFormatValidation,
    'require-disable-next-line': requireDisableNextLine,
    'require-disable-reason': requireDisableReason,
    'require-effect-vitest': requireEffectVitest,
    'require-import-extension': requireImportExtension,
    'require-tagged-data': requireTaggedData,
    'require-tagged-error': requireTaggedError,
    'require-top-level-decoder': requireTopLevelDecoder,
    'require-vitest-hooks': requireVitestHooks,
  },
}

export { compatibilityRuleNames, presetRuleNames } from './rule-names.ts'
// oxlint-disable-next-line import/no-default-export -- Oxlint reads the plugin object from this module's default export.
export default plugin
