import { Builder, buildSite } from './models';
import { CITY_SITES, siteCollider } from './layout';

export const cityModels = CITY_SITES.map(site => {
  const builder = new Builder((x, z, w, d, h) => siteCollider(site, x, z, w, d, h));
  buildSite(builder, site);
  return { site, pieces: builder.pieces };
});

