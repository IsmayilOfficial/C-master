export interface CSharpRunResult {
  success: boolean;
  output: string;
  error?: string;
}

interface EnvScope {
  vars: Record<string, unknown>;
  parent: EnvScope | null;
}

interface MethodDef {
  name: string;
  params: string[];
  body: string;
}

interface ClassDef {
  name: string;
  parentName?: string;
  fields: Array<{ name: string; defaultExpr?: string }>;
  constructors: Array<{ params: string[]; body: string }>;
  methods: Record<string, MethodDef>;
}

interface ClassInstance {
  __className: string;
  fields: Record<string, unknown>;
}

class ReturnSignal {
  value: unknown;
  constructor(value: unknown) {
    this.value = value;
  }
}

class BreakSignal {}
class ContinueSignal {}

function isInstance(val: unknown): val is ClassInstance {
  return typeof val === 'object' && val !== null && '__className' in val;
}

function getVar(scope: EnvScope, name: string): { found: boolean; value: unknown } {
  let curr: EnvScope | null = scope;
  while (curr) {
    if (name in curr.vars) {
      return { found: true, value: curr.vars[name] };
    }
    curr = curr.parent;
  }
  return { found: false, value: undefined };
}

function setVar(scope: EnvScope, name: string, value: unknown): boolean {
  let curr: EnvScope | null = scope;
  while (curr) {
    if (name in curr.vars) {
      curr.vars[name] = value;
      return true;
    }
    curr = curr.parent;
  }
  return false;
}

