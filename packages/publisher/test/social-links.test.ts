import { describe, expect, it } from "vitest";

import {
  mapPocketBaseSocialLink,
  prepareSocialLinks,
  type SourceSocialLink,
} from "../src/index.js";

function social(
  service: SourceSocialLink["service"],
  overrides: Partial<SourceSocialLink> = {},
): SourceSocialLink {
  return {
    id: `${service}-id`,
    service,
    label: service,
    href: `https://example.com/${service}`,
    row: 0,
    sortOrder: 10,
    enabled: true,
    ...overrides,
  };
}

describe("prepareSocialLinks", () => {
  it("publishes enabled records by row and then by sort order", () => {
    expect(
      prepareSocialLinks([
        social("github", { row: 10, sortOrder: 1 }),
        social("linkedin", { row: 2, sortOrder: 2 }),
        social("twitch", { row: 4, sortOrder: 21, enabled: false }),
        social("email", {
          label: "anna@neffigie.com",
          href: "mailto:anna@neffigie.com",
          row: 2,
          sortOrder: 1,
        }),
      ]),
    ).toEqual([
      {
        service: "email",
        label: "anna@neffigie.com",
        href: "mailto:anna@neffigie.com",
        row: 2,
        sortOrder: 1,
      },
      {
        service: "linkedin",
        label: "linkedin",
        href: "https://example.com/linkedin",
        row: 2,
        sortOrder: 2,
      },
      {
        service: "github",
        label: "github",
        href: "https://example.com/github",
        row: 10,
        sortOrder: 1,
      },
    ]);
  });

  it("rejects duplicate enabled order values and unsafe hrefs", () => {
    expect(() =>
      prepareSocialLinks([
        social("github", { sortOrder: 2 }),
        social("linkedin", { sortOrder: 2 }),
      ]),
    ).toThrow(/sort order 2/u);
    expect(() =>
      prepareSocialLinks([social("github", { href: "javascript:alert(1)" })]),
    ).toThrow(/href/u);
  });
});

describe("mapPocketBaseSocialLink", () => {
  it("maps the external record into the neutral source contract", () => {
    expect(
      mapPocketBaseSocialLink({
        id: "youtube-id",
        service: "youtube",
        label: "youtube",
        href: "https://www.youtube.com/@neffigie",
        row: 3,
        sort_order: 12,
        enabled: true,
      }),
    ).toEqual({
      id: "youtube-id",
      service: "youtube",
      label: "youtube",
      href: "https://www.youtube.com/@neffigie",
      row: 3,
      sortOrder: 12,
      enabled: true,
    });
  });

  it("maps the Twitter service key", () => {
    expect(
      mapPocketBaseSocialLink({
        id: "x-id",
        service: "twitter",
        label: "Twitter",
        href: "https://x.com/neffigie",
        sort_order: 13,
        enabled: true,
      }),
    ).toEqual({
      id: "x-id",
      service: "twitter",
      label: "Twitter",
      href: "https://x.com/neffigie",
      row: 0,
      sortOrder: 13,
      enabled: true,
    });
  });

  it("maps collections without an updated autodate field", () => {
    expect(
      mapPocketBaseSocialLink({
        id: "email-id",
        service: "email",
        label: "anna@neffigie.com",
        href: "mailto:anna@neffigie.com",
        sort_order: 1,
        enabled: true,
      }),
    ).toEqual({
      id: "email-id",
      service: "email",
      label: "anna@neffigie.com",
      href: "mailto:anna@neffigie.com",
      row: 0,
      sortOrder: 1,
      enabled: true,
    });
  });

  it("rejects unsupported service keys", () => {
    expect(() =>
      mapPocketBaseSocialLink({
        id: "unknown-id",
        service: "myspace",
        label: "myspace",
        href: "https://example.com",
        sort_order: 1,
        enabled: true,
      }),
    ).toThrow(/service/u);
  });
});
