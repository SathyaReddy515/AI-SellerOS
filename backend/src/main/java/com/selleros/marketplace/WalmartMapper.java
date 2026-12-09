package com.selleros.marketplace;

import java.util.HashMap;
import java.util.Map;

public class WalmartMapper implements MarketplaceMapper {

    @Override
    public String getMarketplaceName() {
        return "Walmart";
    }

    @Override
    public Map<String, Object> mapCanonicalToTargetSchema(Map<String, Object> canonical) {
        Map<String, Object> walmartPayload = new HashMap<>();
        walmartPayload.put("sku", canonical.get("sku"));
        walmartPayload.put("productName", canonical.get("title"));
        walmartPayload.put("brand", canonical.get("brand"));
        walmartPayload.put("price", canonical.get("price"));
        walmartPayload.put("shortDescription", canonical.get("description"));
        walmartPayload.put("categoryHeader", canonical.get("category"));
        return Map.of("Item", walmartPayload);
    }

    @Override
    public boolean validateMarketplaceRules(Map<String, Object> canonical) {
        String title = (String) canonical.get("title");
        String sku = (String) canonical.get("sku");
        return title != null && sku != null;
    }
}
