/**
 * TypeStory 富错误诊断（BSL 1.1，v0.1.5 阶段一）。
 *
 * 把 Typst / Tinymist 的原始编译错误串翻译成可读的中文诊断：
 * 位置（第几行第几列）+ 类别 + 通俗解释 + 修复建议，同时保留原始诊断供核对。
 * 只做文本解析（纯函数），不改编译通路、不维护第二份文档模型。
 */

export interface CompileDiagnosticDescription {
  /** 中文标题（通知区固定显示）。 */
  title: string
  /** 中文类别：语法 / 标识符 / 交叉引用 / 资源 / 定义 / 类型。 */
  category: string
  /** 从原始串解析出的位置，如「第 3 行第 12 列」；解析不到时为 null。 */
  location: string | null
  /** 通俗中文解释。 */
  explanation: string
  /** 中文修复建议。 */
  hint: string
  /** 原始诊断原文（保留英文原样，供高级用户核对）。 */
  raw: string
}

interface DiagnosticRule {
  pattern: RegExp
  category: string
  explanation: string
  hint: string
}

const DIAGNOSTIC_RULES: readonly DiagnosticRule[] = [
  {
    pattern: /unknown variable|unknown function|unresolved|not found in scope/i,
    category: '标识符',
    explanation: '用到了没有定义的变量或函数名。',
    hint: '检查拼写；如果它是自定义名称，先用 #let 定义，或确认它在当前作用域内可见。'
  },
  {
    pattern: /label\b[^\n]*not found|unknown label|label `[^`]*` does not exist|nonexistent label/i,
    category: '交叉引用',
    explanation: '交叉引用指向的标签不存在。',
    hint: '检查 <标签> 定义与 @引用 的拼写是否一致；也可以改用 @ 后自动补全。'
  },
  {
    pattern: /unclosed|unexpected end|expected closing|missing closing|unmatched/i,
    category: '语法',
    explanation: '括号、引号或定界符没有成对闭合。',
    hint: '检查成对出现的 ()、[]、{}、$...$ 与引号是否闭合。'
  },
  {
    pattern: /file not found|failed to load|cannot open|no such file|does not exist/i,
    category: '资源',
    explanation: '引用的文件不存在或无法读取。',
    hint: '检查引用的路径与文件名是否正确，并确认该文件已随当前文档保存。'
  },
  {
    pattern: /duplicate|already defined|conflicts with|redefinition/i,
    category: '定义',
    explanation: '同名定义重复或与已有名称冲突。',
    hint: '修改重复的名称，确保同一作用域内名称唯一。'
  },
  {
    pattern: /type mismatch|expected .* found|expected [a-z ]+,? got|does not match|cannot convert/i,
    category: '类型',
    explanation: '值的类型与期望的类型不一致，或该位置出现了意外的语法成分。',
    hint: '对照原始诊断提示的位置，检查参数类型与表达式是否完整。'
  }
]

const FALLBACK_RULE: DiagnosticRule = {
  pattern: /./,
  category: '编译',
  explanation: 'Typst 编译器未能通过当前文档。',
  hint: '按原始诊断提示定位到对应行列后修正，再继续编辑（页面保留上一次成功编译的结果）。'
}

/** 从诊断原文解析「第 N 行第 M 列」；兼容 `file.typ:3:5` 与 `line 3` 两种常见格式。 */
export function parseDiagnosticLocation(raw: string): string | null {
  const fileColumn = /:(\d+):(\d+)\b/.exec(raw)
  if (fileColumn) return `第 ${fileColumn[1]} 行第 ${fileColumn[2]} 列`
  const lineColumn = /\bline\s+(\d+)(?:\s*[,:]\s*column\s+(\d+))?/i.exec(raw)
  if (lineColumn) {
    return lineColumn[2] ? `第 ${lineColumn[1]} 行第 ${lineColumn[2]} 列` : `第 ${lineColumn[1]} 行`
  }
  return null
}

export function describeCompileDiagnostic(rawError: string): CompileDiagnosticDescription {
  const raw = rawError.trim()
  const rule = DIAGNOSTIC_RULES.find((candidate) => candidate.pattern.test(raw)) ?? FALLBACK_RULE
  return {
    title: '编译未通过',
    category: rule.category,
    location: parseDiagnosticLocation(raw),
    explanation: rule.explanation,
    hint: rule.hint,
    raw
  }
}
