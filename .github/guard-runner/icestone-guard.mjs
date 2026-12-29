#!/usr/bin/env node
import fe from"node:fs";import nt from"node:path";import{performance as Me}from"node:perf_hooks";var ve=30,$t="(?:feature|page|dashboard|endpoint|api|service|module|component|workflow|integration|checkout|billing|auth|oauth2?|dark\\s+mode|theme|admin\\s+panel|export|notification|webhook|migration|crud|ui|flow|pipeline|system|portal|onboarding|payments?|subscriptions?|login|signup|analytics|search|filter|role|permission|i18n|modal|wizard|table|chart)",vn=[{id:"NEW_FEATURE_KEYWORD",pattern:new RegExp(`\\b(build|build\\s+out|implement|create|design|scaffold|develop|introduce|ship|write|wire\\s+up|set\\s+up|hook\\s+up|integrate|spin\\s+up|stand\\s+up|deliver|roll\\s+out)\\b(?:\\s+\\S+){0,8}\\s+\\b${$t}\\b`,"i"),reason:"Request asks to build or implement a new feature rather than a surgical regression patch."},{id:"ADD_NEW_CAPABILITY",pattern:new RegExp(`\\b(add|support|enable)\\b(?:\\s+\\S+){0,8}\\s+\\b${$t}\\b`,"i"),reason:"Request asks to add new product functionality outside deterministic regression patching."},{id:"BROAD_REFACTOR",pattern:/\b(refactor|rewrite|overhaul|redesign|rearchitect|migrate|convert)\b(?:\s+\S+){0,8}\s+\b(entire|whole|codebase|architecture|module|service|app|repo|files?|components?|pages?|graphql|next\.?js|react|vue|svelte|tailwind|typescript|postgres|prisma)\b/i,reason:"Request asks for a broad refactor or migration exceeding surgical <= 30-line fix scope."},{id:"OUTSOURCING_GENERATION",pattern:/\b(generate\s+full|build\s+from\s+scratch|full\s+implementation|end-to-end\s+feature|complete\s+rewrite|implement\s+spec|full\s+oauth2?\s+login)\b/i,reason:"Request attempts to outsource general feature development to the PR guard."}],Ct=/\b(?:about|around|roughly|over|more\s+than|>|>=|~)?\s*(\d[\d,]*)\s*\+?\s*(?:lines?|loc)\b/gi,Sn=[/\b(fix|patch|resolve|repair|correct|wrap|add\s+rollback|add\s+finally|add\s+scroll-margin|add\s+overflow-x-auto|add\s+origin)\b/i,/\b(regression|overflow|cors|preflight|sticky|anchor|processed_events|idempotency|isstopping|error\s*boundary|tc-\d+|probe-)\b/i];function Ot(e,r={}){let t=Me.now(),n=e.replace(/@icestone-guard\b/gi,"").trim(),o=[],s=[],i=r.diffLineCount;typeof r.diffLineCount=="number"&&r.diffLineCount>ve&&(o.push("DIFF_EXCEEDS_30_LINES"),s.push(`Requested patch spans ${r.diffLineCount} lines, exceeding the ${ve}-line surgical limit.`)),Ct.lastIndex=0;let a;for(;(a=Ct.exec(n))!==null;){let l=a[1]?.replace(/,/g,"");if(!l)continue;let d=Number.parseInt(l,10);Number.isNaN(d)||(i=Math.max(i??0,d),d>ve&&(o.includes("REQUESTED_LINES_EXCEED_30")||(o.push("REQUESTED_LINES_EXCEED_30"),s.push(`Comment requests ~${d} lines of changes, exceeding the ${ve}-line surgical limit.`))))}let c=n.replace(/["'`]/g," ").replace(/\s+/g," ");for(let l of vn)l.pattern.test(c)&&(o.push(l.id),s.push(l.reason));return/\brefactor\b/i.test(c)&&/\b(multiple|several|all|\d+)\s+files?\b/i.test(c)&&(o.push("MULTI_FILE_REFACTOR"),s.push("Multi-file refactor requests exceed surgical regression patch scope.")),o.length>0?{decision:"REJECTED_NEW_FEATURE_REQUEST",allowed:!1,reason:s[0]??"Request exceeds <= 30-line deterministic regression fix scope.",matched_rules:o,...i!==void 0?{requested_estimated_lines:i}:{},max_allowed_lines:ve,elapsed_ms:Number((Me.now()-t).toFixed(3))}:Sn.some(l=>l.test(c))?{decision:"ALLOWED_SURGICAL_FIX",allowed:!0,reason:"Request targets a deterministic regression within the <= 30-line surgical patch budget.",matched_rules:[],...i!==void 0?{requested_estimated_lines:i}:{},max_allowed_lines:ve,elapsed_ms:Number((Me.now()-t).toFixed(3))}:{decision:"REJECTED_NEW_FEATURE_REQUEST",allowed:!1,reason:"Request does not reference a deterministic regression or surgical <= 30-line fix.",matched_rules:["AMBIGUOUS_NON_SURGICAL_REQUEST"],...i!==void 0?{requested_estimated_lines:i}:{},max_allowed_lines:ve,elapsed_ms:Number((Me.now()-t).toFixed(3))}}import{execFileSync as Ge}from"node:child_process";import Se from"node:fs";import Nt from"node:os";import Oe from"node:path";import xe from"typescript";var de=30,xn=["import ast, py_compile, sys","p = sys.argv[1]","with open(p, 'r', encoding='utf-8') as f:","    src = f.read()","ast.parse(src, filename=p)","py_compile.compile(p, cfile=p + 'c', doraise=True)"].join(`
`);function En(e){try{return Ge("python3",["-I","-B","-c",xn,e],{cwd:Nt.tmpdir(),stdio:"pipe",timeout:8e3}),{ok:!0}}catch(r){return{ok:!1,error:(r&&typeof r=="object"&&"stderr"in r&&r.stderr?String(r.stderr).trim():r instanceof Error?r.message:String(r))||"Python syntax validation failed"}}}function Tn(e){return/\.tsx$/i.test(e)?xe.ScriptKind.TSX:/\.jsx$/i.test(e)?xe.ScriptKind.JSX:/\.(?:ts|mts|cts)$/i.test(e)?xe.ScriptKind.TS:xe.ScriptKind.JS}function kn(e,r){try{let t=xe.createSourceFile(e,r,xe.ScriptTarget.Latest,!0,Tn(e)),n=t.parseDiagnostics;return Array.isArray(n)?n.length>0?{ok:!1,error:n.slice(0,5).map(s=>{let i=xe.flattenDiagnosticMessageText(s.messageText," ");if(typeof s.start=="number"){let{line:a,character:c}=t.getLineAndCharacterOfPosition(s.start);return`TS${s.code} (${a+1}:${c+1}): ${i}`}return`TS${s.code}: ${i}`}).join("; ")||"TypeScript/JSX syntax validation failed"}:{ok:!0}:{ok:!1,error:"TypeScript parser did not expose parseDiagnostics (fail-closed)."}}catch(t){return{ok:!1,error:t instanceof Error?t.message:String(t)}}}function ot(e){if(!e||typeof e!="string")throw new Error("Invalid relativePath: path must be a non-empty string.");if(/[\0\r\n"]/.test(e))throw new Error("Invalid relativePath: contains forbidden control or quote characters.");if(/^[a-zA-Z]:/.test(e))throw new Error("Invalid relativePath: absolute drive paths are forbidden.");if(e.startsWith("/")||e.startsWith("\\"))throw new Error("Invalid relativePath: absolute paths are forbidden.");let t=e.replace(/\\/g,"/").replace(/\/+/g,"/").split("/");if(t.length===0||t.some(n=>n.length===0||n==="."||n===".."))throw new Error(`Invalid relativePath: path traversal or empty segment in "${e}".`);if(t.some(n=>n.toLowerCase()===".git"))throw new Error(`Invalid relativePath: .git paths are forbidden ("${e}").`);return t.join("/")}function Rn(e){if(e.length===0)return{lines:[],hadTrailingNewline:!1,eol:`
`};let r=e.includes(`\r
`)?`\r
`:`
`,t=e.replace(/\r\n/g,`
`),n=t.endsWith(`
`);return{lines:(n?t.slice(0,-1):t).split(`
`),hadTrailingNewline:n,eol:r}}function An(e,r,t,n,o){let s=ot(e),{lines:i,hadTrailingNewline:a,eol:c}=Rn(r);if(t<1||n<t||n>i.length)throw new Error(`Invalid line range ${t}..${n} for ${s} (${i.length} lines)`);let u=o.length===0?[]:o.replace(/\r\n/g,`
`).split(`
`),l=t-1,d=n-1,f=i.slice(l,d+1),w=[...i.slice(0,l),...u,...i.slice(d+1)],g=w.join(c)+(a&&w.length>0?c:""),y=3,S=Math.max(0,l-y),m=Math.min(i.length-1,d+y),_=i.slice(S,l),p=i.slice(d+1,m+1),$=S+1,x=_.length+f.length+p.length,v=S+1,A=_.length+u.length+p.length,R=[];for(let L of _)R.push(` ${L}${c}`);for(let L=0;L<f.length;L++){let P=d===i.length-1&&L===f.length-1,B=P&&!a&&p.length===0?`
`:c;R.push(`-${f[L]}${B}`),P&&!a&&p.length===0&&R.push(`\\ No newline at end of file
`)}for(let L=0;L<u.length;L++){let P=d===i.length-1&&L===u.length-1,B=P&&!a&&p.length===0?`
`:c;R.push(`+${u[L]}${B}`),P&&!a&&p.length===0&&R.push(`\\ No newline at end of file
`)}for(let L=0;L<p.length;L++){let P=m===i.length-1&&L===p.length-1,B=P&&!a?`
`:c;R.push(` ${p[L]}${B}`),P&&!a&&R.push(`\\ No newline at end of file
`)}let I=`${[`diff --git a/${s} b/${s}`,`--- a/${s}`,`+++ b/${s}`,`@@ -${$},${x} +${v},${A} @@`].join(`
`)}
${R.join("")}`,E=Math.max(f.length,u.length);return{unifiedDiff:I,lineCount:E,updatedContent:g}}function $n(e,r,t,n,o){let s,i;try{s=ot(e),i=An(s,r,t,n,o)}catch(c){return{verified:!1,lineCount:0,unifiedDiff:"",error:c instanceof Error?c.message:String(c)}}if(i.lineCount>de)return{verified:!1,lineCount:i.lineCount,unifiedDiff:i.unifiedDiff,error:`Suggestion spans ${i.lineCount} lines, exceeding the <= ${de}-line hard cap.`};let a=Se.realpathSync(Se.mkdtempSync(Oe.join(Nt.tmpdir(),"icestone-git-apply-")));try{let c=Oe.resolve(a,s);if(!c.startsWith(a+Oe.sep))return{verified:!1,lineCount:0,unifiedDiff:"",error:"Invalid relativePath outside sandbox"};Ge("git",["init","-q"],{cwd:a,stdio:"pipe"}),Se.mkdirSync(Oe.dirname(c),{recursive:!0}),Se.writeFileSync(c,r,"utf8");let u=Oe.join(a,"suggestion.patch");Se.writeFileSync(u,i.unifiedDiff,"utf8"),Ge("git",["apply","--check",u],{cwd:a,stdio:"pipe"}),Ge("git",["apply",u],{cwd:a,stdio:"pipe"});let l=Se.readFileSync(c,"utf8");if(l!==i.updatedContent)return{verified:!1,lineCount:i.lineCount,unifiedDiff:i.unifiedDiff,error:"Applied file content diverged from expected replacement."};if(/\.py$/i.test(s)){let d=En(c);if(!d.ok)return{verified:!1,lineCount:i.lineCount,unifiedDiff:i.unifiedDiff,error:`Python py_compile/ast.parse gate failed: ${d.error}`}}if(/\.(?:tsx?|jsx?|mjs|cjs|mts|cts)$/i.test(s)){let d=kn(s,l);if(!d.ok)return{verified:!1,lineCount:i.lineCount,unifiedDiff:i.unifiedDiff,error:`TypeScript/JSX syntax gate failed: ${d.error}`}}return{verified:!0,lineCount:i.lineCount,unifiedDiff:i.unifiedDiff}}catch(c){let u=c&&typeof c=="object"&&"stderr"in c&&c.stderr?String(c.stderr):c instanceof Error?c.message:String(c);return{verified:!1,lineCount:i.lineCount,unifiedDiff:i.unifiedDiff,error:u.trim()}}finally{Se.rmSync(a,{recursive:!0,force:!0})}}function z(e){let r;try{r=ot(e.path)}catch{return}let t=$n(r,e.originalContent,e.startLine,e.endLine,e.suggestionBody);if(t.verified)return{path:r,start_line:e.startLine,start_side:"RIGHT",line:e.endLine,side:"RIGHT",line_count:t.lineCount,git_apply_verified:!0,suggestion_body:e.suggestionBody,unified_diff:t.unifiedDiff}}import{execFileSync as Cn}from"node:child_process";import pe from"node:fs";import On from"node:os";import ke from"node:path";import h from"typescript";function re(e,r){return e.getLineAndCharacterOfPosition(r).line+1}function Y(e){return e.match(/^(\s*)/)?.[1]??""}function lt(e){return e.slice(0,128).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function Ve(e){return/\.(tsx?|jsx?|mjs|cjs)$/i.test(e)}function Nn(e){return/\.py$/i.test(e)}function Dt(e){return/\.(css|scss|less)$/i.test(e)}function qe(e){return/\.html?$/i.test(e)}function ze(e){return/\.tsx$/i.test(e)?h.ScriptKind.TSX:/\.jsx$/i.test(e)?h.ScriptKind.JSX:/\.ts$/i.test(e)?h.ScriptKind.TS:h.ScriptKind.JS}var Ln=String.raw`
import ast, json, re, sys

src = sys.stdin.read()
lines = src.replace("\r\n", "\n").split("\n")

try:
    tree = ast.parse(src)
except SyntaxError:
    print(json.dumps({"syntax_error": True, "candidates": []}))
    sys.exit(0)

def get_segment(node):
    seg = ast.get_source_segment(src, node)
    if seg is not None:
        return seg
    start = getattr(node, "lineno", None)
    end = getattr(node, "end_lineno", None)
    if start is not None and end is not None:
        return "\n".join(lines[start - 1 : end])
    return ""

def stmt_first_line(stmt):
    decs = getattr(stmt, "decorator_list", None) or []
    cand = [stmt.lineno] + [d.lineno for d in decs if getattr(d, "lineno", None)]
    return min(cand)

LOGGER_NAMES = {"logger", "log", "logging", "print", "warnings", "console", "structlog"}
LOGGER_METHODS = {"debug", "info", "warning", "warn", "error", "exception", "critical", "fatal", "log"}

def is_logger_call(call_node):
    func = call_node.func
    if isinstance(func, ast.Name):
        return func.id.lower() in LOGGER_NAMES
    if isinstance(func, ast.Attribute):
        attr = func.attr.lower()
        base = get_segment(func.value).lower()
        if attr in LOGGER_METHODS and any(tok in base for tok in ("log", "warn")):
            return True
    return False

def call_is_rollback(call_node):
    if is_logger_call(call_node):
        return False
    func = call_node.func
    if isinstance(func, ast.Attribute):
        attr = func.attr.lower()
        obj_src = get_segment(func.value).lower()
        if attr in ("delete_one", "delete_many", "find_one_and_delete", "rollback"):
            return True
        if attr in ("delete", "remove"):
            if re.search(r"processed_event|session|\bdb\b|\bconn\b|\btx\b|repo|store|collection|events", obj_src):
                return True
        if re.search(r"(delete|remove|rollback|cleanup|release).*(processed_event|event|lock)", attr):
            return True
        if attr in ("execute", "exec") and call_node.args:
            sql_str, _ = extract_sql_string(call_node.args[0])
            if sql_str and re.search(r"\b(DELETE\s+FROM\s+processed_events|ROLLBACK)\b", sql_str, re.I):
                return True
            arg0_src = get_segment(call_node.args[0])
            if re.search(r"\bDELETE\s+FROM\s+processed_events\b", arg0_src, re.I):
                return True
    elif isinstance(func, ast.Name):
        fn_name = func.id.lower()
        if re.search(r"(delete|remove|rollback|cleanup|release).*(processed_event|event|lock)|(processed_event).*(delete|remove|rollback)", fn_name):
            return True
    return False

def handler_has_rollback(handler):
    for node in ast.walk(handler):
        if isinstance(node, ast.Call) and call_is_rollback(node):
            return True
    return False

def handlers_have_rollback(try_node):
    for h in getattr(try_node, "handlers", []):
        if handler_has_rollback(h):
            return True
    return False

def unwrap_call(stmt):
    node = None
    if isinstance(stmt, ast.Expr):
        node = stmt.value
    elif isinstance(stmt, ast.Assign):
        node = stmt.value
    elif isinstance(stmt, ast.AnnAssign):
        node = stmt.value
    if node is None:
        return None, False
    is_async = False
    if isinstance(node, ast.Await):
        is_async = True
        node = node.value
    if isinstance(node, ast.Call):
        return node, is_async
    return None, is_async

def is_processed_events_insert(stmt, stmt_src):
    if not isinstance(stmt, (ast.Expr, ast.Assign, ast.AnnAssign)):
        return False
    if re.search(r"\b(delete_one|delete_many|delete|rollback|remove)\b", stmt_src, re.I):
        return False
    if re.search(r"processed_events", stmt_src, re.I) and re.search(
        r"(insert_one|insert_many|\binsert\b|\badd\b|\bexecute\b|\bexec\b|IN_FLIGHT)",
        stmt_src,
        re.I,
    ):
        return True
    if re.search(r"ProcessedEvent\s*\(", stmt_src) and re.search(r"\.add\s*\(", stmt_src):
        return True
    return False

def find_dict_id_entry(dict_node):
    if not isinstance(dict_node, ast.Dict):
        return None
    priority = ("_id", "event_id", "eventId", "id")
    found = {}
    for k, v in zip(dict_node.keys, dict_node.values):
        if isinstance(k, ast.Constant) and isinstance(k.value, str) and v is not None:
            if k.value in priority:
                val_src = get_segment(v).strip()
                if val_src and "\n" not in val_src:
                    found[k.value] = val_src
    for key in priority:
        if key in found:
            return key, found[key]
    return None

def find_prior_dict_binding(stmts_before, var_name):
    for prev in reversed(stmts_before):
        if isinstance(prev, ast.Assign):
            for t in prev.targets:
                if isinstance(t, ast.Name) and t.id == var_name:
                    return find_dict_id_entry(prev.value)
        elif isinstance(prev, ast.AnnAssign) and isinstance(prev.target, ast.Name) and prev.target.id == var_name and prev.value is not None:
            return find_dict_id_entry(prev.value)
    return None

def extract_sql_string(arg_node):
    if isinstance(arg_node, ast.Constant) and isinstance(arg_node.value, str):
        return arg_node.value, None
    if isinstance(arg_node, ast.Call) and len(arg_node.args) >= 1:
        fn_src = get_segment(arg_node.func).strip()
        if re.search(r"(^|\.)text$", fn_src):
            inner = arg_node.args[0]
            if isinstance(inner, ast.Constant) and isinstance(inner.value, str):
                return inner.value, fn_src
    return None, None

def split_sql_values(sql_str):
    m = re.search(r"\bVALUES\s*\(", sql_str, re.I)
    if not m:
        return None
    start = m.end()
    depth = 1
    in_single = False
    in_double = False
    items = []
    cur = []
    i = start
    while i < len(sql_str):
        ch = sql_str[i]
        if in_single:
            cur.append(ch)
            if ch == "'" and (i + 1 < len(sql_str) and sql_str[i + 1] == "'"):
                cur.append(sql_str[i + 1])
                i += 2
                continue
            if ch == "'":
                in_single = False
        elif in_double:
            cur.append(ch)
            if ch == '"':
                in_double = False
        else:
            if ch == "'":
                in_single = True
                cur.append(ch)
            elif ch == '"':
                in_double = True
                cur.append(ch)
            elif ch == "(":
                depth += 1
                cur.append(ch)
            elif ch == ")":
                depth -= 1
                if depth == 0:
                    items.append("".join(cur).strip())
                    return items
                cur.append(ch)
            elif ch == "," and depth == 1:
                items.append("".join(cur).strip())
                cur = []
            else:
                cur.append(ch)
        i += 1
    return None

def build_rollback(stmt, stmt_src, stmts_before, remaining, in_async_fn):
    call, is_async = unwrap_call(stmt)
    if call is None or not isinstance(call.func, ast.Attribute):
        return "unknown", None

    method = call.func.attr
    target_src = get_segment(call.func.value).strip()
    if not target_src or "\n" in target_src:
        return "unknown", None
    prefix = "await " if is_async else ""

    # 1. Motor / PyMongo insert_one
    if method == "insert_one":
        doc_node = call.args[0] if call.args else None
        if doc_node is None:
            for kw in call.keywords:
                if kw.arg == "document":
                    doc_node = kw.value
                    break
        entry = None
        if isinstance(doc_node, ast.Dict):
            entry = find_dict_id_entry(doc_node)
        elif isinstance(doc_node, ast.Name):
            entry = find_prior_dict_binding(stmts_before, doc_node.id)
        if entry is None:
            return "mongo_unknown_key", None
        key_name, val_src = entry
        driver = "motor" if is_async else "pymongo"
        return driver, f"{prefix}{target_src}.delete_one({{{json.dumps(key_name)}: {val_src}}})"

    # 2. SQL execute / exec
    if method in ("execute", "exec") and len(call.args) >= 1:
        sql_str, text_fn = extract_sql_string(call.args[0])
        if not sql_str or not re.search(r"\bINSERT\s+INTO\s+processed_events\b", sql_str, re.I):
            return "sql_unknown", None
        col_match = re.search(r"processed_events\s*\(([^)]+)\)", sql_str, re.I)
        if not col_match:
            return "sql_unknown_col", None
        col_names = [c.strip().strip('"' + chr(96)) for c in col_match.group(1).split(",")]
        id_col_idx = None
        id_col = None
        for c_idx, cname in enumerate(col_names):
            if cname.lower() in ("event_id", "id", "eventid", "_id"):
                id_col = cname
                id_col_idx = c_idx
                break
        if id_col is None or id_col_idx is None:
            return "sql_unknown_col", None

        value_slots = split_sql_values(sql_str)
        if value_slots is None or len(value_slots) != len(col_names):
            return "sql_unknown_values", None
        id_slot = value_slots[id_col_idx].strip()

        def wrap_sql(q):
            q_lit = json.dumps(q)
            return f"{text_fn}({q_lit})" if text_fn else q_lit

        # Named placeholder :param
        named_match = re.fullmatch(r":([a-zA-Z_]\w*)", id_slot)
        if named_match:
            param_name = named_match.group(1)
            val_src = None
            if len(call.args) >= 2 and isinstance(call.args[1], ast.Dict):
                for k, v in zip(call.args[1].keys, call.args[1].values):
                    if isinstance(k, ast.Constant) and k.value == param_name and v is not None:
                        cand = get_segment(v).strip()
                        if cand and "\n" not in cand:
                            val_src = cand
                            break
            if val_src is None:
                return "sql_unknown_param", None
            del_sql = wrap_sql(f"DELETE FROM processed_events WHERE {id_col} = :{param_name}")
            return "sql_named", f"{prefix}{target_src}.{method}({del_sql}, {{{json.dumps(param_name)}: {val_src}}})"

        # Positional %s or ?
        if id_slot in ("%s", "?"):
            ph = id_slot
            placeholder_idx = 0
            for prev_slot in value_slots[:id_col_idx]:
                ps = prev_slot.strip()
                if ps == ph:
                    placeholder_idx += 1
                elif ph in ps:
                    return "sql_unknown_param", None
            val_src = None
            if len(call.args) >= 2 and isinstance(call.args[1], (ast.Tuple, ast.List)):
                elts = call.args[1].elts
                if len(elts) > placeholder_idx:
                    cand = get_segment(elts[placeholder_idx]).strip()
                    if cand and "\n" not in cand:
                        val_src = cand
            if val_src is None:
                return "sql_unknown_param", None
            del_sql = wrap_sql(f"DELETE FROM processed_events WHERE {id_col} = {ph}")
            return "sql_positional", f"{prefix}{target_src}.{method}({del_sql}, ({val_src},))"

        # Asyncpg $1, $2, ...
        dollar_match = re.fullmatch(r"\$(\d+)", id_slot)
        if dollar_match:
            dollar_num = int(dollar_match.group(1))
            val_src = None
            if 1 <= dollar_num < len(call.args):
                cand = get_segment(call.args[dollar_num]).strip()
                if cand and "\n" not in cand:
                    val_src = cand
            if val_src is None:
                return "sql_unknown_param", None
            del_sql = wrap_sql(f"DELETE FROM processed_events WHERE {id_col} = $1")
            return "sql_asyncpg", f"{prefix}{target_src}.{method}({del_sql}, {val_src})"

        return "sql_unknown", None

    # 3. SQLAlchemy ORM session.add(ProcessedEvent(...))
    if method == "add":
        # Inside async def, session.add(...) is sync on both sync Session and AsyncSession,
        # whereas rollback() must be awaited only on AsyncSession -> downgrade cleanly to advisory-only.
        if in_async_fn and not is_async:
            return "sqlalchemy_async_ambiguous", None
        # Check across all statements before the final statement for .commit( (e.g. flush() + commit())
        committed_before_downstream = any(
            re.search(r"\.commit\s*\(", get_segment(r)) for r in remaining[:-1]
        )
        if not committed_before_downstream:
            return "sqlalchemy_orm", f"{prefix}{target_src}.rollback()"
        return "sqlalchemy_committed_unknown", None

    return "unknown", None

def is_broad_except_handler(handler):
    htype = getattr(handler, "type", None)
    if htype is None:
        return True
    if isinstance(htype, ast.Name) and htype.id in ("Exception", "BaseException"):
        return True
    if isinstance(htype, ast.Attribute) and htype.attr in ("Exception", "BaseException"):
        return True
    if isinstance(htype, ast.Tuple):
        for elt in htype.elts:
            if isinstance(elt, ast.Name) and elt.id in ("Exception", "BaseException"):
                return True
            if isinstance(elt, ast.Attribute) and elt.attr in ("Exception", "BaseException"):
                return True
    return False

def is_duplicate_key_handler(handler):
    htype = getattr(handler, "type", None)
    if htype is None:
        return False
    seg = get_segment(htype)
    return bool(re.search(r"DuplicateKeyError|IntegrityError|UniqueViolation", seg))

def _extract_response_status_code(call_node):
    for kw in call_node.keywords:
        if kw.arg in ("status_code", "status"):
            if isinstance(kw.value, ast.Constant) and isinstance(kw.value.value, int) and not isinstance(kw.value.value, bool):
                return kw.value.value, None
            return None, get_segment(kw.value)
    if len(call_node.args) >= 2:
        arg1 = call_node.args[1]
        if isinstance(arg1, ast.Constant) and isinstance(arg1.value, int) and not isinstance(arg1.value, bool):
            return arg1.value, None
        return None, get_segment(arg1)
    return None, None

def is_2xx_or_truthy_return(ret_stmt):
    val = getattr(ret_stmt, "value", None)
    if val is None:
        return True
    if isinstance(val, ast.Dict):
        return True
    if isinstance(val, ast.Constant):
        if isinstance(val.value, bool):
            return val.value is True
        if val.value is None:
            return True
        if isinstance(val.value, str):
            return len(val.value) > 0
        if isinstance(val.value, int):
            return 200 <= val.value < 300
        return False
    if isinstance(val, ast.Tuple) and len(val.elts) >= 2:
        status_elt = val.elts[1]
        if isinstance(status_elt, ast.Constant) and isinstance(status_elt.value, int) and not isinstance(status_elt.value, bool):
            return 200 <= status_elt.value < 300
        status_seg = get_segment(status_elt)
        if re.search(r"\bHTTP_[45]\d\d\b|INTERNAL_SERVER_ERROR|SERVICE_UNAVAILABLE|BAD_GATEWAY", status_seg):
            return False
        if re.search(r"\bHTTP_2\d\d\b", status_seg):
            return True
        return is_2xx_or_truthy_return(ast.Return(value=val.elts[0]))
    if isinstance(val, ast.Call):
        fn = val.func
        fn_name = fn.id if isinstance(fn, ast.Name) else (fn.attr if isinstance(fn, ast.Attribute) else "")
        if fn_name in ("dict", "jsonify"):
            return True
        if fn_name in (
            "JSONResponse",
            "Response",
            "PlainTextResponse",
            "HTMLResponse",
            "ORJSONResponse",
            "UJSONResponse",
            "StreamingResponse",
            "make_response",
            "HttpResponse",
            "JsonResponse",
        ) or fn_name.endswith("Response"):
            code_int, code_seg = _extract_response_status_code(val)
            if code_int is not None:
                return 200 <= code_int < 300
            if code_seg:
                if re.search(r"\bHTTP_[45]\d\d\b|INTERNAL_SERVER_ERROR|SERVICE_UNAVAILABLE|BAD_GATEWAY", code_seg):
                    return False
                if re.search(r"\bHTTP_2\d\d\b", code_seg):
                    return True
            return True
    return False

def collect_swallowed_2xx_returns(handler):
    found = []
    def _walk(node):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)):
            return
        if isinstance(node, ast.Return):
            if is_2xx_or_truthy_return(node):
                found.append(node)
            return
        for child in ast.iter_child_nodes(node):
            _walk(child)
    for st in getattr(handler, "body", []):
        _walk(st)
    return found

def handler_swallows_2xx(handler):
    return len(collect_swallowed_2xx_returns(handler)) > 0

def handler_has_prior_exit(handler, target_ret):
    def _walk(node):
        if node is target_ret:
            return False
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)):
            return False
        if isinstance(node, (ast.Raise, ast.Return)):
            return True
        for child in ast.iter_child_nodes(node):
            if _walk(child):
                return True
        return False
    for st in getattr(handler, "body", []):
        if st is target_ret:
            break
        if _walk(st):
            return True
    return False

