import { t as createServerRpc } from "./createServerRpc-BYs_ScYe.mjs";
import { t as createServerFn } from "./ssr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/swiggy-HQCgoZtr.js
/**
* Swiggy Food MCP adapter.
* Endpoint: POST https://mcp.swiggy.com/food
* Auth: OAuth 2.1 + PKCE user access token. There is no server-to-server key.
* Docs: https://mcp.swiggy.com/builders/docs/reference/food/index.md
*
* Tools this product is ready to call, and will not fake:
* - search_restaurants { query, addressId?, latitude?, longitude?, offset? }
* - search_menu { query, addressId?, latitude?, longitude?, restaurantIdOfAddedItem?, vegFilter?, offset? }
* - get_restaurant_menu { restaurantId, addressId?, latitude?, longitude?, page?, pageSize? }
* - update_food_cart { restaurantId, cartItems, addressId?, latitude?, longitude?, restaurantName? }
* - get_food_cart { addressId, restaurantName? } -> pricing.to_pay, offers.coupon_applied
* - fetch_food_coupons { restaurantId, addressId, couponCode? }
* - apply_food_coupon (only after a real cart exists; COD-compatible coupons only)
*
* place_food_order is intentionally not wired. Discovery-to-cart is the journey.
* Missing SWIGGY_MCP_ACCESS_TOKEN means demo mode. Never invent live rows.
*/
var FOOD_MCP = "https://mcp.swiggy.com/food";
function token() {
	const value = process.env.SWIGGY_MCP_ACCESS_TOKEN;
	return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}
var swiggyStatus_createServerFn_handler = createServerRpc({
	id: "6e72f112fea2517ee8be812a96d24620445f92b873bc11b1e24e30ff1b8276c7",
	name: "swiggyStatus",
	filename: "src/lib/swiggy.ts"
}, (opts) => swiggyStatus.__executeServer(opts));
var swiggyStatus = createServerFn({ method: "POST" }).validator((input) => ({ probe: input?.probe === true })).handler(swiggyStatus_createServerFn_handler, async ({ data }) => {
	const access = token();
	if (!access) return {
		mode: "demo",
		connected: false,
		detail: "Demo mode. SmartBite has no Swiggy session. A user OAuth access token (SWIGGY_MCP_ACCESS_TOKEN) from mcp.swiggy.com is required. Phone OTP consent cannot be done from this server. Nothing here is live inventory."
	};
	if (!data.probe) return {
		mode: "live",
		connected: false,
		detail: "A Swiggy token is configured. It has not been checked yet. Live menu, coupon and cart calls also need an address id from get_addresses."
	};
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 8e3);
	try {
		const res = await fetch(FOOD_MCP, {
			method: "POST",
			signal: controller.signal,
			headers: {
				Authorization: `Bearer ${access}`,
				"Content-Type": "application/json",
				Accept: "application/json, text/event-stream"
			},
			body: JSON.stringify({
				jsonrpc: "2.0",
				id: 1,
				method: "initialize",
				params: {
					protocolVersion: "2025-03-26",
					capabilities: {},
					clientInfo: {
						name: "smartbite",
						version: "1.0.0"
					}
				}
			})
		});
		if (res.status === 401 || res.status === 403) return {
			mode: "demo",
			connected: false,
			detail: "Swiggy rejected the access token. Stay on demo data until the student signs in again."
		};
		if (!res.ok) return {
			mode: "demo",
			connected: false,
			detail: `Swiggy MCP did not accept the session (HTTP ${res.status}). Demo data stays on screen.`
		};
		return {
			mode: "live",
			connected: true,
			detail: "Swiggy MCP answered. This build still shows the labelled demo board until a saved address id is available for search and cart pricing. No order will be placed."
		};
	} catch {
		return {
			mode: "demo",
			connected: false,
			detail: "Could not reach Swiggy MCP. Demo data stays on screen."
		};
	} finally {
		clearTimeout(timer);
	}
});
export { swiggyStatus_createServerFn_handler };
