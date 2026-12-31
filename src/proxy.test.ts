import { NextRequest } from "next/server";
import { expect, test } from "vitest";
import { proxy } from "./proxy";

test("la mesure part chez PostHog sans les cookies du site", () => {
  const reponse = proxy(new NextRequest("https://site.exemple/ingest/i/v0/e/?ip=0", { method: "POST", headers: { cookie: "payload-token=secret", authorization: "Bearer secret", "x-vercel-oidc-token": "secret", "content-type": "text/plain" } }));
  expect(reponse.headers.get("x-middleware-rewrite")).toBe("https://eu.i.posthog.com/i/v0/e/?ip=0");
  expect(reponse.headers.get("x-middleware-override-headers")).toBe("content-type");
});

test("un chemin trafiqué reste chez PostHog", () => {
  const reponse = proxy(new NextRequest("https://site.exemple/ingest//autre.exemple/x"));
  expect(new URL(reponse.headers.get("x-middleware-rewrite")!).host).toBe("eu.i.posthog.com");
});
