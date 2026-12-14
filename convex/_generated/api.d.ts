/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as community from "../community.js";
import type * as content from "../content.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_buildAddonsGuide from "../lib/buildAddonsGuide.js";
import type * as lib_portalsGuide from "../lib/portalsGuide.js";
import type * as lib_rateLimit from "../lib/rateLimit.js";
import type * as lib_videoGuidesBatch1 from "../lib/videoGuidesBatch1.js";
import type * as lib_visibility from "../lib/visibility.js";
import type * as migrations from "../migrations.js";
import type * as seed from "../seed.js";
import type * as site from "../site.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  community: typeof community;
  content: typeof content;
  "lib/auth": typeof lib_auth;
  "lib/buildAddonsGuide": typeof lib_buildAddonsGuide;
  "lib/portalsGuide": typeof lib_portalsGuide;
  "lib/rateLimit": typeof lib_rateLimit;
  "lib/videoGuidesBatch1": typeof lib_videoGuidesBatch1;
  "lib/visibility": typeof lib_visibility;
  migrations: typeof migrations;
  seed: typeof seed;
  site: typeof site;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
