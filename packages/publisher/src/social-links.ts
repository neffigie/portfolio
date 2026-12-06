import {
  type SocialLink,
  SocialLinkSchema,
  type SourceSocialLink,
} from "./model.js";
import { compareText } from "./ordering.js";

export function prepareSocialLinks(
  sourceLinks: readonly SourceSocialLink[],
): SocialLink[] {
  const enabled = sourceLinks.filter(({ enabled }) => enabled);
  const services = new Set<string>();
  const orders = new Set<string>();

  for (const link of enabled) {
    if (services.has(link.service)) {
      throw new TypeError(`Duplicate social service ${link.service}.`);
    }
    const order = `${link.row}:${link.sortOrder}`;
    if (orders.has(order)) {
      throw new TypeError(
        `Duplicate social sort order ${link.sortOrder} in row ${link.row}.`,
      );
    }
    services.add(link.service);
    orders.add(order);
  }

  return enabled
    .map(({ service, label, href, row, sortOrder }) =>
      SocialLinkSchema.parse({ service, label, href, row, sortOrder }),
    )
    .sort(
      (left, right) =>
        left.row - right.row ||
        left.sortOrder - right.sortOrder ||
        compareText(left.service, right.service),
    );
}
