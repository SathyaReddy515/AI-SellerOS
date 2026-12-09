# 16 — Marketplace Integration Architecture

## Decoupled Mapper Design
Marketplace-specific logic is strictly isolated from core canonical product entities. Each target marketplace implements the `MarketplaceMapper` interface:

- `AmazonMapper`: Transforms canonical product schema into Amazon Flat File / Selling Partner API feeds.
- `ShopifyMapper`: Maps canonical schema to Shopify REST & GraphQL Admin APIs.
- `WalmartMapper`: Formats schema into Walmart Spec 4.2 JSON payload.
- `EbayMapper`: Transforms schema into eBay Trading / Inventory API models.