function stripComments(code: string): string {
  let out = '';
  let i = 0;
  let inString = false;
  let inChar = false;
  while (i < code.length) {
    const ch = code[i];
    if (!inString && !inChar && ch === '/' && code[i + 1] === '/') {
      while (i < code.length && code[i] !== '\n') i++;
      continue;
    }
    if (!inString && !inChar && ch === '/' && code[i + 1] === '*') {
      i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (!inChar && ch === '"' && code[i - 1] !== '\\') {
      inString = !inString;
    } else if (!inString && ch === "'" && code[i - 1] !== '\\') {
      inChar = !inChar;
    }
    out += ch;
    i++;
  }
  return out;
}

function findMatchingBrace(text: string, openIndex: number): number {
  let depth = 0;
  let inStr = false;
  let inChar = false;
  for (let i = openIndex; i < text.length; i++) {
    const ch = text[i];
    if (!inChar && ch === '"' && text[i - 1] !== '\\') inStr = !inStr;
    else if (!inStr && ch === "'" && text[i - 1] !== '\\') inChar = !inChar;
    if (inStr || inChar) continue;
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function findMatchingParen(text: string, openIndex: number): number {
  let depth = 0;
  let inStr = false;
  let inChar = false;
  for (let i = openIndex; i < text.length; i++) {
    const ch = text[i];
    if (!inChar && ch === '"' && text[i - 1] !== '\\') inStr = !inStr;
    else if (!inStr && ch === "'" && text[i - 1] !== '\\') inChar = !inChar;
    if (inStr || inChar) continue;
    if (ch === '(') depth++;
    else if (ch === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function splitTopLevel(input: string, separator: string): string[] {
  const parts: string[] = [];
  let current = '';
  let parenDepth = 0;
  let braceDepth = 0;
  let bracketDepth = 0;
  let inStr = false;
  let inChar = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (!inChar && ch === '"' && input[i - 1] !== '\\') inStr = !inStr;
    else if (!inStr && ch === "'" && input[i - 1] !== '\\') inChar = !inChar;

    if (!inStr && !inChar) {
      if (ch === '(') parenDepth++;
      else if (ch === ')') parenDepth--;
      else if (ch === '{') braceDepth++;
      else if (ch === '}') braceDepth--;
      else if (ch === '[') bracketDepth++;
      else if (ch === ']') bracketDepth--;

      if (
        parenDepth === 0 &&
        braceDepth === 0 &&
        bracketDepth === 0 &&
        input.slice(i, i + separator.length) === separator
      ) {
        parts.push(current.trim());
        current = '';
        i += separator.length - 1;
        continue;
      }
    }
    current += ch;
  }
  if (current.trim().length > 0) parts.push(current.trim());
  return parts;
}

function splitStatements(block: string): string[] {
  const stmts: string[] = [];
  let i = 0;
  const len = block.length;

  while (i < len) {
    while (i < len && /\s/.test(block[i])) i++;
    if (i >= len) break;

    // Skip stray semicolons
    if (block[i] === ';') {
      i++;
      continue;
    }

    const start = i;
    let parenDepth = 0;
    let inStr = false;
    let inChar = false;
    let foundBlock = false;

    while (i < len) {
      const ch = block[i];
      if (!inChar && ch === '"' && block[i - 1] !== '\\') inStr = !inStr;
      else if (!inStr && ch === "'" && block[i - 1] !== '\\') inChar = !inChar;

      if (!inStr && !inChar) {
        if (ch === '(') parenDepth++;
        else if (ch === ')') parenDepth--;
        else if (ch === '{' && parenDepth === 0) {
          const closeBrace = findMatchingBrace(block, i);
          if (closeBrace === -1) {
            throw new Error('Syntax error: Unclosed curly brace "{"');
          }
          i = closeBrace + 1;
          // Check if followed by else / else if
          const rest = block.slice(i).trimStart();
          if (rest.startsWith('else')) {
            const wsOffset = block.slice(i).length - rest.length;
            i += wsOffset;
            continue;
          }
          stmts.push(block.slice(start, i).trim());
          foundBlock = true;
          break;
        } else if (ch === ';' && parenDepth === 0) {
          stmts.push(block.slice(start, i).trim());
          i++;
          foundBlock = true;
          break;
        }
      }
      i++;
    }

    if (!foundBlock && i >= len) {
      const trailing = block.slice(start).trim();
      if (trailing) {
        throw new Error(`Syntax error: Missing ";" near "${trailing.slice(0, 40)}"`);
      }
    }
  }

  return stmts;
}

function formatValue(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (Array.isArray(val)) return val.join(', ');
  if (val instanceof Map) {
    return Array.from(val.entries())
      .map(([k, v]) => `[${k}, ${v}]`)
      .join(', ');
  }
  return String(val);
}

export function runCSharpCode(rawCode: string): CSharpRunResult {
  const cleanCode = stripComments(rawCode).trim();
  if (!cleanCode) {
    return { success: true, output: '(No code to execute)' };
  }

  const outputChunks: string[] = [];
  let steps = 0;
  const MAX_STEPS = 12000;
  let recursionDepth = 0;
  const MAX_RECURSION = 120;

  const classes: Record<string, ClassDef> = {};
  const globalMethods: Record<string, MethodDef> = {};

  function tickStep() {
    steps++;
    if (steps > MAX_STEPS) {
      throw new Error('Execution limit reached (possible infinite loop).');
    }
  }

  // Unwrap namespace / class Program / Main if present
  let entryCode = cleanCode;
  // Remove using directives
  entryCode = entryCode.replace(/^\s*using\s+[A-Za-z0-9_.]+;\s*/gm, '').trim();

  // Unwrap namespace Foo { ... }
  const nsMatch = entryCode.match(/^namespace\s+[A-Za-z0-9_.]+\s*\{/);
  if (nsMatch && nsMatch.index !== undefined) {
    const openIdx = entryCode.indexOf('{', nsMatch.index);
    const closeIdx = findMatchingBrace(entryCode, openIdx);
    if (closeIdx !== -1) {
      entryCode = entryCode.slice(openIdx + 1, closeIdx).trim();
    }
  }

  // Extract class definitions (if Program has Main, unwrap Main; other classes become ClassDef)
  let topLevelStatementsSource = '';
  let idx = 0;
  while (idx < entryCode.length) {
    while (idx < entryCode.length && /\s/.test(entryCode[idx])) idx++;
    if (idx >= entryCode.length) break;

    const remaining = entryCode.slice(idx);
    const classHeaderMatch = remaining.match(
      /^(?:public\s+|internal\s+)?class\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s*:\s*([A-Za-z_][A-Za-z0-9_]*))?\s*\{/
    );

    if (classHeaderMatch) {
      const className = classHeaderMatch[1];
      const parentName = classHeaderMatch[2];
      const openBrace = idx + remaining.indexOf('{');
      const closeBrace = findMatchingBrace(entryCode, openBrace);
      if (closeBrace === -1) {
        return { success: false, output: '', error: `Syntax error: Unclosed class ${className}` };
      }
      const classBody = entryCode.slice(openBrace + 1, closeBrace);

      if (className === 'Program' && /\bstatic\s+void\s+Main\s*\(/.test(classBody)) {
        // Parse methods inside Program and extract Main body
        const parsedClass = parseClassBody(className, parentName, classBody);
        for (const [mName, mDef] of Object.entries(parsedClass.methods)) {
          if (mName === 'Main') {
            topLevelStatementsSource += '\n' + mDef.body;
          } else {
            globalMethods[mName] = mDef;
          }
        }
      } else {
        classes[className] = parseClassBody(className, parentName, classBody);
      }
      idx = closeBrace + 1;
      continue;
    }

    // Check top-level static method definition
    const methodMatch = remaining.match(
      /^(?:public\s+|private\s+|static\s+)*[A-Za-z_][A-Za-z0-9_<>\[\]]*\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*\{/
    );
    if (methodMatch && !/^(if|for|foreach|while|switch)\b/.test(remaining)) {
      const methodName = methodMatch[1];
      const paramsRaw = methodMatch[2].trim();
      const openBrace = idx + remaining.indexOf('{');
      const closeBrace = findMatchingBrace(entryCode, openBrace);
      if (closeBrace === -1) {
        return { success: false, output: '', error: `Syntax error: Unclosed method ${methodName}` };
      }
      const params = parseParamNames(paramsRaw);
      globalMethods[methodName] = {
        name: methodName,
        params,
        body: entryCode.slice(openBrace + 1, closeBrace),
      };
      idx = closeBrace + 1;
      continue;
    }

    // Otherwise collect a top-level statement
    const stmts = splitStatementsFromIndex(entryCode, idx);
    topLevelStatementsSource += '\n' + stmts.chunk;
    idx = stmts.nextIndex;
  }

  function parseParamNames(paramsRaw: string): string[] {
    if (!paramsRaw.trim()) return [];
    return splitTopLevel(paramsRaw, ',').map((p) => {
      const noDefault = p.split('=')[0].trim();
      const parts = noDefault.split(/\s+/);
      return parts[parts.length - 1];
    });
  }

  function splitStatementsFromIndex(src: string, startAt: number): { chunk: string; nextIndex: number } {
    let i = startAt;
    let parenDepth = 0;
    let inStr = false;
    let inChar = false;
    while (i < src.length) {
      const ch = src[i];
      if (!inChar && ch === '"' && src[i - 1] !== '\\') inStr = !inStr;
      else if (!inStr && ch === "'" && src[i - 1] !== '\\') inChar = !inChar;
      if (!inStr && !inChar) {
        if (ch === '(') parenDepth++;
        else if (ch === ')') parenDepth--;
        else if (ch === '{' && parenDepth === 0) {
          const close = findMatchingBrace(src, i);
          if (close === -1) throw new Error('Syntax error: Unclosed "{"');
          i = close + 1;
          const rest = src.slice(i).trimStart();
          if (rest.startsWith('else')) {
            i += src.slice(i).length - rest.length;
            continue;
          }
          return { chunk: src.slice(startAt, i), nextIndex: i };
        } else if (ch === ';' && parenDepth === 0) {
          return { chunk: src.slice(startAt, i + 1), nextIndex: i + 1 };
        }
      }
      i++;
    }
    return { chunk: src.slice(startAt), nextIndex: src.length };
  }

  function parseClassBody(name: string, parentName: string | undefined, body: string): ClassDef {
    const def: ClassDef = {
      name,
      parentName,
      fields: [],
      constructors: [],
      methods: {},
    };
    let i = 0;
    while (i < body.length) {
      while (i < body.length && /\s/.test(body[i])) i++;
      if (i >= body.length) break;
      const rem = body.slice(i);

      // Constructor: public ClassName(...) { ... }
      const ctorMatch = rem.match(
        new RegExp(`^(?:public\\s+|private\\s+)?${name}\\s*\\(([^)]*)\\)(?:\\s*:\\s*base\\([^)]*\\))?\\s*\\{`)
      );
      if (ctorMatch) {
        const openBrace = i + rem.indexOf('{');
        const closeBrace = findMatchingBrace(body, openBrace);
        def.constructors.push({
          params: parseParamNames(ctorMatch[1]),
          body: body.slice(openBrace + 1, closeBrace),
        });
        i = closeBrace + 1;
        continue;
      }

      // Property with { get; set; }
      const propMatch = rem.match(
        /^(?:public\s+|private\s+|protected\s+)?[A-Za-z_][A-Za-z0-9_<>\[\]?]*\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{\s*get;\s*(?:private\s+)?set;\s*\}(?:\s*=\s*([^;]+);)?/
      );
      if (propMatch) {
        def.fields.push({ name: propMatch[1], defaultExpr: propMatch[2] });
        i += propMatch[0].length;
        continue;
      }

      // Method inside class
      const mMatch = rem.match(
        /^(?:public\s+|private\s+|protected\s+|static\s+|virtual\s+|override\s+)*[A-Za-z_][A-Za-z0-9_<>\[\]]*\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*\{/
      );
      if (mMatch) {
        const openBrace = i + rem.indexOf('{');
        const closeBrace = findMatchingBrace(body, openBrace);
        def.methods[mMatch[1]] = {
          name: mMatch[1],
          params: parseParamNames(mMatch[2]),
          body: body.slice(openBrace + 1, closeBrace),
        };
        i = closeBrace + 1;
        continue;
      }

      // Field declaration
      const fieldMatch = rem.match(
        /^(?:public\s+|private\s+|protected\s+|readonly\s+)*[A-Za-z_][A-Za-z0-9_<>\[\]]*\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s*=\s*([^;]+))?;/
      );
      if (fieldMatch) {
        def.fields.push({ name: fieldMatch[1], defaultExpr: fieldMatch[2] });
        i += fieldMatch[0].length;
        continue;
      }

      // Fallback advance
      const nextSemi = body.indexOf(';', i);
      if (nextSemi === -1) break;
      i = nextSemi + 1;
    }
    return def;
  }

  function resolveClassMethod(className: string, methodName: string): MethodDef | null {
    let curr: string | undefined = className;
    while (curr && classes[curr]) {
      if (classes[curr].methods[methodName]) {
        return classes[curr].methods[methodName];
      }
      curr = classes[curr].parentName;
    }
    return null;
  }

  function collectAllFields(className: string): Array<{ name: string; defaultExpr?: string }> {
    const chain: ClassDef[] = [];
    let curr: string | undefined = className;
    while (curr && classes[curr]) {
      chain.unshift(classes[curr]);
      curr = classes[curr].parentName;
    }
    return chain.flatMap((c) => c.fields);
  }

  function evalExpression(exprRaw: string, scope: EnvScope): unknown {
    const expr = exprRaw.trim();
    if (!expr) return undefined;

    // Strip wrapping parens if balanced around whole expression
    if (expr.startsWith('(') && findMatchingParen(expr, 0) === expr.length - 1) {
      return evalExpression(expr.slice(1, -1), scope);
    }

    // String interpolation $"..."
    if (expr.startsWith('$"') && expr.endsWith('"')) {
      const inner = expr.slice(2, -1);
      let result = '';
      let k = 0;
      while (k < inner.length) {
        if (inner[k] === '{') {
          let depth = 1;
          let j = k + 1;
          while (j < inner.length && depth > 0) {
            if (inner[j] === '{') depth++;
            else if (inner[j] === '}') depth--;
            j++;
          }
          const innerExpr = inner.slice(k + 1, j - 1);
          const formatSplit = splitTopLevel(innerExpr, ':');
          const val = evalExpression(formatSplit[0], scope);
          if (formatSplit[1] && typeof val === 'number' && formatSplit[1].startsWith('F')) {
            const digits = Number(formatSplit[1].slice(1)) || 2;
            result += val.toFixed(digits);
          } else {
            result += formatValue(val);
          }
          k = j;
        } else {
          result += inner[k];
          k++;
        }
      }
      return result;
    }

    // Plain string literal
    if (expr.startsWith('"') && expr.endsWith('"') && isSingleLiteral(expr, '"')) {
      return expr.slice(1, -1).replace(/\\n/g, '\n').replace(/\\"/g, '"');
    }

    // Char literal
    if (expr.startsWith("'") && expr.endsWith("'") && expr.length >= 3) {
      return expr.slice(1, -1);
    }

    // Booleans / null
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null') return null;

    // Numeric literal
    if (/^-?\d+(\.\d+)?[fmd]?$/i.test(expr)) {
      return parseFloat(expr.replace(/[fmd]$/i, ''));
    }

    // Array / collection initializer { a, b, c }
    if (expr.startsWith('{') && expr.endsWith('}')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return [];
      return splitTopLevel(inner, ',').map((item) => evalExpression(item, scope));
    }

    // new List<T> { ... } or new List<T>()
    const newListMatch = expr.match(/^new\s+List<[^>]+>\s*(?:\(\)\s*)?(?:\{([\s\S]*)\})?$/);
    if (newListMatch) {
      const items = newListMatch[1]?.trim()
        ? splitTopLevel(newListMatch[1], ',').map((item) => evalExpression(item, scope))
        : [];
      return items;
    }

    // new Dictionary<K, V>()
    const newDictMatch = expr.match(/^new\s+Dictionary<[^>]+>\s*(?:\(\))?\s*(?:\{([\s\S]*)\})?$/);
    if (newDictMatch) {
      const map = new Map<unknown, unknown>();
      if (newDictMatch[1]?.trim()) {
        for (const pair of splitTopLevel(newDictMatch[1], ',')) {
          const cleaned = pair.trim().replace(/^\{|\}$/g, '');
          const kv = splitTopLevel(cleaned, ',');
          if (kv.length === 2) {
            map.set(evalExpression(kv[0], scope), evalExpression(kv[1], scope));
          }
        }
      }
      return map;
    }

    // new int[5] or new int[] { 1, 2 }
    const newArrMatch = expr.match(/^new\s+[A-Za-z0-9_]+\s*\[([^\]]*)\]\s*(?:\{([\s\S]*)\})?$/);
    if (newArrMatch) {
      if (newArrMatch[2] !== undefined) {
        return newArrMatch[2].trim()
          ? splitTopLevel(newArrMatch[2], ',').map((item) => evalExpression(item, scope))
          : [];
      }
      const size = Number(evalExpression(newArrMatch[1], scope)) || 0;
      return new Array(Math.max(0, size)).fill(0);
    }

    // new ClassName(...)
    const newClassMatch = expr.match(/^new\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([\s\S]*)\)$/);
    if (newClassMatch) {
      const clsName = newClassMatch[1];
      if (clsName === 'Random') {
        return { __className: 'Random', fields: {} };
      }
      const cls = classes[clsName];
      if (!cls) {
        throw new Error(`Type "${clsName}" could not be found.`);
      }
      const instance: ClassInstance = { __className: clsName, fields: {} };
      for (const f of collectAllFields(clsName)) {
        instance.fields[f.name] = f.defaultExpr ? evalExpression(f.defaultExpr, scope) : null;
      }
      const args = newClassMatch[2].trim()
        ? splitTopLevel(newClassMatch[2], ',').map((a) => evalExpression(a, scope))
        : [];
      const ctor = cls.constructors[0];
      if (ctor) {
        const ctorScope: EnvScope = {
          vars: { this: instance },
          parent: scope,
        };
        ctor.params.forEach((p, idx) => {
          ctorScope.vars[p] = args[idx];
        });
        execBlock(ctor.body, ctorScope);
      }
      return instance;
    }

    // Ternary condition ? a : b
    const ternaryIdx = findTopLevelOperator(expr, '?');
    if (ternaryIdx !== -1) {
      const colonIdx = findTopLevelOperator(expr.slice(ternaryIdx + 1), ':');
      if (colonIdx !== -1) {
        const cond = evalExpression(expr.slice(0, ternaryIdx), scope);
        const trueBranch = expr.slice(ternaryIdx + 1, ternaryIdx + 1 + colonIdx);
        const falseBranch = expr.slice(ternaryIdx + 1 + colonIdx + 1);
        return cond ? evalExpression(trueBranch, scope) : evalExpression(falseBranch, scope);
      }
    }

    // Logical OR ||
    const orIdx = findTopLevelOperator(expr, '||');
    if (orIdx !== -1) {
      return Boolean(evalExpression(expr.slice(0, orIdx), scope)) ||
        Boolean(evalExpression(expr.slice(orIdx + 2), scope));
    }

    // Logical AND &&
    const andIdx = findTopLevelOperator(expr, '&&');
    if (andIdx !== -1) {
      return Boolean(evalExpression(expr.slice(0, andIdx), scope)) &&
        Boolean(evalExpression(expr.slice(andIdx + 2), scope));
    }

    // Equality ==, !=
    for (const op of ['==', '!=']) {
      const opIdx = findTopLevelOperator(expr, op);
      if (opIdx !== -1) {
        const left = evalExpression(expr.slice(0, opIdx), scope);
        const right = evalExpression(expr.slice(opIdx + 2), scope);
        return op === '==' ? left === right : left !== right;
      }
    }

    // Relational <=, >=, <, >
    for (const op of ['<=', '>=', '<', '>']) {
      const opIdx = findTopLevelOperator(expr, op);
      if (opIdx !== -1) {
        const left = Number(evalExpression(expr.slice(0, opIdx), scope));
        const right = Number(evalExpression(expr.slice(opIdx + op.length), scope));
        if (op === '<=') return left <= right;
        if (op === '>=') return left >= right;
        if (op === '<') return left < right;
        return left > right;
      }
    }

    // Additive +, - (right-to-left search for left-associativity)
    const addIdx = findLastTopLevelAdditive(expr);
    if (addIdx !== -1) {
      const op = expr[addIdx];
      const left = evalExpression(expr.slice(0, addIdx), scope);
      const right = evalExpression(expr.slice(addIdx + 1), scope);
      if (op === '+') {
        if (typeof left === 'string' || typeof right === 'string') {
          return `${formatValue(left)}${formatValue(right)}`;
        }
        return Number(left) + Number(right);
      }
      return Number(left) - Number(right);
    }

    // Multiplicative *, /, %
    const mulIdx = findLastTopLevelOperator(expr, ['*', '/', '%']);
    if (mulIdx !== -1) {
      const op = expr[mulIdx];
      const left = Number(evalExpression(expr.slice(0, mulIdx), scope));
      const right = Number(evalExpression(expr.slice(mulIdx + 1), scope));
      if (op === '*') return left * right;
      if (op === '/') {
        if (right === 0) throw new Error('DivideByZeroException: Attempted to divide by zero.');
        return Number.isInteger(left) && Number.isInteger(right) ? Math.trunc(left / right) : left / right;
      }
      return left % right;
    }

    // Unary ! or -
    if (expr.startsWith('!')) {
      return !evalExpression(expr.slice(1), scope);
    }
    if (expr.startsWith('-')) {
      return -Number(evalExpression(expr.slice(1), scope));
    }

    // Postfix ++ / --
    if (expr.endsWith('++') || expr.endsWith('--')) {
      const varName = expr.slice(0, -2).trim();
      const found = getVar(scope, varName);
      if (found.found) {
        const oldVal = Number(found.value);
        setVar(scope, varName, expr.endsWith('++') ? oldVal + 1 : oldVal - 1);
        return oldVal;
      }
    }

    // Indexing arr[i] or dict[key]
    const indexMatch = expr.match(/^([A-Za-z_][A-Za-z0-9_]*)\[([\s\S]+)\]$/);
    if (indexMatch) {
      const target = getVar(scope, indexMatch[1]).value;
      const key = evalExpression(indexMatch[2], scope);
      if (Array.isArray(target)) return target[Number(key)];
      if (target instanceof Map) return target.get(key);
      if (typeof target === 'string') return target[Number(key)];
    }

    // Member access or method call: obj.Prop or obj.Method(args)
    const callParts = splitTrailingMethodCall(expr);
    if (callParts) {
      const { receiverName, methodName, argsRaw } = callParts;

      // Special LINQ lambda support: nums.Where(x => x > 2) or nums.Select(x => x * 2)
      if ((methodName === 'Where' || methodName === 'Select') && argsRaw.includes('=>')) {
        const receiver = evalExpression(receiverName, scope);
        if (Array.isArray(receiver)) {
          const arrowIdx = argsRaw.indexOf('=>');
          const param = argsRaw.slice(0, arrowIdx).trim();
          const bodyExpr = argsRaw.slice(arrowIdx + 2).trim();
          if (methodName === 'Where') {
            return receiver.filter((item) => {
              const lambdaScope: EnvScope = { vars: { [param]: item }, parent: scope };
              return Boolean(evalExpression(bodyExpr, lambdaScope));
            });
          }
          return receiver.map((item) => {
            const lambdaScope: EnvScope = { vars: { [param]: item }, parent: scope };
            return evalExpression(bodyExpr, lambdaScope);
          });
        }
      }

      const args = argsRaw ? splitTopLevel(argsRaw, ',').map((a) => evalExpression(a, scope)) : [];

      if (receiverName === 'Console') {
        if (methodName === 'WriteLine') {
          outputChunks.push((args.length ? formatValue(args[0]) : '') + '\n');
          return undefined;
        }
        if (methodName === 'Write') {
          outputChunks.push(args.length ? formatValue(args[0]) : '');
          return undefined;
        }
      }

      if (receiverName === 'Math') {
        if (methodName === 'Max') return Math.max(Number(args[0]), Number(args[1]));
        if (methodName === 'Min') return Math.min(Number(args[0]), Number(args[1]));
        if (methodName === 'Abs') return Math.abs(Number(args[0]));
        if (methodName === 'Sqrt') return Math.sqrt(Number(args[0]));
        if (methodName === 'Pow') return Math.pow(Number(args[0]), Number(args[1]));
        if (methodName === 'Round') return Math.round(Number(args[0]));
      }

      if (receiverName === 'string' && methodName === 'Join') {
        const sep = String(args[0] ?? ', ');
        const col = Array.isArray(args[1]) ? args[1] : [];
        return col.map(formatValue).join(sep);
      }

      const receiver = evalExpression(receiverName, scope);
      if (isInstance(receiver)) {
        if (receiver.__className === 'Random' && methodName === 'Next') {
          const min = args.length >= 2 ? Number(args[0]) : 0;
          const max = args.length >= 2 ? Number(args[1]) : Number(args[0] ?? 100);
          return Math.floor(Math.random() * (max - min)) + min;
        }
        const mDef = resolveClassMethod(receiver.__className, methodName);
        if (mDef) {
          return invokeMethod(mDef, args, scope, receiver);
        }
      }

      if (Array.isArray(receiver)) {
        if (methodName === 'Add') {
          receiver.push(args[0]);
          return undefined;
        }
        if (methodName === 'Remove') {
          const i = receiver.indexOf(args[0]);
          if (i !== -1) receiver.splice(i, 1);
          return i !== -1;
        }
        if (methodName === 'Contains') return receiver.includes(args[0]);
        if (methodName === 'Sort') {
          receiver.sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))));
          return undefined;
        }
        if (methodName === 'Reverse') {
          receiver.reverse();
          return undefined;
        }
        if (methodName === 'ToList' || methodName === 'ToArray') return [...receiver];
        if (methodName === 'Sum') return receiver.reduce((acc: number, v) => acc + Number(v), 0);
      }

      if (receiver instanceof Map) {
        if (methodName === 'Add') {
          receiver.set(args[0], args[1]);
          return undefined;
        }
        if (methodName === 'ContainsKey') return receiver.has(args[0]);
        if (methodName === 'Remove') return receiver.delete(args[0]);
      }

      if (typeof receiver === 'string') {
        if (methodName === 'ToUpper') return receiver.toUpperCase();
        if (methodName === 'ToLower') return receiver.toLowerCase();
        if (methodName === 'Contains') return receiver.includes(String(args[0]));
        if (methodName === 'Trim') return receiver.trim();
        if (methodName === 'Replace') return receiver.replaceAll(String(args[0]), String(args[1]));
      }

      if (typeof receiver === 'number' && methodName === 'ToString') {
        return String(receiver);
      }
    }

    // Global / local method call: Foo(arg1, arg2)
    const directCallMatch = expr.match(/^([A-Za-z_][A-Za-z0-9_]*)\(([\s\S]*)\)$/);
    if (directCallMatch) {
      const mName = directCallMatch[1];
      const argsRaw = directCallMatch[2].trim();
      const args = argsRaw ? splitTopLevel(argsRaw, ',').map((a) => evalExpression(a, scope)) : [];
      const selfFound = getVar(scope, 'this');
      if (selfFound.found && isInstance(selfFound.value)) {
        const clsMethod = resolveClassMethod(selfFound.value.__className, mName);
        if (clsMethod) return invokeMethod(clsMethod, args, scope, selfFound.value);
      }
      if (globalMethods[mName]) {
        return invokeMethod(globalMethods[mName], args, scope);
      }
      throw new Error(`The name "${mName}" does not exist in the current context.`);
    }

    // Property access: obj.Length / obj.Count / instance.Prop
    const propAccessMatch = expr.match(/^([\s\S]+)\.([A-Za-z_][A-Za-z0-9_]*)$/);
    if (propAccessMatch) {
      const receiver = evalExpression(propAccessMatch[1], scope);
      const prop = propAccessMatch[2];
      if (Array.isArray(receiver) && (prop === 'Length' || prop === 'Count')) return receiver.length;
      if (typeof receiver === 'string' && prop === 'Length') return receiver.length;
      if (receiver instanceof Map && prop === 'Count') return receiver.size;
      if (isInstance(receiver) && prop in receiver.fields) return receiver.fields[prop];
    }

    // Variable lookup
    if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(expr)) {
      const found = getVar(scope, expr);
      if (found.found) return found.value;
      const selfFound = getVar(scope, 'this');
      if (selfFound.found && isInstance(selfFound.value) && expr in selfFound.value.fields) {
        return selfFound.value.fields[expr];
      }
      throw new Error(`The name "${expr}" does not exist in the current context.`);
    }

    throw new Error(`Could not evaluate expression: ${expr}`);
  }

  function invokeMethod(
    method: MethodDef,
    args: unknown[],
    callerScope: EnvScope,
    instance?: ClassInstance
  ): unknown {
    recursionDepth++;
    if (recursionDepth > MAX_RECURSION) {
      throw new Error('StackOverflowException: Maximum recursion depth exceeded.');
    }
    try {
      const methodScope: EnvScope = {
        vars: instance ? { this: instance } : {},
        parent: callerScope,
      };
      method.params.forEach((param, idx) => {
        methodScope.vars[param] = args[idx];
      });
      try {
        execBlock(method.body, methodScope);
      } catch (signal) {
        if (signal instanceof ReturnSignal) return signal.value;
        throw signal;
      }
      return undefined;
    } finally {
      recursionDepth--;
    }
  }

  function execStatement(stmtRaw: string, scope: EnvScope): void {
    tickStep();
    const stmt = stmtRaw.trim();
    if (!stmt) return;

    if (stmt === 'break') throw new BreakSignal();
    if (stmt === 'continue') throw new ContinueSignal();
    if (stmt === 'return') throw new ReturnSignal(undefined);
    if (stmt.startsWith('return ')) {
      throw new ReturnSignal(evalExpression(stmt.slice(7), scope));
    }

    // Block statement { ... }
    if (stmt.startsWith('{') && stmt.endsWith('}')) {
      execBlock(stmt.slice(1, -1), { vars: {}, parent: scope });
      return;
    }

    // if / else if / else
    if (/^if\s*\(/.test(stmt)) {
      execIfChain(stmt, scope);
      return;
    }

    // switch (...) { ... }
    if (/^switch\s*\(/.test(stmt)) {
      execSwitch(stmt, scope);
      return;
    }

    // while (...) { ... }
    if (/^while\s*\(/.test(stmt)) {
      const openP = stmt.indexOf('(');
      const closeP = findMatchingParen(stmt, openP);
      const condExpr = stmt.slice(openP + 1, closeP);
      const bodyRaw = stmt.slice(closeP + 1).trim();
      const body = bodyRaw.startsWith('{') ? bodyRaw.slice(1, -1) : bodyRaw + ';';

      while (Boolean(evalExpression(condExpr, scope))) {
        tickStep();
        try {
          execBlock(body, { vars: {}, parent: scope });
        } catch (sig) {
          if (sig instanceof BreakSignal) break;
          if (sig instanceof ContinueSignal) continue;
          throw sig;
        }
      }
      return;
    }

    // foreach (var x in collection) { ... }
    if (/^foreach\s*\(/.test(stmt)) {
      const openP = stmt.indexOf('(');
      const closeP = findMatchingParen(stmt, openP);
      const header = stmt.slice(openP + 1, closeP).trim();
      const inMatch = header.match(/^(?:[A-Za-z_][A-Za-z0-9_<>,\s]*?)\s+([A-Za-z_][A-Za-z0-9_]*)\s+in\s+([\s\S]+)$/);
      if (!inMatch) throw new Error(`Invalid foreach syntax: ${header}`);
      const itemVar = inMatch[1];
      const collection = evalExpression(inMatch[2], scope);
      const bodyRaw = stmt.slice(closeP + 1).trim();
      const body = bodyRaw.startsWith('{') ? bodyRaw.slice(1, -1) : bodyRaw + ';';

      const iterable =
        collection instanceof Map
          ? Array.from(collection.entries()).map(([k, v]) => ({ __className: 'KeyValuePair', fields: { Key: k, Value: v } }))
          : Array.isArray(collection)
            ? collection
            : typeof collection === 'string'
              ? collection.split('')
              : [];

      for (const item of iterable) {
        tickStep();
        try {
          execBlock(body, { vars: { [itemVar]: item }, parent: scope });
        } catch (sig) {
          if (sig instanceof BreakSignal) break;
          if (sig instanceof ContinueSignal) continue;
          throw sig;
        }
      }
      return;
    }

    // for (init; cond; incr) { ... }
    if (/^for\s*\(/.test(stmt)) {
      const openP = stmt.indexOf('(');
      const closeP = findMatchingParen(stmt, openP);
      const header = stmt.slice(openP + 1, closeP);
      const parts = splitTopLevel(header, ';');
      const loopScope: EnvScope = { vars: {}, parent: scope };
      if (parts[0]) execStatement(parts[0], loopScope);
      const condExpr = parts[1] || 'true';
      const incrExpr = parts[2] || '';
      const bodyRaw = stmt.slice(closeP + 1).trim();
      const body = bodyRaw.startsWith('{') ? bodyRaw.slice(1, -1) : bodyRaw + ';';

      while (Boolean(evalExpression(condExpr, loopScope))) {
        tickStep();
        try {
          execBlock(body, { vars: {}, parent: loopScope });
        } catch (sig) {
          if (sig instanceof BreakSignal) break;
          if (sig instanceof ContinueSignal) {
            if (incrExpr) execStatement(incrExpr, loopScope);
            continue;
          }
          throw sig;
        }
        if (incrExpr) execStatement(incrExpr, loopScope);
      }
      return;
    }

    // Variable declaration: const? type name = value; or type name;
    const varDeclMatch = stmt.match(
      /^(?:const\s+)?(?:var|int|double|float|decimal|string|bool|char|List<[^>]+>|Dictionary<[^>]+>|[A-Z][A-Za-z0-9_]*)(?:\[\])?\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s*=\s*([\s\S]+))?$/
    );
    if (varDeclMatch) {
      const varName = varDeclMatch[1];
      const value = varDeclMatch[2] !== undefined ? evalExpression(varDeclMatch[2], scope) : undefined;
      scope.vars[varName] = value;
      return;
    }

    // Compound assignments (+=, -=, *=, /=)
    const compMatch = stmt.match(/^([A-Za-z_][A-Za-z0-9_.\[\]"]*)\s*(\+=|-=|\*=|\/=)\s*([\s\S]+)$/);
    if (compMatch) {
      const target = compMatch[1].trim();
      const op = compMatch[2];
      const rhs = evalExpression(compMatch[3], scope);
      const current = evalExpression(target, scope);
      const nextVal =
        op === '+='
          ? typeof current === 'string' || typeof rhs === 'string'
            ? `${formatValue(current)}${formatValue(rhs)}`
            : Number(current) + Number(rhs)
          : op === '-='
            ? Number(current) - Number(rhs)
            : op === '*='
              ? Number(current) * Number(rhs)
              : Number(current) / Number(rhs);
      assignTarget(target, nextVal, scope);
      return;
    }

    // Simple assignment: x = expr | arr[i] = expr | obj.Prop = expr
    const assignIdx = findTopLevelAssignment(stmt);
    if (assignIdx !== -1) {
      const lhs = stmt.slice(0, assignIdx).trim();
      const rhs = evalExpression(stmt.slice(assignIdx + 1), scope);
      assignTarget(lhs, rhs, scope);
      return;
    }

    // Expression statement (e.g. Console.WriteLine(...), i++, list.Add(...))
    evalExpression(stmt, scope);
  }

  function assignTarget(lhs: string, value: unknown, scope: EnvScope) {
    const bracketMatch = lhs.match(/^([A-Za-z_][A-Za-z0-9_]*)\[([\s\S]+)\]$/);
    if (bracketMatch) {
      const col = getVar(scope, bracketMatch[1]).value;
      const key = evalExpression(bracketMatch[2], scope);
      if (Array.isArray(col)) col[Number(key)] = value;
      else if (col instanceof Map) col.set(key, value);
      return;
    }

    const propMatch = lhs.match(/^([A-Za-z_][A-Za-z0-9_]*)\.([A-Za-z_][A-Za-z0-9_]*)$/);
    if (propMatch) {
      const receiver = getVar(scope, propMatch[1]).value;
      if (isInstance(receiver)) {
        receiver.fields[propMatch[2]] = value;
        return;
      }
    }

    if (!setVar(scope, lhs, value)) {
      const selfFound = getVar(scope, 'this');
      if (selfFound.found && isInstance(selfFound.value) && lhs in selfFound.value.fields) {
        selfFound.value.fields[lhs] = value;
        return;
      }
      scope.vars[lhs] = value;
    }
  }

  function execIfChain(stmt: string, scope: EnvScope) {
    let cursor = 0;
    while (cursor < stmt.length) {
      while (cursor < stmt.length && /\s/.test(stmt[cursor])) cursor++;
      const rem = stmt.slice(cursor);
      if (rem.startsWith('if') || rem.startsWith('else if')) {
        const openP = stmt.indexOf('(', cursor);
        const closeP = findMatchingParen(stmt, openP);
        const condExpr = stmt.slice(openP + 1, closeP);
        let bodyStart = closeP + 1;
        while (bodyStart < stmt.length && /\s/.test(stmt[bodyStart])) bodyStart++;
        let bodyText = '';
        if (stmt[bodyStart] === '{') {
          const closeB = findMatchingBrace(stmt, bodyStart);
          bodyText = stmt.slice(bodyStart + 1, closeB);
          cursor = closeB + 1;
        } else {
          const semi = stmt.indexOf(';', bodyStart);
          bodyText = stmt.slice(bodyStart, semi + 1);
          cursor = semi + 1;
        }

        if (Boolean(evalExpression(condExpr, scope))) {
          execBlock(bodyText, { vars: {}, parent: scope });
          return;
        }
      } else if (rem.startsWith('else')) {
        let bodyStart = cursor + 4;
        while (bodyStart < stmt.length && /\s/.test(stmt[bodyStart])) bodyStart++;
        if (stmt[bodyStart] === '{') {
          const closeB = findMatchingBrace(stmt, bodyStart);
          execBlock(stmt.slice(bodyStart + 1, closeB), { vars: {}, parent: scope });
        } else {
          execBlock(stmt.slice(bodyStart), { vars: {}, parent: scope });
        }
        return;
      } else {
        break;
      }
    }
  }

  function execSwitch(stmt: string, scope: EnvScope) {
    const openP = stmt.indexOf('(');
    const closeP = findMatchingParen(stmt, openP);
    const switchVal = evalExpression(stmt.slice(openP + 1, closeP), scope);
    const openB = stmt.indexOf('{', closeP);
    const closeB = findMatchingBrace(stmt, openB);
    const inner = stmt.slice(openB + 1, closeB);

    const caseBlocks: Array<{ label: string | 'default'; body: string }> = [];
    const regex = /(case\s+([^:]+):|default\s*:)/g;
    const matches: Array<{ index: number; end: number; label: string }> = [];
    let m: RegExpExecArray | null;
    while ((m = regex.exec(inner)) !== null) {
      matches.push({
        index: m.index,
        end: m.index + m[0].length,
        label: m[2] ? m[2].trim() : 'default',
      });
    }
    for (let i = 0; i < matches.length; i++) {
      const nextIdx = i + 1 < matches.length ? matches[i + 1].index : inner.length;
      caseBlocks.push({
        label: matches[i].label,
        body: inner.slice(matches[i].end, nextIdx).trim(),
      });
    }

    let matched = false;
    for (const c of caseBlocks) {
      if (!matched) {
        if (c.label === 'default') {
          matched = true;
        } else {
          const caseVal = evalExpression(c.label, scope);
          if (caseVal === switchVal) matched = true;
        }
      }
      if (matched) {
        try {
          execBlock(c.body, { vars: {}, parent: scope });
        } catch (sig) {
          if (sig instanceof BreakSignal) break;
          throw sig;
        }
      }
    }
  }

  function execBlock(blockSource: string, scope: EnvScope) {
    const statements = splitStatements(blockSource);
    for (const s of statements) {
      execStatement(s, scope);
    }
  }

  try {
    const rootScope: EnvScope = { vars: {}, parent: null };
    execBlock(topLevelStatementsSource, rootScope);
    const finalOutput = outputChunks.join('').replace(/\n$/, '');
    return {
      success: true,
      output: finalOutput || '(Program finished with no console output)',
    };
  } catch (err) {
    return {
      success: false,
      output: outputChunks.join(''),
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function isSingleLiteral(expr: string, quote: string): boolean {
  for (let i = 1; i < expr.length - 1; i++) {
    if (expr[i] === quote && expr[i - 1] !== '\\') return false;
  }
  return true;
}

function splitTrailingMethodCall(
  expr: string
): { receiverName: string; methodName: string; argsRaw: string } | null {
  if (!expr.endsWith(')')) return null;
  let depth = 0;
  let inStr = false;
  let inChar = false;
  let openParen = -1;
  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i];
    if (!inChar && ch === '"' && expr[i - 1] !== '\\') inStr = !inStr;
    else if (!inStr && ch === "'" && expr[i - 1] !== '\\') inChar = !inChar;
    if (inStr || inChar) continue;
    if (ch === ')') depth++;
    else if (ch === '(') {
      depth--;
      if (depth === 0) {
        openParen = i;
        break;
      }
    }
  }
  if (openParen <= 0) return null;
  const beforeParen = expr.slice(0, openParen);
  const dotMatch = beforeParen.match(/^([\s\S]+)\.([A-Za-z_][A-Za-z0-9_]*)$/);
  if (!dotMatch) return null;
  return {
    receiverName: dotMatch[1].trim(),
    methodName: dotMatch[2],
    argsRaw: expr.slice(openParen + 1, -1).trim(),
  };
}

function findTopLevelOperator(expr: string, op: string): number {
  let p = 0;
  let b = 0;
  let br = 0;
  let inStr = false;
  let inChar = false;
  for (let i = 0; i <= expr.length - op.length; i++) {
    const ch = expr[i];
    if (!inChar && ch === '"' && expr[i - 1] !== '\\') inStr = !inStr;
    else if (!inStr && ch === "'" && expr[i - 1] !== '\\') inChar = !inChar;
    if (inStr || inChar) continue;
    if (ch === '(') p++;
    else if (ch === ')') p--;
    else if (ch === '{') b++;
    else if (ch === '}') b--;
    else if (ch === '[') br++;
    else if (ch === ']') br--;
    if (p === 0 && b === 0 && br === 0 && expr.slice(i, i + op.length) === op) {
      if (op === '<' && expr[i + 1] === '=') continue;
      if (op === '>' && (expr[i + 1] === '=' || expr[i - 1] === '=')) continue;
      return i;
    }
  }
  return -1;
}

function findLastTopLevelAdditive(expr: string): number {
  let p = 0;
  let b = 0;
  let br = 0;
  let inStr = false;
  let inChar = false;
  let found = -1;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (!inChar && ch === '"' && expr[i - 1] !== '\\') inStr = !inStr;
    else if (!inStr && ch === "'" && expr[i - 1] !== '\\') inChar = !inChar;
    if (inStr || inChar) continue;
    if (ch === '(') p++;
    else if (ch === ')') p--;
    else if (ch === '{') b++;
    else if (ch === '}') b--;
    else if (ch === '[') br++;
    else if (ch === ']') br--;
    if (p === 0 && b === 0 && br === 0 && (ch === '+' || ch === '-') && i > 0) {
      const prev = expr[i - 1];
      if (!'+-*/%=!<>&|('.includes(prev) && expr[i + 1] !== '+' && expr[i + 1] !== '-') {
        found = i;
      }
    }
  }
  return found;
}

function findLastTopLevelOperator(expr: string, ops: string[]): number {
  let p = 0;
  let b = 0;
  let br = 0;
  let inStr = false;
  let inChar = false;
  let found = -1;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (!inChar && ch === '"' && expr[i - 1] !== '\\') inStr = !inStr;
    else if (!inStr && ch === "'" && expr[i - 1] !== '\\') inChar = !inChar;
    if (inStr || inChar) continue;
    if (ch === '(') p++;
    else if (ch === ')') p--;
    else if (ch === '{') b++;
    else if (ch === '}') b--;
    else if (ch === '[') br++;
    else if (ch === ']') br--;
    if (p === 0 && b === 0 && br === 0 && ops.includes(ch)) {
      found = i;
    }
  }
  return found;
}

function findTopLevelAssignment(stmt: string): number {
  let p = 0;
  let b = 0;
  let br = 0;
  let inStr = false;
  let inChar = false;
  for (let i = 0; i < stmt.length; i++) {
    const ch = stmt[i];
    if (!inChar && ch === '"' && stmt[i - 1] !== '\\') inStr = !inStr;
    else if (!inStr && ch === "'" && stmt[i - 1] !== '\\') inChar = !inChar;
    if (inStr || inChar) continue;
    if (ch === '(') p++;
    else if (ch === ')') p--;
    else if (ch === '{') b++;
    else if (ch === '}') b--;
    else if (ch === '[') br++;
    else if (ch === ']') br--;
    if (
      p === 0 &&
      b === 0 &&
      br === 0 &&
      ch === '=' &&
      stmt[i + 1] !== '=' &&
      stmt[i + 1] !== '>' &&
      !'=!<>+-*/'.includes(stmt[i - 1] || '')
    ) {
      return i;
    }
  }
  return -1;
}
