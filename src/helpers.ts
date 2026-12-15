import type { Ranged } from '@oxlint/plugins'
import { Predicate, Schema } from 'effect'

interface ReportableNode extends Ranged, Record<string, unknown> {
  range: [number, number]
}

const Reportable: Schema.Schema<ReportableNode> = Schema.Struct({
  range: Schema.mutable(Schema.Tuple([Schema.Number, Schema.Number])),
})

export const { hasProperty } = Predicate

export const isReportable = Schema.is(Reportable)

export const isEqualityOperator: Predicate.Refinement<unknown, '==' | '!=' | '===' | '!=='> = (op: unknown) =>
  op === '==' || op === '!=' || op === '===' || op === '!=='

export const getLiteralNumber = (node: unknown): number | undefined => {
  if (Predicate.isObject(node) && node['type'] === 'Literal' && Predicate.isNumber(node['value'])) {
    return node['value']
  }
  return undefined
}

export const isSchemaMethodCall = (node: unknown, methodName: string): boolean => {
  if (
    Predicate.isObject(node) &&
    node['type'] === 'CallExpression' &&
    Predicate.isObject(node['callee']) &&
    node['callee']['type'] === 'MemberExpression' &&
    !Predicate.isTruthy(node['callee']['computed']) &&
    Predicate.isObject(node['callee']['object']) &&
    node['callee']['object']['type'] === 'Identifier' &&
    node['callee']['object']['name'] === 'Schema' &&
    Predicate.isObject(node['callee']['property']) &&
    node['callee']['property']['type'] === 'Identifier' &&
    node['callee']['property']['name'] === methodName
  ) {
    return true
  }
  return false
}

export const getImportSource = (node: unknown): string | undefined => {
  if (
    Predicate.isObject(node) &&
    hasProperty(node, 'source') &&
    Predicate.isObject(node['source']) &&
    hasProperty(node['source'], 'value') &&
    Predicate.isString(node['source']['value'])
  ) {
    return node['source']['value']
  }
  return undefined
}

export const EFFECT_ALTERNATIVE_POLICY =
  'Never compromise: if this usage can be removed through any design change or refactoring, large or small, remove every occurrence. Suppress this rule only when application-level changes cannot resolve it, such as an external library type constraint.'

export const buildEffectAlternativeMessage = ({
  alternative,
  banned,
  detail,
}: {
  alternative: string
  banned: string
  detail?: string
}): string => {
  const lead = `Effect provides ${alternative}; always use it instead of ${banned}.`
  return Predicate.isString(detail)
    ? `${lead} ${detail} ${EFFECT_ALTERNATIVE_POLICY}`
    : `${lead} ${EFFECT_ALTERNATIVE_POLICY}`
}
