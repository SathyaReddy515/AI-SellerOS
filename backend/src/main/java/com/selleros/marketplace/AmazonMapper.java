package com.selleros.marketplace;

import java.util.HashMap;
import java.util.Map;

public class AmazonMapper implements MarketplaceMapper {

    @Override
    public String getMarketplaceName() {
        return "Amazon";
    }

    @Override
    public Map<String, Object> mapCanonicalToTargetSchema(Map<String, Object> canonical) {
        Map<String, Object> amazonPayload = new HashMap<>();
        amazonPayload.put("item_sku", canonical.get("sku"));
        amazonPayload.put("item_name", canonical.get("title"));
        amazonPayload.put("brand_name", canonical.get("brand"));
        amazonPayload.put("standard_price", canonical.get("price"));
        amazonPayload.put("bullet_point1", canonical.get("description"));
        return amazonPayload;
    }

    @Override
    public boolean validateMarketplaceRules(Map<String, Object> canonical) {
        // Amazon rule: Title must not exceed 200 characters and brand is mandatory
        String title = (String) canonical.get("title");
        String brand = (String) canonical.get("brand");
        return title != null && title.length() <= 200 && brand != null && !brand.isEmpty();
    }
}
