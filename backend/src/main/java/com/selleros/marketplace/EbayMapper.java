package com.selleros.marketplace;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class EbayMapper implements MarketplaceMapper {

    @Override
    public String getMarketplaceName() {
        return "eBay";
    }

    @Override
    public Map<String, Object> mapCanonicalToTargetSchema(Map<String, Object> canonical) {
        Map<String, Object> ebayPayload = new HashMap<>();
        ebayPayload.put("sku", canonical.get("sku"));
        ebayPayload.put("product", Map.of(
                "title", canonical.get("title"),
                "description", canonical.get("description"),
                "aspects", Map.of("Brand", List.of(String.valueOf(canonical.get("brand"))))
        ));
        return ebayPayload;
    }

    @Override
    public boolean validateMarketplaceRules(Map<String, Object> canonical) {
        String title = (String) canonical.get("title");
        return title != null && title.length() <= 80;
    }
}
