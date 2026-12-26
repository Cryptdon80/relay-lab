import { handleNetlify } from "../../api/_proof.mjs";

export default async (req) =>
  handleNetlify(req, { build: "Relay", slug: "relay", repo: "Cryptdon80/relay-lab" });

export const config = { path: "/api/health" };
