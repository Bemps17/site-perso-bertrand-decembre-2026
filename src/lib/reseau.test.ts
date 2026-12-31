import { expect, test } from "vitest";
import { reseau } from "./reseau";

test("une box en IPv6 compte pour une seule connexion", () => {
  expect(reseau("2001:db8:12:34:aaaa:bbbb:cccc:dddd")).toBe("2001:db8:12:34");
  expect(reseau("2001:0DB8:0012:0034::1")).toBe("2001:db8:12:34");
  expect(reseau("2001:db8::1")).toBe("2001:db8:0:0");
  expect(reseau("::1")).toBe("0:0:0:0");
  expect(reseau("2001:db8:12:35::1")).not.toBe(reseau("2001:db8:12:34::1"));
});

test("une adresse IPv4 reste entière", () => {
  expect(reseau("192.0.2.7")).toBe("192.0.2.7");
  expect(reseau("::ffff:192.0.2.7")).toBe("192.0.2.7");
  expect(reseau("inconnue")).toBe("inconnue");
});