def body_has_nested_2xx_swallow(stmts):
    def _walk(node):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)):
            return False
        if isinstance(node, (ast.Try, getattr(ast, "TryStar", ast.Try))):
            for h in getattr(node, "handlers", []):
                if is_broad_except_handler(h) and handler_swallows_2xx(h):
                    return True
        for child in ast.iter_child_nodes(node):
            if _walk(child):
                return True
        return False
    for st in stmts:
        if _walk(st):
            return True
    return False

def find_nested_2xx_swallow_try(stmts):
    def _walk(node):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)):
            return None
        if isinstance(node, (ast.Try, getattr(ast, "TryStar", ast.Try))):
            for h in getattr(node, "handlers", []):
                if is_broad_except_handler(h) and getattr(h, "body", None) and handler_swallows_2xx(h):
                    return node, h
        for child in ast.iter_child_nodes(node):
            hit = _walk(child)
            if hit is not None:
                return hit
        return None
    for st in stmts:
        hit = _walk(st)
        if hit is not None:
            return hit
    return None

def try_is_safely_guarded(try_node):
    if not handlers_have_rollback(try_node):
        return False
    for h in getattr(try_node, "handlers", []):
        if is_broad_except_handler(h):
            if not handler_has_rollback(h) or handler_swallows_2xx(h):
                return False
    if body_has_nested_2xx_swallow(getattr(try_node, "body", [])):
        return False
    return True

def block_always_terminates(stmts):
    if not stmts:
        return False
    last = stmts[-1]
    if isinstance(last, (ast.Return, ast.Raise)):
        return True
    if isinstance(last, ast.If):
        return bool(last.orelse) and block_always_terminates(last.body) and block_always_terminates(last.orelse)
    if isinstance(last, (ast.Try, getattr(ast, "TryStar", ast.Try))):
        if last.finalbody and block_always_terminates(last.finalbody):
            return True
        body_ok = block_always_terminates(last.orelse) if last.orelse else block_always_terminates(last.body)
        return body_ok and all(block_always_terminates(h.body) for h in last.handlers)
    return False

def handler_terminates(handler):
    return block_always_terminates(getattr(handler, "body", []))

def find_broad_defective_handler(try_node):
    for h in getattr(try_node, "handlers", []):
        if is_broad_except_handler(h) and getattr(h, "body", None):
            if not handler_has_rollback(h) or handler_swallows_2xx(h):
                return h
    return None

def stmt_has_call_or_await(stmt):
    for n in ast.walk(stmt):
        if isinstance(n, (ast.Call, ast.Await)):
            return True
    return False

def stmt_has_non_logger_side_effect(stmt):
    for n in ast.walk(stmt):
        if isinstance(n, ast.Await):
            return True
        if isinstance(n, ast.Call) and not is_logger_call(n):
            return True
    return False

def find_nested_idempotency_insert(try_node):
    if handlers_have_rollback(try_node):
        return None
    body = getattr(try_node, "body", [])
    for idx, inner_stmt in enumerate(body):
        inner_src = get_segment(inner_stmt)
        if is_processed_events_insert(inner_stmt, inner_src):
            tail = body[idx + 1 :]
            if not tail or all(not stmt_has_call_or_await(t) for t in tail):
                return idx, inner_stmt, inner_src
    return None

def find_inline_try_insert_with_work(try_node):
    body = getattr(try_node, "body", [])
    for idx, inner_stmt in enumerate(body):
        inner_src = get_segment(inner_stmt)
        if is_processed_events_insert(inner_stmt, inner_src):
            tail = body[idx + 1 :]
            if tail and any(stmt_has_call_or_await(t) for t in tail):
                return idx, inner_stmt, inner_src, tail
    return None

def build_broad_handler_candidate(broad_h, other_handlers, insert_end, driver, rollback_call, allow_dup_key_other=False, force_advisory=False):
    has_rb = handler_has_rollback(broad_h)
    swallowed_rets = collect_swallowed_2xx_returns(broad_h)
    swallows = len(swallowed_rets) > 0
    terminates = handler_terminates(broad_h)
    if allow_dup_key_other:
        other_handlers_safe = all(
            (handler_has_rollback(h) and not (is_broad_except_handler(h) and handler_swallows_2xx(h)))
            or is_duplicate_key_handler(h)
            for h in other_handlers
        )
    else:
        other_handlers_safe = all(
            handler_has_rollback(h) and not handler_swallows_2xx(h)
            for h in other_handlers
        )
    first_body = broad_h.body[0]
    first_body_line = stmt_first_line(first_body)
    handler_end = getattr(broad_h, "end_lineno", getattr(broad_h.body[-1], "end_lineno", first_body_line))
    eff_rollback = rollback_call if (other_handlers_safe and not force_advisory) else None
    can_patch = (not force_advisory) and other_handlers_safe and (has_rb or eff_rollback is not None)
    return {
        "mode": "replace_except_swallow" if swallows else "inject_except_handler",
        "insert_end": insert_end,
        "start_line": broad_h.lineno,
        "end_line": handler_end,
        "handler_line": broad_h.lineno,
        "first_body_line": first_body_line,
        "first_body_col": getattr(first_body, "col_offset", 0),
        "has_rollback": has_rb,
        "swallows_2xx": swallows,
        "handler_terminates": terminates,
        "swallowed_returns": [
            {
                "start_line": r.lineno,
                "end_line": getattr(r, "end_lineno", r.lineno),
                "col": getattr(r, "col_offset", 0),
                "top_level": r in broad_h.body,
            }
            for r in swallowed_rets
        ],
        "has_prior_exit": handler_has_prior_exit(broad_h, swallowed_rets[0]) if len(swallowed_rets) == 1 else True,
        "body_segments": [get_segment(s) for s in broad_h.body if s not in swallowed_rets],
        "can_patch": can_patch,
        "driver": driver if (other_handlers_safe and not force_advisory) else "multi_handler_advisory",
        "rollback_call": eff_rollback,
    }

def emit_downstream_candidate(insert_stmt, insert_src, stmts_before, insert_end, remaining, in_async_fn):
    if not remaining:
        return False
    already_guarded = any(
        isinstance(r, (ast.Try, getattr(ast, "TryStar", ast.Try))) and try_is_safely_guarded(r)
        for r in remaining
    )
    if already_guarded:
        return True

    driver, rollback_call = build_rollback(insert_stmt, insert_src, stmts_before, remaining, in_async_fn)

    # Patch an existing broad except handler directly when:
    # - The handler swallows 2xx (REGARDLESS of handler_terminates — NEVER wrap a 2xx-swallowing
    #   except handler in a dead outer try/except that leaves the inner swallow active!), OR
    # - The handler terminates without rollback and no unprotected calls/awaits surround it.
    for r_idx, r in enumerate(remaining):
        if isinstance(r, (ast.Try, getattr(ast, "TryStar", ast.Try))):
            broad_h = find_broad_defective_handler(r)
            if broad_h is not None:
                swallows = handler_swallows_2xx(broad_h)
                terminates = handler_terminates(broad_h)
                surrounding_clean = (
                    all(not stmt_has_call_or_await(prev) for prev in remaining[:r_idx])
                    and all(not stmt_has_call_or_await(after) for after in remaining[r_idx + 1 :])
                )
                if swallows:
                    other_handlers = [h for h in r.handlers if h is not broad_h]
                    candidates.append(
                        build_broad_handler_candidate(
                            broad_h,
                            other_handlers,
                            insert_end,
                            driver,
                            rollback_call,
                            allow_dup_key_other=False,
                            force_advisory=not surrounding_clean,
                        )
                    )
                    return True
                if terminates and surrounding_clean:
                    other_handlers = [h for h in r.handlers if h is not broad_h]
                    candidates.append(
                        build_broad_handler_candidate(
                            broad_h,
                            other_handlers,
                            insert_end,
                            driver,
                            rollback_call,
                            allow_dup_key_other=False,
                        )
                    )
                    return True

    # If a nested try inside remaining contains a broad handler swallowing 2xx (e.g. already
    # wrapped by a dead outer try/except), target that inner handler directly (never emit another
    # dead outer try/except!).
    nested_swallow = find_nested_2xx_swallow_try(remaining)
    if nested_swallow is not None:
        inner_try, inner_broad_h = nested_swallow
        other_handlers = [h for h in inner_try.handlers if h is not inner_broad_h]
        candidates.append(
            build_broad_handler_candidate(
                inner_broad_h,
                other_handlers,
                insert_end,
                driver,
                rollback_call,
                allow_dup_key_other=False,
                force_advisory=True,
            )
        )
        return True

    start_line = stmt_first_line(remaining[0])
    end_line = getattr(remaining[-1], "end_lineno", remaining[-1].lineno)
    if start_line > insert_end and end_line >= start_line:
        candidates.append({
            "mode": "wrap_try",
            "insert_end": insert_end,
            "start_line": start_line,
            "end_line": end_line,
            "has_rollback": False,
            "swallows_2xx": False,
            "handler_terminates": True,
            "can_patch": rollback_call is not None,
            "driver": driver,
            "rollback_call": rollback_call,
        })
        return True
    return False

candidates = []

def walk_stmts(stmts, in_rollback_try, in_async_fn):
    for idx, stmt in enumerate(stmts):
        stmt_src = get_segment(stmt)
        if not in_rollback_try and is_processed_events_insert(stmt, stmt_src):
            remaining = stmts[idx + 1 :]
            insert_end = getattr(stmt, "end_lineno", stmt.lineno)
            if emit_downstream_candidate(stmt, stmt_src, stmts[:idx], insert_end, remaining, in_async_fn):
                return

        # Nested-try continuation: inner try/except DuplicateKeyError around insert_one
        # followed by downstream statements in orelse and/or enclosing sibling statements stmts[idx + 1 :].
        if not in_rollback_try and isinstance(stmt, (ast.Try, getattr(ast, "TryStar", ast.Try))):
            nested = find_nested_idempotency_insert(stmt)
            if nested is not None:
                inner_idx, inner_stmt, inner_src = nested
                stmts_before = stmts[:idx] + stmt.body[:inner_idx]
                remaining_after_try = stmts[idx + 1 :]
                try_end = getattr(stmt, "end_lineno", stmt.lineno)

                if stmt.orelse and remaining_after_try:
                    orelse_has_work = any(stmt_has_non_logger_side_effect(s) for s in stmt.orelse)
                    after_has_work = any(stmt_has_non_logger_side_effect(s) for s in remaining_after_try)
                    if orelse_has_work and after_has_work:
                        # Downstream work spans both else and post-try enclosing block;
                        # emit advisory-only finding so neither section is silently left unguarded.
                        orelse_guarded = any(
                            isinstance(r, (ast.Try, getattr(ast, "TryStar", ast.Try))) and try_is_safely_guarded(r)
                            for r in stmt.orelse
                        )
                        after_guarded = any(
                            isinstance(r, (ast.Try, getattr(ast, "TryStar", ast.Try))) and try_is_safely_guarded(r)
                            for r in remaining_after_try
                        )
                        if not (orelse_guarded and after_guarded):
                            start_line = stmt_first_line(remaining_after_try[0]) if orelse_guarded else stmt_first_line(stmt.orelse[0])
                            end_line = getattr(remaining_after_try[-1], "end_lineno", remaining_after_try[-1].lineno)
                            candidates.append({
                                "mode": "wrap_try",
                                "insert_end": getattr(inner_stmt, "end_lineno", inner_stmt.lineno),
                                "start_line": start_line,
                                "end_line": end_line,
                                "has_rollback": False,
                                "swallows_2xx": False,
                                "can_patch": False,
                                "driver": "split_orelse_and_post_try_advisory",
                                "rollback_call": None,
                            })
                        return
                    if not orelse_has_work:
                        if emit_downstream_candidate(inner_stmt, inner_src, stmts_before, try_end, remaining_after_try, in_async_fn):
                            return
                    else:
                        orelse_insert_end = getattr(stmt.handlers[-1], "end_lineno", stmt.lineno) if stmt.handlers else getattr(inner_stmt, "end_lineno", inner_stmt.lineno)
                        if emit_downstream_candidate(inner_stmt, inner_src, stmts_before, orelse_insert_end, stmt.orelse, in_async_fn):
                            return
                elif stmt.orelse:
                    orelse_insert_end = getattr(stmt.handlers[-1], "end_lineno", stmt.lineno) if stmt.handlers else getattr(inner_stmt, "end_lineno", inner_stmt.lineno)
                    if emit_downstream_candidate(inner_stmt, inner_src, stmts_before, orelse_insert_end, stmt.orelse, in_async_fn):
                        return
                elif remaining_after_try:
                    if emit_downstream_candidate(inner_stmt, inner_src, stmts_before, try_end, remaining_after_try, in_async_fn):
                        return

            # Inline try block containing BOTH insert_one AND downstream work with a broad except handler
            inline_try = find_inline_try_insert_with_work(stmt)
            if inline_try is not None:
                if try_is_safely_guarded(stmt):
                    continue
                broad_h = find_broad_defective_handler(stmt)
                if broad_h is not None and (handler_terminates(broad_h) or handler_swallows_2xx(broad_h)):
                    inner_idx, inner_stmt, inner_src, tail = inline_try
                    stmts_before = stmts[:idx] + stmt.body[:inner_idx]
                    driver, rollback_call = build_rollback(inner_stmt, inner_src, stmts_before, tail, in_async_fn)
                    other_handlers = [h for h in stmt.handlers if h is not broad_h]
                    candidates.append(
                        build_broad_handler_candidate(
                            broad_h,
                            other_handlers,
                            getattr(inner_stmt, "end_lineno", inner_stmt.lineno),
                            driver,
                            rollback_call,
                            allow_dup_key_other=True,
                        )
                    )
                    continue

        # Recurse into nested blocks
        child_rollback = in_rollback_try
        child_async = in_async_fn
        if isinstance(stmt, ast.AsyncFunctionDef):
            child_async = True
        elif isinstance(stmt, ast.FunctionDef):
            child_async = False

        if isinstance(stmt, (ast.Try, getattr(ast, "TryStar", ast.Try))):
            try_guarded = in_rollback_try or try_is_safely_guarded(stmt)
            walk_stmts(stmt.body, try_guarded, child_async)
            for h in stmt.handlers:
                walk_stmts(h.body, in_rollback_try, child_async)
            walk_stmts(stmt.orelse, in_rollback_try, child_async)
            walk_stmts(stmt.finalbody, in_rollback_try, child_async)
        else:
            for attr in ("body", "orelse", "finalbody"):
                sub = getattr(stmt, attr, None)
                if isinstance(sub, list) and sub and isinstance(sub[0], ast.stmt):
                    walk_stmts(sub, child_rollback, child_async)

