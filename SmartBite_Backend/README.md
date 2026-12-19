# SmartBite API

Budget-aware student deals API. The running app ranks on device from `src/data/catalog.json` and does not require this process. This API reads that same file so the two stay aligned.

## Run

```powershell
cd SmartBite_Backend
py -3.11 -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Optional frontend connection, local only (do not commit secrets):

```env
VITE_SMARTBITE_API=http://127.0.0.1:8000
```

## Contract

- `POST /recommend` accepts preferences, including diet `anything`, and returns picks ranked by estimated payable.
- `POST /ask` accepts `{ message, prefs }` and answers from the demo board.
- `POST /plan` splits a day budget using estimated payables.
- `GET /menu` and `GET /offers` return the illustrative catalog.
- `POST /quote` accepts `{ itemId, qty, campus, couponId }` and returns a fee breakdown.

`overBy` is against the estimated payable, not the menu sticker.

## Demo data

Names, prices, ratings, times, nutrition and coupons are fixtures. Coupon codes such as `DEMO-TIFFIN20` are not redeemable. Responses include `source: illustrative_demo`.

## Swiggy MCP

Not called from this API. The web app has an adapter that uses `SWIGGY_MCP_ACCESS_TOKEN` (a user OAuth access token from https://mcp.swiggy.com). There is no server-to-server key. Without that token the product stays in demo mode and says so. It does not place orders.

Live tools the adapter is shaped around: `search_restaurants`, `search_menu`, `get_restaurant_menu`, `update_food_cart`, `get_food_cart`, `fetch_food_coupons`, `apply_food_coupon`. Cart pricing that counts as real is `get_food_cart` → `pricing.to_pay`.
