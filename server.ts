import { readFileSync } from "fs";
import { join } from "path";

const VALID_DICE = [4, 6, 8, 10, 12, 20, 100];

// In-memory session history (server-side, per-server-instance)
// We'll keep history on the client side via JS for simplicity, but also support API calls.

const html = readFileSync(join(import.meta.dir, "index.html"), "utf-8");

Bun.serve({
  port: 3000,
  fetch(req) {
    const url = new URL(req.url);

    // Serve the main page
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return new Response(html, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    // API: POST /roll?die=20
    if (url.pathname === "/roll" && req.method === "POST") {
      const sides = parseInt(url.searchParams.get("die") ?? "");
      if (!VALID_DICE.includes(sides)) {
        return new Response(JSON.stringify({ error: "Invalid die" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }
      const result = Math.floor(Math.random() * sides) + 1;
      return new Response(JSON.stringify({ die: sides, result }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response("Not found", { status: 404 });
  },
});

console.log("🎲 Dice Roller running on http://localhost:3000");
