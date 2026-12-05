(function (root) {
'use strict';

/* ---------- practice database ---------- */
const DDL = `
CREATE TABLE departments (id INT PRIMARY KEY, name VARCHAR(50) NOT NULL, location VARCHAR(50));
CREATE TABLE employees (id INT PRIMARY KEY, name VARCHAR(50) NOT NULL, dept_id INT REFERENCES departments(id), manager_id INT REFERENCES employees(id), job_title VARCHAR(50), salary REAL, hire_date DATE, email VARCHAR(100));
CREATE TABLE customers (id INT PRIMARY KEY, name VARCHAR(50) NOT NULL, city VARCHAR(50), country VARCHAR(50), signup_date DATE);
CREATE TABLE products (product_id INT PRIMARY KEY, name VARCHAR(50) NOT NULL, category VARCHAR(30), price REAL, stock INT);
CREATE TABLE orders (id INT PRIMARY KEY, customer_id INT REFERENCES customers(id), order_date DATE, status VARCHAR(20));
CREATE TABLE order_items (id INT PRIMARY KEY, order_id INT REFERENCES orders(id), product_id INT REFERENCES products(product_id), quantity INT, unit_price REAL);
`;
const ORDER = ['departments', 'employees', 'customers', 'products', 'orders', 'order_items'];
const N = null;
const DATA = {
  departments: [
    [1, 'Engineering', 'London'], [2, 'Sales', 'Manchester'], [3, 'Marketing', 'London'],
    [4, 'Finance', 'Birmingham'], [5, 'Research', 'Leeds']],
  employees: [
    [1, 'Grace Hall', 4, N, 'CEO', 12000, '2015-01-10', 'grace@corp.com'],
    [2, 'Alice Morgan', 1, 1, 'Engineering Manager', 9500, '2018-03-12', 'alice@corp.com'],
    [3, 'Ben Carter', 1, 2, 'Senior Developer', 7200, '2019-07-01', 'ben@corp.com'],
    [4, 'Chloe Diaz', 1, 2, 'Developer', 5600, '2021-02-15', 'chloe@corp.com'],
    [5, 'Dan Evans', 1, 3, 'Junior Developer', 4100, '2023-09-04', N],
    [6, 'Emma Fox', 2, 1, 'Sales Manager', 8000, '2017-11-20', 'emma@corp.com'],
    [7, 'Finn Grant', 2, 6, 'Sales Rep', 4500, '2020-05-18', 'finn@corp.com'],
    [8, 'Hana Ito', 2, 6, 'Sales Rep', 4500, '2022-01-10', N],
    [9, 'Ivan Jones', 3, 1, 'Marketing Manager', 7000, '2019-04-22', 'ivan@corp.com'],
    [10, 'Julia King', 3, 9, 'Designer', 5200, '2021-08-30', 'julia@corp.com'],
    [11, 'Karl Lee', 4, 1, 'Accountant', 6100, '2020-10-05', 'karl@corp.com'],
    [12, 'Lena Moss', N, 1, 'Consultant', 6800, '2024-03-01', 'lena@corp.com']],
  customers: [
    [1, 'Olivia Brown', 'London', 'UK', '2023-01-15'], [2, 'Liam Smith', 'Manchester', 'UK', '2023-03-02'],
    [3, 'Sofia Rossi', 'Rome', 'Italy', '2023-05-20'], [4, 'Noah Weber', 'Berlin', 'Germany', '2023-07-11'],
    [5, 'Aiko Tanaka', 'Tokyo', 'Japan', '2024-01-05'], [6, 'Lucas Martin', 'Paris', 'France', '2024-02-18'],
    [7, 'Mia Jensen', 'London', 'UK', '2024-06-30'], [8, 'Ravi Patel', 'Mumbai', 'India', '2024-09-12']],
  products: [
    [1, 'Laptop Pro', 'Electronics', 1200, 15], [2, 'Wireless Mouse', 'Electronics', 25, 200],
    [3, 'Mechanical Keyboard', 'Electronics', 80, 60], [4, 'USB-C Cable', 'Accessories', 9.5, 500],
    [5, 'Laptop Stand', 'Accessories', 45, 0], [6, 'Desk Lamp', 'Home', 35, 40],
    [7, 'Office Chair', 'Furniture', 180, 12], [8, 'Standing Desk', 'Furniture', 420, 5],
    [9, 'Notebook', 'Stationery', 4, 1000], [10, 'Webcam HD', 'Electronics', 60, 0]],
  orders: [
    [1, 1, '2024-01-10', 'delivered'], [2, 2, '2024-01-22', 'delivered'], [3, 1, '2024-02-05', 'delivered'],
    [4, 3, '2024-02-14', 'cancelled'], [5, 4, '2024-03-03', 'delivered'], [6, 5, '2024-03-19', 'shipped'],
    [7, 2, '2024-04-08', 'delivered'], [8, 6, '2024-04-25', 'pending'], [9, 1, '2024-05-12', 'shipped'],
    [10, 7, '2024-07-04', 'delivered'], [11, 3, '2024-08-16', 'delivered'], [12, 5, '2024-09-01', 'pending']],
  order_items: [
    [1, 1, 1, 1, 1200], [2, 1, 2, 2, 25], [3, 2, 3, 1, 80], [4, 2, 4, 3, 9.5], [5, 3, 7, 1, 180],
    [6, 4, 8, 1, 420], [7, 5, 1, 1, 1200], [8, 5, 5, 1, 45], [9, 6, 6, 2, 35], [10, 6, 9, 10, 4],
    [11, 7, 2, 1, 25], [12, 7, 9, 5, 4], [13, 8, 8, 1, 420], [14, 8, 7, 2, 180], [15, 9, 3, 1, 80],
    [16, 10, 4, 4, 9.5], [17, 10, 6, 1, 35], [18, 11, 1, 1, 1200], [19, 11, 2, 1, 25], [20, 12, 3, 2, 80]]
};
const SCHEMA_DOC = {
  departments: { about: 'Company departments. Research has no employees yet.',
    cols: [['id', 'INT', 'PK'], ['name', 'VARCHAR(50)', ''], ['location', 'VARCHAR(50)', '']] },
  employees: { about: 'Staff. manager_id points at another employee. One person has no department, two have no email.',
    cols: [['id', 'INT', 'PK'], ['name', 'VARCHAR(50)', ''], ['dept_id', 'INT', 'FK departments.id'], ['manager_id', 'INT', 'FK employees.id'],
      ['job_title', 'VARCHAR(50)', ''], ['salary', 'DECIMAL(10,2)', ''], ['hire_date', 'DATE', ''], ['email', 'VARCHAR(100)', '']] },
  customers: { about: 'Shop customers. Ravi Patel has never ordered.',
    cols: [['id', 'INT', 'PK'], ['name', 'VARCHAR(50)', ''], ['city', 'VARCHAR(50)', ''], ['country', 'VARCHAR(50)', ''], ['signup_date', 'DATE', '']] },
  products: { about: 'Catalogue. Webcam HD has never been ordered.',
    cols: [['product_id', 'INT', 'PK'], ['name', 'VARCHAR(50)', ''], ['category', 'VARCHAR(30)', ''], ['price', 'DECIMAL(10,2)', ''], ['stock', 'INT', '']] },
  orders: { about: 'One row per order.',
    cols: [['id', 'INT', 'PK'], ['customer_id', 'INT', 'FK customers.id'], ['order_date', 'DATE', ''], ['status', 'VARCHAR(20)', '']] },
  order_items: { about: 'The products inside each order.',
    cols: [['id', 'INT', 'PK'], ['order_id', 'INT', 'FK orders.id'], ['product_id', 'INT', 'FK products.product_id'], ['quantity', 'INT', ''], ['unit_price', 'DECIMAL(10,2)', '']] }
};
function lit(v) { return v === null ? 'NULL' : typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'"; }
function buildSeed(reverse) {
  let s = DDL;
  for (const t of ORDER) {
    const rows = reverse ? DATA[t].slice().reverse() : DATA[t];
    for (const r of rows) s += 'INSERT INTO ' + t + ' VALUES (' + r.map(lit).join(',') + ');\n';
  }
  return s;
}

/* ---------- tokenizer and highlighter ---------- */
const KW = new Set(('SELECT FROM WHERE AND OR NOT IN IS NULL LIKE ILIKE BETWEEN EXISTS AS ON JOIN INNER LEFT RIGHT FULL OUTER CROSS NATURAL USING ' +
  'GROUP BY HAVING ORDER ASC DESC LIMIT OFFSET FETCH FIRST NEXT ROWS ROW ONLY DISTINCT ALL ANY SOME UNION INTERSECT EXCEPT CASE WHEN THEN ELSE END ' +
  'INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE VIEW INDEX UNIQUE PRIMARY KEY FOREIGN REFERENCES CHECK DEFAULT CONSTRAINT ALTER ADD COLUMN DROP RENAME TO ' +
  'WITH RECURSIVE OVER PARTITION WINDOW RANGE PRECEDING FOLLOWING CURRENT UNBOUNDED NULLS LAST FILTER LATERAL RETURNING CONFLICT DO NOTHING DUPLICATE IGNORE ' +
  'BEGIN START TRANSACTION COMMIT ROLLBACK SAVEPOINT TRUNCATE IF TRUE FALSE INTERVAL SEPARATOR ROLLUP EXCLUDED TEMPORARY REPLACE REGEXP RLIKE ' +
  'INT INTEGER BIGINT SMALLINT VARCHAR CHAR TEXT DECIMAL NUMERIC REAL FLOAT DOUBLE DATE TIMESTAMP BOOLEAN SERIAL AUTO_INCREMENT SIGNED UNSIGNED GENERATED ALWAYS IDENTITY ' +
  'CURRENT_DATE CURRENT_TIMESTAMP EXPLAIN').split(' '));
const FNKW = new Set(['LEFT', 'RIGHT', 'IF', 'REPLACE', 'DATE', 'CHAR', 'TRUNCATE', 'FIRST', 'LAST']);
const TOK = /(--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:[^']|'')*'?)|("[^"]*"?|`[^`]*`?)|(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z0-9_$]*)|(\s+)|(<>|!=|<=|>=|\|\||::|~\*|[-+*\/%=<>(),.;~])|([\s\S])/g;
const TYPES = [null, 'com', 'str', 'qid', 'num', 'word', 'ws', 'op', 'other'];
function tokenize(sql) {
  const out = []; let m; TOK.lastIndex = 0;
  while ((m = TOK.exec(sql))) {
    let ti = 1; while (m[ti] === undefined) ti++;
    out.push({ t: TYPES[ti], v: m[0], s: m.index, e: m.index + m[0].length });
  }
  return out;
}
function sig(tokens) {
  const out = tokens.filter(t => t.t !== 'ws' && t.t !== 'com'); let d = 0;
  for (const t of out) {
    if (t.v === ')') d = Math.max(0, d - 1);
    t.d = d; t.u = t.t === 'word' ? t.v.toUpperCase() : '';
    if (t.v === '(') d++;
  }
  return out;
}
function classify(tokens, schema) {
  const s = tokens.filter(t => t.t !== 'ws' && t.t !== 'com');
  s.forEach((t, i) => {
    if (t.t !== 'word') { t.c = t.t; return; }
    const U = t.v.toUpperCase(), L = t.v.toLowerCase(), next = s[i + 1], call = next && next.v === '(';
    if (KW.has(U) && !(FNKW.has(U) && call)) t.c = 'kw';
    else if (call) t.c = 'fn';
    else if (schema && schema.tables[L] && !(s[i - 1] && s[i - 1].v === '.')) t.c = 'tbl';
    else if (schema && schema.cols.has(L)) t.c = 'col';
    else t.c = 'id';
  });
  tokens.forEach(t => { if (!t.c) t.c = t.t; });
  return tokens;
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function highlight(sql, schema) {
  return classify(tokenize(sql), schema).map(t => (t.c === 'ws' || t.c === 'other' || t.c === 'id') ? esc(t.v) : '<span class="t-' + t.c + '">' + esc(t.v) + '</span>').join('');
}
function keywordsOf(sql) {
  const seen = [], toks = classify(tokenize(sql));
  for (const t of toks) if (t.c === 'kw' || t.c === 'fn') { const u = t.v.toUpperCase(); if (!seen.includes(u)) seen.push(u); }
  return seen;
}
function skeleton(sql) {
  return classify(tokenize(sql)).filter(t => t.c !== 'com').map(t => (t.c === 'kw' || t.c === 'fn' || t.c === 'op' || t.c === 'ws') ? t.v : '___').join('')
    .replace(/___(\s*\.\s*___)+/g, '___').replace(/(___\s*)+___/g, '___').trim();
}

/* ---------- dialect layer: lint, then translate to the engine's SQL ---------- */
const P = '\u0001';
function mask(sql, strs) {
  return sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'/g, m => { if (m[0] !== "'") return ' '; strs.push(m); return P + (strs.length - 1) + P; });
}
const LINT = {
  my: [
    [/\bFULL\s+(OUTER\s+)?JOIN\b/i, 'MySQL has no FULL OUTER JOIN. Combine a LEFT JOIN and a RIGHT JOIN with UNION.'],
    [/\bILIKE\b/i, 'ILIKE is PostgreSQL only. In MySQL, LIKE already ignores case.'],
    [/::/, 'The :: cast is PostgreSQL only. In MySQL write CAST(value AS type).'],
    [/\|\|/, 'In MySQL || means OR. Join text with CONCAT().'],
    [/\bRETURNING\b/i, 'MySQL has no RETURNING. Run a SELECT after the change.'],
    [/\bSTRING_AGG\b/i, 'STRING_AGG is PostgreSQL. MySQL uses GROUP_CONCAT(col SEPARATOR \', \').'],
    [/\bDISTINCT\s+ON\b/i, 'DISTINCT ON is PostgreSQL only. In MySQL use ROW_NUMBER() and keep row 1.'],
    [/\bFILTER\s*\(/i, 'FILTER (WHERE ...) is PostgreSQL. In MySQL use SUM(CASE WHEN ... THEN 1 ELSE 0 END).'],
    [/\bNULLS\s+(FIRST|LAST)\b/i, 'MySQL has no NULLS FIRST / NULLS LAST. Sort by "col IS NULL" first.'],
    [/\bFETCH\s+(FIRST|NEXT)\b/i, 'MySQL uses LIMIT, not FETCH FIRST.'],
    [/\bON\s+CONFLICT\b/i, 'ON CONFLICT is PostgreSQL. MySQL uses ON DUPLICATE KEY UPDATE or INSERT IGNORE.'],
    [new RegExp('\\bINTERVAL\\s+' + P), 'MySQL writes intervals without quotes: INTERVAL 7 DAY.'],
    [/\b(TO_CHAR|SPLIT_PART)\b/i, 'That function is PostgreSQL. MySQL has DATE_FORMAT and SUBSTRING_INDEX.'],
    [/\s~\*?\s/, 'The ~ regex operator is PostgreSQL. MySQL uses REGEXP.'],
    [/\bROLLUP\s*\(/i, 'MySQL writes GROUP BY col WITH ROLLUP.']
  ],
  pg: [
    [/`/, 'Backticks are MySQL. PostgreSQL quotes identifiers with "double quotes".'],
    [/\bLIMIT\s+\d+\s*,/i, 'LIMIT offset, count is MySQL. PostgreSQL writes LIMIT count OFFSET offset.'],
    [/\bIFNULL\b/i, 'IFNULL is MySQL. PostgreSQL uses COALESCE.'],
    [/\bIF\s*\(/i, 'IF() is MySQL. PostgreSQL uses CASE WHEN ... THEN ... ELSE ... END.'],
    [/\bGROUP_CONCAT\b/i, 'GROUP_CONCAT is MySQL. PostgreSQL uses STRING_AGG(col, \', \').'],
    [/\bON\s+DUPLICATE\b/i, 'ON DUPLICATE KEY UPDATE is MySQL. PostgreSQL uses ON CONFLICT (col) DO UPDATE.'],
    [/\b(DATE_FORMAT|SUBSTRING_INDEX)\b/i, 'That function is MySQL. PostgreSQL has TO_CHAR and SPLIT_PART.'],
    [/\b(YEAR|MONTH|DAY)\s*\(/i, 'YEAR(), MONTH() and DAY() are MySQL. PostgreSQL uses EXTRACT(YEAR FROM col).'],
    [/\bAUTO_INCREMENT\b/i, 'AUTO_INCREMENT is MySQL. PostgreSQL uses SERIAL or GENERATED ALWAYS AS IDENTITY.'],
    [/\bDATEDIFF\b/i, 'DATEDIFF is MySQL. In PostgreSQL subtract the dates: date_a - date_b.'],
    [/\bDATE_(ADD|SUB)\b/i, 'DATE_ADD / DATE_SUB are MySQL. PostgreSQL writes col + INTERVAL \'7 days\'.'],
    [/\bCURDATE\b/i, 'CURDATE() is MySQL. PostgreSQL uses CURRENT_DATE.'],
    [/\bINTERVAL\s+\d/i, 'PostgreSQL quotes intervals: INTERVAL \'7 days\'.'],
    [/\b(REGEXP|RLIKE)\b/i, 'REGEXP is MySQL. PostgreSQL uses the ~ operator.'],
    [/\bWITH\s+ROLLUP\b/i, 'PostgreSQL writes GROUP BY ROLLUP (col).'],
    [/\bAS\s+(SIGNED|UNSIGNED)\b/i, 'SIGNED / UNSIGNED are MySQL cast types. PostgreSQL uses INTEGER.'],
    [/\bINSERT\s+IGNORE\b/i, 'INSERT IGNORE is MySQL. PostgreSQL uses ON CONFLICT DO NOTHING.'],
    [/\bREPLACE\s+INTO\b/i, 'REPLACE INTO is MySQL. PostgreSQL uses INSERT ... ON CONFLICT DO UPDATE.']
  ]
};
const LIMITS = [
  [/[=<>]\s*(ANY|ALL|SOME)\s*\(/i, 'ANY / ALL comparisons'], [/\bLATERAL\b/i, 'LATERAL joins'], [/\bDISTINCT\s+ON\b/i, 'DISTINCT ON'],
  [/\bROLLUP\b/i, 'ROLLUP'], [/^\s*(EXPLAIN|SHOW|DESCRIBE)\b/i, 'EXPLAIN, SHOW and DESCRIBE']
];
function lint(sql, dialect) {
  const m = mask(sql, []), name = dialect === 'pg' ? 'PostgreSQL' : 'MySQL', out = [];
  for (const [re, msg] of LINT[dialect]) if (re.test(m)) out.push({ kind: 'dialect', msg });
  if (!out.length) for (const [re, what] of LIMITS) if (re.test(m)) out.push({ kind: 'sandbox', msg: 'This practice sandbox cannot run ' + what + ', although real ' + name + ' can. Open this lesson in Learn mode to see the result.' });
  return out;
}
function translate(sql) {
  const strs = [], put = s => { strs.push(s); return P + (strs.length - 1) + P; };
  const SP = P + '(\\d+)' + P, ATOM = '(\\([^()]*\\)|[\\w.]+|' + P + '\\d+' + P + ')';
  const rx = (src, f) => new RegExp(src, f || 'gi');
  let s = mask(sql, strs).replace(/`/g, '"').replace(/::\s*(date|timestamp)\b/gi, '');
  s = s.replace(/\b(?:CURDATE\s*\(\s*\)|CURRENT_DATE(?:\s*\(\s*\))?)/gi, () => put("'2025-06-15'"));
  s = s.replace(/\b(?:NOW\s*\(\s*\)|CURRENT_TIMESTAMP(?:\s*\(\s*\))?)/gi, () => put("'2025-06-15 10:30:00'"));
  s = s.replace(rx('\\bDATE\\s+(' + P + '\\d+' + P + ')'), '$1');
  const part = (u, x) => 'CAST(strftime(' + put({ YEAR: "'%Y'", MONTH: "'%m'", DAY: "'%d'" }[u.toUpperCase()]) + ', ' + x + ') AS INTEGER)';
  s = s.replace(/\bEXTRACT\s*\(\s*(YEAR|MONTH|DAY)\s+FROM\s+([^()]+)\)/gi, (m, u, x) => part(u, x.trim()));
  s = s.replace(/\b(YEAR|MONTH|DAY)\s*\(([^()]+)\)/gi, (m, u, x) => part(u, x.trim()));
  s = s.replace(/\bDATE_(ADD|SUB)\s*\(\s*([^,()]+),\s*INTERVAL\s+(\d+)\s+(DAY|MONTH|YEAR)\s*\)/gi,
    (m, op, x, n, u) => 'date(' + x.trim() + ', ' + put("'" + (op.toUpperCase() === 'ADD' ? '+' : '-') + n + ' ' + u.toLowerCase() + "'") + ')');
  s = s.replace(rx(ATOM + '\\s*([+-])\\s*INTERVAL\\s+(\\d+)\\s+(DAY|MONTH|YEAR)\\b'), (m, x, op, n, u) => 'date(' + x + ', ' + put("'" + op + n + ' ' + u.toLowerCase() + "'") + ')');
  s = s.replace(rx(ATOM + '\\s*([+-])\\s*INTERVAL\\s+' + SP), (m, x, op, i) => 'date(' + x + ', ' + put("'" + op + strs[+i].slice(1, -1).trim() + "'") + ')');
  s = s.replace(/\bDATEDIFF\s*\(([^,()]+),([^()]+)\)/gi, (m, a, b) => 'CAST(julianday(' + a.trim() + ') - julianday(' + b.trim() + ') AS INTEGER)');
  s = s.replace(rx('\\bDATE_FORMAT\\s*\\(([^,()]+),\\s*(' + P + '\\d+' + P + ')\\s*\\)'), (m, x, f) => 'strftime(' + f + ', ' + x.trim() + ')');
  s = s.replace(rx('\\bTO_CHAR\\s*\\(([^,()]+),\\s*' + SP + '\\s*\\)'), (m, x, i) => 'strftime(' + put(strs[+i].replace('YYYY', '%Y').replace('MM', '%m').replace('DD', '%d')) + ', ' + x.trim() + ')');
  s = s.replace(rx(ATOM + '\\s*::\\s*(\\w+)(\\s*\\(\\s*\\d+(?:\\s*,\\s*\\d+)?\\s*\\))?'), (m, x, ty) => {
    ty = ty.toLowerCase();
    if (/^(int|integer|bigint|smallint)$/.test(ty)) return 'CAST(' + x + ' AS INTEGER)';
    if (/^(numeric|decimal|real|float|double)$/.test(ty)) return 'CAST(' + x + ' AS REAL)';
    if (/^(text|varchar|char)$/.test(ty)) return 'CAST(' + x + ' AS TEXT)';
    return x;
  });
  s = s.replace(rx(ATOM + '\\s+(NOT\\s+)?ILIKE\\s+' + ATOM), (m, a, n, b) => 'LOWER(' + a + ') ' + (n || '') + 'LIKE LOWER(' + b + ')');
  s = s.replace(rx(ATOM + '\\s+~\\*\\s+' + ATOM), 'regexpi($2, $1)').replace(rx(ATOM + '\\s+~\\s+' + ATOM), 'regexpc($2, $1)');
  s = s.replace(/\bMOD\s*\(([^,()]+),\s*([^()]+)\)/gi, '(($1) % ($2))');
  s = s.replace(/\bRLIKE\b/gi, 'REGEXP').replace(/\bIF\s*\(/gi, 'IIF(');
  s = s.replace(/\bGROUP_CONCAT\s*\(\s*([^()]*?)(\s+ORDER\s+BY\s+[^()]*?)?\s+SEPARATOR\s+(\S+)\s*\)/gi, (m, x, o, sep) => 'GROUP_CONCAT(' + x + ', ' + sep + (o || '') + ')');
  s = s.replace(/\bOFFSET\s+(\d+)\s+ROWS?\s+FETCH\s+(?:FIRST|NEXT)\s+(\d+)\s+ROWS?\s+ONLY/gi, 'LIMIT $2 OFFSET $1');
  s = s.replace(/\bFETCH\s+(?:FIRST|NEXT)\s+(\d+)\s+ROWS?\s+ONLY/gi, 'LIMIT $1');
  s = s.replace(/\bON\s+DUPLICATE\s+KEY\s+UPDATE\b([\s\S]*)/i, (m, rest) => 'ON CONFLICT DO UPDATE SET' + rest.replace(/\bVALUES\s*\(\s*(\w+)\s*\)/gi, 'excluded.$1'));
  s = s.replace(/\bSTART\s+TRANSACTION\b/gi, 'BEGIN').replace(/\bTRUNCATE\s+(?:TABLE\s+)?(\w+)/gi, 'DELETE FROM $1');
  s = s.replace(/\b(?:INT|INTEGER|BIGINT)\s+(?:NOT\s+NULL\s+)?AUTO_INCREMENT\s+PRIMARY\s+KEY\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT');
  s = s.replace(/\b(?:INT|INTEGER|BIGINT)\s+PRIMARY\s+KEY\s+AUTO_INCREMENT\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT');
  s = s.replace(/\b(?:BIG)?SERIAL\s+PRIMARY\s+KEY\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT');
  s = s.replace(/\b(?:INT|INTEGER|BIGINT)\s+GENERATED\s+(?:ALWAYS|BY\s+DEFAULT)\s+AS\s+IDENTITY\s+PRIMARY\s+KEY\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT');
  s = s.replace(/\bCAST\s*\(([^()]+?)\s+AS\s+(?:DECIMAL|NUMERIC)\s*\(\s*\d+\s*,\s*(\d+)\s*\)\s*\)/gi, 'ROUND($1, $2)');
  s = s.replace(/\bAS\s+(?:SIGNED|UNSIGNED)\b/gi, 'AS INTEGER').replace(/\bAS\s+CHAR\b(?!\s*\()/gi, 'AS TEXT');
  s = s.replace(/\bCHAR_LENGTH\s*\(/gi, 'LENGTH(').replace(/\bCEILING\s*\(/gi, 'CEIL(').replace(/\bGREATEST\s*\(/gi, 'MAX(').replace(/\bLEAST\s*\(/gi, 'MIN(');
  s = s.replace(/\bLEFT\s*\(([^,()]+),\s*([^()]+)\)/gi, 'SUBSTR($1, 1, $2)').replace(/\bRIGHT\s*\(([^,()]+),\s*([^()]+)\)/gi, 'SUBSTR($1, -($2))');
  s = s.replace(rx('\\b(?:SUBSTRING_INDEX|SPLIT_PART)\\s*\\(([^,()]+),\\s*(' + P + '\\d+' + P + ')\\s*,\\s*1\\s*\\)'), (m, x, d) => 'SUBSTR(' + x.trim() + ', 1, INSTR(' + x.trim() + ' || ' + d + ', ' + d + ') - 1)');
  s = s.replace(/\bINSERT\s+IGNORE\b/gi, 'INSERT OR IGNORE').replace(/\bCREATE\s+OR\s+REPLACE\s+VIEW\s+(\w+)/gi, 'DROP VIEW IF EXISTS $1; CREATE VIEW $1');
  return s.replace(new RegExp(SP, 'g'), (m, i) => strs[+i]);
}

/* ---------- lessons helpers ---------- */
const norm = s => s.replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').replace(/;\s*$/, '').trim().toLowerCase();
const refSql = (lesson, d) => lesson[d] || lesson.sql;
const execOverride = (lesson, d) => (d === 'pg' ? lesson.execPg : lesson.execMy) || lesson.exec || null;
const hasAgg = raw => { const txt = raw.replace(/\(\s*SELECT\b(?:[^()]|\([^()]*\))*\)/gi, ''); return /\b(COUNT|SUM|AVG|MIN|MAX|GROUP_CONCAT|STRING_AGG)\s*\(/i.test(txt) && !/\bOVER\b/i.test(txt); };
function isOrdered(sql) {
  const toks = sig(tokenize(sql)); let last = 0;
  toks.forEach((t, i) => { if (t.v === ';' && i < toks.length - 1) last = i + 1; });
  return toks.slice(last).some(t => t.d === 0 && t.u === 'ORDER');
}

/* ---------- the lab ---------- */
function createLab(SQL, opts) {
  opts = opts || {};
  const seedDb = new SQL.Database(); seedDb.run(buildSeed(opts.reverse));
  const bytes = seedDb.export(); seedDb.close();

  function fresh(dialect) {
    const db = new SQL.Database(bytes);
    db.run('PRAGMA foreign_keys=ON;' + (dialect === 'pg' ? 'PRAGMA case_sensitive_like=ON;' : ''));
    const rx = (p, v, f) => { if (p == null || v == null) return null; try { return new RegExp(p, f).test(String(v)) ? 1 : 0; } catch (e) { return 0; } };
    db.create_function('regexp', (p, v) => rx(p, v, 'i'));
    db.create_function('regexpi', (p, v) => rx(p, v, 'i'));
    db.create_function('regexpc', (p, v) => rx(p, v, ''));
    return db;
  }
  function tableNames(db, type) {
    const r = db.exec("SELECT name FROM sqlite_master WHERE type='" + type + "' AND name NOT LIKE 'sqlite_%' ORDER BY rowid");
    return r[0] ? r[0].values.map(v => v[0]) : [];
  }
  function tableData(db, name) {
    const info = db.exec('PRAGMA table_info("' + name + '")');
    const columns = info[0] ? info[0].values.map(v => v[1]) : [];
    let rows = [];
    try { const r = db.exec('SELECT rowid, * FROM "' + name + '"'); if (r[0]) rows = r[0].values.map(v => ({ rid: v[0], vals: v.slice(1) })); } catch (e) { /* no rowid */ }
    return { columns, rows };
  }
  const base = fresh('my'), snap = {}, schema = { tables: {}, cols: new Set(), order: ORDER };
  for (const t of ORDER) { snap[t] = tableData(base, t); schema.tables[t] = snap[t].columns.map(c => c.toLowerCase()); snap[t].columns.forEach(c => schema.cols.add(c.toLowerCase())); }
  base.close();

  function run(raw, dialect, lesson) {
    const ex = lesson && execOverride(lesson, dialect);
    let sql;
    if (ex && norm(raw) === norm(refSql(lesson, dialect))) sql = ex;
    else {
      const issues = lint(raw, dialect);
      if (issues.length) return { ok: false, kind: issues[0].kind, error: issues.map(i => i.msg).join(' ') };
      sql = translate(raw);
    }
    const db = fresh(dialect);
    try { return { ok: true, results: db.exec(sql), db, sql }; }
    catch (e) { db.close(); return { ok: false, kind: 'sql', error: String(e.message || e) }; }
  }

  /* what changed after INSERT / UPDATE / DELETE / DDL */
  function diff(db) {
    const now = tableNames(db, 'table'), out = [], same = (a, b) => a === b || (a == null && b == null);
    for (const t of ORDER) if (!now.includes(t)) out.push({ name: t, kind: 'dropped' });
    for (const t of now) {
      const cur = tableData(db, t), old = snap[t];
      if (!old) { out.push({ name: t, kind: 'created', columns: cur.columns, rows: cur.rows.map(r => ({ vals: r.vals, st: 'added' })) }); continue; }
      if (cur.columns.join('|') !== old.columns.join('|')) {
        out.push({ name: t, kind: 'altered', columns: cur.columns, newCols: cur.columns.filter(c => !old.columns.includes(c)), goneCols: old.columns.filter(c => !cur.columns.includes(c)), rows: cur.rows.map(r => ({ vals: r.vals, st: '' })) });
        continue;
      }
      const oldBy = new Map(old.rows.map(r => [r.rid, r])), curIds = new Set(cur.rows.map(r => r.rid)), rows = []; let changed = false;
      for (const r of cur.rows) {
        const o = oldBy.get(r.rid);
        if (!o) { rows.push({ vals: r.vals, st: 'added' }); changed = true; continue; }
        const oldVals = r.vals.map((v, i) => same(v, o.vals[i]) ? undefined : o.vals[i]);
        if (oldVals.some(v => v !== undefined)) { rows.push({ vals: r.vals, st: 'changed', old: oldVals }); changed = true; } else rows.push({ vals: r.vals, st: '' });
      }
      for (const o of old.rows) if (!curIds.has(o.rid)) { rows.push({ vals: o.vals, st: 'removed' }); changed = true; }
      if (changed) out.push({ name: t, kind: 'rows', columns: cur.columns, rows });
    }
    for (const v of tableNames(db, 'view')) out.push({ name: v, kind: 'view' });
    const ix = db.exec("SELECT name, tbl_name FROM sqlite_master WHERE type='index' AND sql IS NOT NULL");
    if (ix[0]) ix[0].values.forEach(v => out.push({ name: v[0], kind: 'index', on: v[1] }));
    return out;
  }

  /* which tables, columns and rows a SELECT touched */
  function inspect(r, dialect) {
    const sql = r.sql, all = sig(tokenize(sql)), stmts = []; let cur = [];
    for (const t of all) { if (t.v === ';' && t.d === 0) { if (cur.length) stmts.push(cur); cur = []; } else cur.push(t); }
    if (cur.length) stmts.push(cur);
    if (!stmts.length) return { mode: 'none' };
    if (!stmts.every(s => /^(SELECT|WITH|VALUES)$/.test(s[0].u))) return { mode: 'change', changes: diff(r.db) };
    const toks = stmts[stmts.length - 1], tables = schema.tables;
    const finalRows = r.results.length ? r.results[r.results.length - 1].values.length : 0;
    const finalCols = r.results.length ? r.results[r.results.length - 1].columns.length : 0;

    // scopes: every "(SELECT" opens one
    const parent = [-1]; let stack = [0];
    toks.forEach((t, i) => {
      if (t.v === ')') { if (stack.length > 1) stack.pop(); t.sc = stack[stack.length - 1]; return; }
      t.sc = stack[stack.length - 1];
      if (t.v === '(') { const nx = toks[i + 1]; if (nx && (nx.u === 'SELECT' || nx.u === 'WITH')) { parent.push(t.sc); stack.push(parent.length - 1); } else stack.push(t.sc); }
    });
    const isTbl = i => toks[i].t === 'word' && tables[toks[i].v.toLowerCase()] && !(i > 0 && (toks[i - 1].v === '.' || toks[i - 1].u === 'AS'));
    const refs = [], alias = {}, occ = [];
    toks.forEach((t, i) => {
      if (!isTbl(i)) return;
      const name = t.v.toLowerCase(), p = toks[i - 1];
      if (!refs.includes(name)) refs.push(name);
      if (!alias[name]) alias[name] = name;
      if (p && (p.u === 'FROM' || p.u === 'JOIN' || p.v === ',')) {
        const n1 = toks[i + 1], n2 = toks[i + 2]; let a = null;
        if (n1 && n1.u === 'AS' && n2 && n2.t === 'word') a = n2.v; else if (n1 && n1.t === 'word' && !KW.has(n1.u)) a = n1.v;
        if (a) alias[a.toLowerCase()] = name;
        t.alias = a || t.v; t.occ = true; occ.push({ name, sc: t.sc, d: t.d });
      }
    });
    if (!refs.length) return { mode: 'select', tables: [], pipeline: null };

    const isCte = toks[0].u === 'WITH';
    let start = 0; if (isCte) { start = toks.findIndex(t => t.d === 0 && t.u === 'SELECT'); if (start < 0) start = 0; }
    const branches = []; let b = [];
    for (let i = start; i < toks.length; i++) {
      const t = toks[i];
      if (t.d === 0 && (t.u === 'UNION' || t.u === 'INTERSECT' || t.u === 'EXCEPT')) { branches.push(b); b = []; if (toks[i + 1] && toks[i + 1].u === 'ALL') i++; continue; }
      b.push(i);
    }
    branches.push(b);
    function clauses(idx) {
      const marks = [], names = ['SELECT', 'FROM', 'WHERE', 'GROUP', 'HAVING', 'WINDOW', 'ORDER', 'LIMIT'], c = {};
      for (const i of idx) { const t = toks[i]; if (t.d === 0 && names.includes(t.u) && !marks.some(m => m.k === t.u)) marks.push({ k: t.u, i }); }
      const endTok = toks[idx[idx.length - 1]];
      marks.forEach((m, n) => {
        const first = toks[m.i + ((m.k === 'GROUP' || m.k === 'ORDER') ? 2 : 1)], nx = marks[n + 1];
        c[m.k] = first ? sql.slice(first.s, nx ? toks[nx.i].s : endTok.e).trim() : '';
        if (m.k === 'SELECT') c.range = [m.i + 1, nx ? nx.i - 1 : idx[idx.length - 1]];
      });
      return c;
    }
    const parsed = branches.filter(x => x.length).map(clauses);
    const outRanges = parsed.filter(c => c.range).map(c => c.range), inOut = i => outRanges.some(([a, z]) => i >= a && i <= z);

    const role = {}; refs.forEach(n => { role[n] = {}; });
    const mark = (tb, col, ro) => { if (role[tb] && (ro === 'out' || !role[tb][col])) role[tb][col] = ro; };
    const scopeTables = sc => { for (let s = sc; s >= 0; s = parent[s]) { const l = occ.filter(o => o.sc === s).map(o => o.name); if (l.length) return l; } return refs; };
    toks.forEach((t, i) => {
      const prev = toks[i - 1], next = toks[i + 1], ro = inOut(i) ? 'out' : 'used';
      if (t.v === '*') {
        if (prev && prev.v === '.' && toks[i - 2]) { const tb = alias[toks[i - 2].v.toLowerCase()]; if (tb) tables[tb].forEach(c => mark(tb, c, ro)); }
        else if (prev && (prev.u === 'SELECT' || prev.u === 'DISTINCT' || prev.v === ',')) occ.filter(o => o.sc === t.sc).forEach(o => tables[o.name].forEach(c => mark(o.name, c, ro)));
        return;
      }
      if (t.t !== 'word' || KW.has(t.u)) return;
      if ((next && (next.v === '(' || next.v === '.')) || (prev && prev.u === 'AS')) return;
      const c = t.v.toLowerCase();
      if (prev && prev.v === '.' && toks[i - 2]) { const tb = alias[toks[i - 2].v.toLowerCase()]; if (tb && tables[tb].includes(c)) mark(tb, c, ro); return; }
      if (isTbl(i)) return;
      let cand = [];
      for (let s = t.sc; s >= 0 && !cand.length; s = parent[s]) cand = occ.filter(o => o.sc === s && tables[o.name].includes(c)).map(o => o.name);
      if (!cand.length) cand = refs.filter(tb => tables[tb].includes(c));
      cand.forEach(tb => mark(tb, c, ro));
    });

    const selected = {}; let pipeline = null;
    if (!isCte) {
      const adb = fresh(dialect);
      try {
        const multi = parsed.length > 1;
        branches.filter(x => x.length).forEach((idx, bi) => {
          const c = parsed[bi]; if (!c.FROM) return;
          const w = c.WHERE ? ' WHERE ' + c.WHERE : '';
          const simple = !multi && c.LIMIT && !c.GROUP && !c.HAVING && !/^DISTINCT\b/i.test(c.SELECT) && !hasAgg(c.SELECT);
          for (const i of idx) {
            const t = toks[i]; if (!t.occ || t.d !== 0) continue;
            const q = simple
              ? 'SELECT __r FROM (SELECT ' + t.alias + '.rowid AS __r, ' + c.SELECT + ' FROM ' + c.FROM + w + (c.ORDER ? ' ORDER BY ' + c.ORDER : '') + ' LIMIT ' + c.LIMIT + ')'
              : 'SELECT DISTINCT ' + t.alias + '.rowid FROM ' + c.FROM + w;
            try {
              const res = adb.exec(q), name = t.v.toLowerCase(), set = selected[name] || (selected[name] = new Set());
              if (res[0]) res[0].values.forEach(v => { if (v[0] != null) set.add(v[0]); });
            } catch (e) { /* shape we cannot trace */ }
          }
        });
        if (!multi && parsed[0] && parsed[0].FROM) {
          const c = parsed[0], w = c.WHERE ? ' WHERE ' + c.WHERE : '', steps = [];
          const cnt = q => { try { return adb.exec(q)[0].values[0][0]; } catch (e) { return null; } };
          steps.push({ k: /\bJOIN\b/i.test(c.FROM) ? 'FROM + JOIN' : 'FROM', n: cnt('SELECT COUNT(*) FROM ' + c.FROM), unit: 'rows' });
          if (c.WHERE) steps.push({ k: 'WHERE', n: cnt('SELECT COUNT(*) FROM ' + c.FROM + w), unit: 'rows' });
          if (c.GROUP) steps.push({ k: 'GROUP BY', n: cnt('SELECT COUNT(*) FROM (SELECT 1 FROM ' + c.FROM + w + ' GROUP BY ' + c.GROUP + ')'), unit: 'groups' });
          else if (hasAgg(c.SELECT)) steps.push({ k: 'Aggregate', n: 1, unit: 'row' });
          if (c.HAVING) steps.push({ k: 'HAVING', n: c.GROUP ? cnt('SELECT COUNT(*) FROM (SELECT 1 FROM ' + c.FROM + w + ' GROUP BY ' + c.GROUP + ' HAVING ' + c.HAVING + ')') : null, unit: 'groups' });
          steps.push({ k: /^DISTINCT\b/i.test(c.SELECT) ? 'SELECT DISTINCT' : 'SELECT', n: finalCols, unit: finalCols === 1 ? 'column' : 'columns' });
          if (c.ORDER) steps.push({ k: 'ORDER BY', n: null, unit: 'sorted' });
          if (c.LIMIT) steps.push({ k: 'LIMIT', n: null, unit: '' });
          steps.push({ k: 'Result', n: finalRows, unit: finalRows === 1 ? 'row' : 'rows', final: true });
          pipeline = steps;
        }
      } finally { adb.close(); }
    }
    return {
      mode: 'select', pipeline,
      tables: refs.map(name => ({ name, columns: snap[name].columns, rows: snap[name].rows, role: role[name], selected: selected[name] || null, sub: !occ.some(o => o.name === name && o.d === 0) }))
    };
  }

  /* quiz checking */
  function finalSet(r, lesson) {
    if (lesson.verify) {
      try { const v = r.db.exec(lesson.verify); return v[v.length - 1] || { columns: [], values: [] }; }
      catch (e) { return { failed: String(e.message || e) }; }
    }
    return r.results.length ? r.results[r.results.length - 1] : null;
  }
  function expected(lesson, dialect) {
    const r = run(refSql(lesson, dialect), dialect, lesson);
    if (!r.ok) return { error: r.error };
    const set = finalSet(r, lesson); r.db.close();
    return { set, ordered: !lesson.verify && isOrdered(refSql(lesson, dialect)) };
  }
  const cell = v => v === null ? '\u0000' : (typeof v === 'number' || /^-?\d+(\.\d+)?$/.test(String(v))) ? String(Math.round(Number(v) * 1e4) / 1e4) : String(v);
  function check(lesson, raw, dialect) {
    const exp = expected(lesson, dialect);
    if (exp.error) return { ok: false, msg: 'This lesson could not be checked: ' + exp.error };
    const r = run(raw, dialect, lesson);
    if (!r.ok) return { ok: false, msg: r.error };
    const got = finalSet(r, lesson); r.db.close();
    const want = exp.set;
    if (got && got.failed) return { ok: false, msg: 'The change this task asks for is not there yet (' + got.failed + ').' };
    if (!got) return { ok: false, msg: 'Your statement ran but returned no rows.' };
    if (!want) return { ok: true, msg: 'Statement ran.' };
    if (got.columns.length !== want.columns.length) return { ok: false, msg: 'Expected ' + want.columns.length + ' column' + (want.columns.length === 1 ? '' : 's') + ' (' + want.columns.join(', ') + ') but your result has ' + got.columns.length + '.' };
    if (got.values.length !== want.values.length) return { ok: false, msg: 'Expected ' + want.values.length + ' row' + (want.values.length === 1 ? '' : 's') + ' but your result has ' + got.values.length + '.' };
    const a = got.values.map(row => row.map(cell).join('\u0002')), w = want.values.map(row => row.map(cell).join('\u0002'));
    const sameSet = a.slice().sort().join('\u0003') === w.slice().sort().join('\u0003');
    if (!sameSet) {
      for (let c = 0; c < want.columns.length; c++) {
        const x = got.values.map(row => cell(row[c])).sort().join('\u0003'), y = want.values.map(row => cell(row[c])).sort().join('\u0003');
        if (x !== y) return { ok: false, msg: 'Column ' + (c + 1) + ' (' + want.columns[c] + ') does not match the target values.' };
      }
      return { ok: false, msg: 'The values are right but they are paired into the wrong rows.' };
    }
    if (exp.ordered && a.join('\u0003') !== w.join('\u0003')) return { ok: false, msg: 'Right rows, wrong order. Check your ORDER BY.' };
    return { ok: true, msg: 'Correct.' };
  }

  return { schema, snap, run, inspect, check, expected, refSql };
}

root.SQLLab = { createLab, tokenize, highlight, keywordsOf, skeleton, translate, lint, refSql, execOverride, isOrdered, esc, SCHEMA_DOC, ORDER };
})(typeof window !== 'undefined' ? window : globalThis);

