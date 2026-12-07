/**
 * Supabase Keep-Alive Script
 *
 * Inserts a random record into the `keep-alive` table and purges older records
 * when the total count exceeds MAX_ROWS. Intended to run on a schedule via
 * GitHub Actions to prevent Supabase free-tier projects from pausing.
 */

const TABLE_NAME = process.env.SUPABASE_KEEP_ALIVE_TABLE || 'keep-alive';
const MAX_ROWS = Number.parseInt(process.env.SUPABASE_KEEP_ALIVE_MAX_ROWS || '10', 10);

function getRequiredEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

async function supabaseRequest(baseUrl, serviceKey, path, options = {}) {
  const url = `${baseUrl}/rest/v1/${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Supabase API error (${response.status} ${response.statusText}): ${text}`);
  }

  return text ? JSON.parse(text) : null;
}

async function main() {
  const baseUrl = getRequiredEnv('SUPABASE_URL').replace(/\/+$/, '');
  const serviceKey = getRequiredEnv('SUPABASE_SERVICE_ROLE_KEY');

  if (!Number.isFinite(MAX_ROWS) || MAX_ROWS < 1) {
    throw new Error(`Invalid SUPABASE_KEEP_ALIVE_MAX_ROWS: ${process.env.SUPABASE_KEEP_ALIVE_MAX_ROWS}`);
  }

  const marker = `keep-alive-${new Date().toISOString()}-${Math.random().toString(36).slice(2, 10)}`;
  const encodedTable = encodeURIComponent(TABLE_NAME);

  const inserted = await supabaseRequest(baseUrl, serviceKey, encodedTable, {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ name: marker }),
  });

  const insertedId = inserted?.[0]?.id ?? 'unknown';
  console.log(`Inserted keep-alive row (id=${insertedId}, name=${marker}).`);

  const rows = await supabaseRequest(
    baseUrl,
    serviceKey,
    `${encodedTable}?select=id&order=id.asc`,
    { method: 'GET' }
  );

  const totalRows = Array.isArray(rows) ? rows.length : 0;
  console.log(`Current row count in "${TABLE_NAME}": ${totalRows}.`);

  // Also perform lightweight read queries on core tables so Supabase registers steady read+write activity.
  for (const table of ['categories', 'articles']) {
    const sample = await supabaseRequest(baseUrl, serviceKey, `${table}?select=id&limit=1`, {
      method: 'GET',
    });
    console.log(`Checked "${table}" (returned ${Array.isArray(sample) ? sample.length : 0} row).`);
  }

  if (totalRows > MAX_ROWS) {
    const excessCount = totalRows - MAX_ROWS;
    const idsToDelete = rows.slice(0, excessCount).map((row) => row.id);
    const idFilter = `(${idsToDelete.join(',')})`;

    await supabaseRequest(
      baseUrl,
      serviceKey,
      `${encodedTable}?id=in.${encodeURIComponent(idFilter)}`,
      { method: 'DELETE' }
    );

    console.log(`Purged ${idsToDelete.length} older row(s): [${idsToDelete.join(', ')}].`);
  }
}

main().catch((error) => {
  console.error('Keep-alive failed:', error.message);
  process.exit(1);
});
