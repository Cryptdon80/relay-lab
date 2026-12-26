import { handleVercel } from "./_proof.mjs";

export default function handler(req, res) {
  return handleVercel(req, res, { build: "Relay", slug: "relay", repo: "Cryptdon80/relay-lab" });
}
