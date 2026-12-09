package com.selleros.marketplace;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class ShopifyMapper implements MarketplaceMapper {

    @Override
    public String getMarketplaceName() {
        return "Shopify";
    }

    @Override
    public Map<String, Object> mapCanonicalToTargetSchema(Map<String, Object> canonical) {
        Map<String, Object> shopifyPayload = new HashMap<>();
        shopifyPayload.put("title", canonical.get("title"));
        shopifyPayload.put("body_html", "<p>" + canonical.get("description") + "</p>");
        shopifyPayload.put("vendor", canonical.get("brand"));
        shopifyPayload.put("product_type", canonical.get("category"));
        shopifyPayload.put("variants", List.of(
                Map.of(
                        "sku", canonical.get("sku"),
                        "price", String.valueOf(canonical.get("price")),
                        "inventory_quantity", canonical.getOrDefault("stock", 100)
                )
        ));
        return Map.of("product", shopifyPayload);
    }

    @Override
    public boolean validateMarketplaceRules(Map<String, Object> canonical) {
        String title = (String) canonical.get("title");
        return title != null && !title.isEmpty();
    }
}
