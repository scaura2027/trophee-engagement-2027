import { H3Route, Middleware } from "h3";
import { MatchedRoute } from "rou3";
import { RouteRuleLayer } from "h3/rules";
export declare function findRoute(_method: string, _path: string): MatchedRoute<H3Route> | undefined;
export declare function findRouteRules(_method: string, _path: string): RouteRuleLayer[];
export declare const globalMiddleware: Middleware[];
export declare function findRoutedMiddleware(_method: string, _path: string): MatchedRoute<Middleware>[];