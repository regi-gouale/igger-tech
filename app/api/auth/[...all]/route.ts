import { adminAuth } from "../../../../lib/admin-session";
export const runtime = "nodejs";
async function handle(request: Request) {
  return (await adminAuth()).auth.handler(request);
}
export { handle as GET, handle as POST };
