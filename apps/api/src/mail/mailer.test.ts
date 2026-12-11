import { describe, expect, it } from "vitest";
import { MailError, brevoMailer, logMailer } from "./mailer";
import { resetPasswordMail, verifyEmailMail } from "./templates";

const SITE = "http://localhost:5174";
const MAIL = verifyEmailMail("fr", "nova@exemple.fr", `${SITE}/verification-email?token=t`, SITE);

describe("the Brevo mailer", () => {
  it("posts one transactional email with the key in a header, recipient untracked", async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const fetcher = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response('{"messageId":"<1@brevo>"}', { status: 201 });
    }) as unknown as typeof fetch;
    await brevoMailer("xkeysib-test", "noreply@brickblaster.fr", fetcher).send(MAIL);

    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe("https://api.brevo.com/v3/smtp/email");
    expect(calls[0]!.init.method).toBe("POST");
    expect(calls[0]!.init.headers).toMatchObject({ "api-key": "xkeysib-test" });
    expect(JSON.parse(String(calls[0]!.init.body))).toEqual({
      sender: { name: "Brick Blaster", email: "noreply@brickblaster.fr" },
      to: [{ email: "nova@exemple.fr", contactPixelTrackingConsent: false }],
      subject: MAIL.subject,
      textContent: MAIL.text,
      htmlContent: MAIL.html,
    });
  });

  it("fails on a refusal, naming the status only", async () => {
    const fetcher = (async () =>
      new Response('{"message":"nova@exemple.fr is blocked"}', {
        status: 400,
      })) as unknown as typeof fetch;
    const sending = brevoMailer("k", "a@b.fr", fetcher).send(MAIL);
    await expect(sending).rejects.toThrow(MailError);
    await expect(sending).rejects.toThrow("Brevo answered 400");
  });
});

describe("the log mailer", () => {
  it("writes the email, link included, for local work", async () => {
    const lines: string[] = [];
    await logMailer({ info: (line) => lines.push(line) }).send(MAIL);
    expect(lines[0]).toContain("verification-email?token=t");
  });
});

describe("the email templates", () => {
  it("escape what they put in HTML", () => {
    const mail = resetPasswordMail("fr", "a@b.fr", 'http://x/?token=<script>"', SITE);
    expect(mail.html).not.toContain("<script>");
    expect(mail.text).toContain("<script>");
  });

  it("write the whole email in the account's language", () => {
    const fr = resetPasswordMail("fr", "a@b.fr", "http://x/r", SITE);
    expect(fr.html).toContain('<html lang="fr">');
    expect(fr.text).toContain("Choisir un nouveau mot de passe : http://x/r");
    expect(fr.text).toContain("L'équipe Brick Blaster");

    const en = resetPasswordMail("en", "a@b.fr", "http://x/r", SITE);
    expect(en.subject).toBe("Choose a new password");
    expect(en.html).toContain('<html lang="en">');
    expect(en.html).toContain("Button not working?");
    expect(en.text).toContain("Choose a new password: http://x/r");
    expect(en.text).toContain("The Brick Blaster team");
    expect(en.text).not.toMatch(/[éèàç]/);
  });

  it("load the logo from the site, at an absolute address", () => {
    expect(MAIL.html).toContain(`src="${SITE}/email/logo.png"`);
  });
});