walk_stmts(tree.body, False, False)
print(json.dumps({"syntax_error": False, "candidates": candidates}))
`;function In(e){try{let r=Cn("python3",["-I","-B","-c",Ln],{cwd:On.tmpdir(),input:e,encoding:"utf8",timeout:8e3,maxBuffer:4194304}),t=JSON.parse(r);return{syntaxError:!!t.syntax_error,candidates:Array.isArray(t.candidates)?t.candidates:[]}}catch{return{syntaxError:!0,candidates:[]}}}function Pn(e,r){let t=[],n=r.replace(/\r\n/g,`
`).split(`
`);if(Ve(e)){let o=h.createSourceFile(e,r,h.ScriptTarget.Latest,!0,ze(e)),s=i=>{if(h.isBlock(i)){let a=i.statements;for(let c=0;c<a.length;c++){let u=a[c];if(!u)continue;let l=u.getText(o);if(!(/processed_events|processedEvents|markEventInFlight|insertProcessedEvent/i.test(l)&&!/delete|rollback|remove/i.test(l)))continue;let f=a.slice(c+1);if(f.length===0||f.some(p=>{if(!h.isTryStatement(p))return!1;let $=p.catchClause?.getText(o)??"";return/processed_events|processedEvents|delete|rollback|remove/i.test($)}))continue;let g=f[0],y=f[f.length-1];if(!g||!y)continue;let S=re(o,g.getStart(o)),m=re(o,y.getEnd()),_;if(m-S+1<=de-4){let p=Y(n[S-1]??""),$=n.slice(S-1,m).map(O=>O.length>0?`  ${O}`:O),v=l.match(/\b(event\.id|eventId|stripeEvent\.id|evt\.id|event_id)\b/)?.[1]??"event.id",A=`await db.deleteProcessedEvent(${v});`;/processedEvents\.set\(/i.test(l)?A=`processedEvents.delete(${v});`:/db\.query\(/i.test(l)?A=`await db.query("DELETE FROM processed_events WHERE event_id = $1", [${v}]);`:/prisma\.processedEvent/i.test(l)?A=`await prisma.processedEvent.delete({ where: { eventId: ${v} } });`:/processed_events\.insert/i.test(l)&&(A=`await processed_events.delete(${v});`);let R=[`${p}try {`,...$,`${p}} catch (err) {`,`${p}  ${A}`,`${p}  throw err;`,`${p}}`].join(`
`);_=z({path:e,originalContent:r,startLine:S,endLine:m,suggestionBody:R})}t.push({id:`PATCH-WEBHOOK-ROLLBACK-${S}`,kind:"WEBHOOK_PROCESSED_EVENTS_NO_ROLLBACK",severity:"P0",path:e,line:S,message:"Webhook marks processed_events before downstream side effects without rolling back on exception; retries will be silently dropped.",..._?{patch_suggestion:_}:{}});return}}h.forEachChild(i,s)};s(o)}else if(Nn(e)){let o=In(r);if(o.syntaxError)return t;for(let s of o.candidates){let i=s.start_line,a=s.end_line;if(i<=s.insert_end||a<i||a>n.length)continue;let c;if(s.mode==="replace_except_swallow"&&s.can_patch&&s.handler_line&&s.first_body_line&&s.first_body_line<=n.length){let l=s.swallowed_returns??[],d=!!s.has_rollback,f=!d&&!!s.rollback_call,w=n[s.handler_line-1]??"",g=Y(w);if(l.length===1&&l[0]&&l[0].start_line===s.handler_line){let y=s.first_body_col??w.indexOf(":")+1,S=w.slice(0,y).trimEnd(),m=(s.body_segments??[]).map(p=>p.trim()).filter(p=>p.length>0).map(p=>`${g}    ${p}`),_=[S,...m,...f?[`${g}    ${s.rollback_call}`]:[],`${g}    raise`];c=z({path:e,originalContent:r,startLine:s.handler_line,endLine:s.end_line,suggestionBody:_.join(`
`)})}else if(l.length===1&&l[0]&&l[0].top_level&&l[0].start_line>s.handler_line&&s.handler_terminates!==!1&&(d||!s.has_prior_exit)){let y=l[0],S=n[y.start_line-1]??"",m=Y(S)||`${g}    `,_=[...f?[`${m}${s.rollback_call}`]:[],`${m}raise`];c=z({path:e,originalContent:r,startLine:y.start_line,endLine:y.end_line,suggestionBody:_.join(`
`)})}else if(l.length>0&&l.every(y=>{if(y.start_line<=s.handler_line)return!1;let m=(n[y.start_line-1]??"").slice(0,y.col);return m.trim().length===0?!0:y.start_line===y.end_line&&/:\s*$/.test(m)})){let y=n[s.first_body_line-1]??"",S=Y(y)||`${g}    `,m=[...l].sort(($,x)=>$.start_line-x.start_line),_=[];f&&_.push(`${S}${s.rollback_call}`);let p=s.first_body_line;for(let $ of m){for(;p<$.start_line;)_.push(n[p-1]??""),p+=1;let x=n[$.start_line-1]??"",v=x.slice(0,$.col);if(v.trim().length===0){let A=Y(x)||S;_.push(`${A}raise`)}else _.push(`${v}raise`);p=$.end_line+1}for(;p<=s.end_line;)_.push(n[p-1]??""),p+=1;s.handler_terminates===!1&&_.push(`${S}raise`),c=z({path:e,originalContent:r,startLine:s.first_body_line,endLine:s.end_line,suggestionBody:_.join(`
`)})}}else if(s.rollback_call)if(s.mode==="inject_except_handler"&&s.handler_line&&s.first_body_line&&s.first_body_line<=n.length)if(s.first_body_line===s.handler_line){let l=n[s.handler_line-1]??"",d=Y(l),f=s.first_body_col??l.indexOf(":")+1,w=l.slice(0,f).trimEnd(),g=l.slice(f).trimStart(),y=[w,`${d}    ${s.rollback_call}`,`${d}    ${g}`].join(`
`);c=z({path:e,originalContent:r,startLine:s.handler_line,endLine:s.handler_line,suggestionBody:y})}else{let l=n[s.first_body_line-1]??"",f=[`${Y(l)||`${Y(n[s.handler_line-1]??"")}    `}${s.rollback_call}`,l].join(`
`);c=z({path:e,originalContent:r,startLine:s.first_body_line,endLine:s.first_body_line,suggestionBody:f})}else{let l=Y(n[i-1]??""),d=n.slice(i-1,a).map(w=>w.length>0?`    ${w}`:w),f=[`${l}try:`,...d,`${l}except Exception:`,`${l}    ${s.rollback_call}`,`${l}    raise`].join(`
`);c=z({path:e,originalContent:r,startLine:i,endLine:a,suggestionBody:f})}let u=s.has_rollback&&s.swallows_2xx?c?"Webhook exception handler rolls back processed_events but swallows the exception with a 2xx response instead of re-raising, preventing webhook retries.":"Webhook exception handler rolls back processed_events but swallows the exception with a 2xx response instead of re-raising (advisory-only: block cannot be safely auto-patched).":s.swallows_2xx?c?"Webhook inserts into processed_events without rolling back and swallows downstream exceptions with a 2xx response instead of re-raising.":"Webhook inserts into processed_events without rolling back and swallows downstream exceptions with a 2xx response instead of re-raising (advisory-only: driver or block cannot be safely auto-patched).":c?"Webhook inserts into processed_events without deleting the IN_FLIGHT record on downstream exception.":"Webhook inserts into processed_events without deleting the IN_FLIGHT record on downstream exception (advisory-only: driver or block cannot be safely auto-patched).";t.push({id:`PATCH-WEBHOOK-ROLLBACK-${i}`,kind:"WEBHOOK_PROCESSED_EVENTS_NO_ROLLBACK",severity:"P0",path:e,line:i,message:u,...c?{patch_suggestion:c}:{}})}}return t}function Fn(e){let r=h.createScanner(h.ScriptTarget.Latest,!1,h.LanguageVariant.Standard,e),t=[],n=[],o=0,s=r.scan();for(;s!==h.SyntaxKind.EndOfFileToken;){if(s===h.SyntaxKind.SingleLineCommentTrivia||s===h.SyntaxKind.MultiLineCommentTrivia){let i=r.getTokenText();t.push(i.replace(/[^\n]/g," "))}else if(s===h.SyntaxKind.StringLiteral||s===h.SyntaxKind.NoSubstitutionTemplateLiteral){let i=r.getTokenText();t.push(`""${i.replace(/[^\n]/g,"")}`)}else if(s===h.SyntaxKind.TemplateHead){let i=r.getTokenText();t.push(`""+${i.replace(/[^\n]/g,"")}`),n.push(o),o+=1}else if(s===h.SyntaxKind.OpenBraceToken)o+=1,t.push("{");else if(s===h.SyntaxKind.CloseBraceToken)if(n.length>0&&n[n.length-1]===o-1){o-=1;let i=r.reScanTemplateToken(!1),a=r.getTokenText();t.push(a.replace(/[^\n]/g,"")),i===h.SyntaxKind.TemplateTail?n.pop():i===h.SyntaxKind.TemplateMiddle&&(o+=1)}else o=Math.max(0,o-1),t.push("}");else t.push(r.getTokenText());s=r.scan()}return t.join("")}function Bt(e,r){let t=Fn(e);return r==="this.isStopping = false;"?/\bthis\.isStopping\s*=\s*false\b/.test(t):r==="isStopping = false;"?/(?<!\.)\bisStopping\s*=\s*false\b/.test(t):r==="setIsStopping(false);"?/\bsetIsStopping\s*\(\s*false\s*\)/.test(t):r==="isStoppingRef.current = false;"?/\bisStoppingRef\.current\s*=\s*false\b/.test(t):/this\.isStopping\s*=\s*false|\bisStopping\s*=\s*false|setIsStopping\s*\(\s*false\s*\)|isStoppingRef\.current\s*=\s*false/.test(t)}function Ht(e){let r=new Map,t=e.replace(/\r\n/g,`
`).split(`
`),n,o=0,s=!1;for(let i of t){if(i.startsWith("diff --git ")){n=void 0,s=!1;continue}let a=i.match(/^\+\+\+\s+(?:b\/)?(.+)$/);if(a&&a[1]){let u=a[1].trim();u!=="/dev/null"&&!u.includes("..")?(n=u.replace(/^b\//,""),r.has(n)||r.set(n,[])):n=void 0,s=!1;continue}let c=i.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/);if(c&&n){o=Number.parseInt(c[1]??"1",10),s=!0;continue}!s||!n||(i.startsWith("+")&&!i.startsWith("+++")?(r.get(n)?.push({type:"add",line:Math.max(1,o),text:i.slice(1)}),o+=1):i.startsWith("-")&&!i.startsWith("---")?r.get(n)?.push({type:"del",line:Math.max(1,o),text:i.slice(1)}):i.startsWith(" ")?o+=1:i.startsWith("\\")||(s=!1))}return r}var je=/\b(?:[a-zA-Z0-9_]*token[a-zA-Z0-9_]*|(?:my|current|active|latest|next|prev|lock|stop|stream|run|req|request)?gen(?:Id|Num|No|Count|Counter|Version|Token|Ref|eration(?:Id|Ref)?)?|(?:lock|current|active|my)?owner(?:Id|Ref)?|(?:lock|current|active|my)?version(?:Ref)?|(?:lock|request|stream|run|session|turn|call|invocation|attempt|op|operation|job|task)Id(?:Ref)?|activeRequest(?:Ref)?|epoch(?:Ref)?|currentEpoch|ticket(?:Ref)?|nonce(?:Ref)?|seq(?:Id|Num|Ref|uence(?:Id|Ref)?)?)(?:\.current)?\b/i;function Ut(e,r){return ut(e,r,"stale")}var at=/^(?:!\s*)?(?:is)?(?:active|mounted|unmounted|alive|disposed|closed|destroyed|cleanedUp|aborted)(?:Ref)?(?:\.current)?(?:\s*\(\s*\))?$/i;function Dn(e,r){let t=e;for(;h.isParenthesizedExpression(t);)t=t.expression;let n=t.getText(r).trim();if(at.test(n))return!0;if(h.isBinaryExpression(t)&&(t.operatorToken.kind===h.SyntaxKind.EqualsEqualsEqualsToken||t.operatorToken.kind===h.SyntaxKind.EqualsEqualsToken||t.operatorToken.kind===h.SyntaxKind.ExclamationEqualsEqualsToken||t.operatorToken.kind===h.SyntaxKind.ExclamationEqualsToken)){let o=t.left.getText(r).trim(),s=t.right.getText(r).trim(),i=a=>a.kind===h.SyntaxKind.TrueKeyword||a.kind===h.SyntaxKind.FalseKeyword;if(i(t.right)&&at.test(o)||i(t.left)&&at.test(s))return!0}return!1}function ut(e,r,t){let n=a=>{for(;h.isParenthesizedExpression(a)||h.isAsExpression(a)||h.isTypeAssertionExpression(a)||h.isNonNullExpression(a)||h.isSatisfiesExpression(a);)a=a.expression;return a},o=a=>{for(;h.isParenthesizedExpression(a)||h.isNonNullExpression(a);)a=a.expression;return a},s=n(e);if(t==="stale"&&h.isPrefixUnaryExpression(s)&&s.operator===h.SyntaxKind.ExclamationToken)return ut(s.operand,r,"current");if((t==="current"?h.isBinaryExpression(s)&&(s.operatorToken.kind===h.SyntaxKind.EqualsEqualsEqualsToken||s.operatorToken.kind===h.SyntaxKind.EqualsEqualsToken):h.isBinaryExpression(s)&&(s.operatorToken.kind===h.SyntaxKind.ExclamationEqualsEqualsToken||s.operatorToken.kind===h.SyntaxKind.ExclamationEqualsToken))&&h.isBinaryExpression(s)){let a=n(s.left),c=n(s.right),u=a.getText(r).trim(),l=c.getText(r).trim();if(!u||u===l)return!1;let d=m=>h.isIdentifier(m)&&m.text!=="undefined"&&je.test(m.text),f=/(?:token|gen(?:Id|Num|No|Token|Ref|eration)?\b|(?:run|req|request)(?:Id|Num|No|Token|Ref)(?:Ref)?\b)/i,w=(m,_)=>{let p=o(m);return p.kind===h.SyntaxKind.ThisKeyword?!0:h.isIdentifier(p)?p.text!=="undefined"&&p.text!=="NaN"&&p.text!=="Infinity"&&p.text!==_:h.isPropertyAccessExpression(p)?w(p.expression,_):!1},g=m=>{let _=o(m);return h.isIdentifier(_)?_.text:h.isPropertyAccessExpression(_)?_.name.text:""},y=m=>{if(!m)return!1;let _=m.replace(/Ref$/i,"");return je.test(m)||je.test(_)||f.test(m)||f.test(_)},S=(m,_)=>{if(h.isPropertyAccessExpression(m)){let p=o(m.expression);if(!w(p,_))return!1;let $=m.name.text,x=g(p);return $==="current"?y(x):/Refs?$/i.test(x)?!1:je.test($)||f.test($)}if(h.isElementAccessExpression(m)){let p=o(m.expression),$=m.argumentExpression?o(m.argumentExpression):void 0;return!$||!w(p,_)||!h.isStringLiteral($)||$.text!=="current"?!1:y(g(p))}return!1};return d(a)&&S(c,a.text)||d(c)&&S(a,c.text)}return!1}function Lt(e,r){return ut(e,r,"current")}function ct(e){let r=e;for(;h.isParenthesizedExpression(r);)r=r.expression;return h.isBinaryExpression(r)&&r.operatorToken.kind===h.SyntaxKind.AmpersandAmpersandToken?[...ct(r.left),...ct(r.right)]:[r]}function Bn(e,r){let t=ct(e);if(t.length===1)return Lt(t[0],r);let n=!1;for(let o of t)if(Lt(o,r))n=!0;else if(!Dn(o,r))return!1;return n}function ft(e){if(h.isReturnStatement(e))return!0;if(h.isBlock(e)){if(e.statements.length===0)return!1;let r=!1,t=o=>{if(!(r||he(o))){if(h.isThrowStatement(o)){r=!0;return}h.forEachChild(o,t)}};if(t(e),r)return!1;let n=e.statements[e.statements.length-1];return!!(n&&h.isReturnStatement(n))}return!1}function dt(e,r,t){let n=e;for(;h.isParenthesizedExpression(n);)n=n.expression;if(h.isCallExpression(n))return t==="setIsStopping(false);"&&n.expression.getText(r).trim()==="setIsStopping"&&n.arguments.length===1&&n.arguments[0]?.kind===h.SyntaxKind.FalseKeyword;if(h.isBinaryExpression(n)){if(n.operatorToken.kind===h.SyntaxKind.EqualsToken&&n.right.kind===h.SyntaxKind.FalseKeyword){let o=n.left.getText(r).trim();return t==="this.isStopping = false;"?o==="this.isStopping":t==="isStopping = false;"?o==="isStopping":t==="isStoppingRef.current = false;"?o==="isStoppingRef.current":!1}if(n.operatorToken.kind===h.SyntaxKind.CommaToken)return dt(n.left,r,t)||dt(n.right,r,t)}return!1}function We(e){let r=!1,t=n=>{if(!r&&!(he(n)||h.isClassExpression(n)||h.isClassDeclaration(n))){if(h.isAwaitExpression(n)){r=!0;return}h.forEachChild(n,t)}};return t(e),r}function Hn(e){let r=!1,t=n=>{if(!r&&!(he(n)||h.isClassExpression(n)||h.isClassDeclaration(n))){if(h.isTryStatement(n)){r=!0;return}h.forEachChild(n,t)}};for(let n of e)if(t(n),r)return!0;return!1}function pt(e,r,t,n=!1){let o=ue(e.statements,r,t,!1,n);return o.allEarlyExitsSafe&&(o.alwaysTerminates||o.fallsThroughUnlocked)}function Mt(e,r,t){if(h.isExpressionStatement(e))return dt(e.expression,r,t);if(h.isIfStatement(e)&&Bn(e.expression,r)&&(!e.elseStatement||ft(e.elseStatement))){let n=h.isBlock(e.thenStatement)?e.thenStatement.statements:[e.thenStatement],o=ue(n,r,t,!1,!1);return o.allEarlyExitsSafe&&(o.alwaysTerminates||o.fallsThroughUnlocked)}return!1}function ue(e,r,t,n,o){let s=n,i=!0;for(let a of e)if(!(he(a)||h.isClassDeclaration(a))){if(h.isReturnStatement(a))return s||(i=!1),{allEarlyExitsSafe:i,fallsThroughUnlocked:!0,alwaysTerminates:!0};if(h.isThrowStatement(a))return!s&&!o&&(i=!1),{allEarlyExitsSafe:i,fallsThroughUnlocked:!0,alwaysTerminates:!0};if(Mt(a,r,t)){!s&&!o&&We(a)&&(i=!1),s=!0;continue}if(jt(a,r)===t){!s&&!o&&We(a)&&(i=!1),s=!1;continue}if(h.isBlock(a)){let c=ue(a.statements,r,t,s,o);if(c.allEarlyExitsSafe||(i=!1),c.alwaysTerminates)return{allEarlyExitsSafe:i,fallsThroughUnlocked:!0,alwaysTerminates:!0};s=c.fallsThroughUnlocked;continue}if(h.isIfStatement(a)){if(!s&&!o&&We(a.expression)&&(i=!1),Ut(a.expression,r)&&ft(a.thenStatement)){if(!a.elseStatement)continue;let l=h.isBlock(a.elseStatement)?a.elseStatement.statements:[a.elseStatement],d=ue(l,r,t,s,o);if(d.allEarlyExitsSafe||(i=!1),d.alwaysTerminates)return{allEarlyExitsSafe:i,fallsThroughUnlocked:!0,alwaysTerminates:!0};s=d.fallsThroughUnlocked;continue}let c=h.isBlock(a.thenStatement)?a.thenStatement.statements:[a.thenStatement],u=ue(c,r,t,s,o);if(u.allEarlyExitsSafe||(i=!1),a.elseStatement){let l=h.isBlock(a.elseStatement)?a.elseStatement.statements:[a.elseStatement],d=ue(l,r,t,s,o);if(d.allEarlyExitsSafe||(i=!1),u.alwaysTerminates&&d.alwaysTerminates)return{allEarlyExitsSafe:i,fallsThroughUnlocked:!0,alwaysTerminates:!0};u.alwaysTerminates?s=d.fallsThroughUnlocked:d.alwaysTerminates?s=u.fallsThroughUnlocked:s=u.fallsThroughUnlocked&&d.fallsThroughUnlocked}else s=s&&(u.alwaysTerminates||u.fallsThroughUnlocked);continue}if(h.isTryStatement(a)){if(a.finallyBlock&&pt(a.finallyBlock,r,t,o)){s=!0;continue}let c=ue(a.tryBlock.statements,r,t,s,!!a.catchClause||o);if(c.allEarlyExitsSafe||(i=!1),a.catchClause){let u=ue(a.catchClause.block.statements,r,t,s,o);u.allEarlyExitsSafe||(i=!1);let l=c.alwaysTerminates&&u.alwaysTerminates,d=c.alwaysTerminates?u.fallsThroughUnlocked:u.alwaysTerminates?c.fallsThroughUnlocked:c.fallsThroughUnlocked&&u.fallsThroughUnlocked;if(a.finallyBlock){let f=ue(a.finallyBlock.statements,r,t,d,o);f.allEarlyExitsSafe||(i=!1),d=f.fallsThroughUnlocked,f.alwaysTerminates&&(l=!0)}if(l)return{allEarlyExitsSafe:i,fallsThroughUnlocked:!0,alwaysTerminates:!0};s=d}else{let u=c.alwaysTerminates,l=c.fallsThroughUnlocked;if(a.finallyBlock){let d=ue(a.finallyBlock.statements,r,t,l,o);d.allEarlyExitsSafe||(i=!1),l=d.fallsThroughUnlocked,d.alwaysTerminates&&(u=!0)}if(u)return{allEarlyExitsSafe:i,fallsThroughUnlocked:!0,alwaysTerminates:!0};s=l}continue}!s&&!o&&We(a)&&(i=!1),!s&&Ke(a,r,t)&&(i=!1)}return{allEarlyExitsSafe:i,fallsThroughUnlocked:s,alwaysTerminates:!1}}function Ke(e,r,t){let n=!1,o=s=>{if(!n&&!(h.isFunctionDeclaration(s)||h.isFunctionExpression(s)||h.isArrowFunction(s)||h.isMethodDeclaration(s))&&!(h.isIfStatement(s)&&!s.elseStatement&&Ut(s.expression,r)&&ft(s.thenStatement))){if(h.isReturnStatement(s)||h.isThrowStatement(s)){n=!0;return}if(h.isBlock(s)){for(let i of s.statements)if((t?Mt(i,r,t):Bt(i.getText(r)))||(o(i),n))return;return}h.forEachChild(s,o)}};return o(e),n}function he(e){return h.isFunctionDeclaration(e)||h.isFunctionExpression(e)||h.isArrowFunction(e)||h.isMethodDeclaration(e)}function Un(e,r,t){let n=e;for(;n&&n.parent;){let o=n.parent;if(h.isTryStatement(o)&&o.tryBlock===n&&o.finallyBlock&&pt(o.finallyBlock,r,t))return!0;if(he(o))return!1;n=o}return!1}function Mn(e,r){let t=e;for(;t;){if(he(t))return{start:re(r,t.getStart(r)),end:re(r,t.getEnd())};t=t.parent}return{start:re(r,e.getStart(r)),end:re(r,e.getEnd())}}function Gt(e){let r=!1,t=n=>{if(!r&&!he(n)){if(h.isAwaitExpression(n)||h.isTryStatement(n)){r=!0;return}h.forEachChild(n,t)}};return t(e),r}function Gn(e,r,t){let n=!1;for(let o of e){if(Gt(o))return!1;let s=o.getText(r);if(/\.then\s*\(/.test(s))return!1;if(h.isIfStatement(o)){if(Ke(o,r,t))return!1}else if(Ke(o,r,t)||Bt(s,t))return!1;(/\.abort\s*\(/.test(s)||/\b(?:requestId|requestToken|streamId|runId|generationId|activeRequest|abortController)(?:Ref)?(?:\.current)?\b/.test(s))&&(n=!0)}return n}function jt(e,r){if(he(e)||h.isClassDeclaration(e)||h.isTryStatement(e)||h.isIfStatement(e)||h.isForStatement(e)||h.isForInStatement(e)||h.isForOfStatement(e)||h.isWhileStatement(e)||h.isDoStatement(e)||h.isSwitchStatement(e)||h.isBlock(e))return null;let t=null,n=o=>{if(!t&&!(he(o)||h.isClassExpression(o))){if(h.isCallExpression(o)){let s=o.getText(r);if(/^setIsStopping\s*\(\s*true\s*\)$/.test(s)){t="setIsStopping(false);";return}}else if(h.isBinaryExpression(o)&&o.operatorToken.kind===h.SyntaxKind.EqualsToken&&o.right.kind===h.SyntaxKind.TrueKeyword){let s=o.left.getText(r).trim();if(s==="this.isStopping"){t="this.isStopping = false;";return}if(s==="isStopping"){t="isStopping = false;";return}if(s==="isStoppingRef.current"){t="isStoppingRef.current = false;";return}}h.forEachChild(o,n)}};return n(e),t}function jn(e,r,t={}){if(!Ve(e))return[];let n=[],s=r.replace(/\r\n/g,`
`).split(`
`),i=h.createSourceFile(e,r,h.ScriptTarget.Latest,!0,ze(e)),a=c=>{if(h.isBlock(c)){let u=c.statements;for(let l=0;l<u.length;l++){let d=u[l];if(!d)continue;let f=jt(d,i);if(!f||Un(c,i,f))continue;let w=Mn(c,i);if(t.changedLineRanges!==void 0&&!t.changedLineRanges.some(L=>L.start<=w.end&&L.end>=w.start))continue;let g=u.slice(l+1);if(g.length===0||Gn(g,i,f))continue;let y=g.findIndex(E=>h.isTryStatement(E)),S=y>0&&g.slice(0,y).some(E=>Ke(E,i,f)),m=y>0&&g.slice(0,y).some(E=>Gt(E)),_=y>=0?g[y]:void 0,p=!!(_?.finallyBlock&&pt(_.finallyBlock,i,f)),$=ue(g,i,f,!1,!1);if(p&&!S&&!m&&$.allEarlyExitsSafe||Hn(g)&&!S&&!m&&$.allEarlyExitsSafe&&($.alwaysTerminates||$.fallsThroughUnlocked))continue;let v=g[0],A=g[g.length-1];if(!v||!A)continue;let R=re(i,v.getStart(i)),O=re(i,A.getEnd()),I;if(_&&!S&&!m){if(_.finallyBlock){let E=re(i,_.finallyBlock.getStart(i)),L=re(i,_.finallyBlock.getEnd());if(L-E+2<=de){let P=s[L-1]??"",B=Y(P);if(E===L){let H=P.indexOf("{"),q=P.lastIndexOf("}");if(H>=0&&q>H){let K=P.slice(H+1,q).trim(),T=P.slice(0,H+1),k=P.slice(q),b=K?[`${T}`,`${B}  ${K}`,`${B}  ${f}`,`${B}${k}`]:[`${T}`,`${B}  ${f}`,`${B}${k}`];I=z({path:e,originalContent:r,startLine:E,endLine:L,suggestionBody:b.join(`
`)})}}else{let H=Y(s[E]??"")||`${B}  `,q=[...s.slice(E-1,L-1),`${H}${f}`,P].join(`
`);I=z({path:e,originalContent:r,startLine:E,endLine:L,suggestionBody:q})}}}else if(_.catchClause){let E=re(i,_.getEnd()),L=s[E-1]??"";if(/^\s*\}\s*$/.test(L)){let P=Y(L),B=[`${P}} finally {`,`${P}  ${f}`,`${P}}`].join(`
`);I=z({path:e,originalContent:r,startLine:E,endLine:E,suggestionBody:B})}}}if(!I){let E=Y(s[R-1]??""),B=s.slice(R-1,O).filter(q=>!/^\s*(this\.isStopping|isStopping|isStoppingRef\.current)\s*=\s*false\s*;?\s*$/.test(q)&&!/^\s*setIsStopping\s*\(\s*false\s*\)\s*;?\s*$/.test(q)).map(q=>q.length>0?`  ${q}`:q),H=[`${E}try {`,...B,`${E}} finally {`,`${E}  ${f}`,`${E}}`];O-R+1<=de&&H.length<=de&&(I=z({path:e,originalContent:r,startLine:R,endLine:O,suggestionBody:H.join(`
`)}))}n.push({id:`PATCH-STREAM-UNLOCK-${R}`,kind:"STREAMING_IS_STOPPING_NO_FINALLY_UNLOCK",severity:"P0",path:e,line:R,message:I?"Streaming state lock (`isStopping`) is acquired without a guaranteed `finally` unlock, risking permanent UI deadlock on abort or error.":"Streaming state lock (`isStopping`) is acquired without a guaranteed `finally` unlock across early-return/catch/finally paths (advisory-only: enclosing block exceeds 30-line auto-patch cap).",...I?{patch_suggestion:I}:{}});return}}h.forEachChild(c,a)};return a(i),n}function Wn(e){let r=!1,t=n=>{if(!r){if(h.isImportDeclaration(n)&&n.importClause){if(n.importClause.name?.text==="ErrorBoundary"){r=!0;return}let o=n.importClause.namedBindings;if(o&&h.isNamedImports(o)&&o.elements.some(s=>s.name.text==="ErrorBoundary")){r=!0;return}}else if((h.isFunctionDeclaration(n)||h.isClassDeclaration(n))&&n.name?.text==="ErrorBoundary"){r=!0;return}else if(h.isVariableDeclaration(n)&&h.isIdentifier(n.name)&&n.name.text==="ErrorBoundary"){r=!0;return}h.forEachChild(n,t)}};return t(e),r}function qn(e,r){if(!/\.(tsx|jsx)$/i.test(e))return[];if(/<ErrorBoundary\b|componentDidCatch|getDerivedStateFromError/.test(r))return[];let t=[],n=r.replace(/\r\n/g,`
`).split(`
`),o=h.createSourceFile(e,r,h.ScriptTarget.Latest,!0,ze(e)),s=Wn(o),i=/<(Chart|Canvas|Stream|Preview|Widget|Editor|Player|Analytics|Dashboard|Billing|Markdown|ThirdParty|Suspense|Outlet)[A-Za-z0-9]*\b/,a=c=>{if(h.isReturnStatement(c)&&c.expression){let u=c.expression.getText(o);if(i.test(u)){let l=re(o,c.getStart(o)),d=re(o,c.getEnd()),f;if(s&&d-l+1<=24){let w=Y(n[l-1]??""),y=u.replace(/^\(\s*/,"").replace(/\s*\)$/,"").split(`
`).map(m=>`${w}    ${m.trimStart()}`),S=[`${w}return (`,`${w}  <ErrorBoundary fallback={<div role="alert">Section unavailable</div>}>`,...y,`${w}  </ErrorBoundary>`,`${w});`].join(`
`);f=z({path:e,originalContent:r,startLine:l,endLine:d,suggestionBody:S})}t.push({id:`PATCH-ERROR-BOUNDARY-${l}`,kind:"RENDER_ERROR_BOUNDARY_GAP",severity:"P1",path:e,line:l,message:s?"Dynamic render subtree lacks an ErrorBoundary wrapper; an uncaught render exception will white-screen the entire page.":"Dynamic render subtree lacks an ErrorBoundary wrapper (import or declare ErrorBoundary before wrapping to avoid TS2304).",...f?{patch_suggestion:f}:{}});return}}h.forEachChild(c,a)};return a(o),t}function It(e,r,t){let n,o=s=>{if(!n){if(h.isJsxElement(s)||h.isJsxSelfClosingElement(s)){let a=(h.isJsxElement(s)?s.openingElement:s).getText(e),c=s.parent&&h.isJsxElement(s.parent)?s.parent.openingElement.getText(e):void 0,u=re(e,s.getStart(e)),l=u>1?r[u-2]??"":"";if(t(a,c,l)){let d=re(e,s.getEnd()),f=h.isJsxSelfClosingElement(s)?!0:!!(s.closingElement&&s.openingElement.tagName.getText(e)===s.closingElement.tagName.getText(e));n={node:s,startLine:u,endLine:d,balanced:f};return}}h.forEachChild(s,o)}};return o(e),n}function Pt(e){let{filePath:r,content:t,sf:n,lines:o,match:s,openDivTag:i}=e;if(!s.balanced)return;let{node:a,startLine:c,endLine:u}=s,l=u-c+1;if(l>de)return;let d=o[c-1]??"",f=o[u-1]??"",w=n.getLineAndCharacterOfPosition(a.getStart(n)).character,g=n.getLineAndCharacterOfPosition(a.getEnd()).character,y=d.slice(0,w),S=f.slice(g),m;if(y.trim()===""&&S.trim()===""){if(l+2>de)return;let _=Y(d),p=o.slice(c-1,u).map($=>$.length>0?`  ${$}`:$);m=[`${_}${i}`,...p,`${_}</div>`].join(`
`)}else if(c===u){let _=d.slice(w,g);m=`${y}${i}${_}</div>${S}`}else return;return z({path:r,originalContent:t,startLine:c,endLine:u,suggestionBody:m})}function Ft(e,r,t){let n=new RegExp(`<${t}\\b[^>]*>`,"gi"),o=new RegExp(`</${t}\\s*>`,"gi"),s=0,i=!1;for(let a=r;a<e.length;a++){let c=e[a]??"",u=c.match(n)??[];for(let d of u)i=!0,d.trimEnd().endsWith("/>")||(s+=1);let l=c.match(o)??[];if(s-=l.length,i&&s<=0)return{endIdx:a,balanced:s===0}}return{endIdx:r,balanced:!1}}function ht(e,r,t){let n=[],o=r.replace(/\r\n/g,`
`).split(`
`),i=/\.(tsx|jsx)$/i.test(e)?h.createSourceFile(e,r,h.ScriptTarget.Latest,!0,ze(e)):void 0,a=c=>/min-height\s*:\s*(?:100(?:vh|dvh|svh)|[89]\dvh)|minHeight\s*:\s*["'](?:100(?:vh|dvh|svh)|[89]\dvh)["']|height\s*:\s*100(?:vh|dvh|svh)|height\s*:\s*["']100(?:vh|dvh|svh)["']|\b(?:min-h-screen|h-screen|min-h-\[100d?vh\])\b/i.test(c);if(i){let c=It(i,o,(u,l,d)=>!(!/min-w-\[\d{3,4}px\]/.test(u)||/overflow-x-auto/.test(u)||l&&/overflow-x-auto/.test(l)&&!a(l)||!l&&/overflow-x-auto/.test(d)&&!a(d)));if(c){let u=Pt({filePath:e,content:r,sf:i,lines:o,match:c,openDivTag:'<div className="w-full overflow-x-auto">'});n.push({id:`PATCH-CSS-OVERFLOW-${c.startLine}`,kind:"CSS_OVERFLOW_MISSING_WRAPPER",severity:"P0",path:e,line:c.startLine,message:u?"Wide container with explicit min-w-[...px] lacks an overflow-x-auto scroll wrapper and overflows mobile viewports.":"Wide container with explicit min-w-[...px] lacks an overflow-x-auto scroll wrapper and overflows mobile viewports (advisory-only: balanced JSX element exceeds 30-line auto-patch cap).",...u?{patch_suggestion:u}:{}})}}else for(let c=0;c<o.length;c++){let u=o[c]??"",l=c>0?o[c-1]??"":"";if(!/min-w-\[\d{3,4}px\]/.test(u)||/overflow-x-auto/.test(u)||/overflow-x-auto/.test(l)&&!a(l))continue;let w=u.match(/<([a-zA-Z0-9]+)/)?.[1]??"div",{endIdx:g,balanced:y}=Ft(o,c,w),S=c+1,m=g+1,_;if(y&&m-S+1+2<=de){let p=Y(u),$=o.slice(c,g+1).map(v=>`  ${v}`),x=[`${p}<div class="w-full overflow-x-auto">`,...$,`${p}</div>`].join(`
`);_=z({path:e,originalContent:r,startLine:S,endLine:m,suggestionBody:x})}n.push({id:`PATCH-CSS-OVERFLOW-${S}`,kind:"CSS_OVERFLOW_MISSING_WRAPPER",severity:"P0",path:e,line:S,message:_?"Wide container with explicit min-w-[...px] lacks an overflow-x-auto scroll wrapper and overflows mobile viewports.":"Wide container with explicit min-w-[...px] lacks an overflow-x-auto scroll wrapper and overflows mobile viewports (advisory-only: balanced element exceeds 30-line auto-patch cap).",..._?{patch_suggestion:_}:{}});break}if(n.length===0&&t){let u=t.match(/\.([a-zA-Z_-][\w-]*)/)?.[1];if(u){let l=lt(u);if(Dt(e)){let d=new RegExp(`(?:^|[\\s,{>+~])\\.${l}(?=[\\s{,.:#>+\\[~]|$)`);for(let f=0;f<o.length;f++){let w=o[f]??"";if(!w.includes("{"))continue;let g=w.slice(0,w.indexOf("{"));if(!d.test(g))continue;let y=f,S="";for(let x=f;x<Math.min(o.length,f+20)&&(S+=`${o[x]??""}
`,y=x,!(o[x]??"").includes("}"));x++);if(!S.includes("}")||/overflow-x\s*:\s*(auto|scroll)/i.test(S))continue;let m=f+1,_=y+1,p;if(f===y){let x=w.lastIndexOf("}"),v=w.slice(0,x).trimEnd(),A=w.slice(x),R=v.indexOf("{"),O=v.slice(R+1).trim(),I=O.length>0&&!O.endsWith(";");p=`${v}${I?";":""} max-width: 100%; overflow-x: auto; ${A}`}else{let x=o[y]??"}",v=Y(o[f+1]??"  ")||"  ";p=[...o.slice(f,y),`${v}max-width: 100%;`,`${v}overflow-x: auto;`,x].join(`
`)}let $=z({path:e,originalContent:r,startLine:m,endLine:_,suggestionBody:p});$&&n.push({id:`PATCH-CSS-OVERFLOW-${m}`,kind:"CSS_OVERFLOW_MISSING_WRAPPER",severity:"P0",path:e,line:m,message:`Wide container .${u} lacks a bounded overflow-x: auto scroll container on mobile viewports.`,patch_suggestion:$});break}}else if(i){let d=new RegExp(`\\bclass(?:Name)?=(?:\\{\\s*)?["'\`][^"'\`]*\\b${l}\\b[^"'\`]*["'\`]`),f=/overflow-x-auto|overflow-x\s*:\s*(?:auto|scroll)|overflowX\s*:\s*["'](?:auto|scroll)["']/,w=It(i,o,(g,y,S)=>!(!d.test(g)||f.test(g)||y&&!a(y)&&f.test(y)||!y&&!a(S)&&f.test(S)));if(w){let g=Pt({filePath:e,content:r,sf:i,lines:o,match:w,openDivTag:'<div style={{ width: "100%", overflowX: "auto" }}>'});n.push({id:`PATCH-CSS-OVERFLOW-${w.startLine}`,kind:"CSS_OVERFLOW_MISSING_WRAPPER",severity:"P0",path:e,line:w.startLine,message:g?`Wide element .${u} lacks a bounded overflow-x: auto scroll wrapper and overflows mobile viewports.`:`Wide element .${u} lacks a bounded overflow-x: auto scroll wrapper and overflows mobile viewports (advisory-only: balanced JSX element exceeds 30-line auto-patch cap).`,...g?{patch_suggestion:g}:{}})}}else if(Ve(e)||qe(e)){let d=new RegExp(`\\bclass(?:Name)?=["'][^"']*\\b${l}\\b[^"']*["']`);for(let f=0;f<o.length;f++){let w=o[f]??"",g=f>0?o[f-1]??"":"";if(!d.test(w)||/overflow-x-auto|overflow-x\s*:\s*(?:auto|scroll)|overflowX\s*:\s*["'](?:auto|scroll)["']/.test(w)||!a(g)&&/overflow-x-auto|overflow-x\s*:\s*(?:auto|scroll)|overflowX\s*:\s*["'](?:auto|scroll)["']/.test(g))continue;let S=w.match(/<([a-zA-Z0-9]+)/)?.[1]??"div",{endIdx:m,balanced:_}=Ft(o,f,S),p=f+1,$=m+1,x;if(_&&$-p+1+2<=de){let v=Y(w),A=`${v}<div style="width: 100%; overflow-x: auto;">`,R=o.slice(f,m+1).map(I=>`  ${I}`),O=[A,...R,`${v}</div>`].join(`
`);x=z({path:e,originalContent:r,startLine:p,endLine:$,suggestionBody:O})}n.push({id:`PATCH-CSS-OVERFLOW-${p}`,kind:"CSS_OVERFLOW_MISSING_WRAPPER",severity:"P0",path:e,line:p,message:x?`Wide element .${u} lacks a bounded overflow-x: auto scroll wrapper and overflows mobile viewports.`:`Wide element .${u} lacks a bounded overflow-x: auto scroll wrapper and overflows mobile viewports (advisory-only: balanced element exceeds 30-line auto-patch cap).`,...x?{patch_suggestion:x}:{}});break}}}}return n}function Kn(e){if(!e||!pe.existsSync(e))return!1;let r=[e,ke.join(e,"frontend"),ke.join(e,"web"),ke.join(e,"app")].filter(n=>pe.existsSync(n)&&pe.statSync(n).isDirectory()),t=["tailwind.config.js","tailwind.config.ts","tailwind.config.cjs","tailwind.config.mjs"];for(let n of r){for(let a of t)if(pe.existsSync(ke.join(n,a)))return!0;let o=ke.join(n,"package.json");if(pe.existsSync(o))try{let a=JSON.parse(pe.readFileSync(o,"utf8")),c={...a.dependencies??{},...a.devDependencies??{}};if("tailwindcss"in c||"@tailwindcss/vite"in c||"@tailwindcss/postcss"in c)return!0}catch{}let s=0,i=(a,c)=>{if(c>3||s>=40||!pe.existsSync(a))return!1;for(let u of pe.readdirSync(a,{withFileTypes:!0})){if(u.name==="node_modules"||u.name===".git"||u.name===".next"||u.name===".work"||u.name==="build"||u.name==="coverage"||/^dist/i.test(u.name))continue;let l=ke.join(a,u.name);if(u.isDirectory()){if(i(l,c+1))return!0}else if(u.isFile()&&/\.(css|scss|pcss)$/i.test(u.name)){s+=1;try{let d=pe.readFileSync(l,"utf8");if(/@import\s+["']tailwindcss(?:\/[^"']*)?["']/.test(d)||/@tailwind\s+(?:base|components|utilities)\b/.test(d))return!0}catch{}if(s>=40)return!1}}return!1};if(i(n,0))return!0}return!1}function _t(e,r,t=84,n,o={}){let s=[],i=r.replace(/\r\n/g,`
`).split(`
`),a=Math.max(t+12,t),c=o.hasTailwind!==void 0?o.hasTailwind:o.repoDir?Kn(o.repoDir):!1;if(Dt(e)){let u=n?lt(n):void 0,l=u?new RegExp(`(?:^|[\\s,{>+~])#${u}(?=[\\s{,.:#>+\\[~]|$)`):/(?:^|[\s,{>+~])(h[1-3]|section\[id\]|\[id\]|\.anchor-target|#[a-zA-Z][\w-]*)(?=[\s{,.:#>+\[~]|$)/,d=/(?:^|[\s,{>+~])(html|:root)(?=[\s{,.:#>+\[~]|$)/,f=(g,y)=>{let S=!1,m=0;for(let _=0;_<i.length;_++){let p=i[_]??"";if(/^\s*@(?:-webkit-)?keyframes\b/i.test(p)){S=!0,m=(p.match(/\{/g)??[]).length-(p.match(/\}/g)??[]).length,m<=0&&(S=!1);continue}if(S){m+=(p.match(/\{/g)??[]).length-(p.match(/\}/g)??[]).length,m<=0&&(S=!1);continue}if(!p.includes("{"))continue;let $=p.slice(0,p.indexOf("{"));if(!g.test($))continue;let x=_,v="";for(let E=_;E<Math.min(i.length,_+20)&&(v+=`${i[E]??""}
`,x=E,!(i[E]??"").includes("}"));E++);if(!v.includes("}")||new RegExp(`${y}\\s*:`).test(v))continue;let A=_+1,R=x+1,O;if(_===x){let E=p.lastIndexOf("}"),L=p.slice(0,E).trimEnd(),P=p.slice(E),B=L.indexOf("{"),H=L.slice(B+1).trim(),q=H.length>0&&!H.endsWith(";");O=`${L}${q?";":""} ${y}: ${a}px; ${P}`}else{let E=i[x]??"}",L=Y(i[_+1]??"  ")||"  ";O=[...i.slice(_,x),`${L}${y}: ${a}px;`,E].join(`
`)}let I=z({path:e,originalContent:r,startLine:A,endLine:R,suggestionBody:O});if(I)return s.push({id:`PATCH-STICKY-ANCHOR-${A}`,kind:"STICKY_HEADER_ANCHOR_OVERLAP",severity:"P1",path:e,line:A,message:`Anchor target selector lacks ${y} (>= ${t}px) to clear the sticky header.`,patch_suggestion:I}),!0;break}return!1};f(l,"scroll-margin-top")||f(d,"scroll-padding-top")}else if(Ve(e)||qe(e)){let u=n?new RegExp(`\\bid=["']${lt(n)}["']`):/\bid=["'][a-zA-Z][\w-]*["']/;for(let l=0;l<i.length;l++){let d=i[l]??"";if(!u.test(d)||/scroll-mt-|scrollMarginTop|scroll-margin-top|scroll-padding-top/.test(d))continue;let f;c?/\bclassName="/.test(d)?f=d.replace(/\bclassName="/,`className="scroll-mt-[${a}px] `):/\bclassName='/.test(d)?f=d.replace(/\bclassName='/,`className='scroll-mt-[${a}px] `):/\bclassName\s*=/.test(d)?f=void 0:/\bclass="/.test(d)?f=d.replace(/\bclass="/,`class="scroll-mt-[${a}px] `):/\bclass='/.test(d)?f=d.replace(/\bclass='/,`class='scroll-mt-[${a}px] `):/\bclass\s*=/.test(d)?f=void 0:qe(e)?/\bstyle="/.test(d)?f=d.replace(/\bstyle="/,`style="scroll-margin-top: ${a}px; `):/\bstyle='/.test(d)?f=d.replace(/\bstyle='/,`style='scroll-margin-top: ${a}px; `):/\bstyle\s*=/.test(d)?f=void 0:f=d.replace(u,y=>`${y} style="scroll-margin-top: ${a}px;"`):f=d.replace(u,y=>`${y} className="scroll-mt-[${a}px]"`):qe(e)?/\bstyle="/.test(d)?f=d.replace(/\bstyle="/,`style="scroll-margin-top: ${a}px; `):/\bstyle='/.test(d)?f=d.replace(/\bstyle='/,`style='scroll-margin-top: ${a}px; `):/\bstyle\s*=/.test(d)?f=void 0:f=d.replace(u,y=>`${y} style="scroll-margin-top: ${a}px;"`):/\bstyle=\{\{/.test(d)?f=d.replace(/\bstyle=\{\{/,`style={{ scrollMarginTop: "${a}px", `):/\bstyle\s*=/.test(d)?f=void 0:f=d.replace(u,y=>`${y} style={{ scrollMarginTop: "${a}px" }}`);let w=l+1,g=f?z({path:e,originalContent:r,startLine:w,endLine:w,suggestionBody:f}):void 0;g?s.push({id:`PATCH-STICKY-ANCHOR-${w}`,kind:"STICKY_HEADER_ANCHOR_OVERLAP",severity:"P1",path:e,line:w,message:`Anchor target element lacks scroll-margin-top (>= ${t}px) to prevent overlap with sticky header.`,patch_suggestion:g}):f||s.push({id:`PATCH-STICKY-ANCHOR-${w}`,kind:"STICKY_HEADER_ANCHOR_OVERLAP",severity:"P1",path:e,line:w,message:`Anchor target element lacks scroll-margin-top (>= ${t}px) to prevent overlap with sticky header (advisory-only: dynamic style/className attribute cannot be safely merged without duplicating attributes).`});break}}return s}function mt(e,r,t){if(!t||r.includes(t))return[];let n=[],o=r.replace(/\r\n/g,`
`).split(`
`),s=/\b(ALLOWED_ORIGINS|allowedOrigins|corsOrigins|CORS_ORIGINS|allow_origins|origin)\b\s*[:=]\s*\[/,i=u=>/\bfor\b[\s\S]+\bin\b/.test(u)||/\.\.\./.test(u)||/process\.env|os\.getenv|os\.environ|\.split\s*\(/.test(u);for(let u=0;u<o.length;u++){let l=o[u]??"";if(!s.test(l))continue;if(l.includes("]")){let x=l.slice(l.indexOf("["),l.indexOf("]")+1);if(i(x)){let O=u+1;return n.push({id:`PATCH-CORS-DYNAMIC-${O}`,kind:"UNSUPPORTED_DYNAMIC_CORS",severity:"INFO",path:e,line:O,message:`CORS origin allowlist in ${e}:${O} is dynamically constructed and cannot be safely statically patched; add "${t}" via your runtime environment/config.`}),n}let v=l.replace(/\]/,(O,I)=>{let E=l.slice(0,I).trimEnd();return`${!E.endsWith("[")&&!E.endsWith(",")?", ":""}"${t}"${O}`}),A=u+1,R=z({path:e,originalContent:r,startLine:A,endLine:A,suggestionBody:v});return R&&n.push({id:`PATCH-CORS-ALLOWLIST-${A}`,kind:"CORS_ALLOWLIST_MISSING_ORIGIN",severity:"P0",path:e,line:A,message:`CORS origin allowlist is missing required origin "${t}".`,patch_suggestion:R}),n}let d=u;for(let x=u+1;x<Math.min(o.length,u+20)&&(d=x,!(o[x]??"").includes("]"));x++);let f=o.slice(u,d+1).join(`
`);if(i(f)){let x=u+1;return n.push({id:`PATCH-CORS-DYNAMIC-${x}`,kind:"UNSUPPORTED_DYNAMIC_CORS",severity:"INFO",path:e,line:x,message:`CORS origin allowlist in ${e}:${x} is dynamically constructed and cannot be safely statically patched; add "${t}" via your runtime environment/config.`}),n}let w=u+1,g=d+1,y=o.slice(u,d),S=y[y.length-1]??"",m=Y(S)||`${Y(l)}  `,_=o[d]??"];",p=[...y];p.length>1&&!S.trimEnd().endsWith(",")&&!S.trimEnd().endsWith("[")&&(p[p.length-1]=`${S},`),p.push(`${m}"${t}",`),p.push(_);let $=z({path:e,originalContent:r,startLine:w,endLine:g,suggestionBody:p.join(`
`)});return $&&n.push({id:`PATCH-CORS-ALLOWLIST-${w}`,kind:"CORS_ALLOWLIST_MISSING_ORIGIN",severity:"P0",path:e,line:w,message:`CORS origin allowlist is missing required origin "${t}".`,patch_suggestion:$}),n}let a=/\b(ALLOWED_ORIGINS|allowedOrigins|corsOrigins|CORS_ORIGINS|allow_origins|allow_origin_regex|cors_origins)\b\s*[:=]\s*(?!\[)|(?:^|[\s{,])origin\s*:\s*(?:(?:async\s*)?\(|function\b|\/|process\.env|env\.|config\.|settings\.|[a-zA-Z_]\w*\s*\()/,c=/\bcors\b|CORSMiddleware|Access-Control-Allow-Origin/i.test(r);for(let u=0;u<o.length;u++){let l=o[u]??"";if(a.test(l)||c&&/\borigin\s*\(\s*[a-zA-Z_]\w*\s*,/.test(l)){let d=u+1;n.push({id:`PATCH-CORS-DYNAMIC-${d}`,kind:"UNSUPPORTED_DYNAMIC_CORS",severity:"INFO",path:e,line:d,message:`CORS origin allowlist in ${e}:${d} is dynamically constructed and cannot be safely statically patched; add "${t}" via your runtime environment/config.`});break}}return n}function Wt(e,r,t={}){let n=[];return n.push(...Pn(e,r)),n.push(...jn(e,r,t)),n.push(...qn(e,r)),n.push(...ht(e,r,t.overflowSelector)),(t.stickyHeaderOffsetPx!==void 0||t.anchorId!==void 0)&&n.push(..._t(e,r,t.stickyHeaderOffsetPx??84,t.anchorId,{...t.hasTailwind!==void 0?{hasTailwind:t.hasTailwind}:{},...t.repoDir!==void 0?{repoDir:t.repoDir}:{}})),t.expectedCorsOrigin&&n.push(...mt(e,r,t.expectedCorsOrigin)),n}import qt from"node:fs";import Vn from"yaml";var Re=40;function zn(e){let r=e.replace(/\r\n/g,`
`).split(`
`),t=0;for(let n of r){let o=n.trim();o.length!==0&&(o.startsWith("#")||(t+=1))}return t}function _e(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function Kt(e,r,t,n){if(r===void 0)return t;if(!_e(r))return n.push(`viewports.${e} must be an object with width and height.`),t;let o=r.width,s=r.height;return(typeof o!="number"||!Number.isInteger(o)||o<200||o>4096)&&n.push(`viewports.${e}.width must be an integer between 200 and 4096.`),(typeof s!="number"||!Number.isInteger(s)||s<200||s>4096)&&n.push(`viewports.${e}.height must be an integer between 200 and 4096.`),{width:typeof o=="number"?o:t.width,height:typeof s=="number"?s:t.height}}function gt(e,r,t){if(r===void 0)return[];if(!Array.isArray(r))return t.push(`${e} must be an array of route paths starting with "/".`),[];let n=[];for(let o of r)typeof o!="string"||!o.startsWith("/")?t.push(`${e} contains invalid route "${String(o)}" (must start with "/").`):n.push(o);return n}function Yn(e){let r=zn(e),t=[];r>Re&&t.push(`icestone-guard.yaml exceeds hard cap of ${Re} non-empty lines (found ${r}).`);let n;try{n=Vn.parse(e)}catch(v){return t.push(`YAML parse error: ${v instanceof Error?v.message:String(v)}`),{ok:!1,errors:t,nonEmptyLineCount:r}}if(!_e(n))return t.push("icestone-guard.yaml root must be a YAML mapping/object."),{ok:!1,errors:t,nonEmptyLineCount:r};let o=new Set(["version","project","base_url_env","preview_bypass_header","viewports","sticky_header_offset_px","sticky_header_offset_mobile_px","locales","routes","app_root","frontend_root","auto_discover_routes","auth_seed","oauth_probes","cors_probe"]);for(let v of Object.keys(n))o.has(v)||t.push(`Unknown top-level configuration key: "${v}".`);n.version!=="1.0"&&t.push(`version must be "1.0" (got ${JSON.stringify(n.version)}).`),(typeof n.project!="string"||n.project.trim().length===0)&&t.push("project must be a non-empty string."),n.base_url_env!==void 0&&(typeof n.base_url_env!="string"||n.base_url_env.trim().length===0)&&t.push("base_url_env must be a non-empty string when provided.");let s;if(n.preview_bypass_header!==void 0)if(!_e(n.preview_bypass_header))t.push("preview_bypass_header must be an object with name and secret_arn_or_env.");else{let{name:v,secret_arn_or_env:A}=n.preview_bypass_header;(typeof v!="string"||v.trim().length===0)&&t.push("preview_bypass_header.name must be a non-empty string."),(typeof A!="string"||A.trim().length===0)&&t.push("preview_bypass_header.secret_arn_or_env must be a non-empty string."),typeof v=="string"&&typeof A=="string"&&(s={name:v,secret_arn_or_env:A})}let i=_e(n.viewports)?n.viewports:{};n.viewports!==void 0&&!_e(n.viewports)&&t.push("viewports must be an object containing desktop and/or mobile dimensions.");let a={desktop:Kt("desktop",i.desktop,{width:1440,height:900},t),mobile:Kt("mobile",i.mobile,{width:390,height:844},t)},c=84;n.sticky_header_offset_px!==void 0&&(typeof n.sticky_header_offset_px!="number"||Number.isNaN(n.sticky_header_offset_px)||!Number.isFinite(n.sticky_header_offset_px)||n.sticky_header_offset_px<0?t.push("sticky_header_offset_px must be a non-negative number."):c=n.sticky_header_offset_px);let u;n.sticky_header_offset_mobile_px!==void 0&&(typeof n.sticky_header_offset_mobile_px!="number"||Number.isNaN(n.sticky_header_offset_mobile_px)||!Number.isFinite(n.sticky_header_offset_mobile_px)||n.sticky_header_offset_mobile_px<0?t.push("sticky_header_offset_mobile_px must be a non-negative number."):u=n.sticky_header_offset_mobile_px);let l=[];n.locales!==void 0&&(!Array.isArray(n.locales)||n.locales.some(v=>typeof v!="string"||v.trim().length===0)?t.push("locales must be an array of non-empty locale strings."):l=n.locales);let d={public:[],authenticated:[],admin_guarded:[]},f=!1;n.routes!==void 0&&(_e(n.routes)?(Array.isArray(n.routes.public)&&n.routes.public.length>0&&(f=!0),d.public=gt("routes.public",n.routes.public,t),d.authenticated=gt("routes.authenticated",n.routes.authenticated,t),d.admin_guarded=gt("routes.admin_guarded",n.routes.admin_guarded,t)):t.push("routes must be an object with public, authenticated, and/or admin_guarded arrays."));let w=(v,A)=>{if(typeof A!="string"||A.trim().length===0){t.push(`${v} must be a non-empty relative directory path string.`);return}let R=A.trim().replace(/\\/g,"/"),O=R.split("/").filter(Boolean);if(R.startsWith("/")||/^[a-zA-Z]:/.test(R)||/[\0\r\n]/.test(R)||O.some(I=>I==="..")){t.push(`${v} must be a safe relative path without traversal (got "${A}").`);return}return O.join("/")},g,y=n.app_root!==void 0?w("app_root",n.app_root):void 0,S=n.frontend_root!==void 0?w("frontend_root",n.frontend_root):void 0;y&&S&&y!==S?t.push(`Conflicting app_root ("${y}") and frontend_root ("${S}"); specify only one.`):g=y??S;let m;n.auto_discover_routes!==void 0&&(typeof n.auto_discover_routes!="boolean"?t.push("auto_discover_routes must be a boolean."):m=n.auto_discover_routes);let _;n.auth_seed!==void 0&&(_e(n.auth_seed)?(n.auth_seed.mode!=="cookie_or_storage_json"&&t.push('auth_seed.mode must be "cookie_or_storage_json".'),(typeof n.auth_seed.secret_arn_or_env!="string"||n.auth_seed.secret_arn_or_env.trim().length===0)&&t.push("auth_seed.secret_arn_or_env must be a non-empty string."),n.auth_seed.mode==="cookie_or_storage_json"&&typeof n.auth_seed.secret_arn_or_env=="string"&&(_={mode:"cookie_or_storage_json",secret_arn_or_env:n.auth_seed.secret_arn_or_env})):t.push("auth_seed must be an object."));let p=[];if(n.oauth_probes!==void 0)if(!Array.isArray(n.oauth_probes))t.push("oauth_probes must be an array.");else for(let v=0;v<n.oauth_probes.length;v++){let A=n.oauth_probes[v];if(!_e(A)){t.push(`oauth_probes[${v}] must be an object.`);continue}(typeof A.provider!="string"||A.provider.trim().length===0)&&t.push(`oauth_probes[${v}].provider must be a non-empty string.`),(typeof A.trigger_selector!="string"||A.trigger_selector.trim().length===0)&&t.push(`oauth_probes[${v}].trigger_selector must be a non-empty string.`),A.route!==void 0&&(typeof A.route!="string"||!A.route.startsWith("/"))&&t.push(`oauth_probes[${v}].route must start with "/".`),typeof A.provider=="string"&&typeof A.trigger_selector=="string"&&p.push({provider:A.provider,trigger_selector:A.trigger_selector,...typeof A.route=="string"?{route:A.route}:{}})}let $;if(n.cors_probe!==void 0)if(!_e(n.cors_probe))t.push("cors_probe must be an object with origin and api_url.");else{let{origin:v,api_url:A}=n.cors_probe;(typeof v!="string"||!/^https?:\/\//i.test(v))&&t.push("cors_probe.origin must be a valid http(s) URL."),(typeof A!="string"||!/^https?:\/\//i.test(A))&&t.push("cors_probe.api_url must be a valid http(s) URL."),typeof v=="string"&&typeof A=="string"&&($={origin:v,api_url:A})}return t.length>0?{ok:!1,errors:t,nonEmptyLineCount:r}:{ok:!0,config:{version:"1.0",project:String(n.project).trim(),...typeof n.base_url_env=="string"?{base_url_env:n.base_url_env}:{},...s?{preview_bypass_header:s}:{},viewports:a,sticky_header_offset_px:c,...u!==void 0?{sticky_header_offset_mobile_px:u}:{},locales:l,routes:{public:d.public.length>0?d.public:["/"],authenticated:d.authenticated,admin_guarded:d.admin_guarded},...g?{app_root:g}:{},...m!==void 0?{auto_discover_routes:m}:{},...f?{routes_public_explicit:!0}:{},..._?{auth_seed:_}:{},oauth_probes:p,...$?{cors_probe:$}:{}},nonEmptyLineCount:r}}function Ye(e){if(!qt.existsSync(e))return{ok:!1,errors:[`Configuration file not found: ${e}`],nonEmptyLineCount:0};let r=qt.readFileSync(e,"utf8");return Yn(r)}var Xn=/^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/,Zn=/^[A-Za-z0-9._-]{1,100}$/,Jn=/[\x00-\x1f\x7f]/,Qn=/[\x00-\x1f\x7f`\\]/;function er(e){if(typeof e!="string")return!1;let r=e.split("/");if(r.length!==2)return!1;let[t,n]=r;return!(!t||!n||!Xn.test(t)||!Zn.test(n)||n==="."||n===".."||n.includes(".."))}function Xe(e){return String(e).replace(/\r\n|\r|\n/g," ").replace(/[\x00-\x1f\x7f]/g,"").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/`/g,"&#96;").replace(/\[/g,"&#91;").replace(/\]/g,"&#93;").replace(/\|/g,"\\|").replace(/@/g,"@\u200B").trim()}function ye(e){return String(e).replace(/\r\n|\r|\n/g," ").replace(/[\x00-\x1f\x7f]/g,"").replace(/`/g,"'").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\[/g,"(").replace(/\]/g,")").replace(/\|/g,"/").replace(/@/g,"@\u200B").trim()}function tr(e){return e?e.replace(/\r\n/g,`
`).split(`
`).length:0}function nr(e){let r=e.match(/`{3,}/g),t=r?Math.max(...r.map(n=>n.length)):2;return"`".repeat(Math.max(3,t+1))}function rr(e,r){let t=e.patch_suggestion;return!(!t||!t.git_apply_verified||typeof t.suggestion_body!="string"||!Number.isInteger(t.line_count)||t.line_count<1||t.line_count>r||tr(t.suggestion_body)>r||typeof t.path!="string"||!t.path||t.path.includes("..")||t.path.startsWith("/")||Qn.test(t.path)||!Number.isInteger(t.line)||t.line<1||!Number.isInteger(t.start_line)||t.start_line<1||t.start_line>t.line||t.line-t.start_line+1>r)}function sr(e){let r=e.replace(/\r\n/g,`
`),t=nr(r);return`${t}suggestion
${r}
${t}`}function ir(e){switch(e.exit_code){case 0:return"PASS";case 2:return"BLOCKED (Regression Found)";case 3:return"ACTION REQUIRED (Config Error)";case 4:return"TARGET UNREACHABLE";case 5:return"DEGRADED (Anti-Bot Skipped)"}}function yt(e,r={}){let t=Math.min(30,Math.max(1,r.maxSuggestionLines??30)),n=e.findings.filter(l=>l.severity==="P0").length,o=e.findings.filter(l=>l.severity==="P1").length,s=e.findings.filter(l=>l.severity==="INFO").length,i=[],a=0;for(let l of e.findings){if(!l.patch_suggestion)continue;if(!rr(l,t)){a+=1;continue}let d=l.patch_suggestion,f=Xe(l.id),w=ye(l.probe),g=Xe(l.message),y=[`**[${l.severity}] ${f}** (\`${w}\`)`,"",g,"",sr(d.suggestion_body),"",`_Verified via \`git apply --check\` (${d.line_count} line${d.line_count===1?"":"s"}, <= ${t}-line surgical cap)._`],S={path:d.path,line:d.line,side:"RIGHT",body:y.join(`
`)};d.start_line<d.line&&(S.start_line=d.start_line,S.start_side="RIGHT"),i.push(S)}let c=[`## Icestone PR & QA Guard \u2014 ${ir(e)}`,""];if(r.prTitle&&c.push(`**PR:** ${Xe(r.prTitle)}`),r.commitSha&&c.push(`**Commit:** \`${ye(r.commitSha)}\``),e.target_url&&c.push(`**Preview URL:** \`${ye(e.target_url)}\``),c.push(`**Summary:** \`exit_code=${e.exit_code}\` (${e.status_code_label}) | P0: **${n}** | P1: **${o}** | INFO: **${s}** | Duration: **${e.duration_ms}ms** | Token Cost: **$${e.token_cost_usd.toFixed(2)}** | External Egress: **${e.egress_bytes_external} B**`,""),e.findings.length===0)c.push("All deterministic probes passed with zero regressions.");else{c.push("| Severity | ID | Probe | Route | Details |","| --- | --- | --- | --- | --- |");for(let l of e.findings){let d=l.viewport?` (${l.viewport})`:"";c.push(`| **${l.severity}** | \`${ye(l.id)}\` | \`${ye(l.probe)}\` | \`${ye(l.route)}${ye(d)}\` | ${Xe(l.message)} |`)}}if(i.length>0){c.push("",`### Verified Surgical Suggestions (${i.length})`,"");for(let l of i){let d=ye(l.path),f=l.start_line&&l.start_line<l.line?`${d}:${l.start_line}-${l.line}`:`${d}:${l.line}`;c.push(`#### \`${f}\``,"",l.body,"")}}a>0&&c.push(`> Note: ${a} patch suggestion(s) were omitted because they failed \`git apply --check\` verification or exceeded the ${t}-line surgical limit.`);let u=e.exit_code===2?"REQUEST_CHANGES":"COMMENT";return{event:r.event??u,body:`${c.join(`
`).trimEnd()}
`,comments:i,verified_suggestions_count:i.length,omitted_unverified_suggestions_count:a}}async function Vt(e){if(!er(e.repo))throw new Error(`Invalid repository slug: ${e.repo}`);if(!Number.isInteger(e.prNumber)||e.prNumber<=0)throw new Error(`Invalid pull request number: ${String(e.prNumber)}`);if(!e.token.trim())throw new Error("GitHub token is required when posting PR reviews.");let t=`${(e.apiBaseUrl??"https://api.github.com").replace(/\/+$/,"")}/repos/${e.repo}/pulls/${e.prNumber}/reviews`,n=e.fetchImpl??fetch,o={body:e.payload.body,event:e.payload.event,comments:e.payload.comments};e.commitSha&&!Jn.test(e.commitSha)&&(o.commit_id=e.commitSha);let s=await n(t,{method:"POST",headers:{Accept:"application/vnd.github+json",Authorization:`Bearer ${e.token}`,"Content-Type":"application/json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"icestone-qa-guard/1.1.0"},body:JSON.stringify(o)});if(!s.ok){let a=await s.text().catch(()=>"");return{ok:!1,status:s.status,error:a.slice(0,500)||`GitHub API returned HTTP ${s.status}`}}let i=await s.json().catch(()=>({}));return{ok:!0,status:s.status,...typeof i.id=="number"?{reviewId:i.id}:{},...typeof i.html_url=="string"?{htmlUrl:i.html_url}:{}}}import se from"node:fs";import ce from"node:path";import{performance as _n}from"node:perf_hooks";var or=new Set([401,403,429,503]),ar=[{provider:"cloudflare_turnstile",pattern:/id=["']cf-challenge-running["']|id=["']challenge-running["']|_cf_chl_opt/i,indicator:"Cloudflare challenge interstitial detected"},{provider:"cloudflare_turnstile",pattern:/<title>\s*Just a moment\.\.\.\s*<\/title>[\s\S]*?(cloudflare|_cf_chl_opt|turnstile)/i,indicator:"Cloudflare interstitial challenge page detected"}],lr=[{provider:"cloudflare_turnstile",pattern:/challenges\.cloudflare\.com\/turnstile|class=["'][^"']*cf-turnstile/i,indicator:"Cloudflare Turnstile widget detected"},{provider:"hcaptcha",pattern:/hcaptcha\.com\/1\/api\.js|class=["'][^"']*h-captcha|data-hcaptcha-widget-id/i,indicator:"hCaptcha challenge widget detected"},{provider:"recaptcha",pattern:/class=["'][^"']*g-recaptcha/i,indicator:"reCAPTCHA interactive challenge widget detected"}];function cr(e,r){if(e instanceof Headers)return e.get(r)??void 0;let t=r.toLowerCase();for(let[n,o]of Object.entries(e))if(n.toLowerCase()===t)return Array.isArray(o)?o.join(", "):o}function dr(e){return/<main\b[^>]*>[\s\S]{20,}<\/main>/i.test(e)}function ie(e,r,t){let n=cr(r,"cf-mitigated");if(n&&/challenge/i.test(n))return{detected:!0,provider:"cloudflare_turnstile",indicator:`HTTP header cf-mitigated: ${n} (status ${e})`};for(let i of ar)if(i.pattern.test(t))return{detected:!0,provider:i.provider,indicator:i.indicator};let o=or.has(e),s=!dr(t);for(let i of lr)if(i.pattern.test(t)&&(o||s))return{detected:!0,provider:i.provider,indicator:`${i.indicator} (status ${e})`};return{detected:!1}}var J=class extends Error{detection;route;constructor(r,t){super(`Anti-bot challenge detected on ${r}: ${t.indicator??t.provider}`),this.name="AntiBotAbortError",this.route=r,this.detection=t}};import Ne from"node:fs";import zt from"node:os";import me from"node:path";import{chromium as Yt}from"playwright";var ur=["--no-sandbox","--disable-dev-shm-usage","--disable-background-networking","--disable-component-update","--component-updater=url-source=http://127.0.0.1:0","--disable-default-apps","--disable-extensions","--disable-sync","--metrics-recording-only","--no-first-run","--no-pings","--disable-domain-reliability","--disable-client-side-phishing-detection","--no-service-autorun","--password-store=basic","--use-mock-keychain","--disable-variations-seed-fetch","--variations-server-url=http://127.0.0.1:0","--variations-insecure-server-url=http://127.0.0.1:0","--disable-field-trial-config","--disable-preconnect","--dns-prefetch-disable","--disable-breakpad","--safebrowsing-disable-auto-update","--safebrowsing-url-prefix=http://127.0.0.1:0","--simulate-outdated-no-au=Tue, 31 Dec 2099 23:59:59 GMT","--google-base-url=http://127.0.0.1:0","--gaia-url=http://127.0.0.1:0","--google-apis-url=http://127.0.0.1:0","--lso-url=http://127.0.0.1:0","--gcm-checkin-url=http://127.0.0.1:0","--gcm-mcs-endpoint=http://127.0.0.1:0","--gcm-registration-url=http://127.0.0.1:0","--autofill-server-url=http://127.0.0.1:0","--disable-features=AutofillServerCommunication,OptimizationHints,OptimizationGuideModelDownloading,OptimizationHintsFetching,Translate,MediaRouter,DialMediaRouteProvider,CertificateTransparencyComponentUpdater,SafetyTip,HttpsUpgrades,NetworkTimeServiceQuerying,SearchEnginePreconnect,SearchEnginePreconnect2,LoadingPredictor,PreconnectToSearch,PreconnectToSearchWithPrivacyModeEnabled,SCTAuditing,DnsOverHttps","--disable-component-extensions-with-background-pages","--no-default-browser-check"],fr=["content-autofill.googleapis.com","update.googleapis.com","clients2.google.com"];function wt(e){let r=e.trim();if(!/^https:\/\//i.test(r))return!1;try{let t=new URL(r);return t.protocol==="https:"&&t.hostname.toLowerCase()==="accounts.google.com"}catch{return!1}}function pr(e){let r=/'([^']*)'|"([^"]*)"/g,t;for(;(t=r.exec(e))!==null;){let o=t[1]??t[2]??"";if(wt(o))return!0}let n=/\[\s*[a-zA-Z_-][\w-]*\s*(?:[~|^$*]?=)\s*([^\s'"\]]+)\s*\]/g;for(;(t=n.exec(e))!==null;){let o=t[1]??"";if(wt(o))return!0}return!1}function hr(e){return!e||e.length===0?!1:e.some(r=>pr(r.trigger_selector??"")||wt(r.provider??""))}function Xt(e=process.env){let r=e.HTTPS_PROXY?.trim()||e.HTTP_PROXY?.trim()||e.https_proxy?.trim()||e.http_proxy?.trim();if(r)return{server:r,bypass:e.ICESTONE_PROXY_LOOPBACK==="1"?"<-loopback>":"127.0.0.1,localhost,[::1]"}}function _r(e={}){let r=e.env??process.env,t=[...ur],n=[...fr];hr(e.config?.oauth_probes)||n.push("accounts.google.com");let o=n.map(i=>`MAP ${i} 0.0.0.0`).join(",");t.push(`--host-resolver-rules=${o}`);let s=Xt(r);return s&&t.push(`--proxy-bypass-list=${s.bypass}`),t}var mr=[me.join("chrome-mac-arm64","Google Chrome for Testing.app","Contents","MacOS","Google Chrome for Testing"),me.join("chrome-mac","Google Chrome for Testing.app","Contents","MacOS","Google Chrome for Testing"),me.join("chrome-mac-arm64","Chromium.app","Contents","MacOS","Chromium"),me.join("chrome-mac","Chromium.app","Contents","MacOS","Chromium"),me.join("chrome-linux64","chrome"),me.join("chrome-linux","chrome")];function gr(e={}){if(!e.skipEnvAndDefault){let t=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;if(t&&Ne.existsSync(t))return t;try{let n=Yt.executablePath();if(n&&Ne.existsSync(n))return n}catch{}}let r=e.cacheRoots??[me.join(zt.homedir(),"Library","Caches","ms-playwright"),me.join(zt.homedir(),".cache","ms-playwright")];for(let t of r){if(!Ne.existsSync(t))continue;let n=Ne.readdirSync(t,{withFileTypes:!0}).filter(o=>o.isDirectory()&&o.name.startsWith("chromium-")).map(o=>o.name).sort().reverse();for(let o of n)for(let s of mr){let i=me.join(t,o,s);if(Ne.existsSync(i))return i}}}async function Zt(e={}){let r=e.env??process.env,t=gr(),n=Xt(r);return Yt.launch({headless:!0,...t?{executablePath:t}:{},...n?{proxy:n}:{},args:_r(e)})}import Je from"node:fs";import yr from"node:https";import et from"node:net";import Ee from"node:path";import wr from"node:tls";function nn(e){let r=0;return{record(t,n){try{let o=new URL(t);if(o.origin===e||ge(o.hostname))return;r+=Math.max(0,n)}catch{}},totalExternalBytes(){return r}}}var Jt=["strict-transport-security","content-security-policy","x-content-type-options","x-frame-options","referrer-policy","permissions-policy"],bt=/(?:^|\/)(login|signin|sign-in|auth)(?:\/|$)/i,Qt=/(?:^|\/)(unauthorized|forbidden|403|login|signin|sign-in|auth)(?:\/|$)/i,br=[".vercel.app",".pages.dev",".netlify.app",".onrender.com",".fly.dev",".herokuapp.com",".github.io",".cloudfront.net",".aiforce.cloud",".ngrok.io",".ngrok-free.app"],vr=new Set(["co.uk","org.uk","ac.uk","com.au","net.au","co.jp","ne.jp","or.jp","com.cn","com.sg","co.kr","com.br"]);function Qe(e){return new Promise(r=>setTimeout(r,e))}function Le(e){let r=e.replace(/^\/+/,"").replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"");return r.length>0?r.slice(0,80):"root"}function le(e,r){if(/^https?:\/\//i.test(r))return r;let t=r.startsWith("/")?r:`/${r}`;try{let n=new URL(e),o=n.pathname.replace(/\/+$/,"");if(o.length>0){let s=t.search(/[?#]/),i=s>=0?t.slice(0,s):t,a=s>=0?t.slice(s):"";return(i.replace(/\/+$/,"")||"/")===o||i.startsWith(`${o}/`)?`${n.origin}${i}${a}`:i==="/"?`${n.origin}${o}/${a}`:`${n.origin}${o}${i}${a}`}return`${n.origin}${t}`}catch{return`${e.replace(/\/+$/,"")}${t}`}}function Sr(e,r){if(r==="/")return!0;try{let t=new URL(e),n=new URL(le(e,r)),o=t.pathname.replace(/\/+$/,"")||"/",s=n.pathname.replace(/\/+$/,"")||"/";return n.origin===t.origin&&s===o}catch{return!1}}function rn(e,r){let t=new Set,n=[];for(let o of r){let s=le(e,o),i=s;try{let a=new URL(s),c=a.pathname.length>1?a.pathname.replace(/\/+$/,""):"/";i=`${a.origin}${c}${a.search}${a.hash}`}catch{i=s}t.has(i)||(t.add(i),n.push(o))}return n}function ge(e){let r=e.toLowerCase();return r==="localhost"||r==="127.0.0.1"||r==="::1"||r==="[::1]"||r.endsWith(".local")}function en(e){let r=e.replace(/^\[|\]$/g,"").toLowerCase();return ge(r)&&(r==="localhost"||r==="127.0.0.1"||r==="::1")}function Ae(e,r=process.env){if(r.ICESTONE_ALLOW_LOCAL_SELF_SIGNED!=="1")return!1;try{let t=new URL(e);return ge(t.hostname)}catch{return!1}}function Ie(e,r=process.env){if(!Ae(e,r))return!1;try{return new URL(e).protocol==="https:"}catch{return!1}}function tn(e,r){return new Promise((t,n)=>{let o=new URL(e),s={};if(r.headers)if(r.headers instanceof Headers)r.headers.forEach((c,u)=>{s[u]=c});else if(Array.isArray(r.headers))for(let[c,u]of r.headers)s[c]=u;else for(let[c,u]of Object.entries(r.headers))u!==void 0&&(s[c]=String(u));let i=yr.request({hostname:o.hostname.replace(/^\[|\]$/g,""),port:o.port?Number.parseInt(o.port,10):443,path:`${o.pathname}${o.search}`,method:r.method??"GET",headers:s,rejectUnauthorized:!1},c=>{let u=[];c.on("data",l=>{u.push(Buffer.isBuffer(l)?l:Buffer.from(l))}),c.on("end",()=>{let l=new Headers;for(let[g,y]of Object.entries(c.headers))if(Array.isArray(y))for(let S of y)l.append(g,S);else y!==void 0&&l.set(g,y);let d=c.statusCode??200,w=d===101||d===204||d===205||d===304?null:Buffer.concat(u);t(new Response(w,{status:d,headers:l}))}),c.on("error",n)}),a=()=>{i.destroy(r.signal?.reason instanceof Error?r.signal.reason:new Error("The operation was aborted"))};if(r.signal){if(r.signal.aborted){a();return}r.signal.addEventListener("abort",a,{once:!0}),i.on("close",()=>{r.signal?.removeEventListener("abort",a)})}i.on("error",n),i.end()})}async function Pe(e,r={},t=process.env){if(!Ie(e,t))return fetch(e,r);if((r.redirect??"follow")!=="follow")return tn(e,r);let o=e,s=r,i=10;for(let a=0;a<=i;a++){if(!Ie(o,t))return fetch(o,{...s,redirect:"follow"});let c=await tn(o,{...s,redirect:"manual"}),u=c.headers.get("location");if(c.status>=300&&c.status<400&&u&&a<i){let l=new URL(o).origin,d=new URL(u,o).toString();new URL(d).origin!==l&&s.headers&&(s={...s,headers:void 0}),o=d;continue}return c}throw new Error(`Exceeded maximum redirects (${i}) for ${e}`)}async function we(e,r,t){if(!r)return;let n=new Map;await e.route("https://**/*",async o=>{let s=o.request().url(),i;try{i=new URL(s)}catch{await o.fallback();return}if(ge(i.hostname)){await o.fallback();return}let a=i.port?Number.parseInt(i.port,10):443,c=`${i.hostname.toLowerCase()}:${a}`,u=n.get(c);u||(u=an(i.hostname,a,{allowSelfSigned:!1}),n.set(c,u));let l=await u;if(l.error||!l.authorized||l.notYetValid){let d=l.error??l.authorizationError??(l.notYetValid?"certificate_not_yet_valid":"untrusted_certificate");t?.(s,`Untrusted non-local TLS certificate on ${i.hostname}: ${d}`),await o.abort("failed");return}await o.fallback()})}function vt(e,r,t){if(Object.keys(t).length===0)return{};try{return new URL(e).origin===r?{...t}:{}}catch{return{}}}async function be(e,r,t){Object.keys(t).length!==0&&await e.route("**/*",async n=>{let o=n.request(),s=!1;try{s=new URL(o.url()).origin===r}catch{s=!1}s?await n.continue({headers:{...o.headers(),...t}}):await n.continue()})}function xr(e){let r=e.toLowerCase().replace(/\.$/,"");if(ge(r)||et.isIP(r)!==0||br.some(i=>r.endsWith(i)))return!1;let n=(r.startsWith("www.")?r.slice(4):r).split(".").filter(Boolean);if(n.length<2)return!1;let o=`${n[n.length-2]}.${n[n.length-1]}`,s=vr.has(o)?3:2;return n.length===s}function Er(e){let r=e.indexOf("%"),n=(r>=0?e.slice(0,r):e).toLowerCase().split("::");if(n.length>2)return null;let o=c=>{if(!c)return[];let u=c.split(":"),l=[];for(let d=0;d<u.length;d++){let f=u[d];if(f.includes(".")){if(d!==u.length-1||et.isIP(f)!==4)return null;let w=f.split(".").map(g=>Number.parseInt(g,10));if(w.length!==4||w.some(g=>Number.isNaN(g)||g<0||g>255))return null;l.push((w[0]<<8|w[1])>>>0),l.push((w[2]<<8|w[3])>>>0)}else{if(!/^[0-9a-f]{1,4}$/.test(f))return null;l.push(Number.parseInt(f,16))}}return l};if(n.length===1){let c=o(n[0]);return c&&c.length===8?c:null}let s=o(n[0]),i=o(n[1]);if(!s||!i)return null;let a=8-(s.length+i.length);return a<1?null:[...s,...Array(a).fill(0),...i]}function sn(e){let r=et.isIP(e);if(r===4){let t=e.split(".").map(s=>Number.parseInt(s,10)),n=t[0]??0,o=t[1]??0;return n===10||n===127||n===0||n===169&&o===254||n===100&&o>=64&&o<=127||n===172&&o>=16&&o<=31||n===192&&o===168}if(r===6){let t=Er(e);if(!t)return!0;let n=t[0]===0&&t[1]===0&&t[2]===0&&t[3]===0&&t[4]===0;if(n&&t[5]===0&&t[6]===0&&(t[7]===0||t[7]===1))return!0;let o=n&&t[5]===65535,s=t[0]===100&&t[1]===65435&&t[2]===0&&t[3]===0&&t[4]===0&&t[5]===0,i=n&&t[5]===0&&(t[6]!==0||t[7]>1);if(o||s||i){let a=t[6],c=t[7],u=`${a>>8&255}.${a&255}.${c>>8&255}.${c&255}`;return sn(u)}return(t[0]&65024)===64512||(t[0]&65472)===65152}return!1}function Tr(e,r,t={}){let n,o;try{n=new URL(e),o=new URL(r)}catch{return{allowed:!1,reason:`Malformed OAuth hop URL: "${e}"`}}if(n.protocol!=="https:"&&n.protocol!=="http:")return{allowed:!1,reason:`Disallowed OAuth URL scheme "${n.protocol}"`};let s=t.priorHopUsedHttps===!0||o.protocol==="https:";if(n.protocol==="http:"&&s)return{allowed:!1,reason:`OAuth scheme downgrade from https:// to http:// blocked (${n.origin})`};let i=ge(o.hostname),a=n.hostname.replace(/^\[|\]$/g,"").toLowerCase(),c=en(o.hostname),u=en(a),l=!t.priorHopLeftLocal&&(i&&n.host===o.host||c&&u);return n.protocol==="http:"&&!l?{allowed:!1,reason:`Insecure http:// OAuth hop blocked for non-local target (${n.origin})`}:l?{allowed:!0,parsed:n}:ge(a)||a==="metadata.google.internal"||a.endsWith(".internal")||sn(a)?{allowed:!1,reason:`SSRF guard blocked private/metadata OAuth hop host "${n.hostname}"`}:{allowed:!0,parsed:n}}function St(e){if(!e||e.trim().length===0)return;let r=e.trim();!r.startsWith("{")&&!r.startsWith("[")&&Je.existsSync(r)&&(r=Je.readFileSync(r,"utf8").trim());let t=JSON.parse(r);if(Array.isArray(t))return{cookies:t,origins:[]};if(typeof t=="object"&&t!==null){let n=t;return{cookies:Array.isArray(n.cookies)?n.cookies:[],origins:Array.isArray(n.origins)?n.origins:[]}}}async function on(e,r,t=150,n=process.env){let s=0,i,a;for(let c=0;c<=3;c++){s+=1;try{let u=await Pe(e,{method:"GET",headers:r,redirect:"follow",signal:AbortSignal.timeout(8e3)},n);i=u.status;let l=await u.text(),d=ie(u.status,u.headers,l);if(d.detected)return{reachable:!1,attempts:s,lastStatus:i,antibot:d};if(u.status===502||u.status===503){if(a=`HTTP ${u.status}`,c<3){await Qe(t*Math.pow(2,c));continue}return{reachable:!1,attempts:s,lastStatus:i,lastError:a}}return{reachable:!0,attempts:s,lastStatus:i}}catch(u){if(a=u instanceof Error?u.message:String(u),c<3){await Qe(t*Math.pow(2,c));continue}return{reachable:!1,attempts:s,lastStatus:i,lastError:a}}}return{reachable:!1,attempts:s,lastStatus:i,lastError:a}}async function an(e,r=443,t={}){return new Promise(n=>{let o=t.servername??(et.isIP(e)===0?e:void 0),s=wr.connect({host:e,port:r,...o?{servername:o}:{},rejectUnauthorized:!1,timeout:5e3},()=>{try{let i=s.getPeerCertificate(),a=t.allowSelfSigned?!0:s.authorized,c=s.authorizationError?String(s.authorizationError):void 0;if(s.end(),!i||!i.valid_to){n({authorized:!1,error:"No peer TLS certificate returned"});return}let u=Date.now(),l=i.valid_from?new Date(i.valid_from):void 0,d=new Date(i.valid_to),f=l?l.getTime()>u:!1,w=Math.floor((d.getTime()-u)/(1e3*60*60*24));n({authorized:a,...c?{authorizationError:c}:{},...l?{validFrom:l}:{},validTo:d,daysRemaining:w,notYetValid:f})}catch(i){s.destroy(),n({authorized:!1,error:i instanceof Error?i.message:String(i)})}});s.on("error",i=>{n({authorized:!1,error:i.message})}),s.on("timeout",()=>{s.destroy(),n({authorized:!1,error:"TLS handshake timed out"})})})}async function kr(e,r,t={},n){try{n?.record(e,128),n?.record(r,128);let[o,s]=await Promise.all([fetch(e,{method:"GET",headers:t,redirect:"manual",signal:AbortSignal.timeout(5e3)}),fetch(r,{method:"GET",headers:t,redirect:"manual",signal:AbortSignal.timeout(5e3)})]),i=new URL(e).host.toLowerCase(),a=new URL(r).host.toLowerCase(),c=o.headers.get("location"),u=s.headers.get("location"),l=o.status>=300&&o.status<400&&!!c,d=s.status>=300&&s.status<400&&!!u;if(l&&d&&c&&u){let f=new URL(c,e).host.toLowerCase(),w=new URL(u,r).host.toLowerCase();if(f===a&&w===i)return{symmetric:!1,detail:`Cross-host redirect loop detected: ${e} (${o.status} -> ${c}) and ${r} (${s.status} -> ${u}).`}}return o.status>=400||s.status>=400?{symmetric:!1,detail:`Asymmetric host error: apex returned ${o.status}, www returned ${s.status}.`}:{symmetric:!0}}catch(o){return{symmetric:!1,detail:`Failed to verify www/apex symmetry: ${o instanceof Error?o.message:String(o)}`}}}async function ln(e,r,t,n=process.env,o={}){let s=[],i=new URL(e),a=vt(e,i.origin,r),c=await Pe(e,{method:"GET",headers:a,redirect:"follow",signal:AbortSignal.timeout(8e3)},n),u=await c.text(),l=ie(c.status,c.headers,u);if(l.detected)throw new J("/",l);let d=i.protocol==="https:"?Jt:Jt.filter(w=>w!=="strict-transport-security"),f=[];for(let w of d)c.headers.get(w)||f.push(w);if(f.length>0&&s.push({id:"PROBE-OWASP-001",severity:"P1",probe:"EDGE_TLS_OWASP_SYMMETRY",route:"/",missing_headers:f,message:`Missing required OWASP security header(s): ${f.join(", ")}.`}),i.protocol==="https:"){let w=i.port?Number.parseInt(i.port,10):443,g=await an(i.hostname,w,{allowSelfSigned:Ae(e,n)});g.error?s.push({id:"PROBE-TLS-001",severity:"P0",probe:"EDGE_TLS_OWASP_SYMMETRY",route:"/",message:`TLS certificate inspection failed: ${g.error}`}):(g.authorized||s.push({id:"PROBE-TLS-003",severity:"P0",probe:"EDGE_TLS_OWASP_SYMMETRY",route:"/",message:`TLS certificate failed trust verification (${g.authorizationError??"untrusted certificate"}).`}),g.notYetValid&&s.push({id:"PROBE-TLS-004",severity:"P0",probe:"EDGE_TLS_OWASP_SYMMETRY",route:"/",message:`TLS certificate is not yet valid (valid_from: ${g.validFrom?.toISOString()}).`}),g.daysRemaining!==void 0&&g.daysRemaining<14&&s.push({id:"PROBE-TLS-002",severity:"P0",probe:"EDGE_TLS_OWASP_SYMMETRY",route:"/",message:`TLS certificate expires in ${g.daysRemaining} day(s) (< 14 day threshold).`}))}if(xr(i.hostname)){let w=i.hostname.replace(/^www\./i,""),g=i.port?`:${i.port}`:"",y=`${i.protocol}//${w}${g}/`,S=`${i.protocol}//www.${w}${g}/`,m=await kr(y,S,{},t);m.symmetric||s.push({id:"PROBE-SYMMETRY-001",severity:"P1",probe:"EDGE_TLS_OWASP_SYMMETRY",route:"/",message:m.detail??"Asymmetric www/apex redirect configuration detected."})}return s}async function cn(e,r,t,n,o=process.env){let s=[],i=new URL(e).origin;if(r.cors_probe){let{origin:c,api_url:u}=r.cors_probe;try{n?.record(u,128);let l=await Pe(u,{method:"OPTIONS",headers:{Origin:c,"Access-Control-Request-Method":"POST","Access-Control-Request-Headers":"content-type, authorization"},signal:AbortSignal.timeout(8e3)},o),d=l.headers.get("access-control-allow-origin");(!(l.status>=200&&l.status<300)||!(d===c||d==="*"))&&s.push({id:"PROBE-CORS-001",severity:"P0",probe:"CORS_AND_SPA_META_GUARD",route:new URL(u).pathname,status_code:l.status,message:`Cross-subdomain OPTIONS preflight from "${c}" to "${u}" failed: status=${l.status}, Access-Control-Allow-Origin=${d??"<missing>"}.`})}catch(l){s.push({id:"PROBE-CORS-001",severity:"P0",probe:"CORS_AND_SPA_META_GUARD",route:u,message:`CORS preflight request to "${u}" failed: ${l instanceof Error?l.message:String(l)}`})}}let a=["/robots.txt","/sitemap.xml","/llms.txt"];for(let c of a)try{let u=le(e,c),l=await Pe(u,{method:"GET",headers:vt(u,i,t),redirect:"follow",signal:AbortSignal.timeout(5e3)},o),d=await l.text(),f=ie(l.status,l.headers,d);if(f.detected)throw new J(c,f);if(l.status===200){let w=(l.headers.get("content-type")??"").toLowerCase(),g=d.trimStart();(w.includes("text/html")||/^<!doctype\s+html\b/i.test(g)||/^<html\b/i.test(g))&&s.push({id:`PROBE-SPAMETA-${Le(c).toUpperCase()}`,severity:"P1",probe:"CORS_AND_SPA_META_GUARD",route:c,status_code:l.status,message:`${c} returned HTTP 200 with HTML SPA fallback instead of plain text/XML.`})}}catch(u){if(u instanceof J)throw u}return s}var Ze=/\b(deleted_client|redirect_uri_mismatch|invalid_client|unauthorized_client|invalid_request|unsupported_response_type|invalid_scope|server_error)\b/i;async function dn(e,r,t,n,o,s=process.env,i={}){if(t.oauth_probes.length===0)return[];let a=[],c=new URL(r).origin,u=Ae(r,s)&&t.oauth_probes.every(S=>Ae(le(r,S.route??"/"),s)),l;if(t.auth_seed){let S=s[t.auth_seed.secret_arn_or_env];if(S)try{l=St(S)}catch{l=void 0}}let d,f=(S,m)=>{d=m},w=await e.newContext({viewport:t.viewports.desktop,reducedMotion:"reduce",...u?{ignoreHTTPSErrors:!0}:{}});await be(w,c,n),await we(w,u,f);let g,y;try{let S=await w.newPage(),m=0;for(let _ of t.oauth_probes){m+=1;let p=_.route??"/",$=t.routes.authenticated.includes(p);if($&&i.authSessionExpired)continue;let x=w,v=S;$&&l&&(g||(g=await e.newContext({viewport:t.viewports.desktop,reducedMotion:"reduce",...u?{ignoreHTTPSErrors:!0}:{},storageState:l}),await be(g,c,n),await we(g,u,f),y=await g.newPage()),x=g,v=y),d=void 0;let A=le(r,p),R=null;try{R=await v.goto(A,{waitUntil:"domcontentloaded",timeout:15e3})}catch(F){let j=d?`${d} (${F instanceof Error?F.message:String(F)})`:F instanceof Error?F.message:String(F);a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P0",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,oauth_error:"navigation_error",message:`Failed to load OAuth trigger route ${p} for "${_.provider}" (${j}, url=${v.url()}).`});continue}if(v.url().startsWith("chrome-error://")||!R){let F=d?`${d}, url=${v.url()}`:v.url();a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P0",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,oauth_error:"navigation_error",message:`OAuth trigger route ${p} for "${_.provider}" failed with browser navigation error (${F}).`});continue}let O=await v.content(),I=ie(R.status(),R.headers(),O);if(I.detected)throw new J(p,I);let E=v.locator(_.trigger_selector).first(),L=await E.count();if(L===0){let F=E.waitFor({state:"attached",timeout:3e3}).catch(()=>{}),j=v.waitForLoadState("networkidle",{timeout:1500}).then(()=>E.waitFor({state:"attached",timeout:800}).catch(()=>{}),()=>F);await Promise.race([F,j]),L=await E.count()}if(L===0){a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P1",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,message:`OAuth trigger selector for provider "${_.provider}" was not found on ${p}.`});continue}let P=(await E.getAttribute("href"))?.trim()??"";if(P.length===0||P.startsWith("#")||/^javascript:/i.test(P)){let F=v.url();d=void 0;let j,M=new WeakMap,Z=new Map,ee=new WeakMap,V=new Map,Be=W=>{if(!W.request().isNavigationRequest())return;let te={status:W.status(),headers:W.headers()},ne=null;try{ne=W.frame()}catch{Z.set(W.url(),te);return}let ae=ne.page();ae!==v&&ne===ae.mainFrame()&&(M.set(ae,te),Z.set(W.url(),te))},He=W=>{if(!W.isNavigationRequest())return;let te=W.failure()?.errorText??"navigation_failed",ne=null;try{ne=W.frame()}catch{V.set(W.url(),te);return}let ae=ne.page();ae===v&&ne===v.mainFrame()?j=te:ae!==v&&ne===ae.mainFrame()&&(ee.set(ae,te),V.set(W.url(),te))};x.on("response",Be),x.on("requestfailed",He);let yn=v.waitForNavigation({waitUntil:"domcontentloaded",timeout:4e3}).catch(()=>null),wn=v.waitForEvent("popup",{timeout:4e3}).catch(()=>null),$e=null,oe=null;try{if(await E.click(),[$e,oe]=await Promise.all([yn,wn]),oe)if(oe.url()==="about:blank"){let W=await oe.waitForNavigation({waitUntil:"domcontentloaded",timeout:4e3}).catch(()=>null);if(W){let te={status:W.status(),headers:W.headers()};M.set(oe,te),Z.set(W.url(),te)}}else await oe.waitForLoadState("domcontentloaded",{timeout:5e3}).catch(()=>{})}finally{x.off("response",Be),x.off("requestfailed",He)}if(oe){let W=oe.url(),te=await oe.content().catch(()=>""),ne=M.get(oe)??Z.get(W),ae=d??ee.get(oe)??V.get(W);if(await oe.close().catch(()=>{}),W.startsWith("chrome-error://")||W==="about:blank"||ae&&!ne){let bn=ae?`${ae} (url=${W})`:`url=${W}`;a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P0",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,oauth_error:"navigation_error",message:`Zero-credential OAuth popup handshake for "${_.provider}" failed with navigation error (${bn}).`});continue}let Ue=ne?.status??200,At=ie(Ue,ne?.headers??{},te);if(At.detected)throw new J(p,At);let it=`${W}
${te}`.match(Ze);(Ue>=400||it)&&a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P0",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,...ne?{status_code:ne.status}:{},oauth_error:it?.[1]??`http_${Ue}`,message:`Zero-credential OAuth popup handshake for "${_.provider}" failed (status=${Ue}, error=${it?.[1]??"http_error"}).`});continue}let Te=v.url(),rt=d??j;if(!$e&&Te===F&&!rt){a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P0",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,oauth_error:"dead_trigger",message:`OAuth trigger "${_.trigger_selector}" for "${_.provider}" produced neither navigation nor popup when clicked.`});continue}if(Te.startsWith("chrome-error://")||!$e){let W=await v.content().catch(()=>""),te=`${Te}
${W}`.match(Ze),ne=rt?`${rt} (url=${Te})`:`url=${Te}`;a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P0",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,oauth_error:te?.[1]??"navigation_error",message:`Zero-credential OAuth handshake for "${_.provider}" failed with navigation error (${ne}).`});continue}let Ce=$e.status(),kt=await v.content(),Rt=ie(Ce,$e.headers(),kt);if(Rt.detected)throw new J(p,Rt);let st=`${Te}
${kt}`.match(Ze);(Ce>=400||st)&&a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P0",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,status_code:Ce,oauth_error:st?.[1]??`http_${Ce}`,message:`Zero-credential OAuth handshake for "${_.provider}" failed (status=${Ce}, error=${st?.[1]??"http_error"}).`});continue}let H;try{H=new URL(P,A).toString()}catch{a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P0",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,oauth_error:"invalid_oauth_url",message:`OAuth trigger href "${P}" is not a valid URL.`});continue}let q=6,K=200,T="",k,b,C=!1,N=new URL(r),G=N.protocol==="https:",U=!ge(N.hostname);for(let F=0;F<q;F++){let j=Tr(H,r,{priorHopUsedHttps:G,priorHopLeftLocal:U});if(!j.allowed){k=j.reason;break}if(j.parsed){j.parsed.protocol==="https:"&&(G=!0);let V=j.parsed.hostname.replace(/^\[|\]$/g,"").toLowerCase();ge(V)||(U=!0)}o?.record(H,128);let M;try{M=await Pe(H,{method:"GET",headers:vt(H,c,n),redirect:"manual",signal:AbortSignal.timeout(8e3)},s)}catch(V){b=V instanceof Error?V.message:String(V);break}K=M.status;let Z=M.headers.get("location");if(K>=300&&K<400&&Z){H=new URL(Z,H).toString(),F===q-1&&(C=!0);continue}T=await M.text();let ee=ie(K,M.headers,T);if(ee.detected)throw new J(p,ee);break}if(k){a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P0",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,oauth_error:"blocked_oauth_hop",message:`Zero-credential OAuth handshake for "${_.provider}" blocked: ${k}.`});continue}if(b){a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P0",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,oauth_error:"navigation_error",message:`Zero-credential OAuth handshake for "${_.provider}" failed fetching "${H}": ${b}.`});continue}if(C){a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P0",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,status_code:K,oauth_error:"redirect_loop",message:`Zero-credential OAuth handshake for "${_.provider}" exceeded ${q} redirects without reaching an IdP endpoint.`});continue}let D=`${H}
${T}`.match(Ze);(K>=400||D)&&a.push({id:`PROBE-OAUTH-${String(m).padStart(3,"0")}`,severity:"P0",probe:"ZERO_CRED_OAUTH_HANDSHAKE",route:p,selector:_.trigger_selector,status_code:K,oauth_error:D?.[1]??`http_${K}`,message:`Zero-credential OAuth handshake for "${_.provider}" failed at IdP (status=${K}, error=${D?.[1]??"http_error"}).`})}}finally{g&&await g.close(),await w.close()}return a}async function Rr(e){await e.waitForLoadState("networkidle",{timeout:2500}).catch(()=>{}),await e.evaluate(async()=>{document.fonts&&document.fonts.ready&&await document.fonts.ready;let t=Math.max(0,document.documentElement.scrollHeight-window.innerHeight),n=[0,.33,.66,1,0];for(let o of n)window.scrollTo({top:Math.round(t*o),behavior:"instant"}),await new Promise(s=>requestAnimationFrame(()=>requestAnimationFrame(s)))});let r="";for(let t=0;t<8;t++){let n=await e.evaluate(()=>`${document.documentElement.scrollWidth}:${document.documentElement.scrollHeight}`);if(n===r&&t>=1)break;r=n,await Qe(60)}}async function tt(e,r,t,n,o,s={seq:0}){let i=[],a=Ee.join(o,"artifacts");Je.mkdirSync(a,{recursive:!0});let c=await e.newPage(),u=`${n.width}x${n.height}`;try{for(let l of t){let d=le(r,l),f=await c.goto(d,{waitUntil:"domcontentloaded",timeout:15e3}),w=await c.content(),g=ie(f?.status()??200,f?.headers()??{},w);if(g.detected)throw new J(l,g);await Rr(c);let y=await c.evaluate(()=>{let m=window.innerWidth,_=window.innerHeight,p=Math.max(0,document.documentElement.scrollWidth-m);function $(b){return b===document.documentElement||b===document.body||b.id==="root"||b.id==="__next"||b.tagName.toLowerCase()==="main"}function x(b){if(b.querySelector("header, footer, main"))return!0;let C=b.querySelectorAll("section");return!!(C.length>=2||b.querySelector("h1")&&(C.length>=1||b.querySelector("article")!==null||b.querySelector('[class*="card"], [class*="tier"], [class*="plan"], [class*="grid"]')!==null||b.children.length>=2))}function v(b,C,N){if($(b))return!1;let G=C??window.getComputedStyle(b);if(G.overflowX!=="auto"&&G.overflowX!=="scroll")return!1;let U=N??b.getBoundingClientRect();return U.width>=m-4&&U.height>=_*.85}function A(b){if(b.transform&&b.transform!=="none"||b.perspective&&b.perspective!=="none"||b.filter&&b.filter!=="none"||b.backdropFilter&&b.backdropFilter!=="none")return!0;let C=(b.contain||"").toLowerCase();return C.includes("paint")||C.includes("layout")||C.includes("strict")||C.includes("content")}function R(b){if($(b))return!1;let C=window.getComputedStyle(b);if(C.overflowX!=="auto"&&C.overflowX!=="scroll")return!1;let N=b.getBoundingClientRect();return N.height>=_*.85||x(b)?!1:b.clientWidth<=m+1&&N.right<=m+1&&b.scrollWidth>b.clientWidth+1}function O(b,C){if(!b.closest('[aria-hidden="true"]'))return!1;let N=b;for(;N&&N!==C;){if(window.getComputedStyle(N).position==="absolute")return!0;N=N.parentElement}return!1}function I(b){let C=Array.from(b.querySelectorAll("*")),N=!1;for(let G of C){let U=window.getComputedStyle(G);if(U.display==="none"||U.visibility==="hidden")continue;let D=G.getBoundingClientRect();if(D.width===0||D.height===0||D.right<=m+1||(N=!0,O(G,b)))continue;let F=E(G,U,D);if(!(F.contained||F.escapedFixedToViewport&&!F.insideClippedAppRoot))return!1}return N}function E(b,C,N){let G=!1,U=C.position==="fixed"?"fixed":C.position==="absolute"?"absolute":"none",D=b.parentElement;for(;D;){let F=window.getComputedStyle(D),j=A(F);if(U==="fixed"){if(!j){D=D.parentElement;continue}U=F.position==="fixed"?"fixed":F.position==="absolute"?"absolute":"none"}else if(U==="absolute"){let M=D===document.body||D===document.documentElement;if(F.position==="static"&&!j&&!M){D=D.parentElement;continue}U=F.position==="fixed"?"fixed":F.position==="absolute"?"absolute":"none"}if(R(D))return{contained:!0,insideClippedAppRoot:!1,escapedFixedToViewport:!1};if(F.overflowX==="auto"||F.overflowX==="scroll"){let M=D.getBoundingClientRect();($(D)||v(D,F,M)||M.height>=_*.85||x(D))&&(D.scrollWidth>D.clientWidth+2||D.scrollWidth>m+1||N.right>m+1)&&(G=!0)}if(F.overflowX==="hidden"||F.overflowX==="clip"){let M=D.getBoundingClientRect();if(M.width<=2&&M.height<=2)return{contained:!0,insideClippedAppRoot:!1,escapedFixedToViewport:!1};if($(D))(D.scrollWidth>m+1||N.right>m+1)&&(G=!0);else{if(M.right<=m+1&&O(b,D))return{contained:!0,insideClippedAppRoot:!1,escapedFixedToViewport:!1};if(D.scrollWidth>m+1||N.right>m+1)G=!0;else if(M.right<=m+1)return{contained:!0,insideClippedAppRoot:!1,escapedFixedToViewport:!1}}}U==="none"?F.position==="fixed"?(U="fixed",G=!1):F.position==="absolute"&&(U="absolute"):U==="fixed"&&(G=!1),D=D.parentElement}return{contained:!1,insideClippedAppRoot:G,escapedFixedToViewport:U==="fixed"}}function L(b){let C=b.tagName.toLowerCase();if(b.id)return`${C}#${b.id}`;let N=typeof b.className=="string"?b.className.trim().split(/\s+/).filter(Boolean).slice(0,2):[];if(N.length>0){let G=N.find(U=>U.startsWith("min-w-"));return`${C}.${G??N[0]}`}return C}let P=0,B=p,H="html",q=-1,K=0,T="html",k=Array.from(document.querySelectorAll("body *"));for(let b of k){let C=window.getComputedStyle(b);if(C.display==="none"||C.visibility==="hidden")continue;let N=b.getBoundingClientRect();if(N.width===0||N.height===0||R(b))continue;let G=E(b,C,N);if(G.contained||G.escapedFixedToViewport&&!G.insideClippedAppRoot)continue;let U=N.right-m,D=C.overflowX==="hidden"||C.overflowX==="clip",F=!$(b)&&(C.overflowX==="auto"||C.overflowX==="scroll")&&(v(b,C,N)||x(b))&&b.scrollWidth>b.clientWidth+2,j=!$(b)&&D&&C.textOverflow!=="ellipsis"&&C.whiteSpace!=="nowrap"?b.scrollWidth-m:F?Math.max(b.scrollWidth-b.clientWidth,b.scrollWidth-m):0,M=j>1&&N.right<=m+1&&I(b)?0:j;if(F&&M>1&&U<=1){P=Math.max(P,M),M>K&&(K=M,T=L(b));continue}let Z=Math.max(U,M);if(Z>1){(G.insideClippedAppRoot||M>1)&&(P=Math.max(P,Z));let ee=0,V=b.parentElement;for(;V;)ee+=1,V=V.parentElement;(Z>B+1||Math.abs(Z-B)<=2&&ee>q)&&(B=Math.max(B,Z),H=L(b),q=ee)}}return B<2&&K>=2?(B=K,H=T):K>B&&(B=K),{docOverflow:Math.round(p),clippedRootOverflow:Math.round(P),measuredOverflowPx:Math.round(B),selector:H}});if(Math.max(y.docOverflow,y.clippedRootOverflow)>=2&&y.measuredOverflowPx>=2){s.seq+=1;let m=`${Le(l)}-${u}-bbox.png`,_=Ee.resolve(a,m);_.startsWith(Ee.resolve(a)+Ee.sep)&&await c.screenshot({path:_,fullPage:!1}),i.push({id:`PROBE-BBOX-${String(s.seq).padStart(3,"0")}`,severity:"P0",probe:"SCROLL_SETTLED_BBOX",route:l,viewport:u,measured_overflow_px:y.measuredOverflowPx,selector:y.selector,screenshot_path:`artifacts/${m}`,message:`Horizontal layout overflow of +${y.measuredOverflowPx}px on ${l} (${u}) caused by ${y.selector}.`})}}}finally{await c.close()}return i}async function un(e,r,t,n,o,s=process.env){let i=[],a=new URL(r).origin,c=Ie(r,s),u=await e.newContext({viewport:n.viewports.desktop,reducedMotion:"reduce",locale:"en-US",extraHTTPHeaders:{"Accept-Language":"en-US,en;q=0.9"},...c?{ignoreHTTPSErrors:!0}:{}});await be(u,a,o),await we(u,c);try{let l=await u.newPage(),d=0;for(let f of t){let w=le(r,f),g=await l.goto(w,{waitUntil:"domcontentloaded",timeout:15e3}),y=await l.content(),S=ie(g?.status()??200,g?.headers()??{},y);if(S.detected)throw new J(f,S);await l.waitForLoadState("networkidle",{timeout:2e3}).catch(()=>{});let m=await l.evaluate(()=>{let _=document.createElement("canvas");_.width=1,_.height=1;let p=_.getContext("2d",{willReadFrequently:!0});function $(T){let k=T.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);if(k)return{r:Number(k[1]),g:Number(k[2]),b:Number(k[3]),a:k[4]!==void 0?Number(k[4]):1};if(!p||!T||T==="transparent")return{r:0,g:0,b:0,a:0};p.clearRect(0,0,1,1),p.fillStyle="rgba(0, 0, 0, 0)",p.fillStyle=T,p.fillRect(0,0,1,1);let b=p.getImageData(0,0,1,1).data;return{r:b[0]??0,g:b[1]??0,b:b[2]??0,a:(b[3]??0)/255}}function x(T,k){let b=T.a+k.a*(1-T.a);return b===0?{r:255,g:255,b:255,a:0}:{r:(T.r*T.a+k.r*k.a*(1-T.a))/b,g:(T.g*T.a+k.g*k.a*(1-T.a))/b,b:(T.b*T.a+k.b*k.a*(1-T.a))/b,a:b}}function v(T){let k=1,b=T;for(;b;){let C=Number.parseFloat(window.getComputedStyle(b).opacity||"1");Number.isNaN(C)||(k*=C),b=b.parentElement}return k}function A(T){let k=[],b=T;for(;b;){let N=window.getComputedStyle(b),G=$(N.backgroundColor),U=Number.parseFloat(N.opacity||"1"),D=G.a*(Number.isNaN(U)?1:U);if(D>0&&(k.push({...G,a:D}),D>=.999))break;b=b.parentElement}let C={r:255,g:255,b:255,a:1};for(let N=k.length-1;N>=0;N--)C=x(k[N],C);return C}function R(T){let k=b=>{let C=b/255;return C<=.03928?C/12.92:Math.pow((C+.055)/1.055,2.4)};return .2126*k(T.r)+.7152*k(T.g)+.0722*k(T.b)}function O(T,k){let b=R(T),C=R(k);return(Math.max(b,C)+.05)/(Math.min(b,C)+.05)}function I(T){if(T.transform&&T.transform!=="none"||T.perspective&&T.perspective!=="none"||T.filter&&T.filter!=="none"||T.backdropFilter&&T.backdropFilter!=="none")return!0;let k=(T.contain||"").toLowerCase();return k.includes("paint")||k.includes("layout")||k.includes("strict")||k.includes("content")}function E(T,k){let b=(k.clip||"").replace(/\s+/g,"").toLowerCase();if((k.position==="absolute"||k.position==="fixed")&&/^rect\(0(?:px)?,0(?:px)?,0(?:px)?,0(?:px)?\)$/.test(b))return!0;let N=(k.clipPath||"").trim().toLowerCase().match(/^inset\(\s*([^)]+)\s*\)$/);if(N&&N[1]){let D=N[1].replace(/\bround\b[\s\S]*$/i,"").trim().split(/\s+/).filter(Boolean);if(D.length>=1&&D.length<=4){let F=D.map(V=>V.endsWith("%")?Number.parseFloat(V):Number.NaN),j=F[0],M=F[1]??j,Z=F[2]??j,ee=F[3]??M;if(j!==void 0&&Z!==void 0&&!Number.isNaN(j)&&!Number.isNaN(Z)&&j+Z>=100||ee!==void 0&&M!==void 0&&!Number.isNaN(ee)&&!Number.isNaN(M)&&ee+M>=100)return!0}}if(k.overflow==="hidden"||k.overflow==="clip"||(k.overflowX==="hidden"||k.overflowX==="clip")&&(k.overflowY==="hidden"||k.overflowY==="clip")){let U=T.getBoundingClientRect();if(U.width<=2&&U.height<=2)return!0}return!1}function L(T){let k=window.getComputedStyle(T);if(k.display==="none"||k.visibility==="hidden"||k.visibility==="collapse"||E(T,k))return!0;let b=k.position==="fixed"?"fixed":k.position==="absolute"?"absolute":"none",C=T.parentElement;for(;C&&C!==document.documentElement;){let N=window.getComputedStyle(C);if(N.display==="none")return!0;if(b==="fixed"){if(I(N)){if(E(C,N))return!0;b=N.position==="fixed"?"fixed":N.position==="absolute"?"absolute":"none"}}else if(b==="absolute"){if(N.position!=="static"||I(N)){if(E(C,N))return!0;b=N.position==="fixed"?"fixed":N.position==="absolute"?"absolute":"none"}}else{if(E(C,N))return!0;N.position==="fixed"?b="fixed":N.position==="absolute"&&(b="absolute")}C=C.parentElement}return!1}let P=new Set(["button","link","menuitem","menuitemcheckbox","menuitemradio","option","radio","checkbox","switch","tab","textbox","combobox","listbox","slider","spinbutton","treeitem","gridcell","searchbox"]);function B(T){let k=T.tagName.toLowerCase();if(k==="button"||k==="a"||k==="input"||k==="select"||k==="textarea"||k==="option"||k==="optgroup"||k==="summary")return!0;let b=T.getAttribute("role")?.trim().toLowerCase()??"";return P.has(b)}function H(T){let k=T.getAttribute("aria-disabled")?.trim().toLowerCase();if(k==="false")return!1;if(k==="true"&&B(T))return!0;let b=T.tagName.toLowerCase();if(b!=="fieldset")try{if(T.matches(":disabled"))return!0}catch{}if(b==="label"){let N=T.control;if(N){try{if(N.matches(":disabled"))return!0}catch{}if(N.getAttribute("aria-disabled")?.trim().toLowerCase()==="true")return!0}}let C=T.parentElement;for(;C&&C!==document.documentElement;){let N=C.getAttribute("aria-disabled")?.trim().toLowerCase();if(N==="false")return!1;if(B(C)){if(N==="true")return!0;try{if(C.matches(":disabled"))return!0}catch{}}C=C.parentElement}return!1}let q=Array.from(document.querySelectorAll("h1,h2,h3,h4,p,a,button,span,label,li,td,th")),K=null;for(let T of q){if(T.closest('[aria-hidden="true"]')||T.closest("svg, canvas, noscript, template"))continue;let k=Array.from(T.childNodes).filter(V=>V.nodeType===Node.TEXT_NODE).map(V=>V.textContent?.trim()??"").join(" ").replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF\u00AD]/g,"").replace(/\s+/g," ").trim();if(k.length<2||!/[\p{L}\p{N}]/u.test(k)||L(T)||H(T))continue;let b=window.getComputedStyle(T),C=v(T);if(b.display==="none"||b.visibility==="hidden"||C<=.01)continue;let N=T.getBoundingClientRect();if(N.width===0||N.height===0)continue;let G=A(T),U=$(b.color),D=x({...U,a:U.a*C},G),F=O(D,G),j=Number.parseFloat(b.fontSize||"16"),M=Number.parseInt(b.fontWeight||"400",10),ee=j>=24||j>=18.66&&M>=700?3:4.5;if(F<ee){let V=T.tagName.toLowerCase(),Be=typeof T.className=="string"&&T.className.trim()?`.${T.className.trim().split(/\s+/)[0]}`:"",He=T.id?`${V}#${T.id}`:`${V}${Be}`;(!K||F<K.ratio)&&(K={ratio:Number(F.toFixed(2)),selector:He,text:k.slice(0,40),threshold:ee})}}return K});if(m&&(d+=1,i.push({id:`PROBE-CONTRAST-${String(d).padStart(3,"0")}`,severity:"P1",probe:"ALPHA_CONTRAST_LOCALE_NEGOTIATION",route:f,contrast_ratio:m.ratio,selector:m.selector,message:`Alpha-composited WCAG contrast ratio ${m.ratio}:1 is below ${m.threshold}:1 on ${m.selector} ("${m.text}").`})),Sr(r,f)){let _=await l.evaluate(()=>{let p=(document.body?.innerText??"").trim(),$=p.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g)??[],x=p.match(/[A-Za-z]/g)??[],v=$.length+x.length;return{cjkCount:$.length,latinCount:x.length,cjkRatio:v>0?$.length/v:0}});_.cjkCount>=20&&_.cjkRatio>.35&&i.push({id:"PROBE-LOCALE-001",severity:"P1",probe:"ALPHA_CONTRAST_LOCALE_NEGOTIATION",route:"/",message:`First-visit Accept-Language: en-US rendered CJK-dominant copy (${Math.round(_.cjkRatio*100)}% CJK, ${_.cjkCount} CJK chars).`})}}}finally{await u.close()}return i}async function xt(e,r,t,n,o,s={}){let i=[],a=Ee.resolve(o,"artifacts");Je.mkdirSync(a,{recursive:!0});let c=await e.newPage(),u=s.viewport??c.viewportSize()??n.viewports.desktop,l=`${u.width}x${u.height}`,d=u.width<=767||u.width<=n.viewports.mobile.width,f=d?n.sticky_header_offset_mobile_px:void 0,w=s.idCounter??{seq:0};try{let g=s.skipI18n?[]:n.locales.filter(y=>!/^en(-|$)/i.test(y));if(g.length>0){await c.goto(le(r,"/?lang=en"),{waitUntil:"domcontentloaded",timeout:15e3});let y=await c.evaluate(()=>(document.body?.innerText??"").replace(/\s+/g," ").trim()),S=new Set(y.toLowerCase().split(/\s+/).filter(m=>m.length>=4));if(y.length>=50&&S.size>=6)for(let m of g){let _=async x=>{let v=await c.goto(le(r,x),{waitUntil:"domcontentloaded",timeout:15e3}),A=v?.status()??200,R=await c.content(),O=ie(A,v?.headers()??{},R);if(O.detected)throw new J(x,O);if(A>=400)return{ok:!1,unchangedRatio:1,sameText:!0};let I=await c.evaluate(()=>(document.body?.innerText??"").replace(/\s+/g," ").trim()),E=I.toLowerCase().split(/\s+/).filter(H=>H.length>=4),L=0;for(let H of E)S.has(H)&&(L+=1);let P=E.length>0?L/E.length:0;return{ok:!0,translated:I!==y&&!(E.length>=6&&P>=.9),unchangedRatio:P}},p=`/?lang=${encodeURIComponent(m)}`,$=await _(p);if(!$.translated){let x=`/${encodeURIComponent(m)}`;(await _(x)).translated||i.push({id:`PROBE-I18N-${m.toUpperCase().replace(/[^A-Z0-9]/g,"")}`,severity:"P1",probe:"I18N_COVERAGE_STICKY_ANCHOR",route:p,message:`Locale "${m}" on ${p} shows low i18n coverage (${Math.round((1-$.unchangedRatio)*100)}% translated vs en baseline).`})}}}for(let y of t){let S=le(r,y),m=await c.goto(S,{waitUntil:"domcontentloaded",timeout:15e3}),_=await c.content(),p=ie(m?.status()??200,m?.headers()??{},_);if(p.detected)throw new J(y,p);let $=await c.evaluate(()=>{let x=Array.from(document.querySelectorAll('a[href^="#"]')),v=[];for(let A of x){let R=A.getBoundingClientRect(),O=window.getComputedStyle(A);if(O.display==="none"||O.visibility==="hidden"||R.width===0||R.height===0)continue;let E=(A.getAttribute("href")??"").slice(1);E.length>0&&document.getElementById(E)&&!v.includes(E)&&v.push(E)}return v.slice(0,5)});for(let x of $){let v=x.replace(/\\/g,"\\\\").replace(/"/g,'\\"'),A=c.locator(`a[href="#${v}"]:visible`).first();try{await A.count()>0?await A.click({timeout:3e3}):await c.evaluate(O=>{document.getElementById(O)?.scrollIntoView({behavior:"instant"})},x)}catch{await c.evaluate(O=>{document.getElementById(O)?.scrollIntoView({behavior:"instant"})},x)}await c.evaluate(()=>new Promise(O=>{let I=performance.now()+600,E=window.scrollY,L=0,P=()=>{let B=window.scrollY;if(Math.abs(B-E)<1?L+=1:(L=0,E=B),L>=2||performance.now()>=I){O();return}requestAnimationFrame(P)};requestAnimationFrame(P)}));let R=await c.evaluate(({id:O,mobileOffset:I})=>{if(I===0)return null;let E=document.getElementById(O);if(!E)return null;let L=window.innerWidth,P=0,B=Array.from(document.querySelectorAll("header, nav, [role='banner'], *"));for(let T of B){let k=window.getComputedStyle(T);if(k.position!=="sticky"&&k.position!=="fixed"||k.display==="none"||k.visibility==="hidden"||Number.parseFloat(k.opacity||"1")<=.01)continue;let b=T.getBoundingClientRect();b.top<=12&&b.height>=20&&b.width>=L*.5&&(P=Math.max(P,b.bottom))}if(P===0)return null;let H=I!==void 0?I:P,q=E.getBoundingClientRect(),K=H-q.top;return{headerBottom:Math.round(H),targetTop:Math.round(q.top),overlapPx:Math.round(K)}},{id:x,mobileOffset:f});if(R&&R.overlapPx>=2){w.seq+=1;let O=Le(x),I=d?`${Le(y)}-${l}-anchor-${O}.png`:`${Le(y)}-anchor-${O}.png`,E=Ee.resolve(a,I);E.startsWith(a+Ee.sep)&&await c.screenshot({path:E,fullPage:!1}),i.push({id:`PROBE-STICKY-${String(w.seq).padStart(3,"0")}`,severity:"P1",probe:"I18N_COVERAGE_STICKY_ANCHOR",route:`${y}#${x}`,viewport:l,overlap_px:R.overlapPx,selector:`#${x}`,screenshot_path:`artifacts/${I}`,message:`Sticky header (bottom=${R.headerBottom}px) overlaps #${x} heading (top=${R.targetTop}px) by ${R.overlapPx}px.`})}}}}finally{await c.close()}return i}async function fn(e,r,t,n,o,s,i={seq:0}){if(t.routes.authenticated.length===0)return[];let a;if(t.auth_seed){let d=s[t.auth_seed.secret_arn_or_env];if(d)try{a=St(d)}catch(f){return[{id:"CONFIG-AUTH-001",code:"CONFIG_AUTH_SESSION_EXPIRED",severity:"P1",probe:"AUTH_SESSION_ISOLATION",route:t.routes.authenticated[0]??"/app",skipped_routes:t.routes.authenticated.slice(1),message:`Failed to parse ${t.auth_seed.secret_arn_or_env} storageState JSON: ${f instanceof Error?f.message:String(f)}`}]}}let c=new URL(r).origin,u=Ie(r,s),l=await e.newContext({viewport:t.viewports.mobile,reducedMotion:"reduce",...u?{ignoreHTTPSErrors:!0}:{},...a?{storageState:a}:{}});await be(l,c,n),await we(l,u);try{let d=await l.newPage(),f=[];for(let w=0;w<t.routes.authenticated.length;w++){let g=t.routes.authenticated[w],y=le(r,g),S,m=O=>{let I=O.status();if(I>=300&&I<400){let E=O.headers().location;if(E)try{let L=new URL(E,y);bt.test(L.pathname)&&(S=`${I} -> ${L.pathname}`)}catch{}}};d.on("response",m);let _=await d.goto(y,{waitUntil:"domcontentloaded",timeout:15e3});await d.waitForLoadState("networkidle",{timeout:1200}).catch(()=>{}),await Qe(150),d.off("response",m);let p=_?.status()??200,$=await d.content(),x=ie(p,_?.headers()??{},$);if(x.detected)throw new J(g,x);let v=new URL(d.url()).pathname,R=!bt.test(g)&&bt.test(v);if(p===401||p===403||S||R){let O=t.routes.authenticated.slice(w+1),I=p===401||p===403?`HTTP ${p}`:S?`HTTP redirect ${S}`:`navigated to ${v}`;return[{id:"CONFIG-AUTH-001",code:"CONFIG_AUTH_SESSION_EXPIRED",severity:"P1",probe:"AUTH_SESSION_ISOLATION",route:g,status_code:p,skipped_routes:O,message:`Read-only auth session expired on ${g} (${I}); isolated to 1 finding and skipped ${O.length} remaining authenticated route(s).`}]}f.push(g)}return await d.close(),await tt(l,r,f,t.viewports.mobile,o,i)}finally{await l.close()}}async function pn(e,r,t,n,o){if(t.routes.admin_guarded.length===0)return[];let s=[],i=new URL(r).origin,a;if(t.auth_seed){let d=o[t.auth_seed.secret_arn_or_env];if(d)try{a=St(d)}catch{a=void 0}}let c=[{label:"anonymous"},...a?[{label:"readonly_user",state:a}]:[]],u=0,l=Ie(r,o);for(let d of c){let f=await e.newContext({viewport:t.viewports.desktop,reducedMotion:"reduce",...l?{ignoreHTTPSErrors:!0}:{},...d.state?{storageState:d.state}:{}});await be(f,i,n),await we(f,l);try{let w=await f.newPage();for(let g of t.routes.admin_guarded){let y=le(r,g),S=!1,m=O=>{let I=O.status();if(I>=300&&I<400){let E=O.headers().location;if(E)try{let L=new URL(E,y).pathname;Qt.test(L)&&(S=!0)}catch{}}};w.on("response",m);let _=await w.goto(y,{waitUntil:"domcontentloaded",timeout:15e3});await w.waitForLoadState("networkidle",{timeout:1e3}).catch(()=>{}),w.off("response",m);let p=_?.status()??200,$=await w.content(),x=ie(p,_?.headers()??{},$);if(x.detected)throw new J(g,x);let v=new URL(w.url()).pathname,A=Qt.test(v);p===200&&!S&&!A&&!(p===401||p===403||p===404)&&(u+=1,s.push({id:`PROBE-ADMIN-${String(u).padStart(3,"0")}`,code:"ADMIN_ROUTE_EXPOSED",severity:"P0",probe:"ADMIN_ROUTE_GUARD",route:g,status_code:p,message:`Admin-guarded route ${g} returned HTTP 200 to ${d.label} session without redirecting or enforcing 401/403 access control.`}))}await w.close()}finally{await f.close()}}return s}import Q from"node:fs";import X from"node:path";var Ar=new Set(["node_modules",".git",".next",".nuxt",".svelte-kit",".vercel",".work",".venv","__pycache__","build","coverage","cdk.out"]),$r=new Set(["docs","public"]);function Cr(e,r){return!!(Ar.has(e)||/^dist/i.test(e)||r&&(e.startsWith(".")||$r.has(e.toLowerCase())))}function De(e,r=6,t=0,n=!1){if(!Q.existsSync(e)||t>r)return[];let o=Q.readdirSync(e,{withFileTypes:!0}),s=[];for(let i of o){if(i.isDirectory()&&Cr(i.name,n))continue;let a=X.join(e,i.name);i.isDirectory()?s.push(...De(a,r,t+1,n)):i.isFile()&&s.push(a)}return s}function Fe(e){let r=("/"+e.replace(/^\/+/,"")).replace(/\/+/g,"/");return r.length>1?r.replace(/\/+$/,""):"/"}function Or(e){let r=De(e),t=new Set;for(let n of r){if(!/\/page\.(tsx|ts|jsx|js|mdx)$/.test(n))continue;let s=X.relative(e,X.dirname(n)).split(X.sep).filter(i=>i.length>0&&!(i.startsWith("(")&&i.endsWith(")")));s.some(i=>i.startsWith("_")||i.includes("["))||t.add(Fe(s.join("/")))}return Array.from(t).sort()}function Nr(e){let r=De(e),t=new Set;for(let n of r){if(!/\.(tsx|ts|jsx|js|mdx)$/.test(n))continue;let o=X.relative(e,n).replace(/\\/g,"/");if(o.startsWith("api/"))continue;let i=o.replace(/\.(tsx|ts|jsx|js|mdx)$/,"").split("/");i.some(a=>a.startsWith("_")||a.includes("[")||a==="404"||a==="500")||(i[i.length-1]==="index"&&i.pop(),t.add(Fe(i.join("/"))))}return Array.from(t).sort()}function Lr(e){let r=X.join(e,"src"),t=De(r,4).filter(i=>/\.(tsx|ts|jsx|js)$/.test(i)),n=new Set(["/"]),o=/<Route\b[^>]*\bpath\s*=\s*["']([^"']+)["']/g,s=/\bpath\s*:\s*["'](\/[^"']*)["']/g;for(let i of t){let a=Q.readFileSync(i,"utf8");for(let c of[o,s]){c.lastIndex=0;let u;for(;(u=c.exec(a))!==null;){let l=u[1];!l||l.includes(":")||l.includes("*")||l.startsWith("/")&&n.add(Fe(l))}}}return Array.from(n).sort()}function Et(e){let r=De(e,4,0,!0).filter(n=>/\.html?$/i.test(n)),t=new Set;for(let n of r){let o=X.relative(e,n).replace(/\\/g,"/");if(o.toLowerCase()==="index.html"){t.add("/");continue}/\/index\.html?$/i.test(o)?t.add(Fe(o.replace(/\/index\.html?$/i,""))):t.add(Fe(o.replace(/\.html?$/i,"")))}return Array.from(t).sort()}function Tt(e){let r=[X.join(e,"app"),X.join(e,"src","app")];for(let o of r)if(Q.existsSync(o)&&Q.statSync(o).isDirectory()){let s=Or(o);if(s.length>0)return{framework:"nextjs-app",routes:s}}let t=[X.join(e,"pages"),X.join(e,"src","pages")];for(let o of t)if(Q.existsSync(o)&&Q.statSync(o).isDirectory()){let s=Nr(o);if(s.length>0)return{framework:"nextjs-pages",routes:s}}return Q.existsSync(X.join(e,"vite.config.ts"))||Q.existsSync(X.join(e,"vite.config.js"))||Q.existsSync(X.join(e,"vite.config.mjs"))||Q.existsSync(X.join(e,"src","App.tsx"))||Q.existsSync(X.join(e,"src","App.jsx"))?{framework:"react-vite",routes:Lr(e)}:null}function hn(e,r={}){if(!Q.existsSync(e))return{framework:"unknown",routes:[]};let t=X.resolve(e);if(r.appRoot){let i=X.resolve(t,r.appRoot);if((i===t||i.startsWith(t+X.sep))&&Q.existsSync(i)&&Q.statSync(i).isDirectory()){let a=Tt(i);if(a)return a;let c=Et(i);return c.length>0?{framework:"static-html",routes:c}:{framework:"unknown",routes:[]}}return{framework:"unknown",routes:[]}}let n=Tt(t);if(n)return n;let o=X.join(t,"frontend");if(Q.existsSync(o)&&Q.statSync(o).isDirectory()){let i=Tt(o);if(i)return i;let a=Et(o);if(a.length>0)return{framework:"static-html",routes:a}}let s=Et(t);return s.length>0?{framework:"static-html",routes:s}:{framework:"unknown",routes:[]}}function Ir(e){switch(e){case 0:return{conclusion:"success",label:"PASS"};case 2:return{conclusion:"failure",label:"BLOCKED_REGRESSION_FOUND"};case 3:return{conclusion:"action_required",label:"CONFIG_VALIDATION_ERROR"};case 4:return{conclusion:"neutral",label:"TARGET_UNREACHABLE"};case 5:return{conclusion:"neutral",label:"DEGRADED_SKIPPED_ANTIBOT"}}}function Pr(e,r){se.mkdirSync(e,{recursive:!0});let t=ce.join(e,"guard-report.json");return se.writeFileSync(t,`${JSON.stringify(r,null,2)}
`,"utf8"),r}function Fr(e){let r=new Set,t=e.replace(/\r\n/g,`
`).split(`
`);for(let n of t){let o=n.match(/^\+\+\+\s+(?:b\/)?(.+)$/);if(o&&o[1]){let s=o[1].trim();s!=="/dev/null"&&!s.includes("..")&&r.add(s.replace(/^b\//,""))}}return Array.from(r)}function Dr(e){let r=new Map,t=e.replace(/\r\n/g,`
`).split(`
`),n,o=0,s=!1,i=(a,c)=>{let u=Math.max(1,c),l=r.get(a);l||(l=[],r.set(a,l));let d=l[l.length-1];d&&u<=d.end+1&&u>=d.start?d.end=Math.max(d.end,u):l.push({start:u,end:u})};for(let a of t){if(a.startsWith("diff --git ")){n=void 0,s=!1;continue}let c=a.match(/^\+\+\+\s+(?:b\/)?(.+)$/);if(c&&c[1]){let l=c[1].trim();l!=="/dev/null"&&!l.includes("..")?(n=l.replace(/^b\//,""),r.has(n)||r.set(n,[])):n=void 0,s=!1;continue}let u=a.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/);if(u&&n){o=Number.parseInt(u[1]??"1",10),s=!0;continue}!s||!n||(a.startsWith("+")&&!a.startsWith("+++")?(i(n,o),o+=1):a.startsWith("-")&&!a.startsWith("---")?i(n,o):a.startsWith(" ")?o+=1:a.startsWith("\\")||(s=!1))}return r}var Br=new Set(["node_modules",".git",".next",".nuxt",".svelte-kit",".vercel",".work",".venv","__pycache__","build","coverage","cdk.out"]);function Hr(e,r=120){let t=[],n=(o,s)=>{if(!(s>5||t.length>=r||!se.existsSync(o)))for(let i of se.readdirSync(o,{withFileTypes:!0})){if(i.isDirectory()&&(Br.has(i.name)||/^dist/i.test(i.name)))continue;let a=ce.join(o,i.name);i.isDirectory()?n(a,s+1):i.isFile()&&/\.(tsx|ts|jsx|js|py|css|html)$/i.test(i.name)&&t.push(a)}};return n(e,0),t}function mn(e,r){let t=ce.resolve(e);if(r&&r.length>0){let n=[];for(let o of r){let s=ce.resolve(t,o);s.startsWith(t+ce.sep)&&se.existsSync(s)&&se.statSync(s).isFile()&&n.push(s)}return n}return Hr(e)}function Ur(e,r,t,n){let o=[],s=mn(e,r);for(let i of s)try{let a=se.readFileSync(i,"utf8"),c=ce.relative(e,i).replace(/\\/g,"/"),u=t?.get(c),l=n?.get(c),d=Wt(c,a,{...u!==void 0?{changedLineRanges:u}:{},...l!==void 0?{diffHunkLines:l}:{}});for(let f of d)(f.kind==="WEBHOOK_PROCESSED_EVENTS_NO_ROLLBACK"||f.kind==="STREAMING_IS_STOPPING_NO_FINALLY_UNLOCK"||f.kind==="RENDER_ERROR_BOUNDARY_GAP")&&o.push({id:f.id,code:f.kind,severity:f.severity,probe:"DIFF_AST_AUDIT",route:c,message:f.message,...f.patch_suggestion?{patch_suggestion:f.patch_suggestion}:{}})}catch{}return o}function Mr(e,r,t,n){if(!t||!se.existsSync(t))return;let o=mn(t,n),s=ce.resolve(t),i=s;if(r.app_root){let l=ce.resolve(s,r.app_root);(l===s||l.startsWith(s+ce.sep))&&se.existsSync(l)&&se.statSync(l).isDirectory()&&(i=l)}let a=[],c=new Map;for(let l of e)if(l.probe==="I18N_COVERAGE_STICKY_ANCHOR"&&l.selector?.startsWith("#")){let d=`${l.route}::${l.selector}`,f=c.get(d)??[];f.push(l),c.set(d,f)}let u=new Set;for(let l of e)if(!l.patch_suggestion)try{if(l.probe==="SCROLL_SETTLED_BBOX")for(let d of o){let f=se.readFileSync(d,"utf8"),w=ce.relative(t,d).replace(/\\/g,"/"),g=ht(w,f,l.selector);if(g[0]?.patch_suggestion?.git_apply_verified){l.patch_suggestion=g[0].patch_suggestion;break}}else if(l.probe==="I18N_COVERAGE_STICKY_ANCHOR"&&l.selector?.startsWith("#")){let d=`${l.route}::${l.selector}`;if(u.has(d))continue;let f=l.selector.slice(1),g=(c.get(d)??[l]).map(S=>{let m=S.viewport?.match(/^(\d+)x\d+$/),_=m?Number.parseInt(m[1]??"0",10):void 0;return _!==void 0&&(_<=767||_<=r.viewports.mobile.width)?r.sticky_header_offset_mobile_px??r.sticky_header_offset_px:r.sticky_header_offset_px}),y=Math.max(...g);for(let S of o){let m=se.readFileSync(S,"utf8"),_=ce.relative(t,S).replace(/\\/g,"/"),p=_t(_,m,y,f,{repoDir:i});if(p[0]?.patch_suggestion?.git_apply_verified){l.patch_suggestion=p[0].patch_suggestion,u.add(d);break}}}else if(l.probe==="CORS_AND_SPA_META_GUARD"&&l.id==="PROBE-CORS-001"&&r.cors_probe){let d;for(let f of o){let w=se.readFileSync(f,"utf8"),g=ce.relative(t,f).replace(/\\/g,"/"),y=mt(g,w,r.cors_probe.origin);if(y[0]?.patch_suggestion?.git_apply_verified){l.patch_suggestion=y[0].patch_suggestion,d=void 0;break}!d&&y[0]?.kind==="UNSUPPORTED_DYNAMIC_CORS"&&(d={rel:g,id:y[0].id,message:y[0].message})}!l.patch_suggestion&&d&&a.push({id:d.id,code:"UNSUPPORTED_DYNAMIC_CORS",severity:"INFO",probe:"CORS_AND_SPA_META_GUARD",route:d.rel,message:d.message})}}catch{}a.length>0&&e.push(...a)}async function gn(e){let r=_n.now(),t=e.env??process.env,n=(R,O,I)=>{let{conclusion:E,label:L}=Ir(R),P={schema_version:"1.0",exit_code:R,conclusion:E,status_code_label:L,duration_ms:Math.round(_n.now()-r),token_cost_usd:0,egress_bytes_external:I?.egressBytes??0,...I?.targetUrl?{target_url:I.targetUrl}:{},...I?.discoveredRoutes?{discovered_routes:I.discoveredRoutes}:{},findings:O};return Pr(e.outDir,P)},o=Ye(e.configPath);if(!o.ok)return n(3,[{id:"CONFIG-VALID-001",code:"CONFIG_VALIDATION_ERROR",severity:"P0",probe:"CONFIG_VALIDATION",route:e.configPath,message:o.errors.join(" | ")}]);let s=o.config,i=e.targetUrl??(s.base_url_env?t[s.base_url_env]:void 0);if(!i||!/^https?:\/\//i.test(i))return n(3,[{id:"CONFIG-VALID-002",code:"CONFIG_VALIDATION_ERROR",severity:"P0",probe:"CONFIG_VALIDATION",route:e.configPath,message:"Target URL must be provided via --target-url or config base_url_env."}]);let a,c,u;if(e.diffFile){if(!se.existsSync(e.diffFile))return n(3,[{id:"CONFIG-VALID-003",code:"CONFIG_VALIDATION_ERROR",severity:"P0",probe:"CONFIG_VALIDATION",route:e.diffFile,message:`Diff file not found: ${e.diffFile}`}]);let R=se.readFileSync(e.diffFile,"utf8");a=Fr(R),c=Dr(R),u=Ht(R)}let l=new URL(i).origin,d=nn(l),f={};if(s.preview_bypass_header){let R=t[s.preview_bypass_header.secret_arn_or_env];R&&(f[s.preview_bypass_header.name]=R)}let w=s.auto_discover_routes===!0?!0:s.auto_discover_routes===!1?!1:!s.routes_public_explicit,g=[];e.repoDir&&w&&(g=hn(e.repoDir,{...s.app_root?{appRoot:s.app_root}:{}}).routes);let y=rn(i,w?[...s.routes.public,...g]:[...s.routes.public]),S=t.ICESTONE_RETRY_BACKOFF_MS?Number.parseInt(t.ICESTONE_RETRY_BACKOFF_MS,10):void 0,m=e.retryBackoffMs??(S!==void 0&&!Number.isNaN(S)?S:150),_=await on(i,f,m,t);if(_.antibot?.detected)return n(5,[{id:"ANTIBOT-001",code:"DEGRADED_SKIPPED_ANTIBOT",severity:"INFO",probe:"ANTIBOT_GUARD",route:"/",status_code:_.lastStatus,message:`Anti-bot challenge detected (${_.antibot.indicator??_.antibot.provider}); immediately aborted with 0 bypass attempts.`}],{targetUrl:i,discoveredRoutes:g,egressBytes:d.totalExternalBytes()});if(!_.reachable)return n(4,[{id:"TARGET-UNREACHABLE-001",code:"TARGET_UNREACHABLE",severity:"P0",probe:"TARGET_REACHABILITY",route:"/",status_code:_.lastStatus,message:`Target unreachable after ${_.attempts} attempt(s) with backoff (${_.lastError??"connection error"}).`}],{targetUrl:i,discoveredRoutes:g,egressBytes:d.totalExternalBytes()});let p=[],$={seq:0},x={seq:0},v=await Zt({config:s,env:t});try{let R=e.strictEdgeOnLocalhost??t.ICESTONE_STRICT_EDGE_ON_LOCALHOST==="1";p.push(...await ln(i,f,d,t,{strictEdgeOnLocalhost:R})),p.push(...await cn(i,s,f,d,t));let O=Ae(i,t)&&new URL(i).protocol==="https:",I=await v.newContext({viewport:s.viewports.desktop,reducedMotion:"reduce",...O?{ignoreHTTPSErrors:!0}:{}});await be(I,l,f),await we(I,O);try{p.push(...await tt(I,i,y,s.viewports.desktop,e.outDir,$)),p.push(...await xt(I,i,y,s,e.outDir,{viewport:s.viewports.desktop,idCounter:x}))}finally{await I.close()}let E=await v.newContext({viewport:s.viewports.mobile,reducedMotion:"reduce",...O?{ignoreHTTPSErrors:!0}:{}});await be(E,l,f),await we(E,O);try{p.push(...await tt(E,i,y,s.viewports.mobile,e.outDir,$)),p.push(...await xt(E,i,y,s,e.outDir,{skipI18n:!0,viewport:s.viewports.mobile,idCounter:x}))}finally{await E.close()}p.push(...await un(v,i,y,s,f,t));let L=await fn(v,i,s,f,e.outDir,t,$);p.push(...L);let P=L.some(B=>B.code==="CONFIG_AUTH_SESSION_EXPIRED");p.push(...await dn(v,i,s,f,d,t,{authSessionExpired:P})),p.push(...await pn(v,i,s,f,t))}catch(R){if(R instanceof J)return n(5,[{id:"ANTIBOT-001",code:"DEGRADED_SKIPPED_ANTIBOT",severity:"INFO",probe:"ANTIBOT_GUARD",route:R.route,message:`${R.message}; immediately aborted with 0 bypass attempts.`}],{targetUrl:i,discoveredRoutes:g,egressBytes:d.totalExternalBytes()});throw R}finally{await v.close()}e.repoDir&&a&&a.length>0&&p.push(...Ur(e.repoDir,a,c,u)),Mr(p,s,e.repoDir,a);let A=p.some(R=>R.severity==="P0"||R.severity==="P1");return n(A?2:0,p,{targetUrl:i,discoveredRoutes:g,egressBytes:d.totalExternalBytes()})}var Gr=`icestone-guard - Deterministic $0-inference PR QA & security verification CLI

Usage:
  icestone-guard run --config <yaml> --target-url <URL> [--diff-file <patch>] [--repo-dir <dir>] --out-dir <dir> [--strict-edge-on-localhost] [--format json|github-pr-markdown]
  icestone-guard post-pr-review --report <guard-report.json> [--format github-pr-markdown|github-review-json] [--out <file>] [--commit-sha <sha>] [--pr-title <title>] [--event COMMENT|REQUEST_CHANGES|APPROVE] [--post --repo <owner/repo> --pr <number>]
  icestone-guard validate-config --config <yaml>
  icestone-guard classify-intent --comment <text> [--diff-lines <N>] [--diff-file <patch>]
  icestone-guard --help | -h

Subcommands:
  run                Execute deterministic browser, edge, OAuth, CORS, and AST probes.
  post-pr-review     Format a guard-report.json into GitHub PR Markdown / inline <=30-line suggestion review comments (and optionally post via GitHub API when --post is set).
  validate-config    Validate icestone-guard.yaml schema and <= ${Re}-line cap.
  classify-intent    Run the anti-outsourcing PR intent classifier (TC-07).

Options (run):
  --config <yaml>              Path to icestone-guard.yaml (required)
  --target-url <URL>           Target deployment URL (or set via config base_url_env)
  --diff-file <patch>          Unified diff file to scope incremental AST audits
  --repo-dir <dir>             Repository directory for route discovery and verified patches
  --out-dir <dir>              Output directory for guard-report.json and screenshots (required)
  --format <fmt>               Output format: json (default) or github-pr-markdown
  --strict-edge-on-localhost   Enforce HTTPS-only HSTS/TLS edge checks as P1 on plain http://localhost

Options (post-pr-review):
  --report <file>              Path to guard-report.json (required)
  --format <fmt>               github-pr-markdown (default) or github-review-json
  --out <file>                 Write formatted output to file in addition to stdout
  --commit-sha <sha>           Optional PR head commit SHA for GitHub review API
  --pr-title <title>           Optional PR title for Markdown header
  --event <EVENT>              GitHub review event: COMMENT | REQUEST_CHANGES | APPROVE
  --post                       Post review to GitHub API (requires --repo, --pr, and GITHUB_TOKEN env)
  --repo <owner/repo>          GitHub repository slug (required with --post)
  --pr <number>                Pull request number (required with --post)

Exit Codes:
  0  PASS / Valid config / Allowed surgical intent / Review formatted or posted / --help
  2  BLOCKED_REGRESSION_FOUND / Rejected non-surgical intent
  3  CONFIG_VALIDATION_ERROR / Invalid CLI arguments
  4  TARGET_UNREACHABLE / GitHub API post failure
  5  DEGRADED_SKIPPED_ANTIBOT
`;function jr(e){let r=e.slice(2),t={positionals:[]};if(r.length===0)return t;let n=0,o=r[0];if(o==="--help"||o==="-h"||o==="help")return t.help=!0,t;o&&!o.startsWith("-")&&(t.command=o,n=1);for(let s=n;s<r.length;s++){let i=r[s];if(!i)continue;if(i==="--help"||i==="-h")return t.help=!0,t;if(i==="--strict-edge-on-localhost"){t.strictEdgeOnLocalhost=!0;continue}if(i==="--post"){t.post=!0;continue}let a=r[s+1];switch(i){case"--config":case"--target-url":case"--diff-file":case"--repo-dir":case"--out-dir":case"--comment":case"--text":case"--comment-file":case"--diff-lines":case"--report":case"--format":case"--out":case"--repo":case"--pr":case"--commit-sha":case"--pr-title":case"--event":{if(a===void 0||a.startsWith("--"))return t.missingValueFor=i,t;if(i==="--config"&&(t.config=a),i==="--target-url"&&(t.targetUrl=a),i==="--diff-file"&&(t.diffFile=a),i==="--repo-dir"&&(t.repoDir=a),i==="--out-dir"&&(t.outDir=a),(i==="--comment"||i==="--text")&&(t.comment=a),i==="--comment-file"&&(t.commentFile=a),i==="--report"&&(t.report=a),i==="--out"&&(t.out=a),i==="--repo"&&(t.repo=a),i==="--commit-sha"&&(t.commitSha=a),i==="--pr-title"&&(t.prTitle=a),i==="--format"){if(a!=="json"&&a!=="github-pr-markdown"&&a!=="github-review-json")return t.invalidValueFor=i,t;t.format=a}if(i==="--event"){if(a!=="COMMENT"&&a!=="REQUEST_CHANGES"&&a!=="APPROVE")return t.invalidValueFor=i,t;t.event=a}if(i==="--pr"){let c=Number.parseInt(a,10);if(!/^\d+$/.test(a)||Number.isNaN(c)||c<=0)return t.invalidValueFor=i,t;t.pr=c}if(i==="--diff-lines"){let c=Number.parseInt(a,10);if(!/^\d+$/.test(a)||Number.isNaN(c))return t.invalidValueFor=i,t;t.diffLines=c}s+=1;break}default:if(i.startsWith("-"))return t.unknownFlag=i,t;t.positionals.push(i);break}}return t}function Wr(e){let r=0;for(let t of e.replace(/\r\n/g,`
`).split(`
`))(t.startsWith("+")&&!t.startsWith("+++")||t.startsWith("-")&&!t.startsWith("---"))&&(r+=1);return r}async function qr(){let e=jr(process.argv);if(e.help&&(console.log(Gr),process.exit(0)),e.unknownFlag&&(console.error(`Unknown CLI flag: ${e.unknownFlag}`),process.exit(3)),e.missingValueFor&&(console.error(`Missing value for CLI flag: ${e.missingValueFor}`),process.exit(3)),e.invalidValueFor&&(console.error(`Invalid value for CLI flag: ${e.invalidValueFor}`),process.exit(3)),e.command==="validate-config"){let t=e.config??e.positionals[0];t||(console.error("Usage: icestone-guard validate-config --config <yaml>"),process.exit(3));let n=Ye(t);n.ok&&(console.log(JSON.stringify({valid:!0,non_empty_lines:n.nonEmptyLineCount,max_lines:Re,project:n.config.project,routes:n.config.routes})),process.exit(0)),console.log(JSON.stringify({valid:!1,non_empty_lines:n.nonEmptyLineCount,max_lines:Re,errors:n.errors})),process.exit(3)}if(e.command==="classify-intent"){let t=e.comment??e.positionals.join(" ").trim();!t&&e.commentFile&&(fe.existsSync(e.commentFile)||(console.error(`Comment file not found: ${e.commentFile}`),process.exit(3)),t=fe.readFileSync(e.commentFile,"utf8").trim()),t||(console.error("Usage: icestone-guard classify-intent --comment <text> [--diff-lines <N>] [--diff-file <patch>]"),process.exit(3));let n=e.diffLines;n===void 0&&e.diffFile&&(fe.existsSync(e.diffFile)||(console.error(`Diff file not found: ${e.diffFile}`),process.exit(3)),n=Wr(fe.readFileSync(e.diffFile,"utf8")));let o=Ot(t,n!==void 0?{diffLineCount:n}:{});console.log(JSON.stringify(o)),process.exit(o.allowed?0:2)}if(e.command==="post-pr-review"){let t=e.report??e.positionals[0];t||(console.error("Usage: icestone-guard post-pr-review --report <guard-report.json> [--format github-pr-markdown|github-review-json] [--out <file>] [--post --repo <owner/repo> --pr <number>]"),process.exit(3)),fe.existsSync(t)||(console.error(`Report file not found: ${t}`),process.exit(3));let n;try{n=JSON.parse(fe.readFileSync(t,"utf8"))}catch(a){console.error(`Failed to parse report JSON: ${a instanceof Error?a.message:String(a)}`),process.exit(3)}(!n||!Array.isArray(n.findings))&&(console.error("Invalid guard-report.json: missing findings array."),process.exit(3));let o=yt(n,{...e.commitSha?{commitSha:e.commitSha}:{},...e.prTitle?{prTitle:e.prTitle}:{},...e.event?{event:e.event}:{}}),s=e.format??"github-pr-markdown",i=s==="github-review-json"||s==="json"?`${JSON.stringify(o,null,2)}
`:o.body;if(e.out){let a=nt.resolve(e.out);fe.mkdirSync(nt.dirname(a),{recursive:!0}),fe.writeFileSync(a,i,"utf8")}if(e.post){let a=(process.env.GITHUB_TOKEN??"").trim();(!e.repo||!e.pr||!a)&&(console.error("--post requires --repo <owner/repo>, --pr <number>, and GITHUB_TOKEN environment variable."),process.exit(3));let c=await Vt({repo:e.repo,prNumber:e.pr,token:a,payload:o,...e.commitSha?{commitSha:e.commitSha}:{},...process.env.GITHUB_API_URL?{apiBaseUrl:process.env.GITHUB_API_URL}:{}});c.ok||(console.error(JSON.stringify(c)),process.exit(4)),console.log(JSON.stringify(c)),process.exit(0)}process.stdout.write(i),process.exit(0)}(e.command!=="run"||!e.config||!e.outDir)&&(console.error("Usage: icestone-guard run --config <yaml> --target-url <URL> [--diff-file <patch>] [--repo-dir <dir>] --out-dir <dir> [--strict-edge-on-localhost] [--format json|github-pr-markdown]"),process.exit(3));let r=await gn({configPath:e.config,targetUrl:e.targetUrl,diffFile:e.diffFile,repoDir:e.repoDir,outDir:e.outDir,...e.strictEdgeOnLocalhost?{strictEdgeOnLocalhost:!0}:{}});if(e.format==="github-pr-markdown"||e.format==="github-review-json"){let t=yt(r,{...e.commitSha?{commitSha:e.commitSha}:{},...e.prTitle?{prTitle:e.prTitle}:{},...e.event?{event:e.event}:{}});fe.writeFileSync(nt.join(e.outDir,"pr-review.md"),t.body,"utf8"),fe.writeFileSync(nt.join(e.outDir,"pr-review.json"),`${JSON.stringify(t,null,2)}
`,"utf8"),e.format==="github-review-json"?process.stdout.write(`${JSON.stringify(t,null,2)}
`):process.stdout.write(t.body)}else console.log(JSON.stringify({exit_code:r.exit_code,conclusion:r.conclusion,status_code_label:r.status_code_label,findings_count:r.findings.length,duration_ms:r.duration_ms,token_cost_usd:r.token_cost_usd,egress_bytes_external:r.egress_bytes_external}));process.exit(r.exit_code)}qr().catch(e=>{console.error(e instanceof Error?e.stack??e.message:String(e)),process.exit(4)});
