// Server-side transport for the site's private D1 binding.
export const hosted = Boolean(process.env.IGGER_API_ORIGIN);
export async function batch(statements) {
  const response = await fetch(new URL("/query",process.env.IGGER_API_ORIGIN), {
    method:"POST", cache:"no-store",
    headers:{"Content-Type":"application/json", Authorization:"Bearer " + process.env.IGGER_GATEWAY_SECRET},
    body:JSON.stringify({statements}),
  });
  if (!response.ok) throw Error("Stockage IGGER indisponible (" + response.status + ")");
  return response.json();
}
export async function query(sql, ...params) {
  return (await batch([{sql, params}]))[0];
}
// Better Auth uses the D1 dialect and its prepared statement interface.
export const authBinding = {
  prepare(sql) {
    return {bind(...params) {return {all:()=>query(sql,...params)};}};
  },
  exec: sql => query(sql),
  batch,
};
