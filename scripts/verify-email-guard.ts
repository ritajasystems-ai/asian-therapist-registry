// Verify the email deliverability guard without sending anything.
import { isDeliverableEmail } from "../src/lib/email";

const cases: Array<[string, boolean]> = [
  ["real.patient@gmail.com", true],
  ["x@example.com", false],
  ["x@test", false],
  ["x@foo.invalid", false],
  ["x@localhost", false],
  ["not-an-email", false],
  ["@nodomain.com", false],
  ["  PADDED@GMAIL.COM  ", true],
];

let pass = 0;
for (const [input, want] of cases) {
  const got = isDeliverableEmail(input);
  const ok = got === want;
  if (ok) pass++;
  console.log(`${ok ? "OK  " : "FAIL"}  ${JSON.stringify(input)} -> ${got} (want ${want})`);
}
console.log(`\n${pass}/${cases.length} passed`);
process.exitCode = pass === cases.length ? 0 : 1;
